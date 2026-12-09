# Ginzu's Room — Interactive CV 3D (ASCII)

Curriculo e portfolio pessoal interativo em um quarto isometrico 3D renderizado em tempo real com shader WebGL ASCII (Three.js + GLSL), zoom em primeira pessoa e revelacao seletiva em 3D limpo.

## Estrutura Modular
- `index.html` — Entrada principal
- `css/style.css` — Layout fullscreen e vinheta do olho magico
- `js/data.js` — Coordenadas da planta em L, titulo e parametros do render ASCII
- `js/utils.js` — Utilitarios de geometria, canvas, atlas ASCII e titulo
- `js/ps1-avatar.js` — Shader PS1 e busto 3D (espelho + olho magico)
- `js/objects/` — Um modulo independente por objeto (`quarto.js`, `tapete.js`, `cama.js`, `janela.js`, `porta.js`, `espelho.js`, `diplomas.js`, `arara.js`, `computador.js`, `estante.js`)
- `js/main.js` — Motor 3D, shader ASCII, camera e interacoes
- `assets/` — Pintura `starry-night-1093721_1280.jpg` para a janela

## Rodar localmente

    python3 -m http.server 8080

Abra `http://localhost:8080` no navegador.
