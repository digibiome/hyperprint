import { useState } from "react";
import { formatSen } from "@/lib/pricing/money";

/** DEMO: stands where the payment will be. How customers pay is still to be decided (DIGI-55). */
export default function DemoPayment({
  totalSen,
  onPay,
  onBack,
}: {
  totalSen: number;
  onPay: () => Promise<void>;
  onBack: () => void;
}) {
  const [state, setState] = useState<"ready" | "paying" | "failed">("ready");

  return (
    <div className="grid gap-2">
      <h2 className="font-bold">Demo payment</h2>
      <p>This is a demo. Nothing is charged and nothing gets printed.</p>
      {state === "failed" && <p role="alert">Something went wrong. Check your bag and try again.</p>}
      <button
        type="button"
        disabled={state === "paying"}
        onClick={() => {
          setState("paying");
          onPay().catch(() => setState("failed"));
        }}
        className="border px-3 py-1 disabled:opacity-50"
      >
        {state === "paying" ? "Placing the demo order…" : `Pretend to pay ${formatSen(totalSen)}`}
      </button>
      <button type="button" disabled={state === "paying"} onClick={onBack}>
        Change the email
      </button>
    </div>
  );
}
