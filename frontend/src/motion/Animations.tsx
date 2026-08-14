"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Port of paisana animations.js — scroll-triggered title/media animations.
 */
export function Animations() {
  useEffect(() => {
    function splitIntoWords(element: HTMLElement) {
      if (element.dataset.split) {
        return element.querySelectorAll<HTMLElement>(".word-inner");
      }
      element.dataset.split = "true";
      const text = element.textContent?.trim() ?? "";
      const words = text.split(/\s+/);
      element.innerHTML = words
        .map(
          (word) =>
            `<span class="word"><span class="word-inner">${word}</span></span>`,
        )
        .join(" ");
      return element.querySelectorAll<HTMLElement>(".word-inner");
    }

    function setupScrollAnimations(scope?: ParentNode | null) {
      // Prefer imperative page markup host — never mutate React-managed trees
      const root: ParentNode =
        scope ||
        document.querySelector(".page-content") ||
        document.getElementById("main") ||
        document;

      root.querySelectorAll<HTMLElement>("[data-animate]").forEach((block) => {
        if (
          block.classList.contains("block-gallery__lightbox") ||
          block.classList.contains("block-header") ||
          block.classList.contains("site-header") ||
          block.id === "header" ||
          block.closest(".block-header") ||
          block.closest(".block-gallery__lightbox")
        ) {
          return;
        }

        block.querySelectorAll<HTMLElement>("h1, h2, h3").forEach((title) => {
          if (title.closest("a") || title.dataset.animated) return;
          title.dataset.animated = "true";

          const words = splitIntoWords(title);
          gsap.set(words, { yPercent: 110 });

          ScrollTrigger.create({
            trigger: title,
            start: "top 92%",
            once: true,
            onEnter: () => {
              gsap.to(words, {
                yPercent: 0,
                duration: 1,
                ease: "power3.out",
                stagger: 0.04,
              });
            },
          });
        });

        const parallaxMap: Record<string, string> = {
          "block-full-image": ".block-full-image__image",
          "block-text-image":
            ".block-card-content__video, .block-card-content__figure",
          "block-hero": ".block-hero__bg-media",
          "block-card-content":
            ".block-card-content__video, .block-card-content__image",
          "block-image-cta": ".media__item",
          "block-hero-simple": ".block-hero-simple__background",
        };

        let parallaxSelector: string | null = null;
        for (const cls of Object.keys(parallaxMap)) {
          if (block.classList.contains(cls)) {
            parallaxSelector = parallaxMap[cls];
            break;
          }
        }

        if (parallaxSelector) {
          block
            .querySelectorAll<HTMLElement>(parallaxSelector)
            .forEach((target) => {
              if (target.dataset.animated) return;
              target.dataset.animated = "true";
              gsap.set(target, { scale: 1.15 });
              gsap.fromTo(
                target,
                { yPercent: -8 },
                {
                  yPercent: 8,
                  ease: "none",
                  scrollTrigger: {
                    trigger: block,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            });
        }

        block.querySelectorAll<HTMLElement>("img, video").forEach((media) => {
          if (
            media.closest(".block-gallery__lightbox") ||
            media.closest(".block-header") ||
            media.closest(".block-footer") ||
            media.closest(".block-full-image") ||
            media.closest(".block-text-image") ||
            media.closest(".block-hero") ||
            media.closest(".block-card-content") ||
            media.closest(".block-image-cta") ||
            media.closest(".block-hero-simple") ||
            media.dataset.animated
          ) {
            return;
          }
          media.dataset.animated = "true";
          const parent = media.parentElement;
          if (parent) parent.style.overflow = "hidden";
          gsap.set(media, { scale: 1.05 });
          ScrollTrigger.create({
            trigger: media,
            start: "top 95%",
            once: true,
            onEnter: () => {
              gsap.to(media, {
                scale: 1,
                duration: 1.4,
                ease: "power2.out",
              });
            },
          });
        });
      });
    }

    window.paisanaReinitAnimations = () => {
      const main =
        document.querySelector(".page-content") ||
        document.getElementById("main");
      if (!main) return;
      ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger && main.contains(st.trigger as Node)) {
          st.kill();
        }
      });
      setupScrollAnimations(main);
    };

    const preloaderEl = document.getElementById("preloader");
    const onComplete = () => {
      requestAnimationFrame(() => setupScrollAnimations());
    };

    if (preloaderEl) {
      document.addEventListener("preloaderComplete", onComplete, {
        once: true,
      });
    } else {
      setupScrollAnimations();
    }

    return () => {
      document.removeEventListener("preloaderComplete", onComplete);
      delete window.paisanaReinitAnimations;
    };
  }, []);

  return null;
}
