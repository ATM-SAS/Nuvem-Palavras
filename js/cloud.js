const PALETA = ['#818cf8', '#38bdf8', '#34d399', '#f472b6', '#fbbf24', '#a78bfa', '#fb7185'];
const measureCtx = document.createElement('canvas').getContext('2d');

function medirTexto(texto, fontSize, fontWeight) {
  measureCtx.font = `${fontWeight} ${fontSize}px Inter, system-ui, sans-serif`;
  return { w: measureCtx.measureText(texto).width + 16, h: fontSize * 1.15 };
}

function colide(a, b) {
  return !(
    a.x + a.w / 2 < b.x - b.w / 2 ||
    a.x - a.w / 2 > b.x + b.w / 2 ||
    a.y + a.h / 2 < b.y - b.h / 2 ||
    a.y - a.h / 2 > b.y + b.h / 2
  );
}

export function renderizarNuvem(palavras) {
  const svg = document.getElementById('cloudSvg');
  const tooltip = document.getElementById('tooltip');
  const W = 1200, H = 650;
  const cx = W / 2, cy = H / 2;

  svg.innerHTML = '';
  if (!palavras || !palavras.length) return;

  const lista = palavras.slice(0, 65);
  const ocupadas = [];

  lista.forEach((item, idx) => {
    const peso = typeof item.peso === 'number' ? item.peso : 0.5;
    const fontSize = Math.round(18 + peso * 64);
    const fontWeight = peso > 0.65 ? 800 : peso > 0.3 ? 600 : 500;
    const cor = idx === 0 ? '#ffffff' : PALETA[idx % PALETA.length];
    const opacidade = (0.62 + peso * 0.38).toFixed(2);

    const dim = medirTexto(item.texto, fontSize, fontWeight);
    let colocado = null;

    for (let t = 0; t < 450; t += 0.28) {
      const x = cx + (1.65 * t * 3.2) * Math.cos(t);
      const y = cy + (t * 3.2) * Math.sin(t);
      const candidato = { x, y, w: dim.w, h: dim.h };

      const dentro =
        x - dim.w / 2 > 24 && x + dim.w / 2 < W - 24 &&
        y - dim.h / 2 > 24 && y + dim.h / 2 < H - 24;

      if (!dentro) continue;
      if (!ocupadas.some((box) => colide(candidato, box))) {
        colocado = candidato;
        ocupadas.push(candidato);
        break;
      }
    }

    if (!colocado) return;

    const textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    textEl.setAttribute('x', colocado.x.toFixed(1));
    textEl.setAttribute('y', colocado.y.toFixed(1));
    textEl.setAttribute('text-anchor', 'middle');
    textEl.setAttribute('dominant-baseline', 'central');
    textEl.setAttribute('font-size', fontSize);
    textEl.setAttribute('font-weight', fontWeight);
    textEl.setAttribute('fill', cor);
    textEl.setAttribute('fill-opacity', opacidade);
    textEl.setAttribute('class', 'word-node');
    textEl.textContent = item.texto;

    textEl.addEventListener('mousemove', (e) => {
      tooltip.textContent = `${item.texto}: ${item.quantidade} ${item.quantidade === 1 ? 'voto' : 'votos'}`;
      tooltip.style.left = `${e.clientX}px`;
      tooltip.style.top = `${e.clientY}px`;
      tooltip.style.opacity = '1';
    });
    textEl.addEventListener('mouseleave', () => { tooltip.style.opacity = '0'; });

    svg.appendChild(textEl);
  });
}