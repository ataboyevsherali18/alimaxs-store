let PREVIEW=0,CATS=[],MY=[],BUSY=0,REQ='',LOAD=1,LERR='',LT=0,MT='act',OX={};
const MYK='alimaxs_my',CK='alimaxs_cache',CHN={wa:'WhatsApp',tg:'Telegram',ig:'Instagram'};
const myList=()=>{try{return JSON.parse(localStorage.getItem(MYK)||'[]')}catch(e){return[]}};
const myAdd=(id,t)=>{try{localStorage.setItem(MYK,JSON.stringify([{id,token:t},...myList().filter(x=>x.id!=id)].slice(0,60)))}catch(e){}};
try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c&&c.p){D.products=c.p;D.set={...D.set,...c.s};LOAD=0}}catch(e){}
async function loadShop(sil){
 try{const r=await API.shopLoad();D.products=r.products;D.set={...D.set,...r.set};LERR='';PREVIEW=0;LT=Date.now();try{localStorage.setItem(CK,JSON.stringify({p:r.products,s:r.set}))}catch(e){}}catch(e){LERR=e.message;
  if(!D.products.length){try{const sd=await (await fetch('data/seed.json')).json();D.products=(sd.products||[]).map(({c,...p})=>p);D.set={...D.set,...(sd.set||{})};PREVIEW=1;LERR=''}catch(e2){}}}
 LOAD=0;cart=cart.filter(x=>P(x.id));
 const a=document.activeElement;if(!sil||(!MO&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))))render(sil)}
async function loadMy(){const l=myList();if(!l.length){MY=[];return}try{MY=(await API.mine(l))||[]}catch(e){}}
function go(p,np){view=p;if(!np){try{history.pushState({v:p},'')}catch(e){}}render();if(p=='orders')loadMy().then(()=>{if(view=='orders'&&!MO)myV()})}
function onPop(){view=(history.state&&history.state.v)||'shop';render()}
function render(keep){
 if(!cfgOk()){$('#v').innerHTML='<div class="box"><h3>Sayt sozlanmagan</h3><p>assets/config.js ichiga Supabase manzili va kalitini kiriting (README.md).</p></div>';return}
 cnt();$('#wa').href='https://wa.me/'+wad();$('#tg').href='https://t.me/'+nick(D.set.tg);
 ({shop,cart:cartV,done,orders:myV}[view]||shop)();if(!keep)scrollTo(0,0)}
function shop(){
 if(LOAD){$('#v').innerHTML='<div class="box" style="text-align:center"><div class="spn"></div><p style="color:var(--mut)">Yuklanmoqda…</p></div>';return}
 if(LERR&&!D.products.length){$('#v').innerHTML=`<div class="box" style="text-align:center"><h3>Ulanib bo‘lmadi</h3><p style="color:var(--mut)">${esc(LERR)}</p><button class="btn" onclick="LOAD=1;render();loadShop()">Qayta urinish</button></div>`;return}
 CATS=['Hammasi',...new Set(D.products.filter(p=>p.on).map(pcat))];if(!CATS.includes(F.cat))F.cat='Hammasi';
 $('#v').innerHTML=`<div class="hero"><small>YANGI TO‘PLAM</small><h1>Zamonaviy uslub,<br>iliq ranglar</h1><p>Kiyim, oyoq kiyim, soat, bijuteriya va aksessuarlar. Ro‘yxatdan o‘tmasdan buyurtma bering.</p></div>${PREVIEW?'<p style="color:var(--mut);font-size:13px;text-align:center">Ko‘rish rejimi: server ulanmagan, namunaviy mahsulotlar</p>':''}
 <div style="display:flex;gap:8px"><input placeholder="Qidirish…" value="${esc(F.q)}" oninput="F.q=this.value;grid()"><select style="width:auto" onchange="F.sort=this.value;grid()"><option value="">Saralash</option><option value="a" ${F.sort=='a'?'selected':''}>Arzon</option><option value="d" ${F.sort=='d'?'selected':''}>Qimmat</option></select></div>
 <div class="chips">${CATS.map((c,i)=>`<button class="btn s ${F.cat==c?'':'o'}" onclick="F.cat=CATS[${i}];shop()">${esc(c)}</button>`).join('')}</div><div class="grid" id="g"></div>
 <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:28px 0 8px;flex-wrap:wrap"><a href="tel:${esc(String(D.set.phone||'').replace(/\s/g,''))}" class="btn o" style="text-decoration:none;display:inline-flex;align-items:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>${esc(D.set.phone)}</a><a href="https://instagram.com/${esc(nick(D.set.ig))}" target="_blank" rel="noopener" aria-label="Instagram" class="btn o" style="width:44px;height:44px;padding:0;display:grid;place-items:center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/></svg></a></div>`;grid()}
function grid(){
 let L=D.products.filter(p=>p.on&&(F.cat=='Hammasi'||pcat(p)==F.cat)&&p.n.toLowerCase().includes(F.q.toLowerCase()));
 if(F.sort)L.sort((a,b)=>F.sort=='a'?fp(a)-fp(b):fp(b)-fp(a));
 $('#g').innerHTML=L.map(p=>`<div class="card" onclick="open1('${p.id}')"><div class="sw" style="${psty(p)}"></div>${fp(p)<p.p?`<span class="tag">−${p.disc}%</span>`:''}<div class="b"><b>${esc(p.n)}</b><div>${so(fp(p))}${fp(p)<p.p?`<span class="old">${so(p.p)}</span>`:''}</div>${p.st<1?'<small class="bad">Tugagan</small>':''}</div></div>`).join('')||'<p>Mahsulot topilmadi.</p>'}
function open1(id){const p=P(id);if(!p)return;PM={id:p.id,des:p.des[0]?p.des[0].id:'',model:'',q:1};pm()}
function pm(){
 const p=P(PM.id),d=p.des.find(x=>x.id==PM.des)||{};const mxq=hv(p)?(PM.model?p.vs[PM.model]:p.st):p.st;
 mo(`<div class="sw" style="${d.id?dsty(d):psty(p)};border-radius:16px;max-height:300px"></div><h3 style="margin-top:12px">${esc(p.n)}</h3><div><b>${so(fp(p))}</b>${fp(p)<p.p?`<span class="old">${so(p.p)}</span>`:''}</div><p style="color:var(--mut)">${esc(p.d)}</p>
 ${p.des.length>1?`<label>Rang / dizayn: <b>${esc(d.n||'')}</b></label><div class="dots">${p.des.map(x=>`<i style="${dsty(x)}" class="${x.id==PM.des?'on':''}" onclick="PM.des='${x.id}';pm()"></i>`).join('')}</div>`:''}
 ${hv(p)?`<label>${esc(olb(p))}</label><div class="wrapc">${opts(p).map((m,i)=>`<button class="btn s ${PM.model==m?'':'o'}" ${p.vs[m]<1?'disabled style="opacity:.4;text-decoration:line-through"':''} onclick="PM.model=opts(P(PM.id))[${i}];PM.q=1;pm()">${esc(m)}</button>`).join('')}</div>`:''}<small id="pe" class="bad"></small>
 <div class="row" style="border:0"><span><button class="btn o s" onclick="PM.q=Math.max(1,PM.q-1);pm()">−</button> ${PM.q} <button class="btn o s" onclick="PM.q=Math.min(${mxq},PM.q+1);pm()">+</button></span><small>Qoldiq: ${mxq}</small></div>
 <button class="btn" style="width:100%" ${p.st<1?'disabled':''} onclick="add()">Savatga qo‘shish</button>`)}
function add(){
 const pp=P(PM.id);if(hv(pp)&&!PM.model)return $('#pe').textContent=olb(pp)+' tanlang';
 const k=cart.find(x=>x.id==PM.id&&x.des==PM.des&&x.model==PM.model);k?k.q=Math.min(sk(pp,PM.model),k.q+PM.q):cart.push({...PM});cnt();mc()}
const sub=()=>cart.reduce((a,x)=>a+fp(P(x.id))*x.q,0),disc=()=>!promo?0:promo.type=='pct'?Math.round(sub()*promo.val/100):Math.min(promo.val,sub());
function cartV(){
 cart=cart.filter(x=>P(x.id));
 if(!cart.length){$('#v').innerHTML='<div class="box">Savat bo‘sh.<br><br><button class="btn" onclick="go(\'shop\')">Xarid qilish</button></div>';return}
 $('#v').innerHTML=`<div class="box"><h3>Savat</h3>${cart.map((x,i)=>{const p=P(x.id),d=p.des.find(z=>z.id==x.des)||{};return `<div class="row"><span style="display:flex;gap:10px;align-items:center"><span class="thumb" style="${d.id?dsty(d):psty(p)}"></span><span>${esc(p.n)}<br><small style="color:var(--mut)">${[d.n&&d.n!='Standart'?esc(d.n):'',x.model?esc(olb(p))+' '+esc(x.model):''].filter(Boolean).join(' · ')}</small></span></span><span><button class="btn o s" onclick="q(${i},-1)">−</button> ${x.q} <button class="btn o s" onclick="q(${i},1)">+</button></span><b>${so(fp(p)*x.q)}</b></div>`}).join('')}
 <div class="row"><input id="pc" placeholder="Promokod" style="margin:0;flex:1"><button class="btn o" onclick="ap()">Qo‘llash</button></div>
 <div class="row"><span>Chegirma</span><span>−${so(disc())}</span></div><div class="row"><b>Jami</b><b>${so(sub()-disc())}</b></div></div>
 <div class="box"><h3>Buyurtma berish</h3><label>Ism</label><input id="nm" autocomplete="name"><label>Telefon</label><input id="ph" type="tel" inputmode="tel" placeholder="+998" autocomplete="tel"><label>Manzil</label><input id="ad" autocomplete="street-address">
 <label>Buyurtmani qaysi orqali yuborasiz?</label><div class="wrapc"><button class="btn" style="background:#25d366;color:#fff" onclick="order('wa')">WhatsApp</button><button class="btn" style="background:#229ed9;color:#fff" onclick="order('tg')">Telegram</button><button class="btn" style="background:#e1306c;color:#fff" onclick="order('ig')">Instagram</button></div><div id="oe" class="bad" style="margin-top:8px"></div></div>`}
function q(i,d){cart[i].q=Math.min(sk(P(cart[i].id),cart[i].model),cart[i].q+d);if(cart[i].q<1)cart.splice(i,1);cartV();cnt()}
async function ap(){const c=$('#pc').value.trim();if(!c)return;try{const r=await API.promo(c);promo=r?{code:r.code,type:r.type,val:+r.val}:null}catch(e){promo=null}cartV();if(!promo)$('#pc').style.borderColor='#c1440e'}
async function order(ch){
 if(BUSY)return;
 const n=$('#nm').value.trim(),p=$('#ph').value.trim(),a=$('#ad').value.trim();
 ['nm','ph','ad'].forEach(i=>$('#'+i).style.borderColor='');$('#oe').textContent='';
 if(n.length<2)return $('#nm').style.borderColor='#c1440e';if(p.replace(/\D/g,'').length<9)return $('#ph').style.borderColor='#c1440e';if(a.length<4)return $('#ad').style.borderColor='#c1440e';
 REQ=REQ||uid();BUSY=1;$('#v').style.opacity='.55';$('#v').style.pointerEvents='none';
 try{
  const r=await API.place({req:REQ,name:n,phone:p,addr:a,ch,promo:promo?promo.code:'',items:cart.map(x=>({pid:String(x.id),des:x.des,opt:x.model,q:x.q}))});
  myAdd(r.id,r.token);MY=[r.order,...MY.filter(x=>x.id!=r.id)];cart=[];promo=null;REQ='';last=r.id;BUSY=0;$('#v').style.opacity='';$('#v').style.pointerEvents='';go('done');loadShop(true);const o2=r.order;setTimeout(()=>{if(view=='done'&&last==o2.id){cpt(otxt(o2));location.href=chUrl(o2)}},900)}
 catch(e){BUSY=0;$('#v').style.opacity='';$('#v').style.pointerEvents='';const m=String(e.message||'');
  if(/^Internet|^Xato (404|5\d\d)|Server xatosi/.test(m)){ // server yo‘q: buyurtma faqat chat orqali yuboriladi
   const it2=cart.map(x=>{const pp=P(x.id),dd=pp.des.find(z=>z.id==x.des)||{};return{pid:pp.id,n:pp.n,t:pp.type,des:dd.n||'',model:x.model||'',p:fp(pp),q:x.q}});
   const lo={id:'AL-'+Date.now().toString(36).slice(-5).toUpperCase(),name:n,phone:p,addr:a,ch,items:it2,total:sub()-disc(),disc:disc(),status:'Yangi',pay:'',ts:Date.now(),local:1};
   MY=[lo,...MY];cart=[];promo=null;REQ='';last=lo.id;go('done');setTimeout(()=>{if(view=='done'&&last==lo.id){cpt(otxt(lo));location.href=chUrl(lo)}},900);return}
  if(!/^Internet/.test(m))REQ='';$('#oe').textContent=m||'Xatolik. Qayta urinib ko‘ring.';if(/Omborda|topilmadi|tanlanmagan/.test(m))loadShop(true)}}
function otxt(o){
 const L=o.items.map((i,k)=>{const ol=(TY[i.t]||{}).ol||'';return `${k+1}) ${i.n}${[i.des&&i.des!='Standart'?i.des:'',i.model?ol+': '+i.model:''].filter(Boolean).map(x=>' | '+x).join('')} | ${i.q} dona × ${so(i.p)} = ${so(i.p*i.q)}`}).join('\n');
 return `🛍 BUYURTMA ${o.id}\n\n${L}\n\n`+(o.disc?`Chegirma: −${so(o.disc)}\n`:'')+`💰 JAMI: ${so(o.total)}\n\n👤 ${o.name}\n📞 ${o.phone}\n📍 ${o.addr}\n\n💳 To‘lov kartasi: ${D.set.card} (${D.set.cardn})\n✅ To‘lovdan so‘ng chekni (screenshot) shu chatga yuboring. Buyurtma: ${o.id}`}
const myO=id=>MY.find(x=>x.id==id);
function chUrl(o){const t=encodeURIComponent(otxt(o));return o.ch=='wa'?'https://wa.me/'+wad()+'?text='+t:o.ch=='tg'?'https://t.me/'+nick(D.set.tg)+'?text='+t:'https://ig.me/m/'+nick(D.set.ig)}
function chBtn(o,cls){return `<a class="btn ${cls||''}" style="text-decoration:none;display:inline-block" href="${esc(chUrl(o))}" target="_blank" rel="noopener" onclick="cpt(otxt(myO('${o.id}')))">${CHN[o.ch]||'Chat'} chatini ochish</a>`}
function done(){
 const o=myO(last);if(!o){go('shop',1);return}
 $('#v').innerHTML=`<div class="box" style="text-align:center"><div style="font-size:42px">✅</div><h3>Buyurtma qabul qilindi</h3><p>Buyurtma raqami: <b>${esc(o.id)}</b></p><b style="font-size:28px">${so(o.total)}</b></div>
 ${o.local?'<div class="box bad">Server bilan aloqa yo‘q: buyurtma admin panelga yozilmadi. Uni chat orqali yuboring.</div>':''}<div class="box"><b>1. Buyurtmani menga yuboring</b><p style="color:var(--mut);margin:6px 0 10px">Tugmani bosing: ${CHN[o.ch]} chati ochiladi, buyurtma matni tayyor (nusxalanadi). Yuborish tugmasini bosing.</p><div class="wrapc">${chBtn(o)}<button class="btn o" onclick="cpt(otxt(myO('${o.id}')));this.textContent='Nusxalandi ✓'">Matnni nusxalash</button></div></div>
 <div class="box"><b>2. Kartaga to‘lang</b><p style="margin:8px 0"><b style="font-size:20px;letter-spacing:.06em">${esc(D.set.card)}</b><br>${esc(D.set.cardn)}<br>Summa: <b>${so(o.total)}</b></p><button class="btn o s" onclick="cpt('${esc(String(D.set.card||'').replace(/\s/g,''))}');this.textContent='Nusxalandi ✓'">Karta raqamini nusxalash</button></div>
 <div class="box"><b>3. Chekni yuboring</b><p style="color:var(--mut);margin:6px 0 0">To‘lov chekini (screenshot) o‘sha chatga yuboring. Pul kartaga tushgach, buyurtmangiz tasdiqlanadi.</p></div>
 <div class="wrapc"><button class="btn" onclick="go('orders')">Buyurtmalarim</button><button class="btn o" onclick="go('shop')">Do‘konga qaytish</button></div>`}
/* ---- Buyurtmalarim ---- */
const MN=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const dl1=ts=>{const d=new Date(ts);return d.getDate()+'-'+MN[d.getMonth()]};
const dl2=ts=>{const d=new Date(ts),z=n=>String(n).padStart(2,'0');return dl1(ts)+' '+d.getFullYear()+', '+z(d.getHours())+':'+z(d.getMinutes())};
const SB={'Yangi':'KUTILMOQDA','Tasdiqlandi':'TASDIQLANDI','Yo‘lda':'YO‘LDA','Yetkazildi':'OLINDI','Bekor':'BEKOR QILINDI'};
function stline(o){
 if(o.status=='Bekor')return (o.cancelAt?dl1(o.cancelAt)+' ':'')+'bekor qilindi';
 if(o.status=='Yetkazildi')return (o.doneAt?dl1(o.doneAt)+' ':'')+'yetkazildi';
 if(o.status=='Yo‘lda')return 'Buyurtma yo‘lda';
 if(o.status=='Tasdiqlandi')return 'To‘lov tasdiqlandi, tayyorlanmoqda';
 return o.pay=='ok'?'Buyurtma qabul qilindi':'To‘lov kutilmoqda'}
const ithumb=i=>{const p=P(i.pid),d=p&&p.des.find(z=>z.n==i.des);return d?dsty(d):p?psty(p):'background:var(--line)'};
function oc(o){
 const n=o.items.reduce((s,i)=>s+i.q,0),ex=o.items.length-4,x1=OX['d'+o.id],x2=OX['t'+o.id],cx=o.status=='Bekor';
 const ok2=['Tasdiqlandi','Yo‘lda','Yetkazildi'].includes(o.status),stp=cx?[['Buyurtma bekor qilindi',1]]:[['Buyurtma qabul qilindi',1],['To‘lov tasdiqlandi',o.pay=='ok'||ok2],['Buyurtma yo‘lda',['Yo‘lda','Yetkazildi'].includes(o.status)],['Yetkazildi',o.status=='Yetkazildi']];
 return `<div class="oc"><span class="ob ${cx?'bad':''}">${SB[o.status]||esc(o.status)}</span>
 <div class="ot"><b>Buyurtma №${esc(o.id)}</b><button class="cpi" aria-label="Nusxalash" onclick="cpt('${o.id}');this.textContent='✓'">⧉</button></div>
 <div class="od">${dl2(o.ts)}</div><div class="os">${esc(stline(o))}</div>
 <div class="oth">${o.items.slice(0,4).map(i=>`<i style="${ithumb(i)}"></i>`).join('')}${ex>0?`<i>+${ex}</i>`:''}</div>
 <div class="ol">${n} ta tovar · ${so(o.total)}</div>
 <div class="ol"><b style="color:var(--ink)">Yetkazish manzili</b><br>${esc(o.addr)}</div>
 <div class="ol"><b style="color:var(--ink)">Buyurtmani qabul qiluvchi</b><br>${esc(o.name)}<br>${esc(o.phone)}</div>
 <div class="row" style="border:0;margin-top:8px"><b style="font-size:18px">Jami</b><b style="font-size:18px">${so(o.total)}</b></div>
 ${o.pay!='ok'&&!cx&&o.status!='Yetkazildi'?`<div class="wrapc"><button class="btn" onclick="last='${o.id}';go('done')">💳 To‘lov va chek yuborish</button>${chBtn(o,'o')}</div>`:''}
 <button class="lk" onclick="OX['d${o.id}']=!OX['d${o.id}'];myV()">Batafsil ${x1?'⌃':'⌄'}</button>
 ${x1?`<ul class="stp">${stp.map(s=>`<li class="${s[1]?'on':''}">${s[0]}</li>`).join('')}</ul><div class="ol">To‘lov: <b style="color:var(--ink)">${o.pay=='ok'?'tasdiqlangan ✓':'kutilmoqda'}</b>${o.disc?`<br>Chegirma: −${so(o.disc)}`:''}<br>Yuborilgan: ${CHN[o.ch]||''}</div>`:''}
 <div style="border-top:1px solid var(--line);margin-top:10px;text-align:right"><button class="lk" onclick="OX['t${o.id}']=!OX['t${o.id}'];myV()">Tovarlarni ko‘rsatish ${x2?'⌃':'⌄'}</button></div>
 ${x2?o.items.map(i=>`<div class="row"><span style="display:flex;gap:10px;align-items:center"><i class="thumb" style="${ithumb(i)}"></i><span>${esc(i.n)}<br><small style="color:var(--mut)">${[i.des&&i.des!='Standart'?esc(i.des):'',i.model?esc((TY[i.t]||{}).ol||'')+' '+esc(i.model):''].filter(Boolean).join(' · ')}</small></span></span><span style="text-align:right">${i.q} × ${so(i.p)}<br><b>${so(i.p*i.q)}</b></span></div>`).join(''):''}</div>`}
async function findO(){
 const id=$('#fid').value.trim().toUpperCase(),ph=$('#fph').value.trim();$('#fe').textContent='';
 if(!id||ph.length<9)return $('#fe').textContent='Buyurtma raqami va telefonni kiriting';
 try{const r=await API.find(id,ph);myAdd(r.order.id,r.token);MY=[r.order,...MY.filter(x=>x.id!=r.order.id)];MT='all';myV()}catch(e){$('#fe').textContent=e.message}}
function myV(){
 const L=MT=='act'?MY.filter(o=>o.status!='Yetkazildi'&&o.status!='Bekor'):MY;
 $('#v').innerHTML=`<h2 class="ph">Buyurtmalarim</h2><details class="box"><summary style="cursor:pointer">🔎 Buyurtmani raqam va telefon bilan topish</summary><input id="fid" placeholder="Buyurtma raqami (AL-1001)" autocapitalize="characters" style="margin-top:10px"><input id="fph" type="tel" inputmode="tel" placeholder="Buyurtmada yozgan telefoningiz"><button class="btn" onclick="findO()">Topish</button><div id="fe" class="bad" style="margin-top:6px"></div></details><div class="otabs"><button class="${MT=='act'?'on':''}" onclick="MT='act';myV()">Faollar</button><button class="${MT=='all'?'on':''}" onclick="MT='all';myV()">Hammasi</button></div>`+(L.map(oc).join('')||`<div class="box" style="text-align:center;color:var(--mut)">Buyurtmalar yo‘q.<br><br><button class="btn" onclick="go('shop')">Xarid qilish</button></div>`)}
try{history.replaceState({v:'shop'},'')}catch(e){}
setInterval(()=>{if(document.hidden||MO)return;if(view=='orders')loadMy().then(()=>{if(view=='orders'&&!MO)myV()});else if(view=='shop'&&Date.now()-LT>120000)loadShop(true)},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cfgOk()&&Date.now()-LT>60000)loadShop(true)});
render();if(cfgOk())loadShop(true);
