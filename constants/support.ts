// Hrefs without the country (see i18n/navigation)
export const SUPPORT_HREF = "/support";
export const helpArticleHref = (slug: string) => `/support/articles/${encodeURIComponent(slug)}`;

// Where a ticket opens
export const SUPPORT_TICKETS_HREF = "/account/support";
export const supportTicketHref = (id: number) => `${SUPPORT_TICKETS_HREF}/${id}`;

// The support form, filled in for one item: ?ticket= picks the category
// (not ?topic=, the help articles' filter),
// ?related= is sent as related_id, ?store= writes for that store
export function supportAboutHref(topic: "report_follow_up" | "payments" | "listing", relatedId: number, storeId?: number): string {
  const query = new URLSearchParams({ ticket: topic, related: String(relatedId) });
  if (storeId) query.set("store", String(storeId));
  return `/support?${query}#contact`;
}
