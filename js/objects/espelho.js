(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes e textos editaveis do Espelho (Sobre Mim)
  const ESPELHO_CONFIG = {
    frameColor: 0x1e293b,
    topLedColor: 0x38bdf8,
    accentCyan: '#22d3ee',
    accentRose: '#f43f5e',
    // Clicar no espelho (no foco dele) leva para o Mini-Me PS1, que e o proprio Ginzu
    miniMeUrl: 'https://mini-me-ginzu.vercel.app/',
    profile: {
      name: 'RAPHAEL S. / GINZU',
      location: 'Sao Paulo, BR',
      topRightTag: 'LEONINO // INTJ-A',
      calloutTag: 'IT GUY',
      bio: [
        'Atuacao pratica em infraestrutura de redes, ISP,',
        'servidores Linux/Proxmox, firewalls e automacao.',
        'Foco em seguranca defensiva e resolucao de BO real.'
      ]
    }
  };

  // Interface holografica flutuante estilo Cyberpunk 2077 (sem caixas fechadas)
  function createMirrorHudTex() {
    const profile = ESPELHO_CONFIG.profile;
    const cyan = ESPELHO_CONFIG.accentCyan;
    const rose = ESPELHO_CONFIG.accentRose;

    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 960;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 640, 960);

    // Degrades suaves apenas nas bordas para leitura nitida sobre o reflexo PS1
    const topFade = ctx.createLinearGradient(0, 0, 0, 210);
    topFade.addColorStop(0.0, 'rgba(4, 8, 16, 0.72)');
    topFade.addColorStop(1.0, 'rgba(4, 8, 16, 0.0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, 640, 210);

    const botFade = ctx.createLinearGradient(0, 640, 0, 960);
    botFade.addColorStop(0.0, 'rgba(4, 8, 16, 0.0)');
    botFade.addColorStop(0.45, 'rgba(4, 8, 16, 0.65)');
    botFade.addColorStop(1.0, 'rgba(4, 8, 16, 0.88)');
    ctx.fillStyle = botFade;
    ctx.fillRect(0, 640, 640, 320);

    // Reflexo diagonal sutil no vidro
    ctx.fillStyle = 'rgba(186, 230, 253, 0.05)';
    ctx.beginPath();
    ctx.moveTo(410, 0);
    ctx.lineTo(500, 0);
    ctx.lineTo(130, 960);
    ctx.lineTo(50, 960);
    ctx.closePath();
    ctx.fill();

    // Cantoneira superior esquerda estilo Cyberpunk
    ctx.strokeStyle = rose;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(30, 74);
    ctx.lineTo(30, 34);
    ctx.lineTo(86, 34);
    ctx.stroke();

    ctx.fillStyle = cyan;
    ctx.fillRect(96, 32, 16, 5);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.fillRect(118, 32, 82, 2);

    // Tag superior direita ("LEONINO // INTJ-A")
    ctx.fillStyle = 'rgba(244, 63, 94, 0.92)';
    ctx.font = '800 17px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(profile.topRightTag, 606, 46);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(576, 56);
    ctx.lineTo(606, 56);
    ctx.lineTo(606, 86);
    ctx.stroke();

    // Nome principal flutuante
    ctx.save();
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(34, 211, 238, 0.55)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
    ctx.fillText(profile.name, 42, 102);
    ctx.restore();

    // Sublinhado angular cyberpunk
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 118);
    ctx.lineTo(385, 118);
    ctx.lineTo(405, 134);
    ctx.lineTo(548, 134);
    ctx.stroke();

    // Localizacao ("Sao Paulo, BR")
    ctx.fillStyle = rose;
    ctx.fillRect(42, 144, 10, 10);
    ctx.fillStyle = '#67e8f9';
    ctx.font = '800 22px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(profile.location, 62, 156);

    // Linha de chamada lateral direita ("IT GUY")
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(466, 332);
    ctx.lineTo(516, 282);
    ctx.lineTo(606, 282);
    ctx.stroke();
    ctx.fillStyle = rose;
    ctx.font = '800 18px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(profile.calloutTag, 606, 272);

    // Reticulas laterais sutis enquadrando o avatar
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 405); ctx.lineTo(42, 405); ctx.lineTo(42, 465); ctx.lineTo(56, 465);
    ctx.moveTo(584, 405); ctx.lineTo(598, 405); ctx.lineTo(598, 465); ctx.lineTo(584, 465);
    ctx.stroke();

    // Barra vertical dupla ao lado da descricao limpa (sem caixa nem titulo extra)
    ctx.fillStyle = cyan;
    ctx.fillRect(42, 760, 5, 42);
    ctx.fillStyle = rose;
    ctx.fillRect(42, 808, 5, 86);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 22px "Segoe UI", Arial, sans-serif';
    profile.bio.forEach(function (line, i) {
      ctx.fillText(line, 62, 792 + i * 38);
    });
    ctx.restore();

    // Dica clicavel: o espelho leva para o Mini-Me PS1
    ctx.fillStyle = cyan;
    ctx.font = '800 19px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CLIQUE NO ESPELHO // MINI-ME PS1', 320, 942);

    // Detalhe inferior direito
    ctx.strokeStyle = rose;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(548, 922);
    ctx.lineTo(604, 922);
    ctx.lineTo(604, 874);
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

    const frameMat = new THREE.MeshStandardMaterial({
      color: ESPELHO_CONFIG.frameColor,
      roughness: 0.45,
      metalness: 0.55
    });
    const glassMat = new THREE.MeshBasicMaterial({ map: ctxApp.mirrorRT.texture });
    const hudMat = new THREE.MeshBasicMaterial({
      map: createMirrorHudTex(),
      transparent: true,
      depthWrite: false
    });

    // Moldura vazada em 4 barras
    g.add(makeBox(1.52, 0.12, 0.12, frameMat, 0, 2.27, 0.04));
    g.add(makeBox(1.52, 0.12, 0.12, frameMat, 0, 0.03, 0.04));
    g.add(makeBox(0.12, 2.36, 0.12, frameMat, -0.70, 1.15, 0.04));
    g.add(makeBox(0.12, 2.36, 0.12, frameMat,  0.70, 1.15, 0.04));

    // Vidro com o reflexo 3D PS1 em tempo real
    const glassMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.30, 2.12), glassMat);
    glassMesh.position.set(0, 1.15, 0.055);
    glassMesh.userData.skipPoiGlow = true;
    g.add(glassMesh);
    ctxApp.registerCleanRevealMesh('espelho', glassMesh);

    // Camada holografica flutuante do HUD sobre o vidro
    const hudMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.30, 2.12), hudMat);
    hudMesh.position.set(0, 1.15, 0.088);
    hudMesh.userData.skipPoiGlow = true;
    g.add(hudMesh);
    ctxApp.registerCleanRevealMesh('espelho', hudMesh);

    // Barra de LED superior
    g.add(makeBox(1.32, 0.05, 0.08, new THREE.MeshStandardMaterial({
      color: ESPELHO_CONFIG.topLedColor,
      emissive: ESPELHO_CONFIG.topLedColor,
      emissiveIntensity: 1.0
    }), 0, 2.24, 0.09));

    ctxApp.registerFurniture('espelho', g);
    return { group: g, glassMesh: glassMesh, hudMesh: hudMesh };
  }

  window.GINZU.Objects.espelho = {
    CONFIG: ESPELHO_CONFIG,
    build: build
  };
})();
