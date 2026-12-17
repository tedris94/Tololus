/** Shared types and verified site contact for legal documents. */

export type LegalMeta = {
  /** ISO date YYYY-MM-DD — only set when counsel-approved */
  effectiveDate: string | null;
  /** ISO date YYYY-MM-DD — only set when counsel-approved */
  lastUpdated: string | null;
  /** Internal document version for this content source */
  version: string;
};

export type LegalSection = {
  id: string;
  number: string;
  title: string;
  content: string[];
  subsections?: Array<{ title: string; content: string[] }>;
};

export type LegalSummaryItem = {
  label: string;
  text: string;
};

export type LegalContact = {
  organisationDisplayName: string;
  email: string;
  phone: string;
  address: string;
  contactPagePath: string;
};

/** Contact details mirrored from site settings seed / public footer. */
export const siteLegalContact: LegalContact = {
  organisationDisplayName: 'Tololus Global Resources',
  email: 'info@tololus.com',
  phone: '+234 (0) 800 000 0000',
  address: 'Wokili Street Power Line F01 Kubwa Bawari Abuja 901101, Federal Capital Territory',
  contactPagePath: '/contact',
};

export function formatLegalDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
