"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import simulationData from "@/app/data/simulation.json";
import { useLanguage } from "@/app/language-system";
import { formatEuro, formatNumber } from "@/app/format-system";
import { departments, findDepartment, findRegion, readProject, writeProject } from "@/app/project-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry
} from "@/app/router";

type Basis = "atticArea" | "wallArea" | "floorArea" | "windowCount" | "unit" | "heatingSize" | "kwc";

interface Material {
  key: string;
  label: LocalizedText;
  priceMin: number;
  priceMax: number;
  materialShare: number;
  biosourced?: boolean;
  gainBonus?: number;
  fixedSize?: boolean;
  vat?: number;
  product: {
    label: LocalizedText;
    quantityPerBasis: number;
    packSize: number;
    packUnit: LocalizedText;
  };
}

interface Lot {
  key: string;
  family: "envelope" | "systems" | "production";
  icon: string;
  label: LocalizedText;
  description: LocalizedText;
  basis: Basis;
  basisUnit: LocalizedText;
  gain: number;
  vat: number;
  materials: Material[];
}

interface Aid {
  name: string;
  description: LocalizedText;
}

const costs = simulationData.costs as unknown as {
  lots: Lot[];
  heatingSizeReference: number;
  defaultBillPerSquareMeter: number;
  aids: Aid[];
};

interface TomoieCostSimulatorData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  labels: Record<string, LocalizedText>;
  directoryUrl: string;
  vulnerabilityUrl: string;
}

interface LotState {
  enabled: boolean;
  material: string;
  /** null = use the quantity computed from the dwelling's size. */
  quantity: number | null;
}

const KWC_OPTIONS = [3, 6, 9];
const DEFAULT_ENABLED = new Set(["attic", "walls-ext", "ventilation"]);

/**
 * Renders the TomoieCostSimulator component: the visitor describes the dwelling (department,
 * type, surface, levels), ticks the work lots and picks a material for each; the simulator derives
 * quantities (attic/wall/floor area, window count, heating size), a regional cost range excl./incl.
 * VAT, the materials list with packaging counts, estimated savings and payback, plus the aids to
 * check. Static reference prices live in simulation.json until a real pricing backend exists.
 */
export default function TomoieCostSimulator({ data }: FragmentProps<TomoieCostSimulatorData>) {
  const { language } = useLanguage();
  const t = (key: string) => getLocalizedText(data.labels[key], language) || key;
  const text = (value: LocalizedText) => getLocalizedText(value, language);

  const [department, setDepartment] = useState("68");
  const [housingType, setHousingType] = useState<"house" | "apartment">("house");
  const [surface, setSurface] = useState(100);
  const [levels, setLevels] = useState(2);
  const [bill, setBill] = useState<number | null>(null);
  const [kwc, setKwc] = useState(3);
  const [lots, setLots] = useState<Record<string, LotState>>(() =>
    Object.fromEntries(
      costs.lots.map((lot) => [lot.key, { enabled: DEFAULT_ENABLED.has(lot.key), material: lot.materials[0].key, quantity: null }])
    )
  );

  useEffect(() => {
    const project = readProject();
    // Restoring browser-only state after hydration is the point here: the static HTML must render the defaults first.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (findDepartment(project.department)) setDepartment(project.department as string);
    if (project.surface) setSurface(project.surface);
    if (project.levels) setLevels(project.levels);
    if (project.housingType) setHousingType(project.housingType === "house" ? "house" : "apartment");
  }, []);

  useEffect(() => {
    writeProject({ department, surface, levels });
  }, [department, surface, levels]);

  const region = findRegion(findDepartment(department)?.region);
  const priceIndex = region?.priceIndex ?? 1;

  const quantities = useMemo<Record<Basis, number>>(() => {
    const safeSurface = Math.max(surface, 10);
    const safeLevels = housingType === "house" ? Math.max(levels, 1) : 1;
    const footprint = safeSurface / safeLevels;
    const wallArea =
      housingType === "house"
        ? 4 * Math.sqrt(footprint) * 1.1 * 2.6 * safeLevels * 0.85
        : Math.sqrt(safeSurface) * 2.6 * 2 * 0.8;
    return {
      atticArea: Math.round(footprint),
      floorArea: Math.round(footprint),
      wallArea: Math.round(wallArea),
      windowCount: Math.max(2, Math.round(safeSurface / 12)),
      unit: 1,
      heatingSize: 1,
      kwc
    };
  }, [surface, levels, housingType, kwc]);

  const heatingScale = Math.pow(Math.max(surface, 30) / costs.heatingSizeReference, 0.6);

  const lines = useMemo(() => {
    return costs.lots
      .filter((lot) => lots[lot.key]?.enabled)
      .map((lot) => {
        const state = lots[lot.key];
        const material = lot.materials.find((candidate) => candidate.key === state.material) ?? lot.materials[0];
        const computed = quantities[lot.basis];
        const quantity = lot.basis === "kwc" ? kwc : state.quantity ?? computed;
        const sizeFactor = lot.basis === "heatingSize" && !material.fixedSize ? heatingScale : 1;
        const unitCount = lot.basis === "heatingSize" ? 1 : quantity;
        const min = unitCount * material.priceMin * sizeFactor * priceIndex;
        const max = unitCount * material.priceMax * sizeFactor * priceIndex;
        const vat = material.vat ?? lot.vat;
        const productUnits = Math.ceil((unitCount * material.product.quantityPerBasis) / material.product.packSize);
        return {
          lot,
          material,
          quantity: unitCount,
          computed,
          min,
          max,
          vat,
          minTtc: min * (1 + vat / 100),
          maxTtc: max * (1 + vat / 100),
          materialsMid: ((min + max) / 2) * material.materialShare,
          productUnits,
          gain: Math.max(0, lot.gain + (material.gainBonus ?? 0)) * (lot.basis === "kwc" ? kwc / 3 : 1)
        };
      });
  }, [lots, quantities, kwc, heatingScale, priceIndex]);

  const totals = lines.reduce(
    (sum, line) => ({
      min: sum.min + line.min,
      max: sum.max + line.max,
      minTtc: sum.minTtc + line.minTtc,
      maxTtc: sum.maxTtc + line.maxTtc,
      materials: sum.materials + line.materialsMid
    }),
    { min: 0, max: 0, minTtc: 0, maxTtc: 0, materials: 0 }
  );

  const savingsRate = 1 - lines.reduce((remaining, line) => remaining * (1 - Math.min(line.gain, 0.6)), 1);
  const cappedSavingsRate = Math.min(savingsRate, 0.75);
  const annualBill = bill ?? Math.round(Math.max(surface, 10) * costs.defaultBillPerSquareMeter);
  const annualSavings = annualBill * cappedSavingsRate;
  const midCost = (totals.minTtc + totals.maxTtc) / 2;
  const payback = annualSavings > 0 ? midCost / annualSavings : null;

  const setLot = (key: string, patch: Partial<LotState>) =>
    setLots((current) => ({ ...current, [key]: { ...current[key], ...patch } }));

  const families: Array<Lot["family"]> = ["envelope", "systems", "production"];

  return (
    <section className="tomoie-simulator" style={getBackgroundStyle(data)}>
      <div className="tomoie-simulator-inner">
        <h2>{text(data.title)}</h2>
        <p className="tomoie-simulator-intro">{text(data.description)}</p>

        <div className="tomoie-cost-layout">
          <div className="tomoie-cost-form">
            <div className="tomoie-simulator-card">
              <h3>
                <span className="tomoie-simulator-card-number">1</span> {t("dwellingTitle")}
              </h3>
              <div className="tomoie-simulator-grid">
                <label className="tomoie-simulator-field">
                  <span>{t("department")}</span>
                  <select value={department} onChange={(event) => setDepartment(event.target.value)}>
                    {departments.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.code} — {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="tomoie-simulator-field">
                  <span>{t("housingType")}</span>
                  <select value={housingType} onChange={(event) => setHousingType(event.target.value as "house" | "apartment")}>
                    <option value="house">{t("house")}</option>
                    <option value="apartment">{t("apartment")}</option>
                  </select>
                </label>
                <label className="tomoie-simulator-field">
                  <span>{t("surface")}</span>
                  <input type="number" min={10} max={1000} value={surface} onChange={(event) => setSurface(Number(event.target.value) || 0)} />
                </label>
                {housingType === "house" ? (
                  <label className="tomoie-simulator-field">
                    <span>{t("levels")}</span>
                    <select value={levels} onChange={(event) => setLevels(Number(event.target.value))}>
                      <option value={1}>{t("levels1")}</option>
                      <option value={2}>{t("levels2")}</option>
                      <option value={3}>{t("levels3")}</option>
                    </select>
                  </label>
                ) : null}
                <label className="tomoie-simulator-field">
                  <span>{t("annualBill")}</span>
                  <input
                    type="number"
                    min={0}
                    placeholder={formatNumber(annualBill)}
                    value={bill ?? ""}
                    onChange={(event) => setBill(event.target.value === "" ? null : Number(event.target.value))}
                  />
                </label>
                <p className="tomoie-simulator-hint">
                  <i className="fa fa-map-marker" aria-hidden="true" /> {region?.name} · {t("priceIndex")} ×{formatNumber(priceIndex, 2)}
                </p>
              </div>
            </div>

            {families.map((family, familyIndex) => (
              <div className="tomoie-simulator-card" key={family}>
                <h3>
                  <span className="tomoie-simulator-card-number">{familyIndex + 2}</span> {t(`family-${family}`)}
                </h3>
                <div className="tomoie-cost-lots">
                  {costs.lots
                    .filter((lot) => lot.family === family)
                    .map((lot) => {
                      const state = lots[lot.key];
                      const computed = quantities[lot.basis];
                      return (
                        <div key={lot.key} className={`tomoie-cost-lot${state.enabled ? " is-enabled" : ""}`}>
                          <label className="tomoie-cost-lot-toggle">
                            <input type="checkbox" checked={state.enabled} onChange={(event) => setLot(lot.key, { enabled: event.target.checked })} />
                            <i className={lot.icon} aria-hidden="true" />
                            <span>
                              <strong>{text(lot.label)}</strong>
                              <small>{text(lot.description)}</small>
                            </span>
                          </label>

                          {state.enabled ? (
                            <div className="tomoie-cost-lot-options">
                              <label className="tomoie-simulator-field">
                                <span>{t("material")}</span>
                                <select value={state.material} onChange={(event) => setLot(lot.key, { material: event.target.value })}>
                                  {lot.materials.map((material) => (
                                    <option key={material.key} value={material.key}>
                                      {text(material.label)}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              {lot.basis === "kwc" ? (
                                <label className="tomoie-simulator-field">
                                  <span>{t("power")}</span>
                                  <select value={kwc} onChange={(event) => setKwc(Number(event.target.value))}>
                                    {KWC_OPTIONS.map((option) => (
                                      <option key={option} value={option}>
                                        {option} kWc
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              ) : lot.basis !== "unit" && lot.basis !== "heatingSize" ? (
                                <label className="tomoie-simulator-field">
                                  <span>
                                    {t("quantity")} ({text(lot.basisUnit)})
                                  </span>
                                  <input
                                    type="number"
                                    min={1}
                                    value={state.quantity ?? computed}
                                    onChange={(event) =>
                                      setLot(lot.key, { quantity: event.target.value === "" ? null : Number(event.target.value) })
                                    }
                                  />
                                </label>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          <aside className="tomoie-cost-summary">
            <div className="tomoie-simulator-card is-sticky">
              <h3>{t("summaryTitle")}</h3>
              {lines.length === 0 ? (
                <p className="tomoie-simulator-hint">{t("emptySelection")}</p>
              ) : (
                <>
                  <p className="tomoie-cost-total">
                    <span>{t("totalTtc")}</span>
                    <strong>
                      {formatEuro(totals.minTtc)} – {formatEuro(totals.maxTtc)}
                    </strong>
                    <small>
                      {t("totalHt")} : {formatEuro(totals.min)} – {formatEuro(totals.max)}
                    </small>
                  </p>
                  <dl className="tomoie-simulator-figures">
                    <div>
                      <dt>{t("materialsShare")}</dt>
                      <dd>≈ {formatEuro(totals.materials)}</dd>
                    </div>
                    <div>
                      <dt>{t("savings")}</dt>
                      <dd>
                        ≈ {formatNumber(cappedSavingsRate * 100)} % · {formatEuro(annualSavings)} / an
                      </dd>
                    </div>
                    <div>
                      <dt>{t("payback")}</dt>
                      <dd>{payback ? `${formatNumber(payback)} ${t("years")}` : "—"}</dd>
                    </div>
                  </dl>
                  <p className="tomoie-simulator-hint">{t("beforeAids")}</p>
                </>
              )}
              <Link href={data.directoryUrl} className="tomoie-cta-button">
                <i className="fa fa-address-book" aria-hidden="true" /> {t("ctaDirectory")}
              </Link>
            </div>
          </aside>
        </div>

        {lines.length > 0 ? (
          <div className="tomoie-simulator-card">
            <h3>{t("detailTitle")}</h3>
            <div className="tomoie-table-scroll">
              <table className="tomoie-cost-table">
                <thead>
                  <tr>
                    <th>{t("colLot")}</th>
                    <th>{t("colQuantity")}</th>
                    <th>{t("colMaterials")}</th>
                    <th>{t("colVat")}</th>
                    <th>{t("colCost")}</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line) => (
                    <tr key={line.lot.key}>
                      <td>
                        <strong>{text(line.lot.label)}</strong>
                        <small>
                          {text(line.material.label)}
                          {line.material.biosourced ? <span className="tomoie-tag is-teal">{t("biosourced")}</span> : null}
                        </small>
                      </td>
                      <td>
                        {line.lot.basis === "heatingSize" || line.lot.basis === "unit"
                          ? `1 ${text(line.lot.basisUnit)}`
                          : `${formatNumber(line.quantity)} ${text(line.lot.basisUnit)}`}
                      </td>
                      <td>
                        ≈ {formatNumber(line.productUnits)} {text(line.material.product.packUnit)}
                        <small>{text(line.material.product.label)}</small>
                      </td>
                      <td>{formatNumber(line.vat, 1)} %</td>
                      <td>
                        {formatEuro(line.minTtc)} – {formatEuro(line.maxTtc)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        <div className="tomoie-simulator-card">
          <h3>{t("aidsTitle")}</h3>
          <ul className="tomoie-aids-list">
            {costs.aids.map((aid) => (
              <li key={aid.name}>
                <i className="fa fa-check-circle" aria-hidden="true" />
                <span>
                  <strong>{aid.name}</strong> — {text(aid.description)}
                </span>
              </li>
            ))}
          </ul>
          <p className="tomoie-simulator-hint">
            {t("aidsHint")}{" "}
            <Link href={data.vulnerabilityUrl}>{t("aidsHintLink")}</Link>
          </p>
        </div>

        <p className="tomoie-simulator-disclaimer">
          <i className="fa fa-info-circle" aria-hidden="true" /> {t("disclaimer")}
        </p>
      </div>
    </section>
  );
}
