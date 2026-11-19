import { ThemeToggle } from "../common/ThemeToggle";

export interface HeaderProps {
  email?: string;
  onLogout?: () => void;
}

export function Header({ email, onLogout }: HeaderProps) {
  const avatarLetter = email ? email.charAt(0).toUpperCase() : "";

  return (
    <header className="header">
      <div className="brand brand-title" data-testid="brand-logo">
        Renamr<span className="brand-dot">.</span>
      </div>
      <div className="header-actions">
        {email ? (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "var(--radius-full)",
                  background: "var(--color-accent-subtle)",
                  color: "var(--color-accent-primary)",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                aria-hidden="true"
              >
                {avatarLetter}
              </div>
              <span className="user-email">{email}</span>
            </div>
            <ThemeToggle />
            <button type="button" onClick={onLogout}>
              Sign out
            </button>
          </>
        ) : (
          <ThemeToggle />
        )}
      </div>
    </header>
  );
}
