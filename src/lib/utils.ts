export const compressImage = (file: Blob): Promise<Blob> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 900;
        let { width, height } = img;
        if (width > height && width > max) { height = Math.round(height * (max / width)); width = max; }
        else if (height > width && height > max) { width = Math.round(width * (max / height)); height = max; }
        const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d'); ctx?.drawImage(img, 0, 0, width, height);
        canvas.toBlob((b) => resolve(b as Blob), 'image/jpeg', 0.8);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
};
