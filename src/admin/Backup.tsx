"use client";

import { Download } from "lucide-react";
import { useState } from "react";

export default function Backup() {
  const [told, setTold] = useState(""), [busy, setBusy] = useState(false);
  const fetchIt = async () => {
    setBusy(true); setTold("");
    const response = await fetch("/api/admin/export", { method: "POST" }).catch(() => null);
    setBusy(false);
    if (!response?.ok) return setTold(response ? await response.text() : "There is no connection.");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await response.blob());
    link.download = response.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "portfolio-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    setTold("Downloaded. It includes your drafts, so keep it private.");
  };
  return <><button type="button" className="d-small" disabled={busy} onClick={() => void fetchIt()}><Download aria-hidden="true" />Download a backup</button><p role="status" className="d-told">{told}</p></>;
}
