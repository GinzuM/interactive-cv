// Namespace global modular do projeto Ginzu's Room
window.GINZU = window.GINZU || {};
window.GINZU.Objects = window.GINZU.Objects || {};

window.GINZU.CONFIG = {
  // Titulo grandao renderizado em ASCII no topo da tela
  roomTitle: "GINZU'S ROOM",

  // Valores padrao travados do shader ASCII
  render: {
    cellSizeDefault: 4.5,
    cellSizeZoom: 3.5,
    brightness: 1.80,
    backgroundColor: 0x05070b
  },

  // Planta oficial travada em L (coordenadas X, Y, Z e rotacao Y em graus)
  layout: {
    estante:    { x: -4.40, y: 0.00, z:  3.15, rotY: 90 },
    computador: { x: -3.95, y: 0.00, z: -0.60, rotY: 90 },
    arara:      { x: -4.10, y: 0.00, z: -4.10, rotY: 45 },
    porta:      { x: -2.45, y: 0.00, z: -4.82, rotY:  0 },
    espelho:    { x: -0.35, y: 1.35, z: -4.82, rotY:  0 },
    diplomas:   { x: -4.82, y: 3.55, z: -0.60, rotY: 90 },
    janela:     { x:  2.25, y: 2.25, z: -4.80, rotY:  0 },
    cama:       { x:  2.75, y: 0.00, z: -2.75, rotY:  0 },
    tapete:     { x:  0.45, y: 0.00, z:  1.55, rotY:  0 }
  },

  // Metadados de interacao, brilho sutil e enquadramento da camera em 1a pessoa
  itemMeta: {
    estante: {
      isClickable: true,
      hasGlow: true,
      glowColor: 0xf59e0b,
      fpCamLocal: new THREE.Vector3(0.0, 2.02, 4.85),
      fpLookLocal: new THREE.Vector3(0.0, 1.92, 0.05),
      fpFov: 44
    },
    computador: {
      isClickable: true,
      hasGlow: true,
      glowColor: 0xa855f7,
      // Camera um pouco mais recuada e olhando levemente para baixo, para o
      // cubo magico e o Pyraminx no canto da mesa aparecerem inteiros no foco
      fpCamLocal: new THREE.Vector3(-0.08, 2.32, 2.30),
      fpLookLocal: new THREE.Vector3(-0.08, 2.24, -0.44),
      fpFov: 46
    },
    arara: {
      isClickable: true,
      hasGlow: true,
      glowColor: 0x22c55e,
      fpCamLocal: new THREE.Vector3(0.0, 2.02, 4.35),
      fpLookLocal: new THREE.Vector3(0.0, 1.95, 0.0),
      fpFov: 44
    },
    porta: {
      isClickable: false, // Apenas a lente do olho magico dentro da porta e clicavel
      hasGlow: false,
      glowColor: 0x38bdf8,
      fpCamLocal: new THREE.Vector3(0.0, 2.15, 0.30),
      fpLookLocal: new THREE.Vector3(0.0, 2.15, 0.14),
      fpFov: 36
    },
    espelho: {
      isClickable: true,
      hasGlow: true,
      glowColor: 0x38bdf8,
      fpCamLocal: new THREE.Vector3(0.0, 1.15, 3.30),
      fpLookLocal: new THREE.Vector3(0.0, 1.15, 0.05),
      fpFov: 45
    },
    diplomas: {
      isClickable: true,
      hasGlow: true,
      glowColor: 0xf59e0b,
      fpCamLocal: new THREE.Vector3(0.0, 0.0, 3.35),
      fpLookLocal: new THREE.Vector3(0.0, 0.0, 0.0),
      fpFov: 45
    },
    janela: {
      isClickable: true,
      hasGlow: true,
      glowColor: 0x38bdf8,
      fpCamLocal: new THREE.Vector3(0.0, 0.02, 3.25),
      fpLookLocal: new THREE.Vector3(0.0, 0.0, 0.0),
      fpFov: 45
    },
    cama:   { isClickable: false, hasGlow: false },
    tapete: { isClickable: false, hasGlow: false }
  }
};
