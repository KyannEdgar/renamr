import { useEffect } from "react";
import { Redirect, useLocation } from "wouter";
import { AuthCard } from "../components/auth/AuthCard";
import { Shell } from "../components/layout/Shell";
import { useAuth } from "../hooks/useAuth";

export function CallbackPage() {
  const { session, isLoading, error } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (session) {
      setLocation("/dashboard");
    } else if (!isLoading && error) {
      setLocation("/auth");
    }
  }, [session, isLoading, error, setLocation]);

  if (session) {
    return <Redirect to="/dashboard" replace />;
  }

  if (!isLoading && error) {
    return <Redirect to="/auth" replace />;
  }

  return (
    <Shell>
      <AuthCard
        title="Signing in..."
        subtitle="Completing PKCE token exchange with Cognito."
        error={error}
      />
    </Shell>
  );
}
