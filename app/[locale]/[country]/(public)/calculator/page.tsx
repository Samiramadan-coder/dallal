import { pageSeo } from "@/lib/seo-metadata";
import Hero from "@/components/calculator/hero";
import Education from "@/components/calculator/education";
import Calculator from "@/components/calculator/calculator";

// The "verified listings near market price" section (components/calculator/
// listings.tsx) is hidden until the listings API is ready — it only had
// sample data.

export default function Page() {
  return (
    <div className="min-h-screen bg-card-foreground">
      <Hero />
      <div className="mx-auto max-w-6xl px-6 py-14">
        <Calculator />
        <Education />
      </div>
    </div>
  );
}

// Title and description: the admin's (GET /v1/seo), else ours
export const generateMetadata = () => pageSeo("calculator", "calculator");
