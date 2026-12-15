// Hrefs without the country (see i18n/navigation)
export const SUPPORT_HREF = "/support";
export const helpArticleHref = (slug: string) => `/support/articles/${encodeURIComponent(slug)}`;

// Where a ticket opens
export const SUPPORT_TICKETS_HREF = "/account/support";
export const supportTicketHref = (id: number) => `${SUPPORT_TICKETS_HREF}/${id}`;
