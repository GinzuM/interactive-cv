(function () {
  window.GINZU = window.GINZU || {};
  window.GINZU.Objects = window.GINZU.Objects || {};

  // Configuracoes e projetos editaveis da Estante
  // >>> QUANDO SUBIR O SITE, EDITE githubUrl E liveUrl EM 'book-cv' (OU NOS DEMAIS)!
  const ESTANTE_CONFIG = {
    woodColor: 0x6b4423,
    backColor: 0x24170e,
    topLedColor: 0xf59e0b,
    authorLabel: 'Autor: Raphael S. (GinzuM)',
    shelfYs: [0.60, 1.44, 2.28, 3.12],
    projects: [
      {
        id: 'book-cv',
        title: 'Interactive CV 3D',
        shortSpine: 'GINZU CV 3D',
        subtitle: 'Quarto Isometrico ASCII + WebGL',
        stack: 'Three.js · GLSL · HTML/JS',
        color: '#0ea5e9',
        hex: 0x0ea5e9,
        shelf: 3,
        slotX: -0.62,
        // >>> PREENCHA AQUI QUANDO SUBIR ESTE CV NO GITHUB / PAGES / VERCEL:
        githubUrl: null, // Ex: 'https://github.com/GinzuM/ginzu-interactive-cv'
        liveUrl: null,   // Ex: 'https://ginzum.github.io/ginzu-interactive-cv/'
        statusNote: 'Em breve no GitHub',
        desc: 'Curriculo e portfolio interativo em quarto 3D com shader ASCII em tempo real e zoom em primeira pessoa.'
      },
      {
        id: 'book-brain',
        title: 'Brain',
        shortSpine: 'BRAIN',
        subtitle: 'Segundo Cerebro Tecnico',
        stack: 'Obsidian · Redes · Sec · Linux',
        color: '#8b5cf6',
        hex: 0x8b5cf6,
        shelf: 3,
        slotX: 0.30,
        githubUrl: 'https://github.com/GinzuM/Brain',
        liveUrl: null, // Opcional: coloque link de demo/Pages se tiver
        desc: 'Base de conhecimento pessoal em Markdown/Obsidian com comandos e notas de Redes, Seguranca, Linux, Dev e Homelab.'
      },
      {
        id: 'book-labirinto',
        title: 'Labirinto3D',
        shortSpine: 'LABIRINTO 3D',
        subtitle: 'Exploracao em 3D',
        stack: '3D · Graficos · Logica',
        color: '#f43f5e',
        hex: 0xf43f5e,
        shelf: 2,
        slotX: -0.20,
        githubUrl: 'https://github.com/GinzuM/Labirinto3D',
        liveUrl: null, // Opcional: coloque link da Vercel/Pages se tiver
        desc: 'Jogo/experimento de labirinto em tres dimensoes para exploracao em primeira pessoa, colisao e renderizacao grafica.'
      },
      {
        id: 'book-local',
        title: 'Local-Files',
        shortSpine: 'LOCAL-FILES',
        subtitle: 'Transferencia & Utilitarios LAN',
        stack: 'Rede Local · Web · Arquivos',
        color: '#f59e0b',
        hex: 0xf59e0b,
        shelf: 1,
        slotX: 0.42,
        githubUrl: 'https://github.com/GinzuM/Local-Files',
        liveUrl: null, // Opcional: coloque link da Vercel/Pages se tiver
        desc: 'Aplicacao pratica para compartilhar, enviar e organizar arquivos rapidamente entre dispositivos na mesma rede local.'
      },
      {
        id: 'book-bmo',
        title: 'BMO',
        shortSpine: 'BMO',
        subtitle: 'Assistente Tematico Adventure Time',
        stack: 'GitHub · Interativo · BMO',
        color: '#58b69c',
        hex: 0x58b69c,
        theme: 'bmo',
        shelf: 0,
        slotX: -0.44,
        githubUrl: 'https://github.com/GinzuM/BMO',
        liveUrl: null, // Opcional: se preencher, o botao azul no topo do BMO abre esse site!
        desc: 'Projeto BMO inspirado no robozinho de Hora de Aventura, unindo estetica retro interativa com codigo real no GitHub.'
      }
    ]
  };

  // Zonas clicaveis dos botoes do BMO (cada botao troca a telinha CRT no hover)
  const BMO_BUTTONS = [
    { id: 'desc',     label: 'DESCRICAO', shape: 'rect',   x: 70,  y: 422, w: 132, h: 132 }, // D-Pad Amarelo
    { id: 'github',   label: 'GITHUB',    shape: 'circle', cx: 348, cy: 562, r: 46 },        // Botao Vermelho Grande
    { id: 'stack',    label: 'STACK',     shape: 'circle', cx: 424, cy: 520, r: 34 },        // Circulo Verde
    { id: 'info',     label: 'SOBRE',     shape: 'circle', cx: 356, cy: 462, r: 38 },        // Triangulo Ciano
    { id: 'copy',     label: 'LINK',      shape: 'rect',   x: 74,  y: 576, w: 182, h: 46 },  // Botoes Azul-Marinho
    { id: 'quick_gh', label: 'SITE/GH',   shape: 'circle', cx: 412, cy: 388, r: 28 }         // Botao Azul Superior
  ];

  function hitBmoButton(uv) {
    if (!uv) return null;
    const px = uv.x * 512;
    const py = (1 - uv.y) * 680;
    for (let i = 0; i < BMO_BUTTONS.length; i++) {
      const b = BMO_BUTTONS[i];
      if (b.shape === 'rect') {
        if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return b;
      } else {
        if (Math.hypot(px - b.cx, py - b.cy) <= b.r) return b;
      }
    }
    return null;
  }

  // Detecta qual botao/zona da capa foi tocada pelo cursor (vale para BMO e livros padrao)
  function hitCoverZone(proj, uv) {
    if (!uv || !proj) return null;
    if (proj.theme === 'bmo') {
      const btn = hitBmoButton(uv);
      return btn ? btn.id : null;
    }
    const px = uv.x * 512;
    const py = (1 - uv.y) * 680;
    const hasLive = !!proj.liveUrl;
    const btn1Y = hasLive ? 464 : 490;
    const btn1H = hasLive ? 48 : 54;
    if (proj.githubUrl && px >= 74 && px <= 448 && py >= btn1Y && py <= btn1Y + btn1H) {
      return 'open_github';
    }
    if (hasLive && px >= 74 && px <= 448 && py >= 524 && py <= 572) {
      return 'open_live';
    }
    return null;
  }

  // Lombada do livro (incluindo visual tematico do BMO)
  function createBookSpineTex(proj) {
    const roundRectPath = window.GINZU.Utils.roundRectPath;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 512;
    const ctx = c.getContext('2d');

    if (proj.theme === 'bmo') {
      ctx.fillStyle = '#58b69c';
      ctx.fillRect(0, 0, 128, 512);
      ctx.fillStyle = '#3d8f79';
      ctx.fillRect(0, 0, 10, 512);
      ctx.fillRect(118, 0, 10, 512);
      ctx.fillRect(0, 0, 128, 14);
      ctx.fillRect(0, 498, 128, 14);

      // Furos do alto-falante lateral do BMO
      ctx.fillStyle = '#153830';
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          ctx.beginPath();
          ctx.arc(38 + col * 26, 48 + r * 22, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Letras B M O verticais
      ctx.fillStyle = '#1a4a3f';
      ctx.font = '900 72px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('B', 64, 188);
      ctx.fillText('M', 64, 272);
      ctx.fillText('O', 64, 356);

      // Mini rostinho feliz na base da lombada
      roundRectPath(ctx, 28, 420, 72, 46, 10);
      ctx.fillStyle = '#c7f4d7';
      ctx.fill();
      ctx.fillStyle = '#153830';
      ctx.beginPath(); ctx.arc(48, 439, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(80, 439, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#153830';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(64, 444, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else {
      ctx.fillStyle = proj.color;
      ctx.fillRect(0, 0, 128, 512);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(0, 0, 12, 512);
      ctx.fillRect(116, 0, 12, 512);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(14, 34, 100, 8);
      ctx.fillRect(14, 470, 100, 8);

      ctx.save();
      ctx.translate(64, 256);
      ctx.rotate(-Math.PI * 0.5);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 34px "Courier New", monospace';
      ctx.fillText(proj.shortSpine || proj.title.toUpperCase(), 0, 0);
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  // Capa interativa do livro (BMO com telinha dinamica ou capa padrao com descricao e links)
  function createBookCoverController(proj) {
    const roundRectPath = window.GINZU.Utils.roundRectPath;
    const wrapCanvasText = window.GINZU.Utils.wrapCanvasText;

    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 680;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    function draw(activeHoverId) {
      ctx.save();
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';

      if (proj.theme === 'bmo') {
        const bodyGrad = ctx.createLinearGradient(0, 0, 512, 680);
        bodyGrad.addColorStop(0, '#68c3aa');
        bodyGrad.addColorStop(1, '#4ca68d');
        ctx.fillStyle = bodyGrad;
        ctx.fillRect(0, 0, 512, 680);

        ctx.fillStyle = '#367d6a';
        ctx.fillRect(0, 0, 22, 680);
        ctx.strokeStyle = '#2c6b5a';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, 502, 670);

        // Moldura e tela CRT verde-menta
        roundRectPath(ctx, 50, 44, 414, 294, 26);
        ctx.fillStyle = '#2c6b5a';
        ctx.fill();
        roundRectPath(ctx, 60, 54, 394, 274, 20);
        ctx.fillStyle = activeHoverId ? '#b7efd0' : '#c8f5d8';
        ctx.fill();

        // Recorta todo o conteudo dentro da telinha do BMO
        ctx.save();
        roundRectPath(ctx, 60, 54, 394, 274, 20);
        ctx.clip();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        roundRectPath(ctx, 72, 64, 370, 22, 10);
        ctx.fill();

        if (!activeHoverId) {
          // Rostinho padrao do BMO
          ctx.fillStyle = '#0f2922';
          ctx.beginPath(); ctx.ellipse(166, 174, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(348, 174, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(161, 166, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(343, 166, 4.5, 0, Math.PI * 2); ctx.fill();

          ctx.strokeStyle = '#0f2922';
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(257, 198, 42, 0.14 * Math.PI, 0.86 * Math.PI);
          ctx.stroke();

          ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
          ctx.beginPath(); ctx.ellipse(122, 212, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(392, 212, 18, 10, 0, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = '#1f5446';
          ctx.font = '800 14px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('PASSE O MOUSE NOS BOTOES ABAIXO', 257, 306);
        } else {
          // Modo funcional da telinha conforme o botao com hover
          ctx.fillStyle = '#12382e';
          ctx.fillRect(60, 62, 394, 42);
          ctx.fillStyle = '#c8f5d8';
          ctx.font = '900 19px "Courier New", monospace';
          ctx.textAlign = 'center';

          if (activeHoverId === 'quick_gh' && proj.liveUrl) {
            ctx.fillText('> ACESSAR DEMO / SITE <', 257, 90);
            ctx.fillStyle = '#0c2921';
            ctx.font = '900 32px "Segoe UI", Arial, sans-serif';
            ctx.fillText('DEMO AO VIVO', 257, 164);
            ctx.font = '700 16px "Courier New", monospace';
            ctx.fillText(proj.liveUrl.replace(/^https?:\/\//, '').slice(0, 32), 257, 206);
            roundRectPath(ctx, 112, 240, 290, 48, 10);
            ctx.fillStyle = '#1d4ed8';
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 19px "Courier New", monospace';
            ctx.fillText('[ CLIQUE PARA ABRIR ]', 257, 271);
          } else if (activeHoverId === 'github' || activeHoverId === 'quick_gh') {
            ctx.fillText('> ABRIR GITHUB <', 257, 90);
            ctx.fillStyle = '#0c2921';
            ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
            ctx.fillText('GITHUB // BMO', 257, 164);
            ctx.font = '800 20px "Courier New", monospace';
            ctx.fillText('github.com/GinzuM/BMO', 257, 206);
            roundRectPath(ctx, 112, 240, 290, 48, 10);
            ctx.fillStyle = '#ef4444';
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 19px "Courier New", monospace';
            ctx.fillText('[ CLIQUE PARA ABRIR ]', 257, 271);
          } else if (activeHoverId === 'desc') {
            ctx.fillText('> DESCRICAO // BMO <', 257, 90);
            ctx.fillStyle = '#0c2921';
            ctx.font = '700 21px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'left';
            wrapCanvasText(ctx, proj.desc, 84, 152, 346, 30, 5);
          } else if (activeHoverId === 'stack' || activeHoverId === 'info') {
            ctx.fillText(activeHoverId === 'stack' ? '> STACK DO PROJETO <' : '> SOBRE O BMO <', 257, 90);
            ctx.fillStyle = '#0c2921';
            ctx.font = '900 28px "Segoe UI", Arial, sans-serif';
            ctx.fillText('BMO // ADVENTURE TIME', 257, 160);
            ctx.font = '800 19px "Courier New", monospace';
            ctx.fillText(proj.stack, 257, 206);
            ctx.font = '700 17px "Courier New", monospace';
            ctx.fillText(ESTANTE_CONFIG.authorLabel, 257, 252);
            ctx.fillText('Clique no VERMELHO p/ GitHub', 257, 290);
          } else if (activeHoverId === 'copy') {
            ctx.fillText('> COPIAR LINK <', 257, 90);
            ctx.fillStyle = '#0c2921';
            ctx.font = '800 20px "Courier New", monospace';
            ctx.fillText('https://github.com/', 257, 170);
            ctx.fillText('GinzuM/BMO', 257, 202);
            roundRectPath(ctx, 112, 240, 290, 48, 10);
            ctx.fillStyle = '#1e3a8a';
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 18px "Courier New", monospace';
            ctx.fillText('[ CLIQUE P/ COPIAR LINK ]', 257, 271);
          }
        }
        ctx.restore();

        // Slot de cartucho + Botao Azul Superior
        roundRectPath(ctx, 68, 374, 266, 28, 8);
        ctx.fillStyle = '#143b31';
        ctx.fill();
        ctx.fillStyle = activeHoverId === 'quick_gh' ? '#60a5fa' : '#1d4ed8';
        ctx.beginPath(); ctx.arc(412, 388, 19, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = activeHoverId === 'quick_gh' ? '#ffffff' : '#0f2922';
        ctx.lineWidth = 4;
        ctx.stroke();

        // D-Pad Amarelo (Hover = Descricao)
        const dx = 136, dy = 488;
        ctx.fillStyle = activeHoverId === 'desc' ? '#fef08a' : '#facc15';
        ctx.strokeStyle = activeHoverId === 'desc' ? '#ffffff' : '#92400e';
        ctx.lineWidth = 4;
        roundRectPath(ctx, dx - 22, dy - 56, 44, 112, 7);
        ctx.fill(); ctx.stroke();
        roundRectPath(ctx, dx - 56, dy - 22, 112, 44, 7);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = activeHoverId === 'desc' ? '#fef08a' : '#facc15';
        ctx.fillRect(dx - 18, dy - 18, 36, 36);

        // Dois Botoes Azul-Marinho (Copiar Link)
        ctx.strokeStyle = activeHoverId === 'copy' ? '#ffffff' : '#0f2922';
        ctx.lineWidth = 3.5;
        roundRectPath(ctx, 82, 586, 74, 24, 9);
        ctx.fillStyle = activeHoverId === 'copy' ? '#2563eb' : '#1e3a8a';
        ctx.fill(); ctx.stroke();
        roundRectPath(ctx, 174, 586, 74, 24, 9);
        ctx.fill(); ctx.stroke();

        // Triangulo Ciano (Sobre)
        ctx.fillStyle = activeHoverId === 'info' ? '#a5f3fc' : '#22d3ee';
        ctx.strokeStyle = activeHoverId === 'info' ? '#ffffff' : '#0f2922';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(356, 428); ctx.lineTo(392, 486); ctx.lineTo(320, 486);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Circulo Verde (Stack)
        ctx.fillStyle = activeHoverId === 'stack' ? '#bbf7d0' : '#4ade80';
        ctx.strokeStyle = activeHoverId === 'stack' ? '#ffffff' : '#0f2922';
        ctx.beginPath(); ctx.arc(424, 520, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Botao Vermelho Grande (Abrir GitHub)
        ctx.fillStyle = activeHoverId === 'github' ? '#f87171' : '#ef4444';
        ctx.strokeStyle = activeHoverId === 'github' ? '#ffffff' : '#0f2922';
        ctx.lineWidth = activeHoverId === 'github' ? 5 : 4;
        ctx.beginPath(); ctx.arc(348, 562, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Legendas discretas dos controles
        ctx.fillStyle = '#0f2922';
        ctx.font = '800 13px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('DESC', dx, 564);
        ctx.fillText('LINK', 165, 628);
        ctx.fillText('GITHUB', 348, 620);

        ctx.restore();
        tex.needsUpdate = true;
        return;
      }

      // Capa padrao com descricao curta real no centro + botoes GitHub / Demo
      const grad = ctx.createLinearGradient(0, 0, 512, 680);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#050814');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 680);

      ctx.fillStyle = proj.color;
      ctx.fillRect(0, 0, 26, 680);

      ctx.strokeStyle = proj.color;
      ctx.lineWidth = 4;
      roundRectPath(ctx, 48, 38, 426, 604, 14);
      ctx.stroke();

      ctx.fillStyle = proj.color;
      ctx.font = '800 22px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(proj.githubUrl ? 'GITHUB // REPOSITORIO' : 'PROJETO // LOCAL', 74, 92);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
      ctx.fillText(proj.title, 74, 162);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 22px "Segoe UI", Arial, sans-serif';
      ctx.fillText(proj.subtitle, 74, 206);

      // Caixa central com descricao real do projeto
      roundRectPath(ctx, 74, 242, 374, 172, 12);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fill();
      ctx.strokeStyle = proj.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = proj.color;
      ctx.font = '800 15px "Courier New", monospace';
      ctx.fillText('SOBRE O PROJETO:', 94, 272);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 20px "Segoe UI", Arial, sans-serif';
      wrapCanvasText(ctx, proj.desc, 94, 306, 336, 28, 4);

      const hasLive = !!proj.liveUrl;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 20px "Courier New", monospace';
      ctx.fillText(proj.stack, 74, hasLive ? 442 : 456);

      const btn1Y = hasLive ? 464 : 490;
      const btn1H = hasLive ? 48 : 54;
      const isBtnHov = (activeHoverId === 'open_github');

      roundRectPath(ctx, 74, btn1Y, 374, btn1H, 10);
      ctx.textAlign = 'center';
      if (proj.githubUrl) {
        ctx.fillStyle = isBtnHov ? '#ffffff' : proj.color;
        ctx.fill();
        ctx.fillStyle = '#05070b';
        ctx.font = '900 21px "Courier New", monospace';
        ctx.fillText('[ ABRIR NO GITHUB ]', 261, btn1Y + (hasLive ? 31 : 35));
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.fill();
        ctx.strokeStyle = proj.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '800 19px "Courier New", monospace';
        ctx.fillText('[ ' + (proj.statusNote || 'EM BREVE NO GITHUB').toUpperCase() + ' ]', 261, btn1Y + (hasLive ? 31 : 35));
      }

      if (hasLive) {
        const isLiveHov = (activeHoverId === 'open_live');
        roundRectPath(ctx, 74, 524, 374, 48, 10);
        ctx.fillStyle = isLiveHov ? '#22d3ee' : 'rgba(34, 211, 238, 0.18)';
        ctx.fill();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = isLiveHov ? '#05070b' : '#67e8f9';
        ctx.font = '900 20px "Courier New", monospace';
        ctx.fillText('[ ACESSAR PROJETO ]', 261, 555);
      }

      ctx.fillStyle = '#64748b';
      ctx.font = '700 18px "Courier New", monospace';
      ctx.fillText(ESTANTE_CONFIG.authorLabel, 261, hasLive ? 612 : 590);

      ctx.restore();
      tex.needsUpdate = true;
    }

    draw(null);
    return { tex: tex, draw: draw };
  }

  function build(ctxApp) {
    const makeBox = window.GINZU.Utils.makeBox;
    const g = new THREE.Group();
    const entries = [];

    const woodMat = new THREE.MeshStandardMaterial({ color: ESTANTE_CONFIG.woodColor, roughness: 0.72 });
    const backMat = new THREE.MeshStandardMaterial({ color: ESTANTE_CONFIG.backColor, roughness: 0.90 });

    // Gabinete aberto (fundo recuado + laterais + tampo/base + 4 prateleiras)
    g.add(makeBox(2.25, 3.85, 0.08, backMat, 0, 1.925, -0.40));
    g.add(makeBox(0.12, 3.85, 0.88, woodMat, -1.08, 1.925, 0));
    g.add(makeBox(0.12, 3.85, 0.88, woodMat,  1.08, 1.925, 0));
    g.add(makeBox(2.28, 0.12, 0.90, woodMat, 0, 3.82, 0));
    g.add(makeBox(2.28, 0.16, 0.90, woodMat, 0, 0.08, 0));

    ESTANTE_CONFIG.shelfYs.forEach(function (sy) {
      g.add(makeBox(2.08, 0.08, 0.82, woodMat, 0, sy, 0));
    });

    // Fita de LED interna no topo
    g.add(makeBox(1.96, 0.04, 0.06, new THREE.MeshStandardMaterial({
      color: ESTANTE_CONFIG.topLedColor,
      emissive: ESTANTE_CONFIG.topLedColor,
      emissiveIntensity: 0.9
    }), 0, 3.74, 0.36));

    // Livros individuais dos projetos
    ESTANTE_CONFIG.projects.forEach(function (proj) {
      const sy = ESTANTE_CONFIG.shelfYs[proj.shelf] || 0.60;
      const bW = 0.22;
      const bH = 0.62;
      const bD = 0.50;

      const spineTex = createBookSpineTex(proj);
      const coverCtrl = createBookCoverController(proj);

      const spineMat = new THREE.MeshStandardMaterial({
        map: spineTex,
        emissive: new THREE.Color(proj.hex),
        emissiveIntensity: 0.18,
        roughness: 0.5
      });
      const coverMat = new THREE.MeshBasicMaterial({ map: coverCtrl.tex });
      const pageMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
      const backCovMat = new THREE.MeshStandardMaterial({ color: proj.hex, roughness: 0.65 });

      const mats = [coverMat, backCovMat, pageMat, pageMat, spineMat, pageMat];
      const bookMesh = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bD), mats);
      bookMesh.userData.bookId = proj.id;
      bookMesh.userData.skipPoiGlow = true;

      const bookPivot = new THREE.Group();
      const restPos = new THREE.Vector3(proj.slotX, sy + 0.04 + bH * 0.5, 0.10);
      bookPivot.position.copy(restPos);
      bookPivot.add(bookMesh);
      g.add(bookPivot);

      const entry = {
        proj: proj,
        pivot: bookPivot,
        mesh: bookMesh,
        spineMat: spineMat,
        coverCtrl: coverCtrl,
        restPos: restPos.clone(),
        curPos: restPos.clone(),
        curRotY: 0,
        curScale: 1
      };
      entries.push(entry);
      if (ctxApp.bookEntries) ctxApp.bookEntries.push(entry);
    });

    ctxApp.registerFurniture('estante', g);
    return {
      group: g,
      entries: entries,
      hitBmoButton: hitBmoButton,
      hitCoverZone: hitCoverZone
    };
  }

  window.GINZU.Objects.estante = {
    CONFIG: ESTANTE_CONFIG,
    hitBmoButton: hitBmoButton,
    hitCoverZone: hitCoverZone,
    build: build
  };
})();
