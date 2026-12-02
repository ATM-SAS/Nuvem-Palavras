import { supabase } from './supabase.js';
import { normalizarPalavra, formatarPalavra, gerarRaizPtBr } from './nlp.js';

const params = new URLSearchParams(window.location.search);
const formularioId = params.get('id');
const submissaoId = crypto.randomUUID();

const tituloEl = document.getElementById('tituloForm');
const descEl = document.getElementById('descForm');
const msgEl = document.getElementById('msgForm');
const formEl = document.getElementById('formRespostas');
const containerPerguntas = document.getElementById('containerPerguntas');

let perguntasLista = [];

function mostrarMsg(texto, tipo) {
  msgEl.textContent = texto;
  msgEl.className = `msg ${tipo}`;
}

function validarPalavra(valor) {
  const p = String(valor || '').trim();
  if (p.length < 2 || p.length > 30) throw new Error('Cada resposta deve ter entre 2 e 30 letras.');
  if (/\s/.test(p)) throw new Error('Digite apenas uma palavra por campo.');
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ'-]+$/.test(p)) throw new Error('Use apenas letras.');
  return p;
}

async function iniciar() {
  if (!formularioId) {
    tituloEl.textContent = 'Link inválido';
    return mostrarMsg('Nenhum formulário foi especificado na URL.', 'erro');
  }

  const { data: form, error } = await supabase
    .from('formularios')
    .select('id, titulo, descricao, status')
    .eq('id', formularioId)
    .single();

  if (error || !form) {
    tituloEl.textContent = 'Formulário não encontrado';
    return;
  }

  tituloEl.textContent = form.titulo;
  descEl.textContent = form.descricao || 'Responda com apenas uma palavra em cada campo.';

  if (form.status !== 'ABERTO') {
    return mostrarMsg('Este formulário está encerrado para novas respostas.', 'erro');
  }

  const { data: perguntas } = await supabase
    .from('perguntas')
    .select('id, ordem, texto')
    .eq('formulario_id', formularioId)
    .order('ordem');

  perguntasLista = perguntas || [];
  containerPerguntas.innerHTML = perguntasLista.map((p) => `
    <div style="margin-bottom: 16px;">
      <label for="p_${p.id}">${p.ordem}. ${p.texto}</label>
      <input type="text" id="p_${p.id}" data-pergunta-id="${p.id}" maxlength="30" required placeholder="Digite uma palavra">
    </div>
  `).join('');

  formEl.style.display = 'block';
}

formEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('btnEnviar');
  btn.disabled = true;

  try {
    const linhas = perguntasLista.map((p) => {
      const input = document.getElementById(`p_${p.id}`);
      const original = validarPalavra(input.value);
      const normalizada = normalizarPalavra(original);
      return {
        formulario_id: formularioId,
        pergunta_id: p.id,
        submissao_id: submissaoId,
        resposta_original: original,
        resposta_normalizada: normalizada,
        resposta_exibida: formatarPalavra(original),
        grupo_chave: gerarRaizPtBr(normalizada)
      };
    });

    const { error } = await supabase.from('respostas').insert(linhas);
    if (error && error.code !== '23505') throw error; // 23505 = já enviado (idempotência)

    formEl.style.display = 'none';
    mostrarMsg('Respostas enviadas com sucesso! Obrigado por participar.', 'sucesso');
  } catch (err) {
    mostrarMsg(err.message || 'Erro ao enviar respostas.', 'erro');
    btn.disabled = false;
  }
});

iniciar();