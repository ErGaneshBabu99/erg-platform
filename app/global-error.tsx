"use client";

import { useEffect, useState } from "react";

const RETRY_SECONDS = 5;

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(RETRY_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) {
      window.location.reload();
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const progressPct = ((RETRY_SECONDS - secondsLeft) / RETRY_SECONDS) * 100;

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px 16px",
          backgroundColor: "#060d16",
          color: "#f8fafc",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 520,
            backgroundColor: "#0b192c",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 16,
            padding: "32px 24px",
            textAlign: "center",
            boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "6px 14px",
              borderRadius: 999,
              border: "1px solid rgba(200,168,75,0.35)",
              backgroundColor: "rgba(200,168,75,0.1)",
              color: "#d4b86a",
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 20,
            }}
          >
            High Traffic Moment · ER G Platform
          </div>

          <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 10px", lineHeight: 1.3 }}>
            अहिले धेरै प्रयोगकर्ता सक्रिय हुनुहुन्छ
          </h1>

          <p style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.6, margin: "0 0 8px" }}>
            एकैचोटि धेरै प्रयोगकर्ता वेबसाइटमा आउनुभएकोले लोड अलिकति बढेको छ। कृपया{" "}
            <strong style={{ color: "#fff" }}>{secondsLeft} सेकेन्ड</strong> पर्खनुहोस् — पेज आफैं रिफ्रेस हुनेछ।
          </p>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: "0 0 20px" }}>
            Auto-refreshing in {secondsLeft}s...
          </p>

          <div
            style={{
              height: 8,
              width: "100%",
              backgroundColor: "rgba(255,255,255,0.1)",
              borderRadius: 999,
              overflow: "hidden",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${progressPct}%`,
                backgroundColor: "#c8a84b",
                borderRadius: 999,
                transition: "width 1s linear",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                padding: "12px 22px",
                borderRadius: 12,
                border: "none",
                backgroundColor: "#c8a84b",
                color: "#060d16",
                fontWeight: 700,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Refresh Now
            </button>
            <a
              href="/"
              style={{
                padding: "12px 22px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.18)",
                backgroundColor: "rgba(255,255,255,0.06)",
                color: "#fff",
                fontWeight: 600,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              Go Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
