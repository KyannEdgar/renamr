import { Link, Redirect } from "wouter";
import { AuthCard } from "../components/auth/AuthCard";
import { LoginButtons } from "../components/auth/LoginButtons";
import { Header } from "../components/layout/Header";
import { Shell } from "../components/layout/Shell";
import { useAuth } from "../hooks/useAuth";

export function AuthPage() {
  const { session, isLoading, error, login } = useAuth();

  if (isLoading) {
    return (
      <Shell>
        <AuthCard
          title="Signing in..."
          subtitle="Completing PKCE token exchange with Cognito."
        />
      </Shell>
    );
  }

  if (session) {
    return <Redirect to="/dashboard" replace />;
  }

  return (
    <Shell>
      <Header />
      <AuthCard
        title="Sign in"
        subtitle="Upload JPEG or PNG images to auto-generate descriptive filenames via Amazon Rekognition."
        error={error}
      >
        <LoginButtons onLogin={login} />
        <div style={{ textAlign: "center", marginTop: "16px" }}>
          <Link
            href="/"
            style={{
              fontSize: "0.85rem",
              color: "var(--color-text-muted)",
              textDecoration: "none",
            }}
          >
            &larr; Back to Home
          </Link>
        </div>
      </AuthCard>
    </Shell>
  );
}
