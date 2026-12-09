(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes editaveis da cama e criado-mudo
  const CAMA_CONFIG = {
    woodColor: 0x452b1a,
    trimColor: 0x0f172a,
    mattressColor: 0xe2e8f0,
    pillowColor: 0xf8fafc,
    lampColor: 0xfde047,
    lampEmissive: 0xfacc15,
    creeperShades: ['#22c55e', '#16a34a', '#4ade80', '#15803d', '#86efac'],
    creeperFaceColor: '#090d0a'
  };

  // Textura 256x256 pixel art do Creeper do Minecraft
  function createCreeperBlanketTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const shades = CAMA_CONFIG.creeperShades;
    const cell = 32;

    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const idx = (x * 7 + y * 13 + x * y) % shades.length;
        ctx.fillStyle = shades[idx];
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    // Rosto classico do Creeper (olhos, nariz e boca)
    ctx.fillStyle = CAMA_CONFIG.creeperFaceColor;
    ctx.fillRect(1 * cell, 1 * cell, 2 * cell, 2 * cell);
    ctx.fillRect(5 * cell, 1 * cell, 2 * cell, 2 * cell);
    ctx.fillRect(3 * cell, 3 * cell, 2 * cell, 2 * cell);
    ctx.fillRect(2 * cell, 4 * cell, 4 * cell, 2 * cell);
    ctx.fillRect(2 * cell, 6 * cell, 1 * cell, 1.4 * cell);
    ctx.fillRect(5 * cell, 6 * cell, 1 * cell, 1.4 * cell);

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }

  function build(ctxApp) {
    const makeBox = window.GINZU.Utils.makeBox;
    const g = new THREE.Group();

    const woodMat = new THREE.MeshStandardMaterial({ color: CAMA_CONFIG.woodColor, roughness: 0.72 });
    const bedTrimMat = new THREE.MeshStandardMaterial({ color: CAMA_CONFIG.trimColor, roughness: 0.7 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: CAMA_CONFIG.mattressColor, roughness: 0.85 });
    const creeperMat = new THREE.MeshStandardMaterial({ map: createCreeperBlanketTex(), roughness: 0.82 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: CAMA_CONFIG.pillowColor, roughness: 0.8 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: CAMA_CONFIG.lampColor,
      emissive: CAMA_CONFIG.lampEmissive,
      emissiveIntensity: 0.95
    });

    // Estrutura da cama, cabeceira, colchao, colcha Creeper e travesseiros
    g.add(makeBox(2.35, 0.45, 3.55, woodMat, 0, 0.24, 0));
    g.add(makeBox(2.45, 1.50, 0.20, woodMat, 0, 0.85, -1.80));
    g.add(makeBox(2.20, 0.40, 3.35, mattressMat, 0, 0.66, 0));
    g.add(makeBox(2.26, 0.44, 2.28, creeperMat, 0, 0.70, 0.56));
    g.add(makeBox(0.88, 0.25, 0.58, pillowMat, -0.52, 0.98, -1.26, 0.14, 0, 0));
    g.add(makeBox(0.88, 0.25, 0.58, pillowMat,  0.52, 0.98, -1.26, 0.14, 0, 0));

    // Criado-mudo ao lado direito com abajur aceso
    g.add(makeBox(0.86, 0.90, 0.86, woodMat, 1.66, 0.45, -1.30));
    g.add(makeBox(0.18, 0.30, 0.18, bedTrimMat, 1.66, 1.05, -1.34));
    g.add(makeBox(0.42, 0.34, 0.42, lampMat, 1.66, 1.38, -1.34));

    ctxApp.registerFurniture('cama', g);
    return { group: g };
  }

  window.GINZU.Objects.cama = {
    CONFIG: CAMA_CONFIG,
    build: build
  };
})();
