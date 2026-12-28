import "server-only";
import { auth } from "@clerk/nextjs/server";
import { mayAdminister } from "@/lib/admin";

/** The administrator who is asking, by their Clerk ID, or null for anybody else. Every page and address of the admin area asks this itself, as well as the proxy in front of them. */
export async function administrator(): Promise<string | null> {
  const { userId } = await auth();
  return userId && mayAdminister(userId) ? userId : null;
}
