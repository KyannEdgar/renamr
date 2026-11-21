import { Link } from "wouter";
import { LogOut, User } from "lucide-react";
import { ThemeToggle } from "../common/ThemeToggle";

export interface HeaderProps {
  email?: string;
  onLogout?: () => void;
}

export function Header({ email, onLogout }: HeaderProps) {
  const avatarLetter = email ? email.charAt(0).toUpperCase() : "";

  return (
    <header className="fixed top-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-6xl pointer-events-auto transition-all duration-300">
      <div className="relative rounded-full backdrop-blur-2xl bg-white/75 dark:bg-black/50 border border-black/10 dark:border-white/10 px-5 sm:px-6 py-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex items-center justify-between gap-4">
        {/* Left: Brand Logo in Coolvetica */}
        <Link
          href="/"
          className="brand font-display tracking-display text-xl font-bold flex items-center text-text hover:opacity-90 transition-opacity select-none z-10"
          data-testid="brand-logo"
        >
          Renamr<span className="brand-dot text-primary-neon font-black">.</span>
        </Link>

        {/* Center: System Status Pill */}
        <div
          className="hidden md:inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400 absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 select-none shadow-[0_0_12px_rgba(52,211,153,0.15)]"
          aria-hidden="true"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>AWS Rekognition Engine Online</span>
        </div>

        {/* Right: User Identity, Theme Toggle & Sign Out */}
        <div className="flex items-center gap-2.5 sm:gap-3 z-10">
          {email ? (
            <>
              {/* User Identity Pill */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-xs sm:text-sm font-medium text-text select-none">
                <div
                  className="w-5 h-5 rounded-full bg-gradient-to-tr from-primary to-primary-neon text-white font-bold text-[10px] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {avatarLetter || <User className="w-3 h-3" />}
                </div>
                <span className="user-email max-w-[120px] sm:max-w-[180px] md:max-w-[220px] truncate">
                  {email}
                </span>
              </div>

              <ThemeToggle />

              {/* Sign Out Button */}
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out of Renamr."
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/10 dark:border-white/10 hover:border-red-500/40 hover:bg-red-500/10 text-muted hover:text-red-400 text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <ThemeToggle />
          )}
        </div>
      </div>
    </header>
  );
}
