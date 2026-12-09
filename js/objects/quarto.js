(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes visuais editaveis do quarto
  const QUARTO_CONFIG = {
    floorBaseHex: '#3a2315',
    floorJointHex: '#140b05',
    wallBaseHex: '#141c2c',
    wallPanelA: '#1a253b',
    wallPanelB: '#131b2b',
    wallLineHex: '#090e18',
    wallStripeHex: '#263554',
    baseboardColor: 0x0f172a
  };

  // Textura procedural do assoalho de madeira
  function createWoodFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = QUARTO_CONFIG.floorBaseHex;
    ctx.fillRect(0, 0, 512, 512);

    const plankH = 32;
    for (let y = 0; y < 512; y += plankH) {
      const tone = 0.80 + ((y * 19) % 35) / 100;
      ctx.fillStyle = 'rgb(' + Math.floor(86 * tone) + ',' + Math.floor(52 * tone) + ',' + Math.floor(30 * tone) + ')';
      ctx.fillRect(0, y + 2, 512, plankH - 3);
      ctx.fillStyle = QUARTO_CONFIG.floorJointHex;
      ctx.fillRect(0, y, 512, 3);
      const jx = ((y * 89) % 410) + 32;
      ctx.fillRect(jx, y, 3, plankH);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  // Textura procedural das paredes em paineis verticais
  function createWallPanelTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = QUARTO_CONFIG.wallBaseHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = (x % 128 === 0) ? QUARTO_CONFIG.wallPanelA : QUARTO_CONFIG.wallPanelB;
      ctx.fillRect(x + 2, 0, 60, 512);
      ctx.fillStyle = QUARTO_CONFIG.wallLineHex;
      ctx.fillRect(x, 0, 3, 512);
    }
    ctx.fillStyle = QUARTO_CONFIG.wallStripeHex;
    ctx.fillRect(0, 340, 512, 10);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  }

  // Constroi o piso, paredes esquerda/fundo e rodapes isolados
  function build(ctxApp) {
    const makeBox = window.GINZU.Utils.makeBox;
    const roomShell = new THREE.Group();

    const woodFloorMat = new THREE.MeshStandardMaterial({ map: createWoodFloorTex(), roughness: 0.85 });
    const wallPanelMat = new THREE.MeshStandardMaterial({ map: createWallPanelTex(), roughness: 0.90 });
    const trimMat = new THREE.MeshStandardMaterial({ color: QUARTO_CONFIG.baseboardColor, roughness: 0.7 });

    // Piso e duas paredes formando o corte isometrico em L
    roomShell.add(makeBox(10.0, 0.35, 10.0, woodFloorMat, 0, -0.175, 0));
    roomShell.add(makeBox(0.32, 5.5, 10.0, wallPanelMat, -5.0, 2.75, 0));
    roomShell.add(makeBox(10.0, 5.5, 0.32, wallPanelMat, 0, 2.75, -5.0));

    // Rodapes com material proprio (nao compartilhado com a mesa do PC)
    roomShell.add(makeBox(0.08, 0.28, 9.8, trimMat, -4.82, 0.14, 0));
    roomShell.add(makeBox(9.8, 0.28, 0.08, trimMat, 0, 0.14, -4.82));

    ctxApp.scene.add(roomShell);
    return { group: roomShell };
  }

  window.GINZU.Objects.quarto = {
    CONFIG: QUARTO_CONFIG,
    build: build
  };
})();
