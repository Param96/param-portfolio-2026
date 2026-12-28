"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const loading = () => <p className="b-wait" role="status">Wheeling the machine in…</p>;
const MACHINES = {
  reactor: dynamic(() => import("./reactor/Reactor"), { ssr: false, loading }),
  observatory: dynamic(() => import("./observatory/Observatory"), { ssr: false, loading }),
};
/** Fetches a machine only when a visitor is about to reach it. */
export default function Near({ machine }: { machine: keyof typeof MACHINES }) {
  const ref = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), Machine = MACHINES[machine];
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, { rootMargin: "500px" });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="m-near">{near ? <Machine /> : loading()}</div>;
}
