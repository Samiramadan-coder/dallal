import Pulse from "@/components/motion/pulse";
const bar = "rounded bg-[#F0EADB]";
const box = "rounded-2xl bg-[#F0EADB]";

// Same layout as the listing page (gallery and title, with price, actions and
// seller beside them), so nothing jumps when it loads
export default function Loading() {
  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <Pulse aria-busy="true" className="mx-auto mt-30 max-w-7xl px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
        <div className={`h-3 w-64 ${bar}`} />
        <div className="mt-4 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex flex-col gap-6">
            <div className={`aspect-4/3 ${box}`} />
            <div className={`h-6 w-48 ${bar}`} />
            <div className={`h-9 w-4/5 ${bar}`} />
          </div>
          <div className="flex flex-col gap-4">
            <div className={`h-36 ${box}`} />
            <div className={`h-40 ${box}`} />
            <div className={`h-56 ${box}`} />
          </div>
        </div>
      </Pulse>
    </div>
  );
}
