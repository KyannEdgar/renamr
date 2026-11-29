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
    <header className="sticky top-0 inset-x-0 z-40 w-full bg-[#FCF6F5]/85 dark:bg-[#08080a]/85 backdrop-blur-2xl border-b border-black/8 dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand + Ready Pill */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="brand font-display tracking-display text-xl sm:text-2xl font-bold flex items-center text-text hover:opacity-90 transition-opacity select-none"
            data-testid="brand-logo"
          >
            Renamr<span className="brand-dot text-primary-neon font-black">.</span>
          </Link>

          <div
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-600 dark:text-emerald-400 select-none"
            aria-hidden="true"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Auto-Renamer Ready</span>
          </div>
        </div>

        {/* Right: User Identity, Theme Toggle & Sign Out */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {email ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.05] border border-black/8 dark:border-white/10 text-xs sm:text-sm font-medium text-text select-none">
                <div
                  className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#990011] to-[#E6001A] text-white font-bold text-[10px] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {avatarLetter || <User className="w-3 h-3" />}
                </div>
                <span className="user-email max-w-[120px] sm:max-w-[200px] truncate">
                  {email}
                </span>
              </div>

              <ThemeToggle />

              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out of Renamr."
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/10 dark:border-white/12 hover:border-red-500/40 hover:bg-red-500/10 text-muted hover:text-red-500 dark:hover:text-red-400 text-xs sm:text-sm font-medium transition-all cursor-pointer"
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
