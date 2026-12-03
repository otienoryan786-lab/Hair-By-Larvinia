// Set API_BASE to your backend URL (e.g. "https://api.example.com") to enable real M-Pesa STK push.
const API_BASE = "";
const SERVICES = [
  {n:"Knotless braids",p:3500},{n:"Box braids",p:3000},{n:"Cornrows",p:1500},
  {n:"Silk press",p:2500},{n:"Weave install",p:2800},{n:"Loc retwist",p:2000},
  {n:"Wash & style",p:1200},{n:"Deep-conditioning treatment",p:1000}
];
const $ = (s) => document.querySelector(s);
const kes = (n) => "KES " + n.toLocaleString("en-KE");
const store = {get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Services + booking select
$("#serviceGrid").innerHTML = SERVICES.map(s=>`<article class="card tilt"><h3>${s.n}</h3><p class="price">from ${kes(s.p)}</p></article>`).join("");
$("#serviceSel").innerHTML = SERVICES.map((s,i)=>`<option value="${i}">${s.n} (${kes(s.p)})</option>`).join("");
const dateIn = $("#dateIn"); dateIn.min = new Date().toISOString().split("T")[0];

function price(){
  const s = SERVICES[+$("#serviceSel").value]; let t = s.p;
  const d = dateIn.value && new Date(dateIn.value).getDay();
  if (d >= 2 && d <= 4) t = Math.round(t*0.9); // quiet-day rate
  $("#total").textContent = kes(t); $("#deposit").textContent = kes(Math.round(t*0.2));
  return {t, dep: Math.round(t*0.2)};
}
$("#serviceSel").onchange = dateIn.onchange = price; price();

// Welcome: new vs returning
const v = store.get("hbl_visitor");
function greet(){
  const v = store.get("hbl_visitor");
  if (v) { $("#greet").textContent = `Welcome back, ${v.name}`; $("#visitorNote").textContent = "Great to see you again. Check your free-visit card below."; $("#visitorBtn").hidden = true; }
}
$("#visitorBtn").onclick = () => { const name = prompt("Your first name?"); if (name) { store.set("hbl_visitor",{name:name.trim().slice(0,30)}); greet(); } };
greet();

// Phone normalisation (Kenya)
function msisdn(p){ const d = p.replace(/\D/g,""); if (/^0[17]\d{8}$/.test(d)) return "254"+d.slice(1); if (/^254[17]\d{8}$/.test(d)) return d; return null; }

// Booking + STK push
$("#bookForm").onsubmit = async (e) => {
  e.preventDefault(); const f = new FormData(e.target), st = $("#status"); st.className = "status";
  const phone = msisdn(f.get("phone")||"");
  if (!f.get("name").trim() || !phone || !f.get("date")) { st.classList.add("err"); st.textContent = "Please add your name, a valid Safaricom number and a date."; return; }
  const {dep} = price(); st.textContent = "Sending M-Pesa prompt to your phone…";
  const payload = {name:f.get("name").trim(), phone, service:SERVICES[+f.get("service")].n, date:f.get("date"), time:f.get("time"), ref:f.get("ref"), amount:dep};
  try {
    if (API_BASE) { const r = await fetch(API_BASE+"/api/stkpush",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}); if(!r.ok) throw 0; }
    else await new Promise(r=>setTimeout(r,1200)); // demo mode
    const b = store.get("hbl_bookings",[]); b.push(payload); store.set("hbl_bookings",b);
    st.classList.add("ok"); st.textContent = API_BASE ? "Check your phone and enter your M-Pesa PIN. We’ll confirm by SMS." : "Demo mode: prompt simulated. Booking saved on this device.";
    if (!store.get("hbl_visitor")) { store.set("hbl_visitor",{name:payload.name.split(" ")[0]}); greet(); }
  } catch { st.classList.add("err"); st.textContent = "Payment request failed. Please try again or WhatsApp us."; }
};

// Loyalty (demo: stamps stored locally; backend will own this)
function renderStamps(n){
  $("#stamps").innerHTML = Array.from({length:5},(_,i)=>`<div class="stamp ${i<n?"on":""}">${i<n?"✓":i===4?"★":""}</div>`).join("");
  $("#loyMsg").textContent = n>=5 ? "You’ve earned a free wash and style. Show this to Larvinia!" : `${5-n} more visit${5-n>1?"s":""} to your free wash and style.`;
}
renderStamps(0);
$("#loyBtn").onclick = () => { const p = msisdn($("#loyPhone").value); if(!p){$("#loyMsg").textContent="Enter a valid phone number.";return;} renderStamps(Math.min(5,(store.get("hbl_stamps",{})[p])||0)); };

// Feedback
let rating = 0;
$("#stars").innerHTML = [1,2,3,4,5].map(n=>`<button type="button" role="radio" aria-label="${n} star${n>1?"s":""}" data-n="${n}">★</button>`).join("");
$("#stars").onclick = (e) => { const n = +e.target.dataset.n; if(!n) return; rating = n; [...$("#stars").children].forEach((b,i)=>b.classList.toggle("on",i<n)); };
function showReviews(){ $("#reviews").innerHTML = store.get("hbl_reviews",[]).slice(-3).reverse().map(r=>`<article class="card"><p class="price">${"★".repeat(r.rating)}</p><p>${esc(r.msg)}</p></article>`).join(""); }
$("#fbForm").onsubmit = (e) => { e.preventDefault(); if(!rating){alert("Please choose a star rating.");return;}
  const r = store.get("hbl_reviews",[]); r.push({rating,msg:new FormData(e.target).get("msg").trim().slice(0,300)}); store.set("hbl_reviews",r); e.target.reset(); rating=0; [...$("#stars").children].forEach(b=>b.classList.remove("on")); showReviews(); };
showReviews();

// 3D tilt + scroll reveal
document.addEventListener("pointermove",(e)=>{ const c = e.target.closest?.(".tilt"); document.querySelectorAll(".tilt").forEach(t=>{ if(t!==c) t.style.transform=""; });
  if(!c) return; const b = c.getBoundingClientRect(); const x=(e.clientX-b.left)/b.width-.5, y=(e.clientY-b.top)/b.height-.5;
  c.style.transform = `perspective(700px) rotateY(${x*12}deg) rotateX(${-y*12}deg) translateZ(8px)`; });
const io = new IntersectionObserver((es)=>es.forEach(x=>x.isIntersecting&&x.target.classList.add("in")),{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
