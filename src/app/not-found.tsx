import type { Metadata } from "next";
import LostPath, { WayHome } from "@/world/plain/LostPath";

export const metadata: Metadata = {
  title: "404 - Not Found",
  alternates: { canonical: null },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function NotFound() {
  return (
    <LostPath title="Nothing grown here yet." saying="This address isn’t in my bag.">
      <p>This path hasn’t been walked, or the stones have shifted.</p>
      <div className="y-ways"><WayHome /></div>
    </LostPath>
  );
}
