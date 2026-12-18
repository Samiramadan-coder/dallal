import LegalDocument from "@/components/legal/legal-document";
import { legalMetadata } from "@/components/legal/legal-metadata";

export const generateMetadata = () => legalMetadata("prohibited");

export default function Page() {
  return <LegalDocument view="prohibited" />;
}
