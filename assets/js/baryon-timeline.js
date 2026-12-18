(() => {
  const exhibit = document.querySelector('.bx-exhibit');
  if (!exhibit) return;
  const filter = exhibit.querySelector('#baryon-family');
  const count = exhibit.querySelector('#baryon-visible');
  const table = exhibit.querySelector('.bx-table-wrap');
  const revealRow = () => {
    const hash = window.location.hash.substring(1);
    if (hash.startsWith('mass-') && document.getElementById(hash)) table.open = true;
  };
  filter.addEventListener('change', () => {
    let total = 0;
    exhibit.querySelectorAll('.bx-family').forEach(family => {
      family.hidden = filter.value !== 'all' && family.dataset.family !== filter.value;
      if (!family.hidden) total += family.querySelectorAll('.bx-row').length;
    });
    count.textContent = total + ' states';
  });
  exhibit.querySelectorAll('[data-row]').forEach(link => link.addEventListener('click', () => {table.open = true;}));
  window.addEventListener('hashchange', revealRow);
  revealRow();
  exhibit.classList.add('bx-enhanced');
  exhibit.querySelector('.bx-controls').hidden = false;
})();
