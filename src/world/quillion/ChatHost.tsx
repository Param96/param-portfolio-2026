"use client";

import dynamic from "next/dynamic";
import { useQuillion } from "./store";

const Chat = dynamic(() => import("./Chat"), { ssr: false });

/** Mounted once for the whole site. The chat itself is fetched the first time somebody asks for it. */
export default function ChatHost() {
  const talking = useQuillion((state) => state.talking);
  return talking && <Chat />;
}
