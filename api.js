// ALIMAXS — /api (Netlify Functions) bilan aloqa
const cfgOk=()=>true;
const TK='alimaxs_tok';let TOK=null;try{TOK=localStorage.getItem(TK)}catch(e){}
async function rq(path,o,auth){
 o=o||{};const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),25000);
 try{
  const h={'Content-Type':'application/json'};if(auth&&TOK)h.Authorization='Bearer '+TOK;
  const r=await fetch('/api/'+path,{cache:'no-store',...o,signal:ctl.signal,headers:h});
  const tx=await r.text();let j=null;try{j=tx?JSON.parse(tx):null}catch(e){}
  if(!r.ok){if(r.status==401&&auth){TOK=null;try{localStorage.removeItem(TK)}catch(e){}}throw new Error((j&&j.error)||('Xato '+r.status))}
  return j}
 catch(e){const m=String(e.message||'');if(e.name=='AbortError')throw new Error('Internet sekin yoki yo‘q. Qayta urinib ko‘ring.');if(/failed to fetch|load failed|networkerror/i.test(m))throw new Error('Internet bilan aloqa yo‘q. Qayta urinib ko‘ring.');throw e}
 finally{clearTimeout(t)}}
const J=b=>JSON.stringify(b);
const b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=()=>rej(new Error('Rasm o‘qilmadi'));r.readAsDataURL(blob)});
const API={
 shopLoad:()=>rq('store',{cache:'default'}),
 place:b=>rq('orders',{method:'POST',body:J(b)}),
 mine:async l=>(await rq('my',{method:'POST',body:J({list:l})}))||[],
 find:(id,phone)=>rq('find',{method:'POST',body:J({id,phone})}),
 promo:c=>rq('promo',{method:'POST',body:J({code:c})}),
 login:async(user,password)=>{const j=await rq('login',{method:'POST',body:J({user,password})});TOK=j.token;try{localStorage.setItem(TK,TOK)}catch(e){}},
 logout:()=>{TOK=null;try{localStorage.removeItem(TK)}catch(e){}},
 has:()=>!!TOK,
 isAdmin:async()=>{try{return !!(await rq('check',{},1))}catch(e){if(/Kirish/.test(e.message))return false;throw e}},
 aLoad:()=>rq('admin',{},1),
 ping:()=>rq('ping',{},1),
 saveProduct:(product,snap)=>rq('product',{method:'PUT',body:J({product,snap})},1),
 delProduct:id=>rq('product?id='+encodeURIComponent(id),{method:'DELETE'},1),
 stock:(pid,opt,delta)=>rq('stock',{method:'POST',body:J({pid:String(pid),opt:opt||'',delta})},1),
 setOrder:(id,patch)=>rq('orders',{method:'PATCH',body:J({id,patch})},1),
 delOrder:id=>rq('orders?id='+encodeURIComponent(id),{method:'DELETE'},1),
 saveSet:set=>rq('set',{method:'PUT',body:J({set})},1),
 savePromos:promos=>rq('promos',{method:'PUT',body:J({promos})},1),
 upload:async blob=>(await rq('upload',{method:'POST',body:J({data:await b64(blob),type:'image/jpeg'})},1)).url
};
