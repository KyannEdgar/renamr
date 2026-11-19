import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { Banner } from "./components/common/Banner";
import { Header } from "./components/layout/Header";
import { Shell } from "./components/layout/Shell";
import { AuthCard } from "./components/auth/AuthCard";
import { LoginButtons } from "./components/auth/LoginButtons";
import { Dropzone } from "./components/gallery/Dropzone";
import { ImageGrid } from "./components/gallery/ImageGrid";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./hooks/useAuth";
import { useImages } from "./hooks/useImages";
import { useUpload } from "./hooks/useUpload";

function AppContent() {
  const { session, isLoading, error: authError, login, logout } = useAuth();
  const token = session?.idToken;
  const {
    images,
    isLoading: imagesLoading,
    error: imagesError,
    fetchImages,
    deleteImage,
  } = useImages(token);
  const { uploadFiles, uploading, error: uploadError } = useUpload(token, fetchImages);
  const error = authError || uploadError || imagesError;

  if (isLoading) {
    return <Shell><AuthCard title="Signing in..." subtitle="Completing PKCE token exchange with Cognito." /></Shell>;
  }

  if (!session) {
    return (
      <Shell>
        <Header />
        <AuthCard title="Sign in" subtitle="Upload JPEG or PNG images to auto-generate descriptive filenames via Amazon Rekognition." error={error}>
          <LoginButtons onLogin={login} />
        </AuthCard>
      </Shell>
    );
  }

  return (
    <Shell>
      <Header email={session.email} onLogout={logout} />
      <Dropzone onFilesSelected={uploadFiles} isUploading={uploading} />
      {error && <Banner message={error} variant="error" />}
      <ImageGrid
        items={images}
        isLoading={imagesLoading}
        onRefresh={fetchImages}
        onDelete={deleteImage}
      />
    </Shell>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider><AppContent /></AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
