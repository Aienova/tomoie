import geoData from "@/app/data/geo.json";

/**
 * The visitor's project as typed in one simulator, so the next tool (cost simulator, directory)
 * can start pre-filled instead of asking the same questions again — "une donnée saisie une fois".
 * Kept in sessionStorage only: nothing leaves the browser until a real backend exists.
 */
export interface TomoieProject {
  department?: string;
  housingType?: string;
  surface?: number;
  levels?: number;
}

const STORAGE_KEY = "tomoie-project";

export interface Department {
  code: string;
  name: string;
  region: string;
  climateZone: string;
}

export interface Region {
  key: string;
  name: string;
  priceIndex: number;
}

export const departments = geoData.departments as Department[];
export const regions = geoData.regions as Region[];

export function findDepartment(code: string | undefined): Department | undefined {
  return departments.find((department) => department.code === code);
}

export function findRegion(key: string | undefined): Region | undefined {
  return regions.find((region) => region.key === key);
}

export function readProject(): TomoieProject {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TomoieProject) : {};
  } catch {
    return {};
  }
}

export function writeProject(patch: TomoieProject) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readProject(), ...patch }));
  } catch {
    // sessionStorage unavailable — the simulators still work, they just won't pre-fill each other.
  }
}
