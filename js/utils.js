(function () {
  window.GINZU = window.GINZU || {};

  // Cria uma caixa 3D posicionada e rotacionada
  function makeBox(w, h, d, mat, x, y, z, rx, ry, rz) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.rotation.set(rx || 0, ry || 0, rz || 0);
    return mesh;
  }

  // Desenha um retangulo com cantos arredondados em Canvas 2D
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  // Quebra linhas de texto automaticamente dentro de uma largura maxima no Canvas 2D
  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text || '').split(' ');
    let line = '';
    let curY = y;
    let count = 0;

    for (let i = 0; i < words.length; i++) {
      const testLine = line ? (line + ' ' + words[i]) : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, curY);
        line = words[i];
        curY += lineHeight;
        count++;
        if (maxLines && count >= maxLines - 1) {
          const rest = words.slice(i).join(' ');
          ctx.fillText(rest.length > 36 ? rest.slice(0, 34) + '...' : rest, x, curY);
          return;
        }
      } else {
        line = testLine;
      }
    }
    if (line) ctx.fillText(line, x, curY);
  }

  // Atlas de 32 glifos ASCII usado pelo shader de pos-processamento
  function createGlyphAtlas() {
    const glyphs = [
      ' ', '.', ',', ':', ';', '-', '~', '=',
      '+', '*', '!', 'i', 'l', 't', 'r', 'c',
      'v', 'x', 'n', 'u', 'o', 'a', 'g', '0',
      '#', '%', 'W', '@',
      '|', '-', '/', '\\'
    ];
    const cellW = 32;
    const cellH = 32;
    const c = document.createElement('canvas');
    c.width = cellW * glyphs.length;
    c.height = cellH;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 25px "Courier New", Consolas, monospace';

    for (let i = 0; i < glyphs.length; i++) {
      ctx.fillText(glyphs[i], i * cellW + cellW * 0.5, cellH * 0.53);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  // Banner do titulo ("GINZU'S ROOM") renderizado antes do passe ASCII
  function createTitleBannerTex(titleText) {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 240;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    const text = titleText || "GINZU'S ROOM";
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 132px "Courier New", Consolas, monospace';

    // Brilho roxo externo para dar densidade nos glifos ASCII
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#7e22ce';
    ctx.fillText(text, 640, 112);

    // Preenchimento principal com gradiente ciano-roxo-rosa
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 14;
    const grad = ctx.createLinearGradient(0, 42, 0, 178);
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.45, '#67e8f9');
    grad.addColorStop(0.85, '#c084fc');
    grad.addColorStop(1.0, '#f43f5e');
    ctx.fillStyle = grad;
    ctx.fillText(text, 640, 112);

    // Sublinhado neon decorativo
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#a855f7';
    const lineGrad = ctx.createLinearGradient(160, 0, 1120, 0);
    lineGrad.addColorStop(0.0, 'rgba(34, 211, 238, 0.0)');
    lineGrad.addColorStop(0.2, '#22d3ee');
    lineGrad.addColorStop(0.5, '#a855f7');
    lineGrad.addColorStop(0.8, '#f43f5e');
    lineGrad.addColorStop(1.0, 'rgba(244, 63, 94, 0.0)');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(160, 192, 960, 10);
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  // Copia texto para a area de transferencia sem depender de APIs bloqueadas
  function copyToClipboard(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (err) {
      // Silencioso caso o navegador bloqueie clipboard
    }
  }

  // Exibe aviso discreto no topo da tela
  let toastTimer = null;
  function showToast(msg) {
    const toastEl = document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  window.GINZU.Utils = {
    makeBox: makeBox,
    roundRectPath: roundRectPath,
    wrapCanvasText: wrapCanvasText,
    createGlyphAtlas: createGlyphAtlas,
    createTitleBannerTex: createTitleBannerTex,
    copyToClipboard: copyToClipboard,
    showToast: showToast
  };
})();
