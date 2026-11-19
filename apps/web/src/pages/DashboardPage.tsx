import { Banner } from "../components/common/Banner";
import { Dropzone } from "../components/gallery/Dropzone";
import { ImageGrid } from "../components/gallery/ImageGrid";
import { Header } from "../components/layout/Header";
import { Shell } from "../components/layout/Shell";
import { useAuth } from "../hooks/useAuth";
import { useImages } from "../hooks/useImages";
import { useUpload } from "../hooks/useUpload";

export function DashboardPage() {
  const { session, error: authError, logout } = useAuth();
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

  return (
    <Shell>
      <Header email={session?.email} onLogout={logout} />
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
