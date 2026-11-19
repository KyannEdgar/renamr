import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "../../hooks/useAuth";

interface DemoSample {
  id: string;
  original: string;
  renamed: string;
  labels: Array<{ name: string; confidence: number }>;
}

const DEMO_SAMPLES: DemoSample[] = [
  {
    id: "sample-1",
    original: "IMG_9482.jpg",
    renamed: "golden-retriever-playing-fetch.jpg",
    labels: [
      { name: "Dog", confidence: 99.4 },
      { name: "Golden Retriever", confidence: 98.1 },
      { name: "Playing", confidence: 94.6 },
      { name: "Fetch", confidence: 92.0 },
    ],
  },
  {
    id: "sample-2",
    original: "DSC_0021.png",
    renamed: "mountain-summit-sunset-landscape.png",
    labels: [
      { name: "Mountain", confidence: 99.2 },
      { name: "Summit", confidence: 97.5 },
      { name: "Sunset", confidence: 95.1 },
      { name: "Landscape", confidence: 90.8 },
    ],
  },
  {
    id: "sample-3",
    original: "Screenshot_20261118.png",
    renamed: "modern-web-dashboard-analytics.png",
    labels: [
      { name: "Dashboard", confidence: 98.9 },
      { name: "Analytics", confidence: 96.3 },
      { name: "Computer", confidence: 92.4 },
      { name: "Chart", confidence: 88.5 },
    ],
  },
];

export function HeroSection() {
  const { login } = useAuth();
  const [selectedSample, setSelectedSample] = useState<string>("sample-1");

  return (
    <section className="landing-hero" style={{ textAlign: "center", padding: "40px 0 32px" }}>
      {/* Engine Badge */}
      <div
        style={{
          display: "inline-block",
          padding: "5px 14px",
          borderRadius: "var(--radius-full)",
          background: "var(--color-accent-subtle)",
          color: "var(--color-accent-primary)",
          fontSize: "0.82rem",
          fontWeight: 600,
          marginBottom: "18px",
          letterSpacing: "0.02em",
        }}
      >
        Cloud-Native AWS Rekognition Engine
      </div>

      {/* Main Headline */}
      <h1
        className="font-display tracking-display"
        style={{
          fontSize: "clamp(2rem, 5vw, 3.25rem)",
          fontWeight: 700,
          lineHeight: 1.15,
          margin: "0 auto 16px",
          maxWidth: "760px",
          color: "var(--color-text-main)",
        }}
      >
        Transform raw filenames into{" "}
        <span style={{ color: "var(--color-accent-primary)" }}>descriptive assets</span> in seconds.
      </h1>

      {/* Subheadline */}
      <p
        style={{
          fontSize: "1.1rem",
          color: "var(--color-text-muted)",
          maxWidth: "620px",
          margin: "0 auto 32px",
          lineHeight: 1.6,
        }}
      >
        Renamr. detects objects, scenes, and actions via Amazon Rekognition to automatically
        replace opaque camera filenames with clean, SEO-friendly, and searchable names.
      </p>

      {/* Hero CTAs */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "48px",
        }}
      >
        <Link
          href="/auth"
          className="btn btn-primary"
          style={{ padding: "10px 22px", fontSize: "0.95rem" }}
        >
          Get Started Free &rarr;
        </Link>
        <a
          href="#playground"
          className="btn"
          style={{ padding: "10px 18px", fontSize: "0.95rem" }}
        >
          Try Live Playground &darr;
        </a>
        <button
          type="button"
          className="btn"
          style={{
            padding: "10px 18px",
            fontSize: "0.95rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
          }}
          onClick={() => void login("Google")}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Continue with Google
        </button>
      </div>

      {/* Before / After Renaming Demonstration Card */}
      <div
        className="card"
        style={{
          maxWidth: "700px",
          margin: "0 auto 48px",
          padding: "24px",
          textAlign: "left",
          boxShadow: "var(--shadow-card)",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--color-border-subtle)",
          background: "var(--color-surface-card)",
        }}
        data-testid="before-after-demo"
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "16px",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <div
            style={{
              fontSize: "0.8rem",
              fontWeight: 700,
              color: "var(--color-text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Live Auto-Renaming Demonstration
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--color-status-success-text)",
              background: "var(--color-status-success-bg)",
              padding: "2px 8px",
              borderRadius: "var(--radius-full)",
              fontWeight: 600,
            }}
          >
            Rekognition 99.4% Match
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {DEMO_SAMPLES.map((sample) => {
            const isSelected = selectedSample === sample.id;
            return (
              <div
                key={sample.id}
                onClick={() => setSelectedSample(sample.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setSelectedSample(sample.id);
                  }
                }}
                style={{
                  padding: "12px 16px",
                  background: isSelected ? "var(--color-accent-subtle)" : "var(--color-bg-base)",
                  borderRadius: "var(--radius-sm)",
                  border: isSelected
                    ? "1px solid var(--color-accent-primary)"
                    : "1px solid var(--color-border-subtle)",
                  cursor: "pointer",
                  transition: "var(--transition-fast)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginBottom: isSelected ? "8px" : "0",
                  }}
                >
                  <span
                    className="font-mono"
                    style={{
                      color: "var(--color-text-muted)",
                      fontSize: "0.85rem",
                      textDecoration: "line-through",
                    }}
                  >
                    {sample.original}
                  </span>
                  <span style={{ color: "var(--color-accent-primary)", fontWeight: 700 }}>
                    &rarr;
                  </span>
                  <span
                    className="font-mono"
                    style={{
                      color: isSelected
                        ? "var(--color-accent-primary)"
                        : "var(--color-text-main)",
                      fontWeight: 600,
                      fontSize: "0.9rem",
                    }}
                  >
                    {sample.renamed}
                  </span>
                </div>

                {isSelected && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      flexWrap: "wrap",
                      paddingTop: "4px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.72rem",
                        color: "var(--color-text-muted)",
                        marginRight: "4px",
                        fontWeight: 500,
                      }}
                    >
                      Detected Labels:
                    </span>
                    {sample.labels.map((lbl) => (
                      <span
                        key={lbl.name}
                        style={{
                          fontSize: "0.72rem",
                          padding: "2px 8px",
                          borderRadius: "var(--radius-full)",
                          background: "var(--color-surface-card)",
                          border: "1px solid var(--color-border-subtle)",
                          color: "var(--color-text-main)",
                          fontWeight: 500,
                        }}
                      >
                        {lbl.name}{" "}
                        <span style={{ color: "var(--color-status-success-text)", fontWeight: 600 }}>
                          {lbl.confidence.toFixed(0)}%
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
