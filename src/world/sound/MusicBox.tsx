"use client";

import dynamic from "next/dynamic";

/** The player arrives after the page. One player serves every place, so the sound can cross over with the visitor. */
const MusicBox = dynamic(() => import("./Player"), { ssr: false });
export default MusicBox;
