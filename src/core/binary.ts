export interface IcoImage {
  size: number;
  png: Uint8Array;
}

/**
 * Windows .ico 컨테이너를 만든다. (PNG 압축 엔트리 방식)
 * 16바이트 엔트리 + PNG 데이터. 256px 이상은 width/height 를 0 으로 기록한다.
 */
export function buildIco(images: IcoImage[]): Uint8Array<ArrayBuffer> {
  const list = [...images].sort((a, b) => a.size - b.size);
  const headerSize = 6 + list.length * 16;
  const payload = list.reduce((sum, img) => sum + img.png.length, 0);
  const out = new Uint8Array(headerSize + payload);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, list.length, true);

  let offset = headerSize;
  list.forEach((img, i) => {
    const p = 6 + i * 16;
    const dim = img.size >= 256 ? 0 : img.size;
    out[p] = dim;
    out[p + 1] = dim;
    out[p + 2] = 0; // color count
    out[p + 3] = 0; // reserved
    view.setUint16(p + 4, 1, true); // color planes
    view.setUint16(p + 6, 32, true); // bits per pixel
    view.setUint32(p + 8, img.png.length, true);
    view.setUint32(p + 12, offset, true);
    out.set(img.png, offset);
    offset += img.png.length;
  });

  return out;
}

export const ICNS_TYPES: Array<{ size: number; type: string }> = [
  { size: 16, type: 'icp4' },
  { size: 32, type: 'icp5' },
  { size: 128, type: 'ic07' },
  { size: 256, type: 'ic08' },
  { size: 512, type: 'ic09' },
  { size: 1024, type: 'ic10' },
];

export interface IcnsImage {
  type: string;
  png: Uint8Array;
}

/** macOS .icns 컨테이너 (PNG 기반) */
export function buildIcns(images: IcnsImage[]): Uint8Array<ArrayBuffer> {
  const total = 8 + images.reduce((sum, img) => sum + 8 + img.png.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  const ascii = (offset: number, text: string) => {
    for (let i = 0; i < 4; i++) out[offset + i] = text.charCodeAt(i);
  };

  ascii(0, 'icns');
  view.setUint32(4, total, false);

  let offset = 8;
  for (const img of images) {
    ascii(offset, img.type);
    view.setUint32(offset + 4, 8 + img.png.length, false);
    out.set(img.png, offset + 8);
    offset += 8 + img.png.length;
  }

  return out;
}
