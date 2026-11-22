import { Link } from "wouter";
import { FileText, Shield, ArrowUpRight } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="w-full max-w-5xl mx-auto mb-12 px-4 sm:px-6 z-10 select-none">
      <div className="rounded-3xl backdrop-blur-2xl bg-white/75 dark:bg-white/[0.03] border border-black/10 dark:border-white/10 p-6 sm:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex flex-col gap-6">
        {/* Top Row: Brand, Live AWS Status, Navigation Links */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left: Brand Logo & Tagline */}
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <Link
              href="/"
              className="brand font-display tracking-display text-xl font-bold text-text hover:opacity-90 transition-opacity"
              data-testid="landing-footer-brand"
            >
              Renamr<span className="brand-dot text-primary-neon font-black">.</span>
            </Link>
            <span className="hidden sm:inline text-border">|</span>
            <span className="text-xs sm:text-sm text-muted">
              AWS Serverless Image Auto-Renamer
            </span>
          </div>

          {/* Center: Live AWS Status Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-500 dark:text-emerald-400 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>AWS ap-southeast-1 (Singapore) Operational</span>
          </div>

          {/* Right: Quick Links */}
          <div className="flex items-center gap-5 text-xs sm:text-sm text-muted flex-wrap justify-center">
            <a
              href="#playground"
              className="hover:text-text hover:text-primary transition-colors duration-200 inline-flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Documentation</span>
            </a>
            <a
              href="#security"
              className="hover:text-text hover:text-primary transition-colors duration-200 inline-flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Security</span>
            </a>
            <a
              href="https://github.com/KyannEdgar/renamr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text hover:text-primary transition-colors duration-200 inline-flex items-center gap-1.5"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span>GitHub</span>
              <ArrowUpRight className="w-3 h-3 opacity-60" />
            </a>
          </div>
        </div>

        {/* Bottom Row: Cloud Stack & Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 border-t border-black/5 dark:border-white/5 text-xs text-muted">
          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
            <span>Powered by:</span>
            <span className="font-semibold text-text">AWS Lambda</span>
            <span className="opacity-40">•</span>
            <span className="font-semibold text-text">Amazon S3</span>
            <span className="opacity-40">•</span>
            <span className="font-semibold text-text">Amazon DynamoDB</span>
            <span className="opacity-40">•</span>
            <span className="font-semibold text-text">Amazon Rekognition</span>
            <span className="opacity-40">•</span>
            <span className="font-semibold text-text">AWS Cognito</span>
          </div>

          <div>&copy; {new Date().getFullYear()} Renamr. All rights reserved.</div>
        </div>
      </div>
    </footer>
  );
}
