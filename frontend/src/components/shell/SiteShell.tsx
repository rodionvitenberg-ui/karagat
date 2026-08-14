"use client";

import { Preloader } from "./Preloader";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { LenisProvider } from "@/motion/LenisProvider";
import { Animations } from "@/motion/Animations";
import { PageTransition } from "@/motion/PageTransition";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <LenisProvider>
      <Animations />
      <Preloader />
      <div id="page" className="site">
        <Header />
        <PageTransition>{children}</PageTransition>
        <Footer />
      </div>
    </LenisProvider>
  );
}
