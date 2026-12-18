// The legal pages' text is written by the admin (GET /v1/pages/{slug})

export type LegalDocument = "terms" | "privacy";

export const legalEmail = "legal@dallalhoolee.com";

// /legal/prohibited shows the section of the terms with such a heading
export const PROHIBITED_HEADING = /prohibited|forbidden|banned|محظور|ممنوع/i;
