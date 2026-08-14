"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { media } from "../../../content/context";

gsap.registerPlugin(ScrollTrigger);

const EXIT_HOLD = 500;
const FAILSAFE = 8000;

/**
 * Port of paisana preloader — never calls DOM .remove() on React nodes.
 * Hides via React state after the exit animation.
 */
export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const tPre = useTranslations("preloader");

  useEffect(() => {
    if (!visible) return;
    const preloader = rootRef.current;
    if (!preloader) return;

    let exitStarted = false;
    let entranceDone = false;
    let isLoaded = document.readyState === "complete";
    let killed = false;

    document.body.classList.add("is-loading");
    window.stopLenis?.();

    const phraseLeftWrap = preloader.querySelector<HTMLElement>(
      ".preloader__phrase--left",
    );
    const phraseRightWrap = preloader.querySelector<HTMLElement>(
      ".preloader__phrase--right",
    );
    const phraseLeftInner = phraseLeftWrap?.querySelector<HTMLElement>(
      ".preloader__phrase-inner",
    );
    const phraseRightInner = phraseRightWrap?.querySelector<HTMLElement>(
      ".preloader__phrase-inner",
    );
    const logoWrap = preloader.querySelector<HTMLElement>(".preloader__logo");
    const logoInner = preloader.querySelector<HTMLElement>(
      ".preloader__logo-inner",
    );

    function finishWithReact() {
      if (killed) return;
      document.body.classList.remove("is-loading");
      window.startLenis?.();
      document.dispatchEvent(new CustomEvent("preloaderComplete"));
      setVisible(false);
      ScrollTrigger.refresh();
    }

    if (!phraseLeftWrap || !phraseRightWrap || !logoWrap || !logoInner) {
      finishWithReact();
      return;
    }

    function playExit() {
      if (exitStarted || !preloader || killed) return;
      exitStarted = true;

      const exit = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        onComplete: () => {
          if (!killed) finishWithReact();
        },
      });

      if (logoInner) {
        exit.to(
          logoInner,
          { yPercent: 120, duration: 0.55, ease: "power3.in" },
          0,
        );
      }
      if (phraseLeftInner) {
        exit.to(
          phraseLeftInner,
          { yPercent: 120, duration: 0.5, ease: "power3.in" },
          0.04,
        );
      }
      if (phraseRightInner) {
        exit.to(
          phraseRightInner,
          { yPercent: 120, duration: 0.5, ease: "power3.in" },
          0.04,
        );
      }

      exit.add(() => {
        document.body.classList.remove("is-loading");
        window.startLenis?.();
        document.dispatchEvent(new CustomEvent("preloaderComplete"));
      }, 0.3);

      exit.to(
        preloader,
        {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 0.9,
          ease: "power3.inOut",
        },
        0.4,
      );
    }

    function tryExit() {
      if (exitStarted || killed) return;
      if (!entranceDone || !isLoaded) return;
      gsap.delayedCall(EXIT_HOLD / 1000, playExit);
    }

    gsap.set(logoWrap, { width: 4 });
    gsap.set(logoInner, { yPercent: -120 });

    const entrance = gsap.timeline({
      delay: 0.3,
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        entranceDone = true;
        tryExit();
      },
    });

    entrance.to(phraseLeftWrap, { x: -20, duration: 1.1 }, 0);
    entrance.to(phraseRightWrap, { x: 20, duration: 1.1 }, 0);
    entrance.to(logoWrap, { width: "auto", duration: 1.1 }, 0.06);
    entrance.to(
      logoInner,
      { yPercent: 0, duration: 0.95, ease: "power3.out", delay: 0.6 },
      0.4,
    );

    const onLoad = () => {
      isLoaded = true;
      tryExit();
    };
    if (isLoaded) onLoad();
    else window.addEventListener("load", onLoad);

    const failsafe = window.setTimeout(() => {
      if (!exitStarted) {
        isLoaded = true;
        entranceDone = true;
        playExit();
      }
    }, FAILSAFE);

    return () => {
      killed = true;
      window.removeEventListener("load", onLoad);
      window.clearTimeout(failsafe);
      entrance.kill();
      gsap.killTweensOf(preloader);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div id="preloader" className="preloader" aria-hidden="true" ref={rootRef}>
      <div className="preloader__content">
        <div className="preloader__phrase preloader__phrase--left">
          <span className="preloader__phrase-inner">
            {tPre("phraseLeft")}
          </span>
        </div>
        <div className="preloader__logo">
          <span className="preloader__logo-inner">
            <img
              src={media.brand.preloaderLogo}
              alt="Karagat Hotel"
              width={980}
              height={217}
            />
          </span>
        </div>
        <div className="preloader__phrase preloader__phrase--right">
          <span className="preloader__phrase-inner">
            {tPre("phraseRight")}
          </span>
        </div>
      </div>
    </div>
  );
}
