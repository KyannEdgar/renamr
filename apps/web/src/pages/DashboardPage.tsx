import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, RefreshCw } from "lucide-react";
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
  const prefersReduced = useReducedMotion();
  const token = session?.idToken;

  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const {
    images,
    isLoading: imagesLoading,
    error: imagesError,
    fetchImages,
    deleteImage,
  } = useImages(token);

  const { uploadFiles, uploading, progress, error: uploadError } = useUpload(token, async () => {
    await fetchImages();
    showToast("Photos uploaded and queued for automatic naming!");
  });

  const handleDeleteWithFeedback = async (imageId: string) => {
    await deleteImage(imageId);
    showToast("Photo removed from your library.");
  };

  const error = authError || uploadError || imagesError || actionError;

  return (
    <div className="min-h-screen w-full relative flex flex-col bg-[#FCF6F5] dark:bg-[#08080a] text-text selection:bg-primary selection:text-white transition-colors duration-500">
      <Header email={session?.email} onLogout={() => setShowSignOutModal(true)} />

      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col gap-6">
        {/* Toast Feedback */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="fixed top-20 right-6 z-50 p-3.5 px-4 rounded-2xl backdrop-blur-2xl bg-white/95 dark:bg-[#141112]/95 border border-black/10 dark:border-white/15 shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-medium text-text"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Focused Workspace Dropzone */}
        <Dropzone
          onFilesSelected={uploadFiles}
          isUploading={uploading}
          progress={progress}
        />

        {/* Resilient Error Alert with 1-Click Retry */}
        {error && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <Banner message={error} variant="error" />
            </div>
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                void fetchImages();
              }}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-white/[0.06] border border-black/10 dark:border-white/12 text-xs font-semibold text-text hover:border-primary/40 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Multi-Select & 1-Click ZIP Gallery */}
        <ImageGrid
          items={images}
          isLoading={imagesLoading}
          onRefresh={fetchImages}
          onDelete={handleDeleteWithFeedback}
          onNotify={showToast}
          onError={setActionError}
        />
      </main>

      <SignOutModal
        isOpen={showSignOutModal}
        onConfirm={logout}
        onClose={() => setShowSignOutModal(false)}
      />
    </div>
  );
}
