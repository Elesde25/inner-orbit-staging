import { BUSINESS_PUBLIC_RELEASE } from '../../lib/business-public-release';

export const ageChoiceKey = "io:library-age-choice:v1";
export const gardenPath = "/garden-of-wonder";
export const underageDestination = BUSINESS_PUBLIC_RELEASE ? "/#discover" : gardenPath;
export type LibraryAgeChoice = "yes" | "no";

export function readLibraryAgeChoice(): LibraryAgeChoice | null {
  try {
    const saved = localStorage.getItem(ageChoiceKey);
    return saved === "yes" || saved === "no" ? saved : null;
  } catch {
    return null;
  }
}

export function saveLibraryAgeChoice(value: LibraryAgeChoice): boolean {
  try {
    localStorage.setItem(ageChoiceKey, value);
    return true;
  } catch {
    return false;
  }
}
