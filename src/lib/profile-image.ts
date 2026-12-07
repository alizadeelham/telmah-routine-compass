export const PROFILE_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PROFILE_PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";

const ALLOWED_PROFILE_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateProfilePhoto(file: File): string | null {
  if (!ALLOWED_PROFILE_PHOTO_TYPES.has(file.type)) {
    return "فرمت عکس باید JPG، PNG یا WebP باشد.";
  }
  if (file.size > PROFILE_PHOTO_MAX_BYTES) {
    return "حجم عکس باید کمتر از ۵ مگابایت باشد.";
  }
  return null;
}

function loadImage(file: File): Promise<{ image: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, objectUrl });
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("این فایل به‌عنوان عکس باز نشد."));
    };
    image.src = objectUrl;
  });
}

/** Creates a small, square avatar so guest photos also fit comfortably in browser storage. */
export async function prepareProfileAvatar(file: File): Promise<Blob> {
  const validationError = validateProfilePhoto(file);
  if (validationError) throw new Error(validationError);

  const { image, objectUrl } = await loadImage(file);
  try {
    const size = 512;
    const cropSize = Math.min(image.naturalWidth, image.naturalHeight);
    if (!cropSize) throw new Error("ابعاد این عکس قابل استفاده نیست.");

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("مرورگر امکان آماده‌سازی عکس را ندارد.");

    context.drawImage(
      image,
      (image.naturalWidth - cropSize) / 2,
      (image.naturalHeight - cropSize) / 2,
      cropSize,
      cropSize,
      0,
      0,
      size,
      size,
    );

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.86);
    });
    if (!blob) throw new Error("آماده‌سازی عکس انجام نشد؛ عکس دیگری را امتحان کن.");
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function avatarBlobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("عکس برای ذخیره روی مرورگر آماده نشد."));
    };
    reader.onerror = () => reject(new Error("خواندن عکس انجام نشد."));
    reader.readAsDataURL(blob);
  });
}
