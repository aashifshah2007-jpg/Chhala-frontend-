/** Public approved reviews and pending submissions. */
const KEY='chhala.reviews.pending.v1';
export async function getApprovedReviews({supabaseUrl='',supabaseAnonKey='',fetchImpl=fetch}={}) {
 if(!supabaseUrl||!supabaseAnonKey)return [];
 try{const r=await fetchImpl(`${supabaseUrl.replace(/\/$/,'')}/rest/v1/reviews?select=id,display_name,rating,body,created_at&status=eq.approved&order=created_at.desc`,{headers:{apikey:supabaseAnonKey,Authorization:`Bearer ${supabaseAnonKey}`}});if(!r.ok)return [];const data=await r.json();return Array.isArray(data)?data:[];}catch{return [];}
}
export async function submitReview(review,{supabaseUrl='',supabaseAnonKey='',fetchImpl=fetch,storage=globalThis.localStorage}={}) {
 const item={display_name:String(review.display_name||'').trim().slice(0,80),rating:Number(review.rating),body:String(review.body||'').trim().slice(0,1200)};
 if(item.display_name.length<2||!Number.isInteger(item.rating)||item.rating<1||item.rating>5||item.body.length<8)throw new Error('Enter a name, a 1–5 rating and a review of at least 8 characters.');
 if(supabaseUrl&&supabaseAnonKey){try{const r=await fetchImpl(`${supabaseUrl.replace(/\/$/,'')}/rest/v1/reviews`,{method:'POST',headers:{apikey:supabaseAnonKey,Authorization:`Bearer ${supabaseAnonKey}`,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({...item,status:'pending'})});if(r.ok)return {ok:true,queued:false};}catch{}}
 try{const old=JSON.parse(storage?.getItem(KEY)||'[]');storage?.setItem(KEY,JSON.stringify([...old,item]));}catch{}
 return {ok:true,queued:true};
}
