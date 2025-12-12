// DibaStyle - Persian RTL storefront interactivity
const state = {
  products: [],
  filtered: [],
  cart: JSON.parse(localStorage.getItem('cart')||'[]'),
  category: 'همه',
  sort: 'pop',
};

const els = {
  grid: document.getElementById('productsGrid'),
  sort: document.getElementById('sortSelect'),
  pills: document.querySelectorAll('.pill'),
  searchForm: document.getElementById('searchForm'),
  searchInput: document.getElementById('searchInput'),
  cartBtn: document.getElementById('cartBtn'),
  cartDrawer: document.getElementById('cartDrawer'),
  closeCart: document.getElementById('closeCart'),
  cartItems: document.getElementById('cartItems'),
  cartTotal: document.getElementById('cartTotal'),
  cartCount: document.getElementById('cartCount'),
  overlay: document.getElementById('overlay'),
  newsletterForm: document.getElementById('newsletterForm'),
  themeToggle: document.getElementById('themeToggle'),
  quickModal: document.getElementById('quickModal'),
  closeModal: document.getElementById('closeModal'),
  modalBody: document.getElementById('modalBody'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  menuToggle: document.getElementById('menuToggle'),
  toast: document.getElementById('toast'),
};

function showToast(msg){
  els.toast.textContent = msg;
  els.toast.hidden = false;
  setTimeout(()=>{ els.toast.hidden = true; }, 1800);
}

function formatPrice(amount){
  return new Intl.NumberFormat('fa-IR').format(amount) + ' تومان';
}

// Sample products
const SAMPLE = [
  {id:1,title:'کاپشن پافر مردانه',price:1290000,category:'مردانه',img:'https://images.unsplash.com/photo-1520975922284-7b9280798d63?q=80&w=600&auto=format&fit=crop',sale:0, popular:9, date: '2025-11-02'},
  {id:2,title:'سوییشرت زنانه اورسایز',price:890000,category:'زنانه',img:'https://images.unsplash.com/photo-1548883354-2cc5aa5349b1?q=80&w=600&auto=format&fit=crop',sale:20, popular:8, date: '2025-10-21'},
  {id:3,title:'تی‌شرت ورزشی تنفسی',price:390000,category:'ورزشی',img:'https://images.unsplash.com/photo-1540574161143-7540c2494485?q=80&w=600&auto=format&fit=crop',sale:10, popular:7, date: '2025-12-01'},
  {id:4,title:'شلوار جین جذب',price:690000,category:'زنانه',img:'https://images.unsplash.com/photo-1519566335949-1052061a1fcd?q=80&w=600&auto=format&fit=crop',sale:15, popular:6, date: '2025-10-05'},
  {id:5,title:'کتانی رانینگ سبک',price:1490000,category:'ورزشی',img:'https://images.unsplash.com/photo-1520977797420-ec45d182f975?q=80&w=600&auto=format&fit=crop',sale:0, popular:10, date: '2025-11-15'},
  {id:6,title:'کلاه بافت زمستانی',price:180000,category:'اکسسوری',img:'https://images.unsplash.com/photo-1516826955071-2f743f8f8193?q=80&w=600&auto=format&fit=crop',sale:0, popular:5, date: '2025-11-28'},
  {id:7,title:'پیراهن مردانه کلاسیک',price:790000,category:'مردانه',img:'https://images.unsplash.com/photo-1559561853-2f92ddaeac1d?q=80&w=600&auto=format&fit=crop',sale:25, popular:6, date: '2025-09-30'},
  {id:8,title:'پالتو زنانه بلند',price:2190000,category:'زنانه',img:'https://images.unsplash.com/photo-1542840490-15594ab25002?q=80&w=600&auto=format&fit=crop',sale:30, popular:9, date: '2025-11-26'},
];

function loadProducts(){
  state.products = SAMPLE;
  applyFilters();
}

function applyFilters(){
  const term = (els.searchInput?.value||'').trim();
  let list = [...state.products];
  if(state.category !== 'همه') list = list.filter(p=>p.category===state.category);
  if(term) list = list.filter(p=>p.title.includes(term));
  switch(state.sort){
    case 'new': list.sort((a,b)=> new Date(b.date)-new Date(a.date)); break;
    case 'priceAsc': list.sort((a,b)=> (a.price - (a.sale? a.price*(1-a.sale/100):a.price)) - (b.price - (b.sale? b.price*(1-b.sale/100):b.price))); break;
    case 'priceDesc': list.sort((a,b)=> (b.price - (b.sale? b.price*(1-b.sale/100):b.price)) - (a.price - (a.sale? a.price*(1-a.sale/100):a.price))); break;
    default: list.sort((a,b)=> b.popular - a.popular);
  }
  state.filtered = list;
  renderGrid();
}

function productCard(p){
  const finalPrice = p.sale ? Math.round(p.price*(1-p.sale/100)) : p.price;
  const saleBadge = p.sale ? `<div class="badge-sale">${p.sale}% تخفیف</div>`:'';
  return `
    <article class="card" data-id="${p.id}">
      ${saleBadge}
      <div class="img"><img src="${p.img}" alt="${p.title}" loading="lazy"></div>
      <div class="body">
        <h3 class="title">${p.title}</h3>
        <div class="meta">
          <span class="price">${formatPrice(finalPrice)}</span>
          ${p.sale? `<span class="muted"><s>${formatPrice(p.price)}</s></span>`:''}
        </div>
        <div class="actions">
          <button class="btn btn-primary" data-action="add">افزودن به سبد</button>
          <button class="btn" data-action="view">مشاهده سریع</button>
        </div>
      </div>
    </article>`;
}

function renderGrid(){
  els.grid.innerHTML = state.filtered.map(productCard).join('');
}

function updateCartUI(){
  const count = state.cart.reduce((s,i)=> s + i.qty, 0);
  els.cartCount.textContent = String(count);
  els.cartCount.hidden = count === 0;

  if(state.cart.length === 0){
    els.cartItems.innerHTML = `<div class="cart-empty muted" style="padding:20px;text-align:center">سبد خرید شما خالی است</div>`;
  } else {
    els.cartItems.innerHTML = state.cart.map(it=>{
      const line = it.price * it.qty;
      return `
    <div class="cart-item" data-id="${it.id}">
      <img src="${it.img}" alt="${it.title}">
      <div>
        <div>${it.title}</div>
        <div class="muted" style="font-size:13px">${formatPrice(it.price)} × ${it.qty} = <strong>${formatPrice(line)}</strong></div>
      </div>
      <div>
        <button class="icon-btn" data-action="dec">−</button>
        <span style="margin:0 8px">${it.qty}</span>
        <button class="icon-btn" data-action="inc">+</button>
      </div>
    </div>`;
    }).join('');
  }

  const total = state.cart.reduce((s,i)=> s + i.price * i.qty, 0);
  els.cartTotal.textContent = formatPrice(total);
  if(els.checkoutBtn) els.checkoutBtn.disabled = total === 0;
  localStorage.setItem('cart', JSON.stringify(state.cart));
}

function addToCart(id){
  const p = state.products.find(x=>x.id===id);
  if(!p) return;
  const price = p.sale? Math.round(p.price*(1-p.sale/100)) : p.price;
  const idx = state.cart.findIndex(x=>x.id===id);
  if(idx>-1){ state.cart[idx].qty += 1; }
  else { state.cart.push({id:p.id,title:p.title,price,qty:1,img:p.img}); }
  updateCartUI();
  showToast('به سبد اضافه شد');
}

function openCart(){
  els.cartDrawer.classList.add('open');
  els.overlay.hidden = false;
  els.cartDrawer.setAttribute('aria-hidden','false');
}
function closeCart(){
  els.cartDrawer.classList.remove('open');
  els.overlay.hidden = true;
  els.cartDrawer.setAttribute('aria-hidden','true');
}

function bindEvents(){
  els.pills.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      els.pills.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      state.category = btn.dataset.category;
      applyFilters();
    });
  });
  els.sort.addEventListener('change', ()=>{ state.sort = els.sort.value; applyFilters(); });
  els.searchForm.addEventListener('submit', (e)=>{ e.preventDefault(); applyFilters(); });
  els.grid.addEventListener('click', (e)=>{
    const card = e.target.closest('.card');
    if(!card) return;
    const id = Number(card.dataset.id);
    const actionBtn = e.target.closest('button');
    const action = actionBtn?.dataset.action;
    if(action==='add') addToCart(id);
    else if(action==='view') openQuickView(id);
  });
  els.cartBtn.addEventListener('click', openCart);
  els.closeCart.addEventListener('click', closeCart);
  els.overlay.addEventListener('click', closeCart);
  // Mobile menu toggle
  if(els.menuToggle){
    const nav = document.querySelector('.nav');
    els.menuToggle.addEventListener('click', ()=>{
      const open = nav.classList.toggle('mobile-open');
      els.menuToggle.setAttribute('aria-expanded', String(open));
    });
    // close mobile menu on outside click or Escape
    document.addEventListener('click', (e)=>{
      if(!nav.classList.contains('mobile-open')) return;
      if(e.target.closest('.nav') || e.target === els.menuToggle) return;
      nav.classList.remove('mobile-open');
      els.menuToggle.setAttribute('aria-expanded','false');
    });
  }
  els.cartItems.addEventListener('click', (e)=>{
    const row = e.target.closest('.cart-item');
    if(!row) return;
    const id = Number(row.dataset.id);
    const action = e.target.dataset.action;
    const idx = state.cart.findIndex(x=>x.id===id);
    if(idx<0) return;
    if(action==='inc'){ state.cart[idx].qty += 1; }
    if(action==='dec'){ state.cart[idx].qty = Math.max(0, state.cart[idx].qty-1); if(state.cart[idx].qty===0) state.cart.splice(idx,1); }
    updateCartUI();
  });
  // Checkout demo action
  if(els.checkoutBtn){
    els.checkoutBtn.addEventListener('click', ()=>{
      if(els.checkoutBtn.disabled) return;
      showToast('در مسیر پرداخت...');
    });
  }
  // Theme toggle
  els.themeToggle.addEventListener('click', ()=>{
    const isLight = document.documentElement.classList.toggle('light');
    localStorage.setItem('theme', isLight? 'light' : 'dark');
  });
  // Newsletter
  els.newsletterForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    showToast('عضویت شما انجام شد');
    e.target.reset();
  });
  // Modal
  els.closeModal.addEventListener('click', ()=> els.quickModal.close());
  // Close cart / modal with Escape
  document.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape'){
      if(els.cartDrawer.classList.contains('open')) closeCart();
      if(els.quickModal && els.quickModal.open) els.quickModal.close();
      const nav = document.querySelector('.nav');
      if(nav && nav.classList.contains('mobile-open')){
        nav.classList.remove('mobile-open');
        if(els.menuToggle) els.menuToggle.setAttribute('aria-expanded','false');
      }
    }
  });
}

function openQuickView(id){
  const p = state.products.find(x=>x.id===id);
  if(!p) return;
  const finalPrice = p.sale? Math.round(p.price*(1-p.sale/100)) : p.price;
  els.modalBody.innerHTML = `
    <div style="display:grid;grid-template-columns:160px 1fr;gap:16px;align-items:start">
      <img src="${p.img}" alt="${p.title}" style="width:160px;height:200px;border-radius:12px;object-fit:cover">
      <div>
        <h3 style="margin:0 0 6px">${p.title}</h3>
        <div class="muted" style="margin:0 0 10px">دسته: ${p.category}</div>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">
          <span class="price">${formatPrice(finalPrice)}</span>
          ${p.sale? `<span class="muted"><s>${formatPrice(p.price)}</s></span>`:''}
        </div>
        <button class="btn btn-primary" id="modalAdd">افزودن به سبد</button>
      </div>
    </div>`;
  els.quickModal.showModal();
  document.getElementById('modalAdd').addEventListener('click', ()=>{ addToCart(id); els.quickModal.close(); openCart(); });
}

function init(){
  const savedTheme = localStorage.getItem('theme');
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  if(savedTheme === 'light' || (!savedTheme && prefersLight)){
    document.documentElement.classList.add('light');
  }
  bindEvents();
  loadProducts();
  updateCartUI();
}

document.addEventListener('DOMContentLoaded', init);
