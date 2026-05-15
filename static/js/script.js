'use strict';

/* ─── State ──────────────────────────────────────────────────────────────── */
let resumeData = null;
let editMode   = false;

/* ─── API ────────────────────────────────────────────────────────────────── */
async function loadCurriculo() {
  try {
    const res = await fetch('/api/curriculo');
    if (!res.ok) throw new Error('Falha ao carregar dados');
    return await res.json();
  } catch (err) {
    showToast('Erro ao carregar o currículo.', 'error');
    return null;
  }
}

async function saveCurriculo(data) {
  const res = await fetch('/api/curriculo', {
    method:  'PUT',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Falha ao salvar');
  return res.json();
}

async function sendContact(payload) {
  const res = await fetch('/api/contato', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.erro || 'Erro no envio');
  return json;
}

/* ─── Render ─────────────────────────────────────────────────────────────── */
function render(data) {
  renderNavLogo(data);
  renderHero(data);
  renderAbout(data);
  renderExperience(data.experiencias);
  renderSkills(data.habilidades);
  renderProjects(data.projetos);
  renderEducation(data.educacao);
  renderContactInfo(data);
  renderFooter(data);
  setupRevealAnimations();
  setupSkillBarAnimations();
}

function renderNavLogo(data) {
  const initials = data.nome.split(' ').map(w => w[0]).slice(0, 2).join('');
  setText('nav-initials', initials);
  setText('nav-name', data.nome);
}

function renderHero(data) {
  setPath('nome',     data.nome);
  setPath('titulo',   data.titulo);
  setPath('subtitulo', data.subtitulo);
}

function renderAbout(data) {
  setPath('sobre',    data.sobre);
  setPath('email',    data.email);
  setPath('telefone', data.telefone);
  setPath('endereco', data.endereco);
  setPath('linkedin', data.linkedin);
  setPath('github',   data.github);
}

function renderExperience(list) {
  const container = document.getElementById('timeline-experiencia');
  if (!container) return;
  container.innerHTML = list.map((exp, i) => `
    <div class="timeline-item reveal">
      <div class="timeline-dot"><div class="timeline-dot-inner"></div></div>
      <div class="timeline-card">
        <div class="timeline-period" data-path="experiencias.${i}.periodo">${exp.periodo}</div>
        <div class="timeline-title"  data-path="experiencias.${i}.cargo">${exp.cargo}</div>
        <div class="timeline-sub"    data-path="experiencias.${i}.empresa">${exp.empresa}</div>
        <p   class="timeline-desc"   data-path="experiencias.${i}.descricao">${exp.descricao}</p>
      </div>
    </div>
  `).join('');
}

function renderSkills(list) {
  const container = document.getElementById('skills-grid');
  if (!container) return;
  container.innerHTML = list.map((sk, i) => `
    <div class="skill-item reveal">
      <div class="skill-header">
        <span class="skill-name" data-path="habilidades.${i}.nome">${sk.nome}</span>
        <span class="skill-percent" id="skill-pct-${i}">${sk.nivel}%</span>
      </div>
      <div class="skill-bar">
        <div class="skill-fill" id="skill-fill-${i}" data-target="${sk.nivel}"></div>
      </div>
      <input
        type="range" class="skill-range"
        min="0" max="100" value="${sk.nivel}"
        data-path="habilidades.${i}.nivel"
        data-index="${i}"
      >
    </div>
  `).join('');

  container.querySelectorAll('.skill-range').forEach(input => {
    input.addEventListener('input', e => {
      const idx = e.target.dataset.index;
      const val = e.target.value;
      const fill = document.getElementById(`skill-fill-${idx}`);
      const pct  = document.getElementById(`skill-pct-${idx}`);
      if (fill) fill.style.width = val + '%';
      if (pct)  pct.textContent  = val + '%';
    });
  });
}

function renderProjects(list) {
  const container = document.getElementById('projects-grid');
  if (!container) return;
  const icons = ['fa-rocket', 'fa-chart-line', 'fa-database', 'fa-code', 'fa-globe'];
  container.innerHTML = list.map((proj, i) => `
    <div class="project-card reveal">
      <div class="project-icon"><i class="fas ${icons[i % icons.length]}"></i></div>
      <div class="project-name" data-path="projetos.${i}.nome">${proj.nome}</div>
      <p   class="project-desc" data-path="projetos.${i}.descricao">${proj.descricao}</p>
      <div class="project-tags">
        ${proj.tecnologias.map(t => `<span class="project-tag">${t}</span>`).join('')}
      </div>
      <a href="${proj.link}" class="project-link">
        Ver projeto <i class="fas fa-arrow-right"></i>
      </a>
    </div>
  `).join('');
}

function renderEducation(list) {
  const container = document.getElementById('timeline-educacao');
  if (!container) return;
  container.innerHTML = list.map((edu, i) => `
    <div class="timeline-item reveal">
      <div class="timeline-dot"><div class="timeline-dot-inner"></div></div>
      <div class="timeline-card">
        <div class="timeline-period" data-path="educacao.${i}.periodo">${edu.periodo}</div>
        <div class="timeline-title"  data-path="educacao.${i}.titulo">${edu.titulo}</div>
        <div class="timeline-sub"    data-path="educacao.${i}.instituicao">${edu.instituicao}</div>
        <p   class="timeline-desc"   data-path="educacao.${i}.descricao">${edu.descricao}</p>
      </div>
    </div>
  `).join('');
}

function renderContactInfo(data) {
  setText('contact-email',    data.email);
  setText('contact-phone',    data.telefone);
  setText('contact-location', data.endereco);
}

function renderFooter(data) {
  setText('footer-name', data.nome);
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function setPath(path, value) {
  const el = document.querySelector(`[data-path="${path}"]`);
  if (el) el.textContent = value;
}

/* ─── Edit Mode ──────────────────────────────────────────────────────────── */
function setupEditMode() {
  const fab    = document.getElementById('edit-fab');
  const panel  = document.getElementById('edit-panel');
  const btnSave   = document.getElementById('btn-save');
  const btnCancel = document.getElementById('btn-cancel');
  const icon   = document.getElementById('edit-icon');

  fab.addEventListener('click', () => {
    editMode ? disableEditing() : enableEditing();
  });

  btnSave.addEventListener('click', async () => {
    const newData = collectEdits();
    btnSave.disabled = true;
    btnSave.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando…';
    try {
      await saveCurriculo(newData);
      resumeData = newData;
      showToast('Currículo salvo com sucesso!', 'success');
      disableEditing();
    } catch {
      showToast('Erro ao salvar. Tente novamente.', 'error');
    } finally {
      btnSave.disabled = false;
      btnSave.innerHTML = '<i class="fas fa-save"></i> Salvar Alterações';
    }
  });

  btnCancel.addEventListener('click', () => {
    render(resumeData);
    disableEditing();
    setupRevealAnimations();
  });

  function enableEditing() {
    editMode = true;
    fab.classList.add('active');
    icon.className = 'fas fa-times';
    panel.classList.add('visible');
    document.querySelectorAll('[data-path]').forEach(el => {
      if (el.tagName !== 'INPUT') el.contentEditable = 'true';
    });
    document.querySelectorAll('.skill-range').forEach(r => r.style.display = 'block');
  }

  function disableEditing() {
    editMode = false;
    fab.classList.remove('active');
    icon.className = 'fas fa-pen';
    panel.classList.remove('visible');
    document.querySelectorAll('[data-path]').forEach(el => {
      if (el.tagName !== 'INPUT') el.removeAttribute('contenteditable');
    });
    document.querySelectorAll('.skill-range').forEach(r => r.style.display = 'none');
  }
}

function collectEdits() {
  const data = JSON.parse(JSON.stringify(resumeData));

  document.querySelectorAll('[data-path]').forEach(el => {
    const parts = el.dataset.path.split('.');
    let obj = data;
    for (let i = 0; i < parts.length - 1; i++) {
      const key = isNaN(parts[i]) ? parts[i] : Number(parts[i]);
      obj = obj[key];
    }
    const last = parts[parts.length - 1];
    if (el.tagName === 'INPUT' && el.type === 'range') {
      obj[last] = Number(el.value);
    } else {
      obj[last] = el.innerText.trim();
    }
  });

  return data;
}

/* ─── Contact Form ───────────────────────────────────────────────────────── */
function setupContactForm() {
  const form    = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  const submit  = document.getElementById('form-submit');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      nome:     document.getElementById('form-nome').value.trim(),
      email:    document.getElementById('form-email').value.trim(),
      assunto:  document.getElementById('form-assunto').value.trim(),
      mensagem: document.getElementById('form-mensagem').value.trim(),
    };

    submit.disabled = true;
    submit.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Enviando…</span>';

    try {
      await sendContact(payload);
      form.style.display    = 'none';
      success.classList.add('visible');
    } catch (err) {
      showToast(err.message || 'Erro ao enviar mensagem.', 'error');
    } finally {
      submit.disabled = false;
      submit.innerHTML = '<i class="fas fa-paper-plane"></i><span>Enviar Mensagem</span>';
    }
  });
}

function validateForm() {
  let valid = true;
  const fields = [
    { id: 'form-nome',     errId: 'err-nome',     msg: 'Nome obrigatório.' },
    { id: 'form-email',    errId: 'err-email',    msg: 'Email válido obrigatório.' },
    { id: 'form-mensagem', errId: 'err-mensagem', msg: 'Mensagem obrigatória.' },
  ];

  fields.forEach(({ id, errId, msg }) => {
    const input = document.getElementById(id);
    const err   = document.getElementById(errId);
    const val   = input ? input.value.trim() : '';
    const isEmail = id === 'form-email';
    const ok  = isEmail ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) : val.length > 0;

    if (input) input.classList.toggle('error', !ok);
    if (err)   err.classList.toggle('visible', !ok);
    if (!ok)   valid = false;
  });

  return valid;
}

/* ─── Scroll & Nav ───────────────────────────────────────────────────────── */
function setupScrollBehavior() {
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
        closeMobileMenu();
      }
    });
  });
}

function setupMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', open);
  });
}

function closeMobileMenu() {
  document.getElementById('mobile-menu')?.classList.remove('open');
  document.getElementById('hamburger')?.classList.remove('open');
}

/* ─── Reveal Animations ──────────────────────────────────────────────────── */
function setupRevealAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.section .reveal, .section-alt .reveal, .section-dark .reveal')
    .forEach(el => observer.observe(el));
}

function setupSkillBarAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.skill-fill').forEach(fill => {
          const target = fill.dataset.target;
          if (target) fill.style.width = target + '%';
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.30 });

  const grid = document.getElementById('skills-grid');
  if (grid) observer.observe(grid);
}

/* ─── Toast ──────────────────────────────────────────────────────────────── */
let toastTimer = null;

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const icon  = document.getElementById('toast-icon');
  const msg   = document.getElementById('toast-message');
  if (!toast) return;

  icon.className = type === 'success'
    ? 'toast-icon fas fa-check-circle'
    : 'toast-icon fas fa-exclamation-circle';

  msg.textContent = message;
  toast.className = `toast ${type}`;

  requestAnimationFrame(() => toast.classList.add('show'));

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
}

/* ─── Init ───────────────────────────────────────────────────────────────── */
async function init() {
  resumeData = await loadCurriculo();
  if (resumeData) render(resumeData);
  setupContactForm();
  setupScrollBehavior();
  setupMobileMenu();
  setupEditMode();
}

document.addEventListener('DOMContentLoaded', init);
