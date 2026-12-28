/**
 * A database address as Neon gives it, made ready for the postgres library. The library passes on words it does not know,
 * and the database then refuses them, so channel_binding goes. Plain "require" does not check who answers. "verify-full" does.
 */
export function addressOf(given: string): string {
  const url = new URL(given.trim());
  url.searchParams.delete("channel_binding");
  if (url.searchParams.get("sslmode") === "require") url.searchParams.set("sslmode", "verify-full");
  return url.href;
}
