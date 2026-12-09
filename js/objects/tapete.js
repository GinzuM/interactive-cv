(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes editaveis do tapete Chrome Dino
  // (Navegadores bloqueiam links diretos para chrome://dino a partir de sites HTTPS,
  //  entao usamos a versao online jogavel com internet em tela cheia)
  const TAPETE_CONFIG = {
    width: 5.20,
    depth: 4.20,
    dinoUrl: 'https://chromedino.com/',
    scoreText: 'HI 00404   01337',
    bgDark: '#0d1b3d',
    bgTile: '#122552',
    borderOuter: '#2563eb',
    borderInner: '#38bdf8',
    dinoColor: '#93c5fd',
    accentColor: '#38bdf8'
  };

  function createChromeDinoRugTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 416;
    const ctx = c.getContext('2d');

    ctx.fillStyle = TAPETE_CONFIG.bgDark;
    ctx.fillRect(0, 0, 512, 416);

    ctx.fillStyle = TAPETE_CONFIG.bgTile;
    for (let y = 16; y < 400; y += 16) {
      for (let x = 16; x < 496; x += 16) {
        ctx.fillRect(x, y, 8, 8);
      }
    }

    ctx.strokeStyle = TAPETE_CONFIG.borderOuter;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 492, 396);
    ctx.strokeStyle = TAPETE_CONFIG.borderInner;
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 464, 368);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '900 22px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(TAPETE_CONFIG.scoreText, 468, 66);

    ctx.fillStyle = TAPETE_CONFIG.accentColor;
    function drawCloud(cx, cy) {
      ctx.fillRect(cx, cy + 8, 48, 8);
      ctx.fillRect(cx + 8, cy, 32, 8);
      ctx.fillRect(cx + 16, cy - 6, 16, 6);
    }
    drawCloud(88, 92);
    drawCloud(286, 118);

    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(344, 152, 24, 8);
    ctx.fillRect(352, 136, 12, 16);
    ctx.fillRect(334, 156, 12, 6);
    ctx.fillRect(368, 156, 16, 6);

    const groundY = 330;
    ctx.fillStyle = TAPETE_CONFIG.accentColor;
    ctx.fillRect(38, groundY, 436, 5);
    for (let gx = 46; gx < 462; gx += 26) {
      ctx.fillRect(gx, groundY + 12 + ((gx * 3) % 10), 10, 4);
    }

    // T-Rex classico do Chrome (canvas X: 82..166, Y: 236..334)
    ctx.fillStyle = TAPETE_CONFIG.dinoColor;
    const dx = 82;
    const dy = 236;
    const p = 7;
    const dinoBlocks = [
      [5, 0, 6, 1], [4, 1, 8, 1], [4, 2, 8, 1], [4, 3, 5, 1], [4, 4, 8, 1],
      [0, 5, 2, 3], [2, 6, 6, 3], [1, 7, 7, 3], [2, 9, 5, 2], [7, 6, 2, 1],
      [3, 11, 2, 2], [6, 11, 2, 2], [3, 13, 3, 1], [6, 13, 2, 1]
    ];
    dinoBlocks.forEach(function (b) {
      ctx.fillRect(dx + b[0] * p, dy + b[1] * p, b[2] * p, b[3] * p);
    });
    ctx.fillStyle = TAPETE_CONFIG.bgDark;
    ctx.fillRect(dx + 6 * p, dy + 1 * p, p, p);

    ctx.fillStyle = TAPETE_CONFIG.accentColor;
    function drawCactus(cx, scale) {
      const s = 7 * scale;
      const base = groundY;
      ctx.fillRect(cx, base - 9 * s, 2 * s, 9 * s);
      ctx.fillRect(cx - 2 * s, base - 6 * s, 2 * s, 1.4 * s);
      ctx.fillRect(cx - 2 * s, base - 8 * s, 1.3 * s, 2.5 * s);
      ctx.fillRect(cx + 2 * s, base - 5 * s, 2 * s, 1.4 * s);
      ctx.fillRect(cx + 2.7 * s, base - 7.5 * s, 1.3 * s, 3 * s);
    }
    drawCactus(298, 1.15);
    drawCactus(382, 0.92);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function build(ctxApp) {
    const makeBox = window.GINZU.Utils.makeBox;
    const g = new THREE.Group();
    const rugMat = new THREE.MeshStandardMaterial({
      map: createChromeDinoRugTex(),
      roughness: 0.92
    });

    g.add(makeBox(TAPETE_CONFIG.width, 0.04, TAPETE_CONFIG.depth, rugMat, 0, 0.02, 0));

    // Hitbox invisivel posicionada especificamente em cima do dinossauro no tapete
    // (Canvas centro do dino: px=124/512, py=285/416 -> localX=-1.34, localZ=+0.78)
    const dinoHitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.0,
      colorWrite: false,
      depthWrite: false
    });
    const dinoHitbox = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.12), dinoHitMat);
    dinoHitbox.rotation.x = -Math.PI * 0.5;
    dinoHitbox.position.set(-1.34, 0.05, 0.78);
    dinoHitbox.userData.isDinoEasterEgg = true;
    dinoHitbox.userData.isHitboxOnly = true;
    dinoHitbox.userData.skipPoiGlow = true;
    g.add(dinoHitbox);

    ctxApp.clickableMeshes.push(dinoHitbox);
    ctxApp.registerFurniture('tapete', g);
    return { group: g, dinoHitbox: dinoHitbox };
  }

  window.GINZU.Objects.tapete = {
    CONFIG: TAPETE_CONFIG,
    build: build
  };
})();
