import { notFound } from "next/navigation";
import Checkout from "@/components/checkout";
import { isLiveSite } from "@/lib/is-live-site";
import Modal from "../../_components/modal";

export default function CheckoutModal() {
  if (isLiveSite) notFound();

  return (
    <Modal>
      <Checkout isDialog />
    </Modal>
  );
}
