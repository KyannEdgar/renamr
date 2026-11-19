import { Link } from "wouter";
import { ThemeToggle } from "../common/ThemeToggle";
import { useAuth } from "../../hooks/useAuth";

export function LandingNav() {
  const { session } = useAuth();

  return (
    <header
      className="header"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        padding: "16px 0",
        borderBottom: "1px solid var(--color-border-subtle)",
        marginBottom: "32px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        <Link href="/" className="brand brand-title" data-testid="landing-brand">
          Renamr<span className="brand-dot">.</span>
        </Link>
        <nav
          className="desktop-nav"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <a
            href="#playground"
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "var(--color-text-muted)",
              textDecoration: "none",
              transition: "var(--transition-fast)",
            }}
          >
            Playground
          </a>
          <a
            href="#features"
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "var(--color-text-muted)",
              textDecoration: "none",
              transition: "var(--transition-fast)",
            }}
          >
            Features
          </a>
          <a
            href="#security"
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "var(--color-text-muted)",
              textDecoration: "none",
              transition: "var(--transition-fast)",
            }}
          >
            Security
          </a>
        </nav>
      </div>

      <div className="header-actions" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <ThemeToggle />
        {session ? (
          <Link href="/dashboard" className="btn btn-primary" data-testid="dashboard-cta">
            Go to Dashboard &rarr;
          </Link>
        ) : (
          <Link href="/auth" className="btn btn-primary" data-testid="signin-cta">
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}
