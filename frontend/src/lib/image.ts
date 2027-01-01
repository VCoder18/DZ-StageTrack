export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MIN_IMAGE_SIDE = 64;
export const CROP_OUTPUT_SIZE = 512;
export const CROP_FILE_INPUT_ACCEPT = ACCEPTED_IMAGE_TYPES.join(",");
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;

const EXTENSION_RE = /\.(jpe?g|png|webp)$/i;

export type ImageErrorCode = "type" | "size" | "decode" | "small" | "export" | "upload";

export class ImageProcessingError extends Error {
  code: ImageErrorCode;

  constructor(code: ImageErrorCode) {
    super(code);
    this.name = "ImageProcessingError";
    this.code = code;
  }
}

export function imageErrorMessage(code: ImageErrorCode): string {
  switch (code) {
    case "decode":
      return "Cette image ne peut pas être lue. Choisissez un autre fichier.";
    case "small":
      return "Cette image est trop petite. Choisissez une image d'au moins 64 px de côté.";
    case "export":
    case "upload":
      return "L'envoi de l'image a échoué. Vérifiez votre connexion Internet puis réessayez.";
    default:
      return "Choisissez une image PNG, JPG ou WebP de 5 Mo maximum.";
  }
}

export interface ImageCropState {
  zoom: number;
  /** -1..1 horizontal pan; +1 shows the left edge of the picture at the left edge of the crop. */
  panX: number;
  /** -1..1 vertical pan; +1 shows the top edge of the picture at the top of the crop. */
  panY: number;
}

export const INITIAL_CROP: ImageCropState = { zoom: 1, panX: 0, panY: 0 };

export interface DecodedImage {
  image: HTMLImageElement;
  url: string;
  width: number;
  height: number;
}

export type ImageValidationResult =
  { ok: true; decoded: DecodedImage } | { ok: false; code: ImageErrorCode };

export function isAcceptedImageFile(file: File): boolean {
  if (ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return true;
  }
  // Some browsers leave file.type empty for dragged files; fall back to the extension.
  return !file.type && EXTENSION_RE.test(file.name);
}

function decodeImage(file: File): Promise<DecodedImage> {
  const url = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () =>
      resolve({ image, url, width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ImageProcessingError("decode"));
    };
    image.src = url;
  });
}

/** Validates type, size, decodability and minimum source size before cropping. */
export async function validateImageFile(file: File): Promise<ImageValidationResult> {
  if (!isAcceptedImageFile(file)) return { ok: false, code: "type" };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, code: "size" };
  try {
    const decoded = await decodeImage(file);
    if (Math.min(decoded.width, decoded.height) < MIN_IMAGE_SIDE) {
      URL.revokeObjectURL(decoded.url);
      return { ok: false, code: "small" };
    }
    return { ok: true, decoded };
  } catch (error) {
    const code = error instanceof ImageProcessingError ? error.code : "decode";
    return { ok: false, code };
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampCrop(crop: ImageCropState): ImageCropState {
  return {
    zoom: clamp(crop.zoom, MIN_ZOOM, MAX_ZOOM),
    panX: clamp(crop.panX, -1, 1),
    panY: clamp(crop.panY, -1, 1),
  };
}

/** Source-pixel square selected by the crop window. */
export function cropSourceRect(
  width: number,
  height: number,
  crop: ImageCropState,
): { sx: number; sy: number; size: number } {
  const clamped = clampCrop(crop);
  const size = Math.min(width, height) / clamped.zoom;
  const maxOffsetX = (width - size) / 2;
  const maxOffsetY = (height - size) / 2;
  return {
    sx: clamp((width - size) / 2 - clamped.panX * maxOffsetX, 0, width - size),
    sy: clamp((height - size) / 2 - clamped.panY * maxOffsetY, 0, height - size),
    size,
  };
}

export interface CropDisplayGeometry {
  width: number;
  height: number;
  left: number;
  top: number;
  overflowX: number;
  overflowY: number;
}

/** Positions the image inside the square viewport for live preview and pointer panning. */
export function cropDisplayGeometry(
  naturalWidth: number,
  naturalHeight: number,
  viewport: number,
  crop: ImageCropState,
): CropDisplayGeometry {
  const clamped = clampCrop(crop);
  const cover = Math.max(viewport / naturalWidth, viewport / naturalHeight);
  const scale = cover * clamped.zoom;
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  const overflowX = Math.max(0, (width - viewport) / 2);
  const overflowY = Math.max(0, (height - viewport) / 2);
  return {
    width,
    height,
    left: (viewport - width) / 2 + clamped.panX * overflowX,
    top: (viewport - height) / 2 + clamped.panY * overflowY,
    overflowX,
    overflowY,
  };
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new ImageProcessingError("export"))),
      type,
      quality,
    );
  });
}

/** Renders the selected square to a 512 x 512 WebP file (JPEG when WebP is unsupported). */
export async function exportCroppedImage(
  image: HTMLImageElement,
  crop: ImageCropState,
  baseName: string,
): Promise<File> {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (!width || !height) throw new ImageProcessingError("decode");
  const { sx, sy, size } = cropSourceRect(width, height, crop);
  const canvas = document.createElement("canvas");
  canvas.width = CROP_OUTPUT_SIZE;
  canvas.height = CROP_OUTPUT_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new ImageProcessingError("export");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, sx, sy, size, size, 0, 0, CROP_OUTPUT_SIZE, CROP_OUTPUT_SIZE);
  try {
    const webp = await canvasToBlob(canvas, "image/webp", 0.85);
    if (webp.type === "image/webp") {
      return new File([webp], `${baseName}.webp`, { type: "image/webp" });
    }
  } catch {
    // Fall through to the JPEG export below.
  }
  const fallback = document.createElement("canvas");
  fallback.width = CROP_OUTPUT_SIZE;
  fallback.height = CROP_OUTPUT_SIZE;
  const fallbackContext = fallback.getContext("2d");
  if (!fallbackContext) throw new ImageProcessingError("export");
  fallbackContext.fillStyle = "#ffffff";
  fallbackContext.fillRect(0, 0, CROP_OUTPUT_SIZE, CROP_OUTPUT_SIZE);
  fallbackContext.imageSmoothingEnabled = true;
  fallbackContext.imageSmoothingQuality = "high";
  fallbackContext.drawImage(image, sx, sy, size, size, 0, 0, CROP_OUTPUT_SIZE, CROP_OUTPUT_SIZE);
  const jpeg = await canvasToBlob(fallback, "image/jpeg", 0.9);
  return new File([jpeg], `${baseName}.jpg`, { type: "image/jpeg" });
}
