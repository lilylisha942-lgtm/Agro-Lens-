export async function createCompactThumbnail(file: File, maxDim = 420, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image data.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function validateImageFile(file: File): string | null {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const allowedExt = /\.(jpe?g|png)$/i;
  if (!allowedTypes.includes(file.type.toLowerCase()) && !allowedExt.test(file.name)) {
    return 'Unsupported file format. Please upload a JPG, JPEG, or PNG image.';
  }
  const maxBytes = 8 * 1024 * 1024;
  if (file.size > maxBytes) {
    return 'Image file exceeds the 8 MB limit. Please choose a smaller file.';
  }
  if (file.size < 256) {
    return 'Image file appears to be empty or corrupted.';
  }
  return null;
}
