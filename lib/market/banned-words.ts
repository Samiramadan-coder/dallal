// Words that send a market listing to review (the business rules): gold,
// karats, diamonds and luxury brands can't be claimed there. Only a hint for
// the seller while typing; the API decides. Usable on both sides

const WORDS = [
  "ذهب", "عيار", "18", "21", "22", "24", "ألماس", "رولكس", "أوميغا", "كارتييه",
  "gold", "karat", "carat", "diamond", "rolex", "omega", "cartier",
];

// "the", "and", "with the"… written joined to the word
const PREFIXES = ["وال", "بال", "كال", "فال", "لل", "ال", "و", "ب", "ل"];

function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "") // harakat and tatweel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

const BY_NORMALISED = new Map(WORDS.map((word) => [normalise(word), word]));
const LATIN = WORDS.filter((word) => /^[a-z]+$/.test(word));

// The banned words found in the text, as listed above
export function findBannedWords(text: string): string[] {
  const found = new Set<string>();
  // Letters and numbers apart, so "عيار21" is two words
  for (const token of normalise(text).match(/\p{L}+|\p{N}+/gu) ?? []) {
    const forms = [
      token,
      ...PREFIXES.filter((p) => token.startsWith(p)).map((p) => token.slice(p.length)),
    ];
    for (const form of forms) {
      const word = BY_NORMALISED.get(form);
      if (word) found.add(word);
    }
    // Latin words also count inside longer ones ("goldplated")
    for (const word of LATIN) if (token.includes(word)) found.add(word);
  }
  return [...found];
}
