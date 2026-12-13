const products = [
  { id:'pearl-petal-bracelet', name:'Pearl Petal Bracelet', category:'everyday', label:'SAURA original', position:'58% 18%', size:'165%', image:'images/pearl-accessories.jpg', case:false, description:'A luminous pearl bracelet styled with SAURA’s ivory lace accessories.' },
  { id:'ivory-pearl-bow', name:'Ivory Pearl Bow', category:'new', label:'New accessory', position:'0% 0%', size:'200% 300%', image:'images/pearl-bow.jpg', case:false, description:'An ivory lace hair bow edged with softly luminous pearl details.' },
  { id:'woven-heart-studs', name:'Woven Heart Studs', category:'everyday', label:'New', position:'0% 0%', size:'200% 300%', image:'images/heart-studs.jpg', case:true, description:'Small heart-shaped studs with a tactile woven-metal surface.' },
  { id:'surya-jhumka', name:'Surya Jhumka', category:'jhumkas', label:'Best seller', position:'0% 0%', description:'A generous oxidized-silver jhumka silhouette with a floral top and delicate bell details.' },
  { id:'tide-drop', name:'Tide Sculpted Drop', category:'statement', label:'New', position:'50% 0%', description:'A fluid, contemporary ethnic drop with a deep garnet-toned accent.' },
  { id:'gulmohar', name:'Gulmohar Chandbali', category:'statement', label:'Statement', position:'100% 0%', description:'A colourful stone-set crescent silhouette made for vivid celebrations.' },
  { id:'paan-drop', name:'Paan Silver Drop', category:'everyday', label:'Everyday', position:'0% 100%', description:'A light leaf-shaped drop with fine botanical detail and an easy hook fastening.' },
  { id:'mayura-medallion', name:'Mayura Medallion', category:'oxidized', label:'Signature', position:'50% 100%', description:'A round oxidized medallion inspired by paired peacocks and garden forms.' },
  { id:'kamal-jhumka', name:'Kamal Jhumka', category:'jhumkas', label:'New', position:'100% 100%', description:'A lotus-topped jhumka with tiny suspended beads and a rich, sculptural profile.' },
  { id:'noor-chandbali', name:'Noor Chandbali', category:'oxidized', label:'Best seller', position:'100% 0%', description:'A crescent form with small stone-like colour details and softly moving drops.' },
  { id:'leher-studs', name:'Leher Studs', category:'new', label:'New arrival', position:'50% 0%', description:'A compact sculpted statement pair that brings texture to everyday dressing.' },
  { id:'bagh-drop', name:'Bagh Garden Drop', category:'everyday', label:'Small treasure', position:'0% 100%', description:'A slender botanical silver drop for effortless, everyday styling.' }
];

const state = {
  cart: JSON.parse(localStorage.getItem('saura-cart') || '{}'),
  wishlist: JSON.parse(localStorage.getItem('saura-wishlist') || '[]'),
  motion: !matchMedia('(prefers-reduced-motion: reduce)').matches
};

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const clamp = (v,min=0,max=1) => Math.max(min,Math.min(max,v));
const range = (v,a,b) => clamp((v-a)/(b-a));
const imageStyle = p => `background-image:url('${p.image||'images/saura-earrings-editorial.png'}');background-position:${p.position};background-size:${p.size||'300% 200%'}`;
const heart = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.7a5.2 5.2 0 0 0-7.4 0L12 6.1l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21l8.8-8.9a5.2 5.2 0 0 0 0-7.4Z"/></svg>`;

function productCard(p, rail=false){
  const wished=state.wishlist.includes(p.id);
  return `<article class="product-card reveal" data-category="${p.category}" data-id="${p.id}">
    <div class="product-media"><div class="product-photo" style="${imageStyle(p)}"></div><span class="product-badge">${p.label}</span>
      <button type="button" class="product-media-view" data-view="${p.id}" aria-label="View ${p.name}"></button>
      <button class="wish-button ${wished?'active':''}" data-wish="${p.id}" aria-label="${wished?'Remove from':'Add to'} wishlist">${heart}</button>
      <button class="quick-add" data-add="${p.id}" data-add-quiet>Add to bag</button>
    </div><div class="product-info"><button data-view="${p.id}">${p.name}</button><span class="product-price placeholder-price">Price TBA</span><p>${categoryName(p.category)}</p></div>
  </article>`;
}

function categoryName(key){ return ({jhumkas:'Traditional jhumka',oxidized:'Oxidized silver',statement:'Statement earring',everyday:'Everyday wear',new:'New arrival'})[key] || key; }

function renderProducts(){
  $('#productGrid').innerHTML=products.map(p=>productCard(p)).join('');
  $('#productRail').innerHTML=products.slice(0,6).map(p=>productCard(p,true)).join('');
  observeReveals();
}

function buildCase(){
  const caseProducts=products.filter(p=>p.case!==false);
  $$('.tray').forEach((tray,row)=>{
    const items=Array.from({length:5},(_,i)=>caseProducts[(row*3+i)%caseProducts.length]);
    tray.innerHTML=items.map((p,i)=>{const variant=(row+i)%5;return `<button class="jewel jewel-${variant}" style="left:${11+i*19.5}%;top:${row===0?52:50}%" data-try="${p.id}" data-variant="${variant}" draggable="true" aria-label="Try on ${p.name}" title="Tap or drag to try on"><span class="ear ear-left"><i></i><b></b></span><span class="ear ear-right"><i></i><b></b></span></button>`}).join('');
  });
}

let tryOnSwapTimer;
let tryOnSettleTimer;
function selectTryOn(id,variant=0){
  const product=products.find(p=>p.id===id);if(!product)return;
  const modelFrame=$('#modelDrop');
  const firstSelection=!modelFrame.classList.contains('has-selection');
  clearTimeout(tryOnSwapTimer);
  clearTimeout(tryOnSettleTimer);
  modelFrame.classList.add('selecting');
  if(firstSelection)modelFrame.classList.remove('charmed');
  $$('[data-try]').forEach(el=>el.classList.toggle('selected',el.dataset.try===id&&Number(el.dataset.variant)===Number(variant)));
  $$('[data-model-earring]').forEach(el=>{
    el.classList.add('switching');
  });
  tryOnSwapTimer=setTimeout(()=>{
    $$('[data-model-earring]').forEach(el=>{
      el.classList.remove('jewel-0','jewel-1','jewel-2','jewel-3','jewel-4');
      el.classList.add(`jewel-${variant}`);
      el.classList.remove('switching');
      el.classList.add('settling');
    });
    modelFrame.classList.add('has-selection');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      modelFrame.classList.remove('selecting');
      if(firstSelection)modelFrame.classList.add('charmed');
    }));
    tryOnSettleTimer=setTimeout(()=>$$('[data-model-earring]').forEach(el=>el.classList.remove('settling')),720);
  },180);
  modelFrame.setAttribute('aria-label',`${product.name} previewed on the SAURA virtual model`);
  $('#tryonName').textContent=product.name;$('#tryonDescription').textContent=product.description;
  $('#tryonAdd').dataset.add=id;$('#tryonDetails').dataset.view=id;
}
let caseOpen=false;
function clearTryOn(){
  clearTimeout(tryOnSwapTimer);clearTimeout(tryOnSettleTimer);
  $('#modelDrop').classList.remove('has-selection','selecting','charmed');
  $$('[data-model-earring]').forEach(el=>el.classList.remove('switching','settling'));
  $$('[data-try].selected').forEach(el=>el.classList.remove('selected'));
  window.SauraBox3D?.clear();
}

const stages=[['01','The beginning'],['02','A quiet reveal'],['03','First impressions'],['04','Layer by layer'],['05','The full collection']];
let lastStage=-1;
let tilt={x:0,y:0},tiltTarget={x:0,y:0};
let caseOnScreen=true;
new IntersectionObserver(es=>caseOnScreen=es[es.length-1].isIntersecting).observe($('#caseScroll'));
function updateCase(){
  const el=$('#caseScroll');
  if(!caseOnScreen||!el.offsetHeight)return requestAnimationFrame(updateCase);
  const max=el.offsetHeight-innerHeight;
  const progress=clamp(-el.getBoundingClientRect().top/max);
  const reduced=!state.motion;
  const p=reduced ? (progress>.1?1:0) : progress;
  window.sauraCaseProgress=p;
  window.SauraBox3D?.setProgress(p);
  const boxShift=range(p,.14,.44);
  const boxShiftEase=1-Math.pow(1-boxShift,3);
  const modelEntrance=range(p,.38,.62);
  const mobile=innerWidth<700;
  const heroReveal=range(p,.075,.16)*(1-range(p,.28,.4));
  const openingExit=range(p,.025,.18);
  const metaEntrance=range(p,.17,.26);
  // Phones: half face on the left facing the big box on the right.
  const caseScale=mobile?1+boxShiftEase*.115:1;
  const caseShift=boxShiftEase*(mobile?6:20);
  const caseLift=mobile?boxShiftEase*15:0;
  $('#caseStage').style.opacity='1';
  $('#caseStage').style.transform=`translate3d(${caseShift}%,${caseLift}%,0) scale(${caseScale})`;
  $('#caseOpeningCopy').style.opacity=String(1-openingExit);
  $('#caseOpeningCopy').style.transform=`translateY(${-24*openingExit}px)`;
  $('#heroCopy').style.opacity=String(heroReveal);
  $('#heroCopy').style.transform=`translate3d(${(1-heroReveal)*-16}px,${(1-heroReveal)*12}px,0)`;
  $('.scene-meta').style.opacity=String(metaEntrance);
  $('.scene-meta').style.transform=`translateY(${(1-metaEntrance)*18}px)`;
  // Desktop: nothing below the last step, so drop the scroll cue.
  $('.scene-meta>p').style.opacity=String(innerWidth>900?1-range(p,.9,.97):1);
  $('#tryonPanel').style.opacity=String(modelEntrance);
  $('#tryonPanel').style.transform=`translate3d(${(1-modelEntrance)*-12}%,${(1-modelEntrance)*3}%,0)`;
  $('#tryonPanel').style.pointerEvents=modelEntrance>.72?'auto':'none';
  $$('.pair-nav,.pick-hint').forEach(b=>b.classList.toggle('show',modelEntrance>.72));
  if(p>=.45)caseOpen=true;else if(caseOpen){caseOpen=false;clearTryOn()}
  const lid=range(p,.03,.24);
  const t1=range(p,.2,.44),t2=range(p,.4,.67),t3=range(p,.62,.88);
  const ease=t=>1-Math.pow(1-t,3);
  $('#caseLid').style.transform=`translateZ(22px) rotateX(${ease(lid)*112}deg)`;
  const trayValues=[t1,t2,t3];
  $$('.fold-tray').forEach((tray,i)=>{
    const t=ease(trayValues[i]);
    const destination=(i+1)*52;
    tray.style.transform=`translate3d(0,${t*destination}%,${18-i*2+t*4}px) rotateX(${-t*2.5}deg)`;
    tray.style.opacity=`${.22+.78*t}`;
  });
  const full=range(p,.55,1);
  const baseScale=mobile?.72:.95;
  const endScale=mobile?.48:.64;
  const y=full*(mobile?-25:-34);
  tilt.x+=(tiltTarget.x-tilt.x)*.06;tilt.y+=(tiltTarget.y-tilt.y)*.06;
  $('#jewelleryCase').style.transform=`rotateX(${56-full*5+tilt.y}deg) rotateY(${tilt.x}deg) rotateZ(${-9+full*7}deg) translate3d(${full*(mobile?0:-3)}%,${y}%,0) scale(${baseScale+(endScale-baseScale)*full})`;
  $('#progressFill').style.width=`${progress*100}%`;
  const si=Math.min(4,Math.floor(progress*5));
  if(si!==lastStage){ $('#stageNumber').textContent=stages[si][0]; $('#stageLabel').textContent=stages[si][1]; lastStage=si; }
  requestAnimationFrame(updateCase);
}

function observeReveals(){
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
  $$('.reveal:not(.visible)').forEach(el=>observer.observe(el));
}

function persist(){
  localStorage.setItem('saura-cart',JSON.stringify(state.cart));
  localStorage.setItem('saura-wishlist',JSON.stringify(state.wishlist));
  $('#cartCount').textContent=Object.values(state.cart).reduce((a,b)=>a+b,0);
  $('#wishCount').textContent=state.wishlist.length;
}

function addToCart(id,open=true){
  state.cart[id]=(state.cart[id]||0)+1; persist(); renderCart(); toast('Added to your SAURA bag'); if(open) openPanel('cart');
}

function toggleWish(id){
  const index=state.wishlist.indexOf(id);
  if(index<0){state.wishlist.push(id);toast('Saved to your wishlist')}else{state.wishlist.splice(index,1);toast('Removed from your wishlist')}
  persist(); renderWishlist();
  $$(`[data-wish="${id}"]`).forEach(btn=>{btn.classList.toggle('active',index<0);btn.setAttribute('aria-label',index<0?'Remove from wishlist':'Add to wishlist')});
}

function drawerItem(p,qty,wishlist=false){
  return `<div class="drawer-item"><div class="drawer-thumb" style="${imageStyle(p)}"></div><div><h3>${p.name}</h3><p>Price TBA</p>${wishlist?`<button class="text-link" data-add="${p.id}">Add to bag</button>`:`<div class="qty"><button data-qty="${p.id}" data-delta="-1">−</button><span>${qty}</span><button data-qty="${p.id}" data-delta="1">+</button></div>`}</div><button class="remove-item" data-${wishlist?'unwish':'remove'}="${p.id}" aria-label="Remove">×</button></div>`;
}

function renderCart(){
  const entries=Object.entries(state.cart).filter(([,q])=>q>0);
  $('#cartItems').innerHTML=entries.length?entries.map(([id,q])=>drawerItem(products.find(p=>p.id===id),q)).join(''):`<div class="empty-state"><div><span>○</span><p>Your bag is waiting for a little sparkle.</p><button class="text-link" data-close>Explore the collection</button></div></div>`;
  $('#cartFooter').innerHTML=entries.length?`<div class="subtotal"><span>Subtotal</span><strong>Calculated when prices are added</strong></div><button class="checkout" id="checkoutButton">Continue to checkout</button><small>No payment will be taken in this prototype.</small>`:'';
}

function renderWishlist(){
  $('#wishItems').innerHTML=state.wishlist.length?state.wishlist.map(id=>drawerItem(products.find(p=>p.id===id),1,true)).join(''):`<div class="empty-state"><div><span>♡</span><p>Keep the pieces you love close.</p><button class="text-link" data-close>Explore the collection</button></div></div>`;
}

function checkoutView(){
  $('#cartTitle').textContent='Checkout';
  $('#cartItems').innerHTML=`<form id="checkoutForm" class="checkout-form"><p class="eyebrow">Contact details</p><label>Email<input type="email" required placeholder="you@example.com"></label><label>Full name<input required placeholder="Your name"></label><label>Delivery address<textarea required placeholder="Address"></textarea></label><p class="eyebrow">Order note</p><p style="color:var(--muted);line-height:1.7">Prices and payment are intentionally disabled until SAURA’s final catalogue data is supplied.</p><button class="checkout" type="submit">Save checkout details</button></form>`;
  $('#cartFooter').innerHTML=`<button class="text-link" id="backToBag">← Back to shopping bag</button>`;
  const style=document.createElement('style');style.textContent='.checkout-form{display:grid;gap:1.1rem}.checkout-form label{display:grid;gap:.5rem;font-size:.68rem;text-transform:uppercase;letter-spacing:.12em}.checkout-form input,.checkout-form textarea{border:1px solid var(--line);background:transparent;padding:.9rem;text-transform:none;letter-spacing:0}.checkout-form textarea{min-height:100px;resize:vertical}';document.head.append(style);
}

function openPanel(type){
  closePanels(false);
  if(type==='cart'){$('#cartTitle').textContent='Shopping Bag';renderCart()}
  const panel=type==='cart'?$('#cartDrawer'):type==='wishlist'?$('#wishDrawer'):$('#searchPanel');
  panel.classList.add('open');panel.setAttribute('aria-hidden','false');$('#overlay').classList.add('open');document.body.classList.add('locked');
  setTimeout(()=>$('.drawer-close',panel)?.focus(),300);
}
function closePanels(unlock=true){
  $$('.drawer,.search-panel').forEach(p=>{p.classList.remove('open');p.setAttribute('aria-hidden','true')});$('#overlay').classList.remove('open');if(unlock)document.body.classList.remove('locked');
}

let currentProductId='';
function viewProduct(id){
  closePanels();
  const p=products.find(p=>p.id===id), wished=state.wishlist.includes(id);
  if(!p)return;
  currentProductId=id;
  const index=products.indexOf(p);
  $('#dialogContent').innerHTML=`<div class="dialog-grid"><div class="dialog-photo" style="${imageStyle(p)}"></div><div class="dialog-copy"><p class="category">${categoryName(p.category)}</p><h2>${p.name}</h2><p class="product-price placeholder-price">Price to be confirmed</p><p class="description">${p.description}</p><div class="dialog-actions"><button class="checkout" data-add="${p.id}" data-add-quiet>Add to shopping bag</button><button class="wish-button ${wished?'active':''}" data-wish="${p.id}" aria-label="${wished?'Remove from':'Add to'} wishlist">${heart}</button></div><nav class="dialog-product-nav" aria-label="Browse products"><button type="button" data-product-step="-1" aria-label="Previous product"><span>←</span> Previous</button><small>${index+1} / ${products.length}</small><button type="button" data-product-step="1" aria-label="Next product">Next <span>→</span></button></nav></div></div>`;
  if(!$('#productDialog').open)$('#productDialog').showModal();
}

function stepProduct(direction){
  const index=products.findIndex(p=>p.id===currentProductId);
  viewProduct(products[(index+direction+products.length)%products.length].id);
}

let toastTimer;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400)}

document.addEventListener('click',e=>{
  const add=e.target.closest('[data-add]'),wish=e.target.closest('[data-wish]'),view=e.target.closest('[data-view]'),open=e.target.closest('[data-open]'),tryItem=e.target.closest('[data-try]');
  if(tryItem)selectTryOn(tryItem.dataset.try,Number(tryItem.dataset.variant));
  if(add){const quiet=add.hasAttribute('data-add-quiet');addToCart(add.dataset.add,!quiet);if($('#productDialog').open&&!quiet)$('#productDialog').close()}
  if(wish)toggleWish(wish.dataset.wish);
  if(view)viewProduct(view.dataset.view);
  const productStep=e.target.closest('[data-product-step]');if(productStep)stepProduct(Number(productStep.dataset.productStep));
  if(open)openPanel(open.dataset.open);
  if(e.target.closest('.drawer-close')||e.target.closest('[data-close]')||e.target===$('#overlay'))closePanels();
  const qty=e.target.closest('[data-qty]');if(qty){const id=qty.dataset.qty;state.cart[id]=Math.max(0,(state.cart[id]||0)+Number(qty.dataset.delta));if(!state.cart[id])delete state.cart[id];persist();renderCart()}
  const rem=e.target.closest('[data-remove]');if(rem){delete state.cart[rem.dataset.remove];persist();renderCart()}
  const unwish=e.target.closest('[data-unwish]');if(unwish)toggleWish(unwish.dataset.unwish);
  if(e.target.closest('#checkoutButton'))checkoutView();
  if(e.target.closest('#backToBag')){$('#cartTitle').textContent='Shopping Bag';renderCart()}
  const filter=e.target.closest('.filter');if(filter){$$('.filter').forEach(f=>{f.classList.remove('active');f.setAttribute('aria-selected','false')});filter.classList.add('active');filter.setAttribute('aria-selected','true');$$('#productGrid .product-card').forEach(c=>c.classList.toggle('hide',filter.dataset.filter!=='all'&&c.dataset.category!==filter.dataset.filter))}
});

$('#overlay').addEventListener('click',()=>closePanels());
$$('.drawer-close').forEach(b=>b.addEventListener('click',()=>closePanels()));
$('.dialog-close').addEventListener('click',()=>$('#productDialog').close());
$('#productDialog').addEventListener('click',e=>{if(e.target===$('#productDialog'))$('#productDialog').close()});
// Mobile: hamburger opens the nav as a side drawer.
const setMenu=open=>{$('#mainNav').classList.toggle('open',open);$('#siteHeader').classList.toggle('menu-open',open);$('#menuToggle').setAttribute('aria-expanded',open);document.body.classList.toggle('locked',open)};
$('#menuToggle').addEventListener('click',()=>setMenu(!$('#mainNav').classList.contains('open')));
$$('#mainNav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
$('#siteHeader').addEventListener('click',e=>{if(e.target===e.currentTarget)setMenu(false)});
// Desktop: the hero's 5 steps end the page; nav links switch views.
const desk=matchMedia('(min-width:901px)');
const showView=id=>{const t=document.getElementById(id),v=t&&t.closest('main>section')?.dataset.page||'top';$$('main>section').forEach(x=>x.classList.toggle('view-on',x.dataset.page===v));document.body.dataset.page=v;return t};
showView(location.hash.slice(1));
let homeY=0; // Home resumes where the visitor left the box

document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),id=a?.getAttribute('href').slice(1);if(!id||!desk.matches)return;e.preventDefault();const wasHome=document.body.dataset.page==='top';if(wasHome)homeY=scrollY;const t=showView(id);if(id==='top'||!t)scrollTo({top:wasHome?0:homeY,behavior:'instant'});else t.scrollIntoView({behavior:'instant'});dispatchEvent(new Event('scroll'))});
$('#motionToggle').addEventListener('click',e=>{state.motion=!state.motion;e.currentTarget.classList.toggle('off',!state.motion);e.currentTarget.setAttribute('aria-pressed',String(!state.motion));$('span',e.currentTarget).textContent=state.motion?'Motion on':'Motion reduced'});
addEventListener('saura-earring-selected',e=>selectTryOn(e.detail.id,e.detail.variant));
$('#prevPair').addEventListener('click',()=>window.SauraBox3D?.page(-1));
$('#nextPair').addEventListener('click',()=>window.SauraBox3D?.page(1));

$('#searchInput').addEventListener('input',e=>{
  const q=e.target.value.toLowerCase().trim();
  const found=q?products.filter(p=>(p.name+' '+p.category+' '+p.description).toLowerCase().includes(q)).slice(0,5):[];
  $('#searchResults').innerHTML=found.map(p=>`<article class="search-result"><div class="drawer-thumb" style="${imageStyle(p)}"></div><button data-view="${p.id}">${p.name}</button></article>`).join('')||(q?'<p>No pieces found. Try “silver” or “jhumka”.</p>':'');
});
$('#searchForm').addEventListener('submit',e=>e.preventDefault());
$('#newsletterForm').addEventListener('submit',e=>{e.preventDefault();$('#newsletterStatus').textContent='Thank you. You’re on the list.';e.target.reset()});
document.addEventListener('submit',e=>{if(e.target.id==='checkoutForm'){e.preventDefault();toast('Checkout details saved for this preview');$('#cartTitle').textContent='Shopping Bag';renderCart()}});
$('#productRail').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();e.currentTarget.scrollLeft+=e.deltaY}},{passive:false});
$('#prevProduct').addEventListener('click',()=>$('#productRail').scrollBy({left:-380,behavior:'smooth'}));
$('#nextProduct').addEventListener('click',()=>$('#productRail').scrollBy({left:380,behavior:'smooth'}));
addEventListener('scroll',()=>{$('#siteHeader').classList.toggle('compact',scrollY>80||desk.matches&&document.body.dataset.page!=='top');$('#announcement').classList.toggle('hidden',scrollY>24)},{passive:true});
$('#caseStage').addEventListener('pointermove',e=>{if(innerWidth>700&&state.motion){const r=e.currentTarget.getBoundingClientRect();tiltTarget.x=((e.clientX-r.left)/r.width-.5)*6;tiltTarget.y=((e.clientY-r.top)/r.height-.5)*-4}});
$('#caseStage').addEventListener('pointerleave',()=>tiltTarget={x:0,y:0});
document.addEventListener('dragstart',e=>{const item=e.target.closest('[data-try]');if(!item)return;e.dataTransfer.setData('application/json',JSON.stringify({id:item.dataset.try,variant:Number(item.dataset.variant)}));e.dataTransfer.effectAllowed='copy';item.classList.add('dragging');$('#modelDrop').classList.add('ready')});
document.addEventListener('dragend',e=>{e.target.closest('[data-try]')?.classList.remove('dragging');$('#modelDrop').classList.remove('ready')});
$('#modelDrop').addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';e.currentTarget.classList.add('over')});
$('#modelDrop').addEventListener('dragleave',e=>e.currentTarget.classList.remove('over'));
$('#modelDrop').addEventListener('drop',e=>{e.preventDefault();e.currentTarget.classList.remove('over','ready');try{const data=JSON.parse(e.dataTransfer.getData('application/json'));selectTryOn(data.id,data.variant)}catch{}});
addEventListener('keydown',e=>{
  if(e.key==='Escape'){closePanels();setMenu(false);if($('#productDialog').open)$('#productDialog').close()}
  if($('#productDialog').open&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();stepProduct(e.key==='ArrowLeft'?-1:1)}
});

const dismissPreloader=()=>{
  const preloader=$('#sitePreloader');
  if(!preloader||preloader.classList.contains('leaving'))return;
  clearTimeout(window.sauraLoaderFallback);
  window.SauraBox3D?.startIntro();
  preloader.classList.add('leaving');
  document.body.classList.remove('is-loading');
  setTimeout(()=>preloader.remove(),1300);
};
// Real preload: every image on the page + fonts + the WebGL case feed one progress value.
const preload=(()=>{
  const urls=[...new Set([...document.querySelectorAll('img')].map(i=>i.getAttribute('src')).concat(['images/saura-wordmark.png','images/saura-character-neutral.png','images/saura-character-smile.png']))];
  const parts={imgs:0,fonts:0,box:0,load:0};
  let shown=0,done=false,start=performance.now();
  const total=()=>parts.imgs*.45+parts.fonts*.1+parts.box*.35+parts.load*.1;
  let n=0;const tick=()=>{parts.imgs=++n/urls.length};
  urls.forEach(u=>{const i=new Image();i.onload=i.onerror=tick;i.src=u});
  (document.fonts?.ready||Promise.resolve()).then(()=>parts.fonts=1);
  addEventListener('saura-box-ready',()=>parts.box=1,{once:true});
  if(document.documentElement.classList.contains('webgl-box-ready'))parts.box=1;
  addEventListener('load',()=>parts.load=1,{once:true});
  setTimeout(()=>{parts.box=1;parts.imgs=1;parts.fonts=1;parts.load=1},4200); // never trap the visitor
  const notes=['Preparing your private viewing','Unfolding the velvet','Polishing the silver','Ready'];
  const frame=now=>{
    const target=(now-start<1400)?Math.min(total(),(now-start)/1400):total();
    shown+=(target-shown)*.08+.001;shown=Math.min(shown,target);
    const pct=Math.round(shown*100);
    const c=$('#plCount'),b=$('#plBar'),nt=$('#plNote');
    if(c){c.textContent=String(pct).padStart(2,'0');b.style.transform=`scaleX(${shown})`;nt.textContent=notes[Math.min(3,Math.floor(shown*3.99))]}
    if(shown>=.999&&!done){done=true;setTimeout(dismissPreloader,350);return}
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
buildCase();renderProducts();renderCart();renderWishlist();persist();observeReveals();requestAnimationFrame(updateCase);
