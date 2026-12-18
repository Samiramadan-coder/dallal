import LegalDocument from "@/components/legal/legal-document";
import { legalMetadata } from "@/components/legal/legal-metadata";

export const generateMetadata = () => legalMetadata("terms");

export default function Page() {
  return <LegalDocument view="terms" />;
}
