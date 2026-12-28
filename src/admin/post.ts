import type { Act } from "@/lib/cms/desk";
import type { Entry } from "@/lib/cms/kinds";

export interface Reply { ok: boolean; message: string; key?: string; entry?: Entry | null; version?: string; problems?: Record<string, string> }
export async function post(order: { act: Act; kind: string; key: string; entry?: Entry; version?: string }): Promise<Reply> {
  try {
    const response = await fetch("/api/admin/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
    const told = await response.json().catch(() => ({ message: "The answer could not be read. You may have been signed out." }));
    return { ...told, ok: response.ok };
  } catch { return { ok: false, message: "There is no connection. Your words are still in this window." }; }
}
