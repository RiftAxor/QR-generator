/**
 * Pure JavaScript ISO/IEC 18004 QR Code Matrix Generator (Versions 1 - 16)
 * Zero external dependencies, works 100% offline.
 * Supports Error Correction Levels L, M, Q, H and UTF-8 Byte encoding.
 */
(function (global) {
  'use strict';

  const EC_LEVELS = { L: 1, M: 0, Q: 3, H: 2 };

  // GF(256) exponent & log tables with primitive polynomial 0x11d
  const EXP_TABLE = new Uint8Array(512);
  const LOG_TABLE = new Uint8Array(256);
  (function initGalois() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP_TABLE[i] = x;
      LOG_TABLE[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      EXP_TABLE[i] = EXP_TABLE[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP_TABLE[LOG_TABLE[a] + LOG_TABLE[b]];
  }

  function polyMul(p1, p2) {
    const out = new Uint8Array(p1.length + p2.length - 1);
    for (let i = 0; i < p1.length; i++) {
      for (let j = 0; j < p2.length; j++) {
        out[i + j] ^= gfMul(p1[i], p2[j]);
      }
    }
    return out;
  }

  function getGeneratorPoly(degree) {
    let poly = new Uint8Array([1]);
    for (let i = 0; i < degree; i++) {
      poly = polyMul(poly, new Uint8Array([1, EXP_TABLE[i]]));
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = getGeneratorPoly(ecCount);
    const msg = new Uint8Array(data.length + ecCount);
    msg.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = msg[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          msg[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return msg.slice(data.length);
  }

  // Alignment pattern center coordinates for versions 1..16
  const ALIGNMENT_COORDS = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
    [6, 26, 48, 70],
    [6, 26, 50, 74]
  ];

  // Error Correction Block table for Versions 1..16
  // Format per version: { L: [ecPerBlock, g1Blocks, g1DataCw, g2Blocks, g2DataCw], M: [...], Q: [...], H: [...] }
  const VERSION_BLOCKS = [
    null,
    { L: [7, 1, 19, 0, 0],   M: [10, 1, 16, 0, 0],  Q: [13, 1, 13, 0, 0],  H: [17, 1, 9, 0, 0] },
    { L: [10, 1, 34, 0, 0],  M: [16, 1, 28, 0, 0],  Q: [22, 1, 22, 0, 0],  H: [28, 1, 16, 0, 0] },
    { L: [15, 1, 55, 0, 0],  M: [26, 1, 44, 0, 0],  Q: [18, 2, 17, 0, 0],  H: [22, 2, 13, 0, 0] },
    { L: [20, 1, 80, 0, 0],  M: [18, 2, 32, 0, 0],  Q: [26, 2, 24, 0, 0],  H: [16, 4, 9, 0, 0] },
    { L: [26, 1, 108, 0, 0], M: [24, 2, 43, 0, 0],  Q: [18, 2, 15, 2, 16], H: [22, 2, 11, 2, 12] },
    { L: [18, 2, 68, 0, 0],  M: [16, 4, 27, 0, 0],  Q: [24, 4, 19, 0, 0],  H: [28, 4, 15, 0, 0] },
    { L: [20, 2, 78, 0, 0],  M: [18, 4, 31, 0, 0],  Q: [18, 2, 14, 4, 15], H: [26, 4, 13, 1, 14] },
    { L: [24, 2, 97, 0, 0],  M: [22, 2, 38, 2, 39], Q: [22, 4, 18, 2, 19], H: [26, 4, 14, 2, 15] },
    { L: [30, 2, 116, 0, 0], M: [22, 3, 36, 2, 37], Q: [20, 4, 16, 4, 17], H: [24, 4, 12, 4, 13] },
    { L: [18, 2, 68, 2, 69], M: [26, 4, 43, 1, 44], Q: [24, 6, 19, 2, 20], H: [28, 6, 15, 2, 16] },
    { L: [20, 4, 81, 0, 0],  M: [30, 1, 50, 4, 51], Q: [28, 4, 22, 4, 23], H: [24, 3, 12, 8, 13] },
    { L: [24, 2, 92, 2, 93], M: [22, 6, 36, 2, 37], Q: [26, 4, 20, 6, 21], H: [28, 7, 14, 4, 15] },
    { L: [26, 4, 107, 0, 0], M: [22, 8, 37, 1, 38], Q: [24, 8, 20, 4, 21], H: [22, 12, 11, 4, 12] },
    { L: [30, 3, 115, 1, 116], M: [24, 4, 40, 5, 41], Q: [20, 11, 16, 5, 17], H: [24, 11, 12, 5, 13] },
    { L: [22, 5, 87, 1, 88], M: [24, 5, 41, 5, 42], Q: [30, 5, 24, 7, 25], H: [24, 11, 12, 7, 13] },
    { L: [24, 5, 98, 1, 99], M: [28, 7, 45, 3, 46], Q: [24, 15, 19, 2, 20], H: [30, 3, 15, 13, 16] }
  ];

  function utf8Bytes(str) {
    return new TextEncoder().encode(str);
  }

  function pickVersion(byteLen, ecLevel) {
    for (let v = 1; v <= 16; v++) {
      const info = VERSION_BLOCKS[v][ecLevel];
      const totalDataCw = info[1] * info[2] + info[3] * info[4];
      const lenBits = v <= 9 ? 8 : 16;
      const availableBytes = Math.floor((totalDataCw * 8 - 4 - lenBits) / 8);
      if (byteLen <= availableBytes) return v;
    }
    throw new Error('Content is too long for the selected Error Correction level.');
  }

  function buildDataCodewords(bytes, version, ecLevel) {
    const info = VERSION_BLOCKS[version][ecLevel];
    const totalDataCw = info[1] * info[2] + info[3] * info[4];
    const bits = [];

    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    }

    // Byte mode indicator (0100)
    pushBits(0b0100, 4);
    // Character count indicator
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    // Payload
    for (let i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }

    // Terminator up to 4 zeros
    const maxBits = totalDataCw * 8;
    const term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);

    // Pad to byte boundary
    while (bits.length % 8 !== 0) {
      bits.push(0);
    }

    // Convert to bytes and pad alternating 0xEC, 0x11
    const codewords = new Uint8Array(totalDataCw);
    const byteCount = bits.length / 8;
    for (let i = 0; i < byteCount; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) {
        b = (b << 1) | bits[i * 8 + j];
      }
      codewords[i] = b;
    }

    let padToggle = true;
    for (let i = byteCount; i < totalDataCw; i++) {
      codewords[i] = padToggle ? 0xec : 0x11;
      padToggle = !padToggle;
    }

    return codewords;
  }

  function interleaveCodewords(dataCw, version, ecLevel) {
    const [ecPerBlock, g1Blocks, g1DataCw, g2Blocks, g2DataCw] = VERSION_BLOCKS[version][ecLevel];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < g1Blocks; i++) {
      const block = dataCw.slice(offset, offset + g1DataCw);
      offset += g1DataCw;
      dataBlocks.push(block);
      ecBlocks.push(rsEncode(block, ecPerBlock));
    }
    for (let i = 0; i < g2Blocks; i++) {
      const block = dataCw.slice(offset, offset + g2DataCw);
      offset += g2DataCw;
      dataBlocks.push(block);
      ecBlocks.push(rsEncode(block, ecPerBlock));
    }

    const result = [];
    const maxDataLen = Math.max(g1DataCw, g2DataCw);
    for (let col = 0; col < maxDataLen; col++) {
      for (let row = 0; row < dataBlocks.length; row++) {
        if (col < dataBlocks[row].length) {
          result.push(dataBlocks[row][col]);
        }
      }
    }
    for (let col = 0; col < ecPerBlock; col++) {
      for (let row = 0; row < ecBlocks.length; row++) {
        result.push(ecBlocks[row][col]);
      }
    }
    return new Uint8Array(result);
  }

  function createEmptyMatrix(version) {
    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunction = Array.from({ length: size }, () => new Uint8Array(size));
    // zone map: 0 = data, 1 = finder outer, 2 = finder inner, 3 = alignment, 4 = timing/format
    const zone = Array.from({ length: size }, () => new Uint8Array(size));
    return { size, modules, isFunction, zone };
  }

  function placeFinderPattern(mat, row, col) {
    const { size, modules, isFunction, zone } = mat;
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr;
        const c = col + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        isFunction[r][c] = 1;
        if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
          const isOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const isInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          modules[r][c] = (isOuter || isInner) ? 1 : 0;
          zone[r][c] = isOuter ? 1 : (isInner ? 2 : 1);
        } else {
          modules[r][c] = 0;
          zone[r][c] = 4;
        }
      }
    }
  }

  function placeAlignmentPattern(mat, centerR, centerC) {
    const { modules, isFunction, zone } = mat;
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const r = centerR + dr;
        const c = centerC + dc;
        isFunction[r][c] = 1;
        const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        modules[r][c] = dark ? 1 : 0;
        zone[r][c] = 3;
      }
    }
  }

  function setupFunctionPatterns(mat, version) {
    const { size, modules, isFunction, zone } = mat;
    // Three finder patterns
    placeFinderPattern(mat, 0, 0);
    placeFinderPattern(mat, 0, size - 7);
    placeFinderPattern(mat, size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const bit = (i % 2 === 0) ? 1 : 0;
      if (!isFunction[6][i]) {
        modules[6][i] = bit;
        isFunction[6][i] = 1;
        zone[6][i] = 4;
      }
      if (!isFunction[i][6]) {
        modules[i][6] = bit;
        isFunction[i][6] = 1;
        zone[i][6] = 4;
      }
    }

    // Alignment patterns
    const coords = ALIGNMENT_COORDS[version];
    for (let i = 0; i < coords.length; i++) {
      for (let j = 0; j < coords.length; j++) {
        const r = coords[i];
        const c = coords[j];
        if (
          (r === 6 && c === 6) ||
          (r === 6 && c === size - 7) ||
          (r === size - 7 && c === 6)
        ) {
          continue;
        }
        placeAlignmentPattern(mat, r, c);
      }
    }

    // Reserve format information areas
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        isFunction[8][i] = 1;
        isFunction[i][8] = 1;
        zone[8][i] = 4;
        zone[i][8] = 4;
      }
      if (i < 8) {
        isFunction[8][size - 1 - i] = 1;
        zone[8][size - 1 - i] = 4;
      }
      if (i < 7) {
        isFunction[size - 1 - i][8] = 1;
        zone[size - 1 - i][8] = 4;
      }
    }
    // Always-dark module
    modules[size - 8][8] = 1;
    isFunction[size - 8][8] = 1;
    zone[size - 8][8] = 4;

    // Version info for version >= 7
    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) {
        rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      }
      const bits = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = (bits >>> i) & 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        modules[a][b] = bit;
        isFunction[a][b] = 1;
        zone[a][b] = 4;
        modules[b][a] = bit;
        isFunction[b][a] = 1;
        zone[b][a] = 4;
      }
    }
  }

  function placeDataBits(mat, codewords) {
    const { size, modules, isFunction } = mat;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;

    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const r = upward ? (size - 1 - vert) : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFunction[r][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            modules[r][c] = bit;
          }
        }
      }
      upward = !upward;
    }
  }

  function maskBit(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyMask(mat, mask) {
    const { size, modules, isFunction } = mat;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunction[r][c] && maskBit(mask, r, c)) {
          modules[r][c] ^= 1;
        }
      }
    }
  }

  function drawFormatBits(mat, ecLevel, mask) {
    const { size, modules } = mat;
    const data = (EC_LEVELS[ecLevel] << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) {
      rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    const bits = ((data << 10) | rem) ^ 0x5412;

    // Top-left format info: bit 0 is at (8,0) .. bit 7 at (8,8), bit 8 at (7,8) .. bit 14 at (0,8)
    for (let i = 0; i <= 5; i++) modules[i][8] = (bits >>> i) & 1;
    modules[7][8] = (bits >>> 6) & 1;
    modules[8][8] = (bits >>> 7) & 1;
    modules[8][7] = (bits >>> 8) & 1;
    for (let i = 9; i < 15; i++) modules[8][14 - i] = (bits >>> i) & 1;

    // Top-right and bottom-left format info:
    // bits 0..7 along row 8 from right edge (col = size - 1 - i)
    // bits 8..14 along col 8 at bottom-left (row = size - 15 + i)
    for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = (bits >>> i) & 1;
    for (let i = 8; i < 15; i++) modules[size - 15 + i][8] = (bits >>> i) & 1;
    modules[size - 8][8] = 1;
  }

  function computePenalty(mat) {
    const { size, modules } = mat;
    let penalty = 0;

    // Rule 1: 5+ consecutive modules in row/col
    for (let r = 0; r < size; r++) {
      let runColor = modules[r][0];
      let runLen = 1;
      for (let c = 1; c < size; c++) {
        if (modules[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = modules[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }

    for (let c = 0; c < size; c++) {
      let runColor = modules[0][c];
      let runLen = 1;
      for (let r = 1; r < size; r++) {
        if (modules[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = modules[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }

    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // Rule 4: balance of dark modules
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (modules[r][c]) dark++;
      }
    }
    const total = size * size;
    const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
    if (k > 0) penalty += k * 10;

    return penalty;
  }

  function encodeQR(text, ecLevel = 'Q') {
    const cleanText = text && text.length > 0 ? text : 'https://qr-studio.design';
    const level = ['L', 'M', 'Q', 'H'].includes(ecLevel) ? ecLevel : 'Q';
    const bytes = utf8Bytes(cleanText);
    const version = pickVersion(bytes.length, level);
    const dataCw = buildDataCodewords(bytes, version, level);
    const allCw = interleaveCodewords(dataCw, version, level);

    const baseMat = createEmptyMatrix(version);
    setupFunctionPatterns(baseMat, version);
    placeDataBits(baseMat, allCw);

    let bestMask = 0;
    let minPenalty = Infinity;

    for (let m = 0; m < 8; m++) {
      applyMask(baseMat, m);
      drawFormatBits(baseMat, level, m);
      const p = computePenalty(baseMat);
      if (p < minPenalty) {
        minPenalty = p;
        bestMask = m;
      }
      applyMask(baseMat, m); // revert
    }

    applyMask(baseMat, bestMask);
    drawFormatBits(baseMat, level, bestMask);

    return {
      version,
      ecLevel: level,
      mask: bestMask,
      size: baseMat.size,
      modules: baseMat.modules,
      zone: baseMat.zone
    };
  }

  global.QREncoder = { encode: encodeQR };
})(window);
