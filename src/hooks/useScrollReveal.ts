import { useEffect } from "react";

/*
 * Cards and panels float up softly the first time they scroll into view.
 * Elements that appear later (after data loads, or on another page) are
 * picked up too. Nothing is hidden for visitors who ask for less motion.
 */
const REVEAL = [
  ".shop-card:not(.shop-card--skeleton)",
  ".home-new-card",
  ".home-category",
  ".library-card:not(.library-card--skeleton)",
  ".library-cta",
  ".product-info:not(.product-info--skeleton)",
  ".product-details",
  ".ar-card",
  ".ar-size",
  ".ar-qr",
  ".ar-step",
  ".ar-tips",
].join(", ");

const STAGGER_MS = 70;
const MAX_STAGGER = 6;

export function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        let index = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          element.style.transitionDelay = `${Math.min(index++, MAX_STAGGER) * STAGGER_MS}ms`;
          element.classList.add("is-revealed");
          observer.unobserve(element);
          // Hover and other effects should not wait for the stagger delay later on.
          window.setTimeout(() => element.style.removeProperty("transition-delay"), 900);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const watch = () => {
      document.querySelectorAll<HTMLElement>(REVEAL).forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        element.classList.add("reveal");
        observer.observe(element);
      });
    };

    watch();
    const mutations = new MutationObserver(watch);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);
}
