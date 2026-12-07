const CFG=window.CFG||{};
const cfgOk=()=>!!(CFG.url&&CFG.key);
const AUK='alimaxs_auth';
let AU=null,RP=null;try{AU=JSON.parse(localStorage.getItem(AUK)||'null')}catch(e){}
const setAU=j=>{AU={access_token:j.access_token,refresh_token:j.refresh_token,exp:Date.now()+Math.max(30,(j.expires_in||3600)-60)*1000,email:(j.user&&j.user.email)||(AU&&AU.email)||''};try{localStorage.setItem(AUK,JSON.stringify(AU))}catch(e){}};
async function rq(path,o,auth){
 o=o||{};
 if(auth){if(!AU)throw new Error('Kirish kerak');if(Date.now()>=AU.exp){RP=RP||rq('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:AU.refresh_token})}).then(setAU).finally(()=>{RP=null});await RP}}
 const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),20000);
 try{
  const r=await fetch(CFG.url+path,{...o,signal:ctl.signal,headers:{apikey:CFG.key,Authorization:'Bearer '+(auth&&AU?AU.access_token:CFG.key),'Content-Type':'application/json',...(o.headers||{})}});
  const tx=await r.text();let j=null;try{j=tx?JSON.parse(tx):null}catch(e){}
  if(!r.ok)throw new Error((j&&(j.message||j.msg||j.error_description||j.error))||('Xato '+r.status));
  return j}
 catch(e){const m=String(e.message||'');if(e.name=='AbortError')throw new Error('Internet sekin yoki yo‘q. Qayta urinib ko‘ring.');if(/failed to fetch|load failed|networkerror/i.test(m))throw new Error('Internet bilan aloqa yo‘q. Qayta urinib ko‘ring.');throw e}
 finally{clearTimeout(t)}}
const J=b=>JSON.stringify(b);
const API={
 shopLoad:async()=>{const [pr,st]=await Promise.all([rq('/rest/v1/products?select=data&order=created_at.desc'),rq('/rest/v1/settings?select=key,value')]);return{products:(pr||[]).map(r=>r.data),set:Object.fromEntries((st||[]).map(r=>[r.key,r.value]))}},
 place:b=>rq('/rest/v1/rpc/place_order',{method:'POST',body:J({p:b})}),
 mine:l=>rq('/rest/v1/rpc/my_orders',{method:'POST',body:J({p:l})}),
 promo:c=>rq('/rest/v1/rpc/check_promo',{method:'POST',body:J({c})}),
 login:async(email,password)=>{const j=await rq('/auth/v1/token?grant_type=password',{method:'POST',body:J({email,password})});setAU(j)},
 logout:()=>{AU=null;try{localStorage.removeItem(AUK)}catch(e){}},
 me:()=>AU&&AU.email,
 has:()=>!!AU,
 isAdmin:()=>rq('/rest/v1/rpc/is_admin',{method:'POST',body:'{}'},1),
 aLoad:async()=>{const [pr,or,pm,st,ad]=await Promise.all([rq('/rest/v1/products?select=data&order=created_at.desc',{},1),rq('/rest/v1/orders?select=data&order=created_at.desc&limit=1000',{},1),rq('/rest/v1/promos?select=*&order=code',{},1),rq('/rest/v1/settings?select=key,value',{},1),rq('/rest/v1/admins?select=*&order=email',{},1)]);
  return{products:(pr||[]).map(r=>r.data),orders:(or||[]).map(r=>r.data),promos:(pm||[]).map(r=>({code:r.code,type:r.kind,val:+r.val})),set:Object.fromEntries((st||[]).map(r=>[r.key,r.value])),admins:ad||[]}},
 up:(table,rows)=>rq('/rest/v1/'+table,{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:J(rows)},1),
 del:(table,col,val)=>rq('/rest/v1/'+table+'?'+col+'=eq.'+encodeURIComponent(val),{method:'DELETE',headers:{Prefer:'return=minimal'}},1),
 patch:(table,col,val,body)=>rq('/rest/v1/'+table+'?'+col+'=eq.'+encodeURIComponent(val),{method:'PATCH',headers:{Prefer:'return=minimal'},body:J(body)},1),
 adj:(pid,opt,delta)=>rq('/rest/v1/rpc/adjust_stock',{method:'POST',body:J({pid:String(pid),opt:opt||'',delta})},1),
 pwd:password=>rq('/auth/v1/user',{method:'PUT',body:J({password})},1),
 upload:async blob=>{if(!AU)throw new Error('Kirish kerak');if(Date.now()>=AU.exp)await rq('/rest/v1/rpc/is_admin',{method:'POST',body:'{}'},1);const name=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.jpg';const r=await fetch(CFG.url+'/storage/v1/object/products/'+name,{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+AU.access_token,'Content-Type':'image/jpeg','x-upsert':'true'},body:blob});if(!r.ok)throw new Error('Rasm yuklanmadi ('+r.status+')');return CFG.url+'/storage/v1/object/public/products/'+name}
};
