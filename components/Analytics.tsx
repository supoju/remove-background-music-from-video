"use client";

import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";

type Tags = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src: string; domain: string };
};
type Clarity = ((...args: unknown[]) => void) & { q?: IArguments[] };

export default function Analytics() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags: Tags | undefined = siteConfig.analyticsTags;
    if (!tags) return;
    const { ga4, gtm, clarity, cloudflare, plausible } = tags;
    const win = window as unknown as Window & {
      dataLayer: unknown[];
      gtag: (...args: unknown[]) => void;
      clarity: Clarity;
    };
    function load(src: string, prepare?: (script: HTMLScriptElement) => void) {
      if (Array.from(document.scripts).some(script => script.src === src)) return;
      const script = document.createElement("script");
      script.async = true;
      script.src = src;
      prepare?.(script);
      document.head.appendChild(script);
    }
    if (clarity) load(`https://www.clarity.ms/tag/${clarity}`, () => {
      win.clarity = win.clarity || function () {
        (win.clarity.q = win.clarity.q || []).push(arguments);
      };
    });
    if (plausible?.domain) {
      try {
        if (new URL(plausible.src).protocol === "https:") {
          load(plausible.src, script => script.setAttribute("data-domain", plausible.domain));
        }
      } catch { /* Ignore malformed analytics configuration. */ }
    }
    if (ga4) load(`https://www.googletagmanager.com/gtag/js?id=${ga4}`, () => {
      win.dataLayer = win.dataLayer || [];
      win.gtag = function () { win.dataLayer.push(arguments); };
      win.gtag("js", new Date());
      win.gtag("config", ga4);
    });
    if (gtm) load(`https://www.googletagmanager.com/gtm.js?id=${gtm}`, () => {
      win.dataLayer = win.dataLayer || [];
      win.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    });
    if (cloudflare) load("https://static.cloudflareinsights.com/beacon.min.js", script => {
      script.setAttribute("data-cf-beacon", JSON.stringify({ token: cloudflare }));
    });
  }, []);
  return null;
}
