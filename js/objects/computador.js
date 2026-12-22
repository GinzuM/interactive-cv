(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes e links rapidos editaveis do Computador
  const COMPUTADOR_CONFIG = {
    deskWoodColor: 0x5c3a21,
    metalColor: 0x1e293b,
    trimColor: 0x0f172a,
    chairColor: 0x4c1d95,
    pcGlowColor: 0x3b0764,
    pcGlowEmissive: 0x9333ea,
    kbGlowColor: 0x22d3ee,
    kbGlowEmissive: 0x06b6d4,
    // Site do CubeMaster 3D (cubo magico + Pyraminx clicaveis na mesa)
    rubiksUrl: 'https://3d-rubiks.vercel.app/',
    apps: [
      {
        id: 'github',
        label: 'GitHub',
        sub: 'github.com/GinzuM',
        url: 'https://github.com/GinzuM',
        x: 224, y: 186, w: 156, h: 156,
        color: '#a855f7'
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        sub: 'Perfil Profissional',
        url: 'https://www.linkedin.com/in/raphael-saa-dev/',
        x: 434, y: 186, w: 156, h: 156,
        color: '#2563eb'
      },
      {
        id: 'brain',
        label: 'Ginzu Brain',
        sub: 'Notas Tecnicas',
        url: 'https://github.com/GinzuM/Brain',
        x: 644, y: 186, w: 156, h: 156,
        color: '#9333ea'
      }
    ]
  };

  // Tela principal GINZU_OS (Area de Trabalho interativa com links reais)
  function createDesktopOsTexture() {
    const roundRectPath = window.GINZU.Utils.roundRectPath;
    const apps = COMPUTADOR_CONFIG.apps;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 560;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    function hitApp(uv) {
      if (!uv) return null;
      const px = uv.x * 1024;
      const py = (1 - uv.y) * 560;
      for (let i = 0; i < apps.length; i++) {
        const a = apps[i];
        if (px >= a.x - 16 && px <= a.x + a.w + 16 && py >= a.y - 16 && py <= a.y + a.h + 46) {
          return a;
        }
      }
      return null;
    }

    function redraw(hoverId) {
      const bg = ctx.createLinearGradient(0, 0, 1024, 560);
      bg.addColorStop(0, '#090d18');
      bg.addColorStop(1, '#120b24');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 560);

      // Grade sutil de fundo
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 1024; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 560); ctx.stroke();
      }
      for (let gy = 0; gy < 560; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(1024, gy); ctx.stroke();
      }

      // Barra superior do sistema
      ctx.fillStyle = '#04060c';
      ctx.fillRect(0, 0, 1024, 48);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(28, 24, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 20px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('GINZU_OS // AREA DE TRABALHO', 48, 31);
      ctx.fillStyle = '#22d3ee';
      ctx.textAlign = 'right';
      ctx.fillText('ETH0: UP · LINKS RAPIDOS', 996, 31);

      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.font = '700 20px "Courier New", monospace';
      ctx.fillText('LINKS RAPIDOS — CLIQUE EM UM APP PARA ABRIR', 512, 114);

      apps.forEach(function (app) {
        const isHov = (hoverId === app.id);
        const cardX = app.x - 16;
        const cardY = app.y - 16;
        const cardW = app.w + 32;
        const cardH = app.h + 78;

        roundRectPath(ctx, cardX, cardY, cardW, cardH, 18);
        ctx.fillStyle = isHov ? 'rgba(168, 85, 247, 0.24)' : 'rgba(15, 23, 42, 0.65)';
        ctx.fill();
        ctx.strokeStyle = isHov ? '#f8fafc' : 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = isHov ? 3 : 2;
        ctx.stroke();

        const ix = app.x + 22;
        const iy = app.y + 6;
        const isize = 112;
        roundRectPath(ctx, ix, iy, isize, isize, 24);

        if (app.id === 'github') {
          ctx.fillStyle = '#18181b';
          ctx.fill();
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ix + 56, iy + 62, 30, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(ix + 32, iy + 46); ctx.lineTo(ix + 34, iy + 26); ctx.lineTo(ix + 50, iy + 36);
          ctx.moveTo(ix + 80, iy + 46); ctx.lineTo(ix + 78, iy + 26); ctx.lineTo(ix + 62, iy + 36);
          ctx.fill();
          ctx.fillStyle = '#18181b';
          roundRectPath(ctx, ix + 36, iy + 52, 40, 22, 10);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ix + 47, iy + 63, 4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ix + 65, iy + 63, 4, 0, Math.PI * 2); ctx.fill();
        } else if (app.id === 'linkedin') {
          ctx.fillStyle = '#1d4ed8';
          ctx.fill();
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 66px "Segoe UI", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('in', ix + 56, iy + 78);
        } else {
          ctx.fillStyle = '#581c87';
          ctx.fill();
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.strokeStyle = '#e879f9';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(ix + 56, iy + 56); ctx.lineTo(ix + 56, iy + 26);
          ctx.moveTo(ix + 56, iy + 56); ctx.lineTo(ix + 28, iy + 78);
          ctx.moveTo(ix + 56, iy + 56); ctx.lineTo(ix + 84, iy + 78);
          ctx.stroke();
          ctx.fillStyle = '#22d3ee';
          ctx.beginPath(); ctx.arc(ix + 56, iy + 56, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f0abfc';
          ctx.beginPath(); ctx.arc(ix + 56, iy + 26, 8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ix + 28, iy + 78, 8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ix + 84, iy + 78, 8, 0, Math.PI * 2); ctx.fill();
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
        ctx.fillText(app.label, app.x + app.w * 0.5, app.y + 150);
        ctx.fillStyle = isHov ? '#67e8f9' : '#94a3b8';
        ctx.font = '600 16px "Courier New", monospace';
        ctx.fillText(app.sub, app.x + app.w * 0.5, app.y + 178);
      });

      // Rodape limpo sem e-mail ficticio
      ctx.fillStyle = '#04060c';
      ctx.fillRect(0, 502, 1024, 58);
      ctx.fillStyle = '#c084fc';
      ctx.textAlign = 'center';
      ctx.font = '700 18px "Courier New", monospace';
      ctx.fillText('> GINZU_OS // CLIQUE EM UM ICONE ACIMA · ESC OU CLIQUE FORA PARA SAIR', 512, 538);

      tex.needsUpdate = true;
    }

    redraw(null);
    return { tex: tex, redraw: redraw, hitApp: hitApp };
  }

  // Monitor lateral vertical com terminal de infra animado
  function createSideTerminalTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 420;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    const lines = [
      'root@ginzu:~# ip -c r',
      'default via 10.0.0.1',
      '[OK] OLT GPON 0/1/0',
      '[OK] MikroTik BGP UP',
      '[OK] OPNsense VLAN50',
      '[OK] Proxmox VE 8.2',
      'tcpdump: listening...',
      'TLSv1.3 handshake OK',
      'Zabbix Agent2 active',
      'Uptime: 99.98% SLA',
      'SSH Ed25519 verified',
      'Fail2ban: 0 active'
    ];

    function update(time) {
      ctx.fillStyle = '#050914';
      ctx.fillRect(0, 0, c.width, c.height);

      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(0, 0, c.width, 28);
      ctx.fillStyle = '#050914';
      ctx.font = '900 15px "Courier New", monospace';
      ctx.fillText('SYS_MONITOR // TTY2', 12, 19);

      const offset = Math.floor(time * 1.8);
      ctx.font = '700 14px "Courier New", monospace';
      for (let i = 0; i < 12; i++) {
        const msg = lines[(i + offset) % lines.length];
        ctx.fillStyle = msg.indexOf('[OK]') === 0 ? '#22c55e' : (i % 3 === 0 ? '#c084fc' : '#67e8f9');
        ctx.fillText(msg, 12, 58 + i * 28);
      }

      const scanY = (time * 80) % c.height;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
      ctx.fillRect(0, scanY, c.width, 6);

      tex.needsUpdate = true;
    }

    update(0);
    return { tex: tex, update: update };
  }

  // Material de adesivo colorido com leve emissao, para a cor sobreviver ao ASCII
  function stickerMat(color) {
    return new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.38,
      roughness: 0.35,
      side: THREE.DoubleSide
    });
  }

  // Cubo magico 3x3 procedural: 27 cubies pretos com adesivos coloridos nas faces externas
  function buildRubiksCube(ctxApp) {
    const pivot = new THREE.Group();
    const meshes = [];
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x111116, roughness: 0.4 });
    const faceColors = {
      py: stickerMat(0xf8fafc), // cima: branco
      ny: stickerMat(0xfacc15), // baixo: amarelo
      pz: stickerMat(0x22c55e), // frente: verde
      nz: stickerMat(0x2563eb), // tras: azul
      px: stickerMat(0xef4444), // direita: vermelho
      nx: stickerMat(0xf97316)  // esquerda: laranja
    };
    const step = 0.10;
    const cubieGeo = new THREE.BoxGeometry(0.092, 0.092, 0.092);
    const stickerGeo = new THREE.PlaneGeometry(0.076, 0.076);
    const half = 0.048;

    function addSticker(mat, x, y, z, rx, ry) {
      const s = new THREE.Mesh(stickerGeo, mat);
      s.position.set(x, y, z);
      s.rotation.set(rx, ry, 0);
      s.userData.puzzleId = 'puzzles';
      s.userData.skipPoiGlow = true;
      pivot.add(s);
      meshes.push(s);
      ctxApp.registerCleanRevealMesh('computador', s);
    }

    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = 0; iy <= 2; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          const x = ix * step;
          const y = 0.05 + iy * step;
          const z = iz * step;
          const cubie = new THREE.Mesh(cubieGeo, bodyMat);
          cubie.position.set(x, y, z);
          cubie.userData.puzzleId = 'puzzles';
          cubie.userData.skipPoiGlow = true;
          pivot.add(cubie);
          meshes.push(cubie);
          ctxApp.registerCleanRevealMesh('computador', cubie);

          if (iy === 2) addSticker(faceColors.py, x, y + half, z, -Math.PI / 2, 0);
          if (iy === 0) addSticker(faceColors.ny, x, y - half, z, Math.PI / 2, 0);
          if (iz === 1) addSticker(faceColors.pz, x, y, z + half, 0, 0);
          if (iz === -1) addSticker(faceColors.nz, x, y, z - half, 0, Math.PI);
          if (ix === 1) addSticker(faceColors.px, x + half, y, z, 0, Math.PI / 2);
          if (ix === -1) addSticker(faceColors.nx, x - half, y, z, 0, -Math.PI / 2);
        }
      }
    }
    return { pivot: pivot, meshes: meshes };
  }

  // Pyraminx procedural: tetraedro com cada face dividida em 9 triangulos adesivados
  function buildPyraminx(ctxApp) {
    const pivot = new THREE.Group();
    const meshes = [];
    const edge = 0.36;
    const baseR = edge / Math.sqrt(3);
    const height = edge * Math.sqrt(2 / 3);
    const apex = new THREE.Vector3(0, height, 0);
    const base = [90, 210, 330].map(function (deg) {
      const rad = deg * Math.PI / 180;
      return new THREE.Vector3(baseR * Math.cos(rad), 0, baseR * Math.sin(rad));
    });
    const centroid = new THREE.Vector3(0, height / 4, 0);
    // Faces: esquerda vermelha, direita verde, tras azul, base amarela
    const faces = [
      { verts: [apex, base[1], base[0]], mat: stickerMat(0xef4444) },
      { verts: [apex, base[0], base[2]], mat: stickerMat(0x22c55e) },
      { verts: [apex, base[2], base[1]], mat: stickerMat(0x2563eb) },
      { verts: [base[0], base[1], base[2]], mat: stickerMat(0xfacc15) }
    ];

    // Nucleo preto levemente menor, aparece nas frestas entre os adesivos
    const corePos = [];
    faces.forEach(function (f) {
      f.verts.forEach(function (v) {
        const p = v.clone().sub(centroid).multiplyScalar(0.96).add(centroid);
        corePos.push(p.x, p.y, p.z);
      });
    });
    const coreGeo = new THREE.BufferGeometry();
    coreGeo.setAttribute('position', new THREE.Float32BufferAttribute(corePos, 3));
    coreGeo.computeVertexNormals();
    const core = new THREE.Mesh(coreGeo, new THREE.MeshStandardMaterial({
      color: 0x111116, roughness: 0.4, side: THREE.DoubleSide
    }));
    core.userData.puzzleId = 'puzzles';
    core.userData.skipPoiGlow = true;
    pivot.add(core);
    meshes.push(core);
    ctxApp.registerCleanRevealMesh('computador', core);

    faces.forEach(function (f) {
      const a = f.verts[0], b = f.verts[1], c = f.verts[2];
      const normal = new THREE.Vector3().subVectors(b, a)
        .cross(new THREE.Vector3().subVectors(c, a)).normalize();
      const faceCenter = a.clone().add(b).add(c).multiplyScalar(1 / 3);
      if (normal.dot(faceCenter.clone().sub(centroid)) < 0) normal.negate();

      function gridPoint(i, j) {
        return a.clone()
          .add(b.clone().sub(a).multiplyScalar(i / 3))
          .add(c.clone().sub(a).multiplyScalar(j / 3));
      }
      const tris = [];
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3 - i; j++) {
          tris.push([gridPoint(i, j), gridPoint(i + 1, j), gridPoint(i, j + 1)]);
          if (i + j < 2) {
            tris.push([gridPoint(i + 1, j), gridPoint(i + 1, j + 1), gridPoint(i, j + 1)]);
          }
        }
      }
      const pos = [];
      tris.forEach(function (tri) {
        const tc = tri[0].clone().add(tri[1]).add(tri[2]).multiplyScalar(1 / 3);
        tri.forEach(function (v) {
          const p = v.clone().sub(tc).multiplyScalar(0.84).add(tc)
            .add(normal.clone().multiplyScalar(0.005));
          pos.push(p.x, p.y, p.z);
        });
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, f.mat);
      mesh.userData.puzzleId = 'puzzles';
      mesh.userData.skipPoiGlow = true;
      pivot.add(mesh);
      meshes.push(mesh);
      ctxApp.registerCleanRevealMesh('computador', mesh);
    });

    return { pivot: pivot, meshes: meshes };
  }

  function build(ctxApp) {
    const makeBox = window.GINZU.Utils.makeBox;
    const g = new THREE.Group();

    const desktopOs = createDesktopOsTexture();
    const sideTerm = createSideTerminalTex();

    // Materiais isolados da mesa (evita vazar brilho de hover para o rodape do quarto)
    const deskWoodMat = new THREE.MeshStandardMaterial({ color: COMPUTADOR_CONFIG.deskWoodColor, roughness: 0.65 });
    const metalMat = new THREE.MeshStandardMaterial({ color: COMPUTADOR_CONFIG.metalColor, roughness: 0.45, metalness: 0.55 });
    const deskTrimMat = new THREE.MeshStandardMaterial({ color: COMPUTADOR_CONFIG.trimColor, roughness: 0.7 });
    const pcGlowMat = new THREE.MeshStandardMaterial({
      color: COMPUTADOR_CONFIG.pcGlowColor,
      emissive: COMPUTADOR_CONFIG.pcGlowEmissive,
      emissiveIntensity: 0.8
    });
    const kbGlowMat = new THREE.MeshStandardMaterial({
      color: COMPUTADOR_CONFIG.kbGlowColor,
      emissive: COMPUTADOR_CONFIG.kbGlowEmissive,
      emissiveIntensity: 0.6
    });

    // Tampo e pernas da mesa
    g.add(makeBox(3.40, 0.14, 1.65, deskWoodMat, 0, 1.48, 0));
    g.add(makeBox(0.12, 1.46, 0.12, metalMat, -1.58, 0.73, -0.70));
    g.add(makeBox(0.12, 1.46, 0.12, metalMat,  1.58, 0.73, -0.70));
    g.add(makeBox(0.12, 1.46, 0.12, metalMat, -1.58, 0.73,  0.70));
    g.add(makeBox(0.12, 1.46, 0.12, metalMat,  1.58, 0.73,  0.70));

    // Monitor principal + tela interativa
    const monitorBezelMesh = makeBox(1.86, 1.04, 0.10, metalMat, -0.08, 2.28, -0.50);
    g.add(monitorBezelMesh);
    g.add(makeBox(0.16, 0.36, 0.12, metalMat, -0.08, 1.70, -0.52));
    g.add(makeBox(0.56, 0.05, 0.38, metalMat, -0.08, 1.56, -0.46));

    const mainScreenMat = new THREE.MeshBasicMaterial({ map: desktopOs.tex });
    const primaryScreenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.94), mainScreenMat);
    primaryScreenMesh.position.set(-0.08, 2.28, -0.44);
    primaryScreenMesh.userData.isDesktopScreen = true;
    primaryScreenMesh.userData.skipPoiGlow = true;
    g.add(primaryScreenMesh);
    ctxApp.registerCleanRevealMesh('computador', primaryScreenMesh);

    // Monitor vertical lateral
    const sidePivot = new THREE.Group();
    sidePivot.position.set(-1.26, 2.28, -0.34);
    sidePivot.rotation.y = 0.28;
    sidePivot.add(makeBox(0.68, 1.06, 0.09, metalMat, 0, 0, 0));
    const sideScreenMat = new THREE.MeshStandardMaterial({
      map: sideTerm.tex,
      emissiveMap: sideTerm.tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.95
    });
    const sideScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.96), sideScreenMat);
    sideScreen.position.set(0, 0, 0.05);
    sideScreen.userData.skipPoiGlow = true;
    sidePivot.add(sideScreen);
    g.add(sidePivot);

    // Gabinete PC + Deskpad + Teclado e Mouse
    g.add(makeBox(0.52, 1.08, 0.88, metalMat, 1.32, 2.09, -0.22));
    g.add(makeBox(0.05, 0.88, 0.72, pcGlowMat, 1.05, 2.09, -0.22));
    g.add(makeBox(1.80, 0.03, 0.76, deskTrimMat, -0.10, 1.56, 0.25));
    g.add(makeBox(0.88, 0.06, 0.30, kbGlowMat, -0.22, 1.60, 0.24));
    g.add(makeBox(0.15, 0.06, 0.22, kbGlowMat,  0.48, 1.60, 0.26));

    // Cubo magico 3x3 + Pyraminx MINI como UM objeto so no canto ESQUERDO
    // da mesa (superficie em y=1.55): um unico pivot/grupo com os dois
    // juntinhos lado a lado, metade do tamanho original, longe do
    // mouse/teclado. No foco da tela fica no cantinho inferior esquerdo,
    // flutua sem parar enquanto o mouse esta em cima (volta ao lugar ao
    // sair) e o clique abre o CubeMaster 3D para jogar.
    const PUZZLE_SCALE = 0.5;
    const puzzleGroup = new THREE.Group();
    puzzleGroup.position.set(-1.19, 1.555, 0.46);
    puzzleGroup.scale.set(PUZZLE_SCALE, PUZZLE_SCALE, PUZZLE_SCALE);

    const cube = buildRubiksCube(ctxApp);
    cube.pivot.position.set(-0.19, 0.003, -0.02);
    cube.pivot.rotation.y = 0.55;
    puzzleGroup.add(cube.pivot);

    const pyraminx = buildPyraminx(ctxApp);
    pyraminx.pivot.position.set(0.17, 0, 0.03);
    pyraminx.pivot.rotation.y = -0.12;
    puzzleGroup.add(pyraminx.pivot);

    // Uma caixa de clique invisivel cobrindo o objeto inteiro, para o
    // clique/hover nao depender de acertar um adesivo minusculo. Nao entra
    // no clean reveal nem e desenhada (material.visible = false), mas o
    // raycast do Three.js intersecta mesmo assim. Ela fica FIXA na mesa
    // (fora do grupo que flutua): se subisse junto, o mouse sairia da caixa
    // ao levitar e o hover piscaria. Altura generosa cobre o objeto tanto
    // descansando quanto flutuando.
    const puzzleHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.34, 0.30),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    puzzleHit.position.set(-1.18, 1.68, 0.46);
    puzzleHit.userData.puzzleId = 'puzzles';
    puzzleHit.userData.skipPoiGlow = true;
    g.add(puzzleHit);
    g.add(puzzleGroup);

    const puzzleMeshes = cube.meshes.concat(pyraminx.meshes, [puzzleHit]);
    const puzzles = [
      { id: 'puzzles', pivot: puzzleGroup, meshes: puzzleMeshes, baseY: 1.555, baseRotY: 0, baseScale: PUZZLE_SCALE, floatAmp: 0 }
    ];

    // Cadeira em pivot separado para deslizar suavemente para tras no zoom
    const chairPivot = new THREE.Group();
    chairPivot.position.set(-0.08, 0, 1.35);
    const chairMat = new THREE.MeshStandardMaterial({ color: COMPUTADOR_CONFIG.chairColor, roughness: 0.7 });
    chairPivot.add(makeBox(0.82, 0.14, 0.82, chairMat, 0, 1.00, 0));
    chairPivot.add(makeBox(0.76, 1.18, 0.14, chairMat, 0, 1.64, 0.36));
    chairPivot.add(makeBox(0.10, 0.76, 0.10, deskTrimMat, 0, 0.56, 0));
    chairPivot.add(makeBox(0.90, 0.08, 0.12, deskTrimMat, 0, 0.14, 0));
    chairPivot.add(makeBox(0.12, 0.08, 0.90, deskTrimMat, 0, 0.14, 0));
    g.add(chairPivot);

    ctxApp.registerFurniture('computador', g);
    return {
      group: g,
      chairPivot: chairPivot,
      primaryScreenMesh: primaryScreenMesh,
      monitorBezelMesh: monitorBezelMesh,
      desktopOs: desktopOs,
      sideTerm: sideTerm,
      puzzles: puzzles,
      puzzleMeshes: puzzleMeshes
    };
  }

  window.GINZU.Objects.computador = {
    CONFIG: COMPUTADOR_CONFIG,
    build: build
  };
})();
