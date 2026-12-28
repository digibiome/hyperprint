import { notFound } from "next/navigation";
import Upload from "@/components/upload";
import { isLiveSite } from "@/lib/is-live-site";

export default function UploadPage() {
  if (isLiveSite) notFound();

  return (
    <main className="grid content-start">
      <Upload />
    </main>
  );
}
