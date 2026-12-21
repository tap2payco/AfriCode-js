// ===== PROCEDURAL PATTERN GENERATOR =====
class PatternRenderer {
  // Kente Cloth � authentic strip-woven tile with geometric blocks and warp/weft crossings
  static generateKente(w = 240, h = 240) {
    const S = 24; // strip width
    const gold = '#FFD700',
      green = '#1A6B2A',
      red = '#CC1A1A',
      black = '#111111',
      blue = '#003D82';
    const cols = [gold, green, red, blue, gold, red, green, black, gold, green];
    let rects = '',
      accents = '';
    // Vertical strips (warp)
    for (let i = 0; i < Math.ceil(w / S); i++) {
      const c = cols[i % cols.length];
      rects += `<rect x="${i * S}" y="0" width="${S}" height="${h}" fill="${c}"/>`;
    }
    // Horizontal weft bands overlay � creates the woven look
    const weftColors = [black, gold, black, red, black, green, black, gold, black, red, black];
    const bandH = h / 10;
    for (let r = 0; r < 10; r++) {
      const wc = weftColors[r % weftColors.length];
      const y = r * bandH;
      // alternating cells simulate interlacing
      for (let i = 0; i < Math.ceil(w / S); i++) {
        if ((i + r) % 2 === 0) {
          accents += `<rect x="${i * S}" y="${y}" width="${S}" height="${bandH}" fill="${wc}" opacity="0.55"/>`;
        }
      }
      // thin border line between bands
      accents += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${black}" stroke-width="0.8" opacity="0.6"/>`;
    }
    // Adinkra symbol cells every 3 strips x 2 bands
    for (let r = 0; r < 5; r++) {
      for (let c2 = 0; c2 < 4; c2++) {
        const cx = c2 * (w / 4) + w / 8,
          cy = r * (h / 5) + h / 10;
        accents += `<circle cx="${cx}" cy="${cy}" r="6" fill="none" stroke="${gold}" stroke-width="1.5"/>`;
        accents += `<line x1="${cx - 6}" y1="${cy}" x2="${cx + 6}" y2="${cy}" stroke="${gold}" stroke-width="1"/>`;
        accents += `<line x1="${cx}" y1="${cy - 6}" x2="${cx}" y2="${cy + 6}" stroke="${gold}" stroke-width="1"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="${black}"/>
      ${rects}${accents}
      <rect width="${w}" height="${h}" fill="none" stroke="${black}" stroke-width="3"/>
    </svg>`;
  }

  // Ndebele � bold nested rectangles with jagged exterior extensions, black outlines
  static generateNdebele(w = 240, h = 240) {
    const pal = ['#E8001C', '#009A44', '#FFD700', '#0032A0', '#FFFFFF', '#FF6B00', '#8B008B'];
    let out = '';
    // Nested rectangles from outside in
    const layers = [
      { off: 4, fill: pal[0] },
      { off: 16, fill: pal[4] },
      { off: 24, fill: pal[1] },
      { off: 36, fill: pal[4] },
      { off: 44, fill: pal[2] },
      { off: 56, fill: pal[4] },
      { off: 64, fill: pal[3] },
      { off: 76, fill: pal[4] },
      { off: 84, fill: pal[5] },
    ];
    layers.forEach((l) => {
      const x = l.off,
        y = l.off,
        bw = w - l.off * 2,
        bh = h - l.off * 2;
      out += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${l.fill}" stroke="#111" stroke-width="2"/>`;
    });
    // Triangular extensions on all 4 sides (signature Ndebele feature)
    const ext = 12,
      step = 24;
    for (let x = 20; x < w - 20; x += step) {
      // top extensions
      out += `<polygon points="${x},4 ${x + ext / 2},${4 - ext} ${x + ext},4" fill="${pal[2]}" stroke="#111" stroke-width="1"/>`;
      // bottom
      out += `<polygon points="${x},${h - 4} ${x + ext / 2},${h - 4 + ext} ${x + ext},${h - 4}" fill="${pal[2]}" stroke="#111" stroke-width="1"/>`;
    }
    for (let y = 20; y < h - 20; y += step) {
      // left
      out += `<polygon points="4,${y} ${4 - ext},${y + ext / 2} 4,${y + ext}" fill="${pal[0]}" stroke="#111" stroke-width="1"/>`;
      // right
      out += `<polygon points="${w - 4},${y} ${w - 4 + ext},${y + ext / 2} ${w - 4},${y + ext}" fill="${pal[0]}" stroke="#111" stroke-width="1"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#FFFFFF"/>
      ${out}
    </svg>`;
  }

  // Kuba Cloth � dense interlocking maze geometry (DRC Kingdom textile)
  static generateKuba(w = 240, h = 240) {
    const bg = '#C8A46E',
      dark = '#3E2000',
      mid = '#8B5E2A',
      light = '#F0D090';
    const cell = 20;
    let tiles = '';
    for (let row = 0; row < h / cell; row++) {
      for (let col = 0; col < w / cell; col++) {
        const x = col * cell,
          y = row * cell,
          t = (row + col) % 4;
        if (t === 0) {
          // Filled square with inner diamond
          tiles += `<rect x="${x + 1}" y="${y + 1}" width="${cell - 2}" height="${cell - 2}" fill="${dark}"/>`;
          tiles += `<polygon points="${x + cell / 2},${y + 2} ${x + cell - 2},${y + cell / 2} ${x + cell / 2},${y + cell - 2} ${x + 2},${y + cell / 2}" fill="${mid}"/>`;
        } else if (t === 1) {
          // Stepped L-shape
          tiles += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${light}"/>`;
          tiles += `<rect x="${x}" y="${y}" width="${cell / 2}" height="${cell / 2}" fill="${dark}"/>`;
          tiles += `<rect x="${x + cell / 2}" y="${y + cell / 2}" width="${cell / 2}" height="${cell / 2}" fill="${dark}"/>`;
        } else if (t === 2) {
          // Diagonal stripe pairs
          tiles += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${bg}"/>`;
          tiles += `<line x1="${x}" y1="${y + cell}" x2="${x + cell}" y2="${y}" stroke="${dark}" stroke-width="3"/>`;
          tiles += `<line x1="${x - 2}" y1="${y + cell}" x2="${x + cell}" y2="${y - 2}" stroke="${mid}" stroke-width="1"/>`;
        } else {
          // Cross grid
          tiles += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${mid}"/>`;
          tiles += `<rect x="${x + cell / 2 - 1}" y="${y}" width="3" height="${cell}" fill="${dark}"/>`;
          tiles += `<rect x="${x}" y="${y + cell / 2 - 1}" width="${cell}" height="3" fill="${dark}"/>`;
        }
      }
    }
    // Central medallion
    const cx = w / 2,
      cy = h / 2,
      r = 36;
    let med = '';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        a2 = ((i + 0.5) * Math.PI) / 4;
      const x1 = cx + Math.cos(a) * r,
        y1 = cy + Math.sin(a) * r;
      const x2 = cx + Math.cos(a2) * (r * 0.6),
        y2 = cy + Math.sin(a2) * (r * 0.6);
      const x3 = cx + Math.cos(a + Math.PI / 4) * r,
        y3 = cy + Math.sin(a + Math.PI / 4) * r;
      med += `<polygon points="${cx},${cy} ${x1},${y1} ${x2},${y2} ${x3},${y3}" fill="${i % 2 ? dark : light}" stroke="${mid}" stroke-width="0.5"/>`;
    }
    med += `<circle cx="${cx}" cy="${cy}" r="12" fill="${dark}"/><circle cx="${cx}" cy="${cy}" r="6" fill="${light}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="${bg}"/>${tiles}${med}
    </svg>`;
  }

  // Masai Beadwork � dense bead grid with diamond chevron bands
  static generateMasai(w = 240, h = 240) {
    const pal = ['#CC0000', '#FFFFFF', '#1A1A1A', '#007A3D', '#FFD700', '#003DA6', '#FF6600'];
    // Chevron band pattern � each row is a band of colors in chevron arrangement
    const bead = 8,
      rows = Math.ceil(h / bead),
      cols = Math.ceil(w / bead);
    // Define band palette sequence (authentic Masai color order)
    const bandSeq = [
      0, 2, 1, 3, 2, 4, 2, 1, 5, 2, 1, 6, 2, 0, 2, 1, 3, 2, 4, 2, 1, 0, 2, 5, 2, 4, 2, 3,
    ];
    let beads = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // chevron shift: mirror at center column
        const shift = Math.abs(c - cols / 2);
        const colorIdx = bandSeq[(r + Math.floor(shift / 2)) % bandSeq.length];
        beads += `<rect x="${c * bead}" y="${r * bead}" width="${bead - 0.5}" height="${bead - 0.5}" fill="${pal[colorIdx]}" rx="1"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#CC0000"/>
      ${beads}
    </svg>`;
  }

  // Zulu Beadwork � isivivane triangle panels with symbolic bead rows
  static generateZulu(w = 240, h = 240) {
    const pal = ['#FFFFFF', '#000000', '#CC0000', '#007A3D', '#FFD700', '#003DA6', '#FF8C00'];
    const bead = 6;
    const rows = Math.ceil(h / bead),
      cols = Math.ceil(w / bead);
    // Triangle-based color assignment � Zulu love letter geometry
    let beads = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dist = Math.abs(c - cols / 2) / cols;
        const band = Math.floor(r / 3) % 7;
        const tri = dist > 1 - r / rows ? 1 : 0;
        const ci = tri ? (band + 2) % 7 : band;
        beads += `<rect x="${c * bead}" y="${r * bead}" width="${bead - 0.5}" height="${bead - 0.5}" fill="${pal[ci]}" rx="1"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#000000"/>
      ${beads}
    </svg>`;
  }

  // Hadzabe � cave rock art with constellations, animals, hunters on textured earth
  static generateHadzabe(w = 240, h = 240) {
    const earth = '#5C3317',
      ochre = '#C87941',
      cream = '#E8C88A',
      smoke = '#2A1A0A';
    // Rock texture via irregular polygons
    let rock = '';
    const pts = [
      [0, 0],
      [w, 0],
      [w, h * 0.3],
      [w * 0.7, h * 0.25],
      [w * 0.5, h * 0.35],
      [w * 0.3, h * 0.28],
      [0, h * 0.32],
    ];
    rock += `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${smoke}" opacity="0.4"/>`;
    // Constellation lines
    const stars = [
      [w * 0.1, h * 0.08],
      [w * 0.22, h * 0.05],
      [w * 0.38, h * 0.12],
      [w * 0.55, h * 0.06],
      [w * 0.7, h * 0.09],
      [w * 0.85, h * 0.04],
      [w * 0.9, h * 0.15],
      [w * 0.75, h * 0.18],
      [w * 0.6, h * 0.22],
    ];
    for (let i = 0; i < stars.length - 1; i++) {
      rock += `<line x1="${stars[i][0]}" y1="${stars[i][1]}" x2="${stars[i + 1][0]}" y2="${stars[i + 1][1]}" stroke="${cream}" stroke-width="0.8" opacity="0.7"/>`;
    }
    stars.forEach((s) => {
      rock += `<circle cx="${s[0]}" cy="${s[1]}" r="2.5" fill="${cream}"/>`;
    });
    // Hunters (3 stick figures)
    [
      [w * 0.18, h * 0.55],
      [w * 0.5, h * 0.48],
      [w * 0.78, h * 0.6],
    ].forEach(([hx, hy], i) => {
      const sc = 0.85 + i * 0.1;
      rock += `<circle cx="${hx}" cy="${hy - 18 * sc}" r="${6 * sc}" fill="${ochre}" stroke="${smoke}" stroke-width="1"/>`;
      rock += `<line x1="${hx}" y1="${hy - 12 * sc}" x2="${hx}" y2="${hy + 10 * sc}" stroke="${ochre}" stroke-width="2.5"/>`;
      rock += `<line x1="${hx - 10 * sc}" y1="${hy - 4 * sc}" x2="${hx + 10 * sc}" y2="${hy - 4 * sc}" stroke="${ochre}" stroke-width="2"/>`;
      rock += `<line x1="${hx}" y1="${hy + 10 * sc}" x2="${hx - 8 * sc}" y2="${hy + 22 * sc}" stroke="${ochre}" stroke-width="2"/>`;
      rock += `<line x1="${hx}" y1="${hy + 10 * sc}" x2="${hx + 8 * sc}" y2="${hy + 22 * sc}" stroke="${ochre}" stroke-width="2"/>`;
      // bow
      rock += `<path d="M${hx + 10 * sc},${hy - 8 * sc} Q${hx + 20 * sc},${hy} ${hx + 10 * sc},${hy + 8 * sc}" fill="none" stroke="${cream}" stroke-width="1.5"/>`;
    });
    // Animals (2 eland silhouettes)
    [
      [w * 0.35, h * 0.75],
      [w * 0.65, h * 0.72],
    ].forEach(([ax, ay]) => {
      rock += `<ellipse cx="${ax}" cy="${ay}" rx="20" ry="10" fill="${ochre}" opacity="0.85"/>`;
      rock += `<circle cx="${ax + 18}" cy="${ay - 8}" r="7" fill="${ochre}" opacity="0.85"/>`;
      rock += `<line x1="${ax - 14}" y1="${ay + 8}" x2="${ax - 16}" y2="${ay + 22}" stroke="${ochre}" stroke-width="2.5"/>`;
      rock += `<line x1="${ax - 6}" y1="${ay + 9}" x2="${ax - 7}" y2="${ay + 22}" stroke="${ochre}" stroke-width="2.5"/>`;
      rock += `<line x1="${ax + 6}" y1="${ay + 9}" x2="${ax + 7}" y2="${ay + 22}" stroke="${ochre}" stroke-width="2.5"/>`;
      rock += `<line x1="${ax + 14}" y1="${ay + 8}" x2="${ax + 16}" y2="${ay + 22}" stroke="${ochre}" stroke-width="2.5"/>`;
      rock += `<line x1="${ax + 18}" y1="${ay - 14}" x2="${ax + 20}" y2="${ay - 22}" stroke="${ochre}" stroke-width="1.5"/>`;
    });
    // Ground dots / handprints
    for (let i = 0; i < 12; i++) {
      rock += `<circle cx="${30 + i * 18}" cy="${h - 20 + Math.sin(i) * 6}" r="3" fill="${cream}" opacity="0.5"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="${earth}"/>
      ${rock}
    </svg>`;
  }

  static renderToElement(elementId, patternType, width = 240, height = 240) {
    const element = document.getElementById(elementId);
    if (!element) {
      return false;
    }
    const patternSvg = this[`generate${patternType}`]?.(width, height);
    if (!patternSvg) {
      return false;
    }
    element.innerHTML = patternSvg;
    return true;
  }
}

window.PatternRenderer = PatternRenderer;

// ===== LANGUAGE SWITCHING =====
function setLanguage(lang) {
  document.querySelectorAll('[data-en]').forEach((el) => {
    const text = el.getAttribute(`data-${lang}`) || el.getAttribute('data-en');
    if (text) {
      el.textContent = text;
    }
  });

  document.querySelectorAll('.language-select').forEach((select) => {
    select.value = lang;
  });

  localStorage.setItem('preferredLanguage', lang);
}

function initializeLanguageSelects() {
  const preferredLang = localStorage.getItem('preferredLanguage') || 'en';

  document.querySelectorAll('.language-select').forEach((select) => {
    select.value = preferredLang;
    select.addEventListener('change', () => setLanguage(select.value));
  });

  setLanguage(preferredLang);
}

function initializePatterns() {
  if (typeof PatternRenderer === 'undefined') {
    return;
  }

  const patterns = [
    { id: 'pattern-hero', type: 'Kente', width: 300, height: 300 },
    { id: 'pattern-masai', type: 'Masai', width: 240, height: 240 },
    { id: 'pattern-hadzabe', type: 'Hadzabe', width: 240, height: 240 },
    { id: 'pattern-zulu', type: 'Zulu', width: 240, height: 240 },
    { id: 'pattern-kuba', type: 'Kuba', width: 240, height: 240 },
    { id: 'pattern-ndebele', type: 'Ndebele', width: 240, height: 240 },
    { id: 'pattern-kente', type: 'Kente', width: 240, height: 240 },
  ];

  patterns.forEach((pattern) => {
    const element = document.getElementById(pattern.id);
    if (element) {
      element.innerHTML = PatternRenderer[`generate${pattern.type}`](pattern.width, pattern.height);
    }
  });
}

function copyCommand(command) {
  navigator.clipboard?.writeText(command);
}

function copyCode(button) {
  const code = button?.parentElement?.querySelector('pre')?.textContent;
  if (code) {
    navigator.clipboard?.writeText(code.trim());
  }
}

// Invoked from inline onclick= handlers in index.html / docs.html
window.copyCommand = copyCommand;
window.copyCode = copyCode;

function initializeNavbar() {
  const toggle = document.querySelector('.navbar-toggle');
  const panel = document.querySelector('.navbar-panel');
  if (!toggle || !panel) {
    return;
  }

  document.documentElement.classList.add('has-mobile-nav');

  const setOpen = (isOpen) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    panel.classList.toggle('is-open', isOpen);
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  panel.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  window.matchMedia('(min-width: 1025px)').addEventListener('change', () => setOpen(false));
}

document.addEventListener('DOMContentLoaded', () => {
  initializeNavbar();
  initializeLanguageSelects();
  initializePatterns();
});
// Add animation on scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px',
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
    }
  });
}, observerOptions);

// Observe elements for animation
document.querySelectorAll('.feature-card, .perf-card, .step, .component-item').forEach((el) => {
  observer.observe(el);
});

// Add fadeInUp animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
