import Bag from "@/components/bag";
import { isLiveSite } from "@/lib/is-live-site";

export default function BagPage() {
  if (!isLiveSite) {
    return (
      <main className="grid content-start">
        <Bag />
      </main>
    );
  }

  return (
    <main className="grid place-items-center">
      <section className="grid gap-4 p-6">
        <h1 className="text-2xl font-bold">Bag</h1>
        {/* TODO: bag items */}
      </section>
    </main>
  );
}
