(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes editaveis da porta e do capacho 404
  const PORTA_CONFIG = {
    frameColor: 0x1e293b,
    woodColor: 0x452b1a,
    panelColor: 0x331f12,
    brassColor: 0xf59e0b,
    matTitle: '404',
    matSubtitle: 'NOT FOUND',
    matBgHex: '#855834',
    matTextureHex: '#6f4627',
    matBorderHex: '#29180c',
    matTextHex: '#1c1008'
  };

  // Textura 512x256 do capacho "404 NOT FOUND"
  function createDoormat404Tex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = PORTA_CONFIG.matBgHex;
    ctx.fillRect(0, 0, 512, 256);

    // Trama de fibra de coco
    ctx.fillStyle = PORTA_CONFIG.matTextureHex;
    for (let y = 8; y < 248; y += 10) {
      for (let x = 8; x < 504; x += 14) {
        ctx.fillRect(x + ((y % 20) ? 4 : 0), y, 6, 4);
      }
    }

    ctx.strokeStyle = PORTA_CONFIG.matBorderHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(16, 16, 480, 224);

    ctx.fillStyle = PORTA_CONFIG.matTextHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 120px "Courier New", monospace';
    ctx.fillText(PORTA_CONFIG.matTitle, 256, 114);

    ctx.font = '800 32px "Courier New", monospace';
    ctx.fillText(PORTA_CONFIG.matSubtitle, 256, 198);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function build(ctxApp) {
    const makeBox = window.GINZU.Utils.makeBox;
    const g = new THREE.Group();

    const doorFrameMat = new THREE.MeshStandardMaterial({ color: PORTA_CONFIG.frameColor, roughness: 0.7 });
    const doorWoodMat = new THREE.MeshStandardMaterial({ color: PORTA_CONFIG.woodColor, roughness: 0.72 });
    const panelMat = new THREE.MeshStandardMaterial({ color: PORTA_CONFIG.panelColor, roughness: 0.78 });
    const brassMat = new THREE.MeshStandardMaterial({ color: PORTA_CONFIG.brassColor, roughness: 0.3, metalness: 0.85 });

    // Batente, folha de madeira, almofadas e macaneta
    g.add(makeBox(1.88, 3.65, 0.14, doorFrameMat, 0, 1.825, 0.04));
    g.add(makeBox(1.64, 3.50, 0.12, doorWoodMat, 0, 1.75, 0.07));
    g.add(makeBox(1.18, 1.25, 0.04, panelMat, 0, 2.65, 0.13));
    g.add(makeBox(1.18, 1.25, 0.04, panelMat, 0, 0.95, 0.13));
    g.add(makeBox(0.24, 0.07, 0.14, brassMat, 0.62, 1.72, 0.18));

    // Aro de latao do olho magico (easter egg sem brilho)
    const peepRing = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 20), brassMat);
    peepRing.rotation.x = Math.PI * 0.5;
    peepRing.position.set(0, 2.15, 0.14);
    g.add(peepRing);

    // Lente clicavel conectada ao render target da versao demoniaca PS1
    const peepholeMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.082, 24),
      new THREE.MeshBasicMaterial({ map: ctxApp.peepholeRT.texture })
    );
    peepholeMesh.position.set(0, 2.15, 0.172);
    peepholeMesh.userData.isPeephole = true;
    peepholeMesh.userData.itemId = 'porta';
    peepholeMesh.userData.skipPoiGlow = true;
    g.add(peepholeMesh);

    ctxApp.clickableMeshes.push(peepholeMesh);
    ctxApp.registerCleanRevealMesh('porta', peepholeMesh);

    // Capacho "404 NOT FOUND" na frente da porta
    const matTex = createDoormat404Tex();
    const doormat = makeBox(
      1.75, 0.04, 0.95,
      new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.95 }),
      0, 0.02, 0.78
    );
    g.add(doormat);

    ctxApp.registerFurniture('porta', g);
    return { group: g, peepholeMesh: peepholeMesh };
  }

  window.GINZU.Objects.porta = {
    CONFIG: PORTA_CONFIG,
    build: build
  };
})();
