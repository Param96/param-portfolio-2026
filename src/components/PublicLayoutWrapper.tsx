"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Signboard from "@/world/signboard/Signboard";
import CustomCursor from "./CustomCursor";
import dynamic from "next/dynamic";
import MusicBox from "@/world/sound/MusicBox";
import type { Realm } from "@/world/sound/recordings";
import ChatHost from "@/world/quillion/ChatHost";

const HomeFooter = dynamic(() => import("@/world/journey/HomeFooter"));
const LibraryFooter = dynamic(() => import("@/world/library/LibraryFooter"));
const NexusFooter = dynamic(() => import("@/world/nexus/NexusFooter"));
const ForestExit = dynamic(() => import("@/world/haven/ForestExit"));
const HillFooter = dynamic(() => import("@/world/signal/HillFooter"));
const CastleFooter = dynamic(() => import("@/world/castle/CastleFooter"));

/** The pages with music, and whose it is. */
const REALMS: Record<string, Realm> = { "/": "meadow", "/projects": "castle", "/research": "library", "/ai-lab": "nexus", "/blog": "woods", "/contact": "signal" };

export default function PublicLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const isHomepage = pathname === "/";
  const onBlog = pathname === "/blog" || pathname?.startsWith("/blog/");
  // The Blog's music carries on into its articles, and the Library's into its reports.
  const realm = onBlog ? REALMS["/blog"] : pathname?.startsWith("/research/") ? "library" : pathname ? REALMS[pathname] : undefined;
  // Pages without music of their own keep the last place's playing.
  const [last, setLast] = useState<Realm>("meadow");
  if (realm && realm !== last) setLast(realm);

  useEffect(() => {
    if (isAdmin) {
      document.body.classList.add("admin-mode");
    } else {
      document.body.classList.remove("admin-mode");
    }
  }, [isAdmin]);

  if (isAdmin) {
    return (
      <>
        <CustomCursor />
        <main className="relative z-10">{children}</main>
      </>
    );
  }

  return (
    <>
      <CustomCursor />
      <Signboard />
      {/* One music box for every page, so the sound crosses over instead of stopping. */}
      <MusicBox realm={realm ?? last} quiet={!realm} />
      {/* Sir Quillion's chat, for every page he is met on. */}
      <ChatHost />
      <main className="relative z-10">{children}</main>
      {/* Projects and Research offer the résumé in scenes of their own (world/castle/Chronicle.tsx, world/library/LibraryFooter.tsx), the Blog on the way out of the forest, and Contact on the road home; the AI Lab does not offer it. */}
      {isHomepage ? <HomeFooter /> : pathname === "/projects" ? <CastleFooter /> : pathname === "/research" ? <LibraryFooter /> : pathname === "/ai-lab" ? <NexusFooter /> : onBlog ? <ForestExit /> : pathname === "/contact" ? <HillFooter /> : <HomeFooter resume />}
    </>
  );
}
