import { Link } from "wouter";
import { ThemeToggle } from "../components/common/ThemeToggle";
import { Shell } from "../components/layout/Shell";
import { useAuth } from "../hooks/useAuth";

export function LandingPage() {
  const { session, login } = useAuth();

  return (
    <Shell>
      {/* Navigation Header */}
      <header className="header">
        <Link href="/" className="brand brand-title" data-testid="landing-brand">
          Renamr<span className="brand-dot">.</span>
        </Link>
        <div className="header-actions">
          <ThemeToggle />
          {session ? (
            <Link href="/dashboard" className="btn btn-primary" data-testid="dashboard-cta">
              Go to Dashboard &rarr;
            </Link>
          ) : (
            <Link href="/auth" className="btn btn-primary" data-testid="signin-cta">
              Sign in
            </Link>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero" style={{ textAlign: "center", padding: "40px 0 32px" }}>
        <div
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: "var(--radius-full)",
            background: "var(--color-accent-subtle)",
            color: "var(--color-accent-primary)",
            fontSize: "0.8rem",
            fontWeight: 600,
            marginBottom: "16px",
          }}
        >
          Cloud-Native AWS Rekognition Engine
        </div>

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

        <p
          style={{
            fontSize: "1.1rem",
            color: "var(--color-text-muted)",
            maxWidth: "600px",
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
          <Link href="/auth" className="btn btn-primary" style={{ padding: "10px 20px", fontSize: "0.95rem" }}>
            Get Started Free &rarr;
          </Link>
          <button
            type="button"
            className="btn"
            style={{ padding: "10px 18px", fontSize: "0.95rem" }}
            onClick={() => void login("Google")}
          >
            Continue with Google
          </button>
          <Link href="/auth" className="btn" style={{ padding: "10px 18px", fontSize: "0.95rem" }}>
            Sign in with Email
          </Link>
        </div>

        {/* Before / After Renaming Demonstration Card */}
        <div
          className="card"
          style={{
            maxWidth: "680px",
            margin: "0 auto 48px",
            padding: "24px",
            textAlign: "left",
          }}
          data-testid="before-after-demo"
        >
          <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-text-muted)", marginBottom: "14px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Live Auto-Renaming Demonstration
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                background: "var(--color-bg-base)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--color-border-subtle)",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <span className="font-mono" style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", textDecoration: "line-through" }}>
                IMG_9482.jpg
              </span>
              <span style={{ color: "var(--color-accent-primary)", fontWeight: 700 }}>&rarr;</span>
              <span className="font-mono" style={{ color: "var(--color-text-main)", fontWeight: 600, fontSize: "0.9rem" }}>
                golden-retriever-playing-fetch.jpg
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                background: "var(--color-bg-base)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--color-border-subtle)",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <span className="font-mono" style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", textDecoration: "line-through" }}>
                DSC_0021.png
              </span>
              <span style={{ color: "var(--color-accent-primary)", fontWeight: 700 }}>&rarr;</span>
              <span className="font-mono" style={{ color: "var(--color-text-main)", fontWeight: 600, fontSize: "0.9rem" }}>
                mountain-summit-sunset-landscape.png
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                background: "var(--color-bg-base)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--color-border-subtle)",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <span className="font-mono" style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", textDecoration: "line-through" }}>
                Screenshot_20261118.png
              </span>
              <span style={{ color: "var(--color-accent-primary)", fontWeight: 700 }}>&rarr;</span>
              <span className="font-mono" style={{ color: "var(--color-text-main)", fontWeight: 600, fontSize: "0.9rem" }}>
                modern-web-dashboard-analytics.png
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section style={{ padding: "16px 0 48px" }}>
        <h2
          className="font-display tracking-display"
          style={{ textAlign: "center", fontSize: "1.75rem", marginBottom: "28px" }}
        >
          Built for Speed, Privacy & Precision
        </h2>

        <div className="grid">
          <div className="card" style={{ padding: "20px" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "1.05rem", fontWeight: 600 }}>Cloud-Native Speed</h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
              Direct-to-S3 presigned POST ingestion eliminates web server memory bottlenecks and enables instant parallel uploads.
            </p>
          </div>

          <div className="card" style={{ padding: "20px" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "1.05rem", fontWeight: 600 }}>Rekognition Precision</h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
              Amazon Rekognition computer-vision extracts high-confidence labels and generates semantic kebab-case filenames.
            </p>
          </div>

          <div className="card" style={{ padding: "20px" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "1.05rem", fontWeight: 600 }}>Zero Storage Bloat</h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
              Automated lifecycle cleanup and short-lived secure presigned download URLs keep your AWS footprint minimal and secure.
            </p>
          </div>

          <div className="card" style={{ padding: "20px" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "1.05rem", fontWeight: 600 }}>Multi-Tenant Security</h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
              End-to-end token validation via AWS Cognito JWTs, tenant-isolated DynamoDB partitions, and strict S3 CORS policies.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--color-border-subtle)",
          paddingTop: "24px",
          marginTop: "48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "var(--color-text-muted)",
          fontSize: "0.85rem",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div className="brand brand-title" style={{ fontSize: "1rem" }}>
          Renamr<span className="brand-dot">.</span>
        </div>
        <div>AWS Serverless Image Auto-Renamer</div>
        <div>&copy; {new Date().getFullYear()} Renamr. All rights reserved.</div>
      </footer>
    </Shell>
  );
}
