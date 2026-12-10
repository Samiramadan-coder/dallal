import { notFound } from "next/navigation";

// Any URL inside a country that matches no page: show the country's
// not-found page (in the visitor's language) instead of Next's default one
export default function CatchAll() {
  notFound();
}
