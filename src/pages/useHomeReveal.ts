import { useLayoutEffect, type RefObject } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const revealLine = 0.68;

function revealLimit(viewportHeight: number) {
  return Math.round(viewportHeight * revealLine);
}

function hasEntered(rect: DOMRect, viewportHeight: number) {
  return rect.top <= revealLimit(viewportHeight);
}

function rootMarginFor(viewportHeight: number) {
  return `0px 0px -${viewportHeight - revealLimit(viewportHeight)}px 0px`;
}

/**
 * Marks off-screen homepage blocks after the first layout, then reveals them
 * on scroll. Content stays visible when JavaScript is off, motion is reduced,
 * or an element is already in view.
 */
export function useHomeReveal(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const motion = window.matchMedia(reducedMotionQuery);
    if (motion.matches) return;

    let observer: IntersectionObserver | undefined;
    let observedHeight = 0;
    const watched: HTMLElement[] = [];
    const removeFocusListeners: Array<() => void> = [];
    let frame = 0;

    const stillWaiting = (element: HTMLElement) => {
      if (!element.isConnected || element.classList.contains("is-revealed")) return false;
      return !(element.dataset.revealGroup === "steps" && element.parentElement?.classList.contains("is-revealed"));
    };

    const show = (element: HTMLElement) => {
      if (element.dataset.revealGroup === "steps") element.parentElement?.classList.add("is-revealed");
      else element.classList.add("is-revealed");
      observer?.unobserve(element);
    };

    const connectObserver = () => {
      const viewportHeight = window.innerHeight;
      if (observer && observedHeight === viewportHeight) return;
      observedHeight = viewportHeight;
      observer?.disconnect();
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) revealIfEntered();
      }, { rootMargin: rootMarginFor(viewportHeight), threshold: 0 });
      for (const element of watched) {
        if (stillWaiting(element)) observer.observe(element);
      }
    };

    const clearMotionState = () => {
      observer?.disconnect();
      for (const element of root.querySelectorAll(".is-pending, .is-revealed")) {
        element.classList.remove("is-pending", "is-revealed");
      }
    };

    let scrollFrame = 0;
    let resizeFrame = 0;

    const revealIfEntered = () => {
      const viewportHeight = window.innerHeight;
      for (const element of watched) {
        if (!stillWaiting(element)) continue;
        if (hasEntered(element.getBoundingClientRect(), viewportHeight)) show(element);
      }
    };

    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        revealIfEntered();
      });
    };

    const onResize = () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        connectObserver();
        revealIfEntered();
      });
    };

    frame = window.requestAnimationFrame(() => {
      const viewportHeight = window.innerHeight;
      const belowFold = (element: HTMLElement) => element.getBoundingClientRect().top >= viewportHeight - 32;

      const watch = (element: HTMLElement) => {
        element.classList.add("is-pending");
        watched.push(element);
      };

      for (const element of root.querySelectorAll<HTMLElement>("[data-reveal]")) {
        if (element.getAttribute("data-reveal") === "steps") {
          const items = [...element.children].filter((node): node is HTMLElement => node instanceof HTMLElement);
          const hiddenItems = items.filter(belowFold);
          if (hiddenItems.length === 0) continue;
          if (hiddenItems.length === items.length) {
            watch(element);
            continue;
          }
          for (const item of hiddenItems) item.classList.add("is-pending");
          watch(hiddenItems[0]);
          hiddenItems[0].dataset.revealGroup = "steps";
          continue;
        }

        if (belowFold(element)) watch(element);
      }

      if (watched.length === 0) return;

      for (const element of watched) {
        const onFocusIn = () => show(element);
        element.addEventListener("focusin", onFocusIn);
        removeFocusListeners.push(() => element.removeEventListener("focusin", onFocusIn));
      }

      connectObserver();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      revealIfEntered();
    });

    const onMotionChange = () => {
      if (!motion.matches) return;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      clearMotionState();
    };
    motion.addEventListener("change", onMotionChange);

    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(scrollFrame);
      window.cancelAnimationFrame(resizeFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      motion.removeEventListener("change", onMotionChange);
      for (const remove of removeFocusListeners) remove();
      clearMotionState();
    };
  }, [rootRef]);
}
