const STEPS = ["Customize", "Bag", "Checkout", "Upload"] as const;

/** Where the customer is on the way to an order. */
export default function OrderSteps({ current }: { current: (typeof STEPS)[number] }) {
  return (
    <ol aria-label="Order steps" className="flex flex-wrap gap-x-4">
      {STEPS.map((step) => (
        <li key={step} aria-current={step === current ? "step" : undefined} className="aria-[current]:font-bold">
          {step}
        </li>
      ))}
    </ol>
  );
}
