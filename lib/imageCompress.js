/**
 * Browser-side image compression and resizing helper.
 *
 * Step 3 of the AI Pipeline:
 * Resizes any uploaded/webcam image so its longest side is at most 1280px
 * and compresses it as JPEG (quality 0.82). This keeps uploads fast on mobile
 * data and prevents Vercel's 413 "Request entity too large" error.
 */
const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.82;

export async function compressImageFile(file) {
  // Only compress image files
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Please select a valid JPG or PNG image.");
  }

  const imageBitmap = await createImageBitmap(file);
  const { width, height } = imageBitmap;

  // Compute target dimensions while preserving aspect ratio
  let targetWidth = width;
  let targetHeight = height;

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    if (width >= height) {
      targetWidth = MAX_DIMENSION;
      targetHeight = Math.round((height / width) * MAX_DIMENSION);
    } else {
      targetHeight = MAX_DIMENSION;
      targetWidth = Math.round((width / height) * MAX_DIMENSION);
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  // Fill white background so transparent PNGs convert cleanly to JPEG
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);
  imageBitmap.close();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("Could not compress image."));
      },
      "image/jpeg",
      JPEG_QUALITY
    );
  });

  const cleanBaseName = (file.name || "waste-photo").replace(/\.[^.]+$/, "");
  return new File([blob], `${cleanBaseName}.jpg`, { type: "image/jpeg" });
}
