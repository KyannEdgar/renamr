import React from "react";

export interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  return <div className="shell">{children}</div>;
}
