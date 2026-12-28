import Bag from "@/components/bag";
import { isLiveSite } from "@/lib/is-live-site";
import Modal from "../../_components/modal";

export default function BagModal() {
  return (
    <Modal>
      {isLiveSite ? (
        <section className="grid gap-4 p-6">
          <h1 className="text-2xl font-bold">Bag</h1>
          {/* TODO: bag items */}
        </section>
      ) : (
        <Bag isDialog />
      )}
    </Modal>
  );
}
