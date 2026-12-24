"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import LotusBloomNav from "./ui/LotusBloomNav";
import Footer from "./Footer";
import CustomCursor from "./CustomCursor";
import DownloadResumeCTA from "./DownloadResumeCTA";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function PublicLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const isHomepage = pathname === "/";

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
      <AnimatePresence>
        <motion.div
          key="public-layout"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, ease: "easeInOut" }}
        >
          <LotusBloomNav />
          
          {/* Global Fixed Nameplate */}
          <Link href="/" className="fixed top-6 left-6 md:top-8 md:left-8 z-[100] group flex flex-col pointer-events-auto">
            {/* Subtle backdrop for readability on mobile */}
            <div className="absolute -inset-4 bg-gradient-to-br from-[var(--bg-page)]/90 via-[var(--bg-page)]/60 to-transparent blur-md -z-10 rounded-full md:hidden" />
            <span className="font-fraunces text-lg md:text-xl font-medium tracking-tight text-text-main group-hover:text-[var(--amber)] transition-colors duration-500">
              Param Patel
            </span>
            <span className="hidden md:block font-inter text-[8px] md:text-[10px] uppercase tracking-widest mt-1 text-text-dim transition-colors duration-500">
              Computer Science Student · AI/ML & Research
            </span>
          </Link>

          {/* Global Back to Home Button (Hidden on Homepage) */}
          {!isHomepage && (
            <Link 
              href="/"
              className="fixed top-6 left-1/2 -translate-x-1/2 md:top-8 z-[100] flex items-center gap-2 px-4 py-2 rounded-full font-inter text-[10px] tracking-widest uppercase pointer-events-auto bg-black/20 hover:bg-black/40 backdrop-blur-md border border-white/10 text-white/80 hover:text-white transition-all duration-300 shadow-sm"
            >
              <span className="text-[var(--amber)]">←</span> Back to Home
            </Link>
          )}
          <main className="relative z-10 transition-all duration-700">{children}</main>
          <DownloadResumeCTA />
          <Footer />
        </motion.div>
      </AnimatePresence>
    </>
  );
}
