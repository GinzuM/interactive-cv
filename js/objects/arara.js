(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes e cargos editaveis (Mais antigo embaixo -> Mais atual em cima)
  const ARARA_CONFIG = {
    poleColor: 0x334155,
    baseColor: 0x0f172a,
    finialColor: 0x22c55e,
    cardBackColor: 0x1e293b,
    ownerLabel: 'RAPHAEL S. // GINZU',
    hookYs: [1.08, 1.72, 2.36, 3.00],
    items: [
      {
        id: 'badge-1',
        tag: '01 · INICIO',
        role: 'Helpdesk N1',
        period: '03/2023',
        color: '#64748b'
      },
      {
        id: 'badge-2',
        tag: '02 · EVOLUCAO',
        role: 'Helpdesk N2',
        period: '12/2023',
        color: '#0ea5e9'
      },
      {
        id: 'badge-3',
        tag: '03 · INFRA',
        role: 'Auxiliar de TI',
        period: '10/2024',
        color: '#a855f7'
      },
      {
        id: 'badge-4',
        tag: '04 · ATUAL',
        role: 'Analista de TI JR',
        period: '11/2025 > Atualmente',
        color: '#22c55e'
      }
    ]
  };

  // Textura 400x560 de cada cracha profissional (somente mes/ano)
  function createBadgeTex(badge) {
    const roundRectPath = window.GINZU.Utils.roundRectPath;
    const c = document.createElement('canvas');
    c.width = 400;
    c.height = 560;
    const ctx = c.getContext('2d');

    roundRectPath(ctx, 0, 0, 400, 560, 20);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();

    // Faixa colorida superior + rasgo do cordao
    ctx.fillStyle = badge.color;
    ctx.fillRect(0, 0, 400, 128);

    roundRectPath(ctx, 152, 18, 96, 18, 9);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 18px "Courier New", monospace';
    ctx.fillText(badge.tag, 200, 68);
    ctx.font = '900 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('CRACHA PROFISSIONAL', 200, 102);

    // Avatar estilizado
    ctx.beginPath();
    ctx.arc(200, 212, 54, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.strokeStyle = badge.color;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(200, 198, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(200, 252, 34, Math.PI, Math.PI * 2);
    ctx.fill();

    // Identificacao e cargo
    ctx.fillStyle = '#475569';
    ctx.font = '700 16px "Courier New", monospace';
    ctx.fillText(ARARA_CONFIG.ownerLabel, 200, 302);

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText(badge.role, 200, 354);

    // Caixa de periodo (MM/YYYY)
    roundRectPath(ctx, 44, 386, 312, 52, 12);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = badge.color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Courier New", monospace';
    ctx.fillText(badge.period, 200, 420);

    // Codigo de barras decorativo
    ctx.fillStyle = '#1e293b';
    for (let bx = 54; bx < 346; bx += 11) {
      const bw = ((bx * 7) % 3 === 0) ? 6 : 3;
      ctx.fillRect(bx, 466, bw, 56);
    }

    ctx.fillStyle = badge.color;
    ctx.fillRect(0, 542, 400, 18);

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

    const poleMat = new THREE.MeshStandardMaterial({
      color: ARARA_CONFIG.poleColor,
      roughness: 0.4,
      metalness: 0.65
    });
    const baseMat = new THREE.MeshStandardMaterial({
      color: ARARA_CONFIG.baseColor,
      roughness: 0.5,
      metalness: 0.5
    });

    // Base redonda, haste vertical e ponta superior iluminada
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.12, 12), baseMat);
    base.position.set(0, 0.06, 0);
    g.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 3.60, 10), poleMat);
    pole.position.set(0, 1.86, 0);
    g.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({
      color: ARARA_CONFIG.finialColor,
      emissive: ARARA_CONFIG.finialColor,
      emissiveIntensity: 0.8
    }));
    finial.position.set(0, 3.70, 0);
    g.add(finial);

    // Crachas pendurados em alturas crescentes (mais antigo embaixo -> mais recente em cima)
    ARARA_CONFIG.items.forEach(function (badge, idx) {
      const hy = ARARA_CONFIG.hookYs[idx] !== undefined ? ARARA_CONFIG.hookYs[idx] : (1.08 + idx * 0.64);
      const side = (idx % 2 === 0) ? -1 : 1;

      const arm = makeBox(0.62, 0.06, 0.06, poleMat, side * 0.29, hy + 0.24, 0.02, 0, 0, side * 0.24);
      g.add(arm);

      const lanyardMat = new THREE.MeshStandardMaterial({
        color: badge.color,
        emissive: badge.color,
        emissiveIntensity: 0.35
      });
      const badgePivot = new THREE.Group();
      badgePivot.position.set(side * 0.54, hy + 0.30, 0.08);

      const strap = makeBox(0.055, 0.32, 0.02, lanyardMat, 0, -0.16, 0);
      badgePivot.add(strap);

      const badgeTex = createBadgeTex(badge);
      const cardMat = new THREE.MeshBasicMaterial({ map: badgeTex });
      const cardBackMat = new THREE.MeshStandardMaterial({ color: ARARA_CONFIG.cardBackColor, roughness: 0.6 });
      const cardSideMat = new THREE.MeshStandardMaterial({ color: badge.color, roughness: 0.5 });

      const cardMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.74, 0.03),
        [cardSideMat, cardSideMat, cardSideMat, cardSideMat, cardMat, cardBackMat]
      );
      cardMesh.position.set(0, -0.66, 0);
      cardMesh.userData.badgeId = badge.id;
      cardMesh.userData.skipPoiGlow = true;
      badgePivot.add(cardMesh);

      ctxApp.registerCleanRevealMesh('arara', cardMesh);
      g.add(badgePivot);

      const entry = {
        badge: badge,
        pivot: badgePivot,
        cardMesh: cardMesh,
        phase: idx * 1.45,
        baseY: hy - 0.34,
        side: side
      };
      entries.push(entry);
      if (ctxApp.badgeEntries) ctxApp.badgeEntries.push(entry);
    });

    ctxApp.registerFurniture('arara', g);
    return { group: g, entries: entries };
  }

  window.GINZU.Objects.arara = {
    CONFIG: ARARA_CONFIG,
    build: build
  };
})();
