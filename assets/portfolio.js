'use strict';
const get = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const topbar = get('.top');
const menuButton = get('.menu-btn');
function menu(open) {
  topbar.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
topbar.classList.add('is-menu');
const small = matchMedia('(max-width:760px)');
function setLayout() {
  menu(false);
  menuButton.hidden = !small.matches;
}
setLayout();
small.addEventListener('change', setLayout);
menuButton.addEventListener('click', () => {
  const open = !topbar.classList.contains('open');
  menu(open);
  if (open) get('#menu a').focus({preventScroll:true});
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target) && topbar.classList.contains('open')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && topbar.classList.contains('open')) {
    menu(false);
    menuButton.focus({preventScroll:true});
  }
});
topbar.addEventListener('focusout', event => {
  if (event.relatedTarget && !topbar.contains(event.relatedTarget)) menu(false);
});

// O movimento acompanha o ponteiro somente na área da ilustração.
const machine = get('.machine');
if (machine) {
  const face = get('.expression',machine);
  const button = get('.pet',machine);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  button.hidden = false;
  button.addEventListener('click', () => {
    clearTimeout(timer);
    machine.classList.add('happy');
    timer = setTimeout(() => machine.classList.remove('happy'), 1650);
  });
  button.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduce.matches) return;
    const area = button.getBoundingClientRect();
    const x = (event.clientX - area.left) / area.width - .5;
    const y = (event.clientY - area.top) / area.height - .5;
    face.style.transform = 'translate(' + (x * 96) + 'px,' + (y * 55) + 'px)';
  });
  button.addEventListener('pointerleave', () => face.style.removeProperty('transform'));
}

const filters = get('.filters');
if (filters) {
  filters.hidden = false;
  const projects = all('.project');
  for (const button of all('button',filters)) {
    button.addEventListener('click', () => {
      const category = button.textContent;
      for (const b of all('button',filters)) b.setAttribute('aria-pressed',String(b === button));
      for (const item of projects) item.hidden = category !== 'Todos' && item.dataset.type !== category;
      const n = projects.filter(item => !item.hidden).length;
      get('#filter-status').textContent = n === 1 ? '1 projeto' : n + ' projetos';
    });
  }
}

const controls = get('.choices');
if (controls) {
  controls.hidden = false;
  const options = all('button',controls);
  const panels = all('.view');
  function select(button) {
    for (const option of options) option.setAttribute('aria-pressed',String(option === button));
    for (const panel of panels) panel.hidden = panel.id !== button.getAttribute('aria-controls');
  }
  for (const option of options) option.addEventListener('click', () => select(option));
  select(options[0]);
}

const whatsappLink = text => 'https://wa.me/5519995794210?text=' + encodeURIComponent('Olá, Ramon! ' + text);
const brief = get('.brief');
const request = get('#pedido');
const contact = get('#conversar');
get('.note').hidden = false;
function setMessage() {
  const text = request.value.trim();
  contact.href = whatsappLink('Gostaria de conversar sobre ' + brief.dataset.topic + '.' + (text ? '\n\n' + text : ''));
}
request.addEventListener('input',setMessage);
contact.addEventListener('click',setMessage);
window.addEventListener('pageshow',setMessage);

const calc = get('#calculadora');
if (calc) {
  const before = get('#before'), after = get('#after'), cycles = get('#cycles');
  function update() {
    after.max = before.value;
    const mins = (before.valueAsNumber - after.valueAsNumber) * cycles.valueAsNumber;
    const h = Math.floor(mins/60), m = mins % 60;
    get('#b-val').textContent = before.value + ' min';
    get('#a-val').textContent = after.value + ' min';
    get('#n-val').textContent = cycles.value;
    get('#saved').textContent = [h ? h + ' h' : '', (m || !h) ? m + ' min' : ''].join(' ').trim();
    get('#calc-wa').href = whatsappLink('Quero avaliar uma automação. Minha rotina leva ' + before.value + ' min por execução e se repete ' + cycles.value + (cycles.value === '1' ? ' vez' : ' vezes') + ' por mês. Na simulação, usei uma meta de ' + after.value + ' min. Podemos conversar?');
  }
  calc.addEventListener('input', update);
  window.addEventListener('pageshow',update);
  update();
}
