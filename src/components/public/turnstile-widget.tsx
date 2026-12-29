"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const SCRIPT_ID = "cf-turnstile-script";

export function TurnstileWidget({
  onToken,
  resetSignal,
}: {
  onToken: (token: string) => void;
  resetSignal: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;

  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;
    setLoadError(false);

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) return;

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: "light",
        callback: (token) => onTokenRef.current(token),
        "expired-callback": () => onTokenRef.current(""),
        "error-callback": () => onTokenRef.current(""),
      });
    };

    const handleScriptError = () => {
      if (cancelled) return;
      onTokenRef.current("");
      setLoadError(true);
      const failedEl = document.getElementById(SCRIPT_ID);
      if (failedEl) failedEl.remove();
    };

    let attachedScript: HTMLScriptElement | null = null;

    if (window.turnstile) {
      renderWidget();
    } else {
      let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = SCRIPT_ID;
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      attachedScript = script;
      attachedScript.addEventListener("load", renderWidget);
      attachedScript.addEventListener("error", handleScriptError);
    }

    // Unified cleanup for both initialization branches
    return () => {
      cancelled = true;
      if (attachedScript) {
        attachedScript.removeEventListener("load", renderWidget);
        attachedScript.removeEventListener("error", handleScriptError);
      }
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, retryCount]);

  useEffect(() => {
    if (resetSignal === 0) return;
    onTokenRef.current("");
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
  }, [resetSignal]);

  if (!siteKey) {
    return (
      <p className="text-xs text-danger">
        নিরাপত্তা যাচাইকরণ (Turnstile) সাইট কী কনফিগার করা হয়নি।
      </p>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
        <p>নিরাপত্তা যাচাইকরণ লোড করা যায়নি।</p>
        <button
          type="button"
          onClick={() => setRetryCount((c) => c + 1)}
          className="mt-1 cursor-pointer font-semibold underline underline-offset-2"
        >
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  return <div ref={containerRef} className="min-h-[65px]" />;
}
