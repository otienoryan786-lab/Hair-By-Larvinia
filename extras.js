// Extras: categories, gallery, team, shop, cart, gift cards, blog, search, account, global UI.
const ids = (s) => document.querySelectorAll(s);
const hue = (i) => `linear-gradient(135deg,hsl(${i*47} 55% 38%),hsl(${i*47+40} 60% 25%))`;
const chips = (el, list, cur, cb) => { el.innerHTML = list.map(c=>`<button type="button" class="chip ${c===cur?"on":""}" data-c="${c}">${c}</button>`).join(""); el.onclick = (e) => { const c = e.target.dataset.c; if (c) { cb(c); chips(el,list,c,cb); } }; };

// Services: categories, durations, book buttons
[["braids","6 hrs"],["braids","5 hrs"],["braids","2 hrs"],["styling","2 hrs"],["weaves","3 hrs"],["locs","2 hrs"],["styling","1 hr"],["treatments","45 min"]].forEach(([c,d],i)=>Object.assign(SERVICES[i],{c,d}));
SERVICES.push({n:"Bridal styling",p:6000,c:"bridal",d:"3 hrs"},{n:"Kids braids",p:1200,c:"kids",d:"1.5 hrs"});
$("#serviceSel").innerHTML = SERVICES.map((s,i)=>`<option value="${i}">${s.n} (${kes(s.p)})</option>`).join("");
let cat = "all";
function svc(){ $("#serviceGrid").innerHTML = SERVICES.map((s,i)=>cat==="all"||s.c===cat?`<article class="card tilt"><h3>${s.n}</h3><p class="price">from ${kes(s.p)} · ${s.d}</p><p class="note">Price varies with length and complexity.</p><button class="btn sm" data-b="${i}" type="button">Book this service</button></article>`:"").join(""); }
chips($("#svcChips"), ["all","braids","weaves","locs","styling","treatments","bridal","kids"], "all", (c)=>{cat=c;svc();}); svc();
document.addEventListener("click",(e)=>{ const b = e.target.dataset.b; if (b!==undefined) { $("#serviceSel").value = b; price(); $("#book").scrollIntoView(); } });

// Booking: add-ons, gift code, live slots
const gifts = () => store.get("hbl_gifts",{});
const giftBal = (c) => { const g = gifts()[(c||"").trim().toUpperCase()]; return g && new Date(g.exp) > new Date() ? g.bal : 0; };
function price(){ let t = SERVICES[+$("#serviceSel").value].p; const d = dateIn.value && new Date(dateIn.value).getDay();
  if (d>=2 && d<=4) t = Math.round(t*0.9); ids(".addon:checked").forEach(a=>t+=+a.value);
  const dep = Math.max(0, Math.round(t*0.2) - giftBal($("#giftCode").value));
  $("#total").textContent = kes(t); $("#deposit").textContent = kes(dep); return {t, dep}; }
function slots(){ const b = store.get("hbl_bookings",[]).filter(x=>x.date===dateIn.value); ids("#bookForm [name=time] option").forEach(o=>o.disabled = b.some(x=>x.time===o.value)); }
$("#bookForm").addEventListener("input",()=>{price();slots();}); price();

// Gallery + lightbox + before/after
const GAL = ["Knotless braids","Box braids","Silk press","Locs","Bridal updo","Kids cornrows"].map((n,i)=>({n,c:["braids","braids","styling","locs","bridal","kids"][i]}));
let gc = "all";
function gal(){ $("#galGrid").innerHTML = GAL.map((g,i)=>gc==="all"||g.c===gc?`<button class="tile" style="background:${hue(i)}" data-l="${i}" type="button">${g.n}</button>`:"").join(""); }
chips($("#galChips"), ["all","braids","styling","locs","bridal","kids"], "all", (c)=>{gc=c;gal();}); gal();
document.addEventListener("click",(e)=>{ const l = e.target.dataset.l; if (l!==undefined) { $("#lbT").textContent = GAL[l].n; $("#lbB").onclick = ()=>{ const i = SERVICES.findIndex(s=>s.n.toLowerCase().includes(GAL[l].n.split(" ")[0].toLowerCase())); if(i>=0){$("#serviceSel").value=i;price();} $("#lb").hidden = true; }; $("#lb").hidden = false; } });
$("#lbX").onclick = () => $("#lb").hidden = true;
$("#baR").oninput = (e) => $("#baA").style.clipPath = `inset(0 ${100-e.target.value}% 0 0)`;

// Team
$("#teamGrid").innerHTML = [["Larvinia","Owner & lead stylist","Braids, silk press, bridal"],["Stylist name","Add role","Add specialties"],["Stylist name","Add role","Add specialties"]].map(t=>`<article class="card"><div class="avatar"></div><h3>${t[0]}</h3><p class="price">${t[1]}</p><p class="note">${t[2]}</p><a class="btn sm" href="#book">Book with ${t[0].split(" ")[0]}</a></article>`).join("");

// Shop + wishlist + cart
const PRODUCTS = [["Moisture shampoo","shampoo","curly",1200,1],["Deep repair mask","treatments","curly",1800,1],["Heat protectant","treatments","straight",1500,0],["Wide-tooth comb","tools","all",400,0],["Satin bonnet","accessories","all",600,1],["Edge control","styling","curly",700,0],["Braiding hair pack","extensions","all",500,0],["Silk scrunchies (3)","accessories","all",450,0]].map(([n,c,h,p,r],i)=>({id:i,n,c,h,p,r,stock:i!==2}));
let sc = "all", cart = store.get("hbl_cart",{}), wish = store.get("hbl_wish",[]);
function shop(){ let l = PRODUCTS.filter(p=>(sc==="all"||p.c===sc)&&($("#hairSel").value==="all"||p.h===$("#hairSel").value||p.h==="all")); const o = $("#sortSel").value; if(o) l.sort((a,b)=>o==="lo"?a.p-b.p:b.p-a.p);
  $("#shopGrid").innerHTML = l.map(p=>`<article class="card tilt"><h3>${p.n}</h3><p class="price">${kes(p.p)}</p><p class="note">${p.c} · ${p.h} hair ${p.r?"· Stylist pick":""}</p><button class="btn sm" data-a="${p.id}" ${p.stock?"":"disabled"} type="button">${p.stock?"Add to cart":"Out of stock"}</button> <button class="btn sm ghost" data-w="${p.id}" type="button" aria-label="Wishlist">${wish.includes(p.id)?"♥":"♡"}</button></article>`).join(""); }
chips($("#shopChips"), ["all","shampoo","treatments","tools","styling","extensions","accessories"], "all", (c)=>{sc=c;shop();});
$("#hairSel").onchange = $("#sortSel").onchange = shop; shop();
const cartTotal = () => { const sub = Object.entries(cart).reduce((a,[i,q])=>a+PRODUCTS[i].p*q,0); const disc = $("#promo").value.trim().toUpperCase()==="LARVINIA10" ? Math.round(sub*.1) : 0; return sub - disc + (sub && $("#ful").value==="deliver" ? 300 : 0); };
function drawCart(){ store.set("hbl_cart",cart); $("#cartN").textContent = Object.values(cart).reduce((a,b)=>a+b,0);
  $("#cartList").innerHTML = Object.entries(cart).map(([i,q])=>`<p>${PRODUCTS[i].n} × ${q} <button class="chip" data-m="${i}" type="button">−</button><button class="chip" data-a="${i}" type="button">+</button></p>`).join("") || "<p class='note'>Your cart is empty.</p>"; $("#cTot").textContent = "Total " + kes(cartTotal()); }
document.addEventListener("click",(e)=>{ const d = e.target.dataset;
  if (d.a!==undefined) { cart[d.a] = (cart[d.a]||0)+1; drawCart(); }
  if (d.m!==undefined) { if(--cart[d.m]<=0) delete cart[d.m]; drawCart(); }
  if (d.w!==undefined) { const i=+d.w; wish = wish.includes(i)?wish.filter(x=>x!==i):[...wish,i]; store.set("hbl_wish",wish); shop(); } });
$("#promo").oninput = $("#ful").onchange = drawCart; $("#cartBtn").onclick = () => $("#cart").hidden = false; $("#cartX").onclick = () => $("#cart").hidden = true; drawCart();
$("#checkout").onclick = async () => { const st = $("#cStat"), ph = msisdn($("#cPhone").value);
  if (!Object.keys(cart).length) { st.textContent = "Your cart is empty."; return; } if (!ph) { st.textContent = "Enter a valid M-Pesa number."; return; }
  const order = {no:"ORD-"+Date.now().toString(36).toUpperCase(), phone:ph, items:cart, amount:cartTotal(), fulfil:$("#ful").value};
  try { if (API_BASE) { const r = await fetch(API_BASE+"/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(order)}); if(!r.ok) throw 0; } else await new Promise(r=>setTimeout(r,900));
    store.set("hbl_orders",[...store.get("hbl_orders",[]),order]); cart = {}; drawCart(); st.textContent = `Order ${order.no} received${API_BASE?". Check your phone for the M-Pesa prompt.":" (demo mode)."}`; } catch { st.textContent = "Payment failed. Please try again."; } };

// Gift cards
const THEMES = {"Golden glow":"linear-gradient(135deg,#d9a95b,#f6e0a8)","Rose petal":"linear-gradient(135deg,#c2527a,#f3b6cb)","Midnight":"linear-gradient(135deg,#8c7bb5,#d9a95b)"};
const gf = $("#giftForm"); chips($("#amtChips"), ["1000","2000","5000"], "2000", (c)=>gf.amt.value = c);
const prev = () => { $("#gprev").style.background = THEMES[gf.theme.value]; $("#gprev").innerHTML = `<span>Hair by Larvinia gift card</span><span>${kes(+gf.amt.value||0)}<br><small>For ${esc(gf.to.value||"your loved one")}. ${esc(gf.msg.value)}</small></span>`; }; gf.oninput = prev; prev();
gf.onsubmit = async (e) => { e.preventDefault(); const code = "HBL-" + crypto.randomUUID().slice(0,8).toUpperCase(), amt = +gf.amt.value;
  if (amt < 500) { $("#gstat").textContent = "Minimum is KES 500."; return; }
  await new Promise(r=>setTimeout(r,800)); const g = gifts(); g[code] = {bal:amt, exp:new Date(Date.now()+365*864e5).toISOString()}; store.set("hbl_gifts",g);
  $("#gstat").className = "status ok"; $("#gstat").textContent = `Done (demo). Code ${code}. Delivery by ${gf.contact.value} on ${gf.when.value||"purchase"}.`; };
$("#balBtn").onclick = () => $("#balOut").textContent = giftBal($("#balIn").value) ? `Balance: ${kes(giftBal($("#balIn").value))}` : "Code not found or expired.";

// Blog
const POSTS = [["Protect braids at night","Wrap in a satin bonnet and moisturise the scalp lightly."],["How often to wash locs","Every two to three weeks is enough for most people."],["Silk press aftercare","Avoid humidity and sleep with your hair wrapped."]];
$("#blogList").innerHTML = POSTS.map(p=>`<article class="card"><h3>${p[0]}</h3><p>${p[1]}</p><a class="btn sm" href="#book">Book a consultation</a></article>`).join("");

// Search
$("#q").oninput = (e) => { const t = e.target.value.trim().toLowerCase(), box = $("#qr"); if (t.length<2) { box.hidden = true; return; }
  const hits = [...SERVICES.map(s=>[s.n,"#services"]),...PRODUCTS.map(p=>[p.n,"#shop"]),...POSTS.map(p=>[p[0],"#blog"])].filter(h=>h[0].toLowerCase().includes(t)).slice(0,6);
  box.innerHTML = hits.map(h=>`<a href="${h[1]}">${esc(h[0])}</a>`).join("") || "<a>No results</a>"; box.hidden = false; };
document.addEventListener("click",(e)=>{ if(!e.target.closest(".search")) $("#qr").hidden = true; });

// Account: bookings history, rebook, cancel
function bk(){ $("#myBk").innerHTML = store.get("hbl_bookings",[]).map((b,i)=>`<article class="card"><h3>${esc(b.service)}</h3><p>${b.date} at ${b.time}</p><button class="btn sm" data-rb="${i}" type="button">Rebook</button> <button class="btn sm ghost" data-cx="${i}" type="button">Cancel</button></article>`).join("") || "<p class='note'>No bookings yet.</p>"; }
document.addEventListener("click",(e)=>{ const d = e.target.dataset, l = store.get("hbl_bookings",[]);
  if (d.cx!==undefined) { l.splice(+d.cx,1); store.set("hbl_bookings",l); bk(); }
  if (d.rb!==undefined) { const i = SERVICES.findIndex(s=>s.n===l[+d.rb].service); if(i>=0){$("#serviceSel").value=i;price();} $("#book").scrollIntoView(); } });
bk(); $("#bookForm").addEventListener("submit",()=>setTimeout(bk,1500));

// Global UI
$("#burger").onclick = () => $("#menu").classList.toggle("open"); $("#menu").onclick = () => $("#menu").classList.remove("open");
addEventListener("scroll",()=>$("#up").hidden = scrollY<600); $("#up").onclick = () => scrollTo({top:0});
if (!store.get("hbl_ck")) $("#ck").hidden = false; $("#ckOk").onclick = () => { store.set("hbl_ck",1); $("#ck").hidden = true; };
$("#nl").onsubmit = (e) => { e.preventDefault(); store.set("hbl_nl",[...store.get("hbl_nl",[]),$("#nlIn").value]); e.target.reset(); alert("Thank you for subscribing!"); };
document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
