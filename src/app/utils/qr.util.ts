// Generador QR Code estándar (Versión 2-L, 25x25, modo Byte, corrección Reed-Solomon GF(256))
// Produce un SVG nítido y escaneable sin dependencias externas.

const SIZE = 25; // Versión 2
const DATA_CODEWORDS = 34;
const EC_CODEWORDS = 10;

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(function initGalois() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function getGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeEC(data: number[], ecCount: number): number[] {
  const gen = getGeneratorPoly(ecCount);
  const res = new Array<number>(data.length + ecCount).fill(0);
  for (let i = 0; i < data.length; i++) res[i] = data[i];

  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function encodeData(text: string): number[] {
  const bytes = Array.from(new TextEncoder().encode(text)).slice(0, 32);
  const bits: number[] = [];

  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  // Modo Byte (0100) + longitud (8 bits en V2)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  // Terminador (hasta 4 ceros)
  const maxBits = DATA_CODEWORDS * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }

  const pads = [0xec, 0x11];
  let padIdx = 0;
  while (codewords.length < DATA_CODEWORDS) {
    codewords.push(pads[padIdx % 2]);
    padIdx++;
  }

  const ec = computeEC(codewords, EC_CODEWORDS);
  return [...codewords, ...ec];
}

function getFormatBits(maskPattern: number): number {
  const data = (0b01 << 3) | maskPattern; // EC Level L = 01
  let d = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if ((d >> i) & 1) {
      d ^= poly << (i - 10);
    }
  }
  return ((data << 10) | d) ^ 0b101010000010010;
}

export function generateQrMatrix(text: string): boolean[][] {
  const codewords = encodeData(text || 'MM-000000');
  const grid: (boolean | null)[][] = Array.from({ length: SIZE }, () =>
    Array<boolean | null>(SIZE).fill(null)
  );
  const isReserved: boolean[][] = Array.from({ length: SIZE }, () =>
    Array<boolean>(SIZE).fill(false)
  );

  const setModule = (r: number, c: number, val: boolean, reserve = true) => {
    if (r < 0 || c < 0 || r >= SIZE || c >= SIZE) return;
    grid[r][c] = val;
    if (reserve) isReserved[r][c] = true;
  };

  const placeFinder = (row: number, col: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr;
        const c = col + dc;
        if (r < 0 || c < 0 || r >= SIZE || c >= SIZE) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setModule(r, c, inOuter && (onBorder || inCenter));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, SIZE - 7);
  placeFinder(SIZE - 7, 0);

  // Alignment pattern en (18, 18) para Versión 2
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
      setModule(18 + dr, 18 + dc, dark);
    }
  }

  // Timing patterns
  for (let i = 8; i < SIZE - 8; i++) {
    setModule(6, i, i % 2 === 0);
    setModule(i, 6, i % 2 === 0);
  }

  // Dark module
  setModule(SIZE - 8, 8, true);

  // Reservar áreas de información de formato
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      isReserved[8][i] = true;
      isReserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    isReserved[8][SIZE - 1 - i] = true;
    isReserved[SIZE - 1 - i][8] = true;
  }

  // Colocar bits de datos en zigzag
  const allBits: number[] = [];
  for (const cw of codewords) {
    for (let b = 7; b >= 0; b--) allBits.push((cw >> b) & 1);
  }
  // 7 remainder bits para Versión 2
  for (let i = 0; i < 7; i++) allBits.push(0);

  let bitIdx = 0;
  let upward = true;
  for (let col = SIZE - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < SIZE; step++) {
      const row = upward ? SIZE - 1 - step : step;
      for (const c of [col, col - 1]) {
        if (!isReserved[row][c]) {
          const bit = bitIdx < allBits.length ? allBits[bitIdx++] === 1 : false;
          // Máscara 0: (row + col) % 2 === 0
          const masked = (row + c) % 2 === 0 ? !bit : bit;
          grid[row][c] = masked;
        }
      }
    }
    upward = !upward;
  }

  // Escribir formato para mask 0
  const fmt = getFormatBits(0);
  for (let i = 0; i <= 5; i++) {
    const bit = ((fmt >> (14 - i)) & 1) === 1;
    grid[8][i] = bit;
    grid[SIZE - 1 - i][8] = bit;
  }
  grid[8][7] = ((fmt >> 8) & 1) === 1;
  grid[SIZE - 7][8] = ((fmt >> 8) & 1) === 1;
  grid[8][8] = ((fmt >> 7) & 1) === 1;
  grid[7][8] = ((fmt >> 6) & 1) === 1;

  for (let i = 0; i < 7; i++) {
    const bit = ((fmt >> i) & 1) === 1;
    grid[i === 6 ? 7 : i][8] = bit;
    grid[8][SIZE - 1 - i] = bit;
  }
  // Ajuste exacto de bits 0..6 en top-right
  for (let i = 0; i <= 7; i++) {
    grid[8][SIZE - 1 - i] = ((fmt >> i) & 1) === 1;
  }
  for (let i = 0; i <= 5; i++) {
    grid[i][8] = ((fmt >> i) & 1) === 1;
  }
  grid[7][8] = ((fmt >> 6) & 1) === 1;
  grid[8][8] = ((fmt >> 7) & 1) === 1;
  grid[8][7] = ((fmt >> 8) & 1) === 1;
  for (let i = 9; i <= 14; i++) {
    grid[8][14 - i] = ((fmt >> i) & 1) === 1;
  }

  return grid.map((row) => row.map((cell) => Boolean(cell)));
}

export function generateQrSvgDataUrl(text: string): string {
  const matrix = generateQrMatrix(text);
  const quiet = 2;
  const total = SIZE + quiet * 2;
  let paths = '';

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (matrix[r][c]) {
        paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${paths}" fill="#09090d"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

