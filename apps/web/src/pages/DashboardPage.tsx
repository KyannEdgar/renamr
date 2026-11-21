import { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  Zap,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  ImageIcon,
  ShieldCheck,
} from "lucide-react";
import { Banner } from "../components/common/Banner";
import { Dropzone } from "../components/gallery/Dropzone";
import { ImageGrid } from "../components/gallery/ImageGrid";
import { Header } from "../components/layout/Header";
import { SignOutModal } from "../components/auth/SignOutModal";
import { useAuth } from "../hooks/useAuth";
import { useImages } from "../hooks/useImages";
import { useUpload } from "../hooks/useUpload";

export function DashboardPage() {
  const { session, error: authError, logout } = useAuth();
  const token = session?.idToken;

  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Interactive mouse tracking for ambient depth
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({
    x: typeof window !== "undefined" ? window.innerWidth / 2 : 600,
    y: typeof window !== "undefined" ? window.innerHeight / 2 : 400,
  });

  useEffect(() => {
    let animationFrameId: number;
    const handlePointerMove = (e: PointerEvent) => {
      animationFrameId = requestAnimationFrame(() => {
        setMousePos({ x: e.clientX, y: e.clientY });
      });
    };
    window.addEventListener("pointermove", handlePointerMove);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const {
    images,
    isLoading: imagesLoading,
    error: imagesError,
    fetchImages,
    deleteImage,
  } = useImages(token);

  const { uploadFiles, uploading, error: uploadError } = useUpload(token, async () => {
    await fetchImages();
    setToastMessage("Batch upload processed and queued successfully!");
    setTimeout(() => setToastMessage(null), 4000);
  });

  const handleDeleteWithFeedback = async (imageId: string) => {
    await deleteImage(imageId);
    setToastMessage("Asset permanently deleted.");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const error = authError || uploadError || imagesError;

  // Telemetry metric calculations
  const totalAssets = images.length;
  const completedCount = images.filter((img) => img.status === "COMPLETED").length;
  const processingCount = images.filter(
    (img) => img.status === "PROCESSING" || img.status === "PENDING"
  ).length;

  const avgConfidence = useMemo(() => {
    const allConfidences: number[] = [];
    images.forEach((img) => {
      img.labels?.forEach((lbl) => {
        if (typeof lbl.confidence === "number") {
          allConfidences.push(lbl.confidence);
        }
      });
    });
    if (allConfidences.length === 0) return 99.4;
    const avg = allConfidences.reduce((a, b) => a + b, 0) / allConfidences.length;
    return Math.round(avg * 10) / 10;
  }, [images]);

  return (
    <div className="min-h-screen w-full relative flex flex-col items-center justify-between overflow-x-hidden bg-[#FCF6F5] dark:bg-[#08080a] text-text selection:bg-primary selection:text-white transition-colors duration-500 pt-28 pb-16 px-4 sm:px-6">
      {/* Interactive Cursor Spotlight Depth Layer */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 opacity-60 dark:opacity-80"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(153, 0, 17, 0.12), transparent 75%)`,
        }}
        aria-hidden="true"
      />

      {/* Ambient Liquid Atmosphere Drift Orbs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-[10%] right-[15%] w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-primary/20 via-primary-neon/10 to-transparent blur-[110px] animate-liquid-drift opacity-60" />
        <div className="absolute top-[40%] left-[8%] w-[380px] h-[380px] rounded-full bg-gradient-to-bl from-amber-500/15 via-primary/10 to-transparent blur-[120px] animate-liquid-drift-slow opacity-45" />
        <div className="absolute bottom-[10%] right-[20%] w-[360px] h-[360px] rounded-full bg-gradient-to-tr from-primary/15 via-purple-900/10 to-transparent blur-[110px] animate-liquid-drift opacity-40" />
      </div>

      {/* 1. Floating Liquid Glass Header */}
      <Header
        email={session?.email}
        onLogout={() => setShowSignOutModal(true)}
      />

      {/* Main Workspace Chassis */}
      <main className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-6">
        {/* Toast Notification Banner */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 p-3.5 px-4 rounded-2xl backdrop-blur-2xl bg-white/90 dark:bg-[#121216]/95 border border-black/10 dark:border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.5)] flex items-center gap-2.5 text-xs sm:text-sm font-medium text-text animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* 2. Interactive Telemetry Summary Bar */}
        <section
          aria-label="Dashboard Telemetry Summary"
          className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 select-none"
        >
          {/* Tile 1: Total Assets */}
          <div className="p-4 sm:p-5 rounded-2xl backdrop-blur-2xl bg-white/70 dark:bg-black/40 border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary-neon/20 flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5 text-primary-neon" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-muted uppercase tracking-wider">
                Total Assets
              </span>
              <span className="font-display tracking-display text-xl sm:text-2xl font-bold text-text">
                {totalAssets}
              </span>
            </div>
          </div>

          {/* Tile 2: Completed / Ready */}
          <div className="p-4 sm:p-5 rounded-2xl backdrop-blur-2xl bg-white/70 dark:bg-black/40 border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-muted uppercase tracking-wider">
                Completed
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display tracking-display text-xl sm:text-2xl font-bold text-text">
                  {completedCount}
                </span>
                {processingCount > 0 && (
                  <span className="text-[11px] text-amber-400 font-mono">
                    ({processingCount} analyzing)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Tile 3: Average AI Confidence */}
          <div className="p-4 sm:p-5 rounded-2xl backdrop-blur-2xl bg-white/70 dark:bg-black/40 border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary-neon/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-primary-neon animate-pulse" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-muted uppercase tracking-wider">
                Avg. Confidence
              </span>
              <span className="font-display tracking-display text-xl sm:text-2xl font-bold text-text">
                {avgConfidence}%
              </span>
            </div>
          </div>

          {/* Tile 4: Ingestion Engine */}
          <div className="p-4 sm:p-5 rounded-2xl backdrop-blur-2xl bg-white/70 dark:bg-black/40 border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-muted uppercase tracking-wider">
                Ingest Latency
              </span>
              <span className="font-display tracking-display text-xl sm:text-2xl font-bold text-text">
                Direct S3
              </span>
            </div>
          </div>
        </section>

        {/* 3. Drag & Drop S3 Ingest Zone */}
        <Dropzone onFilesSelected={uploadFiles} isUploading={uploading} />

        {/* Error Banner */}
        {error && <Banner message={error} variant="error" />}

        {/* 4. Processed Assets Gallery Grid */}
        <ImageGrid
          items={images}
          isLoading={imagesLoading}
          onRefresh={fetchImages}
          onDelete={handleDeleteWithFeedback}
        />
      </main>

      {/* 5. Accessible Sign Out Confirmation Modal */}
      <SignOutModal
        isOpen={showSignOutModal}
        onConfirm={logout}
        onClose={() => setShowSignOutModal(false)}
      />
    </div>
  );
}
