import { describe, expect, it } from 'vitest';
import { buildIcns, buildIco, ICNS_TYPES } from '../binary';

const fakePng = (n: number) => new Uint8Array(n).fill(0x89);

describe('buildIco', () => {
  it('헤더와 엔트리 수를 올바르게 기록한다', () => {
    const ico = buildIco([
      { size: 32, png: fakePng(100) },
      { size: 16, png: fakePng(50) },
    ]);
    const view = new DataView(ico.buffer);
    expect(view.getUint16(0, true)).toBe(0);
    expect(view.getUint16(2, true)).toBe(1);
    expect(view.getUint16(4, true)).toBe(2);
    // 크기 오름차순 정렬
    expect(ico[6]).toBe(16);
    expect(ico[6 + 16]).toBe(32);
  });

  it('256px 는 0 으로 기록하고 오프셋이 연속된다', () => {
    const ico = buildIco([
      { size: 16, png: fakePng(10) },
      { size: 256, png: fakePng(20) },
    ]);
    const view = new DataView(ico.buffer);
    expect(ico[6 + 16]).toBe(0);
    expect(view.getUint32(6 + 8, true)).toBe(10);
    expect(view.getUint32(6 + 12, true)).toBe(6 + 32);
    expect(view.getUint32(6 + 16 + 8, true)).toBe(20);
    expect(view.getUint32(6 + 16 + 12, true)).toBe(6 + 32 + 10);
    expect(ico.length).toBe(6 + 32 + 30);
  });
});

describe('buildIcns', () => {
  it('icns 매직 넘버와 전체 길이를 기록한다', () => {
    const images = ICNS_TYPES.slice(0, 2).map(({ type }) => ({ type, png: fakePng(8) }));
    const icns = buildIcns(images);
    const view = new DataView(icns.buffer);
    expect(String.fromCharCode(...icns.slice(0, 4))).toBe('icns');
    expect(view.getUint32(4, false)).toBe(8 + (8 + 8) * 2);
    expect(String.fromCharCode(...icns.slice(8, 12))).toBe('icp4');
    expect(view.getUint32(12, false)).toBe(16);
  });
});
