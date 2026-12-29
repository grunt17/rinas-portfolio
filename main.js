const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');
function closeMenu() {
  mainNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Открыть меню');
}
menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
});
mainNav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
window.matchMedia('(min-width: 901px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.case-card')];
for (const filter of filters) filter.addEventListener('click', () => {
  const selected = filter.dataset.filter;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
  let count = 0;
  for (const card of cards) {
    card.hidden = selected !== 'all' && !card.dataset.category.split(' ').includes(selected);
    if (!card.hidden) count++;
  }
  document.querySelector('#filter-status').textContent = `Показано кейсов: ${count}`;
});

const cases = {
  gran: {
    title: 'Грань Леса', type: 'Сайт + Telegram-бот · строительство',
    goal: 'Показать проекты домов и дать посетителю путь от выбора до консультации.',
    points: ['Каталог домов и бань с планировками.', 'Предварительный калькулятор стоимости.', 'Демо записи на консультацию с выбором даты и темы.'],
    links: [['Открыть сайт', 'https://grunt17.github.io/gran_lesa/'], ['Открыть бота', 'https://grunt17.github.io/gran-lesa-demo-bot/']],
  },
  halal: {
    title: 'Халяль Еда', type: 'Сайт + CRM · общепит',
    goal: 'Представить кафе онлайн и показать процесс обработки заказов.',
    points: ['Сайт с меню, адресом и режимом работы.', 'Демо CRM для создания и ведения заказов.', 'Статусы кухни и сводка заказов.'],
    links: [['Открыть сайт', 'https://icy-heart-f0a2.ronnikarl5.workers.dev/'], ['Открыть CRM', 'https://halal-food-crm-demo.ronnikarl5.workers.dev/']],
  },
  'halal-crm': {
    title: 'CRM «Халяль Еда»', type: 'CRM / ERP · автоматизация общепита',
    goal: 'Объединить обработку заказов и операционную аналитику в одном интерфейсе.',
    points: ['Премиальная панель с динамикой продаж и диаграммой каналов.', 'Создание и ведение тестовых заказов через кухню до выдачи.', 'Демо кассы, склада, перемещений, расходов, сотрудников, филиалов и задач.', 'Открытый демо-режим без регистрации, с вымышленными данными и изменениями только в браузере.'],
    links: [['Открыть CRM', 'https://halal-food-crm-demo.ronnikarl5.workers.dev/']],
  },
  oil: {
    title: 'Автоил Премиум', type: 'Интернет-магазин · автотовары',
    goal: 'Помочь посетителю найти подходящее масло и отправить запрос на подбор.',
    points: ['Каталог по категориям и брендам.', 'Поиск по ассортименту.', 'Форма запроса подбора по автомобилю.'],
    links: [['Открыть сайт', 'https://grunt17.github.io/autooil-premium/']],
  },
};
const caseDialog = document.querySelector('#case-dialog');
for (const button of document.querySelectorAll('[data-case]')) button.addEventListener('click', () => {
  const data = cases[button.dataset.case];
  document.querySelector('#case-title').textContent = data.title;
  document.querySelector('#case-type').textContent = data.type;
  document.querySelector('#case-goal').textContent = data.goal;
  document.querySelector('#case-points').replaceChildren(...data.points.map(point => {
    const item = document.createElement('li');
    item.textContent = point;
    return item;
  }));
  document.querySelector('#case-links').replaceChildren(...data.links.map(([label, url]) => {
    const link = document.createElement('a');
    link.className = 'button button-primary';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = label;
    return link;
  }));
  caseDialog.showModal();
});
caseDialog.addEventListener('click', event => { if (event.target === caseDialog) caseDialog.close(); });

const brief = document.querySelector('#project-brief');
const status = document.querySelector('#brief-status');
const successDialog = document.querySelector('#success-dialog');
const endpoint = 'https://rinas-portfolio-notifier.ronnikarl5.workers.dev/notify';
brief.hidden = false;
for (const link of document.querySelectorAll('[data-service]')) link.addEventListener('click', () => {
  brief.elements.service.value = link.dataset.service;
});
brief.addEventListener('submit', async event => {
  event.preventDefault();
  if (!brief.reportValidity()) return;
  const submit = brief.querySelector('button[type="submit"]');
  const fields = new FormData(brief);
  const payload = Object.fromEntries(['name', 'contact', 'service', 'project'].map(key => [key, String(fields.get(key) || '').trim()]));
  submit.disabled = true;
  submit.textContent = 'Отправляем…';
  status.textContent = 'Отправляем заявку…';
  try {
    const response = await fetch(endpoint, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload), credentials: 'omit', referrerPolicy: 'no-referrer'});
    if (!response.ok) throw new Error('delivery-failed');
    status.textContent = '';
    brief.reset();
    successDialog.showModal();
  } catch {
    status.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или напишите мне в Telegram.';
  } finally {
    submit.disabled = false;
    submit.textContent = 'Отправить заявку ↗';
  }
});

if ('IntersectionObserver' in window) {
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...mainNav.querySelectorAll('a')];
  const activeObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }
  }, {rootMargin: '-35% 0px -55% 0px'});
  sections.forEach(section => activeObserver.observe(section));
  const timeline = document.querySelector('#timeline');
  const progressObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) timeline.style.setProperty('--progress', '90%');
  }, {threshold: 0.25});
  progressObserver.observe(timeline);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }, {threshold: 0.06, rootMargin: '0px 0px 40px 0px'});
    document.querySelectorAll('.case-card, .service-card, .benefits-grid article, .timeline li').forEach(item => {
      item.classList.add('reveal');
      revealObserver.observe(item);
    });
  }
}
