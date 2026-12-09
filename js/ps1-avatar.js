(function () {
  window.GINZU = window.GINZU || {};

  // Configuracoes visuais editaveis do busto PS1 (Normal e Demoniaco)
  const AVATAR_STYLE = {
    normal: {
      skinColor: 0xc99c7d,
      hairDark: 0x171619,
      hairMid: 0x26252b,
      earbudColor: 0x0d0f14,
      shirtCollar: 0xf1f5f9,
      silverChain: 0xe2e8f0,
      rimColor: 0x143d57,
      ambient: 0.42,
      faceAmbient: 0.48
    },
    demonic: {
      skinColor: 0x7b7e84,
      hairDark: 0x0c0b0e,
      hairMid: 0x18151d,
      earbudColor: 0x0d0f14,
      shirtCollar: 0x94a3b8,
      silverChain: 0x9ca3af,
      rimColor: 0x991b1b,
      ambient: 0.24,
      faceAmbient: 0.36
    }
  };

  // Textura 64x64 de trico do moletom preto estilo PS1
  function createKnitSweaterTex() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#121318';
    ctx.fillRect(0, 0, 64, 64);

    for (let y = 0; y < 64; y += 4) {
      for (let x = 0; x < 64; x += 4) {
        ctx.fillStyle = ((x + y) % 8 === 0) ? '#1b1d25' : '#0d0e12';
        ctx.fillRect(x, y, 2, 2);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  // Textura 64x64 do rosto PS1 (plana, sem barba, palpebras fundas ou versao demoniaca)
  function createPs1FaceTex(isDemonic) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;

    function drawFace(isBlinking) {
      if (isDemonic) {
        ctx.fillStyle = '#8b8e93';
        ctx.fillRect(0, 0, 64, 64);

        const sideL = ctx.createLinearGradient(0, 0, 20, 0);
        sideL.addColorStop(0, '#2a2b30');
        sideL.addColorStop(1, '#8b8e93');
        ctx.fillStyle = sideL;
        ctx.fillRect(0, 0, 20, 64);

        const sideR = ctx.createLinearGradient(44, 0, 64, 0);
        sideR.addColorStop(0, '#8b8e93');
        sideR.addColorStop(1, '#2a2b30');
        ctx.fillStyle = sideR;
        ctx.fillRect(44, 0, 20, 64);

        // Linha do cabelo e costeletas
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, 64, 11);
        ctx.fillRect(10, 9, 5, 22);
        ctx.fillRect(49, 9, 5, 22);

        // Orbitas fundas e escurecidas
        ctx.fillStyle = '#18141a';
        ctx.fillRect(18, 23, 12, 11);
        ctx.fillRect(34, 23, 12, 11);
        ctx.fillStyle = '#070508';
        ctx.fillRect(19, 25, 10, 8);
        ctx.fillRect(35, 25, 10, 8);

        // Sobrancelhas cerradas
        ctx.fillStyle = '#050507';
        ctx.fillRect(18, 21, 9, 2);
        ctx.fillRect(26, 22, 4, 2);
        ctx.fillRect(37, 21, 9, 2);
        ctx.fillRect(34, 22, 4, 2);

        // Olhos vermelhos brilhantes fixos no escuro
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(21, 27, 6, 4);
        ctx.fillRect(37, 27, 6, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(22, 28, 4, 2);
        ctx.fillRect(38, 28, 4, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(24, 28, 1, 1);
        ctx.fillRect(39, 28, 1, 1);

        // Nariz sombreado em pixel art
        ctx.fillStyle = '#9ea2a8';
        ctx.fillRect(31, 26, 2, 11);
        ctx.fillStyle = '#3b3c42';
        ctx.fillRect(29, 36, 6, 2);
        ctx.fillStyle = '#0c0c10';
        ctx.fillRect(29, 37, 2, 1);
        ctx.fillRect(33, 37, 2, 1);

        // Sorriso largo sinistro com dentes palidos
        ctx.fillStyle = '#070406';
        ctx.fillRect(22, 43, 20, 4);
        ctx.fillRect(20, 41, 3, 3);
        ctx.fillRect(41, 41, 3, 3);
        ctx.fillStyle = '#c4c7cc';
        for (let tx = 23; tx <= 39; tx += 3) {
          ctx.fillRect(tx, 44, 2, 2);
        }
        ctx.fillStyle = '#383038';
        ctx.fillRect(24, 48, 16, 2);

        ctx.fillStyle = '#252429';
        ctx.fillRect(0, 56, 64, 8);

        tex.needsUpdate = true;
        return;
      }

      // Pele limpa sem sombra de barba
      ctx.fillStyle = '#cfa383';
      ctx.fillRect(0, 0, 64, 64);

      const sideGradL = ctx.createLinearGradient(0, 0, 18, 0);
      sideGradL.addColorStop(0, '#8d644c');
      sideGradL.addColorStop(1, '#cfa383');
      ctx.fillStyle = sideGradL;
      ctx.fillRect(0, 0, 18, 64);

      const sideGradR = ctx.createLinearGradient(46, 0, 64, 0);
      sideGradR.addColorStop(0, '#cfa383');
      sideGradR.addColorStop(1, '#8d644c');
      ctx.fillStyle = sideGradR;
      ctx.fillRect(46, 0, 18, 64);

      // Luz suave na testa
      ctx.fillStyle = '#dcb496';
      ctx.fillRect(23, 13, 18, 9);

      // Linha do cabelo e costeletas
      ctx.fillStyle = '#181619';
      ctx.fillRect(0, 0, 64, 10);
      ctx.fillStyle = 'rgba(24, 22, 25, 0.35)';
      ctx.fillRect(16, 10, 32, 3);
      ctx.fillStyle = '#181619';
      ctx.fillRect(10, 9, 5, 22);
      ctx.fillRect(49, 9, 5, 22);

      // Palpebras fundas marcadas
      ctx.fillStyle = '#996a52';
      ctx.fillRect(19, 25, 11, 8);
      ctx.fillRect(34, 25, 11, 8);
      ctx.fillStyle = '#6c4433';
      ctx.fillRect(20, 26, 9, 1);
      ctx.fillRect(35, 26, 9, 1);
      ctx.fillStyle = '#ad7e64';
      ctx.fillRect(20, 32, 9, 2);
      ctx.fillRect(35, 32, 9, 2);

      // Sobrancelhas escuras
      ctx.fillStyle = '#151211';
      ctx.fillRect(19, 22, 10, 2);
      ctx.fillRect(18, 23, 2, 1);
      ctx.fillRect(35, 22, 10, 2);
      ctx.fillRect(44, 23, 2, 1);

      // Olhos (abertos ou piscando)
      if (isBlinking) {
        ctx.fillStyle = '#5a3829';
        ctx.fillRect(21, 29, 7, 1);
        ctx.fillRect(36, 29, 7, 1);
      } else {
        ctx.fillStyle = '#ebe3db';
        ctx.fillRect(21, 28, 7, 3);
        ctx.fillRect(36, 28, 7, 3);
        ctx.fillStyle = '#120c0a';
        ctx.fillRect(23, 28, 4, 3);
        ctx.fillRect(37, 28, 4, 3);
        ctx.fillStyle = '#1b1210';
        ctx.fillRect(21, 27, 7, 1);
        ctx.fillRect(36, 27, 7, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(24, 28, 1, 1);
        ctx.fillRect(38, 28, 1, 1);
      }

      // Nariz plano sombreado na textura (sem cone 3D)
      ctx.fillStyle = '#e3bc9f';
      ctx.fillRect(31, 26, 2, 10);
      ctx.fillStyle = '#b98c6f';
      ctx.fillRect(30, 28, 1, 8);
      ctx.fillRect(33, 28, 1, 8);
      ctx.fillStyle = '#a3755a';
      ctx.fillRect(29, 36, 6, 2);
      ctx.fillStyle = '#6c4736';
      ctx.fillRect(29, 37, 2, 1);
      ctx.fillRect(33, 37, 2, 1);

      // Labios naturais
      ctx.fillStyle = '#bc8e70';
      ctx.fillRect(31, 39, 2, 3);
      ctx.fillStyle = '#9e5d56';
      ctx.fillRect(27, 43, 10, 2);
      ctx.fillStyle = '#b9776d';
      ctx.fillRect(28, 45, 8, 2);
      ctx.fillStyle = '#6a3c37';
      ctx.fillRect(27, 44, 10, 1);
      ctx.fillStyle = '#a5795f';
      ctx.fillRect(29, 48, 6, 1);

      // Sombra suave abaixo do queixo
      ctx.fillStyle = '#926850';
      ctx.fillRect(0, 58, 64, 6);

      tex.needsUpdate = true;
    }

    drawFace(false);
    return { tex: tex, drawFace: drawFace };
  }

  // Shader classico de PS1 (vertex snapping + Gouraud + quantizacao de cor)
  function makePs1Mat(opts) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: opts.map || null },
        uHasMap: { value: opts.map ? 1.0 : 0.0 },
        uColor: { value: new THREE.Color(opts.color !== undefined ? opts.color : 0xffffff) },
        uLightDir: { value: (opts.lightDir || new THREE.Vector3(0.42, 0.68, 0.85)).clone().normalize() },
        uRimColor: { value: new THREE.Color(opts.rimColor !== undefined ? opts.rimColor : 0x143d57) },
        uAmbient: { value: opts.ambient !== undefined ? opts.ambient : 0.42 },
        uSnapRes: { value: opts.snapRes || new THREE.Vector2(88.0, 142.0) }
      },
      vertexShader: [
        'uniform vec3 uLightDir;',
        'uniform float uAmbient;',
        'uniform vec2 uSnapRes;',
        'varying vec2 vUv;',
        'varying float vShade;',
        'varying float vRim;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 n = normalize(normalMatrix * normal);',
        '  float diff = max(dot(n, uLightDir), 0.0);',
        '  vShade = uAmbient + diff * (1.08 - uAmbient);',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  vec3 viewDir = normalize(-mv.xyz);',
        '  vRim = pow(1.0 - max(dot(n, viewDir), 0.0), 2.4);',
        '  vec4 clip = projectionMatrix * mv;',
        '  vec3 ndc = clip.xyz / clip.w;',
        '  ndc.xy = floor(ndc.xy * uSnapRes) / uSnapRes;',
        '  gl_Position = vec4(ndc * clip.w, clip.w);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'precision mediump float;',
        'uniform sampler2D uMap;',
        'uniform float uHasMap;',
        'uniform vec3 uColor;',
        'uniform vec3 uRimColor;',
        'varying vec2 vUv;',
        'varying float vShade;',
        'varying float vRim;',
        'void main() {',
        '  vec3 baseCol = (uHasMap > 0.5) ? texture2D(uMap, vUv).rgb : uColor;',
        '  vec3 lit = baseCol * vShade + uRimColor * vRim * 0.65;',
        '  lit = floor(clamp(lit, 0.0, 1.0) * 28.0) / 28.0;',
        '  gl_FragColor = vec4(lit, 1.0);',
        '}'
      ].join('\n')
    });
  }

  let cachedSweaterTex = null;

  // Monta o busto 3D PS1 na cena alvo (espelho ou olho magico)
  function buildPs1Bust(targetScene, isDemonic) {
    if (!cachedSweaterTex) cachedSweaterTex = createKnitSweaterTex();

    const palette = isDemonic ? AVATAR_STYLE.demonic : AVATAR_STYLE.normal;
    const faceController = createPs1FaceTex(isDemonic);
    const bustRoot = new THREE.Group();
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.28, 0);
    bustRoot.add(headPivot);
    targetScene.add(bustRoot);

    if (isDemonic) {
      const hallBack = new THREE.Mesh(
        new THREE.PlaneGeometry(5.5, 5.5),
        new THREE.MeshBasicMaterial({ color: 0x050308 })
      );
      hallBack.position.set(0, 0, -2.4);
      targetScene.add(hallBack);

      const wallMat = new THREE.MeshBasicMaterial({ color: 0x110b14 });
      const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.0), wallMat);
      leftWall.position.set(-1.35, 0, -1.1);
      leftWall.rotation.y = Math.PI * 0.42;
      const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.0), wallMat);
      rightWall.position.set(1.35, 0, -1.1);
      rightWall.rotation.y = -Math.PI * 0.42;
      targetScene.add(leftWall, rightWall);
    } else {
      const bgPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 5.8),
        new THREE.MeshBasicMaterial({ color: 0x0c1526 })
      );
      bgPlane.position.set(0, 0, -1.8);
      targetScene.add(bgPlane);

      const wallStripMat = new THREE.MeshBasicMaterial({ color: 0x13223b });
      [-1.2, 0.0, 1.2].forEach(function (wx) {
        const st = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 5.2), wallStripMat);
        st.position.set(wx, 0, -1.75);
        targetScene.add(st);
      });
    }

    const lightDir = isDemonic
      ? new THREE.Vector3(-0.18, -0.78, 0.65)
      : new THREE.Vector3(0.42, 0.68, 0.85);
    const snap = isDemonic ? new THREE.Vector2(92.0, 92.0) : new THREE.Vector2(88.0, 142.0);

    const skinMat = makePs1Mat({ color: palette.skinColor, lightDir: lightDir, rimColor: palette.rimColor, ambient: palette.ambient, snapRes: snap });
    const faceMat = makePs1Mat({ map: faceController.tex, lightDir: lightDir, rimColor: palette.rimColor, ambient: palette.faceAmbient, snapRes: snap });
    const hairDarkMat = makePs1Mat({ color: palette.hairDark, lightDir: lightDir, rimColor: palette.rimColor, ambient: palette.ambient, snapRes: snap });
    const hairMidMat = makePs1Mat({ color: palette.hairMid, lightDir: lightDir, rimColor: palette.rimColor, ambient: palette.ambient, snapRes: snap });
    const earbudMat = makePs1Mat({ color: palette.earbudColor, lightDir: lightDir, rimColor: palette.rimColor, ambient: palette.ambient, snapRes: snap });
    const sweaterMat = makePs1Mat({ map: cachedSweaterTex, lightDir: lightDir, rimColor: palette.rimColor, ambient: palette.ambient, snapRes: snap });
    const shirtCollarMat = makePs1Mat({ color: palette.shirtCollar, lightDir: lightDir, rimColor: palette.rimColor, ambient: palette.ambient, snapRes: snap });
    const silverChainMat = makePs1Mat({ color: palette.silverChain, lightDir: lightDir, rimColor: palette.rimColor, ambient: palette.ambient, snapRes: snap });

    // Cabeca low-poly esculpida (rosto limpo sem cone 3D no nariz)
    const headGeo = new THREE.CylinderGeometry(0.36, 0.23, 0.82, 12, 5, false);
    const hPos = headGeo.attributes.position;
    for (let i = 0; i < hPos.count; i++) {
      let x = hPos.getX(i);
      let y = hPos.getY(i);
      let z = hPos.getZ(i);
      const normY = (y + 0.41) / 0.82;
      if (normY > 0.78) {
        x *= 0.82; z *= 0.82;
      } else if (normY < 0.24) {
        const s = 0.70 + normY * 0.95;
        x *= s; z *= 0.88;
        if (z < 0) z -= 0.025;
      }
      if (normY > 0.35 && normY < 0.65) x *= 1.03;
      hPos.setXYZ(i, x, y, z);
    }
    headGeo.computeVertexNormals();
    const headMesh = new THREE.Mesh(headGeo, faceMat);
    headMesh.position.set(0, 0.04, 0);
    headMesh.rotation.y = Math.PI;
    headPivot.add(headMesh);

    // Orelhas + fones intra-auriculares pretos
    [-1, 1].forEach(function (side) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.18, 0.10), skinMat);
      ear.position.set(side * 0.34, -0.01, -0.02);
      ear.rotation.z = side * -0.06;
      headPivot.add(ear);

      const budHead = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.06), earbudMat);
      budHead.position.set(side * 0.36, -0.03, 0.04);
      const budStem = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.11, 0.032), earbudMat);
      budStem.position.set(side * 0.37, -0.09, 0.055);
      budStem.rotation.z = side * 0.08;
      headPivot.add(budHead, budStem);
    });

    // Cabelo wolf cut mais rente e natural
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.37, 9, 6), hairDarkMat);
    crown.scale.set(1.03, 0.72, 1.04);
    crown.position.set(0, 0.28, -0.03);
    headPivot.add(crown);

    const backCurtain = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.39, 0.60, 8), hairDarkMat);
    backCurtain.scale.set(1.04, 1.0, 0.58);
    backCurtain.position.set(0, -0.04, -0.19);
    headPivot.add(backCurtain);

    const wolfLocks = [
      { x: -0.17, y: 0.33, z:  0.29, rx:  0.28, rz:  0.42, w: 0.12, h: 0.22, d: 0.08, mid: false },
      { x:  0.17, y: 0.33, z:  0.29, rx:  0.28, rz: -0.42, w: 0.12, h: 0.22, d: 0.08, mid: false },
      { x: -0.06, y: 0.35, z:  0.32, rx:  0.34, rz:  0.18, w: 0.10, h: 0.16, d: 0.07, mid: true  },
      { x:  0.07, y: 0.35, z:  0.32, rx:  0.34, rz: -0.16, w: 0.10, h: 0.16, d: 0.07, mid: false },
      { x: -0.33, y: 0.18, z:  0.06, rx:  0.06, rz:  0.14, w: 0.09, h: 0.34, d: 0.15, mid: false },
      { x:  0.33, y: 0.18, z:  0.06, rx:  0.06, rz: -0.14, w: 0.09, h: 0.34, d: 0.15, mid: true  },
      { x: -0.34, y: -0.10, z: -0.08, rx: -0.06, rz:  0.18, w: 0.09, h: 0.34, d: 0.14, mid: true  },
      { x:  0.34, y: -0.10, z: -0.08, rx: -0.06, rz: -0.18, w: 0.09, h: 0.34, d: 0.14, mid: false },
      { x: -0.11, y: 0.47, z:  0.02, rx:  0.10, rz:  0.22, w: 0.18, h: 0.11, d: 0.18, mid: true  },
      { x:  0.11, y: 0.47, z:  0.02, rx:  0.10, rz: -0.22, w: 0.18, h: 0.11, d: 0.18, mid: false }
    ];
    wolfLocks.forEach(function (lk) {
      const lockMesh = new THREE.Mesh(
        new THREE.BoxGeometry(lk.w, lk.h, lk.d),
        lk.mid ? hairMidMat : hairDarkMat
      );
      lockMesh.position.set(lk.x, lk.y, lk.z);
      lockMesh.rotation.set(lk.rx, 0, lk.rz);
      headPivot.add(lockMesh);
    });

    // Pescoco
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.44, 8), skinMat);
    neck.position.set(0, -0.17, -0.02);
    neck.rotation.y = Math.PI;
    bustRoot.add(neck);

    // Gola da camisa social saindo por baixo do moletom
    const collarBand = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.23, 0.14, 10), shirtCollarMat);
    collarBand.position.set(0, -0.34, -0.01);
    collarBand.rotation.y = Math.PI;
    bustRoot.add(collarBand);

    [-1, 1].forEach(function (side) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.14, 0.045), shirtCollarMat);
      wing.position.set(side * 0.16, -0.37, 0.17);
      wing.rotation.set(-0.22, side * -0.45, side * -0.42);
      bustRoot.add(wing);
    });

    const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 4), shirtCollarMat);
    shirtV.position.set(0, -0.46, 0.185);
    shirtV.rotation.set(Math.PI, Math.PI * 0.25, 0);
    bustRoot.add(shirtV);

    // Correntinha prata fina
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.013, 5, 14, Math.PI * 1.15), silverChainMat);
    chain.position.set(0, -0.31, 0.18);
    chain.rotation.set(0.42, 0, Math.PI * 0.925);
    bustRoot.add(chain);

    // Moletom preto (tronco, ombros e bracos)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 1.05, 10), sweaterMat);
    torso.scale.set(1.16, 1.0, 0.62);
    torso.position.set(0, -0.92, -0.02);
    torso.rotation.y = Math.PI;
    bustRoot.add(torso);

    [-1, 1].forEach(function (side) {
      const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.42), sweaterMat);
      shoulder.position.set(side * 0.54, -0.52, -0.02);
      shoulder.rotation.z = side * -0.24;
      bustRoot.add(shoulder);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.92, 7), sweaterMat);
      arm.position.set(side * 0.72, -0.96, 0.02);
      arm.rotation.z = side * 0.10;
      bustRoot.add(arm);
    });

    return {
      bustRoot: bustRoot,
      headPivot: headPivot,
      faceController: faceController,
      faceMat: faceMat
    };
  }

  window.GINZU.Ps1Avatar = {
    AVATAR_STYLE: AVATAR_STYLE,
    createKnitSweaterTex: createKnitSweaterTex,
    createPs1FaceTex: createPs1FaceTex,
    makePs1Mat: makePs1Mat,
    buildPs1Bust: buildPs1Bust
  };
})();
