import { ThemeToggle } from "../common/ThemeToggle";

export interface HeaderProps {
  email?: string;
  onLogout?: () => void;
}

export function Header({ email, onLogout }: HeaderProps) {
  return (
    <header className="header">
      <div className="brand">Image Auto-Renamer</div>
      <div className="header-actions">
        {email ? (
          <>
            <span className="user-email">{email}</span>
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
