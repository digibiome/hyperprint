import { notFound } from "next/navigation";
import Upload from "@/components/upload";
import { isLiveSite } from "@/lib/is-live-site";
import Modal from "../../_components/modal";

export default function UploadModal() {
  if (isLiveSite) notFound();

  return (
    <Modal>
      <Upload />
    </Modal>
  );
}
