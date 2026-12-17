// Deals whose confirmation just went through. The confirm button disappears
// when the page reloads, so it can't open the review dialog itself: it leaves
// a note here and the review button that appears picks it up.
// Kept in the browser's memory only, so a real page reload doesn't open it again
const pending = new Set<number>();

export function promptReview(dealId: number) {
  pending.add(dealId);
}

// Pure, so it can be read while rendering
export function hasReviewPrompt(dealId: number) {
  return pending.has(dealId);
}

// Once the dialog took it
export function clearReviewPrompt(dealId: number) {
  pending.delete(dealId);
}
