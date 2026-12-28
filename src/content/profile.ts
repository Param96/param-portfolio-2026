import ROLES from "../../content/roles.json";
import FACTS from "../../content/facts.json";
import SITE from "../../content/site.json";

/**
 * The one place for facts about Param. Pages, SEO data and the assistant's knowledge files all read from here.
 *
 * This repository is public: do not add anything that is not approved for publishing.
 */

export const COLLEGE = FACTS.education.institution;
export const HEADLINE = SITE.headline;
export const BIO = SITE.bio;

/** Edited in the admin area, under Facts about you, and kept in content/facts.json. */
export const { education, award: achievement } = FACTS;

export type RoleKind = "Research" | "Leadership" | "Programme" | "Internship";

export interface Role {
  id: string;
  kind: RoleKind;
  title: string;
  organisation: string;
  tenure: string;
  summary: string;
  /** What it involved or covered, in a word or two each. Only what the summary supports. */
  focus?: string[];
  /** What the work involves. Only for roles with approved wording. */
  duties?: string[];
}

/** `work` was stated by Param on 27 December 2026. No counts or rates are recorded, so none are given. */
export const { initiative, interests: researchInterests } = FACTS;

/**
 * Written in the admin area and kept in content/roles.json. The Daten and Wissen entry was approved for publishing by
 * Param on 26 December 2026: add nothing about internal work without separate approval.
 */
export const roles = ROLES as Role[];

export interface Credential {
  title: string;
  provider?: string;
  date?: string;
}

/** Completed only, from content/site.json. Add a provider, date or link once a certificate confirms it. */
export const credentials: Credential[] = SITE.credentials;
