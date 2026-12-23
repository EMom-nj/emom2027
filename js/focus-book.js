/* ==========================================================================
   focus-book.js — Newborn High-Contrast Focus Book Maker ('27 붉은양띠맘 NY/NJ)
   Pure Vector SVG Pages · 7 Themes · 3 Color Stages · US Letter & A4
   Tap-to-Edit Cells · High-DPI PDF Export · Print · Fullscreen Mobile Viewer
   ========================================================================== */

(function () {
  'use strict';

  const PAPER_SPECS = {
    letter: {
      label: 'US Letter',
      w: 850,
      h: 1100,
      pdfFormat: 'letter',
      pdfW: 215.9,
      pdfH: 279.4,
    },
    a4: {
      label: 'A4',
      w: 794,
      h: 1123,
      pdfFormat: 'a4',
      pdfW: 210,
      pdfH: 297,
    },
  };

  const STAGE_META = {
    bw: {
      label: '흑백 (0~2개월)',
      short: '흑백',
      hint: '생후 0~2개월 신생아에게 가장 선명하게 보이는 순수 흑백 최고 명암비예요.',
    },
    red: {
      label: '흑백+레드 (2~3개월)',
      short: '흑백+레드',
      hint: '아기가 흑백 다음으로 가장 먼저 인지하는 강렬한 빨간색 포인트를 더해요.',
    },
    primary: {
      label: '원색 컬러 (3개월+)',
      short: '원색 컬러',
      hint: '3개월 이후 아기의 색 인지 발달을 돕는 빨강·노랑·파랑 고대비 원색이에요.',
    },
  };

  const THEME_LABELS = {
    'theme-none': '기본 기하학',
    'theme-sheep': "붉은양띠 '27",
    'theme-bear': '테디베어',
    'theme-paw': '발자국',
    'theme-nature': '자연',
    'theme-space': '우주',
    'theme-zoo': '동물원',
  };

  const BORDER_STYLES = {
    'border-solid': { label: '기본 선', rx: 6, dash: '', double: false, width: 5 },
    'border-rounded': { label: '둥근 모서리', rx: 28, dash: '', double: false, width: 5.5 },
    'border-dashed': { label: '자르기 파선', rx: 10, dash: '14 10', double: false, width: 4 },
    'border-double': { label: '이중선', rx: 12, dash: '', double: true, width: 4 },
    'border-dotted': { label: '점선', rx: 16, dash: '2 11', double: false, width: 5.5, roundCap: true },
  };

  function getPalette(stage, inverted) {
    const black = '#111111';
    const white = '#FFFFFF';
    const fg = inverted ? white : black;
    const bg = inverted ? black : white;

    if (stage === 'bw') {
      return { fg, bg, a1: fg, a2: fg, a3: fg, red: fg, hasColor: false };
    }
    if (stage === 'red') {
      const red = '#E01E37';
      return { fg, bg, a1: red, a2: fg, a3: red, red, hasColor: true };
    }
    // Primary high-contrast colors (3m+)
    return {
      fg,
      bg,
      a1: '#E01E37',
      a2: '#F5B700',
      a3: '#0057E7',
      red: '#E01E37',
      hasColor: true,
    };
  }

  // Helper to build a regular N-point star polygon path
  function starPoints(cx, cy, outerR, innerR, points) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI / points) * i - Math.PI / 2;
      pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
    }
    return pts.join(' ');
  }

  // Helper to build a smooth Archimedean spiral path
  function spiralPath(cx, cy, turns, maxR) {
    const steps = turns * 40;
    let d = `M ${cx} ${cy}`;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const angle = t * turns * Math.PI * 2;
      const r = t * maxR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d;
  }

  // =========================================================================
  // Handcrafted High-Contrast Vector Pattern Library (Normalized 200 x 200)
  // =========================================================================
  const PATTERNS = {
    // --- 1. Geometric / High-Contrast Op-Art (theme-none) ---
    bullseye: {
      name: '동심원 과녁',
      render(p) {
        return `
          <circle cx="100" cy="100" r="84" fill="${p.fg}" />
          <circle cx="100" cy="100" r="66" fill="${p.bg}" />
          <circle cx="100" cy="100" r="48" fill="${p.fg}" />
          <circle cx="100" cy="100" r="30" fill="${p.bg}" />
          <circle cx="100" cy="100" r="14" fill="${p.a1}" />
        `;
      },
    },
    checker: {
      name: '체크보드',
      render(p) {
        let rects = '';
        const size = 40;
        const start = 20;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const isDark = (r + c) % 2 === 0;
            const isCenter = (r === 1 && c === 1) || (r === 2 && c === 2);
            const fill = isCenter && p.hasColor ? p.a1 : isDark ? p.fg : p.bg;
            rects += `<rect x="${start + c * size}" y="${start + r * size}" width="${size}" height="${size}" fill="${fill}" />`;
          }
        }
        return `
          ${rects}
          <rect x="20" y="20" width="160" height="160" fill="none" stroke="${p.fg}" stroke-width="5" />
        `;
      },
    },
    spiral: {
      name: '소용돌이 나선',
      render(p) {
        return `
          <path d="${spiralPath(100, 100, 3.6, 80)}" fill="none" stroke="${p.fg}" stroke-width="11" stroke-linecap="round" />
          <circle cx="100" cy="100" r="11" fill="${p.a1}" />
        `;
      },
    },
    sunburst: {
      name: '방사형 선버스트',
      render(p) {
        let rays = '';
        const count = 12;
        for (let i = 0; i < count; i++) {
          if (i % 2 !== 0) continue;
          const a1 = ((i * 360) / count) * (Math.PI / 180);
          const a2 = (((i + 1) * 360) / count) * (Math.PI / 180);
          const r = 84;
          const x1 = 100 + r * Math.cos(a1);
          const y1 = 100 + r * Math.sin(a1);
          const x2 = 100 + r * Math.cos(a2);
          const y2 = 100 + r * Math.sin(a2);
          const fill = i === 0 || i === 6 ? (p.hasColor ? p.a2 : p.fg) : p.fg;
          rays += `<path d="M 100 100 L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${fill}" />`;
        }
        return `
          <circle cx="100" cy="100" r="84" fill="${p.bg}" stroke="${p.fg}" stroke-width="5" />
          ${rays}
          <circle cx="100" cy="100" r="24" fill="${p.bg}" stroke="${p.fg}" stroke-width="5" />
          <circle cx="100" cy="100" r="11" fill="${p.a1}" />
        `;
      },
    },
    chevron: {
      name: '지그재그 물결',
      render(p) {
        let lines = '';
        const ys = [36, 68, 100, 132, 164];
        ys.forEach((y, idx) => {
          const stroke = idx === 2 && p.hasColor ? p.a1 : idx === 1 && p.hasColor ? p.a3 : p.fg;
          lines += `<polyline points="18,${y + 12} 46,${y - 12} 73,${y + 12} 100,${y - 12} 127,${y + 12} 154,${y - 12} 182,${y + 12}" fill="none" stroke="${stroke}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />`;
        });
        return lines;
      },
    },
    polka: {
      name: '도트 & 링',
      render(p) {
        return `
          <circle cx="52" cy="52" r="24" fill="${p.fg}" />
          <circle cx="148" cy="52" r="24" fill="${p.bg}" stroke="${p.fg}" stroke-width="9" />
          <circle cx="100" cy="100" r="28" fill="${p.a1}" />
          <circle cx="100" cy="100" r="11" fill="${p.bg}" />
          <circle cx="52" cy="148" r="24" fill="${p.bg}" stroke="${p.fg}" stroke-width="9" />
          <circle cx="148" cy="148" r="24" fill="${p.fg}" />
          <circle cx="100" cy="36" r="9" fill="${p.a3}" />
          <circle cx="100" cy="164" r="9" fill="${p.a2}" />
          <circle cx="36" cy="100" r="9" fill="${p.a2}" />
          <circle cx="164" cy="100" r="9" fill="${p.a3}" />
        `;
      },
    },
    smileFace: {
      name: '웃는 얼굴',
      render(p) {
        return `
          <circle cx="100" cy="100" r="80" fill="${p.bg}" stroke="${p.fg}" stroke-width="9" />
          <circle cx="70" cy="82" r="13" fill="${p.fg}" />
          <circle cx="66" cy="78" r="4" fill="${p.bg}" />
          <circle cx="130" cy="82" r="13" fill="${p.fg}" />
          <circle cx="126" cy="78" r="4" fill="${p.bg}" />
          <circle cx="54" cy="108" r="11" fill="${p.a1}" />
          <circle cx="146" cy="108" r="11" fill="${p.a1}" />
          <path d="M 65 118 Q 100 156 135 118" fill="none" stroke="${p.fg}" stroke-width="10" stroke-linecap="round" />
        `;
      },
    },
    heartBurst: {
      name: '하트 동심원',
      render(p) {
        return `
          <path d="M 100 172 C 30 128 18 78 44 46 C 64 22 92 34 100 54 C 108 34 136 22 156 46 C 182 78 170 128 100 172 Z" fill="${p.fg}" />
          <path d="M 100 148 C 52 116 44 82 62 60 C 76 44 94 52 100 66 C 106 52 124 44 138 60 C 156 82 148 116 100 148 Z" fill="${p.bg}" />
          <path d="M 100 126 C 72 106 68 86 78 74 C 86 64 96 69 100 78 C 104 69 114 64 122 74 C 132 86 128 106 100 126 Z" fill="${p.a1}" />
        `;
      },
    },
    starFocal: {
      name: '큰 별',
      render(p) {
        return `
          <polygon points="${starPoints(100, 100, 82, 36, 8)}" fill="${p.fg}" />
          <circle cx="100" cy="100" r="30" fill="${p.bg}" />
          <polygon points="${starPoints(100, 100, 22, 10, 5)}" fill="${p.a2}" />
          <circle cx="32" cy="32" r="8" fill="${p.a1}" />
          <circle cx="168" cy="32" r="8" fill="${p.a1}" />
          <circle cx="32" cy="168" r="8" fill="${p.a3}" />
          <circle cx="168" cy="168" r="8" fill="${p.a3}" />
        `;
      },
    },
    rings: {
      name: '교차 원형 링',
      render(p) {
        return `
          <circle cx="72" cy="76" r="44" fill="none" stroke="${p.fg}" stroke-width="11" />
          <circle cx="128" cy="76" r="44" fill="none" stroke="${p.a3}" stroke-width="11" />
          <circle cx="100" cy="126" r="44" fill="none" stroke="${p.a1}" stroke-width="11" />
          <circle cx="100" cy="96" r="12" fill="${p.fg}" />
        `;
      },
    },

    // --- 2. Red Sheep '27 (theme-sheep) ---
    lambFace: {
      name: '붉은양 얼굴',
      render(p) {
        return `
          <!-- Drooping ears -->
          <ellipse cx="40" cy="92" rx="22" ry="13" transform="rotate(-24 40 92)" fill="${p.fg}" />
          <ellipse cx="160" cy="92" rx="22" ry="13" transform="rotate(24 160 92)" fill="${p.fg}" />
          <!-- Face oval -->
          <ellipse cx="100" cy="104" rx="50" ry="44" fill="${p.bg}" stroke="${p.fg}" stroke-width="8" />
          <!-- Fluffy wool crown -->
          <circle cx="68" cy="56" r="20" fill="${p.fg}" />
          <circle cx="100" cy="46" r="23" fill="${p.fg}" />
          <circle cx="132" cy="56" r="20" fill="${p.fg}" />
          <circle cx="54" cy="72" r="14" fill="${p.fg}" />
          <circle cx="146" cy="72" r="14" fill="${p.fg}" />
          <circle cx="82" cy="55" r="11" fill="${p.bg}" />
          <circle cx="116" cy="55" r="11" fill="${p.bg}" />
          <!-- Eyes & rosy cheeks -->
          <circle cx="78" cy="100" r="9.5" fill="${p.fg}" />
          <circle cx="75" cy="97" r="3" fill="${p.bg}" />
          <circle cx="122" cy="100" r="9.5" fill="${p.fg}" />
          <circle cx="119" cy="97" r="3" fill="${p.bg}" />
          <circle cx="64" cy="116" r="8" fill="${p.a1}" />
          <circle cx="136" cy="116" r="8" fill="${p.a1}" />
          <!-- Nose & smile -->
          <path d="M 92 114 Q 100 124 108 114" fill="none" stroke="${p.fg}" stroke-width="6" stroke-linecap="round" />
          <!-- Signature Red Scarf! -->
          <rect x="60" y="144" width="80" height="20" rx="10" fill="${p.a1}" stroke="${p.fg}" stroke-width="5" />
          <path d="M 118 158 L 136 184 L 114 184 L 106 160 Z" fill="${p.a1}" stroke="${p.fg}" stroke-width="5" stroke-linejoin="round" />
        `;
      },
    },
    sheepFull: {
      name: '복슬 아기양',
      render(p) {
        return `
          <!-- Legs -->
          <rect x="66" y="138" width="14" height="36" rx="7" fill="${p.fg}" />
          <rect x="92" y="142" width="14" height="32" rx="7" fill="${p.fg}" />
          <rect x="122" y="138" width="14" height="36" rx="7" fill="${p.fg}" />
          <!-- Fluffy cloud body -->
          <circle cx="74" cy="108" r="28" fill="${p.fg}" />
          <circle cx="106" cy="98" r="32" fill="${p.fg}" />
          <circle cx="138" cy="108" r="26" fill="${p.fg}" />
          <circle cx="108" cy="126" r="26" fill="${p.fg}" />
          <!-- Wool contrast highlight dots -->
          <circle cx="108" cy="106" r="14" fill="${p.bg}" />
          <circle cx="132" cy="112" r="9" fill="${p.bg}" />
          <!-- Cute head on left -->
          <ellipse cx="48" cy="96" rx="22" ry="18" fill="${p.bg}" stroke="${p.fg}" stroke-width="7" />
          <ellipse cx="32" cy="84" rx="12" ry="7" transform="rotate(-30 32 84)" fill="${p.fg}" />
          <circle cx="44" cy="94" r="5" fill="${p.fg}" />
          <!-- Red scarf ribbon -->
          <path d="M 58 106 L 74 114 L 68 134 L 54 128 Z" fill="${p.a1}" stroke="${p.fg}" stroke-width="4" stroke-linejoin="round" />
          <!-- Star above -->
          <polygon points="${starPoints(150, 44, 18, 8, 5)}" fill="${p.a2}" />
          <circle cx="46" cy="46" r="7" fill="${p.a1}" />
        `;
      },
    },
    cloudRain: {
      name: '몽글 구름',
      render(p) {
        return `
          <path d="M 54 122 H 148 A 28 28 0 0 0 150 66 A 38 38 0 0 0 78 54 A 30 30 0 0 0 54 122 Z" fill="${p.fg}" />
          <path d="M 64 110 H 140 A 18 18 0 0 0 140 76 A 26 26 0 0 0 88 68 A 20 20 0 0 0 64 110 Z" fill="${p.bg}" />
          <circle cx="88" cy="92" r="6.5" fill="${p.fg}" />
          <circle cx="116" cy="92" r="6.5" fill="${p.fg}" />
          <path d="M 94 102 Q 102 110 110 102" fill="none" stroke="${p.fg}" stroke-width="5" stroke-linecap="round" />
          <!-- Chunky raindrops -->
          <path d="M 64 140 C 56 154 56 164 64 164 C 72 164 72 154 64 140 Z" fill="${p.a3}" />
          <path d="M 100 144 C 92 158 92 168 100 168 C 108 168 108 158 100 144 Z" fill="${p.a1}" />
          <path d="M 136 140 C 128 154 128 164 136 164 C 144 164 144 154 136 140 Z" fill="${p.a3}" />
        `;
      },
    },
    clover: {
      name: '행운 네잎클로버',
      render(p) {
        return `
          <circle cx="72" cy="70" r="32" fill="${p.fg}" />
          <circle cx="128" cy="70" r="32" fill="${p.fg}" />
          <circle cx="72" cy="126" r="32" fill="${p.fg}" />
          <circle cx="128" cy="126" r="32" fill="${p.fg}" />
          <circle cx="72" cy="70" r="14" fill="${p.bg}" />
          <circle cx="128" cy="70" r="14" fill="${p.bg}" />
          <circle cx="72" cy="126" r="14" fill="${p.bg}" />
          <circle cx="128" cy="126" r="14" fill="${p.bg}" />
          <circle cx="100" cy="98" r="15" fill="${p.a1}" />
          <path d="M 100 132 Q 102 166 124 180" fill="none" stroke="${p.fg}" stroke-width="11" stroke-linecap="round" />
        `;
      },
    },
    crownStar: {
      name: '아기 왕관',
      render(p) {
        return `
          <path d="M 34 142 L 28 68 L 70 104 L 100 50 L 130 104 L 172 68 L 166 142 Z" fill="${p.fg}" stroke="${p.fg}" stroke-width="6" stroke-linejoin="round" />
          <rect x="34" y="150" width="132" height="18" rx="9" fill="${p.a1}" />
          <circle cx="28" cy="56" r="10" fill="${p.a2}" />
          <circle cx="100" cy="36" r="12" fill="${p.a1}" />
          <circle cx="172" cy="56" r="10" fill="${p.a2}" />
          <circle cx="68" cy="124" r="8" fill="${p.bg}" />
          <circle cx="100" cy="116" r="11" fill="${p.bg}" />
          <circle cx="132" cy="124" r="8" fill="${p.bg}" />
        `;
      },
    },

    // --- 3. Teddy Bear (theme-bear) ---
    bearFace: {
      name: '테디베어 얼굴',
      render(p) {
        return `
          <circle cx="52" cy="54" r="24" fill="${p.fg}" />
          <circle cx="52" cy="54" r="11" fill="${p.bg}" />
          <circle cx="148" cy="54" r="24" fill="${p.fg}" />
          <circle cx="148" cy="54" r="11" fill="${p.bg}" />
          <circle cx="100" cy="102" r="64" fill="${p.fg}" />
          <ellipse cx="100" cy="118" rx="30" ry="23" fill="${p.bg}" />
          <circle cx="76" cy="88" r="9.5" fill="${p.bg}" />
          <circle cx="76" cy="88" r="4.5" fill="${p.fg}" />
          <circle cx="124" cy="88" r="9.5" fill="${p.bg}" />
          <circle cx="124" cy="88" r="4.5" fill="${p.fg}" />
          <ellipse cx="100" cy="108" rx="11" ry="8" fill="${p.fg}" />
          <path d="M 100 116 L 100 124 M 88 124 Q 100 134 112 124" fill="none" stroke="${p.fg}" stroke-width="5.5" stroke-linecap="round" />
          <!-- Bow tie -->
          <polygon points="100,168 72,154 72,182" fill="${p.a1}" />
          <polygon points="100,168 128,154 128,182" fill="${p.a1}" />
          <circle cx="100" cy="168" r="8" fill="${p.bg}" stroke="${p.fg}" stroke-width="4" />
        `;
      },
    },
    bearFull: {
      name: '앉은 곰돌이',
      render(p) {
        return `
          <circle cx="74" cy="38" r="14" fill="${p.fg}" />
          <circle cx="126" cy="38" r="14" fill="${p.fg}" />
          <circle cx="100" cy="64" r="34" fill="${p.fg}" />
          <ellipse cx="100" cy="72" rx="16" ry="12" fill="${p.bg}" />
          <circle cx="88" cy="58" r="4.5" fill="${p.bg}" />
          <circle cx="112" cy="58" r="4.5" fill="${p.bg}" />
          <circle cx="100" cy="68" r="5" fill="${p.fg}" />
          <!-- Body & arms -->
          <ellipse cx="100" cy="132" rx="44" ry="42" fill="${p.fg}" />
          <circle cx="52" cy="116" r="16" fill="${p.fg}" />
          <circle cx="148" cy="116" r="16" fill="${p.fg}" />
          <circle cx="64" cy="164" r="19" fill="${p.fg}" />
          <circle cx="64" cy="164" r="9" fill="${p.bg}" />
          <circle cx="136" cy="164" r="19" fill="${p.fg}" />
          <circle cx="136" cy="164" r="9" fill="${p.bg}" />
          <!-- Heart on tummy -->
          <path d="M 100 152 C 78 136 74 118 84 110 C 91 104 97 109 100 116 C 103 109 109 104 116 110 C 126 118 122 136 100 152 Z" fill="${p.a1}" />
        `;
      },
    },
    bearBow: {
      name: '리본 나비넥타이',
      render(p) {
        return `
          <path d="M 94 100 L 24 54 C 18 84 18 116 24 146 Z" fill="${p.fg}" />
          <path d="M 106 100 L 176 54 C 182 84 182 116 176 146 Z" fill="${p.fg}" />
          <circle cx="50" cy="86" r="8" fill="${p.bg}" />
          <circle cx="50" cy="114" r="8" fill="${p.bg}" />
          <circle cx="150" cy="86" r="8" fill="${p.bg}" />
          <circle cx="150" cy="114" r="8" fill="${p.bg}" />
          <rect x="82" y="76" width="36" height="48" rx="14" fill="${p.a1}" stroke="${p.bg}" stroke-width="6" />
        `;
      },
    },
    honeyPot: {
      name: '꿀단지',
      render(p) {
        return `
          <rect x="58" y="42" width="84" height="22" rx="11" fill="${p.fg}" />
          <ellipse cx="100" cy="120" rx="58" ry="54" fill="${p.fg}" />
          <path d="M 52 94 Q 100 112 148 94 L 148 126 Q 100 144 52 126 Z" fill="${p.bg}" />
          <path d="M 58 62 Q 70 86 82 66 Q 94 94 106 66 Q 118 84 130 62 Z" fill="${p.a2}" />
          <circle cx="100" cy="114" r="10" fill="${p.a1}" />
        `;
      },
    },
    balloon: {
      name: '하트 풍선',
      render(p) {
        return `
          <path d="M 100 132 C 48 98 38 60 58 38 C 72 22 94 30 100 46 C 106 30 128 22 142 38 C 162 60 152 98 100 132 Z" fill="${p.a1}" stroke="${p.fg}" stroke-width="6" />
          <ellipse cx="74" cy="60" rx="9" ry="14" transform="rotate(-25 74 60)" fill="${p.bg}" />
          <polygon points="100,132 90,144 110,144" fill="${p.fg}" />
          <path d="M 100 144 Q 82 158 102 168 Q 118 176 96 186" fill="none" stroke="${p.fg}" stroke-width="6" stroke-linecap="round" />
        `;
      },
    },

    // --- 4. Paws (theme-paw) ---
    bigPaw: {
      name: '큰 발자국',
      render(p) {
        return `
          <ellipse cx="48" cy="76" rx="17" ry="23" transform="rotate(-20 48 76)" fill="${p.fg}" />
          <ellipse cx="82" cy="52" rx="17" ry="24" transform="rotate(-6 82 52)" fill="${p.fg}" />
          <ellipse cx="118" cy="52" rx="17" ry="24" transform="rotate(6 118 52)" fill="${p.fg}" />
          <ellipse cx="152" cy="76" rx="17" ry="23" transform="rotate(20 152 76)" fill="${p.fg}" />
          <path d="M 52 132 C 52 104 76 88 100 88 C 124 88 148 104 148 132 C 148 156 128 166 100 158 C 72 166 52 156 52 132 Z" fill="${p.fg}" />
          <circle cx="100" cy="126" r="15" fill="${p.a1}" />
        `;
      },
    },
    twinPaws: {
      name: '아장아장 발자국',
      render(p) {
        const mini = (tx, ty, rot, fill) => `
          <g transform="translate(${tx} ${ty}) rotate(${rot}) scale(0.5)">
            <ellipse cx="-50" cy="-24" rx="16" ry="22" transform="rotate(-18 -50 -24)" fill="${fill}" />
            <ellipse cx="-18" cy="-48" rx="16" ry="23" fill="${fill}" />
            <ellipse cx="18" cy="-48" rx="16" ry="23" fill="${fill}" />
            <ellipse cx="50" cy="-24" rx="16" ry="22" transform="rotate(18 50 -24)" fill="${fill}" />
            <path d="M -46 32 C -46 4 -22 -12 0 -12 C 22 -12 46 4 46 32 C 46 56 26 66 0 58 C -26 66 -46 56 -46 32 Z" fill="${fill}" />
          </g>
        `;
        return `
          ${mini(66, 68, -22, p.fg)}
          ${mini(136, 134, 22, p.hasColor ? p.a1 : p.fg)}
          <circle cx="144" cy="54" r="9" fill="${p.fg}" />
          <circle cx="56" cy="146" r="9" fill="${p.fg}" />
        `;
      },
    },
    heartPaw: {
      name: '하트 발바닥',
      render(p) {
        return `
          <circle cx="52" cy="70" r="17" fill="${p.fg}" />
          <circle cx="84" cy="48" r="17" fill="${p.fg}" />
          <circle cx="116" cy="48" r="17" fill="${p.fg}" />
          <circle cx="148" cy="70" r="17" fill="${p.fg}" />
          <path d="M 100 166 C 48 134 40 98 62 78 C 76 66 94 74 100 88 C 106 74 124 66 138 78 C 160 98 152 134 100 166 Z" fill="${p.a1}" />
          <circle cx="100" cy="116" r="13" fill="${p.bg}" />
        `;
      },
    },
    bone: {
      name: '강아지 뼈다귀',
      render(p) {
        return `
          <g transform="rotate(-24 100 100)">
            <circle cx="44" cy="80" r="22" fill="${p.fg}" />
            <circle cx="44" cy="120" r="22" fill="${p.fg}" />
            <circle cx="156" cy="80" r="22" fill="${p.fg}" />
            <circle cx="156" cy="120" r="22" fill="${p.fg}" />
            <rect x="44" y="80" width="112" height="40" fill="${p.fg}" />
            <rect x="64" y="92" width="72" height="16" rx="8" fill="${p.bg}" />
            <circle cx="100" cy="100" r="8" fill="${p.a1}" />
          </g>
        `;
      },
    },
    puppyFace: {
      name: '점박이 강아지',
      render(p) {
        return `
          <ellipse cx="42" cy="96" rx="22" ry="44" transform="rotate(14 42 96)" fill="${p.fg}" />
          <ellipse cx="158" cy="96" rx="22" ry="44" transform="rotate(-14 158 96)" fill="${p.fg}" />
          <circle cx="100" cy="102" r="56" fill="${p.bg}" stroke="${p.fg}" stroke-width="8" />
          <!-- Cute spot patch over left eye -->
          <circle cx="76" cy="92" r="22" fill="${p.fg}" />
          <circle cx="76" cy="90" r="7" fill="${p.bg}" />
          <circle cx="124" cy="92" r="9.5" fill="${p.fg}" />
          <ellipse cx="100" cy="116" rx="12" ry="9" fill="${p.fg}" />
          <path d="M 86 132 Q 100 144 114 132" fill="none" stroke="${p.fg}" stroke-width="6" stroke-linecap="round" />
          <ellipse cx="100" cy="144" rx="10" ry="12" fill="${p.a1}" />
        `;
      },
    },
    catFace: {
      name: '야옹 고양이',
      render(p) {
        return `
          <polygon points="44,86 52,32 92,62" fill="${p.fg}" />
          <polygon points="156,86 148,32 108,62" fill="${p.fg}" />
          <circle cx="100" cy="108" r="56" fill="${p.fg}" />
          <circle cx="78" cy="98" r="11" fill="${p.bg}" />
          <circle cx="78" cy="98" r="5" fill="${p.fg}" />
          <circle cx="122" cy="98" r="11" fill="${p.bg}" />
          <circle cx="122" cy="98" r="5" fill="${p.fg}" />
          <polygon points="100,122 91,112 109,112" fill="${p.a1}" />
          <path d="M 86 128 Q 93 136 100 128 Q 107 136 114 128" fill="none" stroke="${p.bg}" stroke-width="5" stroke-linecap="round" />
          <!-- Whiskers -->
          <line x1="22" y1="106" x2="54" y2="110" stroke="${p.fg}" stroke-width="6" stroke-linecap="round" />
          <line x1="24" y1="124" x2="54" y2="122" stroke="${p.fg}" stroke-width="6" stroke-linecap="round" />
          <line x1="178" y1="106" x2="146" y2="110" stroke="${p.fg}" stroke-width="6" stroke-linecap="round" />
          <line x1="176" y1="124" x2="146" y2="122" stroke="${p.fg}" stroke-width="6" stroke-linecap="round" />
        `;
      },
    },

    // --- 5. Nature (theme-nature) ---
    smilingSun: {
      name: '방긋 해님',
      render(p) {
        let rays = '';
        for (let i = 0; i < 12; i++) {
          const deg = i * 30;
          const color = i % 2 === 0 ? p.fg : p.a2;
          rays += `<rect x="94" y="14" width="12" height="28" rx="6" fill="${color}" transform="rotate(${deg} 100 100)" />`;
        }
        return `
          ${rays}
          <circle cx="100" cy="100" r="46" fill="${p.hasColor ? p.a2 : p.fg}" stroke="${p.fg}" stroke-width="7" />
          <circle cx="84" cy="94" r="7" fill="${p.hasColor ? p.fg : p.bg}" />
          <circle cx="116" cy="94" r="7" fill="${p.hasColor ? p.fg : p.bg}" />
          <path d="M 82 112 Q 100 128 118 112" fill="none" stroke="${p.hasColor ? p.fg : p.bg}" stroke-width="6.5" stroke-linecap="round" />
        `;
      },
    },
    rainbow: {
      name: '무지개 아치',
      render(p) {
        return `
          <path d="M 24 146 A 76 76 0 0 1 176 146" fill="none" stroke="${p.a1}" stroke-width="15" stroke-linecap="round" />
          <path d="M 44 146 A 56 56 0 0 1 156 146" fill="none" stroke="${p.fg}" stroke-width="15" stroke-linecap="round" />
          <path d="M 64 146 A 36 36 0 0 1 136 146" fill="none" stroke="${p.a3}" stroke-width="15" stroke-linecap="round" />
          <circle cx="38" cy="148" r="18" fill="${p.fg}" />
          <circle cx="56" cy="152" r="14" fill="${p.fg}" />
          <circle cx="162" cy="148" r="18" fill="${p.fg}" />
          <circle cx="144" cy="152" r="14" fill="${p.fg}" />
        `;
      },
    },
    flower: {
      name: '큰 데이지 꽃',
      render(p) {
        let petals = '';
        for (let i = 0; i < 8; i++) {
          const deg = i * 45;
          const fill = i % 2 === 0 ? p.fg : p.bg;
          petals += `<ellipse cx="100" cy="48" rx="18" ry="30" fill="${fill}" stroke="${p.fg}" stroke-width="6" transform="rotate(${deg} 100 100)" />`;
        }
        return `
          ${petals}
          <circle cx="100" cy="100" r="28" fill="${p.a1}" stroke="${p.fg}" stroke-width="6" />
          <circle cx="100" cy="100" r="10" fill="${p.bg}" />
        `;
      },
    },
    butterfly: {
      name: '대칭 나비',
      render(p) {
        return `
          <ellipse cx="62" cy="76" rx="40" ry="34" transform="rotate(-18 62 76)" fill="${p.fg}" />
          <ellipse cx="138" cy="76" rx="40" ry="34" transform="rotate(18 138 76)" fill="${p.fg}" />
          <ellipse cx="68" cy="130" rx="30" ry="26" transform="rotate(18 68 130)" fill="${p.fg}" />
          <ellipse cx="132" cy="130" rx="30" ry="26" transform="rotate(-18 132 130)" fill="${p.fg}" />
          <circle cx="58" cy="74" r="14" fill="${p.bg}" />
          <circle cx="58" cy="74" r="6" fill="${p.a1}" />
          <circle cx="142" cy="74" r="14" fill="${p.bg}" />
          <circle cx="142" cy="74" r="6" fill="${p.a1}" />
          <circle cx="68" cy="130" r="10" fill="${p.bg}" />
          <circle cx="132" cy="130" r="10" fill="${p.bg}" />
          <rect x="91" y="54" width="18" height="96" rx="9" fill="${p.bg}" stroke="${p.fg}" stroke-width="6" />
          <path d="M 94 54 Q 78 30 68 34 M 106 54 Q 122 30 132 34" fill="none" stroke="${p.fg}" stroke-width="6" stroke-linecap="round" />
        `;
      },
    },
    leaf: {
      name: '초록 나뭇잎',
      render(p) {
        return `
          <path d="M 100 22 C 156 54 166 118 100 162 C 34 118 44 54 100 22 Z" fill="${p.fg}" />
          <line x1="100" y1="36" x2="100" y2="182" stroke="${p.bg}" stroke-width="8" stroke-linecap="round" />
          <line x1="100" y1="158" x2="100" y2="184" stroke="${p.fg}" stroke-width="9" stroke-linecap="round" />
          <line x1="100" y1="74" x2="70" y2="58" stroke="${p.bg}" stroke-width="7" stroke-linecap="round" />
          <line x1="100" y1="74" x2="130" y2="58" stroke="${p.bg}" stroke-width="7" stroke-linecap="round" />
          <line x1="100" y1="108" x2="62" y2="90" stroke="${p.bg}" stroke-width="7" stroke-linecap="round" />
          <line x1="100" y1="108" x2="138" y2="90" stroke="${p.bg}" stroke-width="7" stroke-linecap="round" />
          <circle cx="100" cy="100" r="8" fill="${p.a1}" />
        `;
      },
    },
    mushroom: {
      name: '땡땡이 버섯',
      render(p) {
        return `
          <rect x="76" y="102" width="48" height="68" rx="18" fill="${p.bg}" stroke="${p.fg}" stroke-width="8" />
          <path d="M 28 110 C 28 52 60 32 100 32 C 140 32 172 52 172 110 Z" fill="${p.a1}" stroke="${p.fg}" stroke-width="7" />
          <circle cx="66" cy="76" r="13" fill="${p.bg}" />
          <circle cx="106" cy="58" r="15" fill="${p.bg}" />
          <circle cx="138" cy="84" r="12" fill="${p.bg}" />
          <circle cx="90" cy="132" r="5" fill="${p.fg}" />
          <circle cx="110" cy="132" r="5" fill="${p.fg}" />
        `;
      },
    },
    pineTree: {
      name: '줄무늬 나무',
      render(p) {
        return `
          <rect x="86" y="146" width="28" height="34" rx="5" fill="${p.fg}" />
          <polygon points="100,26 42,102 158,102" fill="${p.fg}" />
          <polygon points="100,66 30,152 170,152" fill="${p.fg}" />
          <line x1="66" y1="84" x2="134" y2="84" stroke="${p.bg}" stroke-width="9" stroke-linecap="round" />
          <line x1="52" y1="126" x2="148" y2="126" stroke="${p.bg}" stroke-width="9" stroke-linecap="round" />
          <polygon points="${starPoints(100, 26, 15, 7, 5)}" fill="${p.a1}" />
        `;
      },
    },

    // --- 6. Space (theme-space) ---
    rocket: {
      name: '우주 로켓',
      render(p) {
        return `
          <g transform="rotate(-18 100 100)">
            <!-- Fins -->
            <polygon points="68,120 38,154 72,148" fill="${p.a1}" stroke="${p.fg}" stroke-width="5" stroke-linejoin="round" />
            <polygon points="132,120 162,154 128,148" fill="${p.a1}" stroke="${p.fg}" stroke-width="5" stroke-linejoin="round" />
            <!-- Body -->
            <path d="M 100 22 C 132 52 136 104 128 148 H 72 C 64 104 68 52 100 22 Z" fill="${p.fg}" />
            <!-- Window -->
            <circle cx="100" cy="84" r="20" fill="${p.bg}" />
            <circle cx="100" cy="84" r="10" fill="${p.a3}" />
            <!-- Stripe & flame -->
            <rect x="74" y="122" width="52" height="12" fill="${p.bg}" />
            <path d="M 84 152 L 100 184 L 116 152 Z" fill="${p.a2}" stroke="${p.fg}" stroke-width="4" stroke-linejoin="round" />
          </g>
          <circle cx="38" cy="48" r="7" fill="${p.fg}" />
          <circle cx="164" cy="64" r="6" fill="${p.fg}" />
        `;
      },
    },
    saturn: {
      name: '고리 행성',
      render(p) {
        return `
          <circle cx="100" cy="100" r="48" fill="${p.fg}" />
          <path d="M 56 84 Q 100 72 144 84" fill="none" stroke="${p.bg}" stroke-width="9" />
          <path d="M 58 118 Q 100 130 142 118" fill="none" stroke="${p.bg}" stroke-width="9" />
          <ellipse cx="100" cy="102" rx="84" ry="22" transform="rotate(-22 100 102)" fill="none" stroke="${p.a1}" stroke-width="11" />
          <polygon points="${starPoints(158, 42, 14, 6, 4)}" fill="${p.fg}" />
          <circle cx="40" cy="154" r="8" fill="${p.a2}" />
        `;
      },
    },
    crescentMoon: {
      name: '초승달과 별',
      render(p) {
        return `
          <path d="M 124 30 A 72 72 0 1 0 162 148 A 56 56 0 1 1 124 30 Z" fill="${p.fg}" />
          <polygon points="${starPoints(138, 72, 24, 10, 5)}" fill="${p.a1}" />
          <polygon points="${starPoints(156, 114, 13, 6, 4)}" fill="${p.a2}" />
          <circle cx="106" cy="54" r="6" fill="${p.fg}" />
        `;
      },
    },
    ufo: {
      name: '우주선 UFO',
      render(p) {
        return `
          <!-- Beam -->
          <polygon points="74,118 126,118 156,178 44,178" fill="${p.hasColor ? p.a2 : p.fg}" opacity="${p.hasColor ? '0.9' : '0.22'}" />
          <line x1="68" y1="142" x2="132" y2="142" stroke="${p.bg}" stroke-width="7" />
          <line x1="58" y1="162" x2="142" y2="162" stroke="${p.bg}" stroke-width="7" />
          <!-- Dome -->
          <path d="M 62 94 A 38 38 0 0 1 138 94 Z" fill="${p.bg}" stroke="${p.fg}" stroke-width="8" />
          <!-- Saucer -->
          <ellipse cx="100" cy="102" rx="74" ry="24" fill="${p.fg}" />
          <circle cx="58" cy="102" r="8" fill="${p.a1}" />
          <circle cx="100" cy="106" r="9" fill="${p.bg}" />
          <circle cx="142" cy="102" r="8" fill="${p.a1}" />
        `;
      },
    },
    shootingStar: {
      name: '별똥별',
      render(p) {
        return `
          <path d="M 24 156 Q 64 112 104 92" fill="none" stroke="${p.fg}" stroke-width="12" stroke-linecap="round" />
          <path d="M 46 172 Q 78 134 114 114" fill="none" stroke="${p.a3}" stroke-width="9" stroke-linecap="round" />
          <path d="M 24 124 Q 56 96 92 76" fill="none" stroke="${p.a1}" stroke-width="8" stroke-linecap="round" />
          <polygon points="${starPoints(134, 72, 44, 19, 5)}" fill="${p.fg}" />
          <polygon points="${starPoints(134, 72, 20, 9, 5)}" fill="${p.a2}" />
        `;
      },
    },
    astronaut: {
      name: '우주인 헬멧',
      render(p) {
        return `
          <circle cx="100" cy="102" r="64" fill="${p.fg}" />
          <rect x="24" y="84" width="16" height="36" rx="8" fill="${p.a1}" />
          <rect x="160" y="84" width="16" height="36" rx="8" fill="${p.a1}" />
          <rect x="54" y="68" width="92" height="62" rx="28" fill="${p.bg}" />
          <circle cx="80" cy="96" r="8.5" fill="${p.fg}" />
          <circle cx="120" cy="96" r="8.5" fill="${p.fg}" />
          <path d="M 86 112 Q 100 124 114 112" fill="none" stroke="${p.fg}" stroke-width="5.5" stroke-linecap="round" />
          <line x1="100" y1="38" x2="100" y2="20" stroke="${p.fg}" stroke-width="7" stroke-linecap="round" />
          <circle cx="100" cy="18" r="9" fill="${p.a1}" />
        `;
      },
    },

    // --- 7. Zoo (theme-zoo) ---
    panda: {
      name: '판다 친구',
      render(p) {
        return `
          <circle cx="48" cy="54" r="23" fill="${p.fg}" />
          <circle cx="152" cy="54" r="23" fill="${p.fg}" />
          <circle cx="100" cy="104" r="62" fill="${p.bg}" stroke="${p.fg}" stroke-width="8" />
          <!-- Iconic dark panda eye patches -->
          <ellipse cx="72" cy="96" rx="18" ry="23" transform="rotate(18 72 96)" fill="${p.fg}" />
          <ellipse cx="128" cy="96" rx="18" ry="23" transform="rotate(-18 128 96)" fill="${p.fg}" />
          <circle cx="74" cy="94" r="7" fill="${p.bg}" />
          <circle cx="74" cy="94" r="3.5" fill="${p.fg}" />
          <circle cx="126" cy="94" r="7" fill="${p.bg}" />
          <circle cx="126" cy="94" r="3.5" fill="${p.fg}" />
          <ellipse cx="100" cy="120" rx="12" ry="8" fill="${p.fg}" />
          <path d="M 86 134 Q 100 146 114 134" fill="none" stroke="${p.fg}" stroke-width="5.5" stroke-linecap="round" />
          <circle cx="56" cy="124" r="8" fill="${p.a1}" />
          <circle cx="144" cy="124" r="8" fill="${p.a1}" />
        `;
      },
    },
    whale: {
      name: '아기 고래',
      render(p) {
        return `
          <!-- Water spout -->
          <path d="M 94 64 Q 84 36 66 42 M 98 64 Q 110 36 126 42" fill="none" stroke="${p.a3}" stroke-width="8" stroke-linecap="round" />
          <!-- Body -->
          <path d="M 32 126 C 32 76 74 64 114 68 C 138 70 144 96 144 114 C 154 114 162 104 170 92 C 176 108 172 124 156 130 C 170 134 176 146 168 156 C 154 148 144 140 134 136 C 122 148 82 154 50 146 C 38 142 32 136 32 126 Z" fill="${p.fg}" />
          <!-- Striped belly -->
          <path d="M 38 130 C 56 124 84 128 104 144 C 74 150 48 146 38 130 Z" fill="${p.bg}" />
          <!-- Big eye -->
          <circle cx="64" cy="106" r="9.5" fill="${p.bg}" />
          <circle cx="64" cy="106" r="4.5" fill="${p.fg}" />
          <!-- Wave below -->
          <path d="M 24 170 Q 44 158 64 170 T 104 170 T 144 170 T 180 170" fill="none" stroke="${p.a1}" stroke-width="8" stroke-linecap="round" />
        `;
      },
    },
    elephant: {
      name: '아기 코끼리',
      render(p) {
        return `
          <!-- Big ears -->
          <ellipse cx="42" cy="96" rx="30" ry="44" fill="${p.fg}" />
          <ellipse cx="44" cy="98" rx="15" ry="25" fill="${p.bg}" />
          <ellipse cx="158" cy="96" rx="30" ry="44" fill="${p.fg}" />
          <ellipse cx="156" cy="98" rx="15" ry="25" fill="${p.bg}" />
          <!-- Head -->
          <circle cx="100" cy="94" r="46" fill="${p.fg}" />
          <circle cx="82" cy="84" r="9" fill="${p.bg}" />
          <circle cx="82" cy="84" r="4" fill="${p.fg}" />
          <circle cx="118" cy="84" r="9" fill="${p.bg}" />
          <circle cx="118" cy="84" r="4" fill="${p.fg}" />
          <!-- Curled trunk -->
          <path d="M 100 106 L 100 144 C 100 164 128 164 128 146" fill="none" stroke="${p.fg}" stroke-width="18" stroke-linecap="round" />
          <circle cx="100" cy="54" r="8" fill="${p.a1}" />
        `;
      },
    },
    owl: {
      name: '큰눈 부엉이',
      render(p) {
        return `
          <ellipse cx="100" cy="112" rx="58" ry="64" fill="${p.fg}" />
          <polygon points="52,66 44,32 78,52" fill="${p.fg}" />
          <polygon points="148,66 156,32 122,52" fill="${p.fg}" />
          <!-- Giant high-contrast eyes -->
          <circle cx="76" cy="86" r="24" fill="${p.bg}" />
          <circle cx="124" cy="86" r="24" fill="${p.bg}" />
          <circle cx="76" cy="86" r="11" fill="${p.fg}" />
          <circle cx="124" cy="86" r="11" fill="${p.fg}" />
          <circle cx="73" cy="82" r="3.5" fill="${p.bg}" />
          <circle cx="121" cy="82" r="3.5" fill="${p.bg}" />
          <!-- Beak -->
          <polygon points="100,122 89,104 111,104" fill="${p.a2}" />
          <!-- Belly stripes -->
          <path d="M 72 138 Q 100 156 128 138" fill="none" stroke="${p.bg}" stroke-width="8" stroke-linecap="round" />
          <path d="M 80 156 Q 100 170 120 156" fill="none" stroke="${p.bg}" stroke-width="8" stroke-linecap="round" />
        `;
      },
    },
    bunny: {
      name: '긴귀 토끼',
      render(p) {
        return `
          <ellipse cx="76" cy="58" rx="16" ry="42" transform="rotate(-10 76 58)" fill="${p.fg}" />
          <ellipse cx="76" cy="58" rx="7" ry="26" transform="rotate(-10 76 58)" fill="${p.bg}" />
          <ellipse cx="124" cy="58" rx="16" ry="42" transform="rotate(10 124 58)" fill="${p.fg}" />
          <ellipse cx="124" cy="58" rx="7" ry="26" transform="rotate(10 124 58)" fill="${p.bg}" />
          <circle cx="100" cy="122" r="52" fill="${p.bg}" stroke="${p.fg}" stroke-width="8" />
          <circle cx="80" cy="114" r="8.5" fill="${p.fg}" />
          <circle cx="120" cy="114" r="8.5" fill="${p.fg}" />
          <polygon points="100,136 91,126 109,126" fill="${p.a1}" />
          <path d="M 86 142 Q 93 150 100 142 Q 107 150 114 142" fill="none" stroke="${p.fg}" stroke-width="5" stroke-linecap="round" />
        `;
      },
    },
    lion: {
      name: '어흥 사자',
      render(p) {
        let mane = '';
        for (let i = 0; i < 12; i++) {
          const a = (i * 30 * Math.PI) / 180;
          const x = 100 + 60 * Math.cos(a);
          const y = 100 + 60 * Math.sin(a);
          mane += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="${i % 2 === 0 ? p.fg : p.a2}" />`;
        }
        return `
          ${mane}
          <circle cx="100" cy="100" r="48" fill="${p.bg}" stroke="${p.fg}" stroke-width="7" />
          <circle cx="82" cy="92" r="8.5" fill="${p.fg}" />
          <circle cx="118" cy="92" r="8.5" fill="${p.fg}" />
          <polygon points="100,114 89,102 111,102" fill="${p.a1}" />
          <path d="M 86 122 Q 100 134 114 122" fill="none" stroke="${p.fg}" stroke-width="5.5" stroke-linecap="round" />
        `;
      },
    },
    penguin: {
      name: '아기 펭귄',
      render(p) {
        return `
          <ellipse cx="100" cy="104" rx="54" ry="70" fill="${p.fg}" />
          <ellipse cx="48" cy="114" rx="16" ry="34" transform="rotate(20 48 114)" fill="${p.fg}" />
          <ellipse cx="152" cy="114" rx="16" ry="34" transform="rotate(-20 152 114)" fill="${p.fg}" />
          <!-- White belly & face -->
          <ellipse cx="100" cy="122" rx="34" ry="44" fill="${p.bg}" />
          <circle cx="84" cy="76" r="16" fill="${p.bg}" />
          <circle cx="116" cy="76" r="16" fill="${p.bg}" />
          <circle cx="84" cy="76" r="7" fill="${p.fg}" />
          <circle cx="116" cy="76" r="7" fill="${p.fg}" />
          <polygon points="100,104 88,88 112,88" fill="${p.a2}" />
          <!-- Feet -->
          <ellipse cx="78" cy="172" rx="16" ry="9" fill="${p.a1}" />
          <ellipse cx="122" cy="172" rx="16" ry="9" fill="${p.a1}" />
        `;
      },
    },
  };

  // Curated pattern lists for each theme (mix of hero icons + high-contrast geometric companions!)
  const THEME_POOLS = {
    'theme-none': [
      'bullseye',
      'checker',
      'spiral',
      'smileFace',
      'sunburst',
      'chevron',
      'polka',
      'heartBurst',
      'starFocal',
      'rings',
    ],
    'theme-sheep': [
      'lambFace',
      'sheepFull',
      'cloudRain',
      'crescentMoon',
      'clover',
      'crownStar',
      'heartBurst',
      'bullseye',
      'starFocal',
    ],
    'theme-bear': [
      'bearFace',
      'bearFull',
      'bigPaw',
      'bearBow',
      'honeyPot',
      'balloon',
      'crescentMoon',
      'heartBurst',
      'polka',
    ],
    'theme-paw': [
      'bigPaw',
      'twinPaws',
      'heartPaw',
      'bone',
      'puppyFace',
      'catFace',
      'polka',
      'checker',
      'starFocal',
    ],
    'theme-nature': [
      'smilingSun',
      'cloudRain',
      'rainbow',
      'flower',
      'butterfly',
      'leaf',
      'mushroom',
      'pineTree',
      'clover',
    ],
    'theme-space': [
      'rocket',
      'saturn',
      'crescentMoon',
      'ufo',
      'shootingStar',
      'astronaut',
      'spiral',
      'starFocal',
      'bullseye',
    ],
    'theme-zoo': [
      'panda',
      'whale',
      'elephant',
      'owl',
      'bunny',
      'lion',
      'penguin',
      'lambFace',
      'smileFace',
    ],
  };

  // =========================================================================
  // Reactive Application State
  // =========================================================================
  const state = {
    pictureMode: true, // true: picture book mode, false: baby name + patterns mode
    babyName: 'LOVE',
    pageCount: 2, // used in pictureMode (1..6)
    colorStage: 'bw', // 'bw' | 'red' | 'primary'
    layout: 4, // 1 | 4 | 9
    theme: 'theme-sheep', // default to '27 붉은양띠!
    border: 'border-rounded',
    paper: 'letter', // 'letter' | 'a4'
    alternateInvert: true, // checkerboard black & white backgrounds for maximum newborn contrast
    includeCover: false,
    tapAction: 'cycle', // 'cycle' | 'invert'
    seedOffset: 0,
    activeMobilePage: 0,
    customSlots: {}, // key "p-s" -> { patternId?, invertOverride? }
  };

  let renderedPages = []; // array of { isCover, title, svgString, cells[] }
  let viewerCards = []; // flattened array of playable cards for mobile fullscreen viewer
  let viewerIndex = 0;
  let viewerInvertLocal = false;
  let viewerAutoTimer = null;

  function initFocusBook() {
    const modeBtns = Array.from(document.querySelectorAll('#fb-mode-group .seg-btn'));
    const nameGroup = document.getElementById('fb-name-group');
    const nameInput = document.getElementById('fb-input-name');
    const pageCountGroup = document.getElementById('fb-page-count-group');
    const pageCountChips = Array.from(document.querySelectorAll('#fb-page-count-chips .seg-btn'));

    const stageBtns = Array.from(document.querySelectorAll('#fb-stage-group .seg-btn'));
    const layoutBtns = Array.from(document.querySelectorAll('#fb-layout-group .seg-btn'));
    const themeSelect = document.getElementById('fb-select-theme');
    const borderSelect = document.getElementById('fb-select-border');
    const paperSelect = document.getElementById('fb-select-paper');
    const invertToggle = document.getElementById('fb-invert-toggle');
    const coverToggle = document.getElementById('fb-cover-toggle');

    const shuffleBtn = document.getElementById('fb-btn-shuffle');
    const viewerBtn = document.getElementById('fb-btn-viewer');
    const downloadBtn = document.getElementById('fb-btn-download');
    const printBtn = document.getElementById('fb-btn-print');

    const prevPageBtn = document.getElementById('fb-prev-page');
    const nextPageBtn = document.getElementById('fb-next-page');
    const pageIndicator = document.getElementById('fb-page-indicator');

    const tapModeBtns = Array.from(document.querySelectorAll('#fb-tap-mode .seg-btn'));
    const previewMeta = document.getElementById('fb-preview-meta');
    const pagesContainer = document.getElementById('fb-pages-container');

    // Fullscreen Mobile Viewer Modal Elements
    const viewerModal = document.getElementById('fb-viewer-modal');
    const viewerStage = document.getElementById('fb-viewer-stage');
    const viewerCounter = document.getElementById('fb-viewer-counter');
    const viewerLabel = document.getElementById('fb-viewer-label');
    const viewerPrev = document.getElementById('fb-viewer-prev');
    const viewerNext = document.getElementById('fb-viewer-next');
    const viewerAutoBtn = document.getElementById('fb-viewer-auto');
    const viewerFlipBtn = document.getElementById('fb-viewer-flip');
    const viewerCloseBtn = document.getElementById('fb-viewer-close');

    if (!pagesContainer) return;

    function getCleanNameChars() {
      const raw = (state.babyName || '').trim().replace(/\s+/g, '');
      if (!raw) return ['L', 'O', 'V', 'E'];
      return Array.from(raw).slice(0, 20).map((ch) => ch.toUpperCase());
    }

    function getThemePool() {
      return THEME_POOLS[state.theme] || THEME_POOLS['theme-none'];
    }

    // Build cell model for every content page
    function buildPageModels() {
      const pool = getThemePool();
      const slotsPerPage = state.layout; // 1, 4, or 9
      const cols = Math.round(Math.sqrt(slotsPerPage));
      const pages = [];

      if (state.includeCover) {
        pages.push({ isCover: true, pageNum: 1 });
      }

      const nameChars = state.pictureMode ? [] : getCleanNameChars();
      const contentPages = state.pictureMode
        ? state.pageCount
        : Math.max(1, Math.ceil(nameChars.length / slotsPerPage));

      let globalPatternCounter = state.seedOffset;

      for (let pIdx = 0; pIdx < contentPages; pIdx++) {
        const cells = [];
        for (let sIdx = 0; sIdx < slotsPerPage; sIdx++) {
          const flatIdx = pIdx * slotsPerPage + sIdx;
          const slotKey = `${pIdx}-${sIdx}`;
          const custom = state.customSlots[slotKey] || {};

          const r = Math.floor(sIdx / cols);
          const c = sIdx % cols;
          // Checkerboard inversion pattern across grid and across pages
          const defaultInvert = state.alternateInvert
            ? slotsPerPage === 1
              ? pIdx % 2 === 1
              : (r + c + pIdx) % 2 === 1
            : false;

          const inverted =
            typeof custom.invertOverride === 'boolean' ? custom.invertOverride : defaultInvert;

          if (!state.pictureMode && flatIdx < nameChars.length) {
            cells.push({
              type: 'char',
              char: nameChars[flatIdx],
              slotKey,
              inverted,
              label: `글자 "${nameChars[flatIdx]}"`,
            });
          } else {
            const defaultPattern = pool[globalPatternCounter % pool.length];
            globalPatternCounter++;
            const patternId =
              custom.patternId && PATTERNS[custom.patternId] ? custom.patternId : defaultPattern;
            cells.push({
              type: 'pattern',
              patternId,
              slotKey,
              inverted,
              label: PATTERNS[patternId].name,
            });
          }
        }
        pages.push({
          isCover: false,
          contentIdx: pIdx,
          cells,
        });
      }

      return pages;
    }

    function escapeXml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderCornerOrnaments(w, h, p) {
      return `
        <circle cx="24" cy="24" r="6" fill="${p.a1}" />
        <circle cx="${w - 24}" cy="24" r="6" fill="${p.a1}" />
        <circle cx="24" cy="${h - 24}" r="6" fill="${p.a1}" />
        <circle cx="${w - 24}" cy="${h - 24}" r="6" fill="${p.a1}" />
      `;
    }

    // Build SVG markup for a single card (used both inside pages AND in fullscreen mobile viewer!)
    function renderCardInnerSvg(cell, boxW, boxH) {
      const p = getPalette(state.colorStage, cell.inverted);
      const bStyle = BORDER_STYLES[state.border] || BORDER_STYLES['border-rounded'];

      const pad = Math.min(boxW, boxH) * 0.08;
      const drawSize = Math.min(boxW, boxH) - pad * 2;
      const offsetX = (boxW - drawSize) / 2;
      const offsetY = (boxH - drawSize) / 2;
      const scale = drawSize / 200;

      const strokeAttr = bStyle.dash ? `stroke-dasharray="${bStyle.dash}"` : '';
      const capAttr = bStyle.roundCap ? `stroke-linecap="round"` : '';
      const borderColor = cell.inverted ? '#111111' : '#111111';
      const innerLineColor = cell.inverted ? '#FFFFFF' : '#111111';

      let borderSvg = `
        <rect x="0" y="0" width="${boxW}" height="${boxH}" rx="${bStyle.rx}" fill="${p.bg}"
              stroke="${borderColor}" stroke-width="${bStyle.width}" ${strokeAttr} ${capAttr} />
      `;

      if (bStyle.double) {
        const inset = 10;
        borderSvg += `
          <rect x="${inset}" y="${inset}" width="${boxW - inset * 2}" height="${boxH - inset * 2}"
                rx="${Math.max(4, bStyle.rx - 4)}" fill="none" stroke="${innerLineColor}" stroke-width="2.5" />
        `;
      } else if (cell.inverted) {
        // Subtle crisp white hairline inside dark cards so it looks ultra-sharp in print & preview
        const inset = 10;
        borderSvg += `
          <rect x="${inset}" y="${inset}" width="${boxW - inset * 2}" height="${boxH - inset * 2}"
                rx="${Math.max(4, bStyle.rx - 5)}" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.28" />
        `;
      }

      let contentSvg = '';
      if (cell.type === 'char') {
        const fontSize = Math.round(drawSize * 0.72);
        const isKorean = /[가-힣]/.test(cell.char);
        const adjustedSize = isKorean ? Math.round(fontSize * 0.84) : fontSize;
        contentSvg = `
          ${renderCornerOrnaments(boxW, boxH, p)}
          <text x="${(boxW / 2).toFixed(1)}" y="${(boxH / 2 + adjustedSize * 0.04).toFixed(1)}"
                text-anchor="middle" dominant-baseline="central"
                fill="${p.fg}" font-size="${adjustedSize}" font-weight="900"
                font-family="'Arial Black', 'Malgun Gothic', 'Apple SD Gothic Neo', 'Helvetica Neue', Arial, sans-serif">
            ${escapeXml(cell.char)}
          </text>
        `;
      } else {
        const pat = PATTERNS[cell.patternId] || PATTERNS.bullseye;
        contentSvg = `
          <g transform="translate(${offsetX.toFixed(1)} ${offsetY.toFixed(1)}) scale(${scale.toFixed(4)})">
            ${pat.render(p)}
          </g>
        `;
      }

      return `${borderSvg}${contentSvg}`;
    }

    // Build complete printable SVG for Cover Page
    function renderCoverPageSvg(spec) {
      const { w, h } = spec;
      const p = getPalette(state.colorStage, false);
      const pool = getThemePool();
      const heroId = pool[0] || 'lambFace';
      const heroArt = PATTERNS[heroId] ? PATTERNS[heroId].render(p) : '';
      const nameClean = (state.babyName || '').trim();
      const displayTitle =
        !state.pictureMode && nameClean
          ? `${nameClean.toUpperCase()}'S FOCUS BOOK`
          : 'MY FIRST FOCUS BOOK';
      const displaySub =
        !state.pictureMode && nameClean
          ? `${nameClean}의 첫 번째 흑백 초점책`
          : '우리 아기 첫 번째 신생아 초점책';

      const artSize = Math.min(w, h) * 0.44;
      const artX = (w - artSize) / 2;
      const artY = h * 0.31;
      const artScale = artSize / 200;

      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="fb-page-svg" role="img" aria-label="초점책 표지 미리보기">
          <rect x="0" y="0" width="${w}" height="${h}" fill="#FFFFFF" />
          <rect x="36" y="36" width="${w - 72}" height="${h - 72}" rx="34" fill="#FFFFFF" stroke="#111111" stroke-width="8" />
          <rect x="54" y="54" width="${w - 108}" height="${h - 108}" rx="24" fill="none" stroke="#111111" stroke-width="3" stroke-dasharray="10 8" />

          <!-- Top decorative dots -->
          <circle cx="${w / 2 - 48}" cy="118" r="9" fill="#111111" />
          <circle cx="${w / 2}" cy="118" r="11" fill="${p.a1}" />
          <circle cx="${w / 2 + 48}" cy="118" r="9" fill="#111111" />

          <!-- Title -->
          <text x="${w / 2}" y="198" text-anchor="middle" fill="#111111" font-size="44" font-weight="900"
                letter-spacing="2" font-family="'Arial Black', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif">
            ${escapeXml(displayTitle)}
          </text>
          <text x="${w / 2}" y="252" text-anchor="middle" fill="#444444" font-size="25" font-weight="700"
                font-family="'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif">
            ${escapeXml(displaySub)}
          </text>

          <!-- Center Hero Illustration Circle -->
          <circle cx="${w / 2}" cy="${(artY + artSize / 2).toFixed(1)}" r="${(artSize * 0.56).toFixed(1)}"
                  fill="#FFFFFF" stroke="#111111" stroke-width="8" />
          <g transform="translate(${artX.toFixed(1)} ${artY.toFixed(1)}) scale(${artScale.toFixed(4)})">
            ${heroArt}
          </g>

          <!-- Footer Info Pill -->
          <rect x="${w / 2 - 220}" y="${h - 210}" width="440" height="60" rx="30" fill="#111111" />
          <text x="${w / 2}" y="${h - 172}" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="700"
                font-family="'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif">
            ${escapeXml(THEME_LABELS[state.theme] || '신생아')} · ${escapeXml(STAGE_META[state.colorStage].label)}
          </text>

          <text x="${w / 2}" y="${h - 102}" text-anchor="middle" fill="#555555" font-size="18" font-weight="600"
                font-family="'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif">
            '27 붉은양띠맘 NY/NJ · 신생아 시각 자극 (20~30cm 거리)
          </text>
        </svg>
      `;
    }

    // Build complete printable SVG for a Grid Content Page
    function renderContentPageSvg(pageModel, spec, pageIndexLabel) {
      const { w, h } = spec;
      const slotsPerPage = state.layout;
      const cols = Math.round(Math.sqrt(slotsPerPage));
      const rows = cols;

      const marginX = 48;
      const marginTop = 50;
      const marginBottom = 64;
      const gap = slotsPerPage === 1 ? 0 : slotsPerPage === 4 ? 26 : 18;

      const availW = w - marginX * 2 - gap * (cols - 1);
      const availH = h - marginTop - marginBottom - gap * (rows - 1);
      const cellW = availW / cols;
      const cellH = availH / rows;

      const cellsSvg = pageModel.cells
        .map((cell, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const x = marginX + c * (cellW + gap);
          const y = marginTop + r * (cellH + gap);
          return `
            <g class="fb-svg-cell" data-slot-key="${cell.slotKey}" data-cell-type="${cell.type}"
               transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="cursor:pointer;">
              ${renderCardInnerSvg(cell, cellW, cellH)}
            </g>
          `;
        })
        .join('');

      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="fb-page-svg" role="img" aria-label="초점책 ${pageIndexLabel}페이지">
          <rect x="0" y="0" width="${w}" height="${h}" fill="#FFFFFF" />
          ${cellsSvg}
          <text x="${w / 2}" y="${h - 24}" text-anchor="middle" fill="#888888" font-size="15" font-weight="600"
                font-family="'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif">
            '27 붉은양띠맘 NY/NJ · ${escapeXml(THEME_LABELS[state.theme])} · ${pageIndexLabel}
          </text>
        </svg>
      `;
    }

    // Render all preview pages and rebuild fullscreen viewer deck
    function renderAll() {
      const spec = PAPER_SPECS[state.paper] || PAPER_SPECS.letter;
      const models = buildPageModels();
      const totalPages = models.length;

      // Sync UI visibility & labels
      if (nameGroup) nameGroup.classList.toggle('hidden', state.pictureMode);
      if (pageCountGroup) pageCountGroup.classList.toggle('hidden', !state.pictureMode);

      if (state.activeMobilePage >= totalPages) {
        state.activeMobilePage = Math.max(0, totalPages - 1);
      }
      if (pageIndicator) {
        const curModel = models[state.activeMobilePage];
        pageIndicator.textContent =
          curModel && curModel.isCover
            ? `표지 · 1/${totalPages}`
            : `${state.activeMobilePage + 1} / ${totalPages}`;
      }
      if (prevPageBtn) prevPageBtn.disabled = totalPages <= 1;
      if (nextPageBtn) nextPageBtn.disabled = totalPages <= 1;

      if (previewMeta) {
        previewMeta.textContent = `${spec.label} · 총 ${totalPages}페이지 (${state.layout === 1 ? '1×1 대형' : state.layout === 4 ? '2×2 격자' : '3×3 미니'})`;
      }

      renderedPages = [];
      viewerCards = [];

      const htmlParts = models.map((m, idx) => {
        const pageNum = idx + 1;
        const pageLabel = m.isCover ? '표지' : `${pageNum} / ${totalPages}`;
        const svgStr = m.isCover
          ? renderCoverPageSvg(spec)
          : renderContentPageSvg(m, spec, pageLabel);

        renderedPages.push({
          isCover: m.isCover,
          pageNum,
          svgString: svgStr,
        });

        if (!m.isCover) {
          m.cells.forEach((cell) => {
            viewerCards.push({
              cell,
              label: cell.label,
            });
          });
        }

        const isActiveMobile = idx === state.activeMobilePage;
        return `
          <div class="fb-page-sheet${isActiveMobile ? ' is-active-mobile' : ''}" data-paper="${state.paper}">
            <div class="fb-page-badge">
              <span>${m.isCover ? '표지 페이지' : `페이지 ${pageNum}`}</span>
              <span>${spec.label}</span>
            </div>
            <div class="fb-page-frame fb-paper-${state.paper}">
              ${svgStr}
            </div>
          </div>
        `;
      });

      pagesContainer.innerHTML = htmlParts.join('');

      // Attach tap/click interaction to each SVG cell in live preview
      pagesContainer.querySelectorAll('.fb-svg-cell').forEach((gEl) => {
        gEl.addEventListener('click', () => {
          const key = gEl.dataset.slotKey;
          const cellType = gEl.dataset.cellType;
          handleCellTap(key, cellType);
        });
      });
    }

    function handleCellTap(slotKey, cellType) {
      const pool = getThemePool();
      const models = buildPageModels();
      let currentCell = null;
      for (const m of models) {
        if (m.isCover) continue;
        const found = m.cells.find((c) => c.slotKey === slotKey);
        if (found) {
          currentCell = found;
          break;
        }
      }
      if (!currentCell) return;

      if (!state.customSlots[slotKey]) state.customSlots[slotKey] = {};

      if (state.tapAction === 'invert' || cellType === 'char') {
        state.customSlots[slotKey].invertOverride = !currentCell.inverted;
      } else {
        const curIdx = pool.indexOf(currentCell.patternId);
        const nextIdx = (curIdx + 1) % pool.length;
        state.customSlots[slotKey].patternId = pool[nextIdx];
      }
      renderAll();
    }

    // =========================================================================
    // High-DPI Vector SVG -> Canvas -> jsPDF Export
    // =========================================================================
    function svgToHighResDataUrl(svgString, targetW, targetH) {
      return new Promise((resolve, reject) => {
        const encoded = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString.trim());
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          try {
            resolve(canvas.toDataURL('image/png'));
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = (err) => reject(err);
        img.src = encoded;
      });
    }

    async function exportPDF() {
      const { showToast } = window.ParentingHub;
      const spec = PAPER_SPECS[state.paper] || PAPER_SPECS.letter;

      if (!window.jspdf || !window.jspdf.jsPDF) {
        showToast('PDF 라이브러리를 불러올 수 없어 인쇄 화면을 엽니다.');
        window.print();
        return;
      }

      const downloadLabelEl = downloadBtn ? downloadBtn.querySelector('span') : null;
      const prevLabel = downloadLabelEl ? downloadLabelEl.textContent : 'PDF 저장';
      if (downloadBtn) downloadBtn.disabled = true;
      if (downloadLabelEl) downloadLabelEl.textContent = '생성 중...';

      try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: spec.pdfFormat,
          compress: true,
        });

        // 2x high-DPI rasterization (~200+ DPI razor-sharp print quality)
        const scaleFactor = 2;
        for (let i = 0; i < renderedPages.length; i++) {
          if (i > 0) pdf.addPage(spec.pdfFormat, 'portrait');
          const imgData = await svgToHighResDataUrl(
            renderedPages[i].svgString,
            spec.w * scaleFactor,
            spec.h * scaleFactor
          );
          pdf.addImage(imgData, 'PNG', 0, 0, spec.pdfW, spec.pdfH, undefined, 'FAST');
        }

        const safeName = state.pictureMode
          ? state.theme.replace('theme-', '')
          : (state.babyName || 'baby').trim().replace(/[^a-zA-Z0-9가-힣_-]/g, '') || 'baby';
        pdf.save(`focus-book-${safeName}-${state.paper}.pdf`);
        showToast(`초점책 PDF (${renderedPages.length}장)가 저장되었습니다!`);
      } catch (err) {
        console.error('PDF export error:', err);
        showToast('PDF 생성 중 오류가 발생했어요. 바로 인쇄를 이용해 주세요.');
      } finally {
        if (downloadBtn) downloadBtn.disabled = false;
        if (downloadLabelEl) downloadLabelEl.textContent = prevLabel;
      }
    }

    // =========================================================================
    // Fullscreen Mobile Focus Book Viewer (Hold up to Baby!)
    // =========================================================================
    function renderViewerCard() {
      if (!viewerCards.length || !viewerStage) return;
      viewerIndex = ((viewerIndex % viewerCards.length) + viewerCards.length) % viewerCards.length;
      const item = viewerCards[viewerIndex];
      const displayCell = {
        ...item.cell,
        inverted: viewerInvertLocal ? !item.cell.inverted : item.cell.inverted,
      };
      const isDark = displayCell.inverted;
      viewerModal.classList.toggle('is-dark-card', isDark);

      const cardSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420" class="fb-viewer-svg" role="img" aria-label="${escapeXml(item.label)}">
          ${renderCardInnerSvg(displayCell, 420, 420)}
        </svg>
      `;
      viewerStage.innerHTML = cardSvg;
      if (viewerCounter) viewerCounter.textContent = `${viewerIndex + 1} / ${viewerCards.length}`;
      if (viewerLabel) viewerLabel.textContent = item.label;
    }

    function stopAutoPlay() {
      if (viewerAutoTimer) {
        clearInterval(viewerAutoTimer);
        viewerAutoTimer = null;
      }
      if (viewerAutoBtn) {
        viewerAutoBtn.classList.remove('active');
        viewerAutoBtn.textContent = '자동 넘김';
      }
    }

    function openViewer() {
      if (!viewerCards.length || !viewerModal) return;
      viewerIndex = 0;
      viewerInvertLocal = false;
      stopAutoPlay();
      renderViewerCard();
      viewerModal.classList.remove('hidden');
      viewerModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeViewer() {
      if (!viewerModal) return;
      stopAutoPlay();
      viewerModal.classList.add('hidden');
      viewerModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    // =========================================================================
    // Event Bindings
    // =========================================================================
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pictureMode = btn.dataset.mode === 'picture';
        modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        state.customSlots = {};
        renderAll();
      });
    });

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        state.babyName = nameInput.value;
        state.customSlots = {};
        renderAll();
      });
    }

    pageCountChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        state.pageCount = Number(chip.dataset.pages) || 2;
        pageCountChips.forEach((c) => c.classList.toggle('active', c === chip));
        renderAll();
      });
    });

    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.colorStage = btn.dataset.stage;
        stageBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderAll();
      });
    });

    layoutBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.layout = Number(btn.dataset.layout) || 4;
        layoutBtns.forEach((b) => b.classList.toggle('active', b === btn));
        state.customSlots = {};
        renderAll();
      });
    });

    if (themeSelect) {
      themeSelect.addEventListener('change', () => {
        state.theme = themeSelect.value;
        state.customSlots = {};
        state.seedOffset = 0;
        renderAll();
      });
    }

    if (borderSelect) {
      borderSelect.addEventListener('change', () => {
        state.border = borderSelect.value;
        renderAll();
      });
    }

    if (paperSelect) {
      paperSelect.addEventListener('change', () => {
        state.paper = paperSelect.value;
        renderAll();
      });
    }

    if (invertToggle) {
      invertToggle.addEventListener('change', () => {
        state.alternateInvert = invertToggle.checked;
        state.customSlots = {};
        renderAll();
      });
    }

    if (coverToggle) {
      coverToggle.addEventListener('change', () => {
        state.includeCover = coverToggle.checked;
        if (state.includeCover) state.activeMobilePage = 0;
        renderAll();
      });
    }

    if (prevPageBtn) {
      prevPageBtn.addEventListener('click', () => {
        if (renderedPages.length <= 1) return;
        state.activeMobilePage = (state.activeMobilePage - 1 + renderedPages.length) % renderedPages.length;
        renderAll();
      });
    }

    if (nextPageBtn) {
      nextPageBtn.addEventListener('click', () => {
        if (renderedPages.length <= 1) return;
        state.activeMobilePage = (state.activeMobilePage + 1) % renderedPages.length;
        renderAll();
      });
    }

    // Swipe left/right on compact mobile preview stage to flip pages
    let previewSwipeX = null;
    pagesContainer.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches && e.touches[0]) previewSwipeX = e.touches[0].clientX;
      },
      { passive: true }
    );
    pagesContainer.addEventListener(
      'touchend',
      (e) => {
        if (previewSwipeX === null || !e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - previewSwipeX;
        previewSwipeX = null;
        if (Math.abs(dx) > 45 && renderedPages.length > 1) {
          state.activeMobilePage =
            (state.activeMobilePage + (dx < 0 ? 1 : -1) + renderedPages.length) % renderedPages.length;
          renderAll();
        }
      },
      { passive: true }
    );

    tapModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tapAction = btn.dataset.tap;
        tapModeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        const pool = getThemePool();
        const step = Math.max(1, Math.floor(Math.random() * (pool.length - 1)) + 1);
        state.seedOffset = (state.seedOffset + step) % pool.length;
        state.customSlots = {};
        renderAll();
        window.ParentingHub.showToast('새로운 패턴 조합으로 섞었어요!');
      });
    }

    if (viewerBtn) viewerBtn.addEventListener('click', openViewer);
    if (downloadBtn) downloadBtn.addEventListener('click', exportPDF);

    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }

    // Viewer Controls + Swipe Gestures
    if (viewerPrev) {
      viewerPrev.addEventListener('click', () => {
        viewerIndex--;
        renderViewerCard();
      });
    }
    if (viewerNext) {
      viewerNext.addEventListener('click', () => {
        viewerIndex++;
        renderViewerCard();
      });
    }
    if (viewerFlipBtn) {
      viewerFlipBtn.addEventListener('click', () => {
        viewerInvertLocal = !viewerInvertLocal;
        renderViewerCard();
      });
    }
    if (viewerAutoBtn) {
      viewerAutoBtn.addEventListener('click', () => {
        if (viewerAutoTimer) {
          stopAutoPlay();
        } else {
          viewerAutoBtn.classList.add('active');
          viewerAutoBtn.textContent = '자동 중지';
          viewerAutoTimer = setInterval(() => {
            viewerIndex++;
            renderViewerCard();
          }, 5000);
        }
      });
    }
    if (viewerCloseBtn) viewerCloseBtn.addEventListener('click', closeViewer);

    let touchStartX = null;
    if (viewerStage) {
      viewerStage.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
        },
        { passive: true }
      );
      viewerStage.addEventListener(
        'touchend',
        (e) => {
          if (touchStartX === null || !e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          touchStartX = null;
          if (Math.abs(dx) > 40) {
            viewerIndex += dx < 0 ? 1 : -1;
            renderViewerCard();
          }
        },
        { passive: true }
      );
    }

    document.addEventListener('keydown', (e) => {
      if (!viewerModal || viewerModal.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeViewer();
      else if (e.key === 'ArrowRight') {
        viewerIndex++;
        renderViewerCard();
      } else if (e.key === 'ArrowLeft') {
        viewerIndex--;
        renderViewerCard();
      }
    });

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', initFocusBook);
})();
