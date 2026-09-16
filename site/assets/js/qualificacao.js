// Formulário de qualificação por serviço. Nenhum CTA vai direto ao WhatsApp:
// o lead responde o questionário e a mensagem pré-preenchida segue com o contexto.
(function () {
  const config = window.QUALIFICACAO_CONFIG;
  if (!config || !config.questoes) return;

  const params = new URLSearchParams(window.location.search);
  const propertySlug = params.get('imovel');
  const action = params.get('acao');
  const property = (window.QUALIFICACAO_IMOVEIS || {})[propertySlug];
  const propertyUrl = property ? `${property.url}${property.url.endsWith('/') ? '' : '/'}` : '';

  const contactStart = {
    id: 'contact_start',
    titulo: 'Para começar, qual seu nome e WhatsApp?',
    ajuda: 'Assim já conseguimos continuar o atendimento com você no WhatsApp.',
    tipo: 'contact_start',
    obrigatoria: true,
    campos: [
      { id: 'name', rotulo: 'Nome', tipo: 'text', autocomplete: 'name' },
      {
        id: 'country_code', rotulo: 'DDI', tipo: 'select',
        opcoes: [
          { valor: '55', rotulo: 'Brasil +55' },
          { valor: '1', rotulo: 'EUA/Canadá +1' },
          { valor: '54', rotulo: 'Argentina +54' },
          { valor: '591', rotulo: 'Bolívia +591' },
          { valor: '56', rotulo: 'Chile +56' },
          { valor: '57', rotulo: 'Colômbia +57' },
          { valor: '506', rotulo: 'Costa Rica +506' },
          { valor: '53', rotulo: 'Cuba +53' },
          { valor: '593', rotulo: 'Equador +593' },
          { valor: '503', rotulo: 'El Salvador +503' },
          { valor: '502', rotulo: 'Guatemala +502' },
          { valor: '504', rotulo: 'Honduras +504' },
          { valor: '52', rotulo: 'México +52' },
          { valor: '505', rotulo: 'Nicarágua +505' },
          { valor: '507', rotulo: 'Panamá +507' },
          { valor: '595', rotulo: 'Paraguai +595' },
          { valor: '51', rotulo: 'Peru +51' },
          { valor: '598', rotulo: 'Uruguai +598' },
          { valor: '58', rotulo: 'Venezuela +58' },
          { valor: '351', rotulo: 'Portugal +351' },
          { valor: '44', rotulo: 'Reino Unido +44' },
          { valor: '34', rotulo: 'Espanha +34' },
          { valor: '39', rotulo: 'Itália +39' },
          { valor: '33', rotulo: 'França +33' },
          { valor: '49', rotulo: 'Alemanha +49' },
          { valor: '353', rotulo: 'Irlanda +353' },
          { valor: '31', rotulo: 'Holanda +31' },
          { valor: '32', rotulo: 'Bélgica +32' },
          { valor: '41', rotulo: 'Suíça +41' },
          { valor: '43', rotulo: 'Áustria +43' },
          { valor: '46', rotulo: 'Suécia +46' },
          { valor: '47', rotulo: 'Noruega +47' },
          { valor: '45', rotulo: 'Dinamarca +45' },
          { valor: '358', rotulo: 'Finlândia +358' },
          { valor: '48', rotulo: 'Polônia +48' },
          { valor: '420', rotulo: 'República Tcheca +420' },
          { valor: '36', rotulo: 'Hungria +36' },
          { valor: '30', rotulo: 'Grécia +30' },
          { valor: '40', rotulo: 'Romênia +40' },
          { valor: '380', rotulo: 'Ucrânia +380' },
          { valor: '90', rotulo: 'Turquia +90' },
          { valor: '244', rotulo: 'Angola +244' },
          { valor: '258', rotulo: 'Moçambique +258' },
          { valor: '27', rotulo: 'África do Sul +27' },
          { valor: '238', rotulo: 'Cabo Verde +238' },
          { valor: '212', rotulo: 'Marrocos +212' },
          { valor: '20', rotulo: 'Egito +20' },
          { valor: '234', rotulo: 'Nigéria +234' },
          { valor: '81', rotulo: 'Japão +81' }
        ]
      },
      { id: 'phone', rotulo: 'WhatsApp', tipo: 'tel', autocomplete: 'tel', placeholder: '(11) 99999-9999' }
    ]
  };
  const emailConsent = {
    id: 'email_consent',
    titulo: 'Para finalizar, quer deixar seu e-mail?',
    ajuda: 'O e-mail é opcional. Usamos apenas para o atendimento e, quando autorizado, para comunicações futuras.',
    tipo: 'email_consent',
    obrigatoria: true,
    campos: [{ id: 'email', rotulo: 'E-mail opcional', tipo: 'email', autocomplete: 'email' }],
  };
  const questions = [contactStart, ...config.questoes, emailConsent];

  const state = { currentStep: 0, answers: {}, contact: { country_code: '55' }, utm: {}, lastPayload: null };
  const quizBody = document.getElementById('quizBody');
  const quizFoot = document.getElementById('quizFoot');
  const resultPanel = document.getElementById('resultPanel');
  const progressText = document.getElementById('progressText');
  const progressPercent = document.getElementById('progressPercent');
  const progressBar = document.getElementById('progressBar');
  const backButton = document.getElementById('backButton');
  const nextButton = document.getElementById('nextButton');

  function init() {
    state.utm = getAttribution();
    if (property) {
      const eyebrow = document.getElementById('qualifyEyebrow');
      const headline = document.getElementById('qualifyHeadline');
      if (eyebrow) eyebrow.textContent = `${property.tipo} · ${property.bairro}`;
      if (headline) headline.innerHTML = `Sobre <em>${escapeHtml(property.titulo)}</em>`;
    }
    backButton.addEventListener('click', goBack);
    nextButton.addEventListener('click', goNext);
    renderStep();
  }

  function getAttribution() {
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
    const data = keys.reduce((acc, key) => { acc[key] = params.get(key) || ''; return acc; }, {});
    data.landing_page = window.location.href;
    data.source_page = window.location.pathname;
    data.referrer = document.referrer || '';
    data.user_agent = navigator.userAgent || '';
    return data;
  }

  function renderStep() {
    const question = questions[state.currentStep];
    const percent = Math.round((state.currentStep / questions.length) * 100);
    progressText.textContent = `Pergunta ${state.currentStep + 1} de ${questions.length}`;
    progressPercent.textContent = `${percent}%`;
    progressBar.style.width = `${percent}%`;
    resultPanel.classList.remove('is-visible');
    quizBody.classList.remove('hidden');
    quizFoot.classList.remove('hidden');
    backButton.disabled = false;
    backButton.textContent = state.currentStep === 0 ? 'Voltar ao site' : 'Voltar';
    nextButton.textContent = state.currentStep === questions.length - 1 ? 'Continuar no WhatsApp' : 'Continuar';
    quizBody.innerHTML = `<h2 class="step-title">${question.titulo}</h2><p class="step-help">${question.ajuda}</p>${renderQuestion(question)}<div class="error-box" id="errorBox" role="alert"></div>`;
    bindQuestion(question);
    updateSelectionStyles();
  }

  function renderQuestion(question) {
    if (question.tipo === 'contact_start' || question.tipo === 'email_consent') return renderFields(question);
    if (question.tipo === 'texto') {
      const value = state.answers[question.id] || '';
      return `<div class="form-field"><label for="${question.id}">${question.rotulo}</label><input id="${question.id}" name="${question.id}" type="text" value="${escapeHtml(value)}" placeholder="${escapeHtml(question.placeholder || '')}" autocomplete="off" /></div>`;
    }
    const selected = state.answers[question.id] || '';
    return `<div class="options" role="group" aria-label="${question.titulo}">${question.opcoes.map((option) => {
      const checked = selected === option.valor;
      return `<label class="option"><input type="radio" name="${question.id}" value="${option.valor}" ${checked ? 'checked' : ''} /><span><span class="option-title">${option.rotulo}</span><span class="option-desc">${option.descricao}</span></span></label>`;
    }).join('')}</div>`;
  }

  function renderFields(question) {
    return `<div class="field-grid">${question.campos.map((field) => {
      if (field.tipo === 'select') {
        return `<div class="form-field form-field-${field.id}"><label for="${field.id}">${field.rotulo}</label><select id="${field.id}" name="${field.id}">${field.opcoes.map((option) => `<option value="${option.valor}" ${(state.contact[field.id] || '55') === option.valor ? 'selected' : ''}>${option.rotulo}</option>`).join('')}</select></div>`;
      }
      return `<div class="form-field form-field-${field.id}"><label for="${field.id}">${field.rotulo}</label><input id="${field.id}" name="${field.id}" type="${field.tipo}" value="${escapeHtml(state.contact[field.id] || '')}" ${field.autocomplete ? `autocomplete="${field.autocomplete}"` : ''} ${field.placeholder ? `placeholder="${field.placeholder}"` : ''} /></div>`;
    }).join('')}${question.tipo === 'email_consent' ? renderConsent() : ''}</div>`;
  }

  function renderConsent() {
    return `<div class="consent-list"><label class="checkbox-line"><input type="checkbox" id="consentContact" ${state.contact.consentContact ? 'checked' : ''} /><span><strong>Obrigatório:</strong> autorizo a Natalia Heiderich a armazenar meus dados e entrar em contato para responder minha solicitação.</span></label><label class="checkbox-line"><input type="checkbox" id="consentPrivacy" ${state.contact.consentPrivacy ? 'checked' : ''} /><span><strong>Obrigatório:</strong> estou ciente de que meus dados serão usados apenas para este atendimento.</span></label></div>`;
  }

  function bindQuestion(question) {
    if (question.tipo === 'contact_start' || question.tipo === 'email_consent') {
      question.campos.forEach((field) => {
        const input = document.getElementById(field.id);
        if (!input) return;
        const eventName = field.tipo === 'select' ? 'change' : 'input';
        input.addEventListener(eventName, () => {
          state.contact[field.id] = field.id === 'phone' ? formatPhone(input.value) : input.value;
          if (field.id === 'phone') input.value = state.contact[field.id];
          if (field.id === 'country_code') {
            const phoneInput = document.getElementById('phone');
            if (phoneInput) {
              state.contact.phone = formatPhone(phoneInput.value);
              phoneInput.value = state.contact.phone;
            }
          }
        });
      });
      ['consentContact', 'consentPrivacy'].forEach((id) => {
        const input = document.getElementById(id);
        if (input) input.addEventListener('change', () => { state.contact[id] = input.checked; });
      });
      return;
    }
    if (question.tipo === 'texto') {
      const input = document.getElementById(question.id);
      if (input) input.addEventListener('input', () => { state.answers[question.id] = input.value; });
      return;
    }
    quizBody.querySelectorAll(`input[name="${question.id}"]`).forEach((input) => {
      input.addEventListener('change', () => {
        state.answers[question.id] = input.value;
        updateSelectionStyles();
      });
    });
  }

  function updateSelectionStyles() {
    quizBody.querySelectorAll('.option').forEach((label) => {
      const input = label.querySelector('input');
      label.classList.toggle('is-selected', input && input.checked);
    });
  }

  function goBack() {
    if (state.currentStep === 0) {
      window.location.href = '/';
      return;
    }
    state.currentStep -= 1;
    renderStep();
  }

  function goNext() {
    const question = questions[state.currentStep];
    const validation = validateQuestion(question);
    if (!validation.valid) return showError(validation.message);
    if (state.currentStep === questions.length - 1) return finishQuiz();
    state.currentStep += 1;
    renderStep();
  }

  function validateQuestion(question) {
    if (question.tipo === 'single') return state.answers[question.id] ? ok() : fail('Escolha uma opção para continuar.');
    if (question.tipo === 'texto') {
      const value = (state.answers[question.id] || '').trim();
      if (question.obrigatoria && value.length < 2) return fail('Preencha este campo para continuar.');
      return ok();
    }
    if (question.tipo === 'contact_start') {
      const name = (state.contact.name || '').trim();
      const phone = onlyDigits(state.contact.phone || '');
      if (name.length < 2) return fail('Informe seu nome.');
      if (!isValidPhone(phone)) return fail('Informe um WhatsApp válido com DDI e número.');
    }
    if (question.tipo === 'email_consent') {
      const email = (state.contact.email || '').trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Informe um e-mail válido ou deixe o campo em branco.');
      if (!state.contact.consentContact) return fail('Autorize o contato para que possamos responder sua solicitação.');
      if (!state.contact.consentPrivacy) return fail('Confirme a ciência sobre o uso dos seus dados para finalizar.');
    }
    return ok();
  }

  function ok() { return { valid: true }; }
  function fail(message) { return { valid: false, message }; }

  function showError(message) {
    const errorBox = document.getElementById('errorBox');
    errorBox.textContent = message;
    errorBox.classList.add('is-visible');
  }

  function finishQuiz() {
    const payload = buildLeadPayload();
    state.lastPayload = payload;
    saveLead(payload);
    progressText.textContent = 'Atendimento iniciado';
    progressPercent.textContent = '100%';
    progressBar.style.width = '100%';
    quizBody.classList.add('hidden');
    quizFoot.classList.add('hidden');
    renderResult(payload);
  }

  function buildLeadPayload() {
    const createdAt = new Date().toISOString();
    const phoneDigits = onlyDigits(state.contact.phone || '');
    const countryCode = onlyDigits(state.contact.country_code || '55');
    const intent = getIntent();
    return {
      lead_id: `nh-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      created_at: createdAt,
      source: 'formulario-qualificacao',
      source_page: state.utm.source_page,
      landing_page: state.utm.landing_page,
      service: config.serviceName,
      intent,
      page_url: window.location.href,
      imovel: property ? { slug: propertySlug, titulo: property.titulo } : null,
      contato: {
        nome: (state.contact.name || '').trim(),
        country_code: countryCode,
        telefone: `${countryCode}${countryCode === '55' ? normalizeBrazilianPhone(phoneDigits) : phoneDigits}`,
        telefone_formatado: `+${countryCode} ${state.contact.phone}`,
        email: (state.contact.email || '').trim(),
        consentimento_contato: Boolean(state.contact.consentContact),
        consentimento_dados: Boolean(state.contact.consentPrivacy),
      },
      respostas: { ...state.answers },
      qualificacao: { intencao: intent },
      attribution: state.utm,
      whatsapp: { status: 'ready_to_redirect', url: buildWhatsappUrl() },
    };
  }

  function getIntent() {
    const prazo = state.answers.prazo;
    if (!prazo) return 'research';
    if (['o_quanto_antes', 'proximas_semanas', 'proximos_3_meses'].includes(prazo)) return 'high';
    if (prazo === 'proximos_meses' || prazo === 'proximos_6_meses') return 'medium';
    return 'research';
  }

  function saveLead(payload) {
    try {
      const leads = JSON.parse(localStorage.getItem(config.storageKey) || '[]');
      leads.push(payload);
      localStorage.setItem(config.storageKey, JSON.stringify(leads));
    } catch (e) { /* armazenamento indisponível */ }
  }

  function renderResult(payload) {
    resultPanel.classList.add('is-visible');
    resultPanel.innerHTML = `<h2>Vamos continuar pelo <em>WhatsApp</em></h2><p>Recebemos suas respostas. Ao clicar no botão, uma mensagem com as suas informações já será preparada para agilizar o atendimento.</p><div class="result-actions"><a class="btn-wa" href="${payload.whatsapp.url}" target="_blank" rel="noopener" id="whatsappResult">Continuar no WhatsApp</a></div><p class="fine-print">Se o WhatsApp não abrir automaticamente, toque no botão acima.</p>`;
    setTimeout(() => {
      window.location.href = payload.whatsapp.url;
    }, 1200);
  }

  function buildWhatsappUrl() {
    const lines = [config.welcome];
    if (property) {
      lines.push(`Imóvel de interesse: ${property.titulo} (${property.area} m², ${property.bairro})${propertyUrl ? ` - ${propertyUrl}` : ''}`);
      if (action === 'visita') lines.push('Ação desejada: agendar uma visita ao imóvel.');
    }
    config.questoes.forEach((question) => {
      lines.push(`${question.titulo.replace(/\?$/, '')}: ${getAnswerLabel(question.id)}`);
    });
    lines.push(`Nome: ${state.contact.name || ''}`);
    lines.push(`WhatsApp: +${onlyDigits(state.contact.country_code || '55')} ${state.contact.phone || ''}`);
    lines.push(`Origem: ${state.utm.utm_source || 'site'}`);
    return `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function getAnswerLabel(questionId) {
    const question = config.questoes.find((item) => item.id === questionId);
    const value = state.answers[questionId];
    if (!question || !value) return '';
    if (question.tipo === 'texto') return value;
    return (question.opcoes.find((option) => option.valor === value) || {}).rotulo || value;
  }

  function formatPhone(value) {
    if ((state.contact.country_code || '55') !== '55') return onlyDigits(value).slice(0, 15);
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function onlyDigits(value) { return value.replace(/\D/g, ''); }
  function normalizeBrazilianPhone(digits) { return digits.startsWith('55') ? digits.slice(2) : digits; }
  function isValidPhone(digits) {
    const countryCode = onlyDigits(state.contact.country_code || '55');
    if (countryCode !== '55') return /^\d{6,15}$/.test(digits);
    const normalized = normalizeBrazilianPhone(digits);
    return /^\d{10,11}$/.test(normalized) && normalized.slice(0, 2) !== '00';
  }
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  init();
})();