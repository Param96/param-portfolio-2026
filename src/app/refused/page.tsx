import { SignOutButton } from "@clerk/nextjs";
import type { Metadata } from "next";
import LostPath, { WayHome } from "@/world/plain/LostPath";

export const metadata: Metadata = {
  title: "Not an administrator",
  alternates: { canonical: null },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

/** What a signed-in account sees in place of the admin area when it is not on the list (proxy.ts, lib/admin.ts). */
export default function Refused() {
  return (
    <LostPath title="This gate is closed." saying="Your name isn’t on my list.">
      <p>You are signed in, but this account is not an administrator of this site.</p>
      <div className="y-ways"><SignOutButton redirectUrl="/sign-in"><button type="button" className="j-button">Sign out</button></SignOutButton><WayHome /></div>
    </LostPath>
  );
}
