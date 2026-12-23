(() => {
  const items = Array.isArray(window.WORK) ? window.WORK : (typeof WORK !== 'undefined' ? WORK : []);
  const categories = ['All','Reel scripts','Billboards','Social media'];
  const DISPLAY = {'Reel scripts':'Reel Scripts','Social media':'Social'};
  const showNames = (name) => DISPLAY[name] || name;
  const asset = 'assets/';
  let filter='All'; let limit=6; let previousFocus=null;
  const e=(s)=>String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const clean=(s)=>String(s??'').replace(/^[“”]/g,'').slice(0,130);
  const filters=document.getElementById('workFilters');
  const grid=document.getElementById('workGrid');
  if(!grid)return;
  function visual(item){
    if(item.image) return `<div class="card-media${item.cover?' cover':''}"><img loading="lazy" src="${asset+e(item.image)}" alt="Portfolio artwork for ${e(item.client)}"${item.pos?` style="object-position:${e(item.pos)}"`:''}></div>`;
    const type=item.type==='Poetry'?'poem':item.type==='Editorial'?'longform':'';
    const phrase=(item.teaser||item.title).replaceAll('“','').replaceAll('”','');
    return `<div class="card-media"><div class="typographic-img ${type}">${e(phrase)}</div></div>`;
  }
  function card(item){return `<article class="work-card">${visual(item)}<div class="card-content"><span class="card-type">${e(showNames(item.type).toUpperCase())} · ${e(item.client.toUpperCase())}</span><h3>${e(item.title)}</h3><p>${e(item.brief)}</p><button type="button" data-project="${e(item.id)}">Explore project <span>↗</span></button></div></article>`}
  function renderFilters(){filters.innerHTML=categories.map(c=>`<button type="button" data-filter="${e(c)}" class="${c===filter?'active':''}" aria-pressed="${c===filter}">${e(showNames(c))}</button>`).join('')}
  function render(){
    renderFilters();const gridItems=items.filter(x=>categories.includes(x.type));const matched=filter==='All'?gridItems:gridItems.filter(x=>x.type===filter);
    grid.innerHTML=matched.slice(0,limit).map(card).join('');
    grid.querySelectorAll('.card-media img').forEach(img=>{const f=()=>{if(img.naturalHeight>img.naturalWidth*1.1)img.parentNode.classList.add('poster')};img.complete?f():img.addEventListener('load',f,{once:true})});
    const more=document.getElementById('loadMore');more.hidden=matched.length<=limit;more.textContent='Show more work ↗';
    if(!matched.length)grid.innerHTML='<p>No items in this category yet.</p>';
  }
  function renderEditorial(){
    const list=document.getElementById('editorialList');if(!list)return;
    list.innerHTML=items.filter(x=>x.type==='Editorial').map(x=>{
      const thumb=x.image?`<img class="editorial-thumb" src="${asset+e(x.image)}" alt="Illustration for ${e(x.client)}" loading="lazy"${x.pos?` style="object-position:${e(x.pos)}"`:''}>`:`<div class="editorial-thumb tile">${e((x.teaser||x.title).replaceAll('“','').replaceAll('”',''))}</div>`;
      return `<article class="editorial-row">${thumb}<div class="editorial-body"><div class="editorial-meta"><span>${e(x.label.toUpperCase())}</span><b>${e(x.client)}</b></div><h3>${e(x.title)}</h3><p>${e(x.excerpt||x.teaser)}</p><button type="button" class="editorial-link" data-project="${e(x.id)}">Read the article <span>↗</span></button></div></article>`;
    }).join('');
  }
  function chooseFilter(value,scroll=true){filter=categories.includes(value)?value:'All';limit=6;render();if(scroll)document.querySelector('#work')?.scrollIntoView({behavior:'smooth',block:'start'});}
  filters.addEventListener('click',ev=>{const btn=ev.target.closest('[data-filter]');if(btn) chooseFilter(btn.dataset.filter,false)});
  document.querySelector('#loadMore')?.addEventListener('click',()=>{limit+=6;render()});
  document.querySelectorAll('[data-category-link]').forEach(link=>link.addEventListener('click',()=>{const value=link.dataset.categoryLink;if(value==='Poetry'){chooseFilter(value,false)}else chooseFilter(value,false)}));
  document.querySelectorAll('[data-filter-direct]').forEach(link=>link.addEventListener('click',()=>chooseFilter(link.dataset.filterDirect)));
  const modal=document.getElementById('projectModal');const inner=document.getElementById('modalInner');const modalClose=document.getElementById('modalClose');
  function openModal(id){
    const w=items.find(x=>x.id===id);if(!w)return;
    previousFocus=document.activeElement;
    const photo=w.slides?`<div class="modal-slides">${w.slides.map((sl,i)=>`<img src="${asset+e(sl)}" alt="Carousel slide ${i+1} of ${w.slides.length} for ${e(w.client)}" loading="lazy">`).join('')}</div>`:w.image?`<img class="modal-image${w.cover?' cover':''}" src="${asset+e(w.image)}" alt="Portfolio visual from ${e(w.client)}"${w.pos?` style="object-position:${e(w.pos)}"`:''}>`:`<div class="modal-typography">${e(w.teaser||w.title)}</div>`;
    const note=w.note?`<p class="modal-note">NOTE: ${e(w.note)}</p>`:'';
    const lines=t=>String(t).split('\n').map(l=>`<span>${e(l)}</span>`).join('');
    const script=w.script?`<div class="modal-script"><h3>THE SCRIPT</h3>${w.script.note?`<p class="script-intro">${e(w.script.note)}</p>`:''}<div class="script-table cols-${w.script.cols.length}"><div class="script-head">${w.script.cols.map(c=>`<span>${e(c)}</span>`).join('')}</div>${w.script.rows.map(r=>`<div class="script-row">${r.map((c,i)=>i===0?`<b>${e(c)}</b>`:`<p${c?'':' class="empty"'} data-label="${e(w.script.cols[i])}">${lines(c)}</p>`).join('')}</div>`).join('')}</div></div>`:'';
    const poem=w.poem?`<div class="modal-poem${w.poem.prose?' prose':''}"><h3>${w.poem.prose?'THE PIECE':'THE POEM'}</h3>${w.poem.note?`<p class="poem-intro">${e(w.poem.note)}</p>`:''}${w.poem.stanzas.map(st=>`<p class="stanza">${st.map(l=>e(l)).join('<br>')}</p>`).join('')}</div>`:'';
    const article=w.article?`<div class="modal-article"><h3>THE ARTICLE</h3>${w.article.map(t=>`<p>${e(t)}</p>`).join('')}</div>`:'';
    const links=w.link?`<div class="modal-links"><a href="${e(w.link)}" target="_blank" rel="noopener noreferrer">${e(w.linkLabel||'View published work')} ↗</a></div>`:'';
    const briefs=w.objective?`<div class="modal-brief"><h3>THE BRIEF</h3><p>${e(w.about)}</p></div><div class="modal-brief"><h3>THE OBJECTIVE</h3><p>${e(w.objective)}</p></div>`:`<div class="modal-brief"><h3>THE BRIEF</h3><p>${e(w.brief)}</p></div>`;
    const top=w.objective?`<div class="modal-post"><div class="modal-media">${photo}${note}</div><div class="modal-text">${briefs}</div></div>`:`${photo}${note}${briefs}`;
    inner.innerHTML=`<span class="modal-kicker">${e(showNames(w.type).toUpperCase())} / SELECTED PORTFOLIO</span><h2 id="modalTitle">${e(w.title)}</h2><p class="modal-client">${e(w.client)} · ${e(w.label)}</p>${top}${script}${poem}${article}${links}`;
    const post=inner.querySelector('.modal-post'),pim=post&&post.querySelector('img.modal-image');if(pim){const fit=()=>{if(pim.naturalHeight>pim.naturalWidth*1.1)post.classList.add('split')};pim.complete?fit():pim.addEventListener('load',fit,{once:true})}
    modal.hidden=false;modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');modalClose.focus();
  }
  function closeModal(){modal.hidden=true;modal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open');previousFocus?.focus()}
  document.body.addEventListener('click',ev=>{const btn=ev.target.closest('[data-project]');if(btn){ev.preventDefault();openModal(btn.dataset.project)}});
  document.addEventListener('click',ev=>{if(ev.target.closest('[data-close-modal]'))closeModal()});modalClose?.addEventListener('click',closeModal);
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape' && !modal.hidden)closeModal();if(ev.key==='Tab'&&!modal.hidden){const links=[...modal.querySelectorAll('a[href],button:not([disabled])')];const first=links[0],last=links[links.length-1];if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus()}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus()}}});
  const menuBtn=document.getElementById('menuToggle');const menu=document.getElementById('mobileMenu');menuBtn?.addEventListener('click',()=>{let open=menu.hidden;menu.hidden=!open;menuBtn.setAttribute('aria-expanded',String(open));menuBtn.setAttribute('aria-label',open?'Close menu':'Open menu')});
  menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.hidden=true;menuBtn.setAttribute('aria-expanded','false')}));
  renderEditorial();
  render();
})();
