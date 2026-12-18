(() => {
  const root = document.querySelector('.zph');
  if (!root) return;
  const items = [...root.querySelectorAll('.zph-events li')];
  const filters = [...root.querySelectorAll('[data-zph-filter]')];
  const steps = [...root.querySelectorAll('[data-zph-step]')];
  const scrub = root.querySelector('#zph-scrub');
  const status = root.querySelector('.zph-status');
  const ruler = root.querySelector('.zph-overview');
  let visible = items, active = items[0];
  let updating = false;
  const select = index => {
    if (!visible[index]) return;
    active = visible[index];
    ruler.style.setProperty('--zph-active', ((Number(active.dataset.year) - 1897) / 115 * 100) + '%');
    updating = true;
    items.forEach(item => { item.querySelector('details').open = item === active; });
    updating = false;
    scrub.max = visible.length - 1;
    scrub.value = index;
    const name = active.querySelector('strong').textContent;
    scrub.setAttribute('aria-valuetext', active.dataset.year + ', ' + name);
    status.textContent = (index + 1) + ' of ' + visible.length + ' · ' + active.dataset.year + ' · ' + name;
    steps[0].disabled = index === 0;
    steps[1].disabled = index === visible.length - 1;
  };
  const filter = view => {
    root.dataset.zphView = view;
    visible = items.filter(item => view === 'all' || item.dataset.kind === view);
    items.forEach(item => { item.hidden = !visible.includes(item); });
    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.zphFilter === view));
    select(Math.max(0, visible.indexOf(active)));
  };
  filters.forEach(button => button.addEventListener('click', () => filter(button.dataset.zphFilter)));
  steps.forEach(button => button.addEventListener('click', () => select(visible.indexOf(active) + Number(button.dataset.zphStep))));
  scrub.addEventListener('input', () => select(Number(scrub.value)));
  items.forEach(item => item.querySelector('details').addEventListener('toggle', event => {
    if (!updating && event.target.open && item !== active && !item.hidden) select(visible.indexOf(item));
  }));
  root.querySelector('.zph-controls').hidden = false;
  filter('all');
  const followHash = () => {
    if (!location.hash.startsWith('#zph-event-')) return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !items.includes(target)) return;
    if (target.hidden) filter('all');
    select(visible.indexOf(target));
    target.scrollIntoView({block: 'nearest'});
  };
  window.addEventListener('hashchange', followHash);
  root.querySelectorAll('.zph-pair').forEach(link => link.addEventListener('click', () => {
    if (location.hash === link.hash) followHash();
  }));
  followHash();
})();
