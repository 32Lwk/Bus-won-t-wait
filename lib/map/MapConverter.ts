import { UserMapData } from '@/types/map';

export class MapConverter {
  /**
   * SVGパスからCanvas画像に変換（Base64エンコード）
   */
  static async svgToImage(
    svgPaths: string[],
    width: number = 800,
    height: number = 600,
    format: 'png' | 'jpeg' = 'png'
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      // SVG文字列を作成
      const svgString = this.createSVGString(svgPaths, width, height);
      
      // 画像に変換
      const img = new Image();
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        // 背景を白に
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 画像を描画
        ctx.drawImage(img, 0, 0);

        // Base64に変換
        const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType);
        
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load SVG image'));
      };

      img.src = url;
    });
  }

  /**
   * UserMapDataから画像に変換
   */
  static async userMapToImage(
    userMap: UserMapData,
    width: number = 800,
    height: number = 600
  ): Promise<string> {
    if (userMap.canvasData) {
      return userMap.canvasData;
    }

    return await this.svgToImage(userMap.svgPaths, width, height);
  }

  /**
   * SVG文字列を作成
   */
  private static createSVGString(
    paths: string[],
    width: number,
    height: number
  ): string {
    const pathElements = paths.map((path) => `<path d="${path}" stroke="#000000" stroke-width="2" fill="none" />`).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  ${pathElements}
</svg>`;
  }

  /**
   * Canvas要素からBase64画像に変換
   */
  static canvasToBase64(
    canvas: HTMLCanvasElement,
    format: 'png' | 'jpeg' = 'png'
  ): string {
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    return canvas.toDataURL(mimeType);
  }

  /**
   * Base64画像データをBlobに変換
   */
  static base64ToBlob(base64: string): Blob {
    const parts = base64.split(',');
    const mimeType = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
    const byteString = atob(parts[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);

    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }

    return new Blob([ab], { type: mimeType });
  }
}

