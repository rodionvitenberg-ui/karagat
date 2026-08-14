"use client";

import gsap from "gsap";
// Swiper 8 typings vs package exports — import runtime ESM
// @ts-expect-error swiper 8 package exports omit clean types for this path
import Swiper from "swiper/swiper.esm.js";

type Initable = HTMLElement & {
  _paisanaInit?: boolean;
  _paisanaSliderInit?: boolean;
  _paisanaGalleryInit?: boolean;
  _splitGalleryInit?: boolean;
  _heroCarouselTimer?: number;
};

function qsAll<T extends Element>(
  root: ParentNode,
  sel: string,
): NodeListOf<T> {
  return root.querySelectorAll<T>(sel);
}

const HERO_SLIDE_INTERVAL = 6000;

/** Stop any pending autoplay timer for a hero carousel. */
function stopHeroCarousel(hero: HTMLElement) {
  const timer = (hero as Initable)._heroCarouselTimer;
  if (timer !== undefined) {
    window.clearInterval(timer);
    (hero as Initable)._heroCarouselTimer = undefined;
  }
}

/**
 * Wire the hero backdrop slides into a restrained crossfade carousel.
 * Class-driven (CSS transition handles the fade), with autoplay that pauses
 * on hover/focus and respects prefers-reduced-motion.
 */
function initHeroCarousel(
  hero: HTMLElement,
  root: ParentNode,
): void {
  const slides = Array.from(
    root.querySelectorAll<HTMLElement>(".block-hero__slide"),
  );
  if (slides.length <= 1) return;

  const prevBtn = hero.querySelector<HTMLElement>(".block-hero__nav-prev");
  const nextBtn = hero.querySelector<HTMLElement>(".block-hero__nav-next");
  const progressBar = hero.querySelector<HTMLElement>(
    ".block-hero__progress-bar",
  );
  const progress = hero.querySelector<HTMLElement>(".block-hero__progress");

  let current = slides.findIndex((s) => s.classList.contains("is-active"));
  if (current < 0) current = 0;

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderProgress() {
    if (progressBar) {
      const max = slides.length - 1;
      progressBar.style.width =
        (max > 0 ? (current / max) * 100 : 100) + "%";
    }
    progress?.setAttribute("aria-valuenow", String(current));
  }

  function goTo(index: number): void {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    if (index === current) return;

    const oldSlide = slides[current];
    const newSlide = slides[index];
    if (!oldSlide || !newSlide) return;

    oldSlide.classList.remove("is-active");
    newSlide.classList.add("is-active");
    slides.forEach((slide, i) => {
      slide.setAttribute("aria-hidden", String(i !== index));
    });
    current = index;
    renderProgress();
  }

  function startAutoplay(): void {
    if (reducedMotion || slides.length <= 1) return;
    stopHeroCarousel(hero);
    (hero as Initable)._heroCarouselTimer = window.setInterval(
      () => goTo(current + 1),
      HERO_SLIDE_INTERVAL,
    );
  }

  prevBtn?.addEventListener("click", () => {
    stopHeroCarousel(hero);
    goTo(current - 1);
    startAutoplay();
  });
  nextBtn?.addEventListener("click", () => {
    stopHeroCarousel(hero);
    goTo(current + 1);
    startAutoplay();
  });

  hero.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopHeroCarousel(hero);
      goTo(current - 1);
      startAutoplay();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stopHeroCarousel(hero);
      goTo(current + 1);
      startAutoplay();
    }
  });

  let startX = 0;
  hero.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
    },
    { passive: true },
  );
  hero.addEventListener(
    "touchend",
    (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        stopHeroCarousel(hero);
        goTo(diff > 0 ? current + 1 : current - 1);
        startAutoplay();
      }
    },
    { passive: true },
  );

  hero.addEventListener("mouseenter", () => stopHeroCarousel(hero));
  hero.addEventListener("mouseleave", () => startAutoplay());
  hero.addEventListener("focusin", () => stopHeroCarousel(hero));
  hero.addEventListener("focusout", () => {
    if (!hero.contains(document.activeElement)) startAutoplay();
  });

  renderProgress();
  startAutoplay();
}

/** Hero entrance (port of block-hero/script.js) */
function initHero(root: ParentNode = document) {
  qsAll<HTMLElement>(root, ".block-hero[data-animate]").forEach((hero) => {
    if (hero.dataset.initialized) return;
    hero.dataset.initialized = "true";
    stopHeroCarousel(hero);

    const title = hero.querySelector<HTMLElement>(".block-hero__title");
    const bg = hero.querySelector<HTMLElement>(
      ".block-hero__bg img, .block-hero__bg video, .block-hero__bg-media",
    );

    let titleWords: NodeListOf<HTMLElement> | [] = [];
    if (title && !title.dataset.splitHero) {
      title.dataset.splitHero = "true";
      const words = (title.textContent ?? "").trim().split(/\s+/);
      title.innerHTML = words
        .map(
          (word) =>
            `<span class="block-hero__title-word"><span class="block-hero__title-word-inner">${word}</span></span>`,
        )
        .join(" ");
      titleWords = title.querySelectorAll(".block-hero__title-word-inner");
    }

    if (titleWords.length) gsap.set(titleWords, { yPercent: 110 });
    if (bg) gsap.set(bg, { scale: 1.15 });

    const run = () => {
      const tl = gsap.timeline({
        delay: 0.2,
        onComplete: () => hero.classList.add("is-animated"),
      });
      if (bg) {
        tl.to(bg, { scale: 1, duration: 2, ease: "power2.out" }, 0);
      }
      if (titleWords.length) {
        tl.to(
          titleWords,
          {
            yPercent: 0,
            duration: 1.2,
            ease: "power4.out",
            stagger: { amount: 0.4, from: "start" },
          },
          0.1,
        );
      }
    };

    if (document.getElementById("preloader")) {
      document.addEventListener("preloaderComplete", run, { once: true });
    } else {
      run();
    }

    if (hero.hasAttribute("data-hero-carousel")) {
      initHeroCarousel(hero, hero);
    }
  });
}

/** Swiper slider (port of block-slider/script.js) */
function initSlider(root: ParentNode = document) {
  qsAll<Initable>(root, ".block-slider").forEach((block) => {
    if (block._paisanaSliderInit) return;
    block._paisanaSliderInit = true;

    const swiperEl = block.querySelector<HTMLElement>(".block-slider__swiper");
    const prevBtn = block.querySelector<HTMLElement>(".block-slider__nav-prev");
    const nextBtn = block.querySelector<HTMLElement>(".block-slider__nav-next");
    const progressBar = block.querySelector<HTMLElement>(
      ".block-slider__progress-bar",
    );
    if (!swiperEl) return;

    const totalSlides = swiperEl.querySelectorAll(".swiper-slide").length;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateProgress = (swiper: any) => {
      if (!progressBar) return;
      const spv =
        typeof swiper.params.slidesPerView === "number"
          ? swiper.params.slidesPerView
          : 1;
      const maxIndex = Math.max(0, totalSlides - Math.floor(spv));
      progressBar.style.width =
        (maxIndex > 0 ? (swiper.activeIndex / maxIndex) * 100 : 100) + "%";
    };

    // destroy previous instance if any (ignore errors — node may be detaching)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existing = (swiperEl as any).swiper;
    if (existing) {
      try {
        existing.destroy(true, true);
      } catch {
        /* ignore */
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (swiperEl as any).swiper = undefined;
    }

    // NOTE: observer/observeParents intentionally disabled. With React unmounting
    // the page container during navigation, a live MutationObserver made Swiper
    // re-arrange slides over already-detached nodes → NotFoundError removeChild.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const swiper: any = new (Swiper as any)(swiperEl, {
      slidesPerView: 1,
      spaceBetween: 16,
      grabCursor: true,
      breakpoints: {
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
      on: {
        init() {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          updateProgress(this as any);
        },
        slideChange() {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          updateProgress(this as any);
        },
      },
    });

    prevBtn?.addEventListener("click", () => swiper.slidePrev());
    nextBtn?.addEventListener("click", () => swiper.slideNext());
  });
}

/** Gallery filters + lightbox (port of block-gallery/script.js) */
function initGallery(root: ParentNode = document) {
  const VISIBLE_LIMIT = 9;

  qsAll<Initable>(root, ".block-gallery").forEach((block) => {
    if (block._paisanaGalleryInit) return;
    block._paisanaGalleryInit = true;

    const filterBtns = block.querySelectorAll<HTMLElement>(
      ".block-gallery__filter-btn",
    );
    const items = Array.from(
      block.querySelectorAll<HTMLElement>(".block-gallery__item"),
    );
    const viewMoreBtn = block.querySelector<HTMLElement>(
      ".block-gallery__view-more",
    );
    const footer = block.querySelector<HTMLElement>(".block-gallery__footer");

    const activeBtn = block.querySelector<HTMLElement>(
      ".block-gallery__filter-btn.is-active",
    );
    let currentFilter = activeBtn?.dataset.filter || "all";
    let expanded = false;
    let isFirstRender = true;
    let animating = false;

    const EXIT_DURATION = 300;
    const STAGGER_DELAY = 40;

    function getFilteredItems() {
      if (currentFilter === "all") return items;
      return items.filter((item) => item.dataset.category === currentFilter);
    }

    function updateFooter(filtered: HTMLElement[]) {
      if (footer) {
        footer.style.display =
          filtered.length > VISIBLE_LIMIT ? "" : "none";
      }
      if (viewMoreBtn) {
        const span = viewMoreBtn.querySelector("span");
        if (span) span.textContent = expanded ? "View Less" : "View More";
      }
    }

    function shouldBeVisible(item: HTMLElement, filtered: HTMLElement[]) {
      const matches =
        currentFilter === "all" || item.dataset.category === currentFilter;
      const within = expanded || filtered.indexOf(item) < VISIBLE_LIMIT;
      return matches && within;
    }

    function render() {
      const filtered = getFilteredItems();
      if (isFirstRender) {
        items.forEach((item) => {
          item.classList.toggle("is-hidden", !shouldBeVisible(item, filtered));
        });
        updateFooter(filtered);
        isFirstRender = false;
        return;
      }
      if (animating) return;
      animating = true;

      const toHide: HTMLElement[] = [];
      const toShow: HTMLElement[] = [];
      items.forEach((item) => {
        const visible = shouldBeVisible(item, filtered);
        const currently =
          !item.classList.contains("is-hidden") &&
          !item.classList.contains("is-animating-out");
        if (visible && !currently) toShow.push(item);
        else if (!visible && currently) toHide.push(item);
      });

      toHide.forEach((item) => item.classList.add("is-animating-out"));
      const exitWait = toHide.length > 0 ? EXIT_DURATION : 0;

      window.setTimeout(() => {
        toHide.forEach((item) => {
          item.classList.add("is-hidden");
          item.classList.remove("is-animating-out");
        });
        toShow.forEach((item) => {
          item.classList.remove("is-hidden");
          item.classList.add("is-animating-in");
        });
        updateFooter(filtered);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            toShow.forEach((item, index) => {
              item.style.transitionDelay = index * STAGGER_DELAY + "ms";
              item.classList.remove("is-animating-in");
            });
            const cleanupDelay = toShow.length * STAGGER_DELAY + 400;
            window.setTimeout(() => {
              toShow.forEach((item) => {
                item.style.transitionDelay = "";
              });
              animating = false;
            }, cleanupDelay);
            if (toShow.length === 0) animating = false;
          });
        });
      }, exitWait);
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter || "all";
        expanded = false;
        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        render();
      });
    });

    viewMoreBtn?.addEventListener("click", () => {
      expanded = !expanded;
      render();
    });

    render();

    // Lightbox
    const lightbox = block.querySelector<HTMLElement>(".block-gallery__lightbox");
    if (!lightbox) return;

    const overlay = block.querySelector(".block-gallery__lightbox-overlay");
    const closeBtn = block.querySelector(".block-gallery__lightbox-close");
    const prevBtn = block.querySelector(".block-gallery__lightbox-prev");
    const nextBtn = block.querySelector(".block-gallery__lightbox-next");
    const mainImage = block.querySelector<HTMLImageElement>(
      ".block-gallery__lightbox-image",
    );
    const thumbsTrack = block.querySelector<HTMLElement>(
      ".block-gallery__lightbox-thumbs-track",
    );
    const currentEl = block.querySelector(".block-gallery__lightbox-current");
    const totalEl = block.querySelector(".block-gallery__lightbox-total");
    const progressBar = block.querySelector<HTMLElement>(
      ".block-gallery__lightbox-progress-bar",
    );

    if (
      !overlay ||
      !closeBtn ||
      !prevBtn ||
      !nextBtn ||
      !mainImage ||
      !thumbsTrack ||
      !currentEl ||
      !totalEl ||
      !progressBar
    ) {
      return;
    }

    let currentIndex = 0;
    let images: { src: string; thumb: string; alt: string }[] = [];

    function buildImagesArray() {
      images = [];
      block
        .querySelectorAll<HTMLElement>(".block-gallery__item:not(.is-hidden)")
        .forEach((item) => {
          const img = item.querySelector<HTMLImageElement>(
            ".block-gallery__image",
          );
          if (!img) return;
          images.push({
            src: img.dataset.full || img.src,
            thumb: img.src,
            alt: img.alt || "",
          });
        });
    }

    function updateThumbnails() {
      thumbsTrack!.innerHTML = "";
      images.forEach((img, index) => {
        const thumb = document.createElement("div");
        thumb.className =
          "block-gallery__lightbox-thumb" +
          (index === currentIndex ? " is-active" : "");
        thumb.innerHTML = `<img src="${img.thumb}" alt="${img.alt}">`;
        thumb.addEventListener("click", () => goToImage(index));
        thumbsTrack!.appendChild(thumb);
      });
    }

    function updateDisplay() {
      if (!images.length) return;
      mainImage!.src = images[currentIndex].src;
      mainImage!.alt = images[currentIndex].alt;
      currentEl!.textContent = String(currentIndex + 1).padStart(2, "0");
      totalEl!.textContent = String(images.length).padStart(2, "0");
      progressBar!.style.width =
        ((currentIndex + 1) / images.length) * 100 + "%";
      thumbsTrack!
        .querySelectorAll(".block-gallery__lightbox-thumb")
        .forEach((t, i) => t.classList.toggle("is-active", i === currentIndex));
    }

    function goToImage(index: number) {
      currentIndex =
        index < 0 ? images.length - 1 : index >= images.length ? 0 : index;
      updateDisplay();
    }

    function openLightbox(index: number) {
      buildImagesArray();
      currentIndex = index;
      updateThumbnails();
      updateDisplay();
      lightbox!.classList.add("is-open");
      document.body.style.overflow = "hidden";
      window.stopLenis?.();
    }

    function closeLightbox() {
      lightbox!.classList.remove("is-open");
      document.body.style.overflow = "";
      window.startLenis?.();
    }

    block.querySelectorAll(".block-gallery__item").forEach((item) => {
      item.addEventListener("click", () => {
        const visible = Array.from(
          block.querySelectorAll(".block-gallery__item:not(.is-hidden)"),
        );
        openLightbox(visible.indexOf(item));
      });
    });

    closeBtn.addEventListener("click", closeLightbox);
    overlay.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", () => goToImage(currentIndex - 1));
    nextBtn.addEventListener("click", () => goToImage(currentIndex + 1));

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goToImage(currentIndex - 1);
      if (e.key === "ArrowRight") goToImage(currentIndex + 1);
    });
  });
}

/**
 * Split Content block galleries (Events venues, Location hero, Home sections)
 * Port of blocks/split-content/script.js
 */
function initSplitGalleries(root: ParentNode = document) {
  qsAll<HTMLElement>(root, ".block-split-content").forEach((block) => {
    const gallery = block.querySelector<Initable>("[data-gallery]");
    if (!gallery || gallery._splitGalleryInit) return;
    gallery._splitGalleryInit = true;

    const slides = gallery.querySelectorAll<HTMLElement>(".split-gallery__slide");
    const dots = gallery.querySelectorAll<HTMLElement>(".split-gallery__dot");
    const prevBtn = gallery.querySelector<HTMLElement>("[data-prev]");
    const nextBtn = gallery.querySelector<HTMLElement>("[data-next]");
    const panels = block.querySelectorAll<HTMLElement>(".split-content-panel");
    let current = 0;
    const total = slides.length;

    if (total <= 1) return;

    // Ensure first slide is active if none is
    if (![...slides].some((s) => s.classList.contains("is-active"))) {
      slides[0]?.classList.add("is-active");
      dots[0]?.classList.add("is-active");
      panels[0]?.classList.add("is-active");
    } else {
      current = [...slides].findIndex((s) => s.classList.contains("is-active"));
      if (current < 0) current = 0;
    }

    function goTo(index: number) {
      if (index < 0) index = total - 1;
      if (index >= total) index = 0;

      const oldSlide = slides[current];
      const newSlide = slides[index];
      if (!oldSlide || !newSlide) return;

      const oldVideo = oldSlide.querySelector("video");
      if (oldVideo) {
        oldVideo.pause();
        oldVideo.removeAttribute("autoplay");
      }

      oldSlide.classList.remove("is-active");
      dots[current]?.classList.remove("is-active");
      panels[current]?.classList.remove("is-active");

      current = index;

      newSlide.classList.add("is-active");
      dots[current]?.classList.add("is-active");
      panels[current]?.classList.add("is-active");

      const newVideo = newSlide.querySelector("video");
      if (newVideo) {
        newVideo.setAttribute("autoplay", "");
        void newVideo.play().catch(() => {});
      }
    }

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        goTo(parseInt(dot.dataset.index || "0", 10));
      });
    });

    prevBtn?.addEventListener("click", () => goTo(current - 1));
    nextBtn?.addEventListener("click", () => goTo(current + 1));

    let startX = 0;
    const threshold = 50;
    gallery.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX;
      },
      { passive: true },
    );
    gallery.addEventListener(
      "touchend",
      (e) => {
        const diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > threshold) {
          goTo(diff > 0 ? current + 1 : current - 1);
        }
      },
      { passive: true },
    );
  });
}

/** Autoplay muted videos in main (hero-simple, cards, etc.) */
function initVideos(root: ParentNode = document) {
  qsAll<HTMLVideoElement>(root, "video").forEach((video) => {
    video.muted = true;
    video.playsInline = true;
    if (video.hasAttribute("autoplay") || video.closest(".is-active")) {
      void video.play().catch(() => {});
    }
  });
}

/** Contact / CF7 form mock + validation */
function initForms(root: ParentNode = document) {
  // CF7 forms — prevent real submit, show demo success
  qsAll<HTMLFormElement>(root, ".wpcf7-form").forEach((form) => {
    if ((form as Initable)._paisanaInit) return;
    (form as Initable)._paisanaInit = true;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.classList.add("is-demo-sent");
      const out = form.querySelector(".wpcf7-response-output");
      if (out) {
        out.textContent =
          "Thank you. This is an offline demo — your message was not sent.";
        out.setAttribute("aria-hidden", "false");
      }
    });
  });

  // Contact block forms
  qsAll<HTMLFormElement>(root, ".form-contact form, .block-contact form").forEach(
    (form) => {
      if ((form as Initable)._paisanaInit) return;
      (form as Initable)._paisanaInit = true;
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const btn = form.querySelector("button, input[type=submit]");
        if (btn && "textContent" in btn) {
          const el = btn as HTMLElement;
          const prev = el.textContent;
          el.textContent = "SENT (DEMO)";
          window.setTimeout(() => {
            if (prev) el.textContent = prev;
          }, 2500);
        }
      });
    });
}

/**
 * Destroy every Swiper instance inside a root (used right before React unmounts
 * a page, so a live observer/destroy never races with removeChild).
 */
export function destroySwiperIn(root: ParentNode) {
  root.querySelectorAll<Initable>(".block-slider__swiper").forEach((el) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sw = (el as any).swiper as
      | { destroy: (deleteInstance: boolean, cleanStyles: boolean) => void }
      | undefined;
    if (sw?.destroy) {
      try {
        sw.destroy(true, true);
      } catch {
        /* ignore */
      }
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (el as any).swiper = undefined;
  });
}

/**
 * Clear per-block init flags inside a root (before re-init after navigation).
 */
export function resetBlockFlags(root: ParentNode = document) {
  root.querySelectorAll<Initable>(".block-slider").forEach((el) => {
    delete el._paisanaSliderInit;
  });
  destroySwiperIn(root);
  root.querySelectorAll<Initable>(".block-gallery").forEach((el) => {
    delete el._paisanaGalleryInit;
  });
  root.querySelectorAll<Initable>("[data-gallery]").forEach((el) => {
    delete el._splitGalleryInit;
  });
  root.querySelectorAll<HTMLElement>(".block-hero").forEach((el) => {
    stopHeroCarousel(el);
    delete el.dataset.initialized;
  });
  root.querySelectorAll<Initable>("form").forEach((el) => {
    delete el._paisanaInit;
  });
}

/**
 * Re-run all interactive block inits (Swup paisana:reinit equivalent).
 */
export function initAllBlocks(root?: ParentNode) {
  try {
    const scope: ParentNode = root ?? document;
    if (root) resetBlockFlags(root);
    initHero(scope);
    initSlider(scope);
    initGallery(scope);
    initSplitGalleries(scope);
    initVideos(scope);
    initForms(scope);
  } catch (e) {
    console.warn("Block init error:", e);
  }
}