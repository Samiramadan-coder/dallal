import { pageSeo } from "@/lib/seo-metadata";
import { getHomeBlocks } from "@/lib/api/home";
import HomeBlocks from "@/components/landing/home-blocks";

type Props = { searchParams: Promise<{ city?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const [{ city }, blocks] = await Promise.all([searchParams, getHomeBlocks()]);

  return (
    // clip, not hidden: hidden makes this a second scroll container, and the
    // not-yet-revealed sections (shifted down) give it its own scrollbar.
    // MotionProvider comes from the locale layout
    <div className="overflow-x-clip bg-background">
      <HomeBlocks
        blocks={blocks}
        city={typeof city === "string" ? city : undefined}
      />
    </div>
  );
}

// Title and description: the admin's (GET /v1/seo), else ours
export const generateMetadata = () => pageSeo("home", "home");
