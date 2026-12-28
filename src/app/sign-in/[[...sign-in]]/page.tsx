import { SignIn } from "@clerk/nextjs";
import { Metadata } from "next";
import { CLERK_LOOK } from "@/world/plain/clerk";
import "@/world/journey/journey.css";
import "@/world/plain/plain.css";

export const metadata: Metadata = {
  title: "Sign In",
  alternates: { canonical: null },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function SignInPage() {
  return (
    <div className="world j-journey y-ground y-door">
      {/* For existing accounts only. Without `transferable`, a stranger's Google account would quietly be registered. */}
      <SignIn appearance={CLERK_LOOK} withSignUp={false} transferable={false} />
    </div>
  );
}
