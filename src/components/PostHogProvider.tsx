"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  captureEvent,
  capturePageView,
  detectBookingPlatform,
  detectSocialNetwork,
  initPostHog,
} from "@/lib/analytics";

const SCROLL_MILESTONES = [25, 50, 75, 90] as const;

function getLinkContext(link: HTMLAnchorElement): string {
  const tagged = link
    .closest("[data-analytics-context]")
    ?.getAttribute("data-analytics-context");
  if (tagged) return tagged;
  if (link.closest("header")) return "header";
  if (link.closest("footer")) return "footer";
  if (link.closest("main")) return "main";
  return "page";
}

export function PostHogProvider() {
  const pathname = usePathname();
  const lastTrackedUrlRef = useRef<string | null>(null);
  const reachedMilestonesRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    initPostHog();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    initPostHog();
    const currentUrl = window.location.href;
    if (lastTrackedUrlRef.current !== currentUrl) {
      lastTrackedUrlRef.current = currentUrl;
      capturePageView(currentUrl);
    }
    reachedMilestonesRef.current = new Set();
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let ticking = false;

    const checkScrollDepth = () => {
      ticking = false;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const percent = Math.round((window.scrollY / scrollable) * 100);
      const currentPath = window.location.pathname;

      for (const milestone of SCROLL_MILESTONES) {
        if (
          percent >= milestone &&
          !reachedMilestonesRef.current.has(milestone)
        ) {
          reachedMilestonesRef.current.add(milestone);
          captureEvent("scroll_depth_reached", {
            depth_percent: milestone,
            page_path: currentPath,
          });
        }
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(checkScrollDepth);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a");
      if (!(link instanceof HTMLAnchorElement)) return;

      const rawHref = link.getAttribute("href") || "";
      if (!rawHref) return;

      const sourcePage = window.location.pathname;
      const linkContext = getLinkContext(link);

      if (rawHref.toLowerCase().startsWith("mailto:")) {
        captureEvent("email_clicked", {
          email: rawHref.replace(/^mailto:/i, "").split("?")[0],
          source_page: sourcePage,
          link_context: linkContext,
        });
        return;
      }

      const resolvedHref = link.href || rawHref;
      const bookingPlatform = detectBookingPlatform(resolvedHref);
      if (bookingPlatform) {
        captureEvent("outbound_platform_clicked", {
          platform: bookingPlatform,
          href: resolvedHref,
          source_page: sourcePage,
          link_context: linkContext,
        });
        return;
      }

      const socialNetwork = detectSocialNetwork(resolvedHref);
      if (socialNetwork) {
        captureEvent("social_link_clicked", {
          network: socialNetwork,
          href: resolvedHref,
          source_page: sourcePage,
          link_context: linkContext,
        });
        return;
      }

      try {
        const parsed = new URL(resolvedHref, window.location.origin);
        const isSameOrigin = parsed.origin === window.location.origin;
        const normalizedPath = parsed.pathname.replace(/\/$/, "");
        if (isSameOrigin && normalizedPath === "/contact") {
          const ctaText =
            link.textContent?.trim() ||
            link.getAttribute("aria-label") ||
            "Reserve";
          captureEvent("cta_clicked", {
            cta_text: ctaText,
            destination: "/contact/",
            source_page: sourcePage,
            cta_location: linkContext,
          });
        }
      } catch {
        // Ignore malformed URLs.
      }
    };

    const onDetailsToggle = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLDetailsElement) || !target.open) return;
      const summary = target.querySelector("summary");
      const rawQuestion = summary?.textContent?.trim() || "";
      const question = rawQuestion.replace(/\s*\+$/, "").trim();
      if (!question) return;

      captureEvent("faq_opened", {
        question,
        page_path: window.location.pathname,
      });
    };

    document.addEventListener("click", onDocumentClick);
    document.addEventListener("toggle", onDetailsToggle, true);
    return () => {
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("toggle", onDetailsToggle, true);
    };
  }, []);

  return null;
}
