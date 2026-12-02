import { supabase } from './supabase.js';
import QRCode from 'https://esm.sh/qrcode@1.5.4';

const formCriar = document.getElementById('formCriar');
const listaPerguntasInput = document.getElementById('listaPerguntasInput');
const btnAddPergunta = document.getElementById('btnAddPergunta');
const listaFormularios = document.getElementById('listaFormularios');
const msgAdmin = document.getElementById('msgAdmin');

function mostrarMsg(texto, tipo = 'sucesso') {
  msgAdmin.textContent = texto;
  msgAdmin.className = `msg ${tipo}`;
  setTimeout(() => { msgAdmin.className = 'msg'; }, 4000);
}

function atualizarPlaceholders() {
  const inputs = listaPerguntasInput.querySelectorAll('.input-pergunta');
  inputs.forEach((input, index) => {
    if (index > 0) input.placeholder = `Pergunta ${index + 1}`;
  });
}

btnAddPergunta.addEventListener('click', () => {
  const total = listaPerguntasInput.querySelectorAll('.input-pergunta').length;
  if (total >= 20) return mostrarMsg('Limite máximo de 20 perguntas.', 'erro');

  const wrapper = document.createElement('div');
  wrapper.className = 'pergunta-item';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'input-pergunta';
  input.maxLength = 240;
  input.required = true;
  input.placeholder = `Pergunta ${total + 1}`;

  const btnRemover = document.createElement('button');
  btnRemover.type = 'button';
  btnRemover.className = 'btn-remover-pergunta';
  btnRemover.title = 'Remover pergunta';
  btnRemover.textContent = '✕';
  btnRemover.addEventListener('click', () => {
    wrapper.remove();
    atualizarPlaceholders();
  });

  wrapper.appendChild(input);
  wrapper.appendChild(btnRemover);
  listaPerguntasInput.appendChild(wrapper);
  input.focus();
});

formCriar.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('btnCriar');
  btn.disabled = true;

  try {
    const titulo = document.getElementById('titulo').value.trim();
    const descricao = document.getElementById('descricao').value.trim();
    const perguntas = Array.from(document.querySelectorAll('.input-pergunta'))
      .map((el) => el.value.trim())
      .filter(Boolean);

    if (!titulo || !perguntas.length) throw new Error('Preencha o título e ao menos uma pergunta.');

    const { data: form, error: errForm } = await supabase
      .from('formularios')
      .insert([{ titulo, descricao, status: 'ABERTO' }])
      .select()
      .single();
    if (errForm) throw errForm;

    const linhasPerguntas = perguntas.map((texto, idx) => ({
      formulario_id: form.id,
      ordem: idx + 1,
      texto
    }));
    const { error: errPerg } = await supabase.from('perguntas').insert(linhasPerguntas);
    if (errPerg) throw errPerg;

    formCriar.reset();
    listaPerguntasInput.innerHTML = `<input type="text" class="input-pergunta" maxlength="240" required placeholder="Pergunta 1: Em uma palavra, o que espera hoje?">`;
    mostrarMsg('Formulário criado com sucesso!');
    carregarFormularios();
  } catch (err) {
    mostrarMsg(err.message || 'Erro ao criar formulário.', 'erro');
  } finally {
    btn.disabled = false;
  }
});

async function carregarFormularios() {
  const { data, error } = await supabase
    .from('formularios')
    .select('id, titulo, status, criado_em')
    .order('criado_em', { ascending: false });

  if (error) {
    listaFormularios.innerHTML = `<p class="muted">Erro ao carregar: ${error.message}</p>`;
    return;
  }
  if (!data.length) {
    listaFormularios.innerHTML = `<p class="muted">Nenhum formulário criado ainda.</p>`;
    return;
  }

  const base = window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
  listaFormularios.innerHTML = data.map((f) => {
    const aberto = f.status === 'ABERTO';
    const linkForm = `${base}form.html?id=${f.id}`;
    const linkPainel = `${base}painel.html?id=${f.id}`;
    return `
      <div class="card" style="margin-bottom: 12px; padding: 16px;">
        <div class="between" style="margin-bottom: 12px;">
          <strong>${f.titulo}</strong>
          <span class="badge ${aberto ? 'aberto' : 'encerrado'}">${f.status}</span>
        </div>
        <div class="row">
          <button class="btn btn-secondary" onclick="navigator.clipboard.writeText('${linkForm}')">Copiar Link Público</button>
          <button class="btn btn-secondary btn-qr" data-url="${linkForm}" data-titulo="${f.titulo}">QR Code</button>
          <a class="btn btn-secondary" href="${linkPainel}" target="_blank">Abrir Telão</a>
          <button class="btn ${aberto ? 'btn-danger' : 'btn-success'}" data-id="${f.id}" data-status="${aberto ? 'ENCERRADO' : 'ABERTO'}">
            ${aberto ? 'Encerrar' : 'Reabrir'}
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Alternar status (Aberto / Encerrado)
  listaFormularios.querySelectorAll('button[data-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await supabase
        .from('formularios')
        .update({ status: btn.dataset.status })
        .eq('id', btn.dataset.id);
      carregarFormularios();
    });
  });

  // Abrir Modal de QR Code
  const modalQr = document.getElementById('modalQr');
  const qrImg = document.getElementById('qrImg');
  const qrTitulo = document.getElementById('qrTitulo');
  const btnBaixarQr = document.getElementById('btnBaixarQr');

  if (modalQr) {
    listaFormularios.querySelectorAll('.btn-qr').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const dataUrl = await QRCode.toDataURL(btn.dataset.url, { width: 300, margin: 2 });
        qrTitulo.textContent = btn.dataset.titulo;
        qrImg.src = dataUrl;
        btnBaixarQr.href = dataUrl;
        modalQr.classList.add('ativo');
      });
    });

    document.getElementById('btnFecharQr').onclick = () => modalQr.classList.remove('ativo');
    modalQr.onclick = (e) => { if (e.target === modalQr) modalQr.classList.remove('ativo'); };
  }
}

carregarFormularios();
