import { getHomeBlocks } from "@/lib/api/home";
import HomeBlocks from "@/components/landing/home-blocks";
import MotionProvider from "@/components/motion/motion-config";

type Props = { searchParams: Promise<{ city?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const [{ city }, blocks] = await Promise.all([searchParams, getHomeBlocks()]);

  return (
    // clip, not hidden: hidden makes this a second scroll container, and the
    // not-yet-revealed sections (shifted down) give it its own scrollbar
    <div className="overflow-x-clip bg-background">
      <MotionProvider>
        <HomeBlocks
          blocks={blocks}
          city={typeof city === "string" ? city : undefined}
        />
      </MotionProvider>
    </div>
  );
}
