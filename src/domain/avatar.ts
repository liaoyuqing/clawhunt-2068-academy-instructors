/** 头像裁剪为 1:1 的纯函数计算（居中裁切）。 */
export interface SquareCrop {
  x: number;
  y: number;
  size: number;
}

/**
 * 给定源图宽高，返回居中 1:1 裁切矩形。
 * 长边决定裁切边长，短边居中。
 */
export function computeSquareCrop(width: number, height: number): SquareCrop {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { x: 0, y: 0, size: 0 };
  }
  const size = Math.min(width, height);
  return {
    x: Math.round((width - size) / 2),
    y: Math.round((height - size) / 2),
    size
  };
}

/** 使用 canvas 把图片居中裁剪为 1:1，返回 dataURL（type 为 png）。 */
export function cropImageToSquare(img: HTMLImageElement, targetSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const { x, y, size } = computeSquareCrop(img.naturalWidth, img.naturalHeight);
    if (size <= 0) {
      reject(new Error("无法读取图片尺寸，请更换图片后重试"));
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("当前环境不支持图片裁剪"));
      return;
    }
    ctx.drawImage(img, x, y, size, size, 0, 0, targetSize, targetSize);
    resolve(canvas.toDataURL("image/png"));
  });
}

/** 读取本地图片文件并裁剪为 1:1 dataURL。 */
export function cropFileToSquare(file: File, targetSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("读取文件失败"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("图片解析失败，请更换图片"));
      img.onload = () => {
        cropImageToSquare(img, targetSize).then(resolve, reject);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
