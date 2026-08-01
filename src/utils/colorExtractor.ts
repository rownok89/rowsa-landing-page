export interface ExtractedTheme {
  primaryColor: string;
  primaryDark: string;
  accentColor: string;
  lightBg: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => {
    const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map((x) => x + x).join('');
  }
  const num = parseInt(c, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function extractColorsFromLogoUrl(imageUrl: string): Promise<ExtractedTheme> {
  return new Promise((resolve) => {
    const defaultTheme: ExtractedTheme = {
      primaryColor: '#059669',
      primaryDark: '#022c22',
      accentColor: '#d97706',
      lightBg: '#f0fdf4',
    };

    if (!imageUrl) {
      resolve(defaultTheme);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'Anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(defaultTheme);
          return;
        }

        const width = 80;
        const height = 80;
        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        const colorMap: { [key: string]: { r: number; g: number; b: number; count: number } } = {};

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          // Ignore transparent or near-transparent pixels
          if (a < 50) continue;

          // Ignore pure whites and pure blacks unless image is monochrome
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const lum = (max + min) / 2;

          if (lum > 240 || lum < 15) continue;

          // Quantize to reduce bins
          const qR = Math.floor(r / 24) * 24;
          const qG = Math.floor(g / 24) * 24;
          const qB = Math.floor(b / 24) * 24;
          const key = `${qR},${qG},${qB}`;

          if (!colorMap[key]) {
            colorMap[key] = { r: qR, g: qG, b: qB, count: 0 };
          }
          colorMap[key].count++;
        }

        const sortedBins = Object.values(colorMap).sort((a, b) => b.count - a.count);

        if (sortedBins.length === 0) {
          resolve(defaultTheme);
          return;
        }

        const topColor = sortedBins[0];
        const primaryColor = rgbToHex(topColor.r, topColor.g, topColor.b);

        // Find a distinct secondary/accent color if present
        let accentColor = '#d97706'; // default warm amber
        for (let i = 1; i < sortedBins.length; i++) {
          const bin = sortedBins[i];
          const dist = Math.abs(bin.r - topColor.r) + Math.abs(bin.g - topColor.g) + Math.abs(bin.b - topColor.b);
          if (dist > 120) {
            accentColor = rgbToHex(bin.r, bin.g, bin.b);
            break;
          }
        }

        // Generate Primary Dark (for header & footer)
        const darkR = Math.round(topColor.r * 0.2);
        const darkG = Math.round(topColor.g * 0.2);
        const darkB = Math.round(topColor.b * 0.2);
        const primaryDark = rgbToHex(Math.max(2, darkR), Math.max(10, darkG), Math.max(8, darkB));

        // Generate Light Tint Background (for subtle cards & badges)
        const lightR = Math.round(240 + (topColor.r * 0.06));
        const lightG = Math.round(245 + (topColor.g * 0.04));
        const lightB = Math.round(240 + (topColor.b * 0.06));
        const lightBg = rgbToHex(Math.min(255, lightR), Math.min(255, lightG), Math.min(255, lightB));

        resolve({
          primaryColor,
          primaryDark,
          accentColor,
          lightBg,
        });
      } catch (e) {
        console.error('Error extracting color from canvas:', e);
        resolve(defaultTheme);
      }
    };

    img.onerror = () => {
      resolve(defaultTheme);
    };

    img.src = imageUrl;
  });
}
