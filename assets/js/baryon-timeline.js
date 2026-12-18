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

  const scale = exhibit.querySelector('.bx-scale-interactive');
  if (scale) {
    const choices = Array.from(scale.querySelectorAll('button[data-g]'));
    const reference = choices.find(button => button.dataset.key === 'omega');
    const referenceMass = Number(reference.dataset.g);
    const overview = scale.querySelector('.bx-overview');
    const zoom = scale.querySelector('.bx-zoom-track');
    const zoomTicks = scale.querySelector('.bx-zoom-ticks');
    const unit = 'GeV/c²';
    const sup = {0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹','-':'⁻'};
    const pow = n => '10' + String(n).split('').map(digit => sup[digit]).join('');
    const position = (mass, low, high) => 100 * (Math.log10(mass) - low) / (high - low);
    const loc = (element, left) => { element.style.setProperty('--scale', left + '%'); return element; };
    const smallFormat = new Intl.NumberFormat('en', { maximumSignificantDigits: 3 });
    const short = n => {
      if (n < 10000) return smallFormat.format(n);
      const [coefficient, exponent] = n.toExponential(2).split('e');
      return Number(coefficient) + ' × ' + pow(Number(exponent));
    };
    const shape = (className, left) => {
      const marker = document.createElement('i');
      marker.className = className;
      return loc(marker, left);
    };
    function renderScale(button) {
      const mass = Number(button.dataset.g);
      choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
      const selectedPosition = position(mass, -4, 15);
      const referencePosition = position(referenceMass, -4, 15);
      loc(overview.querySelector('.bx-scale-active'), selectedPosition);
      loc(overview.querySelector('.bx-scale-omega'), referencePosition);
      const delta = overview.querySelector('.bx-scale-delta');
      loc(delta, Math.min(selectedPosition, referencePosition));
      delta.style.setProperty('--extent', Math.abs(selectedPosition - referencePosition) + '%');
      const low = Math.max(-4, Math.min(11, Math.floor(Math.log10(mass)) - 1));
      const high = low + 4;
      const inside = value => value >= 0 && value <= 100;
      const markers = choices.map(choice => position(Number(choice.dataset.g), low, high))
        .filter(inside).map(left => shape('bx-scale-anchor', left));
      const leftBound = Math.max(0, position(2.254, low, high));
      const rightBound = Math.min(100, position(14.366, low, high));
      if (rightBound > leftBound) {
        const band = shape('bx-range', leftBound);
        band.style.setProperty('--extent', (rightBound - leftBound) + '%');
        markers.push(band);
      }
      const zoomReference = position(referenceMass, low, high);
      if (inside(zoomReference)) markers.push(shape('bx-scale-omega', zoomReference));
      markers.push(shape('bx-scale-active', position(mass, low, high)));
      zoom.replaceChildren(...markers);
      const ticks = Array.from({length: 5}, (_, i) => {
        const tick = loc(document.createElement('span'), 25 * i);
        tick.textContent = pow(low + i);
        return tick;
      });
      zoomTicks.replaceChildren(...ticks);
      scale.querySelector('.bx-zoom-caption span').textContent = pow(low) + ' to ' + pow(high) + ' ' + unit;
      scale.querySelector('.bx-scale-selected').textContent = button.textContent;
      scale.querySelector('.bx-scale-mass').textContent = button.dataset.mass;
      const ratio = mass / referenceMass;
      let comparison;
      if (button === reference) comparison = 'Reference mass · LHCb 2026';
      else if (Math.abs(ratio - 1) < 0.01) comparison = (Math.abs(ratio - 1) * 100).toFixed(3) + '% ' + (ratio > 1 ? 'heavier' : 'lighter') + ' than Ωcc⁺';
      else comparison = ratio >= 1 ? 'About ' + short(ratio) + ' times the mass of Ωcc⁺' : 'About 1/' + short(1 / ratio) + ' of the mass of Ωcc⁺';
      scale.querySelector('.bx-scale-ratio').textContent = comparison;
      scale.querySelector('.bx-scale-desc').textContent = button.dataset.desc;
      const source = scale.querySelector('.bx-scale-source');
      source.setAttribute('href', button.dataset.source);
      source.textContent = button.dataset.sourceLabel;
    }
    choices.forEach(button => button.addEventListener('click', () => renderScale(button)));
    renderScale(reference);
    scale.hidden = false;
  }
})();
