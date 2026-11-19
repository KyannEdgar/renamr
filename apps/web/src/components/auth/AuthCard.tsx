import React from "react";
import { Banner } from "../common/Banner";

export interface AuthCardProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  children?: React.ReactNode;
}

export function AuthCard({ title, subtitle, error, children }: AuthCardProps) {
  return (
    <div className="auth-card">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
      {children}
      {error && <Banner message={error} variant="error" />}
    </div>
  );
}
