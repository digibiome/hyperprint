"use client";

import { useId, useState } from "react";

/** An order's row, plus a second row with its details that opens and closes. `children` are the row's cells. */
export default function OrderRow({
  id,
  detail,
  children,
}: {
  id: string;
  detail: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const detailId = useId();

  return (
    <>
      <tr>
        {children}
        <td>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            aria-label={`Details of order ${id}`}
            onClick={() => setOpen(!open)}
          >
            {open ? "Hide" : "Show"}
          </button>
        </td>
      </tr>
      <tr id={detailId} hidden={!open}>
        <td colSpan={5}>{detail}</td>
      </tr>
    </>
  );
}
