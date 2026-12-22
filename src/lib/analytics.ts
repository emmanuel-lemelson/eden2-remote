"use client";

import posthog from "posthog-js";

const POSTHOG_KEY =
  process.env.NEXT_PUBLIC_POSTHOG_KEY ||
  "phc_CH9ReeBjomgTLqes3eP8KjhsnvXdoStymJqe6vF24Jwo";
const POSTHOG_UI_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_UI_HOST || "https://us.posthog.com";

let initialized = false;

function getPostHogApiHost(): string {
  if (process.env.NEXT_PUBLIC_POSTHOG_HOST) {
    return process.env.NEXT_PUBLIC_POSTHOG_HOST;
  }
  return process.env.NODE_ENV === "production"
    ? "/ingest"
    : "https://us.i.posthog.com";
}

export function initPostHog(): void {
  if (typeof window === "undefined" || !POSTHOG_KEY) return;
  if (initialized || posthog.__loaded) {
    initialized = true;
    return;
  }

  posthog.init(POSTHOG_KEY, {
    api_host: getPostHogApiHost(),
    ui_host: POSTHOG_UI_HOST,
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: true,
    capture_dead_clicks: true,
    capture_heatmaps: true,
    capture_performance: true,
    capture_exceptions: true,
    enable_recording_console_log: true,
    person_profiles: "always",
    persistence: "localStorage+cookie",
    session_recording: {
      maskAllInputs: false,
      maskTextSelector: "[data-ph-mask]",
      maskInputFn: (text, element) => {
        if (!element) return "*".repeat(text.length);
        const tag = element.tagName?.toLowerCase();
        const input = element as HTMLInputElement;
        const type = (input.type || "").toLowerCase();
        const name = (input.name || input.id || "").toLowerCase();
        const isSensitive =
          type === "password" ||
          type === "email" ||
          type === "tel" ||
          name === "name" ||
          name === "email" ||
          name === "phone" ||
          name.includes("email") ||
          name.includes("phone") ||
          name.includes("name") ||
          tag === "textarea" ||
          element.hasAttribute("data-ph-mask");
        return isSensitive ? "*".repeat(text.length) : text;
      },
    },
  });

  initialized = true;
}

export function captureEvent(
  eventName: string,
  properties?: Record<string, unknown>,
): void {
  if (typeof window === "undefined") return;
  if (!initialized && !posthog.__loaded) return;
  try {
    posthog.capture(eventName, properties);
  } catch {
    // Analytics must never interrupt user interactions.
  }
}

export function capturePageView(url: string): void {
  captureEvent("$pageview", { $current_url: url });
}

export function detectBookingPlatform(href: string): string | null {
  const lower = href.toLowerCase();
  if (lower.includes("airbnb.com")) return "Airbnb";
  if (lower.includes("vrbo.com")) return "Vrbo";
  if (lower.includes("expedia.com")) return "Expedia";
  if (lower.includes("theknot.com")) return "The Knot";
  if (lower.includes("zola.com")) return "Zola";
  if (lower.includes("weddingwire.com")) return "WeddingWire";
  return null;
}

export function detectSocialNetwork(href: string): string | null {
  const lower = href.toLowerCase();
  if (lower.includes("instagram.com")) return "Instagram";
  if (lower.includes("facebook.com")) return "Facebook";
  if (lower.includes("x.com") || lower.includes("twitter.com")) return "X";
  if (lower.includes("linkedin.com")) return "LinkedIn";
  return null;
}
