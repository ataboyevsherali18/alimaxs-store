const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const so=n=>Math.round(n).toLocaleString('en').replace(/,/g,' ')+" so‘m";
const nick=s=>String(s||'').replace(/^.*(instagram\.com|t\.me)\//i,'').replace(/^@/,'').split(/[/?]/)[0];
const MODELS=["17 Pro Max","17 Pro","17","16 Pro Max","16 Pro","16","15 Pro Max","15 Pro","15","14 Pro Max","14 Pro","14","13 Pro Max","13 Pro","13","12 Pro Max","12 Pro","12","11 Pro Max","11 Pro","11"];
const rg=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(a+i));
const TY={kiyim:{n:'Kiyim',ol:'O‘lcham',all:['XS','S','M','L','XL','XXL','3XL']},poyabzal:{n:'Oyoq kiyim',ol:'O‘lcham',all:rg(35,46)},uzuk:{n:'Uzuk',ol:'Uzuk o‘lchami',all:rg(15,21)},gilof:{n:'Telefon gilofi',ol:'iPhone modeli',all:MODELS},soat:{n:'Soat',ol:'',all:[]},taqinchoq:{n:'Bijuteriya',ol:'',all:[]},aksessuar:{n:'Aksessuar',ol:'',all:[]},boshqa:{n:'Boshqa',ol:'',all:[]}};
const mkd=(n,c)=>({id:Math.random().toString(36).slice(2,8),n,c,img:''});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
let D={products:[],orders:[],promos:[],admins:[],set:{phone:'',wa:'',tg:'',ig:'',card:'',cardn:''}},cart=[],promo=null,view='shop',F={q:'',cat:'Hammasi',sort:''},PM={},last='',ok=0,MO=0,SK=0;
const wad=()=>String(D.set.wa||'').replace(/\D/g,'');
const P=id=>D.products.find(x=>x.id==id);
const hv=p=>!!(p.vals&&p.vals.length),opts=p=>hv(p)?p.vals.filter(v=>v in p.vs):[],olb=p=>(TY[p.type]||{}).ol||'',pcat=p=>p.cat||(TY[p.type]||{n:'Boshqa'}).n;
const fix=p=>{if(hv(p))p.st=Object.values(p.vs).reduce((a,b)=>a+(+b||0),0)};
const sk=(p,o)=>hv(p)?(p.vs[o]||0):p.st,out=p=>hv(p)?opts(p).filter(v=>!p.vs[v]):[];
const fp=p=>p.dOn&&p.disc>0?Math.round(p.p*(1-p.disc/100)):p.p;
const dsty=d=>d.img?`background-image:url(${d.img})`:`background:${d.c||'#d9c7a3'}`;
const psty=p=>p.img?`background-image:url(${p.img})`:(p.des&&p.des[0]?dsty(p.des[0]):'background:#d9c7a3');
function rzb(f,max,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);c.toBlob(b=>cb(b),'image/jpeg',.8)};im.onerror=()=>cb(null);im.src=r.result};r.onerror=()=>cb(null);r.readAsDataURL(f)}
const mo=h=>{$('#mb').innerHTML=h;if(!MO){MO=1;try{history.pushState({m:1},'')}catch(e){}}$('#m').classList.add('on');document.body.style.overflow='hidden'};
const mc=()=>{if(!MO)return;MO=0;$('#m').classList.remove('on');document.body.style.overflow='';try{if(history.state&&history.state.m){SK=1;history.back()}}catch(e){SK=0}};
addEventListener('popstate',()=>{if(SK){SK=0;return}if(MO){MO=0;$('#m').classList.remove('on');document.body.style.overflow='';return}if(typeof onPop=='function')onPop()});
const cnt=()=>{const n=cart.reduce((a,x)=>a+x.q,0),e=$('#cc');if(!e)return;e.textContent=n;e.style.display=n?'grid':'none'};
function fb(t){try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(a);a.select();a.setSelectionRange(0,99999);document.execCommand('copy');a.remove()}catch(e){}}
function cpt(t){try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(()=>fb(t));else fb(t)}catch(e){fb(t)}}
