import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import Spin from "@/components/motion/spin";

export type PaymentState = "success" | "failure" | "pending";

const ICONS = {
  success: { Icon: CheckCircle2, tone: "bg-[rgba(27,107,74,0.1)] text-[#1B6B4A]" },
  failure: { Icon: XCircle, tone: "bg-red-50 text-red-700" },
  pending: { Icon: Loader2, tone: "bg-primary/15 text-[#9A7B22]" },
};

type Props = {
  state: PaymentState;
  title: string;
  body: string;
  // A date line, the pending page's refresher, ...
  children?: React.ReactNode;
  // Links, the main one first
  actions?: React.ReactNode;
};

// The page the gateway sends the user back to: paid, not paid, or still
// being confirmed
export default function PaymentResult({ state, title, body, children, actions }: Props) {
  const { Icon, tone } = ICONS[state];
  return (
    <section
      role={state === "pending" ? "status" : undefined}
      className="flex flex-col items-center gap-4 rounded-2xl border border-[#e2d9c6] bg-white p-8 text-center"
    >
      <span className={cn("flex size-14 items-center justify-center rounded-full", tone)}>
        {state === "pending" ? <Spin className="size-7" /> : <Icon className="size-7" aria-hidden />}
      </span>
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      <p className="max-w-md text-sm text-[#4A4840]">{body}</p>
      {children}
      {actions && <div className="mt-2 flex flex-wrap justify-center gap-3">{actions}</div>}
    </section>
  );
}
