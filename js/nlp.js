export function normalizarPalavra(valor) {
  return String(valor)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'-]/g, '');
}

export function formatarPalavra(valor) {
  const t = String(valor).trim().toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function gerarRaizPtBr(p) {
  if (p.length <= 3) return p;
  if (/(oes|aes|aos)$/.test(p) && p.length > 5) return p.replace(/(oes|aes|aos)$/, 'ao');
  if (/is$/.test(p) && p.length > 4) return p.replace(/is$/, 'l');
  if (/(r|z|s)es$/.test(p) && p.length > 4) return p.slice(0, -2);
  if (/[^su]s$/.test(p)) return p.slice(0, -1);
  return p;
}

export function distanciaDamerau(a, b) {
  const m = a.length, n = b.length;
  if (a === b) return 0;
  if (!m) return n;
  if (!n) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + custo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + custo);
      }
    }
  }
  return dp[m][n];
}

/**
 * Agrupa uma lista de respostas brutas e calcula o peso logarítmico (0 a 1).
 */
export function consolidarPalavras(respostas) {
  const grupos = new Map(); // chave -> { total, variantes: Map }

  for (const r of respostas) {
    const raiz = gerarRaizPtBr(r.resposta_normalizada);
    let chaveAlvo = raiz;

    if (!grupos.has(raiz)) {
      for (const chaveExistente of grupos.keys()) {
        const maior = Math.max(chaveExistente.length, raiz.length);
        const menor = Math.min(chaveExistente.length, raiz.length);
        if (menor < 4) continue;
        if (menor < 6 && chaveExistente[0] !== raiz[0]) continue;

        const dist = distanciaDamerau(chaveExistente, raiz);
        const limite = maior >= 9 ? 2 : 1;
        if (dist <= limite && (1 - dist / maior) >= 0.80) {
          chaveAlvo = chaveExistente;
          break;
        }
      }
    }

    if (!grupos.has(chaveAlvo)) {
      grupos.set(chaveAlvo, { total: 0, variantes: new Map() });
    }
    const g = grupos.get(chaveAlvo);
    g.total++;
    g.variantes.set(r.resposta_exibida, (g.variantes.get(r.resposta_exibida) || 0) + 1);
  }

  const lista = Array.from(grupos.values()).map((info) => {
    // Escolhe a grafia mais votada (ex: "Inovação" vence "Inovacao")
    const melhorTexto = Array.from(info.variantes.entries())
      .sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0][0];
    return { texto: melhorTexto, quantidade: info.total };
  }).sort((a, b) => b.quantidade - a.quantidade || a.texto.localeCompare(b.texto));

  if (!lista.length) return [];

  const logMax = Math.log(lista[0].quantidade + 1);
  const logMin = Math.log(lista[lista.length - 1].quantidade + 1);

  return lista.map((item) => ({
    ...item,
    peso: logMax === logMin ? 1 : Number(((Math.log(item.quantidade + 1) - logMin) / (logMax - logMin)).toFixed(3))
  }));
}