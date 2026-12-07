let tab='st',OF={s:'Hammasi',q:'',lim:60},EP=null,AERR='',BOOT=1;
const T=[['st','Statistika','📊'],['or','Buyurtmalar','🧾'],['pr','Mahsulotlar','📦'],['ch','Chegirma','🏷️'],['se','Sozlamalar','⚙️']];
const ST=["Yangi","Tasdiqlandi","Yo‘lda","Yetkazildi","Bekor"],SC={"Yangi":"#b08d57","Tasdiqlandi":"#3b82c4","Yo‘lda":"#8a5cc4","Yetkazildi":"#2e9d5f","Bekor":"#d4533a"},CH={wa:['💬','WhatsApp','#25d366'],tg:['✈️','Telegram','#229ed9'],ig:['📸','Instagram','#e1306c']};
const WP='💳 To‘lov kutilmoqda',ALLF=['Hammasi',...ST,WP];
const pill=s=>`<span class="pill" style="background:${SC[s]}26;color:${SC[s]}">${s}</span>`;
const dt=ts=>{const d=new Date(ts),z=n=>String(n).padStart(2,'0');return `${z(d.getDate())}.${z(d.getMonth()+1)} ${z(d.getHours())}:${z(d.getMinutes())}`};
const itl=o=>esc(o.items[0].n)+(o.items.length>1?' +'+(o.items.length-1):'');
const iso=()=>new Date().toISOString(),sig=()=>JSON.stringify([D.orders,D.products]).length;
async function run(f){try{await f()}catch(e){alert(e.message||'Xatolik');await aload()}}
async function aload(sil){
 try{const r=await API.aLoad();D.products=r.products;D.orders=r.orders;D.promos=r.promos;D.admins=r.admins;D.set={...D.set,...r.set};AERR=''}
 catch(e){AERR=e.message;if(/jwt|expired|Kirish|401|permission|not authorized/i.test(e.message)){API.logout();ok=0}}
 BOOT=0;if(!sil)admin()}
async function dologin(){
 const e=$('#lg').value.trim(),p=$('#pw').value;$('#le').textContent='';
 try{await API.login(e,p);if(!(await API.isAdmin())){API.logout();throw new Error('Bu hisobga admin ruxsati berilmagan')}ok=1;BOOT=1;admin();await aload()}
 catch(er){$('#le').textContent=er.message||'Kirib bo‘lmadi'}}
function logout(){API.logout();ok=0;admin()}
function admin(){
 if(!cfgOk()){$('#v').innerHTML='<div class="box" style="margin-top:12vh"><h3>Sayt sozlanmagan</h3><p>assets/config.js ichiga Supabase manzili va kalitini kiriting (README.md).</p></div>';return}
 if(BOOT){$('#v').innerHTML='<div class="box" style="margin-top:12vh;text-align:center"><div class="spn"></div></div>';return}
 if(!ok){$('#v').innerHTML=`<div class="box" style="max-width:380px;margin:12vh auto 0"><div class="logo" style="font-size:24px">Alimaxs</div><h3 style="margin-top:14px">Admin kirish</h3><label>Email</label><input id="lg" type="email" autocomplete="username" autocapitalize="off"><label>Parol</label><input id="pw" type="password" autocomplete="current-password" onkeydown="if(event.key=='Enter')dologin()"><div id="le" class="bad" style="margin-bottom:8px"></div><button class="btn" style="width:100%" onclick="dologin()">Kirish</button><br><br><a href="../index.html" style="color:var(--mut);font-size:13px">← Do‘konga qaytish</a></div>`;return}
 const nw=D.orders.filter(o=>o.status=='Yangi').length;document.title=(nw?'('+nw+') ':'')+'Alimaxs — Admin';
 $('#v').innerHTML=`<div class="adm"><div class="side"><div class="sb"><b>ALIMAXS</b><small>Boshqaruv paneli</small></div>${T.map(t=>`<button class="nb ${tab==t[0]?'on':''}" onclick="tab='${t[0]}';admin()"><i>${t[2]}</i><span>${t[1]}</span>${t[0]=='or'&&nw?`<em class="bd">${nw}</em>`:''}</button>`).join('')}</div><div class="main"><div style="display:flex;justify-content:space-between;align-items:center"><h2 class="ph">${T.find(t=>t[0]==tab)[1]}</h2><button class="btn o s" onclick="aload()">↻ Yangilash</button></div>${AERR?`<div class="box bad">${esc(AERR)}</div>`:''}<div id="ac"></div></div></div>`;
 ({st:stV,or:orV,pr:prV,ch:chV,se:seV})[tab]()}
/* ---- Statistika ---- */
function stV(){
 const now=Date.now(),W=7*864e5,live=D.orders.filter(o=>o.status!='Bekor'),sm=a=>a.reduce((s,o)=>s+o.total,0),cst=o=>o.items.reduce((s,i)=>s+i.cost*i.q,0);
 const cur=live.filter(o=>o.ts>now-W),prv=live.filter(o=>o.ts<=now-W&&o.ts>now-2*W),rev=sm(cur),pr=sm(prv),prof=rev-cur.reduce((s,o)=>s+cst(o),0);
 const paid=live.filter(o=>o.pay=='ok'),unp=live.filter(o=>o.pay!='ok'),nw=D.orders.filter(o=>o.status=='Yangi').length,avg=live.length?sm(live)/live.length:0,act=D.products.filter(p=>p.dOn&&p.disc>0).length,low=D.products.filter(p=>p.st<=3||out(p).length);
 const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-6+i);return{d,s:0}});
 live.forEach(o=>days.forEach(x=>{if(o.ts>=x.d.getTime()&&o.ts<x.d.getTime()+864e5)x.s+=o.total}));const mx=Math.max(1,...days.map(x=>x.s));
 const cc={wa:0,tg:0,ig:0};D.orders.forEach(o=>{if(cc[o.ch]!=null)cc[o.ch]++});const cm=Math.max(1,...Object.values(cc)),top=Object.entries(cc).sort((a,b)=>b[1]-a[1])[0];
 const m={};live.forEach(o=>{const k=m[o.phone]??={n:o.name,c:0,s:0};k.c++;k.s+=o.total});const cu=Object.entries(m).sort((a,b)=>b[1].s-a[1].s).slice(0,5);
 $('#ac').innerHTML=`<div class="kpi"><div>Haftalik daromad<b>${so(rev)}</b><small>${pr?(rev>=pr?'+':'')+Math.round((rev-pr)/pr*100)+'% oldingi haftaga nisbatan':'oldingi hafta ma’lumoti yo‘q'} · foyda ${so(prof)}</small></div><div>Yangi buyurtmalar<b>${nw}</b><small>javob kutmoqda</small></div><div>O‘rtacha chek<b>${so(avg)}</b><small>${live.length} ta buyurtma</small></div><div>Faol chegirmalar<b>${act}</b><small class="${low.length?'bad':''}">${low.length?low.length+' mahsulot tugab qolmoqda':'ombor yetarli'}</small></div></div>
 <div class="box"><b>💳 To‘lovlar</b><div class="row"><span>Pul tushgan (tasdiqlangan) · ${paid.length} ta</span><b class="ok">${so(sm(paid))}</b></div><div class="row"><span>Kutilmoqda · ${unp.length} ta</span><b>${so(sm(unp))}</b></div>${unp.slice(0,5).map(o=>`<div class="row"><span>${esc(o.id)} · ${esc(o.name)}<br><small style="color:var(--mut)">${so(o.total)}</small></span><button class="btn s" onclick="payOk('${o.id}')">Pul tushdi ✓</button></div>`).join('')}</div>
 ${low.length?`<div class="box"><b>⚠️ Ombor ogohlantirishi</b>${low.map(p=>`<div class="row"><span style="display:flex;gap:10px;align-items:center"><span class="thumb" style="${psty(p)}"></span><b>${esc(p.n)}</b></span><span class="pill" style="background:${p.st?'#d9a40026':'#d4533a26'};color:${p.st?'#b88700':'#d4533a'}">${p.st?(out(p).length?esc(out(p).join(', '))+' tugadi':'Qoldi '+p.st):'Tugadi'}</span><button class="btn o s" onclick="rs('${p.id}')">Keldi ✓</button></div>`).join('')}</div>`:''}
 <div class="box"><b>Oxirgi 7 kun savdosi</b><div class="chart" style="margin-top:12px">${days.map(x=>`<div style="height:${Math.max(3,x.s/mx*100)}%" title="${so(x.s)}"></div>`).join('')}</div><div class="chart">${days.map(x=>`<small style="flex:1;text-align:center;color:var(--mut)">${['Yak','Du','Se','Chor','Pay','Ju','Sha'][x.d.getDay()]}</small>`).join('')}</div></div>
 <div class="box"><b>Buyurtma kanallari</b>${Object.entries(CH).map(([k,v])=>`<div class="chr"><span>${v[0]} ${v[1]}</span><i><u style="width:${cc[k]/cm*100}%;background:${v[2]}"></u></i><b>${cc[k]} ta</b></div>`).join('')}${top&&top[1]?`<small style="color:var(--mut)">Eng ko‘p buyurtma: ${CH[top[0]][1]}</small>`:''}</div>
 <h3 style="margin:18px 0 10px">Oxirgi buyurtmalar</h3>${D.orders.slice(0,5).map(o=>`<div class="box" style="cursor:pointer" onclick="OF.q='${o.id}';OF.s='Hammasi';tab='or';admin()"><div class="row" style="border:0;padding:0"><span><b>${esc(o.id)} · ${itl(o)}</b><br><small style="color:var(--mut)">${dt(o.ts)} · ${(CH[o.ch]||['',''])[0]} ${esc(o.name)}</small></span><span style="text-align:right"><b>${so(o.total)}</b><br>${pill(o.status)}</span></div></div>`).join('')||'<div class="box">Buyurtmalar hali yo‘q.</div>'}
 ${cu.length?`<h3 style="margin:18px 0 10px">Eng yaxshi mijozlar</h3><div class="box">${cu.map(([k,v])=>`<div class="row"><span>${esc(v.n)}<br><small style="color:var(--mut)">${esc(k)} · ${v.c} ta</small></span><b>${so(v.s)}</b></div>`).join('')}</div>`:''}`}
function rs(id){const p=P(id),o=opts(p);mo(`<h3>${esc(p.n)}: ombor</h3>${o.length?o.map((v,i)=>`<div class="row"><span>${esc(olb(p))} <b>${esc(v)}</b> <small style="color:var(--mut)">(hozir ${p.vs[v]})</small></span><input type="number" inputmode="numeric" id="rv${i}" value="${p.vs[v]<1?10:0}" style="width:80px;margin:0"></div>`).join(''):`<label>Nechta keldi?</label><input id="rq" type="number" inputmode="numeric" value="20">`}<button class="btn" style="width:100%;margin-top:12px" onclick="rsv('${id}')">Qo‘shish</button>`)}
function rsv(id){run(async()=>{const p=P(id),o=opts(p);if(o.length){for(let i=0;i<o.length;i++){const d=+$('#rv'+i).value||0;if(d)await API.adj(id,o[i],d)}}else{const d=+$('#rq').value||0;if(d)await API.adj(id,'',d)}mc();await aload()})}
/* ---- Buyurtmalar ---- */
function setSt(id,s){run(async()=>{const o=D.orders.find(x=>x.id==id);if(!o||o.status==s)return;const was=o.status=='Bekor',now=s=='Bekor',n={...o,status:s};if(s=='Yetkazildi')n.doneAt=Date.now();if(s=='Bekor')n.cancelAt=Date.now();await API.patch('orders','id',id,{data:n});if(!was&&now)for(const i of o.items)await API.adj(i.pid,i.model,i.q);if(was&&!now)for(const i of o.items)await API.adj(i.pid,i.model,-i.q);await aload()})}
function payOk(id){run(async()=>{const o=D.orders.find(x=>x.id==id);if(!o)return;const n={...o,pay:'ok',payAt:Date.now()};if(o.status=='Yangi')n.status='Tasdiqlandi';await API.patch('orders','id',id,{data:n});await aload()})}
function payNo(id){run(async()=>{const o=D.orders.find(x=>x.id==id);if(!o)return;await API.patch('orders','id',id,{data:{...o,pay:''}});await aload()})}
function delO(id){if(confirm('Buyurtma o‘chirilsinmi? Ombor qoldig‘i qaytarilmaydi (avval "Bekor" qiling).'))run(async()=>{await API.del('orders','id',id);await aload()})}
function orV(){
 const L=D.orders.filter(o=>(OF.s=='Hammasi'||(OF.s==WP?(o.pay!='ok'&&o.status!='Bekor'):o.status==OF.s))&&(o.id+o.name+o.phone).toLowerCase().includes(OF.q.toLowerCase()));
 $('#ac').innerHTML=`<input placeholder="Raqam, ism yoki telefon" value="${esc(OF.q)}" onchange="OF.q=this.value;orV()"><div class="chips">${ALLF.map((s,i)=>`<button class="btn s ${OF.s==s?'':'o'}" onclick="OF.s=ALLF[${i}];orV()">${s}</button>`).join('')}</div>
 ${L.slice(0,OF.lim).map(o=>`<div class="box" style="border-left:4px solid ${SC[o.status]}"><div class="row" style="border:0;padding:0"><span><b>${esc(o.id)}</b> · ${dt(o.ts)} · ${(CH[o.ch]||['',''])[0]}<br>${esc(o.name)} · <a href="tel:${esc(o.phone)}">${esc(o.phone)}</a><br><small>${esc(o.addr)}</small></span><span style="text-align:right"><b>${so(o.total)}</b><br>${o.pay=='ok'?'<span class="pill" style="background:#2e9d5f26;color:#2e9d5f">To‘landi ✓</span>':'<span class="pill" style="background:#d9a40026;color:#b88700">To‘lov kutilmoqda</span>'}</span></div>
 <div style="margin:8px 0;color:var(--mut);font-size:13px">${o.items.map(i=>`${esc(i.n)}${i.des&&i.des!='Standart'?' · '+esc(i.des):''}${i.model?' · '+esc((TY[i.t]||{}).ol||'')+' '+esc(i.model):''} ×${i.q}`).join('<br>')}</div>
 <div style="margin:6px 0">${o.pay=='ok'?`<button class="btn o s" onclick="payNo('${o.id}')">To‘lovni bekor qilish</button>`:`<button class="btn" onclick="payOk('${o.id}')">💳 Pul tushdi — tasdiqlash</button>`}</div>
 <div class="row" style="border:0"><select style="width:auto;margin:0" onchange="setSt('${o.id}',this.value)">${ST.map(s=>`<option ${s==o.status?'selected':''}>${s}</option>`).join('')}</select><span><a class="btn o s" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${o.phone.replace(/\D/g,'')}?text=${encodeURIComponent('Buyurtma '+o.id+' holati: '+o.status)}">WhatsApp</a> <button class="btn o s r" onclick="delO('${o.id}')">🗑</button></span></div></div>`).join('')||'<div class="box">Buyurtmalar yo‘q.</div>'}
 ${L.length>OF.lim?`<button class="btn o" style="width:100%" onclick="OF.lim+=60;orV()">Yana ko‘rsatish (${L.length-OF.lim})</button>`:''}`}
/* ---- Mahsulotlar ---- */
const savP=ps=>API.up('products',ps.map(p=>({id:String(p.id),data:p,updated_at:iso()})));
function prV(){
 $('#ac').innerHTML=`<button class="btn" onclick="ed(0)">+ Yangi</button><div style="margin-top:12px">${D.products.map(p=>`<div class="box prow" onclick="ed('${p.id}')"><span style="display:flex;gap:12px;align-items:center;min-width:0"><span class="thumb" style="${psty(p)};width:58px;height:58px"></span><span><b>${esc(p.n)}</b><br><small style="color:var(--mut)">${so(fp(p))}${fp(p)<p.p?` <s>${so(p.p)}</s>`:''}</small><br><small class="${p.st<1?'bad':''}" style="${p.st<1?'':'color:var(--mut)'}">${p.st<1?'Tugadi':'Qoldiq: '+p.st} · ${esc(pcat(p))}</small></span></span><span class="tg ${p.on?'on':''}" onclick="event.stopPropagation();tglP('${p.id}')"></span></div>`).join('')||'<div class="box">Mahsulot yo‘q.</div>'}</div>`}
function tglP(id){run(async()=>{const p=P(id);await savP([{...p,on:p.on?0:1}]);await aload()})}
async function ed(id){
 if(id){await aload(true);if(!P(id))return prV()}
 EP=id?JSON.parse(JSON.stringify(P(id))):{id:'',n:'',type:'kiyim',cat:'',p:'',c:'',st:10,on:1,disc:0,dOn:0,img:'',d:'',vals:[...TY.kiyim.all],vs:Object.fromEntries(TY.kiyim.all.map(v=>[v,10])),des:[mkd('Standart','#111111')]};fm()}
function rd(){if(!$('#f1'))return;EP.n=$('#f1').value;EP.cat=$('#f2').value;EP.p=+$('#f3').value;EP.c=+$('#f5').value||0;if(!hv(EP))EP.st=+$('#f6').value||0;EP.d=$('#f8').value;EP.des.forEach((d,i)=>{d.n=$('#dn'+i).value;d.c=$('#dc'+i).value});EP.vals.forEach((v,i)=>{const e=$('#vs'+i);if(e&&v in EP.vs)EP.vs[v]=Math.max(0,+e.value||0)})}
function ty(t){rd();EP.type=t;EP.vals=[...TY[t].all];EP.vs=Object.fromEntries(EP.vals.map(v=>[v,10]));fm()}
function tv(i,on){rd();const v=EP.vals[i];if(on)EP.vs[v]=EP.vs[v]||10;else delete EP.vs[v];fm()}
function addv(){rd();const v=$('#nv').value.trim();if(v&&!EP.vals.includes(v)){EP.vals.push(v);EP.vs[v]=10}fm()}
function fm(){
 const e=EP,tot=Object.values(e.vs).reduce((a,b)=>a+(+b||0),0);
 mo(`<div class="shd"><b style="font-size:18px">${e.id?'Tahrirlash':'Yangi mahsulot'}</b><button class="btn o s" onclick="mc()">✕</button></div>
 <label>Asosiy rasm</label><div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><span class="thumb" style="${psty(e)};width:64px;height:64px"></span><input type="file" accept="image/*" style="margin:0" onchange="upm(this)"></div><small id="up" style="color:var(--mut)"></small>
 <label>Mahsulot turi</label><select id="ft" onchange="ty(this.value)">${Object.entries(TY).map(([k,t])=>`<option value="${k}" ${e.type==k?'selected':''}>${t.n}</option>`).join('')}</select>
 <label>Nomi</label><input id="f1" value="${esc(e.n)}"><label>Kategoriya (ixtiyoriy)</label><input id="f2" value="${esc(e.cat)}" placeholder="Bo‘sh qolsa: ${esc(TY[e.type].n)}">
 <div style="display:flex;gap:8px"><div><label>Narx (so‘m)</label><input id="f3" type="number" inputmode="numeric" value="${e.p}"></div><div><label>Tannarx</label><input id="f5" type="number" inputmode="numeric" value="${e.c}"></div><div><label>${hv(e)?'Jami qoldiq':'Qoldiq'}</label>${hv(e)?`<input value="${tot}" disabled>`:`<input id="f6" type="number" inputmode="numeric" value="${e.st}">`}</div></div>
 <label>Tavsif</label><textarea id="f8" rows="3">${esc(e.d)}</textarea>
 <div class="row"><span>Sotuvda</span><span class="tg ${e.on?'on':''}" onclick="rd();EP.on=EP.on?0:1;fm()"></span></div>
 ${hv(e)?`<label style="display:block;margin-top:12px">Mavjud variantlar (${esc(TY[e.type].ol)}) va qoldiq soni</label><div class="vg">${e.vals.map((v,i)=>{const on=v in e.vs;return `<div class="vr"><label class="mchip" style="${on?'':'opacity:.55'}"><input type="checkbox" ${on?'checked':''} onchange="tv(${i},this.checked)"> ${esc(v)}</label>${on?`<input id="vs${i}" type="number" inputmode="numeric" min="0" value="${e.vs[v]}">`:''}</div>`}).join('')}</div><div class="wrapc"><input id="nv" placeholder="Boshqa qiymat qo‘shish" style="flex:1;margin:0"><button class="btn o s" onclick="addv()">+</button></div>`:''}
 <label style="display:block;margin-top:14px">Rang / dizaynlar</label>${e.des.map((d,i)=>`<div class="box"><div style="display:flex;gap:10px;align-items:center"><span class="thumb" style="${dsty(d)};width:52px;height:52px"></span><input id="dn${i}" value="${esc(d.n)}" style="margin:0"><input id="dc${i}" type="color" value="${esc(/^#[0-9a-f]{6}$/i.test(d.c)?d.c:'#111111')}" style="width:56px;padding:3px;margin:0"></div><input type="file" accept="image/*" style="margin:10px 0" onchange="upd(this,${i})"><button class="btn o r s" onclick="dd(${i})">Dizaynni o‘chirish</button></div>`).join('')}
 <button class="btn o" onclick="rd();EP.des.push(mkd('Dizayn '+(EP.des.length+1),'#d9c7a3'));fm()">+ Rang / dizayn qo‘shish</button>
 <div class="shf">${e.id?'<button class="btn o r" onclick="dl()">O‘chirish</button>':''}<button class="btn" style="flex:1" onclick="sv()">Saqlash</button></div>`)}
function upl(el,set){const f=el.files[0];if(!f)return;rd();$('#up').textContent='Rasm yuklanmoqda…';rzb(f,640,async b=>{if(!b){$('#up').textContent='Rasm o‘qilmadi';return}try{set(await API.upload(b));fm()}catch(e){$('#up').textContent=e.message}})}
function upm(el){upl(el,u=>{EP.img=u})}
function upd(el,i){upl(el,u=>{EP.des[i].img=u})}
function dd(i){rd();EP.des.splice(i,1);fm()}
let SAV=0;
function sv(){
 if(SAV)return;rd();if(!EP.n.trim()||!(EP.p>0))return alert('Nom va narx kerak');
 if(hv(EP)&&!Object.keys(EP.vs).length)return alert('Kamida bitta variant tanlang ('+TY[EP.type].ol+')');
 if(!EP.des.length)EP.des=[mkd('Standart','#111111')];fix(EP);if(!EP.id)EP.id=String(Date.now());
 SAV=1;run(async()=>{try{await savP([EP]);mc();await aload()}finally{SAV=0}})}
function dl(){if(confirm('Mahsulot o‘chirilsinmi?'))run(async()=>{await API.del('products','id',String(EP.id));mc();await aload()})}
/* ---- Chegirma ---- */
function chV(){
 const cats=[...new Set(D.products.map(pcat))],act=D.products.filter(p=>p.dOn&&p.disc>0).length;
 $('#ac').innerHTML=`<div class="box"><b style="font-size:17px">Ommaviy chegirma</b><div style="display:flex;gap:8px;margin-top:10px"><select id="gs"><option value="">Barcha mahsulotlar</option>${cats.map((c,i)=>`<option value="${i}">${esc(c)}</option>`).join('')}</select><input id="gp" type="number" inputmode="numeric" placeholder="Foiz, masalan 10"></div><div class="wrapc"><button class="btn o" onclick="ga()">Qo‘llash va yoqish</button><button class="btn o" onclick="gx()">Chegirmalarni o‘chirish</button></div></div>
 <p style="color:var(--mut)">Har mahsulotga alohida foiz qo‘ying va tugma bilan yoqing yoki o‘chiring. Faol: <b>${act}</b> ta</p>
 ${D.products.map(p=>`<div class="box"><div style="display:flex;gap:12px;align-items:center"><span class="thumb" style="${psty(p)};width:56px;height:56px"></span><span style="flex:1;min-width:0"><b>${esc(p.n)}</b><br><small style="color:var(--mut)">${so(fp(p))}${fp(p)<p.p?` <s>${so(p.p)}</s>`:''}</small></span><input type="number" inputmode="numeric" value="${p.disc||''}" placeholder="%" style="width:78px;margin:0;text-align:center" onchange="pd('${p.id}',this.value)"><span class="tg ${p.dOn&&p.disc?'on':''}" onclick="tgd('${p.id}')"></span></div></div>`).join('')}
 <h3 style="margin:18px 0 10px">Promokodlar</h3><div class="box">${D.promos.map(p=>`<div class="row"><span><b>${esc(p.code)}</b> — ${p.type=='pct'?p.val+'%':so(p.val)}</span><button class="btn o s r" onclick="delPr('${esc(p.code)}')">🗑</button></div>`).join('')||'Promokod yo‘q.'}</div><div class="box"><input id="c1" placeholder="Kod" autocapitalize="characters"><select id="c2"><option value="pct">Foiz</option><option value="sum">Belgilangan summa</option></select><input id="c3" type="number" inputmode="numeric" placeholder="Qiymat"><button class="btn" onclick="addPr()">Qo‘shish</button></div>`}
const chg=(list)=>run(async()=>{if(list.length)await savP(list);await aload()});
function ga(){const v=Math.min(90,+$('#gp').value||0),i=$('#gs').value,cats=[...new Set(D.products.map(pcat))];if(v<1)return $('#gp').style.borderColor='#c1440e';chg(D.products.filter(p=>i===''||pcat(p)==cats[+i]).map(p=>({...p,disc:v,dOn:1})))}
function gx(){chg(D.products.filter(p=>p.dOn||p.disc).map(p=>({...p,dOn:0,disc:0})))}
function pd(id,v){const p=P(id),d=Math.min(90,Math.max(0,+v||0));chg([{...p,disc:d,dOn:d?p.dOn:0}])}
function tgd(id){const p=P(id);chg([p.dOn&&p.disc?{...p,dOn:0}:{...p,disc:p.disc||10,dOn:1}])}
function addPr(){const c=$('#c1').value.trim().toUpperCase(),v=+$('#c3').value;if(!c||!(v>0))return;run(async()=>{await API.up('promos',[{code:c,kind:$('#c2').value,val:v}]);await aload()})}
function delPr(c){run(async()=>{await API.del('promos','code',c);await aload()})}
/* ---- Sozlamalar ---- */
function seV(){
 const me=API.me();
 $('#ac').innerHTML=`<div class="box">${[['phone','Telefon'],['wa','WhatsApp (raqam, + siz)'],['tg','Telegram nik'],['ig','Instagram nik'],['card','Karta raqami (to‘lov uchun)'],['cardn','Karta egasi (ism familiya)']].map(([k,l])=>`<label>${l}</label><input value="${esc(D.set[k]||'')}" onchange="setK('${k}',this.value.trim())">`).join('')}</div>
 <h3 style="margin:18px 0 10px">Administratorlar</h3><div class="box">${D.admins.map(a=>`<div class="row"><span>${esc(a.name||a.email)}<br><small style="color:var(--mut)">${esc(a.email)}</small></span><span><span class="pill">${esc(a.role||'Admin')}</span> ${String(a.email).toLowerCase()!=String(me).toLowerCase()?`<button class="btn o s r" onclick="delAd('${esc(a.email)}')">🗑</button>`:''}</span></div>`).join('')}</div>
 <div class="box"><small style="color:var(--mut)">Avval Supabase → Authentication → Users da shu email bilan foydalanuvchi yarating, keyin bu yerga qo‘shing.</small><input id="a0" type="email" placeholder="Email" autocapitalize="off"><input id="a1" placeholder="Ism"><select id="a2"><option>Admin</option><option>Menejer</option><option>Kontent</option></select><button class="btn" onclick="addAd()">Qo‘shish</button></div>
 <div class="box"><b>Parolni o‘zgartirish</b><input id="np" type="password" placeholder="Yangi parol (kamida 8 belgi)" autocomplete="new-password"><button class="btn" onclick="chPw()">Saqlash</button></div>
 <div class="wrapc"><a class="btn o" style="text-decoration:none" href="../index.html">🏬 Do‘konni ochish</a><button class="btn o r" onclick="logout()">Chiqish</button></div>`}
function setK(k,v){D.set[k]=v;run(()=>API.up('settings',[{key:k,value:v}]))}
function addAd(){const e=$('#a0').value.trim().toLowerCase();if(!/.+@.+/.test(e))return;run(async()=>{await API.up('admins',[{email:e,name:$('#a1').value.trim(),role:$('#a2').value}]);await aload()})}
function delAd(e){if(confirm('Administrator o‘chirilsinmi?'))run(async()=>{await API.del('admins','email',e);await aload()})}
function chPw(){const p=$('#np').value;if(p.length<8)return alert('Parol kamida 8 belgi');run(async()=>{await API.pwd(p);$('#np').value='';alert('Parol o‘zgartirildi')})}
setInterval(async()=>{if(!ok||document.hidden||MO)return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;const b=sig();await aload(true);if(sig()!=b)admin()},25000);
(async()=>{if(cfgOk()&&API.has()){try{ok=(await API.isAdmin())?1:0}catch(e){ok=0}if(ok)await aload(true);else API.logout()}BOOT=0;admin()})();
admin();
