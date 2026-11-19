export function LandingFooter() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--color-border-subtle)",
        paddingTop: "32px",
        paddingBottom: "32px",
        marginTop: "48px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        color: "var(--color-text-muted)",
        fontSize: "0.85rem",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            className="brand brand-title"
            data-testid="landing-footer-brand"
            style={{ fontSize: "1.1rem" }}
          >
            Renamr<span className="brand-dot">.</span>
          </div>
          <span style={{ color: "var(--color-border-hover)" }}>|</span>
          <span>AWS Serverless Image Auto-Renamer</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          <a
            href="#playground"
            style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
          >
            Playground
          </a>
          <a
            href="#features"
            style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
          >
            Features
          </a>
          <a
            href="#security"
            style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
          >
            Security
          </a>
          <a
            href="/auth"
            style={{
              color: "var(--color-accent-primary)",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            Get Started
          </a>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
          paddingTop: "16px",
          borderTop: "1px solid var(--color-border-subtle)",
          fontSize: "0.8rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span>Powered by:</span>
          <span style={{ fontWeight: 600, color: "var(--color-text-main)" }}>AWS Lambda</span>
          <span>•</span>
          <span style={{ fontWeight: 600, color: "var(--color-text-main)" }}>Amazon S3</span>
          <span>•</span>
          <span style={{ fontWeight: 600, color: "var(--color-text-main)" }}>Amazon DynamoDB</span>
          <span>•</span>
          <span style={{ fontWeight: 600, color: "var(--color-text-main)" }}>Amazon Rekognition</span>
          <span>•</span>
          <span style={{ fontWeight: 600, color: "var(--color-text-main)" }}>AWS Cognito</span>
        </div>

        <div>&copy; {new Date().getFullYear()} Renamr. All rights reserved.</div>
      </div>
    </footer>
  );
}
