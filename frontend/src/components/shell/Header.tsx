"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import gsap from "gsap";
import { Link, usePathname } from "@/i18n/navigation";
import { media } from "../../../content/context";
import { site } from "../../../content/site";

const ExternalIcon = () => (
  <svg
    width="7"
    height="7"
    viewBox="0 0 7 7"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M-0.000109392 5.89196L1.19427 4.74309L4.86839 1.09171L5.23239 0.761836L5.20964 0.727711L4.37927 0.841461H0.830266V-0.000289448H6.34714L6.52914 0.181711V5.70996H5.69877V2.13821L5.81252 1.33059L5.76702 1.29646L5.42577 1.67184L1.92227 5.19809L0.636891 6.51759L-0.000109392 5.89196Z"
      fill="currentColor"
    />
  </svg>
);

/**
 * Header + mega-menu — visual parity with Paisana, with always-visible bar chrome.
 */
export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const isOpenRef = useRef(false);
  const pathname = usePathname();
  const locale = useLocale();
  const tSite = useTranslations("site");
  const tHeader = useTranslations("header");
  const [langOpen, setLangOpen] = useState(false);

  // Close the language dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest(".block-header__lang")) return;
      setLangOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const toggle = header.querySelector<HTMLButtonElement>(
      ".block-header__toggle",
    );
    const closeBtn = header.querySelector<HTMLButtonElement>(
      ".block-header__close",
    );
    const menu = header.querySelector<HTMLElement>(".block-header__menu");
    const navLinks = header.querySelectorAll<HTMLAnchorElement>(
      ".block-header__nav a",
    );
    const social = header.querySelector<HTMLElement>(".block-header__social");
    const logo = header.querySelector<HTMLElement>(".block-header__logo");
    const bookBtn = header.querySelector<HTMLElement>(
      ".block-header__book-btn",
    );
    const barEls = [logo, bookBtn, toggle].filter(Boolean) as HTMLElement[];

    /** Bar chrome must never stay at opacity 0 (race with preloader / GSAP). */
    function ensureBarVisible() {
      barEls.forEach((el) => {
        gsap.set(el, { clearProps: "opacity,visibility,transform" });
        el.style.opacity = "1";
        el.style.visibility = "visible";
      });
    }

    function entranceAnimation() {
      // Soft fade-in without risk of getting stuck invisible
      gsap.set(barEls, { opacity: 0, y: (i) => (i === 0 ? 12 : -8) });
      gsap.to(barEls, {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: "power2.out",
        delay: 0.15,
        onComplete: ensureBarVisible,
      });
    }

    // If preloader already finished (or missing), animate/show bar now
    const preloaderEl = document.getElementById("preloader");
    if (preloaderEl && document.body.classList.contains("is-loading")) {
      const onDone = () => entranceAnimation();
      document.addEventListener("preloaderComplete", onDone, { once: true });
      // Failsafe: never leave chrome hidden
      const failsafe = window.setTimeout(() => {
        ensureBarVisible();
      }, 9000);
      // store for cleanup
      (header as HTMLElement & { __headerFailsafe?: number }).__headerFailsafe =
        failsafe;
    } else {
      // Preloader already gone — show immediately, optional micro-entrance
      entranceAnimation();
    }

    function createTimeline() {
      if (!menu) return null;

      const tl = gsap.timeline({ paused: true });

      tl.fromTo(
        menu,
        { height: 0, opacity: 0 },
        {
          height: "auto",
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
        },
        0,
      );

      tl.fromTo(
        navLinks,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.045,
          ease: "power2.out",
        },
        0.12,
      );

      if (social) {
        tl.fromTo(
          social,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
          0.28,
        );
      }

      return tl;
    }

    function openMenu() {
      if (isOpenRef.current || !menu || !header) return;
      isOpenRef.current = true;
      header.classList.add("is-menu-open");
      menu.classList.add("is-open");
      toggle?.setAttribute("aria-expanded", "true");
      menu.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      window.stopLenis?.();

      // Rebuild timeline each open so reverse/stale state never sticks
      timelineRef.current?.kill();
      timelineRef.current = createTimeline();
      timelineRef.current?.play(0);

      // CSS already forces opacity:1 when .is-open — belt & suspenders:
      window.setTimeout(() => {
        if (!isOpenRef.current) return;
        navLinks.forEach((a) => {
          a.style.opacity = "1";
          a.style.transform = "none";
        });
        if (social) {
          social.style.opacity = "1";
          social.style.transform = "none";
        }
      }, 500);
    }

    function closeMenu(opts?: { instant?: boolean }) {
      if (!isOpenRef.current || !menu || !header) return;
      isOpenRef.current = false;
      header.classList.remove("is-menu-open");
      toggle?.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      window.startLenis?.();

      const finish = () => {
        menu.classList.remove("is-open");
        navLinks.forEach((a) => {
          gsap.set(a, { clearProps: "opacity,transform" });
        });
        if (social) gsap.set(social, { clearProps: "opacity,transform" });
        gsap.set(menu, { clearProps: "height,opacity" });
      };

      if (opts?.instant) {
        // Navigation: kill timeline immediately — no reverse vs React race
        timelineRef.current?.kill();
        timelineRef.current = null;
        finish();
      } else if (timelineRef.current) {
        timelineRef.current.reverse();
        gsap.delayedCall(0.45, () => {
          if (!isOpenRef.current) finish();
        });
      } else {
        finish();
      }

      ensureBarVisible();
    }

    const onToggle = () => (isOpenRef.current ? closeMenu() : openMenu());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpenRef.current) closeMenu();
    };
    const onMenuClick = (e: MouseEvent) => {
      if (e.target === menu) closeMenu();
    };
    const onCloseClick = () => closeMenu();
    // Instant close when following a route link (Next.js navigation)
    const onNavNavigate = () => closeMenu({ instant: true });

    toggle?.addEventListener("click", onToggle);
    closeBtn?.addEventListener("click", onCloseClick);
    navLinks.forEach((link) => link.addEventListener("click", onNavNavigate));
    document.addEventListener("keydown", onKey);
    menu?.addEventListener("click", onMenuClick);

    (header as HTMLElement & { __closeMenu?: () => void }).__closeMenu = () =>
      closeMenu({ instant: true });

    return () => {
      const fs = (header as HTMLElement & { __headerFailsafe?: number })
        .__headerFailsafe;
      if (fs) window.clearTimeout(fs);
      toggle?.removeEventListener("click", onToggle);
      closeBtn?.removeEventListener("click", onCloseClick);
      navLinks.forEach((link) =>
        link.removeEventListener("click", onNavNavigate),
      );
      document.removeEventListener("keydown", onKey);
      menu?.removeEventListener("click", onMenuClick);
      timelineRef.current?.kill();
    };
  }, []);

  return (
    <header
      id="header"
      ref={headerRef}
      className="block-header site-header"
      data-animate
      aria-label="Main header"
    >
      <div className="block-header__container">
        <Link href="/book" className="block-header__book-btn">
          <span>{tHeader("bookNow")}</span>
        </Link>

        <Link href="/" className="block-header__logo" aria-label={tSite("title")}>
          <img
            src={media.brand.logoLight}
            alt="Karagat Hotel"
            className="block-header__logo-light"
            width={950}
            height={217}
          />
          <img
            src={media.brand.logoDark}
            alt="Karagat Hotel"
            className="block-header__logo-dark"
            width={980}
            height={217}
          />
        </Link>

        <div className="block-header__lang">
          <button
            type="button"
            className="block-header__lang-toggle"
            aria-haspopup="listbox"
            aria-expanded={langOpen}
            onClick={() => setLangOpen((v) => !v)}
          >
            <span className="block-header__lang-toggle-label">
              {locale === "ky" ? "КР" : locale === "ru" ? "РУ" : "EN"}
            </span>
            <svg
              className="block-header__lang-toggle-arrow"
              width="8"
              height="5"
              viewBox="0 0 8 5"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1 1L4 4L7 1"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {langOpen && (
            <ul className="block-header__lang-menu" role="listbox" aria-label="Языки">
              {(["ky", "ru", "en"] as const).map((loc) => (
                <li key={loc} role="option" aria-selected={locale === loc}>
                  <Link
                    href={pathname}
                    locale={loc}
                    className={
                      "block-header__lang-link" +
                      (locale === loc ? " is-active" : "")
                    }
                    onClick={() => setLangOpen(false)}
                  >
                    {loc === "ky" ? "КР" : loc === "ru" ? "РУ" : "EN"}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          className="block-header__toggle"
          aria-label={tHeader("aria.toggle")}
          aria-expanded="false"
        >
          <span className="block-header__toggle-line" />
          <span className="block-header__toggle-line" />
          <span className="block-header__toggle-line" />
        </button>
      </div>

      <nav
        className="block-header__menu"
        aria-hidden="true"
        aria-label="Main navigation"
      >
        <div className="block-header__menu-container">
          <div className="block-header__menu-inner">
            <button
              type="button"
              className="block-header__close"
              aria-label={tHeader("aria.close")}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M6 6L18 18"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <ul className="block-header__nav">
              {(
                [
                  { href: "/", label: tSite("nav.home") },
                  { href: "/rooms", label: tSite("nav.rooms") },
                  { href: "/gallery", label: tSite("nav.gallery") },
                  { href: "/location", label: tSite("nav.location") },
                  { href: "/about", label: tSite("nav.about") },
                ] as const
              ).map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>

            <div className="block-header__social">
              <a
                href={site.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram <ExternalIcon />
              </a>
            </div>

            <div className="header-image">
              <img
                src={media.brand.headerMenuImage}
                alt=""
                className="block-header__menu-image"
                loading="lazy"
              />
              <div className="header-image__text">
                <p className="header-image__text-left eyebrow">
                  {tHeader("taglineLeft")}
                </p>
                <p className="header-image__text-right eyebrow">
                  {tHeader("taglineRight")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
