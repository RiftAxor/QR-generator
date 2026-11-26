/**
 * KINETIC MATRIX — Custom Vector QR Renderer, Logo & Frame Studio
 * Renders bespoke module geometries, finder eyes, gradients, center logos,
 * and flat architectural plates (zero speech bubbles).
 */
(function () {
  'use strict';

  // Built-in SVG vector logos (clean paths rendered inside a 24x24 viewBox)
  const BUILTIN_LOGOS = {
    none: null,
    globe: {
      color: '#6366f1',
      inner: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`
    },
    wifi: {
      color: '#0ea5e9',
      inner: `<path d="M2 8.82a15 15 0 0 1 20 0M5 12.859a10 10 0 0 1 14 0M8.5 16.429a5 5 0 0 1 7 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="20" r="1.6" fill="currentColor"/>`
    },
    bolt: {
      color: '#f59e0b',
      inner: `<path d="M13 2L4.5 13.5h6.5L10 22l9.5-12h-6.5L13 2z" fill="currentColor"/>`
    },
    star: {
      color: '#ec4899',
      inner: `<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z" fill="currentColor"/>`
    },
    heart: {
      color: '#ef4444',
      inner: `<path d="M12 21s-7.5-4.65-9.5-9.3C1.1 8.1 3.4 4.5 7 4.5c2.1 0 3.9 1.2 5 2.8 1.1-1.6 2.9-2.8 5-2.8 3.6 0 5.9 3.6 4.5 7.2-2 4.65-9.5 9.3-9.5 9.3z" fill="currentColor"/>`
    },
    mail: {
      color: '#10b981',
      inner: `<rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 6.5l8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`
    },
    link: {
      color: '#8b5cf6',
      inner: `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`
    },
    shield: {
      color: '#14b8a6',
      inner: `<path d="M12 2.5l8 3.5v5.5c0 5.2-3.4 9.7-8 11-4.6-1.3-8-5.8-8-11V6l8-3.5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 12.2l2.1 2.1 4.2-4.3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
    }
  };

  // Curated One-Click Style Themes
  const STYLE_PRESETS = {
    obsidian: {
      name: 'Obsidian Pro',
      bodyShape: 'rounded',
      eyeFrame: 'rounded',
      eyeBall: 'rounded',
      colorMode: 'linear',
      fgColor1: '#1e1b4b',
      fgColor2: '#4338ca',
      gradAngle: 135,
      bgColor: '#ffffff',
      transparentBg: false,
      customEyes: true,
      eyeFrameColor: '#1e1b4b',
      eyeBallColor: '#4f46e5'
    },
    cyber: {
      name: 'Neon Pulse',
      bodyShape: 'dots',
      eyeFrame: 'circle',
      eyeBall: 'circle',
      colorMode: 'linear',
      fgColor1: '#22d3ee',
      fgColor2: '#a855f7',
      gradAngle: 45,
      bgColor: '#090b14',
      transparentBg: false,
      customEyes: true,
      eyeFrameColor: '#38bdf8',
      eyeBallColor: '#c084fc'
    },
    emerald: {
      name: 'Emerald Mint',
      bodyShape: 'classy',
      eyeFrame: 'leaf',
      eyeBall: 'diamond',
      colorMode: 'linear',
      fgColor1: '#064e3b',
      fgColor2: '#059669',
      gradAngle: 120,
      bgColor: '#f0fdf4',
      transparentBg: false,
      customEyes: true,
      eyeFrameColor: '#065f46',
      eyeBallColor: '#10b981'
    },
    sunset: {
      name: 'Solar Flare',
      bodyShape: 'fluid',
      eyeFrame: 'heavy',
      eyeBall: 'circle',
      colorMode: 'radial',
      fgColor1: '#be123c',
      fgColor2: '#d97706',
      gradAngle: 135,
      bgColor: '#fffbeb',
      transparentBg: false,
      customEyes: true,
      eyeFrameColor: '#9f1239',
      eyeBallColor: '#ea580c'
    },
    monolith: {
      name: 'Swiss Mono',
      bodyShape: 'square',
      eyeFrame: 'square',
      eyeBall: 'square',
      colorMode: 'solid',
      fgColor1: '#09090b',
      fgColor2: '#27272a',
      gradAngle: 90,
      bgColor: '#ffffff',
      transparentBg: false,
      customEyes: false,
      eyeFrameColor: '#09090b',
      eyeBallColor: '#09090b'
    },
    blueprint: {
      name: 'Architect',
      bodyShape: 'diamond',
      eyeFrame: 'double',
      eyeBall: 'diamond',
      colorMode: 'solid',
      fgColor1: '#e0f2fe',
      fgColor2: '#7dd3fc',
      gradAngle: 90,
      bgColor: '#0c4a6e',
      transparentBg: false,
      customEyes: true,
      eyeFrameColor: '#38bdf8',
      eyeBallColor: '#f0f9ff'
    },
    royal: {
      name: 'Velvet Gold',
      bodyShape: 'star',
      eyeFrame: 'rounded',
      eyeBall: 'star',
      colorMode: 'linear',
      fgColor1: '#f59e0b',
      fgColor2: '#fde047',
      gradAngle: 135,
      bgColor: '#14110b',
      transparentBg: false,
      customEyes: true,
      eyeFrameColor: '#fbbf24',
      eyeBallColor: '#fef08a'
    },
    minimal: {
      name: 'Nordic Slate',
      bodyShape: 'bar-v',
      eyeFrame: 'rounded',
      eyeBall: 'circle',
      colorMode: 'linear',
      fgColor1: '#0f172a',
      fgColor2: '#334155',
      gradAngle: 160,
      bgColor: '#f8fafc',
      transparentBg: false,
      customEyes: false,
      eyeFrameColor: '#0f172a',
      eyeBallColor: '#0f172a'
    }
  };

  // Application State
  const state = {
    dataType: 'url',
    payloads: {
      url: 'https://kinetic-matrix.studio',
      text: 'Designed with Kinetic Matrix QR Studio',
      wifi: { ssid: 'Studio_5G_Fiber', pass: 'kinetic2026', enc: 'WPA', hidden: false },
      vcard: { first: 'Elena', last: 'Vance', org: 'Kinetic Design Lab', phone: '+1 415 890 4321', email: 'elena@kinetic.studio', url: 'https://kinetic.studio' },
      email: { to: 'hello@kinetic.studio', subject: 'Project Inquiry', body: 'Hi team, let us collaborate.' },
      sms: { phone: '+14158904321', message: 'Confirmed for tomorrow at 10 AM.' }
    },
    activePreset: 'obsidian',
    bodyShape: 'rounded',
    eyeFrame: 'rounded',
    eyeBall: 'rounded',
    colorMode: 'linear', // solid | linear | radial
    fgColor1: '#1e1b4b',
    fgColor2: '#4338ca',
    gradAngle: 135,
    bgColor: '#ffffff',
    transparentBg: false,
    customEyes: true,
    eyeFrameColor: '#1e1b4b',
    eyeBallColor: '#4f46e5',
    logoKey: 'globe', // none | builtin key | custom
    customLogoDataUrl: null,
    logoScale: 0.18, // 0.12 to 0.25 (safe for EC Level H)
    logoPadding: 0.8,
    logoPlateShape: 'rounded', // rounded | circle | square | none
    excavateLogo: true,
    frameStyle: 'none', // none | minimal | header-plate | footer-bar
    frameLabel: 'SCAN ACCESS KEY',
    frameAccent: '#1e1b4b',
    ecLevel: 'H',
    quietZone: 3,
    exportSize: 1200
  };

  // Build formatted payload string from active tab
  function getFormattedPayload() {
    switch (state.dataType) {
      case 'url':
        return state.payloads.url.trim() || 'https://kinetic-matrix.studio';
      case 'text':
        return state.payloads.text || 'QR Studio';
      case 'wifi': {
        const w = state.payloads.wifi;
        const esc = (s) => String(s || '').replace(/([\\;,:])/g, '\\$1');
        return `WIFI:T:${w.enc};S:${esc(w.ssid || 'WiFi')};P:${esc(w.pass)};H:${w.hidden ? 'true' : 'false'};;`;
      }
      case 'vcard': {
        const v = state.payloads.vcard;
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:${v.last || ''};${v.first || ''};;;`,
          `FN:${(v.first + ' ' + v.last).trim() || 'Contact'}`,
          v.org ? `ORG:${v.org}` : '',
          v.phone ? `TEL;TYPE=CELL:${v.phone}` : '',
          v.email ? `EMAIL:${v.email}` : '',
          v.url ? `URL:${v.url}` : '',
          'END:VCARD'
        ].filter(Boolean).join('\n');
      }
      case 'email': {
        const e = state.payloads.email;
        const params = [];
        if (e.subject) params.push(`subject=${encodeURIComponent(e.subject)}`);
        if (e.body) params.push(`body=${encodeURIComponent(e.body)}`);
        return `mailto:${e.to || 'hello@example.com'}${params.length ? '?' + params.join('&') : ''}`;
      }
      case 'sms': {
        const s = state.payloads.sms;
        return `SMSTO:${s.phone || '+1000000000'}:${s.message || ''}`;
      }
      default:
        return 'https://kinetic-matrix.studio';
    }
  }

  // Helper: Check if a module is inside any of the 3 7x7 finder patterns
  function isInFinderPattern(r, c, size) {
    const topLeft = r < 7 && c < 7;
    const topRight = r < 7 && c >= size - 7;
    const bottomLeft = r >= size - 7 && c < 7;
    return topLeft || topRight || bottomLeft;
  }

  // Helper: Check if a module should be excavated for the center logo
  function isInLogoExcavation(r, c, size) {
    const hasLogo = state.logoKey !== 'none' && (state.logoKey !== 'custom' || state.customLogoDataUrl);
    if (!hasLogo || !state.excavateLogo) return false;

    const logoSpan = size * state.logoScale + (state.logoPadding * 1.1);
    const center = size / 2;
    const half = logoSpan / 2;
    const mr = r + 0.5;
    const mc = c + 0.5;

    if (state.logoPlateShape === 'circle') {
      const dist = Math.hypot(mr - center, mc - center);
      return dist <= half + 0.35;
    }
    return (
      mr >= center - half - 0.2 &&
      mr <= center + half + 0.2 &&
      mc >= center - half - 0.2 &&
      mc <= center + half + 0.2
    );
  }

  // Helper: Rounded rectangle SVG path with selective corner radii [tl, tr, br, bl]
  function selectiveRoundRectPath(x, y, w, h, radii) {
    const [tl, tr, br, bl] = radii;
    return [
      `M ${x + tl} ${y}`,
      `H ${x + w - tr}`,
      tr > 0 ? `A ${tr} ${tr} 0 0 1 ${x + w} ${y + tr}` : `L ${x + w} ${y}`,
      `V ${y + h - br}`,
      br > 0 ? `A ${br} ${br} 0 0 1 ${x + w - br} ${y + h}` : `L ${x + w} ${y + h}`,
      `H ${x + bl}`,
      bl > 0 ? `A ${bl} ${bl} 0 0 1 ${x} ${y + h - bl}` : `L ${x} ${y + h}`,
      `V ${y + tl}`,
      tl > 0 ? `A ${tl} ${tl} 0 0 1 ${x + tl} ${y}` : `L ${x} ${y}`,
      'Z'
    ].join(' ');
  }

  // Render a single data module path at (x, y) of size s = 1
  function renderModulePath(shape, r, c, x, y, s, isDarkNeighbor) {
    const pad = 0.04;
    switch (shape) {
      case 'square':
        return `M${x},${y}h${s}v${s}h-${s}Z`;

      case 'dots': {
        const rad = (s * 0.86) / 2;
        const cx = x + s / 2;
        const cy = y + s / 2;
        return `M${cx - rad},${cy}a${rad},${rad} 0 1,0 ${rad * 2},0a${rad},${rad} 0 1,0 -${rad * 2},0`;
      }

      case 'rounded': {
        const ins = s * 0.05;
        const w = s - ins * 2;
        const rad = w * 0.34;
        return selectiveRoundRectPath(x + ins, y + ins, w, w, [rad, rad, rad, rad]);
      }

      case 'fluid': {
        const top = isDarkNeighbor(r - 1, c);
        const right = isDarkNeighbor(r, c + 1);
        const bottom = isDarkNeighbor(r + 1, c);
        const left = isDarkNeighbor(r, c - 1);
        const rad = s * 0.44;
        const tl = (!top && !left) ? rad : 0;
        const tr = (!top && !right) ? rad : 0;
        const br = (!bottom && !right) ? rad : 0;
        const bl = (!bottom && !left) ? rad : 0;
        return selectiveRoundRectPath(x, y, s, s, [tl, tr, br, bl]);
      }

      case 'classy': {
        const rad = s * 0.48;
        return selectiveRoundRectPath(x + pad, y + pad, s - pad * 2, s - pad * 2, [rad, 0, rad, 0]);
      }

      case 'diamond': {
        const cx = x + s / 2;
        const cy = y + s / 2;
        const h = (s * 0.94) / 2;
        return `M${cx},${cy - h}L${cx + h},${cy}L${cx},${cy + h}L${cx - h},${cy}Z`;
      }

      case 'star': {
        const cx = x + s / 2;
        const cy = y + s / 2;
        const outer = s * 0.52;
        const inner = s * 0.23;
        return [
          `M${cx},${cy - outer}`,
          `L${cx + inner},${cy - inner}`,
          `L${cx + outer},${cy}`,
          `L${cx + inner},${cy + inner}`,
          `L${cx},${cy + outer}`,
          `L${cx - inner},${cy + inner}`,
          `L${cx - outer},${cy}`,
          `L${cx - inner},${cy - inner}`,
          'Z'
        ].join('');
      }

      case 'bar-v': {
        const top = isDarkNeighbor(r - 1, c);
        const bottom = isDarkNeighbor(r + 1, c);
        const w = s * 0.78;
        const ox = x + (s - w) / 2;
        const rad = w / 2;
        const tl = top ? 0 : rad;
        const tr = top ? 0 : rad;
        const br = bottom ? 0 : rad;
        const bl = bottom ? 0 : rad;
        return selectiveRoundRectPath(ox, y, w, s, [tl, tr, br, bl]);
      }

      default:
        return `M${x},${y}h${s}v${s}h-${s}Z`;
    }
  }

  // Render 7x7 outer eye frame at top-left coordinate (ox, oy)
  function renderEyeFrameSVG(style, ox, oy, fillRef) {
    const outer = 7;
    const inner = 5;
    const d = 1; // stroke width in module units

    let outerPath = '';
    let innerCut = '';

    switch (style) {
      case 'square':
        outerPath = selectiveRoundRectPath(ox, oy, outer, outer, [0, 0, 0, 0]);
        innerCut = selectiveRoundRectPath(ox + d, oy + d, inner, inner, [0, 0, 0, 0]);
        break;
      case 'rounded':
        outerPath = selectiveRoundRectPath(ox, oy, outer, outer, [1.8, 1.8, 1.8, 1.8]);
        innerCut = selectiveRoundRectPath(ox + d, oy + d, inner, inner, [1.1, 1.1, 1.1, 1.1]);
        break;
      case 'heavy':
        outerPath = selectiveRoundRectPath(ox, oy, outer, outer, [2.7, 2.7, 2.7, 2.7]);
        innerCut = selectiveRoundRectPath(ox + d, oy + d, inner, inner, [1.8, 1.8, 1.8, 1.8]);
        break;
      case 'circle': {
        const cx = ox + 3.5;
        const cy = oy + 3.5;
        outerPath = `M${cx - 3.5},${cy}a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0Z`;
        innerCut = `M${cx - 2.5},${cy}a2.5,2.5 0 1,0 5,0a2.5,2.5 0 1,0 -5,0Z`;
        break;
      }
      case 'leaf':
        outerPath = selectiveRoundRectPath(ox, oy, outer, outer, [2.8, 0.4, 2.8, 0.4]);
        innerCut = selectiveRoundRectPath(ox + d, oy + d, inner, inner, [2.0, 0.2, 2.0, 0.2]);
        break;
      case 'double': {
        const p1 = selectiveRoundRectPath(ox, oy, outer, outer, [1.3, 1.3, 1.3, 1.3]);
        const c1 = selectiveRoundRectPath(ox + 0.75, oy + 0.75, 5.5, 5.5, [0.8, 0.8, 0.8, 0.8]);
        return `<path d="${p1} ${c1}" fill="${fillRef}" fill-rule="evenodd"/>`;
      }
      default:
        outerPath = selectiveRoundRectPath(ox, oy, outer, outer, [1.6, 1.6, 1.6, 1.6]);
        innerCut = selectiveRoundRectPath(ox + d, oy + d, inner, inner, [1.0, 1.0, 1.0, 1.0]);
    }

    return `<path d="${outerPath} ${innerCut}" fill="${fillRef}" fill-rule="evenodd"/>`;
  }

  // Render 3x3 inner eye ball at top-left coordinate (ox + 2, oy + 2)
  function renderEyeBallSVG(style, ox, oy, fillRef) {
    const bx = ox + 2;
    const by = oy + 2;
    const s = 3;
    let d = '';

    switch (style) {
      case 'square':
        d = selectiveRoundRectPath(bx, by, s, s, [0, 0, 0, 0]);
        break;
      case 'rounded':
        d = selectiveRoundRectPath(bx, by, s, s, [0.85, 0.85, 0.85, 0.85]);
        break;
      case 'circle': {
        const cx = bx + 1.5;
        const cy = by + 1.5;
        d = `M${cx - 1.5},${cy}a1.5,1.5 0 1,0 3,0a1.5,1.5 0 1,0 -3,0`;
        break;
      }
      case 'diamond': {
        const cx = bx + 1.5;
        const cy = by + 1.5;
        d = `M${cx},${by - 0.1}L${bx + s + 0.1},${cy}L${cx},${by + s + 0.1}L${bx - 0.1},${cy}Z`;
        break;
      }
      case 'leaf':
        d = selectiveRoundRectPath(bx, by, s, s, [1.35, 0.25, 1.35, 0.25]);
        break;
      case 'star': {
        const cx = bx + 1.5;
        const cy = by + 1.5;
        const outer = 1.65;
        const inner = 0.78;
        d = [
          `M${cx},${cy - outer}`,
          `L${cx + inner},${cy - inner}`,
          `L${cx + outer},${cy}`,
          `L${cx + inner},${cy + inner}`,
          `L${cx},${cy + outer}`,
          `L${cx - inner},${cy + inner}`,
          `L${cx - outer},${cy}`,
          `L${cx - inner},${cy - inner}`,
          'Z'
        ].join('');
        break;
      }
      default:
        d = selectiveRoundRectPath(bx, by, s, s, [0.8, 0.8, 0.8, 0.8]);
    }
    return `<path d="${d}" fill="${fillRef}"/>`;
  }

  // Generate complete SVG string for the current state
  function buildQRSVG() {
    const payload = getFormattedPayload();
    const qr = window.QREncoder.encode(payload, state.ecLevel);
    const size = qr.size;
    const margin = Number(state.quietZone);
    const qrBoxSize = size + margin * 2;

    // Frame layout extensions (flat architectural plates, no speech bubbles!)
    let topExtra = 0;
    let bottomExtra = 0;
    const padFrame = state.frameStyle !== 'none' ? 1.4 : 0;

    if (state.frameStyle === 'header-plate') {
      topExtra = 4.2;
    } else if (state.frameStyle === 'footer-bar') {
      bottomExtra = 4.2;
    }

    const totalW = qrBoxSize + padFrame * 2;
    const totalH = qrBoxSize + padFrame * 2 + topExtra + bottomExtra;
    const offsetX = margin + padFrame;
    const offsetY = margin + padFrame + topExtra;

    // Gradient definitions
    const defs = [];
    let mainFill = state.fgColor1;

    if (state.colorMode === 'linear') {
      const rad = (state.gradAngle * Math.PI) / 180;
      const x1 = ((0.5 - Math.cos(rad) * 0.5) * totalW).toFixed(2);
      const y1 = ((0.5 - Math.sin(rad) * 0.5) * totalH).toFixed(2);
      const x2 = ((0.5 + Math.cos(rad) * 0.5) * totalW).toFixed(2);
      const y2 = ((0.5 + Math.sin(rad) * 0.5) * totalH).toFixed(2);
      defs.push(
        `<linearGradient id="qrMainGrad" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">`,
        `<stop offset="0%" stop-color="${state.fgColor1}"/>`,
        `<stop offset="100%" stop-color="${state.fgColor2}"/>`,
        `</linearGradient>`
      );
      mainFill = 'url(#qrMainGrad)';
    } else if (state.colorMode === 'radial') {
      defs.push(
        `<radialGradient id="qrMainGrad" cx="${totalW / 2}" cy="${totalH / 2}" r="${totalW * 0.65}" gradientUnits="userSpaceOnUse">`,
        `<stop offset="0%" stop-color="${state.fgColor1}"/>`,
        `<stop offset="100%" stop-color="${state.fgColor2}"/>`,
        `</radialGradient>`
      );
      mainFill = 'url(#qrMainGrad)';
    }

    const eyeFrameFill = state.customEyes ? state.eyeFrameColor : mainFill;
    const eyeBallFill = state.customEyes ? state.eyeBallColor : mainFill;

    // Neighbor check helper for fluid/bar shapes
    function isDarkDataNeighbor(nr, nc) {
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) return false;
      if (isInFinderPattern(nr, nc, size)) return false;
      if (isInLogoExcavation(nr, nc, size)) return false;
      return qr.modules[nr][nc] === 1;
    }

    // Collect body module paths
    const bodyPaths = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!qr.modules[r][c]) continue;
        if (isInFinderPattern(r, c, size)) continue;
        if (isInLogoExcavation(r, c, size)) continue;

        const x = offsetX + c;
        const y = offsetY + r;
        bodyPaths.push(renderModulePath(state.bodyShape, r, c, x, y, 1, isDarkDataNeighbor));
      }
    }

    // Build SVG layers
    const layers = [];

    // 1. Background & Architectural Frame
    const cardRadius = Math.max(1.2, totalW * 0.045);
    if (state.frameStyle === 'none') {
      if (!state.transparentBg) {
        layers.push(`<rect x="0" y="0" width="${totalW}" height="${totalH}" rx="${cardRadius}" fill="${state.bgColor}"/>`);
      }
    } else if (state.frameStyle === 'minimal') {
      if (!state.transparentBg) {
        layers.push(`<rect x="0.3" y="0.3" width="${totalW - 0.6}" height="${totalH - 0.6}" rx="${cardRadius}" fill="${state.bgColor}"/>`);
      }
      layers.push(`<rect x="0.35" y="0.35" width="${totalW - 0.7}" height="${totalH - 0.7}" rx="${cardRadius}" fill="none" stroke="${state.frameAccent}" stroke-width="0.65"/>`);
    } else if (state.frameStyle === 'header-plate') {
      layers.push(`<rect x="0.2" y="0.2" width="${totalW - 0.4}" height="${totalH - 0.4}" rx="${cardRadius}" fill="${state.frameAccent}"/>`);
      const innerY = topExtra + 0.8;
      const innerH = totalH - innerY - 0.8;
      if (!state.transparentBg) {
        layers.push(`<rect x="0.8" y="${innerY}" width="${totalW - 1.6}" height="${innerH}" rx="${cardRadius * 0.75}" fill="${state.bgColor}"/>`);
      }
      const cleanLabel = escapeXml((state.frameLabel || 'SCAN ACCESS KEY').toUpperCase());
      const fontSize = Math.max(1.45, totalW * 0.044);
      layers.push(
        `<text x="${totalW / 2}" y="${innerY / 2 + fontSize * 0.34}" text-anchor="middle" fill="#ffffff" font-family="'Plus Jakarta Sans', 'Segoe UI', sans-serif" font-weight="800" font-size="${fontSize}" letter-spacing="0.12em">${cleanLabel}</text>`
      );
    } else if (state.frameStyle === 'footer-bar') {
      layers.push(`<rect x="0.2" y="0.2" width="${totalW - 0.4}" height="${totalH - 0.4}" rx="${cardRadius}" fill="${state.frameAccent}"/>`);
      const innerH = totalH - bottomExtra - 1.0;
      if (!state.transparentBg) {
        layers.push(`<rect x="0.8" y="0.8" width="${totalW - 1.6}" height="${innerH}" rx="${cardRadius * 0.75}" fill="${state.bgColor}"/>`);
      }
      const cleanLabel = escapeXml((state.frameLabel || 'SCAN ACCESS KEY').toUpperCase());
      const fontSize = Math.max(1.45, totalW * 0.044);
      const labelY = innerH + 0.8 + (totalH - (innerH + 0.8)) / 2 + fontSize * 0.34;
      layers.push(
        `<text x="${totalW / 2}" y="${labelY}" text-anchor="middle" fill="#ffffff" font-family="'Plus Jakarta Sans', 'Segoe UI', sans-serif" font-weight="800" font-size="${fontSize}" letter-spacing="0.12em">${cleanLabel}</text>`
      );
    }

    // 2. Body modules
    layers.push(`<path d="${bodyPaths.join(' ')}" fill="${mainFill}"/>`);

    // 3. Three Finder Eyes (Top-Left, Top-Right, Bottom-Left)
    const eyeCoords = [
      [offsetX, offsetY],
      [offsetX + size - 7, offsetY],
      [offsetX, offsetY + size - 7]
    ];
    for (const [ex, ey] of eyeCoords) {
      layers.push(renderEyeFrameSVG(state.eyeFrame, ex, ey, eyeFrameFill));
      layers.push(renderEyeBallSVG(state.eyeBall, ex, ey, eyeBallFill));
    }

    // 4. Center Logo Overlay
    const hasLogo = state.logoKey !== 'none' && (state.logoKey !== 'custom' || state.customLogoDataUrl);
    if (hasLogo) {
      const cx = offsetX + size / 2;
      const cy = offsetY + size / 2;
      const logoSize = size * state.logoScale;
      const plateSize = logoSize + state.logoPadding * 1.1;
      const plateX = cx - plateSize / 2;
      const plateY = cy - plateSize / 2;
      const plateBg = state.transparentBg ? '#ffffff' : state.bgColor;

      if (state.logoPlateShape !== 'none') {
        if (state.logoPlateShape === 'circle') {
          layers.push(`<circle cx="${cx}" cy="${cy}" r="${plateSize / 2}" fill="${plateBg}"/>`);
        } else {
          const rx = state.logoPlateShape === 'rounded' ? plateSize * 0.24 : 0.2;
          layers.push(`<rect x="${plateX}" y="${plateY}" width="${plateSize}" height="${plateSize}" rx="${rx}" fill="${plateBg}"/>`);
        }
      }

      const lx = cx - logoSize / 2;
      const ly = cy - logoSize / 2;

      if (state.logoKey === 'custom' && state.customLogoDataUrl) {
        layers.push(
          `<image href="${state.customLogoDataUrl}" x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`
        );
      } else if (BUILTIN_LOGOS[state.logoKey]) {
        const icon = BUILTIN_LOGOS[state.logoKey];
        const scale = logoSize / 24;
        layers.push(
          `<g transform="translate(${lx}, ${ly}) scale(${scale})" style="color: ${icon.color};">${icon.inner}</g>`
        );
      }
    }

    const svgString = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="100%" height="100%" shape-rendering="geometricPrecision">`,
      defs.length ? `<defs>${defs.join('')}</defs>` : '',
      layers.join(''),
      `</svg>`
    ].join('');

    return { svgString, qr, totalW, totalH };
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Relative luminance & WCAG contrast calculator for real-time Scannability Guard
  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function luminance([r, g, b]) {
    const a = [r, g, b].map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  }

  function getContrastRatio(hex1, hex2) {
    const l1 = luminance(hexToRgb(hex1));
    const l2 = luminance(hexToRgb(hex2));
    const brightest = Math.max(l1, l2);
    const darkest = Math.min(l1, l2);
    return (brightest + 0.05) / (darkest + 0.05);
  }

  function evaluateScannability() {
    const bg = state.transparentBg ? '#ffffff' : state.bgColor;
    const c1 = getContrastRatio(state.fgColor1, bg);
    const c2 = state.colorMode === 'solid' ? c1 : getContrastRatio(state.fgColor2, bg);
    const minContrast = Math.min(c1, c2);

    const bgLum = luminance(hexToRgb(bg));
    const fgLum = luminance(hexToRgb(state.fgColor1));
    const isInverted = fgLum > bgLum;

    const hasLogo = state.logoKey !== 'none';
    const highLogoWithLowEC = hasLogo && state.logoScale > 0.22 && (state.ecLevel === 'L' || state.ecLevel === 'M');

    if (minContrast < 2.5 || highLogoWithLowEC) {
      return {
        level: 'bad',
        label: highLogoWithLowEC ? 'Increase EC Level to Q/H for Logo' : 'Low Contrast — Hard to Scan',
        contrast: minContrast.toFixed(1) + ':1'
      };
    }
    if (minContrast < 4.2 || isInverted) {
      return {
        level: 'warn',
        label: isInverted ? 'Inverted Palette — Test Scanner' : 'Moderate Contrast',
        contrast: minContrast.toFixed(1) + ':1'
      };
    }
    return {
      level: 'good',
      label: 'Optimal Scannability',
      contrast: minContrast.toFixed(1) + ':1'
    };
  }

  // Main UI Update Cycle
  let currentSVGOutput = '';
  let currentDimensions = { w: 100, h: 100 };

  function renderStudio() {
    try {
      const { svgString, qr, totalW, totalH } = buildQRSVG();
      currentSVGOutput = svgString;
      currentDimensions = { w: totalW, h: totalH };

      const container = document.getElementById('qrRenderBox');
      if (container) {
        container.innerHTML = svgString;
      }

      // Telemetry updates
      const scanInfo = evaluateScannability();
      const pill = document.getElementById('scannabilityPill');
      const pillText = document.getElementById('scannabilityText');
      if (pill && pillText) {
        pill.className = 'scannability-pill ' + (scanInfo.level === 'good' ? '' : scanInfo.level);
        pillText.textContent = scanInfo.label;
      }

      const contrastVal = document.getElementById('telemetryContrast');
      const matrixVal = document.getElementById('telemetryMatrix');
      const recoveryVal = document.getElementById('telemetryRecovery');
      const versionBadge = document.getElementById('specVersion');

      if (contrastVal) contrastVal.textContent = scanInfo.contrast;
      if (matrixVal) matrixVal.textContent = `${qr.size} × ${qr.size}`;
      const ecMap = { L: '~7% (L)', M: '~15% (M)', Q: '~25% (Q)', H: '~30% (H)' };
      if (recoveryVal) recoveryVal.textContent = ecMap[qr.ecLevel];
      if (versionBadge) versionBadge.textContent = `v${qr.version} · Mask ${qr.mask}`;
    } catch (err) {
      showStatusBanner(err.message || 'Unable to encode payload');
    }
  }

  function showStatusBanner(msg) {
    const banner = document.getElementById('statusBanner');
    if (!banner) return;
    banner.textContent = msg;
    banner.classList.add('visible');
    clearTimeout(showStatusBanner._timer);
    showStatusBanner._timer = setTimeout(() => {
      banner.classList.remove('visible');
    }, 3200);
  }

  // Rasterize current SVG onto a high-res HTML5 Canvas for PNG download or Clipboard Copy
  function svgToCanvas(targetWidthPx) {
    return new Promise((resolve, reject) => {
      const aspect = currentDimensions.h / currentDimensions.w;
      const width = targetWidthPx;
      const height = Math.round(targetWidthPx * aspect);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      const sizedSvg = currentSVGOutput.replace(
        'width="100%" height="100%"',
        `width="${width}" height="${height}"`
      );

      const blob = new Blob([sizedSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(canvas);
      };
      img.onerror = (e) => {
        URL.revokeObjectURL(url);
        reject(e);
      };
      img.src = url;
    });
  }

  async function downloadPNG() {
    try {
      const canvas = await svgToCanvas(state.exportSize);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kinetic-qr-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showStatusBanner(`Exported ${state.exportSize}px PNG successfully`);
      }, 'image/png');
    } catch (e) {
      showStatusBanner('PNG export failed');
    }
  }

  function downloadSVG() {
    const blob = new Blob([currentSVGOutput], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinetic-qr-${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showStatusBanner('Exported Vector SVG successfully');
  }

  async function copyImageToClipboard() {
    try {
      const canvas = await svgToCanvas(state.exportSize);
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          showStatusBanner('QR PNG copied to clipboard');
        } else {
          await navigator.clipboard.writeText(currentSVGOutput);
          showStatusBanner('SVG markup copied to clipboard');
        }
      }, 'image/png');
    } catch (e) {
      try {
        await navigator.clipboard.writeText(currentSVGOutput);
        showStatusBanner('SVG markup copied to clipboard');
      } catch (_) {
        showStatusBanner('Clipboard copy unavailable in this context');
      }
    }
  }

  // Sync UI controls from state
  function syncUIFromState() {
    // Active Preset
    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.preset === state.activePreset);
    });

    // Body Shape
    document.querySelectorAll('[data-body-shape]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.bodyShape === state.bodyShape);
    });

    // Eye Frame
    document.querySelectorAll('[data-eye-frame]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.eyeFrame === state.eyeFrame);
    });

    // Eye Ball
    document.querySelectorAll('[data-eye-ball]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.eyeBall === state.eyeBall);
    });

    // Color Mode
    document.querySelectorAll('[data-color-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.colorMode === state.colorMode);
    });

    const gradGroup = document.getElementById('gradientControlsGroup');
    if (gradGroup) {
      gradGroup.style.display = state.colorMode === 'solid' ? 'none' : 'grid';
    }

    // Color inputs & hex labels
    const colorBindings = [
      ['fgColor1Input', 'fgColor1Hex', state.fgColor1],
      ['fgColor2Input', 'fgColor2Hex', state.fgColor2],
      ['bgColorInput', 'bgColorHex', state.bgColor],
      ['eyeFrameColorInput', 'eyeFrameColorHex', state.eyeFrameColor],
      ['eyeBallColorInput', 'eyeBallColorHex', state.eyeBallColor],
      ['frameAccentInput', 'frameAccentHex', state.frameAccent]
    ];
    for (const [inputId, hexId, val] of colorBindings) {
      const inp = document.getElementById(inputId);
      const lbl = document.getElementById(hexId);
      if (inp) inp.value = val;
      if (lbl) lbl.textContent = val.toUpperCase();
    }

    const gradAngleInput = document.getElementById('gradAngleInput');
    const gradAngleVal = document.getElementById('gradAngleVal');
    if (gradAngleInput) gradAngleInput.value = state.gradAngle;
    if (gradAngleVal) gradAngleVal.textContent = `${state.gradAngle}°`;

    const transparentToggle = document.getElementById('transparentBgToggle');
    if (transparentToggle) transparentToggle.checked = state.transparentBg;

    const customEyesToggle = document.getElementById('customEyesToggle');
    const customEyePickers = document.getElementById('customEyePickers');
    if (customEyesToggle) customEyesToggle.checked = state.customEyes;
    if (customEyePickers) customEyePickers.style.display = state.customEyes ? 'grid' : 'none';

    // Logos
    document.querySelectorAll('[data-logo-key]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.logoKey === state.logoKey);
    });

    document.querySelectorAll('[data-logo-plate]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.logoPlate === state.logoPlateShape);
    });

    const excavateToggle = document.getElementById('excavateLogoToggle');
    if (excavateToggle) excavateToggle.checked = state.excavateLogo;

    // Frame Style
    document.querySelectorAll('[data-frame-style]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.frameStyle === state.frameStyle);
    });

    const frameDetails = document.getElementById('frameDetailsGroup');
    if (frameDetails) {
      frameDetails.style.display = state.frameStyle === 'none' ? 'none' : 'grid';
    }

    // EC Level
    document.querySelectorAll('[data-ec-level]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.ecLevel === state.ecLevel);
    });
  }

  function applyPreset(key) {
    const preset = STYLE_PRESETS[key];
    if (!preset) return;
    state.activePreset = key;
    Object.assign(state, {
      bodyShape: preset.bodyShape,
      eyeFrame: preset.eyeFrame,
      eyeBall: preset.eyeBall,
      colorMode: preset.colorMode,
      fgColor1: preset.fgColor1,
      fgColor2: preset.fgColor2,
      gradAngle: preset.gradAngle,
      bgColor: preset.bgColor,
      transparentBg: preset.transparentBg,
      customEyes: preset.customEyes,
      eyeFrameColor: preset.eyeFrameColor,
      eyeBallColor: preset.eyeBallColor,
      frameAccent: preset.fgColor1
    });
    syncUIFromState();
    renderStudio();
  }

  function randomizeStyle() {
    const presetKeys = Object.keys(STYLE_PRESETS);
    const randomKey = presetKeys[Math.floor(Math.random() * presetKeys.length)];
    const bodyShapes = ['square', 'dots', 'rounded', 'fluid', 'classy', 'diamond', 'star', 'bar-v'];
    const eyeFrames = ['square', 'rounded', 'circle', 'leaf', 'heavy', 'double'];
    const eyeBalls = ['square', 'rounded', 'circle', 'diamond', 'leaf', 'star'];

    applyPreset(randomKey);
    state.bodyShape = bodyShapes[Math.floor(Math.random() * bodyShapes.length)];
    state.eyeFrame = eyeFrames[Math.floor(Math.random() * eyeFrames.length)];
    state.eyeBall = eyeBalls[Math.floor(Math.random() * eyeBalls.length)];
    state.activePreset = '';
    syncUIFromState();
    renderStudio();
  }

  // Initialize DOM Events
  function initEvents() {
    // Data Type Tabs
    document.querySelectorAll('[data-type-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        state.dataType = tab.dataset.typeTab;
        document.querySelectorAll('[data-type-tab]').forEach(t => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.payload-pane').forEach(p => {
          p.classList.toggle('active', p.id === `pane-${state.dataType}`);
        });
        renderStudio();
      });
    });

    // Payload Input Bindings
    const bindInput = (id, handler) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', (e) => { handler(e.target); renderStudio(); });
    };

    bindInput('inputUrl', el => { state.payloads.url = el.value; });
    bindInput('inputText', el => { state.payloads.text = el.value; });
    bindInput('wifiSsid', el => { state.payloads.wifi.ssid = el.value; });
    bindInput('wifiPass', el => { state.payloads.wifi.pass = el.value; });
    bindInput('wifiEnc', el => { state.payloads.wifi.enc = el.value; });
    bindInput('vcardFirst', el => { state.payloads.vcard.first = el.value; });
    bindInput('vcardLast', el => { state.payloads.vcard.last = el.value; });
    bindInput('vcardOrg', el => { state.payloads.vcard.org = el.value; });
    bindInput('vcardPhone', el => { state.payloads.vcard.phone = el.value; });
    bindInput('vcardEmail', el => { state.payloads.vcard.email = el.value; });
    bindInput('vcardUrl', el => { state.payloads.vcard.url = el.value; });
    bindInput('emailTo', el => { state.payloads.email.to = el.value; });
    bindInput('emailSubject', el => { state.payloads.email.subject = el.value; });
    bindInput('emailBody', el => { state.payloads.email.body = el.value; });
    bindInput('smsPhone', el => { state.payloads.sms.phone = el.value; });
    bindInput('smsMessage', el => { state.payloads.sms.message = el.value; });

    // Presets
    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });

    // Body Shapes
    document.querySelectorAll('[data-body-shape]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.bodyShape = btn.dataset.bodyShape;
        state.activePreset = '';
        syncUIFromState();
        renderStudio();
      });
    });

    // Eye Frames
    document.querySelectorAll('[data-eye-frame]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.eyeFrame = btn.dataset.eyeFrame;
        state.activePreset = '';
        syncUIFromState();
        renderStudio();
      });
    });

    // Eye Balls
    document.querySelectorAll('[data-eye-ball]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.eyeBall = btn.dataset.eyeBall;
        state.activePreset = '';
        syncUIFromState();
        renderStudio();
      });
    });

    // Color Modes
    document.querySelectorAll('[data-color-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.colorMode = btn.dataset.colorMode;
        syncUIFromState();
        renderStudio();
      });
    });

    // Color Pickers
    const bindColor = (inputId, key) => {
      const inp = document.getElementById(inputId);
      if (inp) {
        inp.addEventListener('input', (e) => {
          state[key] = e.target.value;
          state.activePreset = '';
          syncUIFromState();
          renderStudio();
        });
      }
    };
    bindColor('fgColor1Input', 'fgColor1');
    bindColor('fgColor2Input', 'fgColor2');
    bindColor('bgColorInput', 'bgColor');
    bindColor('eyeFrameColorInput', 'eyeFrameColor');
    bindColor('eyeBallColorInput', 'eyeBallColor');
    bindColor('frameAccentInput', 'frameAccent');

    bindInput('gradAngleInput', el => {
      state.gradAngle = Number(el.value);
      const lbl = document.getElementById('gradAngleVal');
      if (lbl) lbl.textContent = `${state.gradAngle}°`;
    });

    const transparentToggle = document.getElementById('transparentBgToggle');
    if (transparentToggle) {
      transparentToggle.addEventListener('change', (e) => {
        state.transparentBg = e.target.checked;
        renderStudio();
      });
    }

    const customEyesToggle = document.getElementById('customEyesToggle');
    if (customEyesToggle) {
      customEyesToggle.addEventListener('change', (e) => {
        state.customEyes = e.target.checked;
        syncUIFromState();
        renderStudio();
      });
    }

    // Logo Presets
    document.querySelectorAll('[data-logo-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.logoKey = btn.dataset.logoKey;
        if (state.logoKey !== 'none' && (state.ecLevel === 'L' || state.ecLevel === 'M')) {
          state.ecLevel = 'H';
        }
        syncUIFromState();
        renderStudio();
      });
    });

    // Custom Logo File Upload
    const logoFileInput = document.getElementById('logoFileInput');
    const logoDropzone = document.getElementById('logoDropzone');
    if (logoDropzone && logoFileInput) {
      logoDropzone.addEventListener('click', () => logoFileInput.click());
      logoFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          state.customLogoDataUrl = ev.target.result;
          state.logoKey = 'custom';
          state.ecLevel = 'H';
          const uploadName = document.getElementById('uploadedLogoName');
          if (uploadName) uploadName.textContent = file.name;
          syncUIFromState();
          renderStudio();
        };
        reader.readAsDataURL(file);
      });
    }

    bindInput('logoScaleInput', el => {
      state.logoScale = Number(el.value) / 100;
      const lbl = document.getElementById('logoScaleVal');
      if (lbl) lbl.textContent = `${el.value}%`;
    });

    bindInput('logoPaddingInput', el => {
      state.logoPadding = Number(el.value);
      const lbl = document.getElementById('logoPaddingVal');
      if (lbl) lbl.textContent = `${el.value}u`;
    });

    document.querySelectorAll('[data-logo-plate]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.logoPlateShape = btn.dataset.logoPlate;
        syncUIFromState();
        renderStudio();
      });
    });

    const excavateToggle = document.getElementById('excavateLogoToggle');
    if (excavateToggle) {
      excavateToggle.addEventListener('change', (e) => {
        state.excavateLogo = e.target.checked;
        renderStudio();
      });
    }

    // Architectural Frames (Flat badges only — zero speech bubbles)
    document.querySelectorAll('[data-frame-style]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.frameStyle = btn.dataset.frameStyle;
        syncUIFromState();
        renderStudio();
      });
    });

    bindInput('frameLabelInput', el => {
      state.frameLabel = el.value;
    });

    // Precision Matrix Options
    document.querySelectorAll('[data-ec-level]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.ecLevel = btn.dataset.ecLevel;
        syncUIFromState();
        renderStudio();
      });
    });

    bindInput('quietZoneInput', el => {
      state.quietZone = Number(el.value);
      const lbl = document.getElementById('quietZoneVal');
      if (lbl) lbl.textContent = `${el.value} modules`;
    });

    // Export Resolution Buttons
    document.querySelectorAll('[data-export-size]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.exportSize = Number(btn.dataset.exportSize);
        document.querySelectorAll('[data-export-size]').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    // Action Buttons
    const btnPng = document.getElementById('btnDownloadPng');
    const btnSvg = document.getElementById('btnDownloadSvg');
    const btnCopy = document.getElementById('btnCopyClipboard');
    const btnRandom = document.getElementById('btnRandomize');
    const btnReset = document.getElementById('btnReset');

    if (btnPng) btnPng.addEventListener('click', downloadPNG);
    if (btnSvg) btnSvg.addEventListener('click', downloadSVG);
    if (btnCopy) btnCopy.addEventListener('click', copyImageToClipboard);
    if (btnRandom) btnRandom.addEventListener('click', randomizeStyle);
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        state.logoKey = 'globe';
        state.frameStyle = 'none';
        state.quietZone = 3;
        state.ecLevel = 'H';
        applyPreset('obsidian');
        showStatusBanner('Studio reset to default Obsidian Pro theme');
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    initEvents();
    syncUIFromState();
    renderStudio();
  });
})();
