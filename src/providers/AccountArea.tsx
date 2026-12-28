"use client";

import { ClerkProvider, useUser } from "@clerk/nextjs";
import { useEffect, type ReactNode } from "react";
import { whenTracking } from "@/lib/track";

/** Tells analytics who is signed in. It remembers, so the public pages know an administrator too. */
function Identify() {
  const { user, isLoaded } = useUser();
  useEffect(() => {
    if (!isLoaded) return;
    whenTracking((posthog) => {
      if (user) posthog.identify(user.id, { email: user.primaryEmailAddress?.emailAddress, name: user.fullName });
      // Only after a sign-out. Resetting anonymous visitors counts them again on every load.
      else if (posthog._isIdentified()) posthog.reset();
    });
  }, [isLoaded, user]);
  return null;
}

/** Clerk, for the pages that sign people in or need them signed in. No other page loads it. */
export default function AccountArea({ children }: { children: ReactNode }) {
  return <ClerkProvider><Identify />{children}</ClerkProvider>;
}
