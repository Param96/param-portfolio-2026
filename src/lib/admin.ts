/**
 * Who may open the admin area. Signing in only proves who somebody is, so administrators are named
 * by their Clerk user IDs in ADMIN_USER_IDS, separated by commas. Nobody else gets in, and if the list
 * is missing nobody does: it must be set wherever the site is hosted before this is deployed there.
 */
const named = () => (process.env.ADMIN_USER_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean);

export function mayAdminister(userId: string | null | undefined, admins = named()): boolean {
  if (!userId) return false;
  if (!admins.length) console.error("ADMIN_USER_IDS is not set, so the admin area is closed to everyone.");
  return admins.includes(userId);
}
