// =============================================================================
// GINZU'S ROOM — MOTOR PRINCIPAL (THREE.JS + SHADER ASCII + INTERACOES)
// =============================================================================
window.addEventListener('load', function () {
  const webglFallback = document.getElementById('webglFallback');

  function showFallbackError(msg) {
    if (!webglFallback) return;
    webglFallback.innerHTML =
      '<div><strong>GINZU\'S ROOM // INTERACTIVE CV</strong><br/>' +
      '<span style="color:#94a3b8;">' + msg + '</span></div>';
    webglFallback.classList.add('open');
  }

  if (typeof THREE === 'undefined') {
    showFallbackError('Three.js nao carregou. Verifique a conexao com a CDN.');
    return;
  }

  if (!window.GINZU || !window.GINZU.CONFIG || !window.GINZU.Utils || !window.GINZU.Ps1Avatar || !window.GINZU.Objects) {
    showFallbackError('Um ou mais modulos em js/ nao foram carregados corretamente.');
    return;
  }

  const CFG = window.GINZU.CONFIG;
  const UTILS = window.GINZU.Utils;
  const PS1 = window.GINZU.Ps1Avatar;
  const OBJ = window.GINZU.Objects;
  const ITEM_META = CFG.itemMeta;
  const ROOM_LAYOUT = CFG.layout;
  const RENDER_CFG = CFG.render;

  // =========================================================================
  // 1. RENDERER WEBGL, CENA PRINCIPAL E BUFFERS OFF-SCREEN
  // =========================================================================
  const container = document.getElementById('canvasContainer');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  } catch (err) {
    showFallbackError('WebGL indisponivel: ' + (err.message || 'erro desconhecido'));
    return;
  }

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height);
  renderer.setClearColor(RENDER_CFG.backgroundColor, 1);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(RENDER_CFG.backgroundColor);

  const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);

  function makeRT(w, h, ratio) {
    return new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(w * ratio)),
      Math.max(1, Math.floor(h * ratio)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat
      }
    );
  }

  let colorRT = makeRT(width, height, dpr);
  let maskRT = makeRT(width, height, dpr);

  const mirrorRT = new THREE.WebGLRenderTarget(184, 296, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat
  });
  const mirrorScene = new THREE.Scene();
  mirrorScene.background = new THREE.Color(0x0b1220);
  const mirrorCamera = new THREE.PerspectiveCamera(34, 1.30 / 2.12, 0.1, 20);
  mirrorCamera.position.set(0, 0.08, 3.25);
  mirrorCamera.lookAt(0, 0.04, 0);

  const peepholeRT = new THREE.WebGLRenderTarget(220, 220, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat
  });
  const peepholeScene = new THREE.Scene();
  peepholeScene.background = new THREE.Color(0x040307);
  const peepholeCamera = new THREE.PerspectiveCamera(44, 1.0, 0.1, 20);
  peepholeCamera.position.set(0, 0.16, 1.85);
  peepholeCamera.lookAt(0, 0.16, 0);

  const mirrorAvatar = PS1.buildPs1Bust(mirrorScene, false);
  const demonAvatar = PS1.buildPs1Bust(peepholeScene, true);

  renderer.setRenderTarget(peepholeRT);
  renderer.render(peepholeScene, peepholeCamera);
  renderer.setRenderTarget(null);

  // =========================================================================
  // 2. TITULO ASCII ("GINZU'S ROOM" — Menor e mais para cima) & SHADER ASCII
  // =========================================================================
  const titleScene = new THREE.Scene();
  const titleCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
  const titleMat = new THREE.MeshBasicMaterial({
    map: UTILS.createTitleBannerTex(CFG.roomTitle),
    transparent: true,
    opacity: 1.0,
    depthTest: false,
    depthWrite: false
  });
  const titleQuad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), titleMat);
  titleScene.add(titleQuad);

  function updateTitleLayout() {
    const aspect = width / Math.max(height, 1);
    const texAspect = 1280 / 240;
    const ndcWidth = aspect < 0.9 ? 1.38 : Math.min(1.06, Math.max(0.74, 1.02 / Math.pow(aspect, 0.18)));
    const ndcHeight = (ndcWidth * aspect) / texAspect;
    titleQuad.scale.set(ndcWidth, ndcHeight, 1);
    titleQuad.position.set(0, 1.0 - ndcHeight * 0.48 - 0.008, 0);
  }
  updateTitleLayout();

  const glyphAtlas = UTILS.createGlyphAtlas();
  const postScene = new THREE.Scene();
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const postUniforms = {
    uSceneTex: { value: colorRT.texture },
    uMaskTex: { value: maskRT.texture },
    uGlyphAtlas: { value: glyphAtlas },
    uResolution: { value: new THREE.Vector2(width, height) },
    uCellSize: { value: RENDER_CFG.cellSizeDefault },
    uBrightness: { value: RENDER_CFG.brightness },
    uRevealBlend: { value: 0.0 }
  };

  const postMat = new THREE.ShaderMaterial({
    uniforms: postUniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: [
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = uv;',
      '  gl_Position = vec4(position.xy, 0.0, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'precision highp float;',
      'uniform sampler2D uSceneTex;',
      'uniform sampler2D uMaskTex;',
      'uniform sampler2D uGlyphAtlas;',
      'uniform vec2 uResolution;',
      'uniform float uCellSize;',
      'uniform float uBrightness;',
      'uniform float uRevealBlend;',
      'varying vec2 vUv;',
      'const float GLYPH_COUNT = 32.0;',
      'const float DENSITY_COUNT = 28.0;',
      'float getLuma(vec3 c) {',
      '  return dot(c, vec3(0.299, 0.587, 0.114));',
      '}',
      'float hash21(vec2 p) {',
      '  p = fract(p * vec2(127.1, 311.7));',
      '  p += dot(p, p + 34.5);',
      '  return fract(p.x * p.y);',
      '}',
      'vec3 sampleCellColor(vec2 cellCoord, vec2 gridDims) {',
      '  vec2 uv = (cellCoord + 0.5) / gridDims;',
      '  vec2 stepUv = 0.25 / gridDims;',
      '  vec3 c0 = texture2D(uSceneTex, clamp(uv, 0.001, 0.999)).rgb;',
      '  vec3 c1 = texture2D(uSceneTex, clamp(uv + vec2(stepUv.x, 0.0), 0.001, 0.999)).rgb;',
      '  vec3 c2 = texture2D(uSceneTex, clamp(uv - vec2(stepUv.x, 0.0), 0.001, 0.999)).rgb;',
      '  vec3 c3 = texture2D(uSceneTex, clamp(uv + vec2(0.0, stepUv.y), 0.001, 0.999)).rgb;',
      '  vec3 c4 = texture2D(uSceneTex, clamp(uv - vec2(0.0, stepUv.y), 0.001, 0.999)).rgb;',
      '  return (c0 * 2.0 + c1 + c2 + c3 + c4) / 6.0;',
      '}',
      'void main() {',
      '  vec3 rawScene = texture2D(uSceneTex, vUv).rgb;',
      '  float safeCell = max(uCellSize, 0.5);',
      '  vec2 gridDims = max(vec2(1.0), floor(uResolution / safeCell));',
      '  vec2 cellCoord = floor(vUv * gridDims);',
      '  vec2 localUv = fract(vUv * gridDims);',
      '  vec3 col = sampleCellColor(cellCoord, gridDims) * uBrightness;',
      '  float luma = clamp(getLuma(col), 0.0, 1.0);',
      '  float texJitter = (hash21(cellCoord) - 0.5) * 0.06;',
      '  float shapedLuma = clamp(pow(luma, 0.85) + texJitter, 0.0, 1.0);',
      '  float glyphIdx = floor(shapedLuma * (DENSITY_COUNT - 0.01));',
      '  vec2 atlasUv = vec2((glyphIdx + localUv.x) / GLYPH_COUNT, localUv.y);',
      '  float mask = texture2D(uGlyphAtlas, atlasUv).r;',
      '  float avg = getLuma(col);',
      '  vec3 palCol = mix(vec3(avg), col, 1.48);',
      '  vec3 bgCell = palCol * (0.14 + 0.08 * shapedLuma) + vec3(0.014, 0.018, 0.028);',
      '  vec3 asciiCol = mix(bgCell, palCol * (0.95 + 0.35 * shapedLuma), mask);',
      '  float scan = 0.96 + 0.04 * sin(vUv.y * uResolution.y * 1.3);',
      '  asciiCol *= scan;',
      '  float cleanMask = texture2D(uMaskTex, vUv).r * uRevealBlend;',
      '  vec3 cleanCol = clamp(rawScene * 1.04, 0.0, 1.0);',
      '  vec3 finalCol = mix(asciiCol, cleanCol, clamp(cleanMask, 0.0, 1.0));',
      '  gl_FragColor = vec4(finalCol, 1.0);',
      '}'
    ].join('\n')
  });

  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

  // =========================================================================
  // 3. ILUMINACAO DO QUARTO
  // =========================================================================
  scene.add(new THREE.AmbientLight(0x3a4a68, 0.72));
  scene.add(new THREE.HemisphereLight(0x93c5fd, 0x2a1a12, 0.65));

  const dirKey = new THREE.DirectionalLight(0xe2e8f0, 0.82);
  dirKey.position.set(10, 15, 8);
  scene.add(dirKey);

  const rimFill = new THREE.DirectionalLight(0x818cf8, 0.35);
  rimFill.position.set(-10, 6, 10);
  scene.add(rimFill);

  const deskLight = new THREE.PointLight(0xa855f7, 1.3, 8.5, 1.6);
  deskLight.position.set(-2.9, 2.5, -0.6);
  scene.add(deskLight);

  const rackLight = new THREE.PointLight(0x22c55e, 1.0, 7.5, 1.7);
  rackLight.position.set(-3.4, 2.6, -3.4);
  scene.add(rackLight);

  const windowLight = new THREE.PointLight(0x38bdf8, 1.1, 10.5, 1.5);
  windowLight.position.set(2.2, 3.2, -3.5);
  scene.add(windowLight);

  const shelfLight = new THREE.PointLight(0xf59e0b, 1.0, 7.0, 1.7);
  shelfLight.position.set(-3.3, 2.4, 3.15);
  scene.add(shelfLight);

  // =========================================================================
  // 4. REGISTRO E CONSTRUCAO MODULAR DE CADA OBJETO DO QUARTO
  // =========================================================================
  const furnitureGroups = {};
  const clickableMeshes = [];
  const cleanRevealMeshes = {};
  const bookEntries = [];
  const badgeEntries = [];
  const diplomaEntries = [];

  function registerCleanRevealMesh(groupId, mesh) {
    if (!cleanRevealMeshes[groupId]) cleanRevealMeshes[groupId] = [];
    cleanRevealMeshes[groupId].push(mesh);
  }

  function registerFurniture(id, group) {
    furnitureGroups[id] = group;
    const meta = ITEM_META[id] || {};
    group.traverse(function (child) {
      if (child.isMesh) {
        child.userData.itemId = id;
        if (child.material && child.material.emissive && !child.userData.skipPoiGlow) {
          child.userData.baseEmissive = child.material.emissive.clone();
          child.userData.baseEmissiveIntensity = child.material.emissiveIntensity || 0;
        }
        if (meta.isClickable) {
          clickableMeshes.push(child);
        }
      }
    });
    scene.add(group);
  }

  const ctxApp = {
    scene: scene,
    mirrorRT: mirrorRT,
    peepholeRT: peepholeRT,
    clickableMeshes: clickableMeshes,
    bookEntries: bookEntries,
    badgeEntries: badgeEntries,
    diplomaEntries: diplomaEntries,
    registerFurniture: registerFurniture,
    registerCleanRevealMesh: registerCleanRevealMesh
  };

  if (OBJ.quarto) OBJ.quarto.build(ctxApp);
  if (OBJ.tapete) OBJ.tapete.build(ctxApp);
  if (OBJ.cama) OBJ.cama.build(ctxApp);
  if (OBJ.janela) OBJ.janela.build(ctxApp);
  if (OBJ.porta) OBJ.porta.build(ctxApp);
  if (OBJ.espelho) OBJ.espelho.build(ctxApp);
  if (OBJ.diplomas) OBJ.diplomas.build(ctxApp);
  if (OBJ.arara) OBJ.arara.build(ctxApp);

  const compMod = OBJ.computador ? OBJ.computador.build(ctxApp) : null;
  const estanteMod = OBJ.estante ? OBJ.estante.build(ctxApp) : null;

  Object.keys(ROOM_LAYOUT).forEach(function (id) {
    const g = furnitureGroups[id];
    const st = ROOM_LAYOUT[id];
    if (!g || !st) return;
    g.position.set(st.x, st.y, st.z);
    g.rotation.set(0, THREE.MathUtils.degToRad(st.rotY), 0);
  });

  // =========================================================================
  // 5. CAMERA ISOMETRICA + ZOOM PROFUNDO EM 1A PESSOA
  // =========================================================================
  const isoTarget = new THREE.Vector3(-0.2, 2.05, -0.2);
  const isoSpherical = { radius: 24.8, theta: Math.PI * 0.25, phi: Math.PI * 0.34 };
  const curCamPos = new THREE.Vector3();
  const curCamLook = new THREE.Vector3().copy(isoTarget);
  let curFov = 28;

  function getIsoCameraGoal() {
    const r = isoSpherical.radius;
    const pos = new THREE.Vector3(
      isoTarget.x + r * Math.sin(isoSpherical.phi) * Math.sin(isoSpherical.theta),
      isoTarget.y + r * Math.cos(isoSpherical.phi),
      isoTarget.z + r * Math.sin(isoSpherical.phi) * Math.cos(isoSpherical.theta)
    );
    return { pos: pos, look: isoTarget.clone(), fov: 28 };
  }

  const initIso = getIsoCameraGoal();
  curCamPos.copy(initIso.pos);
  camera.position.copy(curCamPos);
  camera.lookAt(curCamLook);

  let fpActiveId = null;
  let fpSubMode = null;
  let activeBookId = null;
  let activeBadgeId = null;
  let activeDiplomaIdx = null;

  let hoveredPoiId = null;
  let hoveredBookId = null;
  let hoveredDesktopAppId = null;
  let hoveredPuzzleId = null;
  let hoveredBookCoverZone = null;
  let bmoLockedZone = null;

  let fpPanY = 0.0;
  const mirrorPointer = { x: 0, y: 0 };

  const fpGoalPos = new THREE.Vector3();
  const fpGoalLook = new THREE.Vector3();
  let fpGoalFov = 46;

  function computeFirstPersonGoal() {
    if (!fpActiveId) return;
    const group = furnitureGroups[fpActiveId];
    const meta = ITEM_META[fpActiveId];
    if (!group || !meta || !meta.fpCamLocal) return;

    group.updateMatrixWorld(true);

    const localCam = meta.fpCamLocal.clone();
    const localLook = meta.fpLookLocal.clone();
    let fov = meta.fpFov || 46;

    const aspect = width / Math.max(height, 1);
    const narrowBoost = aspect < 1.15 ? (1.15 / Math.max(aspect, 0.52)) : 1.0;

    if (fpActiveId === 'arara') {
      if (fpSubMode === 'badge' && activeBadgeId) {
        const be = badgeEntries.find(function (b) { return b.badge.id === activeBadgeId; });
        if (be) {
          localCam.set(be.side * 0.54, be.baseY - 0.02, 1.55 * Math.min(narrowBoost, 1.35));
          localLook.set(be.side * 0.54, be.baseY - 0.02, 0.08);
          fov = 42;
        }
      } else {
        localCam.z *= Math.min(narrowBoost, 1.40);
        localCam.y += fpPanY;
        localLook.y += fpPanY;
      }
    } else if (fpActiveId === 'diplomas') {
      if (fpSubMode === 'diploma' && activeDiplomaIdx !== null) {
        const de = diplomaEntries[activeDiplomaIdx];
        if (de) {
          localCam.set(de.localX, 0.0, 1.48 * Math.min(narrowBoost, 1.35));
          localLook.set(de.localX, 0.0, 0.04);
          fov = 42;
        }
      } else {
        localCam.z *= Math.min(narrowBoost, 1.50);
      }
    } else if (fpActiveId === 'espelho') {
      localCam.z *= Math.min(narrowBoost, 1.38);
    } else if (fpActiveId === 'estante') {
      if (fpSubMode === 'book' && activeBookId) {
        localCam.set(0.0, 2.02, 3.30 * Math.min(narrowBoost, 1.35));
        localLook.set(0.0, 2.00, 0.95);
        fov = 42;
      } else {
        localCam.z *= Math.min(narrowBoost, 1.42);
      }
    } else if (fpActiveId === 'janela') {
      localCam.z *= Math.min(narrowBoost, 1.45);
    } else if (fpActiveId === 'computador') {
      localCam.z *= Math.min(narrowBoost, 1.35);
    }

    fpGoalPos.copy(localCam).applyMatrix4(group.matrixWorld);
    fpGoalLook.copy(localLook).applyMatrix4(group.matrixWorld);
    fpGoalFov = fov;
  }

  // =========================================================================
  // 6. NAVEGACAO (ESC E CLIQUE FORA DO OBJETO)
  // =========================================================================
  const peepholeOverlay = document.getElementById('peepholeOverlay');

  function resetActiveBookCover() {
    if (!activeBookId) return;
    const prevBe = bookEntries.find(function (b) { return b.proj.id === activeBookId; });
    if (prevBe && prevBe.coverCtrl) prevBe.coverCtrl.draw(null);
  }

  function enterFirstPerson(itemId) {
    fpActiveId = itemId;
    fpSubMode = null;
    activeBookId = null;
    activeBadgeId = null;
    activeDiplomaIdx = null;
    bmoLockedZone = null;
    hoveredPuzzleId = null;
    fpPanY = 0.0;
    if (peepholeOverlay) peepholeOverlay.classList.toggle('active', itemId === 'porta');
    computeFirstPersonGoal();
  }

  function exitSubView() {
    resetActiveBookCover();
    hoveredBookCoverZone = null;
    bmoLockedZone = null;
    fpSubMode = null;
    activeBookId = null;
    activeBadgeId = null;
    activeDiplomaIdx = null;
    computeFirstPersonGoal();
  }

  function exitFirstPerson() {
    resetActiveBookCover();
    hoveredBookCoverZone = null;
    bmoLockedZone = null;
    fpActiveId = null;
    fpSubMode = null;
    activeBookId = null;
    activeBadgeId = null;
    activeDiplomaIdx = null;
    hoveredPuzzleId = null;
    fpPanY = 0.0;
    if (peepholeOverlay) peepholeOverlay.classList.remove('active');
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (fpSubMode) { exitSubView(); return; }
      if (fpActiveId) { exitFirstPerson(); return; }
    }
    if (fpActiveId === 'arara' && !fpSubMode) {
      if (e.key === 'ArrowUp') {
        fpPanY = Math.min(0.85, fpPanY + 0.18);
        computeFirstPersonGoal();
      } else if (e.key === 'ArrowDown') {
        fpPanY = Math.max(-0.85, fpPanY - 0.18);
        computeFirstPersonGoal();
      }
    }
  });

  // =========================================================================
  // 7. INTERACOES DE PONTEIRO (ORBITA, DINO, BMO, LIVROS, DESKTOP, CRACHAS)
  // =========================================================================

  // Abre link externo de forma robusta dentro do gesto do usuario.
  // window.open() no pointerup era bloqueado como popup no navegador do
  // Ginzu (nem o cubo nem o espelho abriam); clicar num <a target=_blank>
  // criado na hora, ainda dentro do handler do clique, nao e bloqueado.
  // Se mesmo assim falhar, navega na mesma aba para o link sempre abrir.
  function openExternal(url) {
    if (!url) return;
    try {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    } catch (err) {
      // cai para os fallbacks abaixo
    }
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) window.location.href = url;
  }

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  let isDraggingOrbit = false;
  let downOnCanvas = false;
  let isDraggingFpPan = false;
  let dragStart = { x: 0, y: 0 };
  let lastPos = { x: 0, y: 0 };

  function setNdcFromEvent(e) {
    pointerNdc.set((e.clientX / width) * 2 - 1, -(e.clientY / height) * 2 + 1);
  }

  renderer.domElement.addEventListener('pointerdown', function (e) {
    downOnCanvas = true;
    dragStart = { x: e.clientX, y: e.clientY };
    lastPos = { x: e.clientX, y: e.clientY };

    if (fpActiveId === 'arara' && !fpSubMode) {
      isDraggingFpPan = true;
    } else if (!fpActiveId) {
      isDraggingOrbit = true;
    }
  });

  window.addEventListener('pointermove', function (e) {
    mirrorPointer.x = (e.clientX / Math.max(width, 1)) * 2 - 1;
    mirrorPointer.y = -((e.clientY / Math.max(height, 1)) * 2 - 1);

    const dx = e.clientX - lastPos.x;
    const dy = e.clientY - lastPos.y;
    lastPos = { x: e.clientX, y: e.clientY };

    if (isDraggingFpPan && fpActiveId === 'arara' && !fpSubMode) {
      fpPanY = Math.max(-0.85, Math.min(0.85, fpPanY + dy * 0.006));
      computeFirstPersonGoal();
      return;
    }

    if (isDraggingOrbit) {
      isoSpherical.theta -= dx * 0.0065;
      isoSpherical.phi = Math.max(0.55, Math.min(1.28, isoSpherical.phi - dy * 0.0065));
      isoSpherical.theta = Math.max(0.18, Math.min(1.38, isoSpherical.theta));
      return;
    }

    setNdcFromEvent(e);
    raycaster.setFromCamera(pointerNdc, camera);

    if (!fpActiveId) {
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        hoveredPoiId = hitObj.userData.isDinoEasterEgg ? null : hitObj.userData.itemId;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredPoiId = null;
        renderer.domElement.style.cursor = 'grab';
      }
    } else if (fpActiveId === 'estante' && !fpSubMode) {
      const bMeshes = bookEntries.map(function (b) { return b.mesh; });
      const hits = raycaster.intersectObjects(bMeshes, false);
      hoveredBookId = hits.length > 0 ? hits[0].object.userData.bookId : null;
      renderer.domElement.style.cursor = hoveredBookId ? 'pointer' : 'default';
    } else if (fpActiveId === 'estante' && fpSubMode === 'book' && activeBookId && estanteMod) {
      const be = bookEntries.find(function (b) { return b.proj.id === activeBookId; });
      let newZone = null;
      if (be) {
        const hits = raycaster.intersectObject(be.mesh, false);
        if (hits.length > 0 && hits[0].face && hits[0].face.materialIndex === 0 && hits[0].uv) {
          newZone = estanteMod.hitCoverZone(be.proj, hits[0].uv);
        }
        const displayZone = (be.proj.theme === 'bmo') ? (newZone || bmoLockedZone) : newZone;
        if (displayZone !== hoveredBookCoverZone) {
          hoveredBookCoverZone = displayZone;
          be.coverCtrl.draw(hoveredBookCoverZone);
        }
      }
      renderer.domElement.style.cursor = newZone ? 'pointer' : 'default';
    } else if (fpActiveId === 'computador' && compMod) {
      // Cubo magico e Pyraminx no canto da mesa tem prioridade sobre a tela:
      // hover faz o objeto flutuar sem parar, clique abre o CubeMaster 3D
      const puzzleHits = compMod.puzzleMeshes
        ? raycaster.intersectObjects(compMod.puzzleMeshes, false)
        : [];
      hoveredPuzzleId = puzzleHits.length > 0 ? puzzleHits[0].object.userData.puzzleId : null;
      if (hoveredPuzzleId) {
        if (hoveredDesktopAppId !== null) {
          hoveredDesktopAppId = null;
          compMod.desktopOs.redraw(null);
        }
        renderer.domElement.style.cursor = 'pointer';
      } else {
        const hits = raycaster.intersectObject(compMod.primaryScreenMesh, false);
        const app = hits.length > 0 ? compMod.desktopOs.hitApp(hits[0].uv) : null;
        const newId = app ? app.id : null;
        if (newId !== hoveredDesktopAppId) {
          hoveredDesktopAppId = newId;
          compMod.desktopOs.redraw(hoveredDesktopAppId);
        }
        renderer.domElement.style.cursor = app ? 'pointer' : 'default';
      }
    } else if (fpActiveId === 'espelho') {
      const hits = furnitureGroups['espelho']
        ? raycaster.intersectObject(furnitureGroups['espelho'], true)
        : [];
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    } else if (fpActiveId === 'arara' && !fpSubMode) {
      const cMeshes = badgeEntries.map(function (b) { return b.cardMesh; });
      const hits = raycaster.intersectObjects(cMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'ns-resize';
    } else if (fpActiveId === 'diplomas' && !fpSubMode) {
      const dMeshes = diplomaEntries.map(function (d) { return d.mesh; });
      const hits = raycaster.intersectObjects(dMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    } else {
      renderer.domElement.style.cursor = 'default';
    }
  });

  window.addEventListener('pointerup', function (e) {
    const moved = Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y);
    isDraggingOrbit = false;
    isDraggingFpPan = false;
    const wasDownOnCanvas = downOnCanvas;
    downOnCanvas = false;

    // Clique de verdade: comecou no canvas e quase nao arrastou (12px de
    // tolerancia, para clique de mouse comum nao ser descartado)
    if (moved > 12 || !wasDownOnCanvas) return;

    setNdcFromEvent(e);
    raycaster.setFromCamera(pointerNdc, camera);

    if (!fpActiveId) {
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const obj = hits[0].object;
        // Easter egg: clique especificamente no dinossauro do tapete abre o Chrome Dino
        if (obj.userData.isDinoEasterEgg) {
          const dinoUrl = (OBJ.tapete && OBJ.tapete.CONFIG && OBJ.tapete.CONFIG.dinoUrl) || 'https://chromedino.com/';
          openExternal(dinoUrl);
          UTILS.showToast('Abrindo Chrome Dino...');
          return;
        }
        if (obj.userData.isPeephole) {
          enterFirstPerson('porta');
          return;
        }
        const id = obj.userData.itemId;
        if (ITEM_META[id] && ITEM_META[id].isClickable) {
          enterFirstPerson(id);
        }
      }
      return;
    }

    if (fpActiveId === 'porta') {
      exitFirstPerson();
      return;
    }

    if (fpActiveId === 'estante') {
      if (fpSubMode === 'book') {
        const activeBe = bookEntries.find(function (b) { return b.proj.id === activeBookId; });
        if (activeBe && estanteMod) {
          const coverHits = raycaster.intersectObject(activeBe.mesh, false);
          if (coverHits.length > 0) {
            if (coverHits[0].face && coverHits[0].face.materialIndex === 0 && coverHits[0].uv) {
              const zone = estanteMod.hitCoverZone(activeBe.proj, coverHits[0].uv);
              if (activeBe.proj.theme === 'bmo') {
                if (zone === 'github' && activeBe.proj.githubUrl) {
                  openExternal(activeBe.proj.githubUrl);
                  UTILS.showToast('Abrindo BMO no GitHub...');
                } else if (zone === 'info' || zone === 'desc') {
                  bmoLockedZone = (bmoLockedZone === zone) ? null : zone;
                  hoveredBookCoverZone = bmoLockedZone || zone;
                  activeBe.coverCtrl.draw(hoveredBookCoverZone);
                } else {
                  bmoLockedZone = null;
                  hoveredBookCoverZone = null;
                  activeBe.coverCtrl.draw(null);
                }
              } else if (zone === 'open_github' && activeBe.proj.githubUrl) {
                openExternal(activeBe.proj.githubUrl);
                UTILS.showToast('Abrindo ' + activeBe.proj.title + ' no GitHub...');
              } else if (zone === 'open_live' && activeBe.proj.liveUrl) {
                openExternal(activeBe.proj.liveUrl);
                UTILS.showToast('Abrindo ' + activeBe.proj.title + '...');
              }
            }
            return;
          }
        }
        exitSubView();
        return;
      }

      const bMeshes = bookEntries.map(function (b) { return b.mesh; });
      const hits = raycaster.intersectObjects(bMeshes, false);
      if (hits.length > 0) {
        activeBookId = hits[0].object.userData.bookId;
        bmoLockedZone = null;
        fpSubMode = 'book';
        computeFirstPersonGoal();
        return;
      }
      if (furnitureGroups['estante'] && raycaster.intersectObject(furnitureGroups['estante'], true).length === 0) {
        exitFirstPerson();
      }
    } else if (fpActiveId === 'computador' && compMod) {
      const puzzleHits = compMod.puzzleMeshes
        ? raycaster.intersectObjects(compMod.puzzleMeshes, false)
        : [];
      if (puzzleHits.length > 0) {
        const rubiksUrl = (OBJ.computador && OBJ.computador.CONFIG && OBJ.computador.CONFIG.rubiksUrl)
          || 'https://3d-rubiks.vercel.app/';
        openExternal(rubiksUrl);
        UTILS.showToast('Abrindo CubeMaster 3D...');
        return;
      }
      const hits = raycaster.intersectObject(compMod.primaryScreenMesh, false);
      if (hits.length > 0) {
        const app = compMod.desktopOs.hitApp(hits[0].uv);
        if (app && app.url) {
          openExternal(app.url);
          UTILS.showToast('Abrindo ' + app.label + '...');
        }
        return;
      }
      if (raycaster.intersectObject(compMod.monitorBezelMesh, false).length === 0) {
        exitFirstPerson();
      }
    } else if (fpActiveId === 'arara') {
      const cMeshes = badgeEntries.map(function (b) { return b.cardMesh; });
      const hits = raycaster.intersectObjects(cMeshes, false);
      if (hits.length > 0) {
        activeBadgeId = hits[0].object.userData.badgeId;
        fpSubMode = 'badge';
        computeFirstPersonGoal();
        return;
      }
      if (fpSubMode === 'badge') {
        exitSubView();
      } else if (furnitureGroups['arara'] && raycaster.intersectObject(furnitureGroups['arara'], true).length === 0) {
        exitFirstPerson();
      }
    } else if (fpActiveId === 'diplomas') {
      const dMeshes = diplomaEntries.map(function (d) { return d.mesh; });
      const hits = raycaster.intersectObjects(dMeshes, false);
      if (hits.length > 0) {
        activeDiplomaIdx = hits[0].object.userData.diplomaIndex;
        fpSubMode = 'diploma';
        computeFirstPersonGoal();
        return;
      }
      if (fpSubMode === 'diploma') {
        exitSubView();
      } else if (furnitureGroups['diplomas'] && raycaster.intersectObject(furnitureGroups['diplomas'], true).length === 0) {
        exitFirstPerson();
      }
    } else if (fpActiveId === 'espelho') {
      // Olhando o espelho, clicar nele leva para o Mini-Me PS1 (o proprio Ginzu);
      // clicar fora sai do foco, como antes
      if (furnitureGroups['espelho'] && raycaster.intersectObject(furnitureGroups['espelho'], true).length > 0) {
        const miniMeUrl = (OBJ.espelho && OBJ.espelho.CONFIG && OBJ.espelho.CONFIG.miniMeUrl)
          || 'https://mini-me-ginzu.vercel.app/';
        openExternal(miniMeUrl);
        UTILS.showToast('Abrindo Mini-Me PS1...');
      } else {
        exitFirstPerson();
      }
    } else if (fpActiveId === 'janela') {
      if (furnitureGroups[fpActiveId] && raycaster.intersectObject(furnitureGroups[fpActiveId], true).length === 0) {
        exitFirstPerson();
      }
    }
  });

  renderer.domElement.addEventListener('wheel', function (e) {
    e.preventDefault();

    if (fpActiveId === 'arara' && !fpSubMode) {
      fpPanY = Math.max(-0.85, Math.min(0.85, fpPanY - Math.sign(e.deltaY) * 0.16));
      computeFirstPersonGoal();
      return;
    }

    if (!fpActiveId) {
      isoSpherical.radius = Math.max(15.5, Math.min(30.0, isoSpherical.radius + e.deltaY * 0.012));
    }
  }, { passive: false });

  window.addEventListener('resize', function () {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);

    colorRT.dispose();
    maskRT.dispose();
    colorRT = makeRT(width, height, dpr);
    maskRT = makeRT(width, height, dpr);

    postUniforms.uSceneTex.value = colorRT.texture;
    postUniforms.uMaskTex.value = maskRT.texture;
    postUniforms.uResolution.value.set(width, height);
    updateTitleLayout();

    if (fpActiveId) computeFirstPersonGoal();
  });

  // =========================================================================
  // 8. PASSE DE MASCARA 3D LIMPO E LOOP PRINCIPAL DE ANIMACAO
  // =========================================================================
  const maskWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const maskBlackMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

  function renderSelectiveMaskPass(activeId) {
    let targetMeshes = [];
    if (activeId === 'estante') {
      if (fpSubMode === 'book' && activeBookId) {
        const be = bookEntries.find(function (b) { return b.proj.id === activeBookId; });
        if (be) targetMeshes = [be.mesh];
      }
    } else if (cleanRevealMeshes[activeId]) {
      targetMeshes = cleanRevealMeshes[activeId];
    }

    const targetSet = new Set(targetMeshes);
    const savedMaterials = [];
    const hiddenHitboxes = [];
    const savedBg = scene.background;
    scene.background = new THREE.Color(0x000000);

    scene.traverse(function (obj) {
      if (obj.isMesh) {
        if (obj.userData.isHitboxOnly) {
          hiddenHitboxes.push({ obj: obj, vis: obj.visible });
          obj.visible = false;
          return;
        }
        savedMaterials.push({ obj: obj, mat: obj.material });
        obj.material = targetSet.has(obj) ? maskWhiteMat : maskBlackMat;
      }
    });

    renderer.setRenderTarget(maskRT);
    renderer.render(scene, camera);

    for (let i = 0; i < savedMaterials.length; i++) {
      savedMaterials[i].obj.material = savedMaterials[i].mat;
    }
    for (let j = 0; j < hiddenHitboxes.length; j++) {
      hiddenHitboxes[j].obj.visible = hiddenHitboxes[j].vis;
    }
    scene.background = savedBg;
  }

  const clock = new THREE.Clock();
  let lastSideTick = 0;
  let revealBlend = 0.0;
  let titleOpacity = 1.0;
  let ps1BlinkState = false;

  function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    if (compMod && compMod.sideTerm && (elapsed - lastSideTick > 0.12)) {
      compMod.sideTerm.update(elapsed);
      lastSideTick = elapsed;
    }

    let goalPos;
    let goalLook;
    let goalFov;
    if (fpActiveId) {
      goalPos = fpGoalPos;
      goalLook = fpGoalLook;
      goalFov = fpGoalFov;
    } else {
      const iso = getIsoCameraGoal();
      goalPos = iso.pos;
      goalLook = iso.look;
      goalFov = iso.fov;
    }

    curCamPos.lerp(goalPos, 0.11);
    curCamLook.lerp(goalLook, 0.12);
    curFov += (goalFov - curFov) * 0.11;

    camera.position.copy(curCamPos);
    camera.lookAt(curCamLook);
    if (Math.abs(camera.fov - curFov) > 0.01) {
      camera.fov = curFov;
      camera.updateProjectionMatrix();
    }

    const targetCell = fpActiveId ? RENDER_CFG.cellSizeZoom : RENDER_CFG.cellSizeDefault;
    postUniforms.uCellSize.value += (targetCell - postUniforms.uCellSize.value) * 0.12;

    const needsCleanReveal =
      fpActiveId === 'diplomas' ||
      fpActiveId === 'arara' ||
      fpActiveId === 'computador' ||
      fpActiveId === 'espelho' ||
      fpActiveId === 'janela' ||
      fpActiveId === 'porta' ||
      (fpActiveId === 'estante' && fpSubMode === 'book');

    const camDistToGoal = curCamPos.distanceTo(goalPos);
    const targetReveal = (needsCleanReveal && camDistToGoal < 2.2) ? 1.0 : 0.0;
    revealBlend += (targetReveal - revealBlend) * 0.12;
    postUniforms.uRevealBlend.value = revealBlend;

    if (compMod && compMod.chairPivot) {
      const targetChairZ = (fpActiveId === 'computador') ? 2.45 : 1.35;
      const targetChairX = (fpActiveId === 'computador') ? 0.52 : -0.08;
      const targetChairRotY = (fpActiveId === 'computador') ? -0.45 : 0.0;
      compMod.chairPivot.position.z += (targetChairZ - compMod.chairPivot.position.z) * 0.12;
      compMod.chairPivot.position.x += (targetChairX - compMod.chairPivot.position.x) * 0.12;
      compMod.chairPivot.rotation.y += (targetChairRotY - compMod.chairPivot.rotation.y) * 0.12;
    }

    // Cubo magico + Pyraminx (um objeto so): enquanto o mouse fica em cima,
    // ele levita e flutua sem parar (sobe e desce, balanca de leve). Ao
    // tirar o mouse, desce suave de volta pra posicao de descanso exata.
    // floatAmp 0..1 suaviza a entrada/saida; tudo e funcao da posicao de
    // descanso guardada, entao nao acumula desvio entre hovers.
    if (compMod && compMod.puzzles) {
      compMod.puzzles.forEach(function (pz) {
        const hovered = (fpActiveId === 'computador' && hoveredPuzzleId === pz.id);
        pz.floatAmp += ((hovered ? 1 : 0) - pz.floatAmp) * 0.07;
        if (!hovered && pz.floatAmp < 0.002) pz.floatAmp = 0;
        const a = pz.floatAmp;
        const bob = Math.sin(elapsed * 2.4) * 0.028;
        pz.pivot.position.y = pz.baseY + a * (0.075 + bob);
        pz.pivot.rotation.y = pz.baseRotY + a * Math.sin(elapsed * 1.6) * 0.14;
        pz.pivot.rotation.z = a * Math.sin(elapsed * 1.9 + 0.7) * 0.05;
        pz.pivot.rotation.x = a * Math.sin(elapsed * 1.3) * 0.03;
        const s = (pz.baseScale || 1) * (1 + a * 0.05);
        pz.pivot.scale.set(s, s, s);
      });
    }

    badgeEntries.forEach(function (be) {
      const isFocused = (fpActiveId === 'arara' && fpSubMode === 'badge' && activeBadgeId === be.badge.id);
      const targetRotZ = isFocused ? 0 : Math.sin(elapsed * 1.4 + be.phase) * 0.032;
      be.pivot.rotation.z += (targetRotZ - be.pivot.rotation.z) * 0.1;
    });

    bookEntries.forEach(function (be) {
      const isPulled = (fpActiveId === 'estante' && fpSubMode === 'book' && activeBookId === be.proj.id);
      const isHov = (fpActiveId === 'estante' && !fpSubMode && hoveredBookId === be.proj.id);

      const tPos = be.restPos.clone();
      let tRotY = 0;
      let tScale = 1.0;

      if (isPulled) {
        tPos.set(0.0, 2.02, 1.35);
        tRotY = -Math.PI * 0.5;
        tScale = 1.65;
      } else if (isHov) {
        tPos.z += 0.24;
      }

      be.curPos.lerp(tPos, 0.14);
      be.curRotY += (tRotY - be.curRotY) * 0.14;
      be.curScale += (tScale - be.curScale) * 0.14;

      be.pivot.position.copy(be.curPos);
      be.pivot.rotation.y = be.curRotY;
      be.pivot.scale.setScalar(be.curScale);

      const targetGlow = (isHov || isPulled) ? 0.95 : 0.18;
      be.spineMat.emissiveIntensity += (targetGlow - be.spineMat.emissiveIntensity) * 0.18;
    });

    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.4);
    Object.keys(furnitureGroups).forEach(function (id) {
      const meta = ITEM_META[id];
      if (!meta || !meta.hasGlow) return;
      const isHov = (!fpActiveId && hoveredPoiId === id);
      const glowStrength = !fpActiveId
        ? (isHov ? 0.34 : 0.05 + 0.05 * pulse)
        : 0.0;
      const glowCol = new THREE.Color(meta.glowColor);

      furnitureGroups[id].traverse(function (child) {
        if (child.isMesh && child.material && child.material.emissive && child.userData.baseEmissive && !child.userData.skipPoiGlow) {
          const targetCol = child.userData.baseEmissive.clone().lerp(glowCol, isHov ? 0.65 : 0.35);
          child.material.emissive.lerp(targetCol, 0.15);
          const targetInt = child.userData.baseEmissiveIntensity + glowStrength;
          child.material.emissiveIntensity += (targetInt - child.material.emissiveIntensity) * 0.15;
        }
      });
    });

    const isMirrorFocus = (fpActiveId === 'espelho');
    const targetHeadY = isMirrorFocus
      ? Math.max(-0.42, Math.min(0.42, mirrorPointer.x * 0.40))
      : Math.sin(elapsed * 0.65) * 0.14;
    const targetHeadX = isMirrorFocus
      ? Math.max(-0.24, Math.min(0.24, -mirrorPointer.y * 0.22))
      : Math.sin(elapsed * 0.45) * 0.05;

    mirrorAvatar.headPivot.rotation.y += (targetHeadY - mirrorAvatar.headPivot.rotation.y) * 0.10;
    mirrorAvatar.headPivot.rotation.x += (targetHeadX - mirrorAvatar.headPivot.rotation.x) * 0.10;
    mirrorAvatar.bustRoot.position.y = Math.sin(elapsed * 1.8) * 0.015;

    const blinkCycle = elapsed % 3.8;
    const shouldBlink = (blinkCycle > 3.62 && blinkCycle < 3.76);
    if (shouldBlink !== ps1BlinkState) {
      ps1BlinkState = shouldBlink;
      mirrorAvatar.faceController.drawFace(ps1BlinkState);
    }

    renderer.setRenderTarget(mirrorRT);
    renderer.render(mirrorScene, mirrorCamera);

    if (fpActiveId === 'porta') {
      const twitch = (Math.sin(elapsed * 23.0) * Math.sin(elapsed * 8.7) > 0.88)
        ? (Math.sin(elapsed * 71.0) * 0.12)
        : 0.0;
      const dHeadY = Math.max(-0.35, Math.min(0.35, mirrorPointer.x * 0.28)) + twitch;
      const dHeadX = 0.12 + Math.max(-0.18, Math.min(0.18, -mirrorPointer.y * 0.16));
      demonAvatar.headPivot.rotation.y += (dHeadY - demonAvatar.headPivot.rotation.y) * 0.14;
      demonAvatar.headPivot.rotation.x += (dHeadX - demonAvatar.headPivot.rotation.x) * 0.14;
      demonAvatar.headPivot.rotation.z = Math.sin(elapsed * 0.9) * 0.16 + twitch * 0.8;
      demonAvatar.bustRoot.position.y = -0.06 + Math.sin(elapsed * 2.2) * 0.025;
      demonAvatar.bustRoot.position.z = 0.22 + Math.sin(elapsed * 1.1) * 0.08;

      const flicker = (Math.sin(elapsed * 17.0) * Math.sin(elapsed * 6.3) > 0.76) ? 0.14 : 0.36;
      demonAvatar.faceMat.uniforms.uAmbient.value = flicker;

      renderer.setRenderTarget(peepholeRT);
      renderer.render(peepholeScene, peepholeCamera);
    }

    const targetTitleOpacity = fpActiveId ? 0.0 : 1.0;
    titleOpacity += (targetTitleOpacity - titleOpacity) * 0.14;
    titleMat.opacity = titleOpacity;

    renderer.setRenderTarget(colorRT);
    renderer.autoClear = true;
    renderer.render(scene, camera);

    if (titleOpacity > 0.01) {
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(titleScene, titleCamera);
      renderer.autoClear = true;
    }

    if (revealBlend > 0.005 && fpActiveId) {
      renderSelectiveMaskPass(fpActiveId);
    }

    renderer.setRenderTarget(null);
    renderer.render(postScene, postCamera);
  }

  animate();
});
