import { formatEach, formatSen } from "@/lib/pricing/money";
import type { QuoteResult } from "@/lib/pricing";

/**
 * The quantity, price per piece and running total, always in view. `result` is undefined while a new price is on its way,
 * so an old price never sits next to a new selection, and "failed" when it couldn't be fetched.
 */
export default function Total({
  result,
  onRetry,
  children,
}: {
  result?: QuoteResult | "failed";
  onRetry: () => void;
  /** The button that goes with the total. */
  children: React.ReactNode;
}) {
  return (
    <div className="sticky bottom-0 grid gap-2 bg-surface-175 py-2">
      <div role="status">
        {result === undefined && <p>Total: working it out…</p>}
        {result === "failed" && <p>Couldn&apos;t work out the price.</p>}
        {typeof result === "object" && !result.ok && result.problems.map((problem) => <p key={problem}>{problem}</p>)}
        {typeof result === "object" && result.ok && (
          <p>
            {result.quote.selection.quantity} pcs | {formatEach(result.quote.totalSen, result.quote.selection.quantity)}{" "}
            / pc | Demo total: {formatSen(result.quote.totalSen)}
          </p>
        )}
      </div>
      {result === "failed" && (
        <button type="button" onClick={onRetry} className="justify-self-start">
          Try again
        </button>
      )}
      {typeof result === "object" && result.ok && (
        <details>
          <summary>Breakdown</summary>
          <ul>
            {result.quote.lines.map((line) => (
              <li key={line.label}>
                {line.label}: {formatSen(line.sen)}
              </li>
            ))}
          </ul>
        </details>
      )}
      {children}
    </div>
  );
}
