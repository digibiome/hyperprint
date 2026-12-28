import type { useRouter } from "next/navigation";

/**
 * Move between the bag, checkout and upload. In a dialog the steps share one history entry,
 * so closing it at any step goes back to the page underneath, as it was. On the full pages
 * it loads the next page: a soft navigation would open it in a dialog over this one.
 */
export function goToStep(path: `/order/${string}`, router: ReturnType<typeof useRouter>, isDialog?: boolean) {
  if (isDialog) router.replace(path, { scroll: false });
  else window.location.assign(path);
}
