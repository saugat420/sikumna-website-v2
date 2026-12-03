"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ANALYTICS_CONSENT_STORAGE_KEY, GA_MEASUREMENT_ID, GTM_CONTAINER_ID } from "@/lib/analytics";
import styles from "./GoogleAnalytics.module.css";

type ConsentPreference = "unknown" | "unset" | "granted" | "denied";
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __sikumnaGtmStarted?: boolean;
  __sikumnaRouteTrackingStarted?: boolean;
  doNotTrack?: string | null;
};

function analyticsWindow() {
  return window as AnalyticsWindow;
}

function ensureDataLayer() {
  const target = analyticsWindow();
  target.dataLayer = target.dataLayer || [];
  target.gtag = target.gtag || ((...args: unknown[]) => target.dataLayer?.push(args));
  return target;
}

function updateConsent(granted: boolean) {
  const target = ensureDataLayer();
  target.gtag?.("consent", "update", {
    analytics_storage: granted ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

function hasPrivacySignal() {
  const privacyNavigator = navigator as Navigator & { globalPrivacyControl?: boolean };
  return privacyNavigator.globalPrivacyControl === true
    || navigator.doNotTrack === "1"
    || analyticsWindow().doNotTrack === "1";
}

function startGoogleTagManager() {
  const target = ensureDataLayer();
  if (target.__sikumnaGtmStarted || document.getElementById("sikumna-google-tag-manager")) return;
  target.__sikumnaGtmStarted = true;
  target.gtag?.("config", GA_MEASUREMENT_ID, { send_page_view: false });
  target.dataLayer?.push({
    "gtm.start": Date.now(),
    event: "gtm.js",
    ga4_measurement_id: GA_MEASUREMENT_ID,
  });
  const script = document.createElement("script");
  script.id = "sikumna-google-tag-manager";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`;
  script.addEventListener("load", () => {
    const currentPage = `${window.location.pathname}${window.location.search}`;
    trackPageView(currentPage);
  }, { once: true });
  document.head.appendChild(script);
}

function trackPageView(pagePath: string) {
  const target = ensureDataLayer();
  target.gtag?.("event", "page_view", {
    page_path: pagePath,
    page_location: window.location.href,
    page_title: document.title,
    send_to: GA_MEASUREMENT_ID,
  });
}

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const [preference, setPreference] = useState<ConsentPreference>("unknown");
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [privacySignal, setPrivacySignal] = useState(false);
  const previousPage = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const signalPresent = hasPrivacySignal();
      setPrivacySignal(signalPresent);

      if (signalPresent) {
        updateConsent(false);
        setPreference("denied");
        setAnalyticsEnabled(false);
        return;
      }

      const savedPreference = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
      if (savedPreference === "granted") {
        updateConsent(true);
        startGoogleTagManager();
        setPreference("granted");
        setAnalyticsEnabled(true);
        return;
      }

      if (savedPreference === "denied") {
        updateConsent(false);
        setPreference("denied");
        return;
      }

      setPreference("unset");
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!analyticsEnabled) return;
    const currentPage = `${pathname}${window.location.search}`;

    // The first page view is sent after the async GTM script loads. Send only
    // later App Router navigations from this hook.
    if (previousPage.current === null) {
      previousPage.current = currentPage;
      return;
    }

    if (previousPage.current === currentPage) return;
    previousPage.current = currentPage;
    trackPageView(currentPage);
  }, [analyticsEnabled, pathname]);

  useEffect(() => {
    const targetWindow = analyticsWindow();
    if (targetWindow.__sikumnaRouteTrackingStarted) return;
    targetWindow.__sikumnaRouteTrackingStarted = true;
    let lastPage = `${window.location.pathname}${window.location.search}`;

    function trackChangedVisiblePage() {
      if (document.visibilityState !== "visible") return;
      if (window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY) !== "granted") return;
      const currentPage = `${window.location.pathname}${window.location.search}`;
      if (lastPage === currentPage) return;
      lastPage = currentPage;
      trackPageView(currentPage);
    }

    function schedulePageCheck() {
      // This global listener intentionally survives a Vinext root remount.
      // A genuine document navigation destroys the old window and timer.
      window.setTimeout(trackChangedVisiblePage, 250);
    }

    function handleInternalLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;
      schedulePageCheck();
    }

    document.addEventListener("click", handleInternalLink, true);
    window.addEventListener("popstate", schedulePageCheck);
  }, []);

  useEffect(() => {
    let activationTracked = false;

    function trackActivatedPrerender() {
      if (activationTracked || hasPrivacySignal()) return;
      if (window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY) !== "granted") return;
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming & { activationStart?: number };
      if (!navigation?.activationStart || navigation.activationStart <= 0) return;

      activationTracked = true;
      const currentPage = `${window.location.pathname}${window.location.search}`;
      previousPage.current = currentPage;
      trackPageView(currentPage);
    }

    window.addEventListener("pagereveal", trackActivatedPrerender);
    document.addEventListener("prerenderingchange", trackActivatedPrerender);
    queueMicrotask(trackActivatedPrerender);
    return () => {
      window.removeEventListener("pagereveal", trackActivatedPrerender);
      document.removeEventListener("prerenderingchange", trackActivatedPrerender);
    };
  }, []);

  function chooseConsent(granted: boolean) {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, granted ? "granted" : "denied");
    updateConsent(granted);
    setPreference(granted ? "granted" : "denied");
    setAnalyticsEnabled(granted);
    if (granted) startGoogleTagManager();
  }

  return <>
    {preference === "unset" && <aside className={styles.consentBanner} role="dialog" aria-label="Analytics preferences" aria-live="polite">
      <div className={styles.consentCopy}>
        <strong>Help us improve Sikumna</strong>
        <p>We use Google Analytics to understand website usage. Analytics stays off unless you allow it.</p>
      </div>
      <div className={styles.consentActions}>
        <button type="button" onClick={() => chooseConsent(true)}>Allow analytics</button>
        <button type="button" onClick={() => chooseConsent(false)}>Decline</button>
      </div>
    </aside>}

    {preference !== "unknown" && preference !== "unset" && !privacySignal && <button
      type="button"
      className={styles.settingsButton}
      onClick={() => setPreference("unset")}
      aria-label="Open analytics privacy settings"
    >Analytics settings</button>}
  </>;
}
