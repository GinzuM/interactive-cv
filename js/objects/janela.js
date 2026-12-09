(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes editaveis da janela e caminho da pintura original
  const JANELA_CONFIG = {
    paintingPath: './assets/starry-night-1093721_1280.jpg',
    fallbackLocalPath: './starry-night-1093721_1280.jpg',
    frameColor: 0x334155,
    sillColor: 0x475569,
    backdropTopHex: '#091a3f',
    backdropMidHex: '#143875',
    backdropBottomHex: '#0a1630'
  };

  // Carrega a foto real de "A Noite Estrelada" (local em assets/ -> fallback APIs CORS)
  function createStarryNightTex() {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 860;
    const ctx = c.getContext('2d');

    // Fundo noturno limpo enquanto a imagem carrega
    const sky = ctx.createLinearGradient(0, 0, 0, c.height);
    sky.addColorStop(0.0, JANELA_CONFIG.backdropTopHex);
    sky.addColorStop(0.6, JANELA_CONFIG.backdropMidHex);
    sky.addColorStop(1.0, JANELA_CONFIG.backdropBottomHex);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, c.width, c.height);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    let photoLoaded = false;

    // Centraliza e recorta (cover) a imagem no canvas mantendo a proporcao
    function drawLoadedImage(img) {
      if (!img || !img.width || !img.height) return;
      photoLoaded = true;
      const imgAsp = img.width / img.height;
      const canAsp = c.width / c.height;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (imgAsp > canAsp) {
        sw = img.height * canAsp;
        sx = (img.width - sw) * 0.5;
      } else {
        sh = img.width / canAsp;
        sy = (img.height - sh) * 0.5;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      tex.needsUpdate = true;
    }

    // Testa carregamento e valida se o canvas nao ficou tainted por CORS
    function loadUrl(url, useCors) {
      return new Promise(function (resolve) {
        const img = new Image();
        if (useCors) img.crossOrigin = 'anonymous';
        img.onload = function () {
          try {
            const testC = document.createElement('canvas');
            testC.width = 2;
            testC.height = 2;
            const tCtx = testC.getContext('2d');
            tCtx.drawImage(img, 0, 0, 2, 2);
            tCtx.getImageData(0, 0, 1, 1);
            resolve(img);
          } catch (err) {
            resolve(null);
          }
        };
        img.onerror = function () { resolve(null); };
        img.src = url;
      });
    }

    async function resolveRealStarryNight() {
      // 1. Tenta primeiro o arquivo local dentro de assets/ (ou raiz do repo)
      const localCandidates = [
        JANELA_CONFIG.paintingPath,
        JANELA_CONFIG.fallbackLocalPath
      ];
      for (let k = 0; k < localCandidates.length; k++) {
        if (!localCandidates[k]) continue;
        const localImg = await loadUrl(localCandidates[k], false);
        if (localImg) {
          drawLoadedImage(localImg);
          return;
        }
      }

      // 2. Fallback: API CORS oficial do Wikimedia Commons
      try {
        const apiUrl = 'https://commons.wikimedia.org/w/api.php?action=query&titles=File:VanGogh-starry_night.jpg|File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg&prop=imageinfo&iiprop=url&iiurlwidth=1280&format=json&origin=*';
        const res = await fetch(apiUrl);
        if (res.ok) {
          const data = await res.json();
          const pages = (data && data.query && data.query.pages) ? Object.values(data.query.pages) : [];
          for (let i = 0; i < pages.length; i++) {
            const info = pages[i].imageinfo && pages[i].imageinfo[0];
            if (!info) continue;
            const candidate = info.thumburl || info.url;
            if (candidate) {
              const img = await loadUrl(candidate, true);
              if (img) {
                drawLoadedImage(img);
                return;
              }
            }
          }
        }
      } catch (err) {
        // Segue para proximo fallback
      }

      // 3. Fallback: Wikipedia REST API
      try {
        const restRes = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/The_Starry_Night');
        if (restRes.ok) {
          const restData = await restRes.json();
          const src = (restData && restData.thumbnail && restData.thumbnail.source) ||
                      (restData && restData.originalimage && restData.originalimage.source);
          if (src) {
            const hiSrc = src.replace(/\/\d+px-/, '/1280px-');
            const img = (await loadUrl(hiSrc, true)) || (await loadUrl(src, true));
            if (img) {
              drawLoadedImage(img);
              return;
            }
          }
        }
      } catch (err) {
        // Segue para URLs diretas
      }

      // 4. Fallback: CDN direto Wikimedia
      const directUrls = [
        'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/960px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg',
        'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1280px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg'
      ];
      for (let j = 0; j < directUrls.length; j++) {
        if (photoLoaded) return;
        const img = await loadUrl(directUrls[j], true);
        if (img) {
          drawLoadedImage(img);
          return;
        }
      }
    }

    resolveRealStarryNight();
    return { tex: tex };
  }

  function build(ctxApp) {
    const makeBox = window.GINZU.Utils.makeBox;
    const g = new THREE.Group();

    const frameMat = new THREE.MeshStandardMaterial({ color: JANELA_CONFIG.frameColor, roughness: 0.6 });
    const sillMat = new THREE.MeshStandardMaterial({ color: JANELA_CONFIG.sillColor, roughness: 0.55 });

    // Moldura vazada em 4 barras + peitoril (sem ocluir o plano da pintura)
    g.add(makeBox(3.40, 0.18, 0.18, frameMat, 0,  1.12, 0.04));
    g.add(makeBox(3.40, 0.18, 0.18, frameMat, 0, -1.12, 0.04));
    g.add(makeBox(0.18, 2.42, 0.18, frameMat, -1.61, 0, 0.04));
    g.add(makeBox(0.18, 2.42, 0.18, frameMat,  1.61, 0, 0.04));
    g.add(makeBox(3.64, 0.14, 0.38, sillMat, 0, -1.24, 0.12));

    // Plano da pintura (ASCII de longe -> revelado nitido em 3D limpo no zoom)
    const starryWindow = createStarryNightTex();
    const skyMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.08, 2.08),
      new THREE.MeshBasicMaterial({ map: starryWindow.tex })
    );
    skyMesh.position.set(0, 0, 0.03);
    skyMesh.userData.skipPoiGlow = true;
    g.add(skyMesh);
    ctxApp.registerCleanRevealMesh('janela', skyMesh);

    // Grade em (+) na frente da pintura para continuar em ASCII mesmo no zoom
    g.add(makeBox(0.10, 2.12, 0.12, frameMat, 0, 0, 0.10));
    g.add(makeBox(3.12, 0.10, 0.12, frameMat, 0, 0, 0.10));

    ctxApp.registerFurniture('janela', g);
    return { group: g, skyMesh: skyMesh };
  }

  window.GINZU.Objects.janela = {
    CONFIG: JANELA_CONFIG,
    build: build
  };
})();
