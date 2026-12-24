import Hero from "@/components/legal/hero";
import LegalTabs from "@/components/legal/tabs";
import { hasProhibitedSection } from "@/lib/legal-content";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const prohibited = await hasProhibitedSection();
  return (
    <div className="min-h-screen bg-card-foreground">
      <Hero />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <LegalTabs prohibited={prohibited} />
        {children}
      </div>
    </div>
  );
}
