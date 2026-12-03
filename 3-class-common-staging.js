var SB="https://aeygevgojndyxeurqlvj.supabase.co",KEY="sb_publishable_XLHToz1SfUIyLDMlQkXgJA_4YG9XajH",TOK=null;
function $(i){return document.getElementById(i)}
function say(m,bad){var s=$("status");s.textContent=m;s.className=bad?"err":"ok"}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
async function http(path,body,tok){var h={"apikey":KEY,"Content-Type":"application/json"};if(tok)h.Authorization="Bearer "+tok;var r=await fetch(SB+path,{method:"POST",headers:h,body:JSON.stringify(body||{})});var j=null;try{j=await r.json()}catch(e){}if(!r.ok){throw new Error((j&&(j.message||j.msg||j.error_description||j.error))||("Error "+r.status))}return j}
async function rpc(fn,args){return http("/rest/v1/rpc/"+fn,args||{},TOK)}
