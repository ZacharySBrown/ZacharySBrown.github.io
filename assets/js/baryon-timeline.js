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

  const scale = exhibit.querySelector('.bx-paired-ruler');
  if (!scale) return;
  const choices = [...scale.querySelectorAll('button[data-g]')];
  const groups = Object.fromEntries(['particle','object'].map(side => [side, choices.filter(button => button.closest('[data-side]').dataset.side === side)]));
  const mass = b => Number(b.dataset.g);
  const nearest = (anchor, group) => group.reduce((best, item) => Math.abs(Math.log(mass(item)/mass(anchor))) < Math.abs(Math.log(mass(best)/mass(anchor))) ? item : best);
  const position = (value, low, high) => 100 * (Math.log10(value) - low) / (high-low);
  const power = n => '10' + String(n).split('').map(x => ({'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'})[x]).join('');
  function showRuler(ruler, pair, low, high) {
    ruler.querySelector('[data-window]').textContent=power(low)+' to '+power(high);
    for (const [side,button] of Object.entries(pair)) {
      const lane=ruler.querySelector('.bx-pair-lane.bx-'+side);
      const line=lane.querySelector('.bx-pair-line');
      line.style.setProperty('--paired',position(mass(button),low,high)+'%');
      const bandStart=Math.max(0,position(2.254,low,high));
      const bandEnd=Math.min(100,position(14.366,low,high));
      line.style.setProperty('--bound',bandStart+'%');
      line.style.setProperty('--extent',Math.max(0,bandEnd-bandStart)+'%');
      lane.querySelector('[data-mark]').textContent=button.textContent;
    }
    const axis=ruler.querySelector('[data-ticks]');
    const steps=ruler.dataset.ruler==='overview'?[-4,-2,0,2,3]:[low,Math.floor((low+high)/2),high];
    axis.replaceChildren(...steps.map(i => {const s=document.createElement('span');s.textContent=power(i);s.style.left=(100*(i-low)/(high-low))+'%';return s;}));
  }
  function render(anchor) {
    const picked=anchor.closest('[data-side]').dataset.side;
    const other=picked==='particle'?'object':'particle';
    const pair={[picked]:anchor,[other]:nearest(anchor,groups[other])};
    choices.forEach(b=>b.setAttribute('aria-pressed',String(Object.values(pair).includes(b))));
    const masses=Object.values(pair).map(mass);
    let lo=Math.max(-4,Math.floor(Math.log10(Math.min(...masses)))-1);
    const hi=Math.min(3,Math.max(lo+4,Math.ceil(Math.log10(Math.max(...masses)))+1));
    lo=Math.min(lo,hi-4);
    showRuler(scale.querySelector('[data-ruler="overview"]'),pair,-4,3);
    showRuler(scale.querySelector('[data-ruler="detail"]'),pair,lo,hi);
    for (const [side,b] of Object.entries(pair)) {
      const target=scale.querySelector('[data-read="'+side+'"]');
      const title=document.createElement('strong');
      title.textContent=(side===picked?'Selected: ':'Closest match: ')+b.textContent+' · '+b.dataset.mass;
      const desc=document.createElement('p'); desc.textContent=b.dataset.desc;
      const link=document.createElement('a');link.href=b.dataset.source;link.textContent=b.dataset.sourceLabel;
      target.replaceChildren(title,desc,link);
    }
    const ratio=mass(pair.object)/mass(pair.particle);
    const format=new Intl.NumberFormat('en',{maximumSignificantDigits:3});
    const small=Math.abs(ratio-1);
    scale.querySelector('.bx-pair-ratio').textContent=small<.01 ?
      'Mass difference: '+(100*small).toFixed(3)+'% ('+pair.object.textContent+(ratio>1?' heavier':' lighter')+')' :
      'Molecular mass ÷ particle mass: '+(ratio>999999?ratio.toExponential(2):format.format(ratio))+'×';
  }
  choices.forEach(b=>b.addEventListener('click',()=>render(b)));
  render(groups.particle.find(b=>b.dataset.key==='omega'));
  scale.hidden=false;
})();
