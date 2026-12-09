(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes e dados editaveis dos diplomas (Esquerda: mais antigo -> Direita: mais novo)
  const DIPLOMAS_CONFIG = {
    frameWoodColor: 0x5c3a21,
    goldColor: 0xf59e0b,
    goldEmissive: 0xd97706,
    signatureName: 'RAPHAEL S. / GINZU',
    items: [
      {
        id: 'dip-1',
        order: '01 · GRADUACAO',
        course: 'Tecnologia da Informacao',
        subtitle: 'Enfase em IoT',
        institution: 'UNIVESP',
        year: '2020 a 2023',
        accent: '#f59e0b'
      },
      {
        id: 'dip-2',
        order: '02 · GRADUACAO',
        course: 'Engenharia da Computacao',
        subtitle: '',
        institution: 'UNIVESP',
        year: '2020 a 2024',
        accent: '#a855f7'
      },
      {
        id: 'dip-3',
        order: '03 · ESPECIALIZACAO',
        course: 'Cyberseguranca',
        subtitle: '',
        institution: 'UAM',
        year: '2025',
        accent: '#22d3ee'
      }
    ]
  };

  // Textura 640x480 em alta nitidez para leitura limpa no zoom em 1a pessoa
  function createDiplomaTex(dip) {
    const roundRectPath = window.GINZU.Utils.roundRectPath;
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 480;
    const ctx = c.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 640, 480);
    bg.addColorStop(0, '#fdfbf4');
    bg.addColorStop(1, '#f3ebd8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 480);

    // Bordas duplas classicas
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 600, 440);
    ctx.strokeStyle = dip.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, 576, 416);

    // Icone de capelo no topo do diploma
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(320, 54);
    ctx.lineTo(366, 72);
    ctx.lineTo(320, 90);
    ctx.lineTo(274, 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(296, 84, 48, 18);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(362, 74);
    ctx.lineTo(362, 104);
    ctx.stroke();

    // Cabecalho e nome do curso
    ctx.fillStyle = '#78350f';
    ctx.font = '800 18px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DIPLOMA // ' + dip.order, 320, 132);

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 32px "Segoe UI", Arial, sans-serif';
    ctx.fillText(dip.course, 320, 184);

    if (dip.subtitle) {
      ctx.fillStyle = '#475569';
      ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
      ctx.fillText(dip.subtitle, 320, 222);
    }

    // Instituicao
    ctx.fillStyle = '#1e293b';
    ctx.font = '900 28px "Courier New", monospace';
    ctx.fillText(dip.institution, 320, dip.subtitle ? 268 : 246);

    // Pill com periodo/ano de conclusao
    const pillY = dip.subtitle ? 296 : 284;
    roundRectPath(ctx, 190, pillY, 260, 42, 21);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = dip.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 22px "Courier New", monospace';
    ctx.fillText(dip.year, 320, pillY + 28);

    // Linha de assinatura
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(86, 402);
    ctx.lineTo(290, 402);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.font = '600 15px "Courier New", monospace';
    ctx.fillText(DIPLOMAS_CONFIG.signatureName, 188, 422);

    // Selo dourado com fitas vermelhas
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(496, 386, 14, 46);
    ctx.fillRect(516, 386, 14, 46);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(513, 380, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(513, 380, 22, 0, Math.PI * 2);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  function build(ctxApp) {
    const makeBox = window.GINZU.Utils.makeBox;
    const g = new THREE.Group();
    const entries = [];

    const frameWoodMat = new THREE.MeshStandardMaterial({
      color: DIPLOMAS_CONFIG.frameWoodColor,
      roughness: 0.62
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: DIPLOMAS_CONFIG.goldColor,
      emissive: DIPLOMAS_CONFIG.goldEmissive,
      emissiveIntensity: 0.45,
      metalness: 0.65,
      roughness: 0.35
    });

    const xs = [-1.25, 0.0, 1.25];
    DIPLOMAS_CONFIG.items.forEach(function (dip, idx) {
      const dx = xs[idx] !== undefined ? xs[idx] : (idx - 1) * 1.25;
      const subGroup = new THREE.Group();
      subGroup.position.set(dx, 0, 0);

      // Moldura vazada em 4 barras (evita z-fighting com o papel)
      subGroup.add(makeBox(1.12, 0.07, 0.08, frameWoodMat, 0,  0.425, 0.04));
      subGroup.add(makeBox(1.12, 0.07, 0.08, frameWoodMat, 0, -0.425, 0.04));
      subGroup.add(makeBox(0.07, 0.92, 0.08, frameWoodMat, -0.525, 0, 0.04));
      subGroup.add(makeBox(0.07, 0.92, 0.08, frameWoodMat,  0.525, 0, 0.04));

      const dipTex = createDiplomaTex(dip);
      const paperMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.98, 0.78),
        new THREE.MeshBasicMaterial({ map: dipTex })
      );
      paperMesh.position.set(0, 0, 0.045);
      paperMesh.userData.diplomaIndex = idx;
      paperMesh.userData.skipPoiGlow = true;
      subGroup.add(paperMesh);

      ctxApp.registerCleanRevealMesh('diplomas', paperMesh);
      g.add(subGroup);

      const entry = { dip: dip, idx: idx, localX: dx, mesh: paperMesh };
      entries.push(entry);
      if (ctxApp.diplomaEntries) ctxApp.diplomaEntries.push(entry);
    });

    // Icone 3D de capelo dourado no topo central dos quadros
    const capBoard = makeBox(0.36, 0.04, 0.36, goldMat, 0, 0.62, 0.08, 0.25, Math.PI * 0.25, 0);
    const capBase = makeBox(0.20, 0.12, 0.20, goldMat, 0, 0.54, 0.06);
    g.add(capBoard, capBase);

    ctxApp.registerFurniture('diplomas', g);
    return { group: g, entries: entries };
  }

  window.GINZU.Objects.diplomas = {
    CONFIG: DIPLOMAS_CONFIG,
    build: build
  };
})();
