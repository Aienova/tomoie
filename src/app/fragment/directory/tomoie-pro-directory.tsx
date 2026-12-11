"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import professionalsData from "@/app/data/professionals.json";
import { useLanguage } from "@/app/language-system";
import { formatNumber } from "@/app/format-system";
import { findDepartment, readProject, regions } from "@/app/project-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry
} from "@/app/router";

interface KeyedLabel {
  key: string;
  label: LocalizedText;
  icon?: string;
}

interface Professional {
  id: string;
  name: string;
  type: string;
  trades: string[];
  region: string;
  department: string;
  city: string;
  rgeDeclared: boolean;
  rating: number;
  reviews: number;
  yearsActive: number;
  teamSize: string;
  daimyo: boolean;
  interventionRadiusKm: number;
  description: string;
  demo: boolean;
}

const directory = professionalsData as { types: KeyedLabel[]; trades: KeyedLabel[]; professionals: Professional[] };

interface TomoieProDirectoryData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  labels: Record<string, LocalizedText>;
  quoteUrl: string;
  joinUrl: string;
}

type SortKey = "rating" | "reviews" | "experience";

/**
 * Renders the TomoieProDirectory component: the directory of builders, renovation companies,
 * craftsmen, suppliers and design offices, filterable by region (with a per-region count grid),
 * type, trade, "RGE declared" and free text, and sortable. The region can be preset by
 * ?region=<key> in the URL or by the project typed earlier in a simulator.
 * Reads static, clearly-flagged demo data from professionals.json until the real backend exists.
 */
export default function TomoieProDirectory({ data }: FragmentProps<TomoieProDirectoryData>) {
  const { language } = useLanguage();
  const t = (key: string) => getLocalizedText(data.labels[key], language) || key;
  const text = (value: LocalizedText) => getLocalizedText(value, language);

  const [region, setRegion] = useState("all");
  const [type, setType] = useState("all");
  const [trade, setTrade] = useState("all");
  const [rgeOnly, setRgeOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("rating");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("region");
    const fromProject = findDepartment(readProject().department)?.region;
    const preset = fromUrl ?? fromProject;
    // Restoring browser-only state after hydration is the point here: the static HTML must render the defaults first.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (preset && regions.some((item) => item.key === preset)) setRegion(preset);
    const typeFromUrl = params.get("type");
    if (typeFromUrl && directory.types.some((item) => item.key === typeFromUrl)) setType(typeFromUrl);
  }, []);

  const countsByRegion = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const pro of directory.professionals) counts[pro.region] = (counts[pro.region] ?? 0) + 1;
    return counts;
  }, []);

  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const filtered = directory.professionals.filter((pro) => {
      if (region !== "all" && pro.region !== region) return false;
      if (type !== "all" && pro.type !== type) return false;
      if (trade !== "all" && !pro.trades.includes(trade)) return false;
      if (rgeOnly && !pro.rgeDeclared) return false;
      if (keyword && !`${pro.name} ${pro.city} ${pro.description}`.toLowerCase().includes(keyword)) return false;
      return true;
    });
    const sorters: Record<SortKey, (a: Professional, b: Professional) => number> = {
      rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      reviews: (a, b) => b.reviews - a.reviews,
      experience: (a, b) => b.yearsActive - a.yearsActive
    };
    return filtered.sort(sorters[sort]);
  }, [region, type, trade, rgeOnly, query, sort]);

  const typeLabel = (key: string) => directory.types.find((item) => item.key === key);
  const tradeLabel = (key: string) => text(directory.trades.find((item) => item.key === key)?.label ?? { fr: key });
  const regionName = (key: string) => regions.find((item) => item.key === key)?.name ?? key;

  const reset = () => {
    setRegion("all");
    setType("all");
    setTrade("all");
    setRgeOnly(false);
    setQuery("");
  };

  return (
    <section className="tomoie-directory" style={getBackgroundStyle(data)}>
      <div className="tomoie-directory-inner">
        <h2>{text(data.title)}</h2>
        <p className="tomoie-simulator-intro">{text(data.description)}</p>

        <p className="tomoie-demo-banner">
          <i className="fa fa-flask" aria-hidden="true" /> {t("demoBanner")}
        </p>

        <div className="tomoie-directory-regions" role="list" aria-label={t("regions")}>
          <button type="button" role="listitem" className={region === "all" ? "is-active" : ""} onClick={() => setRegion("all")}>
            <span>{t("allRegions")}</span>
            <small>{directory.professionals.length}</small>
          </button>
          {regions.map((item) => (
            <button
              type="button"
              role="listitem"
              key={item.key}
              className={region === item.key ? "is-active" : ""}
              onClick={() => setRegion(item.key)}
            >
              <span>{item.name}</span>
              <small>{countsByRegion[item.key] ?? 0}</small>
            </button>
          ))}
        </div>

        <div className="tomoie-directory-filters">
          <label className="tomoie-directory-search">
            <i className="fa fa-search" aria-hidden="true" />
            <input type="text" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} aria-label={t("searchPlaceholder")} />
          </label>
          <label className="tomoie-simulator-field">
            <span>{t("type")}</span>
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option value="all">{t("allTypes")}</option>
              {directory.types.map((item) => (
                <option key={item.key} value={item.key}>
                  {text(item.label)}
                </option>
              ))}
            </select>
          </label>
          <label className="tomoie-simulator-field">
            <span>{t("trade")}</span>
            <select value={trade} onChange={(event) => setTrade(event.target.value)}>
              <option value="all">{t("allTrades")}</option>
              {directory.trades.map((item) => (
                <option key={item.key} value={item.key}>
                  {text(item.label)}
                </option>
              ))}
            </select>
          </label>
          <label className="tomoie-simulator-field">
            <span>{t("sort")}</span>
            <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
              <option value="rating">{t("sortRating")}</option>
              <option value="reviews">{t("sortReviews")}</option>
              <option value="experience">{t("sortExperience")}</option>
            </select>
          </label>
          <label className="tomoie-simulator-check">
            <input type="checkbox" checked={rgeOnly} onChange={(event) => setRgeOnly(event.target.checked)} />
            <span>{t("rgeOnly")}</span>
          </label>
        </div>

        <p className="tomoie-directory-count">
          {formatNumber(results.length)} {results.length > 1 ? t("resultsPlural") : t("resultsSingular")}
          {region !== "all" ? ` · ${regionName(region)}` : ""}
        </p>

        {results.length === 0 ? (
          <div className="tomoie-simulator-card tomoie-directory-empty">
            <p>{t("noResults")}</p>
            <button type="button" className="tomoie-secondary-button" onClick={reset}>
              {t("resetFilters")}
            </button>
          </div>
        ) : (
          <ul className="tomoie-directory-grid">
            {results.map((pro) => {
              const proType = typeLabel(pro.type);
              return (
                <li key={pro.id} className={`tomoie-pro-card is-${pro.type}`}>
                  <div className="tomoie-pro-card-header">
                    <span className="tomoie-pro-card-avatar" aria-hidden="true">
                      <i className={proType?.icon ?? "fa fa-building"} />
                    </span>
                    <div>
                      <h3>{pro.name}</h3>
                      <p>
                        {proType ? text(proType.label) : pro.type} · {pro.city} ({pro.department})
                      </p>
                    </div>
                  </div>

                  <div className="tomoie-pro-card-tags">
                    {pro.demo ? <span className="tomoie-tag is-muted">{t("demoTag")}</span> : null}
                    {pro.rgeDeclared ? <span className="tomoie-tag is-teal">{t("rgeTag")}</span> : null}
                    {pro.daimyo ? <span className="tomoie-tag is-sun">Nexus Daimyo</span> : null}
                  </div>

                  <p className="tomoie-pro-card-description">{pro.description}</p>

                  <ul className="tomoie-pro-card-trades">
                    {pro.trades.map((item) => (
                      <li key={item}>{tradeLabel(item)}</li>
                    ))}
                  </ul>

                  <dl className="tomoie-pro-card-facts">
                    <div>
                      <dt>
                        <i className="fa fa-star" aria-hidden="true" /> {formatNumber(pro.rating, 1)}
                      </dt>
                      <dd>
                        {pro.reviews} {t("reviews")}
                      </dd>
                    </div>
                    <div>
                      <dt>{pro.yearsActive}</dt>
                      <dd>{t("yearsActive")}</dd>
                    </div>
                    <div>
                      <dt>{pro.interventionRadiusKm} km</dt>
                      <dd>{t("radius")}</dd>
                    </div>
                  </dl>

                  <Link href={data.quoteUrl} className="tomoie-cta-button is-small">
                    {pro.type === "supplier" ? t("askPrice") : t("askQuote")}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <div className="tomoie-directory-join">
          <p>{t("joinText")}</p>
          <Link href={data.joinUrl} className="tomoie-secondary-button">
            {t("joinButton")}
          </Link>
        </div>
      </div>
    </section>
  );
}
