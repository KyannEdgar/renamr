import React from "react";
import { Redirect } from "wouter";
import { useAuth } from "../../hooks/useAuth";
import { Shell } from "./Shell";
import { AuthCard } from "../auth/AuthCard";

export interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Shell>
        <AuthCard
          title="Verifying session..."
          subtitle="Checking your authentication credentials."
        />
      </Shell>
    );
  }

  if (!session) {
    return <Redirect to="/auth" replace />;
  }

  return <>{children}</>;
}
