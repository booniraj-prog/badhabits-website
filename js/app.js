/* BADHABITS storefront — front-end only (hash-routed SPA, localStorage cart).
   Payment, shipping, inventory and notifications are STUBBED: see README.md. */
(() => {
'use strict';
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const ico = (d, extra='') => `<svg viewBox="0 0 24 24" ${extra} aria-hidden="true">${d}</svg>`;
const I = {
  heart:'<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', left:'<path d="M15 5l-7 7 7 7"/>', right:'<path d="M9 5l7 7-7 7"/>',
  cart:'<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  truck:'<path d="M2 6h12v10H2zM14 10h4l4 3v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  tick:'<path d="M5 12.500l4.500 4.500L19 7"/>',
  pin:'<path d="M12 22s7-6.500 7-12a7 7 0 00-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="10" r="2.500"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
  users:'<circle cx="9" cy="8" r="3.500"/><path d="M2 20c.5-4 3-6 7-6s6.500 2 7 6M16 4.500a3.500 3.500 0 010 7M18 14c2.500.7 3.700 2.700 4 6"/>',
  ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.500" cy="6.500" r=".8"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>', phone:'<path d="M5 3h4l2 5-2.500 1.500a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>'
};

/* ---------- state ---------- */
const store = {
  get(k, d){ try{ const v = JSON.parse(localStorage.getItem('bh_'+k)); return v ?? d; }catch{ return d; } },
  set(k, v){ try{ localStorage.setItem('bh_'+k, JSON.stringify(v)); }catch{} }
};
let cart = store.get('cart', []);          // [{pid, v, qty}]
let wish = store.get('wish', []);          // [pid]
let coupon = store.get('coupon', null);    // code
const saveCart = () => { store.set('cart', cart); store.set('coupon', coupon); updateCount(); };
const COD_ENABLED = true;                  // confirm with BADHABITS before launch
const SHIP = [{id:'std',name:'Standard Delivery',eta:'Delivery estimate confirmed after PIN check',fee:99},{id:'exp',name:'Express Delivery',eta:'Faster option (if serviceable)',fee:199}];

const unit = (p, v) => p.price + ((p.variants||[]).find(x => x.n===v)?.d || 0);
const imgOf = (p, i=0) => p.photo ? 'assets/img/src/'+p.img+'.png' : 'assets/img/cut/'+p.img+'.png';
const imgCls = p => p.photo ? 'ph' : 'cu';
const lineOf = l => ({...l, p: PROD_BY_ID[l.pid]});
const cartLines = () => cart.map(lineOf).filter(l => l.p);
const subtotal = () => cartLines().reduce((s,l) => s + unit(l.p,l.v)*l.qty, 0);
const discount = () => {
  const c = coupon && COUPONS[coupon]; if(!c) return 0;
  const st = subtotal(); if(c.min && st < c.min) return 0;
  return c.type==='pct' ? Math.round(st*c.v/100) : Math.min(c.v, st);
};
const itemCount = () => cart.reduce((s,l)=>s+l.qty,0);
function updateCount(){ const n=itemCount(), el=$('#cartCount'); el.textContent=n; el.hidden=!n; }

let toastT;
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2400); }

function addToCart(pid, v, qty=1, page=false){
  const p = PROD_BY_ID[pid]; if(!p || p.stock<=0) return toast('Sorry, this item is sold out');
  const hasV = p.variants && p.variants.length;
  if(hasV && !v){ return openQuick(pid); }
  const ex = cart.find(l => l.pid===pid && l.v===(v||null));
  const cur = ex ? ex.qty : 0;
  if(cur+qty > p.stock){ return toast(`Only ${p.stock} available`); }
  if(ex) ex.qty += qty; else cart.push({pid, v:v||null, qty});
  saveCart(); store.set('last',{pid,v:v||null,qty});
  if(/^#\/(cart|checkout)/.test(location.hash)) toast('Added to cart ✓'); else if(page) location.hash='#/added'; else openMini(document.activeElement);
  return true;
}
function toggleWish(pid){
  const i = wish.indexOf(pid); if(i>=0) wish.splice(i,1); else wish.push(pid);
  store.set('wish', wish); toast(i>=0 ? 'Removed from wishlist' : 'Saved to wishlist');
  $$(`[data-wish="${pid}"]`).forEach(b => { b.classList.toggle('on', wish.includes(pid)); b.setAttribute('aria-pressed', wish.includes(pid)); });
}

/* ---------- components ---------- */
function stockBadge(p){
  if(p.stock<=0) return '<span class="badge dark">Sold out</span>';
  if(p.badge) return `<span class="badge">${esc(p.badge)}</span>`;
  if(p.stock<=5) return '<span class="badge dark">Low stock</span>';
  return '';
}
function card(p){
  const hasV = p.variants && p.variants.length;
  return `<article class="card">
    <a class="card-img ${imgCls(p)}" href="#/product/${p.id}" aria-label="${esc(p.name)}">${stockBadge(p)}<img src="${imgOf(p)}" alt="${esc(p.name)}" loading="lazy" width="400" height="400"></a>
    <button class="wish ${wish.includes(p.id)?'on':''}" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}" aria-label="Add ${esc(p.name)} to wishlist">${ico(I.heart)}</button>
    <h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3>
    <div class="card-foot"><span class="price">${hasV?'<small style="font-weight:500;color:var(--n4)">from </small>':''}${money(p.price)}${p.mrp?`<s>${money(p.mrp)}</s>`:''}</span></div>
    ${p.stock<=0 ? '<button class="btn sm" disabled>Sold out</button>'
      : `<button class="btn red sm" data-add="${p.id}" ${hasV?'data-opts="1"':''}>${hasV?'Select options':'Add to Cart'}</button>`}
  </article>`;
}
const CUT_OK = new Set(['assets/img/helmet-1.jpg','assets/img/diecast-3.jpg']); /* white-background photos → true cut-out look via multiply; real PNG cut-outs will work for all */
function blobCard(p,i){
  const src=imgOf(p), hasV=p.variants&&p.variants.length;
  return `<article class="bcard v${(p.id)%4}">
   <a class="b-art" href="#/product/${p.id}" aria-label="${esc(p.name)}">${stockBadge(p)}<span class="b1"></span><span class="b2"></span><img class="b-img ${p.photo?'':'cut'}" src="${src}" alt="${esc(p.name)}" loading="lazy" width="300" height="300"></a>
   <button class="wish" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}" aria-label="Add ${esc(p.name)} to wishlist">${ico(I.heart)}</button>
   <h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3>
   <div class="b-foot"><span class="price">${hasV?'<small style="font-weight:500;color:var(--n4)">from </small>':''}${money(p.price)}</span>
   ${p.stock<=0?'<span class="stock-note">Sold out</span>':`<button class="btn red sm" data-add="${p.id}" ${hasV?'data-opts="1"':''}>${hasV?'Select options':'Add to Cart'}</button>`}</div></article>`;
}
function carousel(id, items, fn=card){
  return `<div class="car" data-car="${id}">
    <button class="car-btn l" data-carb="-1" aria-label="Previous">${ico(I.left)}</button>
    <div class="car-track" tabindex="0" role="region" aria-label="${id} products">${items.map(fn).join('')}</div>
    <button class="car-btn r" data-carb="1" aria-label="Next">${ico(I.right)}</button></div>`;
}
const crumbs = arr => `<nav class="crumbs wrap" aria-label="Breadcrumb">${arr.map((a,i)=> a[1] ? `<a href="${a[1]}">${esc(a[0])}</a>` : `<b>${esc(a[0])}</b>`).join('<span>›</span>')}</nav>`;
const topItems = (n, key) => [...PRODUCTS].filter(p=>p.stock>0||true).sort((a,b)=>b[key]-a[key]).slice(0,n);

/* ---------- recently viewed ---------- */
let recent = store.get('recent', []);
function pushRecent(id){ recent=[id,...recent.filter(x=>x!==id)].slice(0,8); store.set('recent',recent); }
function recentHTML(excl){ const L=recent.filter(id=>id!==excl).map(id=>PROD_BY_ID[id]).filter(Boolean).slice(0,6); if(!L.length) return '';
  return `<section class="sec"><div class="wrap"><div class="sec-h"><h2>Recently Viewed</h2></div>${carousel('Recently viewed',L)}</div></section>`; }

/* ---------- overlay layers (drawer / mini-cart / dialog) with focus trap ---------- */
let layer=null, layerOpener=null;
const FOCUSABLE='a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
function openLayer(el, opener){ if(layer) closeLayer(true); layer=el; layerOpener=opener||document.activeElement;
  el.classList.add('open'); el.setAttribute('aria-hidden','false'); $('#scrim').hidden=false; document.body.style.overflow='hidden';
  setTimeout(()=>{ (el.querySelector('[data-autofocus]')||el.querySelector(FOCUSABLE))?.focus(); },30); }
function closeLayer(silent){ if(!layer) return; layer.classList.remove('open'); layer.setAttribute('aria-hidden','true'); $('#scrim').hidden=true; document.body.style.overflow='';
  const o=layerOpener; layer=null; if(!silent && o && document.contains(o)) o.focus(); }
document.addEventListener('keydown',e=>{ if(!layer||e.key!=='Tab') return; const f=[...layer.querySelectorAll(FOCUSABLE)].filter(x=>x.offsetParent!==null); if(!f.length) return;
  const a=f[0], z=f[f.length-1]; if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();} else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();} });

function renderMini(){
  const L=cartLines(), st=subtotal(), d=discount();
  $('#miniBody').innerHTML = L.length ? L.map((l,i)=>`<div class="mline"><img src="${imgOf(l.p)}" alt="" width="64" height="64"><div><a href="#/product/${l.p.id}" class="mn">${esc(l.p.name)}</a>${l.v?`<small>${esc(l.v)}</small>`:''}
    <div class="mrow"><div class="qty sm"><button data-mq="${i}:-1" aria-label="Decrease quantity of ${esc(l.p.name)}">−</button><span>${l.qty}</span><button data-mq="${i}:1" aria-label="Increase quantity of ${esc(l.p.name)}" ${l.qty>=l.p.stock?'disabled':''}>+</button></div><b>${money(unit(l.p,l.v)*l.qty)}</b></div></div>
    <button class="x" data-mrm="${i}" aria-label="Remove ${esc(l.p.name)}">${ico('<path d="M5 5l14 14M19 5L5 19"/>')}</button></div>`).join('')
    : `<div class="empty" style="padding:50px 10px"><h3>Cart’s empty</h3><p>Nothing here. Yet.</p><p style="margin-top:14px"><a class="btn red" href="#/shop" data-closel>Start shopping</a></p></div>`;
  $('#miniFoot').innerHTML = L.length ? `<div class="row"><span>Subtotal</span><b>${money(st)}</b></div>${d?`<div class="row"><span class="ok">Coupon ${esc(coupon)}</span><b class="ok">− ${money(d)}</b></div>`:''}<p class="note" style="margin:0 0 10px">Shipping &amp; taxes calculated at checkout.</p>
    <a class="btn red lg block" href="#/checkout" data-closel>Checkout ${ico(I.arrow)}</a><a class="btn block" style="margin-top:8px" href="#/cart" data-closel>View cart</a>` : '';
}
function openMini(opener){ renderMini(); openLayer($('#mini'),opener); }

function openQuick(pid, opener){
  const p=PROD_BY_ID[pid]; if(!p) return; qk={p,v:(p.variants||[]).find(x=>!x.out)?.n||null,qty:1}; drawQuick(); openLayer($('#quick'),opener);
}
let qk={};
function drawQuick(){
  const {p,v,qty}=qk; const maxQ=Math.max(1,p.stock);
  $('#quickBody').innerHTML=`<div class="qk"><img src="${imgOf(p)}" alt="${esc(p.name)}" width="220" height="220"><div>
   <h2 id="quickT">${esc(p.name)}</h2><div class="price">${money(unit(p,v))}</div>
   ${p.variants?`<div class="opt"><h4>Variant / Size</h4><div class="opts" role="radiogroup">${p.variants.map(x=>`<button role="radio" aria-checked="${x.n===v}" class="${x.n===v?'on':''}" data-qv="${esc(x.n)}" ${x.out?'disabled':''}>${esc(x.n)}</button>`).join('')}</div></div>`:''}
   <div class="opt"><h4>Quantity</h4><div class="qty"><button data-qq="-1" aria-label="Decrease">−</button><span>${qty}</span><button data-qq="1" aria-label="Increase" ${qty>=maxQ?'disabled':''}>+</button></div></div>
   <button class="btn red lg block" style="margin-top:16px" data-qadd data-autofocus>${ico(I.cart,'style="width:18px;height:18px"')} Add to Cart</button>
   <a class="btn block" style="margin-top:8px" href="#/product/${p.id}" data-closel>View full details</a></div></div>`;
}

/* ---------- category medallions ---------- */
const medals = () => `<div class="medals">${MEDALS.map(m=>`<a class="medal" href="#/shop${m[0]==='all'?'':'?cats='+m[0]}"><span class="m-disc">${m[0]==='all'?'<b class="m-all">All</b>':`<img class="${MEDAL_PHOTO[m[0]]?'photo':'cut'}" src="${MEDAL_PHOTO[m[0]]||'assets/img/cut/'+MEDAL_CUT[m[0]]+'.png'}" alt="${esc(m[1])}" width="180" height="180" loading="lazy">`}</span><span class="m-name">${esc(m[1])}</span></a>`).join('')}</div>`;
/* ---------- views ---------- */
const STAGE=[['anime-1','helmet-gold','pop-1','diecast-blue'],['suv-red','car-retro','helmet-gold','car-teal'],['knight','gauntlets','nomad','explorer']];
function heroArt(i=0){
  const st=STAGE[i%3], word=['Obsession','Race','Legend'][i%3];
  return `<div class="stage s${i%3}" role="img" aria-label="Collectible figures, a helmet and a model car">
   <span class="bgword" aria-hidden="true">${word}</span><span class="disc"></span><span class="ring2"></span>
   ${st.map((f,j)=>`<span class="o o${j}" style="--d:${[14,26,20,34][j]}"><img src="assets/img/cut/${f}.png" alt="" ${i||j>1?'loading="lazy"':'fetchpriority="high"'}></span>`).join('')}
   <span class="stk stk1">New drop</span><span class="stk stk2"><b>Collector’s</b>picks</span>
   <i class="sp sp1">✦</i><i class="sp sp2">✦</i><i class="sp sp3">✦</i>
  </div>`;
}
const SLIDES=[
  {h:'Find your next',em:'Obsession',p:'Collectibles, figures, anime, pop-culture merch, diecast & unique gifts.',cta:'Shop Now',href:'#/shop'},
  {h:'Born to',em:'Race',p:'Diecast cars and dioramas for the garage shelf.',cta:'Shop Diecast & Diorama',href:'#/shop?group=diecast'},
  {h:'Wear the',em:'Legend',p:'Helmets, props and replicas that finish the display.',cta:'Shop Helmets & Props',href:'#/shop?group=helmets'}];
function heroHTML(){
  return `<section class="hero" aria-roledescription="carousel" aria-label="Featured"><div class="hero-slides" id="heroSlides">${SLIDES.map((s,i)=>`<div class="slide ${i===0?'on':''}" role="group" aria-roledescription="slide" aria-label="${i+1} of 3" ${i?'aria-hidden="true"':''}><div class="wrap hero-in">
    <div>${i?'<h2 class="h1">':'<h1>'}${s.h}<span>${s.em}</span>${i?'</h2>':'</h1>'}<p>${s.p}</p><a class="btn red lg" href="${s.href}" ${i?'tabindex="-1"':''}>${s.cta} ${ico(I.arrow)}</a></div>
    <div class="hero-art">${heroArt(i)}</div></div></div>`).join('')}</div>
    <div class="wrap"><div class="dots" role="tablist" aria-label="Choose slide">${SLIDES.map((_,i)=>`<button role="tab" aria-label="Slide ${i+1}" aria-selected="${i===0}" data-slide="${i}" class="${i===0?'on':''}"></button>`).join('')}</div></div></section>
  <div class="marquee" aria-hidden="true"><div class="mq">${[...Array(2)].map(()=>'<span>Anime &amp; Manga</span><i>✦</i><span>Diecast &amp; Diorama</span><i>✦</i><span>Helmets &amp; Props</span><i>✦</i><span>Pop-Culture</span><i>✦</i><span>Quirky Gifts</span><i>✦</i><span>3 Stores in Bengaluru</span><i>✦</i>').join('')}</div></div>`;
}
let slideI=0, slideT=null;
function goSlide(n){ const sl=$$('#heroSlides .slide'); if(!sl.length) return; slideI=(n+sl.length)%sl.length;
  sl.forEach((e,i)=>{e.classList.toggle('on',i===slideI);e.setAttribute('aria-hidden',i!==slideI);$$('a',e).forEach(a=>a.tabIndex=i===slideI?0:-1);});
  $$('[data-slide]').forEach((d,i)=>{d.classList.toggle('on',i===slideI);d.setAttribute('aria-selected',i===slideI);}); }
function wireHero(){ clearInterval(slideT); slideI=0; const h=$('.hero'); if(!h) return;
  $$('[data-slide]').forEach(d=>d.onclick=()=>{goSlide(+d.dataset.slide);play();});
  const play=()=>{ clearInterval(slideT); if(matchMedia('(prefers-reduced-motion:reduce)').matches) return; slideT=setInterval(()=>goSlide(slideI+1),6500); };
  h.onmouseenter=()=>clearInterval(slideT); h.onmouseleave=play; h.onfocusin=()=>clearInterval(slideT); h.onfocusout=play;
  let x0=null; h.ontouchstart=e=>x0=e.touches[0].clientX; h.ontouchend=e=>{ if(x0==null) return; const dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>50){goSlide(slideI+(dx<0?1:-1));} x0=null; };
  play();
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches) h.addEventListener('mousemove',e=>{ const r=h.getBoundingClientRect(); h.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3)); h.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3)); }); }
function promoBanner(){
  return `<section class="sec"><div class="wrap"><div class="promo" role="region" aria-label="For boys and young adults">
    <div class="pr-txt"><span class="pr-kick">For boys &amp; young adults</span>
      <h2>Level up<br><em>your shelf.</em></h2>
      <p>Diecast speedsters, anime figures, riding helmets &amp; streetwear — picked for the next generation of collectors.</p>
      <div class="pr-chips"><a href="#/shop?cats=diecast">Boys</a><a href="#/shop?cats=anime">Teens</a><a href="#/shop?cats=helmets,apparel">Young adults</a></div>
      <a class="btn black lg" href="#/shop">Shop the drop ${ico(I.arrow)}</a></div>
    <div class="pr-art" aria-hidden="true"><span class="pr-blob b1"></span><span class="pr-blob b2"></span>
      <img class="pa a1" src="assets/img/cut/car-retro.png" alt="" loading="lazy"><img class="pa a2" src="assets/img/cut/scholar.png" alt="" loading="lazy"><img class="pa a3" src="assets/img/cut/helmet-gold.png" alt="" loading="lazy"><img class="pa a4 pa-photo" src="assets/img/src/ninja-street.png" alt="" loading="lazy">
      <i class="pr-s s1">✦</i><i class="pr-s s2">★</i><i class="pr-s s3">✦</i></div></div></div></section>`;
}
function vHome(){
  const news = topItems(10,'added'), best = topItems(10,'pop');
  return `
  ${heroHTML()}
  <div class="wrap"><nav class="cats" aria-label="Shop by category">${CATS.map(c=>`<a class="cat" href="#/${c.id==='more'?'collections':'shop?group='+c.id}">${ico(c.icon)}<span>${esc(c.short)}</span></a>`).join('')}</nav></div>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-h center"><h2>Shop by Category</h2></div>${medals()}</div></section>
  <section class="sec"><div class="wrap"><div class="sec-h"><h2>New Arrivals</h2><a class="viewall" href="#/shop?sort=newest">View All →</a></div>${carousel('New Arrivals',news,blobCard)}</div></section>
  ${promoBanner()}
  <section class="sec"><div class="wrap"><div class="sec-h"><h2>Best Sellers</h2><a class="viewall" href="#/shop?sort=popular">View All →</a></div>${carousel('Best Sellers',best)}</div></section>
  ${recentHTML()}
  <section class="sec"><div class="wrap"><div class="trust">${[[I.lock,'Secure checkout','Trusted payment gateway'],[I.card,'Pay your way','UPI, cards, net banking'],[I.undo,'Easy returns & support','We’re a message away'],[I.pin,'3 Bengaluru stores','Pop in and see it live']].map(t=>`<div>${ico(t[0])}<b>${t[1]}</b><span>${t[2]}</span></div>`).join('')}</div></div></section>
  <section class="sec"><div class="wrap">
    <div class="ig-box">${ico(I.ig)}<div><b>Follow Us @badhabits.official</b><p>Updates, new arrivals, store drops &amp; more.</p></div><a class="btn" href="${IG_URL}" target="_blank" rel="noopener">View Instagram ${ico(I.arrow)}</a></div>
    <div class="ig-grid">${[1,2,3,4,5].map(i=>`<img src="${i%2?photo('store',i):photo('figure',i+2)}" alt="Sample collectibles photo" loading="lazy">`).join('')}</div>
  </div></section>
  <section class="sec"><div class="wrap"><div class="ig-box" style="box-shadow:5px 5px 0 var(--red)">${ico(I.pin)}<div><b>Visit us in Bengaluru</b><p>Malleshwaram · Jayanagar · HSR Layout</p></div><a class="btn red" href="#/stores">Find a store ${ico(I.arrow)}</a></div></div></section>`;
}

/* ----- shop ----- */
function parseQ(){ const q = new URLSearchParams((location.hash.split('?')[1])||''); return q; }
function vShop(){
  const q = parseQ();
  const sel = (q.get('cats')||'').split(',').filter(Boolean);
  const group = q.get('group'); const groupCats = group ? (CAT_MAP[group]||[]) : [];
  const sort = q.get('sort')||'popular';
  const maxP = +(q.get('max')||25000);
  const stockF = q.get('stock')||'';       // 'in' | 'out' | ''
  const term = (q.get('q')||'').trim().toLowerCase();
  const page = +(q.get('page')||1), PER = 12;
  const base = PRODUCTS.filter(p => (!term || p.name.toLowerCase().includes(term)) );
  let list = base.filter(p =>
    (!sel.length || sel.includes(p.cat)) &&
    (!groupCats.length || groupCats.includes(p.cat)) &&
    p.price <= maxP &&
    (stockF==='in' ? p.stock>0 : stockF==='out' ? p.stock<=0 : true));
  const S = {popular:(a,b)=>b.pop-a.pop, newest:(a,b)=>b.added-a.added, low:(a,b)=>a.price-b.price, high:(a,b)=>b.price-a.price};
  list.sort(S[sort]||S.popular);
  const shown = list.slice(0, page*PER);
  const countCat = id => base.filter(p=>p.cat===id).length;
  const chips = [
    ...sel.map(id=>[`cats:${id}`, FILTER_CATS.find(c=>c.id===id)?.name]),
    ...(group?[[`group`, CATS.find(c=>c.id===group)?.name]]:[]),
    ...(maxP<25000?[['max','Up to '+money(maxP)]]:[]),
    ...(stockF?[['stock', stockF==='in'?'In stock':'Out of stock']]:[]),
    ...(term?[['q','“'+q.get('q')+'”']]:[])
  ];
  const title = group ? CATS.find(c=>c.id===group)?.name : sort==='newest'&&!chips.length ? 'New Arrivals' : 'Shop All Products';
  return `${crumbs([['Home','#/'],['Shop',chips.length||sort!=='popular'?'#/shop':null],...(chips.length||sort!=='popular'?[[title,null]]:[])])}
  <div class="wrap"><h1 class="pg-title">${esc(title)}</h1></div>
  <div class="wrap shop">
    <aside class="filters" id="filters" aria-label="Filters">
      <div class="f-grp" style="display:flex;justify-content:space-between;align-items:center;border:0"><h4 style="margin:0">Filters</h4><button class="btn sm filter-btn" data-act="closeF">Done</button></div>
      <div class="f-grp"><h4>Categories</h4>${FILTER_CATS.map(c=>`<label><input type="checkbox" data-fcat="${c.id}" ${sel.includes(c.id)?'checked':''}>${esc(c.name)}<em>${countCat(c.id)}</em></label>`).join('')}</div>
      <div class="f-grp"><h4>Price</h4><input type="range" id="fprice" min="500" max="25000" step="500" value="${maxP}" aria-label="Maximum price"><div class="range-v"><span>₹500</span><b id="fpv">${maxP>=25000?'₹25,000+':'up to '+money(maxP)}</b></div></div>
      <div class="f-grp"><h4>Availability</h4>
        <label><input type="checkbox" data-fstock="in" ${stockF==='in'?'checked':''}>In stock<em>${base.filter(p=>p.stock>0).length}</em></label>
        <label><input type="checkbox" data-fstock="out" ${stockF==='out'?'checked':''}>Out of stock<em>${base.filter(p=>p.stock<=0).length}</em></label></div>
    </aside>
    <section>
      <div class="tool"><button class="btn sm filter-btn" data-act="openF">${ico(I.filter,'style="width:16px;height:16px"')} Filters${chips.length?` (${chips.length})`:''}</button>
        <span class="grow">${list.length} product${list.length===1?'':'s'}</span>
        <label for="sortSel" style="font-size:14px">Sort by:</label>
        <select id="sortSel"><option value="popular">Popular</option><option value="newest">Newest</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select></div>
      ${chips.length?`<div class="chips">${chips.map(c=>`<button class="chip" data-chip="${c[0]}" aria-label="Remove filter ${esc(c[1])}">${esc(c[1])}</button>`).join('')}<button class="chip clear" data-chip="all">Clear all</button></div>`:''}
      ${shown.length?`<div class="grid">${shown.map(card).join('')}</div>`:`<div class="empty"><h3>Nothing here yet</h3><p>No products match those filters.</p><p style="margin-top:14px"><button class="btn red" data-chip="all">Clear filters</button></p></div>`}
      ${shown.length<list.length?`<div class="more"><button class="btn" data-more>Load more (${list.length-shown.length})</button></div>`:''}
    </section>
  </div>`;
}
function setQ(mut){ const q=parseQ(); mut(q); [...q.keys()].forEach(k=>{ if(!q.get(k)) q.delete(k); }); q.delete('page'); const s=q.toString(); location.hash = '#/shop'+(s?'?'+s:''); }
function wireShop(){
  const q = parseQ(); $('#sortSel').value = q.get('sort')||'popular';
  $('#sortSel').onchange = e => setQ(q=>q.set('sort',e.target.value));
  $$('[data-fcat]').forEach(c => c.onchange = () => setQ(q=>{ const s=(q.get('cats')||'').split(',').filter(Boolean); const id=c.dataset.fcat; q.set('cats',(c.checked?[...s,id]:s.filter(x=>x!==id)).join(',')); }));
  $$('[data-fstock]').forEach(c => c.onchange = () => setQ(q=>q.set('stock',c.checked?c.dataset.fstock:'')));
  const r=$('#fprice'); r.oninput=()=>{ $('#fpv').textContent = +r.value>=25000?'₹25,000+':'up to '+money(r.value); };
  r.onchange=()=>setQ(q=>q.set('max',+r.value>=25000?'':r.value));
  $$('[data-chip]').forEach(b => b.onclick = () => setQ(q=>{ const k=b.dataset.chip;
    if(k==='all'){ ['cats','group','max','stock','q'].forEach(x=>q.delete(x)); }
    else if(k.startsWith('cats:')){ q.set('cats',(q.get('cats')||'').split(',').filter(x=>x&&x!==k.slice(5)).join(',')); }
    else q.delete(k); }));
  const m=$('[data-more]'); if(m) m.onclick=()=>{ const q=parseQ(); q.set('page',(+(q.get('page')||1))+1); const y=scrollY; location.hash='#/shop?'+q.toString(); setTimeout(()=>scrollTo(0,y),0); };
}

function vCollections(){
  return `${crumbs([['Home','#/'],['Collections',null]])}<div class="wrap"><h1 class="pg-title">Collections</h1><p class="lead">Pick a lane. Every shelf in the store, online.</p>
  <div style="padding:22px 0 60px">${medals()}</div></div>`;
}

/* ----- product page ----- */
let pdp = {};
function vProduct(id){
  const p = PROD_BY_ID[id]; if(!p) return vNotFound();
  pushRecent(id); pdp = {p, v:(p.variants||[]).find(x=>!x.out)?.n || null, qty:1, img:0, tab:0};
  const rel = PRODUCTS.filter(x=>x.id!==p.id && x.cat===p.cat).concat(PRODUCTS.filter(x=>x.cat!==p.cat)).slice(0,5);
  const catName = FILTER_CATS.find(c=>c.id===p.cat)?.name;
  return `${crumbs([['Home','#/'],['Shop','#/shop'],[catName,'#/shop?cats='+p.cat],[p.name,null]])}
  <div class="wrap"><div class="pdp" id="pdp">${pdpInner()}</div>
  <div class="tabs"><div class="tab-h" role="tablist">${['Product Details','Specifications',"What's in the Box"].map((t,i)=>`<button role="tab" data-tab="${i}" class="${i===0?'on':''}" aria-selected="${i===0}">${t}</button>`).join('')}</div><div class="tab-b" id="tabB"></div></div>
  <section class="sec"><div class="sec-h"><h2>You Might Also Like</h2></div>${carousel('Related',rel)}</section></div>${recentHTML(p.id)}
  <div class="sticky-buy" id="stickyBuy"></div>`;
}
function pdpInner(){
  const {p,v,qty,img} = pdp, price = unit(p,v), out = p.stock<=0;
  const vo = (p.variants||[]).find(x=>x.n===v);
  const maxQ = Math.max(1,p.stock);
  const lowNote = p.stock>0&&p.stock<=5 ? `<p class="stock-note">Only ${p.stock} left</p>` : p.stock<=0 ? '<p class="stock-note">Sold out</p>' : '';
  return `<div class="gal"><div class="thumbs">${[0,1,2,3].map(i=>`<button data-thumb="${i}" class="gb${i} ${imgCls(p)} ${i===img?'on':''}" aria-label="View ${i+1}"><img src="${imgOf(p)}" alt="" width="78" height="78"></button>`).join('')}</div>
    <div class="main-img gb${img} ${imgCls(p)}" id="mainImg" aria-label="Product image, click to zoom">${stockBadge(p)}<img src="${imgOf(p)}" alt="${esc(p.name)}"></div></div>
  <div class="buyp"><span class="cat-l" style="color:var(--n4);font-size:13px">${esc(FILTER_CATS.find(c=>c.id===p.cat)?.name)}</span>
    <h1>${esc(p.name)}</h1>
    <div class="price">${money(price)}${p.mrp?`<s>${money(p.mrp)}</s>`:''}</div>
    <div class="sku">SKU: BH-${String(p.id).padStart(4,'0')}${v?'-'+v.slice(0,2).toUpperCase():''} · ${out?'Out of stock':'In stock'}</div>${lowNote}
    ${p.variants?`<div class="opt"><h4>Variant / Size: <span style="font-weight:500">${esc(v||'')}</span></h4><div class="opts" role="radiogroup">${p.variants.map(x=>`<button role="radio" aria-checked="${x.n===v}" class="${x.n===v?'on':''}" data-var="${esc(x.n)}" ${x.out?'disabled':''}>${esc(x.n)}</button>`).join('')}</div></div>`:''}
    <div class="opt"><h4>Quantity</h4><div class="qty"><button data-q="-1" aria-label="Decrease">−</button><span aria-live="polite">${qty}</span><button data-q="1" aria-label="Increase" ${qty>=maxQ?'disabled':''}>+</button></div></div>
    <div class="buy">${out?`<form class="notify" id="notifyForm"><label for="nm">Sold out — get an email when it’s back</label><div class="pin"><input id="nm" type="email" required placeholder="you@email.com"><button class="btn red sm" type="submit">Notify me</button></div></form>`
   :`<button class="btn red lg block" data-pdpadd>${ico(I.cart,'style="width:20px;height:20px"')} Add to Cart</button>`}
      <button class="btn block ${wish.includes(p.id)?'on':''}" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}">${ico(I.heart,'style="width:18px;height:18px"')} Add to Wishlist</button></div>
    <div class="opt"><h4>${ico(I.pin,'style="width:16px;height:16px;vertical-align:-3px;color:var(--red)"')} Check Delivery</h4>
      <form class="pin" id="pinForm"><input id="pinIn" inputmode="numeric" maxlength="6" placeholder="Enter PIN code" aria-label="PIN code"><button class="btn black sm" type="submit">Check</button></form><div class="pin-msg" id="pinMsg" role="status"></div></div>
    <div class="assure"><div>${ico(I.lock)} Secure checkout</div><div>${ico(I.card)} Multiple payment options</div><div>${ico(I.undo)} Easy returns &amp; support</div></div></div>`;
}
const TABS = p => [
  `<p>${esc(p.name)} — a highly detailed collectible, made for display and for fans of anime, pop-culture and quirky gifting.</p><ul><li>High-quality collectible</li><li>Detailed design and paintwork</li><li>Great for display and gifting</li></ul><p class="note">Placeholder copy — replace with approved product description.</p>`,
  `<table class="spec"><tr><td>Category</td><td>${esc(FILTER_CATS.find(c=>c.id===p.cat)?.name)}</td></tr><tr><td>Material</td><td>To be confirmed</td></tr><tr><td>Dimensions</td><td>To be confirmed</td></tr><tr><td>Weight</td><td>To be confirmed</td></tr><tr><td>Brand</td><td>BADHABITS</td></tr></table>`,
  `<ul><li>1 × ${esc(p.name)}</li><li>Display base / accessories (where applicable)</li><li>Collector packaging</li></ul><p class="note">Placeholder — confirm box contents per product.</p>`];
function wirePdp(){
  const rerender = () => { $('#pdp').innerHTML = pdpInner(); sticky(); };
  const sticky = () => { const {p,v}=pdp; $('#stickyBuy').innerHTML = `<span class="price">${money(unit(p,v))}</span><button class="btn red" data-pdpadd ${p.stock<=0?'disabled':''}>${p.stock<=0?'Sold Out':'Add to Cart'}</button>`; document.body.classList.add('has-sticky'); };
  sticky();
  const tab = i => { pdp.tab=i; $$('[data-tab]').forEach(b=>{const on=+b.dataset.tab===i;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);}); $('#tabB').innerHTML=TABS(pdp.p)[i]; };
  tab(0); $$('[data-tab]').forEach(b=>b.onclick=()=>tab(+b.dataset.tab));
  const root = $('#pdp');
  root.onclick = e => {
    const t = e.target.closest('button'); if(!t) { if(e.target.closest('#mainImg')) $('#mainImg').classList.toggle('zoom'); return; }
    if(t.dataset.thumb!==undefined){ pdp.img=+t.dataset.thumb; rerender(); }
    else if(t.dataset.var){ pdp.v=t.dataset.var; pdp.qty=1; rerender(); }
    else if(t.dataset.q){ pdp.qty=Math.min(Math.max(1,pdp.qty+ +t.dataset.q),Math.max(1,pdp.p.stock)); rerender(); }
  };
  root.addEventListener('mousemove', e => { const m=e.target.closest('#mainImg'); if(m&&m.classList.contains('zoom')){ const r=m.getBoundingClientRect(); m.firstElementChild.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`; }});
  root.addEventListener('submit', e => { if(e.target.id==='notifyForm'){ e.preventDefault(); e.target.innerHTML='<p class="ok" style="font-weight:500">Got it — we’ll let you know. (demo, not stored)</p>'; return; } if(e.target.id!=='pinForm') return; e.preventDefault();
    const v=$('#pinIn').value.trim(), m=$('#pinMsg');
    if(!/^[1-9][0-9]{5}$/.test(v)){ m.className='pin-msg err'; m.textContent='Enter a valid 6-digit Indian PIN code.'; }
    else { m.className='pin-msg ok'; m.textContent='PIN code looks good. Delivery availability & estimate are confirmed at checkout.'; } });
}

/* ----- cart ----- */
function summaryBox(withBtn){
  const st=subtotal(), d=discount(), c=coupon&&COUPONS[coupon];
  return `<div class="box sum"><h3>Order Summary</h3>
   <div class="row"><span>Subtotal</span><b>${money(st)}</b></div>
   ${d?`<div class="row"><span class="ok">Coupon ${esc(coupon)}</span><b class="ok">− ${money(d)}</b></div>`:''}
   <div class="row"><span>Shipping</span><span class="muted">Calculated at checkout</span></div>
   <div class="row tot"><span>Total</span><span>${money(st-d)}</span></div>${withBtn||''}</div>`;
}
function vCart(){
  const L = cartLines();
  if(!L.length) return `${crumbs([['Home','#/'],['Cart',null]])}<div class="wrap empty" style="padding:70px 0"><h3>Your cart is empty</h3><p>Go find something you shouldn't buy.</p><p style="margin-top:16px"><a class="btn red" href="#/shop">Continue Shopping</a></p></div>`;
  return `${crumbs([['Home','#/'],['Cart',null]])}<div class="wrap"><h1 class="pg-title">Your Cart (${itemCount()})</h1>
  <div class="two"><div>${L.map((l,i)=>`<div class="line"><a href="#/product/${l.p.id}"><img src="${imgOf(l.p)}" alt=""></a>
    <div><h3><a href="#/product/${l.p.id}">${esc(l.p.name)}</a></h3>${l.v?`<small>Variant: ${esc(l.v)}</small><br>`:''}<small>${money(unit(l.p,l.v))} each</small>${l.qty>l.p.stock?`<br><small class="err">Only ${l.p.stock} available</small>`:''}</div>
    <div class="rt"><b>${money(unit(l.p,l.v)*l.qty)}</b><div class="qty"><button data-cq="${i}:-1" aria-label="Decrease quantity">−</button><span>${l.qty}</span><button data-cq="${i}:1" aria-label="Increase quantity" ${l.qty>=l.p.stock?'disabled':''}>+</button></div><button class="rm" data-rm="${i}">Remove</button></div></div>`).join('')}
    <form class="coupon" id="cpForm"><input id="cpIn" placeholder="Enter coupon code" aria-label="Coupon code" value="${esc(coupon||'')}"><button class="btn black" type="submit">Apply</button></form><div class="cmsg" id="cpMsg" role="status">${coupon?`<span class="ok">Applied: ${esc(COUPONS[coupon].label)}</span>`:''}</div>
    <a class="btn" href="#/shop">← Continue Shopping</a></div>
  <div>${summaryBox('<a class="btn red lg block" style="margin-top:14px" href="#/checkout">Proceed to Checkout '+ico(I.arrow)+'</a>')}</div></div></div>`;
}
function wireCart(){
  $$('[data-cq]').forEach(b=>b.onclick=()=>{ const [i,d]=b.dataset.cq.split(':').map(Number); const l=cart[i]; l.qty=Math.max(1,Math.min(PROD_BY_ID[l.pid].stock,l.qty+d)); saveCart(); route(true); });
  $$('[data-rm]').forEach(b=>b.onclick=()=>{ cart.splice(+b.dataset.rm,1); if(!cart.length) coupon=null; saveCart(); route(true); });
  const f=$('#cpForm'); if(f) f.onsubmit=e=>{ e.preventDefault(); const c=$('#cpIn').value.trim().toUpperCase(), m=$('#cpMsg');
    if(!c){ coupon=null; saveCart(); return route(true); }
    const def=COUPONS[c]; if(!def){ m.innerHTML='<span class="err">That code isn’t valid.</span>'; return; }
    if(def.min && subtotal()<def.min){ m.innerHTML=`<span class="err">Add ${money(def.min-subtotal())} more to use ${esc(c)}.</span>`; return; }
    coupon=c; saveCart(); route(true); };
}

/* ----- checkout ----- */
function vCheckout(){
  const L=cartLines(); if(!L.length){ location.hash='#/cart'; return ''; }
  const st=subtotal(), d=discount();
  return `${crumbs([['Home','#/'],['Cart','#/cart'],['Checkout',null]])}<div class="wrap"><h1 class="pg-title">Checkout</h1>
  <ol class="stepper" aria-label="Progress"><li class="done">Cart</li><li class="cur" aria-current="step">Details &amp; Payment</li><li>Confirmation</li></ol>
  <form class="two" id="coForm" novalidate>
   <div>
    <div class="step box"><h2><b>1</b>Delivery Details</h2>
      <div class="frow"><div class="fld"><label for="f_name">Full Name *</label><input id="f_name" name="name" autocomplete="name" required><div class="e"></div></div>
      <div class="fld"><label for="f_phone">Phone Number *</label><input id="f_phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit mobile" required><div class="e"></div></div></div>
      <div class="fld"><label for="f_email">Email (for order updates)</label><input id="f_email" name="email" type="email" autocomplete="email"><div class="e"></div></div>
      <div class="fld"><label for="f_addr">Address *</label><input id="f_addr" name="addr" autocomplete="street-address" required><div class="e"></div></div>
      <div class="frow"><div class="fld"><label for="f_pin">PIN Code *</label><input id="f_pin" name="pin" inputmode="numeric" maxlength="6" autocomplete="postal-code" required><div class="e"></div></div>
      <div class="fld"><label for="f_city">City *</label><input id="f_city" name="city" autocomplete="address-level2" required><div class="e"></div></div></div>
      ${getUser()?`<p class="note" style="margin:0">Signed in as ${esc(getUser().email)}</p>`:`<label class="chk"><input type="checkbox" name="acct"> Create an account with these details (optional)</label><p class="note" style="margin:4px 0 0">Already have one? <a class="lnk" href="#/account/login">Sign in</a></p>`}
    </div>
    <div class="step box"><h2><b>2</b>Shipping Method</h2>${SHIP.map((s,i)=>`<label class="pick"><input type="radio" name="ship" value="${s.id}" ${i===0?'checked':''}><span>${s.name}<br><small style="font-weight:500;color:var(--n4)">${s.eta}</small></span><em>${money(s.fee)}</em></label>`).join('')}<p class="note">Demo rates. Live charges come from the shipping partner once connected.</p></div>
    <div class="step box"><h2><b>3</b>Payment Method</h2>
      ${[['upi','UPI (Google Pay, PhonePe, Paytm, etc.)'],['card','Credit / Debit Card'],['nb','Net Banking'],...(COD_ENABLED?[['cod','Cash on Delivery (COD)']]:[])].map((m,i)=>`<label class="pick"><input type="radio" name="pay" value="${m[0]}" ${i===0?'checked':''}><span>${m[1]}</span></label>`).join('')}
      <p class="note">${ico(I.lock,'style="width:13px;height:13px;vertical-align:-2px"')} Card details are never stored on this site; they are entered on the payment gateway’s secure page.</p></div>
   </div>
   <div><div class="box sum" id="coSum"></div></div>
  </form></div>`;
}
function wireCheckout(){
  const f=$('#coForm'); if(!f) return;
  const draw=()=>{ const ship=SHIP.find(s=>s.id===f.ship.value), st=subtotal(), d=discount(), tot=st-d+ship.fee;
    $('#coSum').innerHTML = `<h3>Order Summary</h3>${cartLines().map(l=>`<div class="mini"><img src="${imgOf(l.p)}" alt=""><div>${esc(l.p.name)}<br><small class="muted">${l.v?esc(l.v)+' · ':''}Qty ${l.qty}</small></div><b>${money(unit(l.p,l.v)*l.qty)}</b></div>`).join('')}
    <div class="row" style="margin-top:8px"><span>Subtotal</span><b>${money(st)}</b></div>${d?`<div class="row"><span class="ok">Coupon ${esc(coupon)}</span><b class="ok">− ${money(d)}</b></div>`:''}
    <div class="row"><span>Shipping</span><b>${money(ship.fee)}</b></div><div class="row tot"><span>Total payable</span><span>${money(tot)}</span></div>
    <button class="btn red lg block" type="submit" id="payBtn" style="margin-top:14px">${ico(I.lock,'style="width:18px;height:18px"')} ${f.pay.value==='cod'?'Place Order':'Pay Securely'} · ${money(tot)}</button>
    <p class="note" style="text-align:center">By placing your order you agree to our <a href="#/policy/terms" style="text-decoration:underline">Terms</a>, <a href="#/policy/shipping" style="text-decoration:underline">Shipping</a>, <a href="#/policy/returns" style="text-decoration:underline">Returns</a> &amp; <a href="#/policy/privacy" style="text-decoration:underline">Privacy</a> policies.</p>
    <div class="banner" style="margin:12px 0 0">Demo checkout: no payment is taken until a payment gateway is connected.</div>`; };
  draw(); f.addEventListener('change',draw);
  const saved=store.get('addr',null)||(getUser()?{name:getUser().name,email:getUser().email,phone:getUser().phone||''}:null); if(saved) Object.entries(saved).forEach(([k,v])=>{ if(f[k]&&f[k].type!=='checkbox') f[k].value=v; });
  f.pin.addEventListener('input',()=>{ f.pin.value=f.pin.value.replace(/\D/g,''); if(/^560\d{3}$/.test(f.pin.value)&&!f.city.value) f.city.value='Bengaluru'; });
  f.phone.addEventListener('input',()=>{ f.phone.value=f.phone.value.replace(/[^\d+\s]/g,''); });
  const rules = {name:v=>v.trim().length>=2||'Enter your full name', phone:v=>/^[6-9]\d{9}$/.test(v.replace(/[\s+-]|^91/g,''))||'Enter a valid 10-digit mobile number',
    email:v=>!v||/^\S+@\S+\.\S+$/.test(v)||'Enter a valid email', addr:v=>v.trim().length>=6||'Enter your address', pin:v=>/^[1-9]\d{5}$/.test(v)||'Enter a valid 6-digit PIN code', city:v=>v.trim().length>=2||'Enter your city'};
  const check = el => { const r=rules[el.name]; if(!r) return true; const res=r(el.value); const e=el.parentElement.querySelector('.e'); el.classList.toggle('bad',res!==true); e.textContent=res===true?'':res; return res===true; };
  $$('.fld input',f).forEach(el=>el.addEventListener('blur',()=>check(el)));
  f.onsubmit = e => { e.preventDefault();
    const bad=$$('.fld input',f).filter(el=>!check(el)); if(bad.length){ bad[0].focus(); return toast('Please fix the highlighted fields'); }
    store.set('addr',{name:f.name.value,phone:f.phone.value,email:f.email.value,addr:f.addr.value,pin:f.pin.value,city:f.city.value});
    const btn=$('#payBtn'); btn.disabled=true; btn.textContent='Processing…';
    setTimeout(()=>{ /* STUB: replace with server-side order creation + gateway session */
      const ship=SHIP.find(s=>s.id===f.ship.value), st=subtotal(), d=discount();
      const order={id:'BH'+Math.floor(100000+Math.random()*900000), at:new Date().toISOString(), total:st-d+ship.fee, pay:f.pay.value, status:f.pay.value==='cod'?'placed':'placed',
        items:cartLines().map(l=>({pid:l.pid,name:l.p.name,v:l.v,qty:l.qty,price:unit(l.p,l.v)})), sub:st, disc:d, ship:ship.fee, city:f.city.value,
        ship_to:{name:f.name.value,addr:f.addr.value,city:f.city.value,pin:f.pin.value}};
      const all=store.get('orders',{}); all[order.id]=order; store.set('orders',all);
      if(f.acct&&f.acct.checked&&!getUser()&&/^\S+@\S+\.\S+$/.test(f.email.value)){ const em=f.email.value.trim().toLowerCase(); const ac=store.get('accounts',{}); ac[em]=ac[em]||{name:f.name.value.trim(),email:em,phone:f.phone.value.replace(/\D/g,'').slice(-10)}; store.set('accounts',ac); store.set('user',ac[em]); }
      cart=[]; coupon=null; saveCart(); location.hash='#/order/'+order.id; },900);
  };
}

/* ----- order confirmation ----- */
const PAYN={upi:'UPI',card:'Credit / Debit Card',nb:'Net Banking',cod:'Cash on Delivery'};
function vOrder(id){
  const o=store.get('orders',{})[id]; if(!o) return vNotFound('We couldn’t find that order.');
  const pend=o.status==='pending';
  const dt=new Date(o.at).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  return `<div class="wrap"><div class="done"><div class="tick ${pend?'pend':''}">${ico(pend?'<path d="M12 7v6l4 2"/>':I.tick)}</div>
  <h1>${pend?'Payment Pending':'Order Placed Successfully!'}</h1><p>Thank you for shopping with <b>BADHABITS</b>.<br>Your order <b>#${o.id}</b> has been ${pend?'received and is awaiting payment confirmation':'confirmed'}.</p>
  <div class="box det"><h3 style="margin-bottom:6px">Order Details</h3><div class="row"><span>Order ID</span><b>#${o.id}</b></div><div class="row"><span>Order Date</span><b>${dt}</b></div><div class="row"><span>Total Amount</span><b>${money(o.total)}</b></div><div class="row"><span>Payment Method</span><b>${PAYN[o.pay]}</b></div></div>
  <a class="btn red lg block" href="#/track?id=${o.id}">Track Your Order ${ico(I.arrow)}</a>${getUser()?`<a class="btn block" style="margin-top:8px" href="#/account/order/${o.id}">View order details</a>`:`<a class="btn block" style="margin-top:8px" href="#/account/register">Create an account to follow your orders</a>`}
  <div class="assure3"><div>${ico(I.mail)}Order confirmation sent</div><div>${ico(I.truck)}We’ll update you at every step</div><div>${ico(I.box)}Secure &amp; safe packaging</div></div>
  <a class="btn block lg" href="#/shop">Continue Shopping</a></div></div>`;
}

/* ----- stores / about / misc ----- */
function vStores(){
  return `${crumbs([['Home','#/'],['Stores',null]])}<div class="wrap"><h1 class="pg-title">Our Stores in Bengaluru</h1><p class="lead">Visit a BADHABITS store near you and explore a wide range of collectibles, figures, merchandise and unique gifts.</p>
  <div class="stores"><div>${STORES.map((s,i)=>`<div class="scard ${i===0?'on':''}" data-store="${s.id}"><img src="${photo('store',s.seed)}" alt="${esc(s.name)} store (sample photo)" loading="lazy"><div><b>${esc(s.name)}</b><span>Bengaluru</span></div><a class="go" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.q)}" aria-label="Directions to ${esc(s.name)}">${ico(I.arrow)}</a></div>`).join('')}
    <p class="note">Store photos, exact addresses, opening hours and phone numbers will be added once verified.</p></div>
  <div class="map" id="map"><svg viewBox="0 0 400 330" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="330" fill="#e9ede7"/><path d="M0 90C90 70 150 120 230 95S350 40 400 60V0H0z" fill="#d6e6c8"/><path d="M0 250C80 240 120 290 200 280S330 300 400 270v60H0z" fill="#d2e3f0"/><g stroke="#fff" stroke-width="9" fill="none"><path d="M-10 160L410 140"/><path d="M120 -10L170 340"/><path d="M290 -10L250 340"/></g><g stroke="#d8d3cc" stroke-width="3" fill="none"><path d="M-10 220L410 200M50 0L90 330M340 0L330 330M0 40L400 20"/></g></svg>
    <div style="position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);background:#fff;border:2px solid var(--black);border-radius:6px;padding:3px 12px;font-weight:500;font-size:13px">Bengaluru</div>
    ${STORES.map((s,i)=>`<button class="pin-m ${i===0?'on':''}" style="left:${s.x}%;top:${s.y}%" data-pin="${s.id}" aria-label="${esc(s.name)} store">${ico('<path d="M12 22s7-6.500 7-12a7 7 0 00-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="10" r="2.500" fill="#fff" stroke="none"/>')}</button>`).join('')}
    <div class="map-info" id="mapInfo"></div></div></div>
  <div class="about"><img src="${photo('store',1)}" alt="Store interior (sample photo)" loading="lazy"><div><h2>About BADHABITS</h2><p>BADHABITS is a Bengaluru-based gift and collectibles retailer for fans of anime, manga and pop-culture. From figures and statues to diecast models, apparel and quirky gifts — we bring everything you love under one roof.</p><p style="margin-top:10px"><a class="btn" href="#/about">Read our story ${ico(I.arrow)}</a></p><p class="note">Draft copy from the design brief — pending approved About Us text.</p></div></div>
  <div class="vals"><div>${ico(I.users)}For Fans &amp; Collectors</div><div>${ico(I.box)}Wide Range of Products</div><div>${ico(I.pin)}Multiple Stores in Bengaluru</div><a href="#/contact" style="display:contents"><div style="border:0">${ico(I.chat)}Reach Out to Us</div></a></div></div>`;
}
function wireStores(){
  const show=id=>{ const s=STORES.find(x=>x.id===id);
    $$('[data-pin]').forEach(b=>b.classList.toggle('on',b.dataset.pin===id)); $$('.scard').forEach(c=>c.classList.toggle('on',c.dataset.store===id));
    $('#mapInfo').innerHTML=`<span><b>${esc(s.name)}</b> · Bengaluru</span><a class="btn red sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.q)}">Directions</a>`; };
  show(STORES[0].id); $$('[data-pin]').forEach(b=>b.onclick=()=>show(b.dataset.pin)); $$('.scard').forEach(c=>c.onclick=e=>{ if(!e.target.closest('a')) show(c.dataset.store); });
}
function vAbout(){ return `${crumbs([['Home','#/'],['About',null]])}<div class="wrap prose"><h1 class="pg-title">About BADHABITS</h1><p>BADHABITS is a Bengaluru-based gift and collectibles retailer for fans of anime, manga and pop-culture. From figures and statues to diecast models, helmets, apparel and quirky gifts — we bring everything you love under one roof, online and in three stores across the city.</p><div class="banner" style="margin-top:20px">Draft copy from the design brief. Replace with the approved About Us text.</div><p><a class="btn red" href="#/stores">Find our stores ${ico(I.arrow)}</a></p></div>`; }
function vContact(){ return `${crumbs([['Home','#/'],['Contact',null]])}<div class="wrap prose"><h1 class="pg-title">Contact Us</h1><p>Questions about an order, a restock or a product? Send us a note or DM us on Instagram.</p>
  <form id="ctForm" class="box" style="margin-top:18px"><div class="fld"><label for="c1">Name</label><input id="c1" required></div><div class="fld"><label for="c2">Email</label><input id="c2" type="email" required></div><div class="fld"><label for="c3">Message</label><textarea id="c3" rows="4" required></textarea></div><button class="btn red" type="submit">Send message</button><p class="note">Demo form — messages are not sent anywhere yet. Contact email, phone and WhatsApp will be added once supplied.</p></form>
  <p style="margin-top:18px"><a class="btn" href="${IG_URL}" target="_blank" rel="noopener">${ico(I.ig,'style="width:18px;height:18px"')} @badhabits.official</a></p></div>`; }
const POL = {
  shipping:['Shipping & Delivery','Delivery timelines, charges and serviceable PIN codes will be published here once confirmed with the shipping partner.'],
  returns:['Returns & Refunds','Return, cancellation and refund rules (including opened or limited-edition collectible packaging) will be published here once confirmed.'],
  terms:['Terms & Conditions','Terms and conditions will be published here once approved.'],
  privacy:['Privacy Policy','The privacy policy will be published here once approved.']};
function vPolicy(k){ const p=POL[k]; if(!p) return vNotFound(); return `${crumbs([['Home','#/'],[p[0],null]])}<div class="wrap prose"><h1 class="pg-title">${p[0]}</h1><div class="banner">Policy text pending — placeholder page.</div><p>${p[1]}</p></div>`; }
function vWishlist(){ const L=wish.map(id=>PROD_BY_ID[id]).filter(Boolean); return `${crumbs([['Home','#/'],['Wishlist',null]])}<div class="wrap"><h1 class="pg-title">Wishlist</h1>${L.length?`<div class="grid" style="padding-bottom:60px">${L.map(card).join('')}</div>`:'<div class="empty"><h3>Nothing saved yet</h3><p>Tap the heart on anything you want to come back to.</p></div>'}</div>`; }
function vNotFound(m){ return `<div class="wrap empty" style="padding:90px 0"><h3>Page not found</h3><p>${esc(m||'That page wandered off.')}</p><p style="margin-top:16px"><a class="btn red" href="#/">Back home</a></p></div>`; }

/* ================= v4 pages: account, search, added-to-cart, orders, tracking ================= */
const fmtDate = d => new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const getUser = () => store.get('user', null);
const STEPS = [['placed','Order placed'],['confirmed','Confirmed'],['packed','Packed'],['shipped','Shipped'],['out','Out for delivery'],['delivered','Delivered']];
const stepIdx = st => Math.max(0, STEPS.findIndex(s=>s[0]===st));
const allOrders = () => Object.values(store.get('orders',{})).sort((a,b)=>new Date(b.at)-new Date(a.at));
const statusLabel = o => o.status==='pending' ? 'Payment pending' : STEPS[stepIdx(o.status)][1];
const PAYN2 = {upi:'UPI',card:'Credit / Debit Card',nb:'Net Banking',cod:'Cash on Delivery'};

function seedDemoOrders(){
  const all = store.get('orders',{}); if(Object.keys(all).some(k=>all[k].demo)) return;
  const mk=(id,daysAgo,status,lines,pay)=>{ const items=lines.map(([pid,v0,qty])=>{ const p=PROD_BY_ID[pid], v=v0||p.variants?.[0]?.n||null; return {pid,name:p.name,v,qty,price:unit(p,v)}; });
    const sub=items.reduce((s,i)=>s+i.price*i.qty,0); const ship=99; const at=new Date(Date.now()-daysAgo*864e5).toISOString();
    return {id,at,status,pay,items,sub,disc:0,ship,total:sub+ship,city:'Bengaluru',demo:true}; };
  const a=mk('BH482913',16,'delivered',[[12,null,1],[18,null,1]],'upi'), b=mk('BH557204',2,'shipped',[[4,null,1],[16,null,2]],'card');
  all[a.id]=a; all[b.id]=b; store.set('orders',all);
}

/* ---------- auth ---------- */
function pwScore(p){ let s=0; if(p.length>=8)s++; if(/[A-Z]/.test(p)&&/[a-z]/.test(p))s++; if(/\d/.test(p))s++; if(/[^A-Za-z0-9]/.test(p)||p.length>=12)s++; return s; }
function vAuth(mode){
  const tabs=`<div class="auth-tabs" role="tablist"><a role="tab" aria-selected="${mode==='login'}" class="${mode==='login'?'on':''}" href="#/account/login">Sign in</a><a role="tab" aria-selected="${mode==='register'}" class="${mode==='register'?'on':''}" href="#/account/register">Create account</a></div>`;
  const pw=(id,label,ac)=>`<div class="fld"><label for="${id}">${label}</label><div class="pw"><input id="${id}" name="${id}" type="password" autocomplete="${ac}" required><button type="button" class="pw-t" data-pw="${id}" aria-label="Show password">${ico(I.eye,'style="width:18px;height:18px"')}</button></div><div class="e"></div></div>`;
  let form='';
  if(mode==='login') form=`<h1>Welcome back</h1><p class="muted">Sign in to track orders and check out faster.</p>
    <form id="authForm" data-mode="login" novalidate><div class="fld"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required><div class="e"></div></div>
    ${pw('password','Password','current-password')}
    <div class="auth-row"><label class="chk"><input type="checkbox" name="remember" checked> Remember me</label><a href="#/account/forgot" class="lnk">Forgot password?</a></div>
    <button class="btn red lg block" type="submit">Sign in</button></form>
    <p class="auth-alt">New to BADHABITS? <a class="lnk" href="#/account/register">Create an account</a></p>`;
  else if(mode==='register') form=`<h1>Create your account</h1><p class="muted">Takes a minute. Track orders, save addresses and your wishlist.</p>
    <form id="authForm" data-mode="register" novalidate><div class="frow"><div class="fld"><label for="name">Full name</label><input id="name" name="name" autocomplete="name" required><div class="e"></div></div>
    <div class="fld"><label for="phone">Mobile number</label><input id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit mobile" required><div class="e"></div></div></div>
    <div class="fld"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required><div class="e"></div></div>
    ${pw('password','Password','new-password')}
    <div class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="note" id="pwHint" style="margin:-4px 0 12px">Use 8+ characters with upper & lower case, a number or symbol.</p>
    <label class="chk"><input type="checkbox" name="terms" required> I agree to the <a class="lnk" href="#/policy/terms">Terms</a> and <a class="lnk" href="#/policy/privacy">Privacy Policy</a></label><div class="e" id="termsE"></div>
    <label class="chk"><input type="checkbox" name="news"> Send me drops, restocks & store events</label>
    <button class="btn red lg block" style="margin-top:14px" type="submit">Create account</button></form>
    <p class="auth-alt">Already have an account? <a class="lnk" href="#/account/login">Sign in</a></p>`;
  else form=`<h1>Reset your password</h1><p class="muted">Enter your email and we’ll send a reset link.</p>
    <form id="authForm" data-mode="forgot" novalidate><div class="fld"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required><div class="e"></div></div>
    <button class="btn red lg block" type="submit">Send reset link</button></form><p class="auth-alt"><a class="lnk" href="#/account/login">← Back to sign in</a></p>`;
  return `${crumbs([['Home','#/'],['Account',null]])}<div class="wrap auth"><div class="auth-card box">${mode==='forgot'?'':tabs}${form}
    <p class="note" style="margin-top:16px">${ico(I.lock,'style="width:13px;height:13px;vertical-align:-2px"')} Design preview: accounts are stored in this browser only and no password is saved.</p></div>
    <aside class="auth-side"><h2>Join the club</h2><ul>${[[I.box,'Track every order','Live status from placed to delivered.'],[I.heart,'Wishlist & restock alerts','Save what you love and come back to it.'],[I.pin,'Faster checkout','Saved addresses, fewer taps.'],[I.mail,'First to know','Drops and store events, no spam.']].map(x=>`<li>${ico(x[0])}<div><b>${x[1]}</b><span>${x[2]}</span></div></li>`).join('')}</ul>
    <img src="assets/img/cut/anime-1.png" alt="" class="auth-fig" loading="lazy"></aside></div>`;
}
function wireAuth(){
  const f=$('#authForm'); if(!f) return; const mode=f.dataset.mode;
  const setE=(el,msg)=>{ el.classList.toggle('bad',!!msg); const e=el.closest('.fld')?.querySelector('.e'); if(e) e.textContent=msg||''; return !msg; };
  const V={ name:v=>v.trim().length>=2?'':'Enter your full name', phone:v=>/^[6-9]\d{9}$/.test(v.replace(/[\s+-]|^91/g,''))?'':'Enter a valid 10-digit mobile number',
    email:v=>/^\S+@\S+\.\S+$/.test(v.trim())?'':'Enter a valid email address', password:v=>mode==='register'?(pwScore(v)>=2&&v.length>=8?'':'Use 8+ characters with upper & lower case, a number or symbol'):(v.length>=8?'':'Password must be at least 8 characters') };
  $$('input',f).forEach(el=>{ if(V[el.name]) el.addEventListener('blur',()=>setE(el,V[el.name](el.value))); });
  $$('[data-pw]',f).forEach(b=>b.onclick=()=>{ const i=$('#'+b.dataset.pw); const show=i.type==='password'; i.type=show?'text':'password'; b.setAttribute('aria-label',show?'Hide password':'Show password'); });
  const pwi=$('#password',f); if(mode==='register'&&pwi) pwi.addEventListener('input',()=>{ const s=pwScore(pwi.value); $$('.meter i',f).forEach((x,i)=>x.className=i<s?'s'+s:''); });
  f.onsubmit=e=>{ e.preventDefault(); let ok=true, first=null;
    $$('input',f).forEach(el=>{ if(V[el.name]){ const r=setE(el,V[el.name](el.value)); if(!r){ok=false; first=first||el;} } });
    if(mode==='register'){ if(!f.terms.checked){ $('#termsE').textContent='Please accept the terms to continue'; ok=false; } else $('#termsE').textContent=''; }
    if(!ok){ (first||f.terms).focus(); return; }
    const accounts=store.get('accounts',{}); const em=f.email.value.trim().toLowerCase();
    if(mode==='forgot'){ f.innerHTML='<p class="ok" style="font-weight:500">If an account exists for that email, a reset link is on its way. (demo, nothing is sent)</p>'; return; }
    if(mode==='register'){ if(accounts[em]){ setE(f.email,'An account with this email already exists — sign in instead'); f.email.focus(); return; }
      accounts[em]={name:f.name.value.trim(),email:em,phone:f.phone.value.replace(/\D/g,'').slice(-10)}; store.set('accounts',accounts); store.set('user',accounts[em]); seedDemoOrders(); toast('Account created — welcome!'); location.hash='#/account'; }
    else { const acc=accounts[em]; if(!acc){ setE(f.email,'No account found for this email — create one first'); f.email.focus(); return; }
      store.set('user',acc); seedDemoOrders(); toast('Signed in'); location.hash='#/account'; } };
}

/* ---------- account area ---------- */
function acctNav(cur,u){
  const L=[['','Overview',I.users],['orders','Orders',I.box],['addresses','Addresses',I.pin],['profile','Profile',I.users]];
  return `<aside class="acct-nav box"><div class="av">${esc((u.name||'?').trim()[0].toUpperCase())}</div><b>${esc(u.name)}</b><span class="muted">${esc(u.email)}</span>
   <nav aria-label="Account">${L.map(l=>`<a href="#/account${l[0]?'/'+l[0]:''}" class="${cur===l[0]?'on':''}" ${cur===l[0]?'aria-current="page"':''}>${ico(l[2],'style="width:18px;height:18px"')}${l[1]}</a>`).join('')}<a href="#/wishlist">${ico(I.heart,'style="width:18px;height:18px"')}Wishlist</a><button class="lnk-btn" data-logout>Sign out</button></nav></aside>`;
}
function orderCard(o){
  const its=o.items||[]; const th=its.slice(0,3).map(i=>PROD_BY_ID[i.pid]?`<img src="${imgOf(PROD_BY_ID[i.pid])}" alt="">`:'').join('');
  return `<article class="ocard box"><div class="o-top"><div><b>#${o.id}</b><span class="muted">${fmtDate(o.at)}${o.demo?' · demo order':''}</span></div><span class="pill st-${o.status}">${statusLabel(o)}</span></div>
   <div class="o-mid"><div class="o-th">${th}${its.length>3?`<span>+${its.length-3}</span>`:''}</div><div class="o-info"><span>${its.reduce((s,i)=>s+i.qty,0)} item${its.reduce((s,i)=>s+i.qty,0)===1?'':'s'}</span><b>${money(o.total)}</b></div></div>
   <div class="o-act"><a class="btn sm black" href="#/account/order/${o.id}">View details</a><a class="btn sm" href="#/track?id=${o.id}">Track</a><button class="btn sm" data-rebuy="${o.id}">Buy again</button></div></article>`;
}
function vAccountArea(sub,id){
  const u=getUser(); if(!u) return vAuth('login');
  let body='', cur=sub||'';
  const orders=allOrders();
  if(!sub){
    const last=orders[0];
    body=`<h1 class="pg-title">Hi, ${esc(u.name.split(' ')[0])} 👋</h1><p class="lead">Here’s what’s happening with your account.</p>
     <div class="stats"><a class="box" href="#/account/orders"><b>${orders.length}</b><span>Orders</span></a><a class="box" href="#/wishlist"><b>${wish.length}</b><span>Wishlist items</span></a><a class="box" href="#/cart"><b>${itemCount()}</b><span>In your cart</span></a></div>
     <h2 class="h2">Latest order</h2>${last?orderCard(last):'<div class="empty box"><h3>No orders yet</h3><p>When you place one it will show up here.</p><p style="margin-top:12px"><a class="btn red" href="#/shop">Start shopping</a></p></div>'}`;
  } else if(sub==='orders'){
    const f=parseQ().get('f')||'all'; const list=orders.filter(o=>f==='all'||(f==='delivered'?o.status==='delivered':o.status!=='delivered'));
    body=`<h1 class="pg-title">Your orders</h1><div class="chips" role="tablist">${[['all','All'],['open','In progress'],['delivered','Delivered']].map(t=>`<a class="chip-l ${f===t[0]?'on':''}" href="#/account/orders?f=${t[0]}">${t[1]}</a>`).join('')}</div>
     ${list.length?list.map(orderCard).join(''):'<div class="empty box"><h3>No orders here</h3><p>Nothing matches this filter.</p></div>'}`;
  } else if(sub==='order'){
    const o=store.get('orders',{})[id]; body=o?orderDetail(o):vNotFound('We couldn’t find that order.'); cur='orders';
  } else if(sub==='addresses'){
    const a=store.get('addr',null);
    body=`<h1 class="pg-title">Saved address</h1>${a?`<div class="box addr"><span class="pill">Default</span><b>${esc(a.name)}</b><p>${esc(a.addr)}<br>${esc(a.city)} – ${esc(a.pin)}</p><p class="muted">${esc(a.phone)}${a.email?' · '+esc(a.email):''}</p><button class="btn sm" data-delAddr>Remove</button></div>`:'<p class="muted">No saved address yet. One is saved automatically at checkout, or add it below.</p>'}
     <h2 class="h2">${a?'Edit address':'Add an address'}</h2><form id="addrForm" class="box" novalidate>
     <div class="frow"><div class="fld"><label for="a1">Full name</label><input id="a1" name="name" value="${esc(a?.name||u.name)}" required></div><div class="fld"><label for="a2">Phone</label><input id="a2" name="phone" value="${esc(a?.phone||u.phone||'')}" inputmode="numeric" required></div></div>
     <div class="fld"><label for="a3">Address</label><input id="a3" name="addr" value="${esc(a?.addr||'')}" required></div>
     <div class="frow"><div class="fld"><label for="a4">PIN code</label><input id="a4" name="pin" value="${esc(a?.pin||'')}" inputmode="numeric" maxlength="6" required></div><div class="fld"><label for="a5">City</label><input id="a5" name="city" value="${esc(a?.city||'')}" required></div></div>
     <div class="e" id="addrE"></div><button class="btn red" type="submit">Save address</button></form>`;
  } else if(sub==='profile'){
    body=`<h1 class="pg-title">Profile</h1><form id="profForm" class="box" novalidate><div class="fld"><label for="p1">Full name</label><input id="p1" name="name" value="${esc(u.name)}" required></div>
     <div class="fld"><label for="p2">Email</label><input id="p2" value="${esc(u.email)}" disabled></div><div class="fld"><label for="p3">Mobile number</label><input id="p3" name="phone" value="${esc(u.phone||'')}" inputmode="numeric"></div>
     <div class="e" id="profE"></div><button class="btn red" type="submit">Save changes</button></form><p style="margin-top:18px"><button class="btn" data-logout>Sign out</button></p>`;
  } else body=vNotFound();
  return `${crumbs([['Home','#/'],['Account',sub?'#/account':null],...(sub?[[({orders:'Orders',order:'Order',addresses:'Addresses',profile:'Profile'})[sub]||'',null]]:[])])}<div class="wrap acct">${acctNav(cur,u)}<section class="acct-main">${body}</section></div>`;
}
function wireAccount(){
  $$('[data-logout]').forEach(b=>b.onclick=()=>{ store.set('user',null); toast('Signed out'); location.hash='#/'; });
  $$('[data-rebuy]').forEach(b=>b.onclick=()=>{ const o=store.get('orders',{})[b.dataset.rebuy]; let n=0; (o?.items||[]).forEach(i=>{ const p=PROD_BY_ID[i.pid]; if(p&&p.stock>0){ const v=i.v||p.variants?.find(x=>!x.out)?.n||null; const ex=cart.find(l=>l.pid===i.pid&&l.v===v); if(ex) ex.qty=Math.min(p.stock,ex.qty+i.qty); else cart.push({pid:i.pid,v,qty:Math.min(p.stock,i.qty)}); n++; } }); saveCart(); toast(n?'Items added to your cart':'Those items are unavailable'); if(n) openMini(b); });
  const af=$('#addrForm'); if(af) af.onsubmit=e=>{ e.preventDefault(); const d=Object.fromEntries(new FormData(af)); const er=$('#addrE');
    if(!d.name.trim()||!d.addr.trim()||!d.city.trim()) return er.textContent='Please fill in all fields.'; if(!/^[1-9]\d{5}$/.test(d.pin)) return er.textContent='Enter a valid 6-digit PIN code.'; if(!/^[6-9]\d{9}$/.test((d.phone||'').replace(/\D/g,'').slice(-10))) return er.textContent='Enter a valid 10-digit mobile number.';
    store.set('addr',{...(store.get('addr',{})||{}),...d}); toast('Address saved'); route(true); };
  const dd=$('[data-delAddr]'); if(dd) dd.onclick=()=>{ store.set('addr',null); toast('Address removed'); route(true); };
  const pf=$('#profForm'); if(pf) pf.onsubmit=e=>{ e.preventDefault(); const n=pf.name.value.trim(); if(n.length<2) return $('#profE').textContent='Enter your name.'; const u={...getUser(),name:n,phone:pf.phone.value.replace(/\D/g,'').slice(-10)}; store.set('user',u); const acc=store.get('accounts',{}); acc[u.email]=u; store.set('accounts',acc); toast('Profile updated'); route(true); };
}

/* ---------- order detail + tracking ---------- */
function timeline(o){
  if(o.status==='pending') return '<div class="banner">Payment pending — your order will be confirmed once payment completes.</div>';
  const i=stepIdx(o.status);
  return `<ol class="tl">${STEPS.map((s,n)=>`<li class="${n<i?'t-done':n===i?'t-cur':''}"><span class="dot">${n<=i?ico(I.tick,'style="width:12px;height:12px;stroke:#fff;stroke-width:3.5"'):''}</span><b>${s[1]}</b></li>`).join('')}</ol>
   <p class="note">Live courier tracking and notifications appear here once a shipping partner is connected. Status shown is demo data.</p>`;
}
function orderDetail(o){
  const its=o.items||[], a=store.get('addr',null);
  return `<div class="o-head"><div><h1 class="pg-title" style="margin:0">Order #${o.id}</h1><span class="muted">Placed on ${fmtDate(o.at)}${o.demo?' · demo order':''}</span></div><span class="pill st-${o.status}">${statusLabel(o)}</span></div>
   <div class="box" style="margin:16px 0">${timeline(o)}</div>
   <div class="o-grid"><div class="box"><h3 class="h3">Items</h3>${its.length?its.map(i=>{ const p=PROD_BY_ID[i.pid]; return `<div class="mini">${p?`<img src="${imgOf(p)}" alt="">`:''}<div>${p?`<a href="#/product/${p.id}">${esc(i.name)}</a>`:esc(i.name)}<br><small class="muted">${i.v?esc(i.v)+' · ':''}Qty ${i.qty}</small></div><b>${i.price?money(i.price*i.qty):''}</b></div>`; }).join(''):'<p class="muted">Item details unavailable.</p>'}</div>
   <div><div class="box"><h3 class="h3">Summary</h3>${o.sub!=null?`<div class="row"><span>Subtotal</span><b>${money(o.sub)}</b></div>${o.disc?`<div class="row"><span class="ok">Discount</span><b class="ok">− ${money(o.disc)}</b></div>`:''}<div class="row"><span>Shipping</span><b>${money(o.ship||0)}</b></div>`:''}<div class="row tot"><span>Total</span><span>${money(o.total)}</span></div><div class="row"><span class="muted">Payment</span><span>${PAYN2[o.pay]||''}</span></div></div>
   <div class="box" style="margin-top:14px"><h3 class="h3">Delivery address</h3>${o.ship_to?`<p>${esc(o.ship_to.name)}<br>${esc(o.ship_to.addr)}<br>${esc(o.ship_to.city)} – ${esc(o.ship_to.pin)}</p>`:a?`<p>${esc(a.name)}<br>${esc(a.addr)}<br>${esc(a.city)} – ${esc(a.pin)}</p>`:`<p class="muted">${esc(o.city||'—')}</p>`}</div></div></div>
   <div class="o-act" style="margin-top:16px"><button class="btn red" data-rebuy="${o.id}">Buy again</button><button class="btn" onclick="window.print()">Print invoice</button><a class="btn" href="#/contact">Need help?</a></div>`;
}
function vTrack(){
  const q=parseQ(); const id=(q.get('id')||'').replace('#','').toUpperCase(); const o=id?store.get('orders',{})[id]:null;
  return `${crumbs([['Home','#/'],['Track order',null]])}<div class="wrap prose" style="max-width:860px"><h1 class="pg-title">Track your order</h1><p class="lead">Enter your order ID to see where it is.</p>
   <form id="trackForm" class="box track-f" novalidate><div class="fld"><label for="tid">Order ID</label><input id="tid" name="id" placeholder="e.g. BH123456" value="${esc(id)}" required></div><button class="btn red" type="submit">Track</button></form>
   ${id&&!o?'<div class="banner" role="alert" style="margin-top:14px">We couldn’t find order <b>'+esc(id)+'</b> in this browser. Check the ID from your confirmation message.</div>':''}
   ${o?`<div class="box" style="margin-top:16px"><div class="o-head"><div><b>Order #${o.id}</b><br><span class="muted">${fmtDate(o.at)} · ${money(o.total)}</span></div><span class="pill st-${o.status}">${statusLabel(o)}</span></div>${timeline(o)}<p style="margin-top:12px"><a class="btn sm" href="#/account/order/${o.id}">View full details</a></p></div>`:''}</div>`;
}

/* ---------- search results page ---------- */
const SYN = {figure:'figures',figurine:'figures',car:'diecast',cars:'diecast',toy:'gifts',gift:'gifts',tee:'shirt',tshirt:'shirt',hoodies:'hoodie',manga:'anime',statue:'statue',helmets:'helmet'};
function searchProducts(term){
  const toks=term.toLowerCase().split(/\s+/).filter(Boolean).map(t=>SYN[t]||t); if(!toks.length) return [];
  return PRODUCTS.map(p=>{ const hay=(p.name+' '+(FILTER_CATS.find(c=>c.id===p.cat)?.name||'')+' '+p.cat).toLowerCase(); let sc=0, all=true;
    toks.forEach(t=>{ if(hay.includes(t)){ sc+= p.name.toLowerCase().includes(t)?3:1; } else all=false; }); return {p,sc:all?sc:0}; }).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc||b.p.pop-a.p.pop).map(x=>x.p);
}
function vSearch(){
  const q=parseQ(); const term=(q.get('q')||'').trim(); const sort=q.get('sort')||'rel'; const cat=q.get('cat')||'';
  let res=searchProducts(term); const catCounts={}; res.forEach(p=>catCounts[p.cat]=(catCounts[p.cat]||0)+1);
  if(cat) res=res.filter(p=>p.cat===cat);
  const S={rel:null,low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,newest:(a,b)=>b.added-a.added}; if(S[sort]) res=[...res].sort(S[sort]);
  const catHits=term?FILTER_CATS.filter(c=>c.name.toLowerCase().includes(term.toLowerCase())||term.toLowerCase().split(/\s+/).some(t=>t.length>2&&c.name.toLowerCase().includes(t))):[];
  const hist=store.get('searches',[]);
  return `${crumbs([['Home','#/'],['Search',null]])}<div class="wrap"><form class="sp-form" id="spForm" role="search">${ico('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>')}<input name="q" value="${esc(term)}" placeholder="Search figures, helmets, diecast…" aria-label="Search" autocomplete="off"><button class="btn red" type="submit">Search</button></form>
   ${term?`<h1 class="pg-title" style="margin-top:14px">${res.length?`${res.length} result${res.length===1?'':'s'} for “${esc(term)}”`:`No results for “${esc(term)}”`}</h1>`:'<h1 class="pg-title" style="margin-top:14px">Search</h1><p class="lead">Type something above, or try one of these.</p>'}
   ${catHits.length?`<div class="chips" style="margin:6px 0 14px"><span class="muted" style="align-self:center">Categories:</span>${catHits.map(c=>`<a class="chip-l" href="#/shop?cats=${c.id}">${esc(c.name)} →</a>`).join('')}</div>`:''}
   ${term&&Object.keys(catCounts).length>1?`<div class="chips" style="margin-bottom:10px"><a class="chip-l ${cat?'':'on'}" href="#/search?q=${encodeURIComponent(term)}">All (${Object.values(catCounts).reduce((a,b)=>a+b,0)})</a>${Object.entries(catCounts).map(([k,n])=>`<a class="chip-l ${cat===k?'on':''}" href="#/search?q=${encodeURIComponent(term)}&cat=${k}">${esc(FILTER_CATS.find(c=>c.id===k)?.name)} (${n})</a>`).join('')}</div>`:''}
   ${res.length?`<div class="tool"><span class="grow">Showing ${res.length}</span><label for="spSort" style="font-size:14px">Sort by:</label><select id="spSort"><option value="rel">Relevance</option><option value="newest">Newest</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select></div><div class="grid" style="padding-bottom:50px">${res.map(card).join('')}</div>`
   :`<div class="empty"><h3>${term?'Try another search':'Start typing'}</h3><p>${term?'Check the spelling, or use a more general word like “figure”, “helmet” or “car”.':'Find figures, helmets, diecast, apparel and gifts.'}</p></div>
     <div class="sr-h">Popular searches</div><div class="pop">${['Anime figure','Helmet','Diecast','Hoodie','Statue','Gift'].map(t=>`<a class="chip-l" href="#/search?q=${encodeURIComponent(t)}">${t}</a>`).join('')}</div>
     ${hist.length?`<div class="sr-h">Recent searches</div><div class="pop">${hist.map(t=>`<a class="chip-l" href="#/search?q=${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</div>`:''}
     <section class="sec"><div class="sec-h"><h2>Best sellers</h2></div>${carousel('Best Sellers',topItems(8,'pop'))}</section>`}</div>`;
}
function wireSearch(){
  const f=$('#spForm'); if(f) f.onsubmit=e=>{ e.preventDefault(); const t=f.q.value.trim(); if(!t) return; const h=[t,...store.get('searches',[]).filter(x=>x.toLowerCase()!==t.toLowerCase())].slice(0,6); store.set('searches',h); location.hash='#/search?q='+encodeURIComponent(t); };
  const s=$('#spSort'); if(s){ s.value=parseQ().get('sort')||'rel'; s.onchange=()=>{ const q=parseQ(); q.set('sort',s.value); location.hash='#/search?'+q.toString(); }; }
}

/* ---------- added to cart page ---------- */
function vAdded(){
  const last=store.get('last',null); const p=last&&PROD_BY_ID[last.pid];
  if(!p) { location.hash='#/cart'; return ''; }
  const st=subtotal(), d=discount(), rel=PRODUCTS.filter(x=>x.cat===p.cat&&x.id!==p.id&&!cart.some(l=>l.pid===x.id)).concat(topItems(10,'pop')).filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i&&x.id!==p.id).slice(0,8);
  return `${crumbs([['Home','#/'],['Cart','#/cart'],['Added',null]])}<div class="wrap"><div class="added"><div class="tick sm">${ico(I.tick)}</div><div><h1 class="pg-title" style="margin:0">Added to your cart</h1><span class="muted">Nice pick. Ready when you are.</span></div></div>
   <div class="two" style="padding-top:18px"><div class="box"><div class="line" style="border:0;padding:0"><a href="#/product/${p.id}"><img src="${imgOf(p)}" alt=""></a><div><h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3>${last.v?`<small>Variant: ${esc(last.v)}</small><br>`:''}<small>Qty ${last.qty}</small></div><div class="rt"><b>${money(unit(p,last.v)*last.qty)}</b></div></div></div>
   <div class="box sum" style="position:static"><h3>Your cart (${itemCount()})</h3><div class="row"><span>Subtotal</span><b>${money(st)}</b></div>${d?`<div class="row"><span class="ok">Coupon ${esc(coupon)}</span><b class="ok">− ${money(d)}</b></div>`:''}<div class="row tot"><span>Total</span><span>${money(st-d)}</span></div><p class="note">Shipping & taxes calculated at checkout.</p>
   <a class="btn red lg block" href="#/checkout">Proceed to Checkout ${ico(I.arrow)}</a><a class="btn block" style="margin-top:8px" href="#/cart">View cart</a><a class="btn block" style="margin-top:8px" href="#/shop">Continue shopping</a></div></div>
   <section class="sec"><div class="sec-h"><h2>Complete the look</h2></div>${carousel('Related',rel)}</section></div>`;
}

/* ---------- SEO / structured data ---------- */
function seo(seg){
  const base='BADHABITS — Collectibles, Figures, Diecast & More | Bengaluru', baseD="BADHABITS: Bengaluru's destination for collectibles, anime figures, diecast & diorama, helmets, apparel and quirky gifts.";
  let t=base, d=baseD, ld={'@context':'https://schema.org','@type':'Store',name:'BADHABITS',url:location.origin,sameAs:[IG_URL],areaServed:'Bengaluru'};
  if(seg[0]==='product'&&PROD_BY_ID[+seg[1]]){ const p=PROD_BY_ID[+seg[1]]; t=p.name+' | BADHABITS'; d='Buy '+p.name+' from BADHABITS, Bengaluru. Collectibles, figures, diecast and more.';
    ld={'@context':'https://schema.org','@type':'Product',name:p.name,sku:'BH-'+String(p.id).padStart(4,'0'),brand:{'@type':'Brand',name:'BADHABITS'},category:FILTER_CATS.find(c=>c.id===p.cat)?.name,
      offers:{'@type':'Offer',priceCurrency:'INR',price:p.price,availability:p.stock>0?'https://schema.org/InStock':'https://schema.org/OutOfStock',url:location.href}}; }
  else if(seg[0]==='shop') t='Shop All Products | BADHABITS'; else if(seg[0]==='stores') t='Our Stores in Bengaluru | BADHABITS'; else if(seg[0]==='cart') t='Your Cart | BADHABITS'; else if(seg[0]==='search') t='Search | BADHABITS'; else if(seg[0]==='account') t='Your Account | BADHABITS'; else if(seg[0]==='track') t='Track Order | BADHABITS'; else if(seg[0]==='added') t='Added to Cart | BADHABITS'; else if(seg[0]==='checkout') t='Checkout | BADHABITS';
  document.title=t; const set=(sel,v)=>{const m=$(sel); if(m) m.setAttribute('content',v);};
  set('meta[name=description]',d); set('meta[property="og:title"]',t); set('meta[property="og:description"]',d);
  let el=$('#ld'); if(!el){ el=document.createElement('script'); el.type='application/ld+json'; el.id='ld'; document.head.appendChild(el); } el.textContent=JSON.stringify(ld);
}
/* scroll-reveal */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{rootMargin:'0px 0px -8% 0px'}) : null;
function reveal(){ if(!io||matchMedia('(prefers-reduced-motion:reduce)').matches) return; $$('#main .sec, #main .cats, #main .vals, #main .about').forEach(el=>{ el.classList.add('rv'); io.observe(el); }); }

/* ---------- router ---------- */
let lastPath='';
function route(keepScroll){
  const raw = location.hash.replace(/^#\/?/,''), [path] = raw.split('?'), seg = path.split('/').filter(Boolean);
  let html='', post=()=>{}, nav='';
  document.body.classList.remove('has-sticky');
  switch(seg[0]||''){
    case '': html=vHome(); post=wireHero; break;
    case 'shop': html=vShop(); post=wireShop; { const q=parseQ(); nav = q.get('sort')==='newest'?'new':q.get('sort')==='popular'&&q.has('sort')?'best':'shop'; } break;
    case 'collections': html=vCollections(); nav='collections'; break;
    case 'product': html=vProduct(+seg[1]); post=PROD_BY_ID[+seg[1]]?wirePdp:()=>{}; nav='shop'; break;
    case 'cart': html=vCart(); post=wireCart; break;
    case 'checkout': html=vCheckout(); post=wireCheckout; break;
    case 'order': html=vOrder(seg[1]); break;
    case 'search': html=vSearch(); post=wireSearch; break;
    case 'added': html=vAdded(); break;
    case 'track': html=vTrack(); post=()=>{ const f=$('#trackForm'); if(f) f.onsubmit=e=>{ e.preventDefault(); const v=f.id.value.trim().replace('#','').toUpperCase(); if(v) location.hash='#/track?id='+encodeURIComponent(v); }; }; break;
    case 'stores': html=vStores(); post=wireStores; nav='stores'; break;
    case 'about': html=vAbout(); nav='about'; break;
    case 'contact': html=vContact(); post=()=>{ $('#ctForm').onsubmit=e=>{e.preventDefault();e.target.reset();toast('Thanks! (demo — message not sent)');}; }; break;
    case 'policy': html=vPolicy(seg[1]); break;
    case 'wishlist': html=vWishlist(); break;
    case 'account': if(['login','register','forgot'].includes(seg[1])&&!(seg[1]!=='forgot'&&getUser())){ html=vAuth(seg[1]); post=wireAuth; } else if(!getUser()){ html=vAuth('login'); post=wireAuth; } else { html=vAccountArea(seg[1],seg[2]); post=wireAccount; } nav=''; break;
    default: html=vNotFound();
  }
  clearInterval(slideT); const main=$('#main'); main.innerHTML=html; post(); reveal();
  $$('.nav a').forEach(a=>a.classList.toggle('on',a.dataset.nav===nav));
  const sameShop = path==='shop' && lastPath==='shop';
  if(!keepScroll && !sameShop) { scrollTo(0,0); }
  lastPath=path; closeLayer(true); window.scrollTo&&0; $('#filters')?.classList.remove('open');
  seo(seg);
  if(seg[0]==='product'&&PROD_BY_ID[+seg[1]]) document.title=PROD_BY_ID[+seg[1]].name+' | BADHABITS';
  const h1=$('#main h1'); if(h1&&seg[0]&&seg[0]!=='product') document.title=h1.textContent.trim().slice(0,60)+' | BADHABITS';
}

/* ---------- global events ---------- */
document.addEventListener('click', e => {
  const t=e.target;
  const w=t.closest('[data-wish]'); if(w){ e.preventDefault(); toggleWish(+w.dataset.wish); return; }
  const a=t.closest('[data-add]'); if(a){ e.preventDefault(); const id=+a.dataset.add; if(a.dataset.opts) openQuick(id,a); else addToCart(id); return; }
  if(t.closest('[data-closel]')){ closeLayer(true); }
  const mq=t.closest('[data-mq]'); if(mq){ const [i,d]=mq.dataset.mq.split(':').map(Number); const l=cart[i]; l.qty=Math.max(1,Math.min(PROD_BY_ID[l.pid].stock,l.qty+d)); saveCart(); renderMini(); mq.isConnected||$('#mini [data-mq]')?.focus(); return; }
  const mr=t.closest('[data-mrm]'); if(mr){ cart.splice(+mr.dataset.mrm,1); if(!cart.length) coupon=null; saveCart(); renderMini(); toast('Removed from cart'); return; }
  const qv=t.closest('[data-qv]'); if(qv){ qk.v=qv.dataset.qv; qk.qty=1; drawQuick(); $('#quickBody [data-qv].on')?.focus(); return; }
  const qq=t.closest('[data-qq]'); if(qq){ qk.qty=Math.min(Math.max(1,qk.qty+ +qq.dataset.qq),Math.max(1,qk.p.stock)); drawQuick(); return; }
  if(t.closest('[data-qadd]')){ const {p,v,qty}=qk; closeLayer(true); addToCart(p.id,v,qty,true); return; }
  if(t.closest('[data-lclose]')){ closeLayer(); return; }
  if(t.closest('#toTop')){ scrollTo({top:0,behavior:'smooth'}); return; }
  const cb2=t.closest('.cart-btn'); if(cb2 && !/^#\/(cart|checkout)/.test(location.hash)){ e.preventDefault(); openMini(cb2); return; }
  if(t.closest('[data-pdpadd]')){ addToCart(pdp.p.id, pdp.v, pdp.qty, true); return; }
  const cb=t.closest('[data-carb]'); if(cb){ const tr=cb.closest('.car').querySelector('.car-track'); tr.scrollBy({left:+cb.dataset.carb*tr.clientWidth*.9}); return; }
  const act=t.closest('[data-act]')?.dataset.act; if(act==='openF') $('#filters').classList.add('open'); if(act==='closeF') $('#filters').classList.remove('open');
});
const drawer=$('#drawer'), scrim=$('#scrim');
function openDrawer(){ openLayer(drawer,$('#menuBtn')); $('#menuBtn').setAttribute('aria-expanded','true'); }
function closeDrawer(){ if(layer===drawer) closeLayer(true); $('#menuBtn').setAttribute('aria-expanded','false'); }
$('#menuBtn').onclick=openDrawer; $('#drawerClose').onclick=()=>{closeLayer();$('#menuBtn').setAttribute('aria-expanded','false');}; scrim.onclick=()=>closeLayer();
/* search */
const sov=$('#searchOv'), sin=$('#searchInput');
const popular=()=>'<p class="sr-h">Popular searches</p><div class="pop">'+['Anime figure','Helmet','Diecast','Hoodie','Gift'].map(t=>`<a class="chip-l" href="#/search?q=${encodeURIComponent(t)}">${t}</a>`).join('')+'</div><p class="sr-h">Browse</p><div class="pop">'+CATS.filter(c=>c.id!=='more').map(c=>`<a class="chip-l" href="#/shop?group=${c.id}">${esc(c.name)}</a>`).join('')+'</div>';
const openS=()=>{ sov.hidden=false; sin.value=''; $('#searchResults').innerHTML=popular(); sin.focus(); document.body.style.overflow='hidden'; };
const closeS=()=>{ sov.hidden=true; document.body.style.overflow=''; };
$('#searchBtn').onclick=openS; $('#searchClose').onclick=closeS;
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ closeS(); closeLayer(); }
  if(e.key==='/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !layer){ e.preventDefault(); openS(); } });
sin.onkeydown=e=>{ if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return; const L=$$('#searchResults a'); if(!L.length) return; e.preventDefault(); const i=L.indexOf(document.activeElement); (L[(i+(e.key==='ArrowDown'?1:-1)+L.length)%L.length]).focus(); };
$('#searchResults').onkeydown=e=>{ if(e.key==='ArrowDown'||e.key==='ArrowUp'){ const L=$$('#searchResults a'); const i=L.indexOf(document.activeElement); if(i<0) return; e.preventDefault(); const n=i+(e.key==='ArrowDown'?1:-1); if(n<0) sin.focus(); else L[Math.min(n,L.length-1)].focus(); } };
sin.oninput=()=>{ const q=sin.value.trim().toLowerCase(), r=$('#searchResults'); if(!q){ r.innerHTML=popular(); return; }
  const hits=PRODUCTS.filter(p=>p.name.toLowerCase().includes(q)||(FILTER_CATS.find(c=>c.id===p.cat)?.name.toLowerCase().includes(q))).slice(0,8);
  r.innerHTML = hits.length ? hits.map(p=>`<a class="sr" href="#/product/${p.id}"><img src="${imgOf(p)}" alt=""><div><b>${esc(p.name)}</b><span>${esc(FILTER_CATS.find(c=>c.id===p.cat)?.name)}</span></div><em>${money(p.price)}</em></a>`).join('')+`<a class="sr" href="#/search?q=${encodeURIComponent(q)}"><b>See all results for “${esc(sin.value.trim())}”</b></a>` : `<p class="empty">No matches for “${esc(sin.value.trim())}”.</p>`; };
$('#searchForm').onsubmit=e=>{ e.preventDefault(); const q=sin.value.trim(); if(q){ closeS(); const h=[q,...store.get('searches',[]).filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,6); store.set('searches',h); location.hash='#/search?q='+encodeURIComponent(q); } };
sov.addEventListener('click',e=>{ if(e.target.closest('a')) closeS(); });
$('#newsForm').onsubmit=e=>{ e.preventDefault(); $('#newsMsg').textContent='You’re on the list (demo — not stored).'; e.target.reset(); };
$('#yr').textContent=new Date().getFullYear();
window.addEventListener('hashchange',()=>route());
window.addEventListener('storage',()=>{ cart=store.get('cart',[]); updateCount(); });
/* consent (no trackers loaded; stores the choice for when analytics are added) */
if(!store.get('consent',null)){ const c=$('#consent'); c.hidden=false;
  $('#cAcc').onclick=()=>{store.set('consent','all');c.hidden=true;}; $('#cRej').onclick=()=>{store.set('consent','essential');c.hidden=true;}; }
window.addEventListener('scroll',()=>{ $('#toTop').classList.toggle('show',scrollY>700); },{passive:true});
$('#miniClose').onclick=()=>closeLayer(); $('#quickClose').onclick=()=>closeLayer();
updateCount(); route();
})();
