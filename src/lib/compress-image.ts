/**
 * Compresses an image file to a maximum size
 * @param file - The image file to compress
 * @param maxSizeInMB - Maximum size in MB (default: 1.5MB)
 * @returns Compressed file blob
 */
export async function compressImage(
  file: File,
  maxSizeInMB: number = 1.5,
): Promise<File> {
  // If file is already small enough, return it as-is
  if (file.size <= maxSizeInMB * 1024 * 1024) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      try {
        const img = new Image();
        img.src = event.target?.result as string;

        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions (max 1200px width)
          const maxDimension = 1200;
          if (width > height) {
            if (width > maxDimension) {
              height = (height * maxDimension) / width;
              width = maxDimension;
            }
          } else {
            if (height > maxDimension) {
              width = (width * maxDimension) / height;
              height = maxDimension;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Could not get canvas context"));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);

          // Compress as JPEG with quality reduction
          let quality = 0.85;
          let compressed: string;

          // Iteratively reduce quality until file size is acceptable
          do {
            compressed = canvas.toDataURL("image/jpeg", quality);
            quality -= 0.05;
          } while (
            compressed.length > maxSizeInMB * 1024 * 1024 * 1.33 && // 1.33 factor for base64 encoding
            quality > 0.3
          );

          // Convert compressed data URL to File
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: "image/jpeg",
                });
                resolve(compressedFile);
              } else {
                reject(new Error("Failed to compress image"));
              }
            },
            "image/jpeg",
            quality,
          );
        };

        img.onerror = () => {
          reject(new Error("Failed to load image"));
        };
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read file"));
    };
  });
}
