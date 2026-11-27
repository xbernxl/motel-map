import { describe, it, expect } from 'vitest';
import { generateQrMatrix, generateQrSvgDataUrl } from './qr.util';

describe('qr.util', () => {
  it('generates a 25x25 Version 2 QR matrix', () => {
    const matrix = generateQrMatrix('MM-84F2A9');
    expect(matrix.length).toBe(25);
    expect(matrix.every((row) => row.length === 25)).toBe(true);
    // Top-left finder pattern corner must be dark
    expect(matrix[0][0]).toBe(true);
    expect(matrix[6][6]).toBe(true);
    expect(matrix[1][1]).toBe(false);
  });

  it('generates a valid SVG data URL', () => {
    const url = generateQrSvgDataUrl('MM-123456');
    expect(url.startsWith('data:image/svg+xml;utf8,')).toBe(true);
    const decoded = decodeURIComponent(url.replace('data:image/svg+xml;utf8,', ''));
    expect(decoded).toContain('<svg');
    expect(decoded).toContain('viewBox="0 0 29 29"');
  });
});

