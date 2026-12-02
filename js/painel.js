import { supabase } from './supabase.js';
import { consolidarPalavras } from './nlp.js';
import { renderizarNuvem } from './cloud.js';

const params = new URLSearchParams(window.location.search);
const formularioId = params.get('id');

let respostasEmMemoria = [];
let perguntaAtualId = null;

async function iniciarPainel() {
  if (!formularioId) return;

  // 1. Carrega perguntas e respostas iniciais em paralelo
  const [resPerguntas, resRespostas] = await Promise.all([
    supabase.from('perguntas').select('*').eq('formulario_id', formularioId).order('ordem'),
    supabase.from('respostas').select('pergunta_id, resposta_normalizada, resposta_exibida').eq('formulario_id', formularioId)
  ]);

  if (!resPerguntas.data?.length) return;

  const primeira = resPerguntas.data[0];
  perguntaAtualId = primeira.id;
  document.getElementById('tituloPergunta').textContent = primeira.texto;

  respostasEmMemoria = resRespostas.data || [];
  atualizarTela();

  // 2. Escuta novas respostas em TEMPO REAL (WebSocket)
  supabase
    .channel(`painel-${formularioId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'respostas', filter: `formulario_id=eq.${formularioId}` },
      (payload) => {
        respostasEmMemoria.push(payload.new);
        atualizarTela();
      }
    )
    .subscribe();
}

function atualizarTela() {
  const filtradas = respostasEmMemoria.filter((r) => r.pergunta_id === perguntaAtualId);
  const palavras = consolidarPalavras(filtradas);
  document.getElementById('contadorEnvios').textContent = `${filtradas.length} respostas`;
  renderizarNuvem(palavras);
}

iniciarPainel();