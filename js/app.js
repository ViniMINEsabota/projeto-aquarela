/* Aquarela 60+ — monta as seções a partir do bloco <script id="conteudo"> e cuida dos formulários */
(function () {
  var dados = JSON.parse(document.getElementById('conteudo').textContent);
  var WHATS = dados.contato.whatsapp;
  var nomesCat = { idiomas: 'Idiomas e Libras', corpo: 'Corpo e movimento', musica: 'Música', artes: 'Artes manuais', tec: 'Tecnologia', cultura: 'Cultura' };

  // Elementos sempre com textContent: texto do gerenciador nunca vira HTML
  function el(tag, props, filhos) {
    var n = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      if (k === 'text') n.textContent = props[k];
      else n.setAttribute(k, props[k]);
    });
    (filhos || []).forEach(function (f) { if (f) n.appendChild(typeof f === 'string' ? document.createTextNode(f) : f); });
    return n;
  }
  function pan(cat) { return el('span', { 'class': 'pan', style: '--c:var(--c-' + cat + ')', 'aria-hidden': 'true' }); }
  function aConfirmar() { return el('span', { 'class': 'confirmar', text: 'a confirmar' }); }
  function svgCheck() {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M5 12.5 10 17l9-10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }

  /* ---------- Oficinas: lista + checkboxes do formulário ---------- */
  var escolhidas = new Set();
  var lista = document.getElementById('lista-oficinas');
  var checks = document.getElementById('checks-oficinas');

  dados.oficinas.forEach(function (o, i) {
    var id = 'of-' + i;
    var pick = el('button', { type: 'button', 'class': 'pick', 'aria-pressed': 'false', 'data-oficina': o.nome }, [
      el('span', { 'class': 'off', text: 'Quero esta oficina' }),
      el('span', { 'class': 'on' }, [svgCheck(), ' Escolhida'])
    ]);
    var h3id = 'of-nome-' + i;
    pick.setAttribute('aria-describedby', h3id);
    var meta = el('div', { 'class': 'meta' }, [el('span', { 'class': 'cat', text: nomesCat[o.categoria] || o.categoria }), '. Dia e horário: ', o.horario ? o.horario : aConfirmar()]);
    lista.appendChild(el('li', { 'class': 'oficina', 'data-cat': o.categoria }, [
      pan(o.categoria),
      el('div', null, [el('h3', { id: h3id, text: o.nome }), el('p', { text: o.descricao }), meta, pick])
    ]));
    checks.appendChild(el('label', { 'class': 'check', 'for': id }, [
      el('input', { type: 'checkbox', id: id, name: 'oficina', value: o.nome }), ' ' + o.nome
    ]));
  });
  document.getElementById('total-oficinas').textContent = dados.oficinas.length + ' oficinas';

  var pickedBar = document.getElementById('picked-bar');
  var pickedText = document.getElementById('picked-text');
  function sincronizar() {
    document.querySelectorAll('.pick').forEach(function (b) { b.setAttribute('aria-pressed', escolhidas.has(b.dataset.oficina) ? 'true' : 'false'); });
    checks.querySelectorAll('input').forEach(function (c) { c.checked = escolhidas.has(c.value); });
    var n = escolhidas.size;
    pickedBar.hidden = n === 0;
    pickedText.textContent = n === 1 ? 'Você escolheu 1 oficina.' : 'Você escolheu ' + n + ' oficinas.';
  }
  lista.addEventListener('click', function (e) {
    var b = e.target.closest('.pick'); if (!b) return;
    var nome = b.dataset.oficina;
    if (escolhidas.has(nome)) escolhidas.delete(nome); else escolhidas.add(nome);
    sincronizar();
  });
  checks.addEventListener('change', function (e) {
    if (e.target.checked) escolhidas.add(e.target.value); else escolhidas.delete(e.target.value);
    sincronizar();
  });

  /* ---------- Projetos, fotos, notícias ---------- */
  var projetos = document.getElementById('lista-projetos');
  dados.projetos.forEach(function (p) {
    projetos.appendChild(el('li', null, [pan(p.categoria), el('div', null, [el('strong', { text: p.titulo }), el('span', { 'class': 'desc', text: p.descricao })])]));
  });

  var fotos = document.getElementById('lista-fotos');
  dados.fotos.forEach(function (f) {
    var frame = f.arquivo
      ? el('div', { 'class': 'frame' }, [el('img', { src: f.arquivo, alt: f.descricao || '', loading: 'lazy' })])
      : el('div', { 'class': 'frame', style: '--c:var(--c-' + f.categoria + ')' }, [el('span', { 'class': 'wash', 'aria-hidden': 'true' }), el('span', { 'class': 'ph', text: 'Foto a enviar' })]);
    var cap = el('figcaption', { text: f.legenda });
    if (!f.arquivo) cap.appendChild(el('span', { text: 'Espaço reservado para foto do semestre' }));
    fotos.appendChild(el('li', { 'class': 'foto' }, [el('figure', null, [frame, cap])]));
  });

  var noticias = document.getElementById('lista-noticias');
  dados.noticias.slice().sort(function (a, b) { return b.data.localeCompare(a.data); }).forEach(function (n) {
    noticias.appendChild(el('li', null, [el('time', { datetime: n.data, text: n.dataTexto }), el('h3', { text: n.titulo }), el('p', { text: n.resumo })]));
  });
  document.getElementById('atualizado').textContent = 'Página atualizada em ' + dados.atualizadoEm + '.';

  /* ---------- Filtro ---------- */
  var filtros = document.querySelectorAll('.filter');
  var itens = document.querySelectorAll('.oficina');
  var contagem = document.getElementById('contagem');
  contagem.textContent = 'Mostrando as ' + itens.length + ' oficinas.';
  filtros.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter, shown = 0;
      filtros.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      itens.forEach(function (li) { var show = f === 'todas' || li.dataset.cat === f; li.hidden = !show; if (show) shown++; });
      contagem.textContent = f === 'todas' ? 'Mostrando as ' + shown + ' oficinas.' : 'Mostrando ' + shown + (shown === 1 ? ' oficina' : ' oficinas') + ' de ' + btn.textContent.trim() + '.';
    });
  });

  /* ---------- Formulários: validação e envio pelo WhatsApp ---------- */
  function digitos(s) { return (s || '').replace(/\D/g, ''); }
  function telefoneValido(s) { var d = digitos(s); if (d.indexOf('55') === 0 && d.length > 11) d = d.slice(2); return d.length === 10 || d.length === 11; }
  function limparErros(form) {
    form.querySelectorAll('.error').forEach(function (e) { e.remove(); });
    form.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
    form.querySelectorAll('[data-err]').forEach(function (e) {
      var ids = (e.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x.indexOf('-erro') === -1; });
      if (ids.length) e.setAttribute('aria-describedby', ids.join(' ')); else e.removeAttribute('aria-describedby');
      e.removeAttribute('data-err');
    });
  }
  function erro(campo, mensagem, ancora) {
    var id = (campo.id || campo.name) + '-erro';
    var p = el('p', { 'class': 'error', id: id });
    p.appendChild(document.createTextNode(mensagem));
    if (ancora) { p.appendChild(document.createTextNode(' ')); p.appendChild(el('a', { href: ancora.href, text: ancora.text })); }
    var alvo = campo.tagName === 'FIELDSET' ? campo : campo.closest('.field') || campo.parentNode;
    alvo.appendChild(p);
    if (campo.tagName !== 'FIELDSET') campo.setAttribute('aria-invalid', 'true');
    var d = campo.getAttribute('aria-describedby');
    campo.setAttribute('aria-describedby', (d ? d + ' ' : '') + id);
    campo.setAttribute('data-err', '1');
    return campo;
  }
  function abrirWhatsApp(form, texto, sucesso) {
    var url = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(texto);
    var status = form.querySelector('.form-status');
    status.textContent = '';
    status.appendChild(el('p', { text: sucesso }));
    var p = el('p');
    p.appendChild(document.createTextNode('Se o WhatsApp não abriu, '));
    p.appendChild(el('a', { href: url, target: '_blank', rel: 'noopener', text: 'toque aqui para abrir' }));
    p.appendChild(document.createTextNode('.'));
    status.appendChild(p);
    var p2 = el('p');
    p2.appendChild(document.createTextNode('Prefere falar por telefone? Ligue para '));
    p2.appendChild(el('a', { href: 'tel:+5511937789969', text: '(11) 93778-9969' }));
    p2.appendChild(document.createTextNode(', das 13h às 19h.'));
    status.appendChild(p2);
    window.open(url, '_blank', 'noopener');
  }

  // Pré-inscrição (60+ ou familiar)
  var formI = document.getElementById('form-inscricao');
  var campoResp = document.getElementById('campo-responsavel');
  function modoPara(valor) {
    var familiar = valor === 'familiar';
    campoResp.hidden = !familiar;
    document.getElementById('nome-label').textContent = familiar ? 'Nome de quem vai participar' : 'Seu nome';
    document.getElementById('idade-label').textContent = familiar ? 'Idade de quem vai participar' : 'Sua idade';
    document.getElementById('telefone-label').textContent = familiar ? 'Telefone com WhatsApp para contato' : 'Telefone com WhatsApp';
    document.getElementById('nome').setAttribute('autocomplete', familiar ? 'off' : 'name');
  }
  formI.querySelectorAll('input[name="para"]').forEach(function (r) { r.addEventListener('change', function () { modoPara(r.value); }); });

  // Links "Quero participar" / "Quero inscrever alguém da família" já escolhem a opção certa
  document.querySelectorAll('[data-para]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = formI.querySelector('input[name="para"][value="' + a.dataset.para + '"]');
      if (r) { r.checked = true; modoPara(r.value); }
    });
  });

  formI.addEventListener('submit', function (e) {
    e.preventDefault();
    limparErros(formI);
    formI.querySelector('.form-status').textContent = '';
    var familiar = formI.para.value === 'familiar';
    var resp = document.getElementById('responsavel'), nome = document.getElementById('nome'),
        idade = document.getElementById('idade'), tel = document.getElementById('telefone'),
        campoOf = document.getElementById('campo-oficinas');
    var invalidos = [];
    if (familiar && !resp.value.trim()) invalidos.push(erro(resp, 'Escreva o seu nome.'));
    if (!nome.value.trim()) invalidos.push(erro(nome, familiar ? 'Escreva o nome de quem vai participar.' : 'Escreva o seu nome.'));
    var n = parseInt(idade.value, 10);
    if (!idade.value) invalidos.push(erro(idade, 'Informe a idade.'));
    else if (isNaN(n) || n > 120) invalidos.push(erro(idade, 'Confira a idade digitada.'));
    else if (n < 60) invalidos.push(erro(idade, 'As oficinas são para pessoas com 60 anos ou mais. É estudante e quer ajudar?', { href: '#estudantes', text: 'Veja a área para estudantes.' }));
    if (!telefoneValido(tel.value)) invalidos.push(erro(tel, 'Informe um telefone com DDD, por exemplo (11) 91234-5678.'));
    if (escolhidas.size === 0) invalidos.push(erro(campoOf, 'Marque pelo menos uma oficina.'));

    if (invalidos.length) {
      var primeiro = invalidos[0];
      (primeiro.tagName === 'FIELDSET' ? primeiro.querySelector('input') : primeiro).focus();
      return;
    }
    var linhas = [
      'Olá! Quero fazer a pré-inscrição no Aquarela 60+.',
      'Participante: ' + nome.value.trim() + ', ' + n + ' anos',
      'Telefone: ' + tel.value.trim(),
      'Oficinas: ' + Array.from(escolhidas).join(', ')
    ];
    if (familiar) linhas.push('Inscrição feita por ' + resp.value.trim() + ', da família.');
    abrirWhatsApp(formI, linhas.join('\n'), 'Pronto! Abrimos o WhatsApp com a mensagem da pré-inscrição. É só tocar em enviar.');
  });

  // Estudantes
  var formE = document.getElementById('form-estudante');
  formE.addEventListener('submit', function (e) {
    e.preventDefault();
    limparErros(formE);
    formE.querySelector('.form-status').textContent = '';
    var nome = document.getElementById('est-nome'), curso = document.getElementById('est-curso'),
        sem = document.getElementById('est-semestre'), tel = document.getElementById('est-telefone'),
        grupo = document.getElementById('est-interesse');
    var marcados = Array.from(formE.querySelectorAll('input[name="interesse"]:checked')).map(function (c) { return c.value; });
    var invalidos = [];
    if (!nome.value.trim()) invalidos.push(erro(nome, 'Escreva o seu nome.'));
    if (!curso.value.trim()) invalidos.push(erro(curso, 'Escreva o seu curso.'));
    if (!sem.value) invalidos.push(erro(sem, 'Escolha o semestre.'));
    if (!telefoneValido(tel.value)) invalidos.push(erro(tel, 'Informe um telefone com DDD, por exemplo (11) 91234-5678.'));
    if (!marcados.length) invalidos.push(erro(grupo, 'Marque pelo menos uma opção.'));
    if (invalidos.length) {
      var primeiro = invalidos[0];
      (primeiro.tagName === 'FIELDSET' ? primeiro.querySelector('input') : primeiro).focus();
      return;
    }
    var texto = [
      'Olá! Sou estudante da Metodista e quero atuar no Aquarela 60+.',
      'Nome: ' + nome.value.trim(),
      'Curso: ' + curso.value.trim() + ', ' + sem.value + ' semestre',
      'Telefone: ' + tel.value.trim(),
      'Quero ajudar com: ' + marcados.join(', ')
    ].join('\n');
    abrirWhatsApp(formE, texto, 'Pronto! Abrimos o WhatsApp com a sua mensagem. É só tocar em enviar.');
  });

  /* ---------- Compartilhar ---------- */
  document.getElementById('btn-compartilhar').addEventListener('click', function () {
    var dadosShare = { title: 'Aquarela 60+', text: 'Oficinas para quem tem 60 anos ou mais na Metodista, em São Bernardo do Campo. Sem mensalidade.', url: location.href };
    if (navigator.share) { navigator.share(dadosShare).catch(function () {}); }
    else { window.open('https://wa.me/?text=' + encodeURIComponent(dadosShare.text + ' ' + dadosShare.url), '_blank', 'noopener'); }
  });

  /* ---------- Menu do celular ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var menuPanel = document.getElementById('menu-mobile');
  var menuLabel = document.getElementById('menu-label');
  function menu(abrir) {
    menuPanel.hidden = !abrir;
    menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    menuLabel.textContent = abrir ? 'Fechar' : 'Menu';
  }
  menuBtn.addEventListener('click', function () { menu(menuPanel.hidden); });
  menuPanel.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menuPanel.hidden) { menu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width: 1280px)').addEventListener('change', function (mq) { if (mq.matches) menu(false); });

  /* ---------- Ouvir resumo ---------- */
  var btnO = document.getElementById('btn-ouvir');
  if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
    btnO.hidden = false;
    var label = document.getElementById('ouvir-label');
    function parar() { window.speechSynthesis.cancel(); btnO.setAttribute('aria-pressed', 'false'); label.textContent = 'Ouvir resumo'; }
    btnO.addEventListener('click', function () {
      if (btnO.getAttribute('aria-pressed') === 'true') { parar(); return; }
      var u = new SpeechSynthesisUtterance(dados.contato.resumoFalado);
      u.lang = 'pt-BR'; u.rate = 0.92;
      var voz = window.speechSynthesis.getVoices().filter(function (v) { return /^pt(-|_)BR/i.test(v.lang); })[0];
      if (voz) u.voice = voz;
      u.onend = u.onerror = parar;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      btnO.setAttribute('aria-pressed', 'true'); label.textContent = 'Parar leitura';
    });
  }

  sincronizar();
})();
