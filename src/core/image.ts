/** 가져온 이미지를 아이콘용으로 다운스케일·압축해 data URL 로 만든다. */

const MAX_DATA_URL = 1_000_000;

function loadFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이미지를 읽을 수 없습니다.'));
    };
    img.src = url;
  });
}

function encode(
  img: HTMLImageElement,
  width: number,
  height: number,
  maxDim: number,
  quality: number,
  vector: boolean,
): string {
  const fit = maxDim / Math.max(width, height);
  const scale = vector ? fit : Math.min(1, fit);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 를 사용할 수 없습니다.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) return webp;
  return canvas.toDataURL('image/png');
}

/**
 * 파일 → data URL. 긴 변 1024px 부터 시작해 용량이 크면 단계적으로 줄인다.
 * localStorage 에도 무리 없이 들어가도록 1MB 이하를 목표로 한다.
 */
export async function importImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('이미지 파일만 가져올 수 있습니다.');
  }

  const img = await loadFromBlob(file);
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) {
    throw new Error('이미지 크기를 읽을 수 없습니다.');
  }
  const vector = file.type === 'image/svg+xml' || file.type === 'image/svg';

  let last = '';
  for (const maxDim of [1024, 768, 512, 384]) {
    last = encode(img, width, height, maxDim, maxDim >= 768 ? 0.86 : 0.8, vector);
    if (last.length <= MAX_DATA_URL) return last;
  }
  return last;
}
