export type SupportedMimeType = "image/jpeg" | "image/png";
export type SupportedExtension = "jpg" | "png";

export type MagicByteResult =
  | { valid: true; mimeType: SupportedMimeType; extension: SupportedExtension }
  | { valid: false };

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function matchesSignature(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;
  return signature.every((byte, idx) => bytes[idx] === byte);
}

export function detectImageType(headerBytes: Uint8Array): MagicByteResult {
  if (matchesSignature(headerBytes, JPEG_SIGNATURE)) {
    return { valid: true, mimeType: "image/jpeg", extension: "jpg" };
  }
  if (matchesSignature(headerBytes, PNG_SIGNATURE)) {
    return { valid: true, mimeType: "image/png", extension: "png" };
  }
  return { valid: false };
}
