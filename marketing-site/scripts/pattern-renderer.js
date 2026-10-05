/**
 * Pattern Renderer for Marketing Site
 * Dynamically generates SVG patterns using procedural algorithms
 * Renders authentic African tribal patterns on demand
 * 
 * Patterns are generated via mathematical formulas, not static images
 * This ensures lightweight, scalable, and authentic representations
 */

class PatternRenderer {
  /**
   * Generate Kente pattern (Ghana - Ashanti royalty cloth)
   * Procedurally generated geometric strips with symbolic colors
   */
  static generateKente(width = 200, height = 200) {
    const colors = ['#FFD700', '#228B22', '#DC143C', '#000000'];
    const [gold, green, red, black] = colors;
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="${black}"/>`;
    
    // Generate horizontal bands (procedurally)
    const bandCount = 6;
    const bandHeight = height / bandCount;
    for (let i = 0; i < bandCount; i++) {
      const colorIndex = i % 3;
      const bandColors = [gold, green, red];
      svg += `<rect x="0" y="${i * bandHeight}" width="${width}" height="${bandHeight}" fill="${bandColors[colorIndex]}"/>`;
    }
    
    // Add vertical dividers (procedurally spaced)
    for (let x = width * 0.2; x < width; x += width * 0.2) {
      svg += `<rect x="${x - 1.5}" y="0" width="3" height="${height}" fill="${black}" opacity="0.5"/>`;
    }
    
    // Add decorative squares (procedurally positioned)
    const squareSize = width * 0.15;
    for (let i = 0; i < 4; i++) {
      const x = (i + 1) * (width / 5) - squareSize / 2;
      const y = (i % 2) * (height - squareSize);
      const colorIndex = (i * 2) % 3;
      const squareColors = [gold, red, green];
      svg += `<rect x="${x}" y="${y}" width="${squareSize}" height="${squareSize}" fill="${squareColors[colorIndex]}" stroke="${black}" stroke-width="1"/>`;
    }
    
    svg += `</svg>`;
    return svg;
  }

  /**
   * Generate Ndebele pattern (South Africa - geometric house paintings)
   * Procedurally generated nested geometric shapes
   */
  static generateNdebele(width = 200, height = 200) {
    const colors = ['#FF1493', '#00FF00', '#FFFF00', '#FFFFFF'];
    const [magenta, _green, _yellow, white] = colors;
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="${white}"/>`;
    
    // Generate nested squares procedurally
    const centerX = width / 2;
    const centerY = height / 2;
    const maxSize = Math.min(width, height) * 0.8;
    
    for (let i = 0; i < 5; i++) {
      const size = maxSize - (i * maxSize / 5);
      const colorIndex = i % colors.length;
      svg += `<rect x="${centerX - size/2}" y="${centerY - size/2}" width="${size}" height="${size}" fill="none" stroke="${colors[colorIndex]}" stroke-width="2"/>`;
    }
    
    // Add triangular elements procedurally
    for (let angle = 0; angle < 360; angle += 90) {
      const rad = (angle * Math.PI) / 180;
      const radius = maxSize * 0.3;
      const x = centerX + Math.cos(rad) * radius;
      const y = centerY + Math.sin(rad) * radius;
      svg += `<polygon points="${x},${y} ${x + 15},${y + 15} ${x - 15},${y + 15}" fill="${magenta}"/>`;
    }
    
    svg += `</svg>`;
    return svg;
  }

  /**
   * Generate Kuba pattern (Congo - royal textile cloth)
   * Procedurally generated symmetric geometric patterns
   */
  static generateKuba(width = 200, height = 200) {
    const colors = ['#8B4513', '#DAA520', '#F5F5DC'];
    const [brown, gold, beige] = colors;
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="${beige}"/>`;
    
    // Generate checkerboard pattern procedurally
    const squareSize = width / 8;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if ((row + col) % 2 === 0) {
          svg += `<rect x="${col * squareSize}" y="${row * squareSize}" width="${squareSize}" height="${squareSize}" fill="${brown}" opacity="0.8"/>`;
        }
      }
    }
    
    // Add central diamond motif procedurally
    const centerX = width / 2;
    const centerY = height / 2;
    const diamondSize = width * 0.2;
    svg += `<polygon points="${centerX},${centerY - diamondSize} ${centerX + diamondSize},${centerY} ${centerX},${centerY + diamondSize} ${centerX - diamondSize},${centerY}" fill="${gold}" opacity="0.9"/>`;
    
    // Add inner circle
    svg += `<circle cx="${centerX}" cy="${centerY}" r="${diamondSize * 0.4}" fill="${brown}" opacity="0.7"/>`;
    
    svg += `</svg>`;
    return svg;
  }

  /**
   * Generate Masai pattern (Kenya/Tanzania - warrior beadwork)
   * Procedurally generated circular bead arrangements
   */
  static generateMasai(width = 200, height = 200) {
    const colors = ['#FF6B35', '#C55A11', '#FFD700'];
    const [_red, terracotta, gold] = colors;
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="#fff5e6"/>`;
    
    // Generate circular bead pattern procedurally
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;
    const beadRadius = width * 0.05;
    const beadCount = 12;
    
    for (let i = 0; i < beadCount; i++) {
      const angle = (2 * Math.PI * i) / beadCount;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      const colorIndex = i % colors.length;
      svg += `<circle cx="${x}" cy="${y}" r="${beadRadius}" fill="${colors[colorIndex]}"/>`;
    }
    
    // Add center circle
    svg += `<circle cx="${centerX}" cy="${centerY}" r="${beadRadius * 1.5}" fill="${gold}"/>`;
    
    // Add connecting lines procedurally
    for (let i = 0; i < beadCount; i++) {
      const angle = (2 * Math.PI * i) / beadCount;
      const nextAngle = (2 * Math.PI * ((i + 1) % beadCount)) / beadCount;
      const x1 = centerX + Math.cos(angle) * radius;
      const y1 = centerY + Math.sin(angle) * radius;
      const x2 = centerX + Math.cos(nextAngle) * radius;
      const y2 = centerY + Math.sin(nextAngle) * radius;
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${terracotta}" stroke-width="1" opacity="0.5"/>`;
    }
    
    svg += `</svg>`;
    return svg;
  }

  /**
   * Generate Zulu pattern (South Africa - shield and warrior symbolism)
   * Procedurally generated concentric geometric shapes
   */
  static generateZulu(width = 200, height = 200) {
    const colors = ['#C55A11', '#FFD700', '#003D82', '#FF6B35'];
    const [_terracotta, _gold, _blue, _red] = colors;
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="white"/>`;
    
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) * 0.4;
    
    // Generate concentric polygons procedurally
    for (let layer = 0; layer < 4; layer++) {
      const sides = 5 + layer;
      const radius = maxRadius - (layer * maxRadius / 4);
      const colorIndex = layer % colors.length;
      const points = [];
      
      for (let i = 0; i < sides; i++) {
        const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        points.push(`${x},${y}`);
      }
      
      svg += `<polygon points="${points.join(' ')}" fill="${colors[colorIndex]}" opacity="0.8"/>`;
    }
    
    svg += `</svg>`;
    return svg;
  }

  /**
   * Generate Hadzabe pattern (Tanzania - ancient cave art inspired)
   * Procedurally generated organic cave painting style
   */
  static generateHadzabe(width = 200, height = 200) {
    const earthColor = '#8B4513';
    const ochreColor = '#CD853F';
    const _charcoalColor = '#2F2F2F';
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="${earthColor}"/>`;
    
    // Generate scattered organic shapes procedurally
    const elementCount = 8;
    for (let i = 0; i < elementCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 20 + 10;
      const shapeType = Math.floor(Math.random() * 3);
      
      if (shapeType === 0) {
        // Circle (sun/moon)
        svg += `<circle cx="${x}" cy="${y}" r="${size}" fill="${ochreColor}" opacity="0.7"/>`;
      } else if (shapeType === 1) {
        // Handprint
        svg += `<ellipse cx="${x}" cy="${y}" rx="${size * 0.3}" ry="${size * 0.5}" fill="${ochreColor}" opacity="0.6"/>`;
      } else {
        // Dot cluster
        for (let j = 0; j < 3; j++) {
          const dotX = x + (Math.random() - 0.5) * size;
          const dotY = y + (Math.random() - 0.5) * size;
          svg += `<circle cx="${dotX}" cy="${dotY}" r="2" fill="${ochreColor}" opacity="0.8"/>`;
        }
      }
    }
    
    svg += `</svg>`;
    return svg;
  }

  /**
   * Render pattern to DOM element as data URL
   */
  static renderToElement(elementId, patternType, width = 200, height = 200) {
    const element = document.getElementById(elementId);
    if (!element) {return false;}
    
    const patternSvg = this[`generate${patternType}`]?.(width, height);
    if (!patternSvg) {return false;}
    
    element.innerHTML = patternSvg;
    return true;
  }

  /**
   * Get pattern as data URL
   */
  static getPatternDataUrl(patternType, width = 200, height = 200) {
    const svg = this[`generate${patternType}`]?.(width, height);
    if (!svg) {return null;}
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
}

// Expose globally for use in HTML
window.PatternRenderer = PatternRenderer;
