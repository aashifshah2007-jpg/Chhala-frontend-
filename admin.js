import {config} from './js/config.js';import {esc} from './js/format.js';
const $=id=>document.getElementById(id),API=(config.orders?.endpoint||'').replace(/\/+$/,''),c=config.admin||{};
const createAdminClient=()=>c.supabaseUrl&&c.supabaseAnonKey?window.supabase.createClient(c.supabaseUrl,c.supabaseAnonKey):null;
let sb=createAdminClient(),isHandlingAuthError=false,authPromise=null,overviewPromise=null,overviewLoaded=false,dashboardCacheUserId=null;
const DASHBOARD_CACHE_KEY='chhala_dashboard_cache_v1';
const money=n=>'NPR '+Number(n||0).toLocaleString('en-NP'),statuses=['In process','Completed','Returned'],payments=['In process','Verified','Rejected'];let orders=[],filter='All',line=null,donut=null,tab='overview',productView='active';
function warmBackend(){if(!API)return;try{void fetch(API+'/api/health',{cache:'no-store',mode:'no-cors',credentials:'omit'}).catch(()=>{})}catch{}}
warmBackend();
function readDashboardCache(){
 try{
  const saved=JSON.parse(localStorage.getItem(DASHBOARD_CACHE_KEY)||'null');
  if(!dashboardCacheUserId||saved?.userId!==dashboardCacheUserId)return null;
  const payload=saved?.payload;
  return payload&&typeof payload==='object'&&('todayRevenue'in payload||'totalOrders'in payload)?payload:null;
 }catch{return null}
}
function writeDashboardCache(payload){
 try{
  if(!dashboardCacheUserId)return;
  // Do not persist customer names, phone numbers, addresses or order records in browser storage.
  const {orders:privateOrders,...safePayload}=payload||{};
  localStorage.setItem(DASHBOARD_CACHE_KEY,JSON.stringify({userId:dashboardCacheUserId,savedAt:Date.now(),payload:safePayload}));
 }catch(error){console.warn('CHHALA dashboard cache could not be saved:',error)}
}
function setKpiLoading(loading,failed=false){
 document.querySelectorAll('#v-overview .kpi-card').forEach(card=>{
  card.classList.toggle('is-loading',loading);
  card.classList.toggle('is-ready',!loading);
  card.setAttribute('aria-busy',String(loading));
 });
 if(failed){
  ['today','week','month','topitem','ordercount'].forEach(id=>{const node=$(id);if(node)node.textContent='Unavailable'});
 }
}
function paintDashboard(d){
 if(!d||typeof d!=='object')throw new Error('The dashboard response was empty or invalid.');
 $('today').textContent=money(d.todayRevenue);
 $('week').textContent=money(d.weeklyRevenue);
 $('month').textContent=money(d.monthlyRevenue);
 $('topitem').textContent=d.topItemsLabels?.[0]||'No sales yet';
 $('ordercount').textContent=Number(d.totalOrders??0).toLocaleString('en-NP');
 orders=Array.isArray(d.orders)?d.orders:[];
 drawCharts(d);drawOrders();setKpiLoading(false);
}
function note(t,bad=false){$('notice').textContent=t||'';$('notice').className='text-sm mb-4 '+(bad?'text-red-400':'text-emerald-300')}
function beginAdminLoading(sectionId){
 const overlay=$('admin-loading'),section=sectionId?$(sectionId):null;
 let visible=false;
 const timer=window.setTimeout(()=>{visible=true;overlay?.classList.add('is-visible');overlay?.setAttribute('aria-hidden','false');section?.setAttribute('aria-busy','true')},90);
 return ()=>{window.clearTimeout(timer);if(visible){overlay?.classList.remove('is-visible');overlay?.setAttribute('aria-hidden','true');section?.removeAttribute('aria-busy')}};
}
async function api(path,opt={}){
 if(isHandlingAuthError){const blocked=new Error('Admin authentication has been blocked. Sign in again.');blocked.authHandled=true;throw blocked}
 if(!sb)throw Error('Supabase admin client is not configured.');
 const {data,error:sessionError}=await sb.auth.getSession(),token=data?.session?.access_token;
 if(sessionError||!token){
  const error=new Error('Your admin session is missing or expired. Please sign in again.');
  error.status=401;error.authHandled=true;
  await handleAuthFailure(401,'SESSION_INVALID',error.message);
  throw error;
 }
 if(!API)throw Error('Backend URL is missing in js/config.js (orders.endpoint).');
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),90000);
 const headers=new Headers(opt.headers||{});
 headers.set('Accept','application/json');
 if(opt.body&&!headers.has('Content-Type'))headers.set('Content-Type','application/json');
 headers.set('Authorization','Bearer '+token);
 let r;
 try{
  r=await fetch(API+path,{...opt,signal:controller.signal,headers});
 }catch(error){
  console.error('CHHALA admin network request failed:',path,error);
  let health='unavailable';
  try{
   const check=await fetch(API+'/health',{method:'GET',cache:'no-store',signal:AbortSignal.timeout(15000)});
   health=check.ok?'reachable':'responding with HTTP '+check.status;
  }catch(healthError){
   health='unreachable ('+(healthError.name==='TimeoutError'?'health check timed out':'network/DNS/TLS failure')+')';
  }
  if(error.name==='AbortError')throw Error('The CHHALA backend did not answer within 90 seconds. Render may be starting or the latest deployment may have failed. Health check: '+health+'.');
  throw Error('Cannot connect to CHHALA backend. Health check: '+health+'. If it is reachable, check that Render CORS allows https://chhala-org.netlify.app (and the previous storefront domain). If unreachable, check the Render service status and latest deploy logs.');
 }finally{
  clearTimeout(timeout);
 }
 let d={};try{d=await r.json()}catch{}
 if(!r.ok){
  const requestError=new Error(d.message||'Request failed ('+r.status+')');
  requestError.status=r.status;requestError.code=d.code||null;
  if(r.status===401||r.status===403){
   requestError.authHandled=true;
   await handleAuthFailure(r.status,requestError.code,requestError.message);
  }
  throw requestError;
 }
 return d;
}
async function resetLocalSupabaseSession(){
 dashboardCacheUserId=null;
 try{localStorage.removeItem(DASHBOARD_CACHE_KEY)}catch(error){console.warn('CHHALA could not clear the dashboard cache:',error)}
 try{
  const projectRef=new URL(c.supabaseUrl).hostname.split('.')[0];
  localStorage.removeItem('sb-'+projectRef+'-auth-token');
 }catch(error){
  console.warn('CHHALA could not clear the local Supabase session storage:',error);
 }
 try{if(sb?.auth?.stopAutoRefresh)await sb.auth.stopAutoRefresh()}catch(error){
  console.warn('CHHALA could not stop the old auth refresh timer:',error);
 }
 sb=createAdminClient();
}
function showLoginMessage(message){
 $('dashboard-view').classList.add('hidden');
 $('login-view').classList.remove('hidden');
 $('login-error').textContent=message||'';
}
async function handleAuthFailure(status,code,message){
 if(isHandlingAuthError)return;
 isHandlingAuthError=true;
 overviewLoaded=false;
 if(status===401){
  await resetLocalSupabaseSession();
  showLoginMessage('Your admin session is no longer valid. Sign in again.');
  return;
 }
 dashboardCacheUserId=null;
 try{localStorage.removeItem(DASHBOARD_CACHE_KEY)}catch(error){console.warn('CHHALA could not clear the dashboard cache after access denial:',error)}
 const detail=code==='ADMIN_NOT_ALLOWED'
  ?'Access denied: this signed-in account is not listed in public.admins.'
  :'Access denied by the CHHALA backend. No automatic logout or retry was attempted.';
 showLoginMessage(detail);
}
async function auth(){
 if(!sb){showLoginMessage('Configure Supabase in js/config.js');return}
 if(isHandlingAuthError)return;
 if(authPromise)return authPromise;
 authPromise=(async()=>{
  try{
   const {data,error}=await sb.auth.getSession();
   if(error){
    await handleAuthFailure(401,'SESSION_INVALID',error.message);
    return;
   }
   const session=data?.session||null;
   dashboardCacheUserId=session?.user?.id||null;
   $('login-view').classList.toggle('hidden',!!session);
   $('dashboard-view').classList.toggle('hidden',!session);
   if(session)await overview();
  }catch(error){
   if(!error.authHandled)note(error.message||'Could not initialize admin authentication.',true);
  }
 })().finally(()=>{authPromise=null});
 return authPromise;
}
$('login-form').onsubmit=async e=>{
 e.preventDefault();
 if(!sb){$('login-error').textContent='Configure Supabase in js/config.js';return}
 try{
  const {error}=await sb.auth.signInWithPassword({email:$('email').value,password:$('password').value});
  if(error){$('login-error').textContent=error.message;return}
  isHandlingAuthError=false;overviewLoaded=false;overviewPromise=null;authPromise=null;dashboardCacheUserId=null;
  $('password').value='';$('login-error').textContent='';
  await auth();
 }catch(error){$('login-error').textContent=error.message||'Could not sign in.'}
};
$('logout').onclick=async()=>{
 const client=sb;
 try{
  const {error}=await client.auth.signOut({scope:'local'});
  if(error)console.warn('CHHALA local sign-out returned an error; clearing this browser session anyway:',error.message);
 }catch(error){
  console.warn('CHHALA local sign-out failed; clearing this browser session anyway:',error);
 }finally{
  try{localStorage.removeItem(DASHBOARD_CACHE_KEY)}catch(error){console.warn('CHHALA could not clear the dashboard cache on logout:',error)}
  await resetLocalSupabaseSession();
  isHandlingAuthError=false;overviewLoaded=false;overviewPromise=null;authPromise=null;
  setKpiLoading(true);
  showLoginMessage('Signed out.');
 }
};$('refresh').onclick=()=>refresh();
async function refresh(){
 if(isHandlingAuthError)return;
 try{
  const updated=await overview(true);
  if(!updated||isHandlingAuthError)return;
  if(tab!=='overview')await loadTab(tab);
  if(!isHandlingAuthError)note('Updated.');
 }catch(e){if(!e.authHandled)note(e.message,true)}
}
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));['overview','orders','sales','products','inventory','reviews'].forEach(x=>$('v-'+x).classList.toggle('hidden',x!==tab));loadTab(tab)};
async function loadTab(t){
 if(isHandlingAuthError)return;
 const stopLoading=beginAdminLoading('v-'+t);
 try{
  if(t==='overview'){await overview(true);return}
  if(t==='orders'){await overview(true);if(!isHandlingAuthError)drawOrders();return}
  if(t==='sales')await sales();
  if(t==='products')await products();
  if(t==='inventory')await inventory();
  if(t==='reviews')await reviews();
 }catch(e){if(!e.authHandled)note(e.message,true)}
 finally{stopLoading()}
}
async function overview(force=false){
 if(isHandlingAuthError)return false;
 if(overviewLoaded&&!force)return true;
 if(overviewPromise)return overviewPromise;
 const cachedPayload=readDashboardCache();
 if(cachedPayload&&!isHandlingAuthError)paintDashboard(cachedPayload);
 else setKpiLoading(true);
 const stopLoading=cachedPayload?()=>{}:beginAdminLoading('v-overview');
 overviewPromise=(async()=>{
  try{
   const d=await api('/api/admin/dashboard');
   if(isHandlingAuthError)return false;
   paintDashboard(d);
   writeDashboardCache(d);
   overviewLoaded=true;
   return true;
  }catch(e){
   if(!e.authHandled){
    if(cachedPayload)console.warn('CHHALA dashboard refresh failed; keeping the cached overview visible:',e.message);
    else note(e.message,true);
   }
   if(!cachedPayload&&!isHandlingAuthError)setKpiLoading(false,true);
   return false;
  }finally{stopLoading()}
 })().finally(()=>{overviewPromise=null});
 return overviewPromise;
}
function drawCharts(d){if(line)line.destroy();line=new Chart($('chart'),{type:'line',data:{labels:d.dates||[],datasets:[{data:d.dailyRevenue||[],borderColor:'#b69a72',backgroundColor:'rgba(182,154,114,.12)',fill:true,tension:.3}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:{color:'#a69b8c',maxTicksLimit:8}},y:{beginAtZero:true,ticks:{color:'#a69b8c'}}}}});if(donut)donut.destroy();donut=new Chart($('donut'),{type:'doughnut',data:{labels:d.topItemsLabels||[],datasets:[{data:d.topItemsData||[],backgroundColor:['#b69a72','#88745a','#d7c5a9','#655746','#a18c70']}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}}}});$('toplist').innerHTML=(d.topItemsLabels||[]).map((x,i)=>'<li class="flex justify-between"><span>'+esc(x)+'</span><b>'+esc(d.topItemsData[i])+'</b></li>').join('')||'<li class="muted">No sales yet.</li>'}
function drawFilters(){const n=Object.fromEntries(statuses.map(s=>[s,orders.filter(o=>o.order_status===s).length]));$('filters').innerHTML=[['All',orders.length],...statuses.map(s=>[s,n[s]])].map(x=>'<button class="btn '+(filter===x[0]?'active':'')+'" data-filter="'+esc(x[0])+'">'+esc(x[0])+' '+x[1]+'</button>').join('')}
$('filters').onclick=e=>{const b=e.target.closest('[data-filter]');if(b){filter=b.dataset.filter;drawFilters();drawOrders()}};$('search').oninput=drawOrders;
function orderItemsMarkup(items){return (items||[]).map(i=>'<a href="./?product='+encodeURIComponent(i.id||'')+'" target="_blank" rel="noopener noreferrer" class="order-item-link flex items-center gap-2 min-w-48 py-1">'+(i.image?'<img src="'+esc(i.image)+'" alt="'+esc(i.name)+'" loading="lazy" class="order-item-thumb" onerror="this.hidden=true">':'<span class="order-item-thumb order-item-placeholder" aria-hidden="true">CH</span>')+'<span><b class="font-medium">'+esc(i.qty)+' × '+esc(i.name)+'</b>'+(i.size?'<span class="block muted text-xs">Size: '+esc(i.size)+'</span>':'')+(i.color?'<span class="block muted text-xs">Colour: '+esc(i.color)+'</span>':'')+'</span></a>').join('')||'<span class="muted">No item details</span>'}
function drawOrders(){drawFilters();const q=$('search').value.toLowerCase(),list=orders.filter(o=>(filter==='All'||o.order_status===filter)&&(!q||[o.id,o.customer_name,o.phone_number,o.city].some(v=>String(v||'').toLowerCase().includes(q))));$('orders-count').textContent='('+list.length+')';$('orders').innerHTML=list.map(o=>'<tr class="border-t border-brand-line align-top"><td class="p-3 font-mono text-xs">'+esc(o.id)+'<div class="muted">'+esc(new Date(o.created_at).toLocaleString())+'</div></td><td class="p-3"><b>'+esc(o.customer_name)+'</b><div class="muted text-xs">'+esc(o.phone_number)+' · '+esc(o.city)+'</div><div class="muted text-xs">'+esc(o.address)+'</div></td><td class="p-3 text-xs">'+orderItemsMarkup(o.items)+'</td><td class="p-3">'+money(o.total_amount)+'</td><td class="p-3"><div class="muted">'+esc(o.payment_method)+'</div><select class="field mt-1" data-order="'+esc(o.id)+'" data-field="payment">'+payments.map(s=>'<option '+(s===o.payment_status?'selected':'')+'>'+s+'</option>').join('')+'</select></td><td class="p-3"><select class="field" data-order="'+esc(o.id)+'" data-field="status">'+statuses.map(s=>'<option '+(s===o.order_status?'selected':'')+'>'+s+'</option>').join('')+'</select></td><td class="p-3">'+(o.screenshot_signed_url?'<button class="btn" data-proof="'+esc(o.screenshot_signed_url)+'">View</button>':'—')+'</td></tr>').join('')||'<tr><td colspan="7" class="p-5 text-center muted">No matching orders.</td></tr>'}
$('orders').onchange=async e=>{const x=e.target.closest('[data-order]');if(!x)return;try{const pay=x.dataset.field==='payment';await api('/api/admin/orders/'+encodeURIComponent(x.dataset.order)+'/'+(pay?'payment':'status'),{method:'PATCH',body:JSON.stringify(pay?{paymentStatus:x.value}:{orderStatus:x.value})});await overview(true);note('Order updated.')}catch(err){note(err.message,true);await overview(true)}};
$('orders').onclick=e=>{const b=e.target.closest('[data-proof]');if(b){$('proof').src=b.dataset.proof;$('modal').classList.remove('hidden');$('modal').classList.add('flex')}};$('close').onclick=()=>{$('modal').classList.add('hidden');$('modal').classList.remove('flex');$('proof').src=''};
function setSalesKpiLoading(loading){
 document.querySelectorAll('#v-sales .kpi-card').forEach(card=>{
  card.classList.toggle('is-loading',loading);
  card.classList.toggle('is-ready',!loading);
  card.setAttribute('aria-busy',String(loading));
 });
}
async function sales(){
 setSalesKpiLoading(true);
 try{
  const d=await api('/api/admin/sales?period='+$('period').value);
  $('sales-total').textContent=money(d.totalRevenue);
  $('tracked').textContent=Number(d.productsTracked??0).toLocaleString('en-NP');
  $('range').textContent=d.from+' — '+d.to;
  rank('earning-top',d.topEarning);rank('earning-low',d.leastEarning);
 }finally{setSalesKpiLoading(false)}
}
function rank(id,arr){$(id).innerHTML=(arr||[]).map((p,i)=>'<div class="flex items-center gap-3 py-3 border-b border-brand-line">'+(p.image?'<img src="'+esc(p.image)+'" class="w-14 h-14 rounded object-cover" alt="">':'')+'<div class="flex-1"><b>'+esc(p.name)+'</b><div class="muted text-xs">'+esc(p.unitsSold)+' units · '+esc(p.orderCount)+' orders</div></div><b>'+money(p.revenue)+'</b></div>').join('')||'<p class="muted">No sales in this period.</p>'}
$('period').onchange=()=>sales().catch(e=>note(e.message,true));
function parseColourText(value){const parts=String(value||'').split(',').map(part=>part.trim()).filter(Boolean);const colours=parts.map(part=>{const [name,hex]=part.split(':');return{name:(name||'').trim(),hex:(hex||'').trim()}});if(colours.some(c=>!c.name||c.name.length>30||!/^#[0-9a-fA-F]{6}$/.test(c.hex)))throw Error('Use colour format Name:#RRGGBB, for example Black:#171717.');return colours}
function colourText(colours){return(Array.isArray(colours)?colours:[]).map(c=>c.name+':'+c.hex).join(', ')}
const NAMED_COLOURS=[['Black','#171717'],['White','#f5f5f0'],['Cream','#e9dfcf'],['Grey','#808080'],['Charcoal','#36454f'],['Brown','#795548'],['Tan','#c19a6b'],['Beige','#c8b99a'],['Red','#c62828'],['Maroon','#800000'],['Pink','#e8a0b5'],['Orange','#e87524'],['Yellow','#e5c542'],['Olive','#68704a'],['Green','#38834a'],['Teal','#267b78'],['Blue','#2863a6'],['Navy Blue','#243b64'],['Purple','#7545a6']];
function nearestColour(r,g,b){let best=NAMED_COLOURS[0],distance=Infinity;for(const entry of NAMED_COLOURS){const hex=entry[1],rr=parseInt(hex.slice(1,3),16),gg=parseInt(hex.slice(3,5),16),bb=parseInt(hex.slice(5,7),16),d=2*(r-rr)**2+4*(g-gg)**2+3*(b-bb)**2;if(d<distance){distance=d;best=entry}}return{name:best[0],hex:best[1]}}
async function suggestImageColours(files){const counts=new Map();for(const file of files){const image=await createImageBitmap(file);const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});const scale=Math.min(1,180/Math.max(image.width,image.height));canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close();const x0=Math.floor(canvas.width*.12),x1=Math.ceil(canvas.width*.88),y0=Math.floor(canvas.height*.12),y1=Math.ceil(canvas.height*.88);const pixels=ctx.getImageData(x0,y0,x1-x0,y1-y0).data;for(let i=0;i<pixels.length;i+=16){const r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];if(a<180)continue;const key=[r>>4,g>>4,b>>4].join(',');counts.set(key,(counts.get(key)||0)+1)}}const ranked=[...counts.entries()].sort((a,b)=>b[1]-a[1]);const picks=[];for(const [key,count] of ranked){const [r,g,b]=key.split(',').map(v=>Number(v)*16+8),candidate=nearestColour(r,g,b);if(!picks.some(p=>p.name===candidate.name)){picks.push(candidate);if(picks.length===6)break}}return picks}
async function uploadProductFiles(files,id,kind,allUploaded=[]){const uploaded=[];for(const file of files){const path='products/'+id+'/'+kind+'/'+crypto.randomUUID()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-160);const{error}=await sb.storage.from('product-images').upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type});if(error)throw error;uploaded.push(path);allUploaded.push(path)}return uploaded}
$('new-product-form').addEventListener('input',e=>{const row=e.target.closest('[data-colour-row]');if(!row)return;if(e.target.matches('[data-colour-hex-text]')){const value=e.target.value.trim();if(/^#[0-9a-fA-F]{6}$/.test(value))row.querySelector('[data-colour-hex]').value=value}else if(e.target.matches('[data-colour-hex]'))row.querySelector('[data-colour-hex-text]').value=e.target.value.toUpperCase()});
$('new-product-form').addEventListener('change',e=>{const row=e.target.closest('[data-colour-row]');if(!row||(!e.target.matches('[data-colour-hex]')&&!e.target.matches('[data-colour-hex-text]')))return;const hex=e.target.matches('[data-colour-hex]')?e.target.value:row.querySelector('[data-colour-hex-text]').value.trim();if(!/^#[0-9a-fA-F]{6}$/.test(hex))return;const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));row.querySelector('[data-colour-name]').value=nearestColour(...rgb).name});
$('new-product-form').addEventListener('click',e=>{if(e.target.closest('[data-add-colour]')){const row=document.createElement('div');row.className='flex items-center gap-2';row.dataset.colourRow='';row.innerHTML='<input class="field flex-1 min-w-0" data-colour-name maxlength="30" placeholder="Colour name" aria-label="Colour name"><input class="field w-24" data-colour-hex-text value="#777777" maxlength="7" aria-label="HEX colour"><input type="color" data-colour-hex value="#777777" aria-label="Colour palette"><button class="btn" type="button" data-remove-colour aria-label="Remove colour">×</button>';$('new-product-colours').append(row)}if(e.target.closest('[data-remove-colour]')){const rows=$('new-product-colours').querySelectorAll('[data-colour-row]');if(rows.length>1)e.target.closest('[data-colour-row]').remove()}});
$('new-product-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,status=$('new-product-status'),button=form.querySelector('[type=submit]');if(button.disabled)return;const values=Object.fromEntries(new FormData(form));const images=[...form.elements.images.files],videos=[...form.elements.videos.files],sizes=[...new Set(String(values.sizes||'').split(',').map(x=>x.trim()).filter(Boolean))],colors=[...$('new-product-colours').querySelectorAll('[data-colour-row]')].map(row=>({name:row.querySelector('[data-colour-name]').value.trim(),hex:row.querySelector('[data-colour-hex-text]').value.trim()||row.querySelector('[data-colour-hex]').value})).filter(c=>c.name);if(images.length<1||images.length>8){status.textContent='Choose between 1 and 8 product images.';return}if(videos.length>3){status.textContent='Choose no more than 3 product videos.';return}if(images.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)){status.textContent='Images must be JPG, PNG or WebP and no larger than 10 MB each.';return}if(videos.some(file=>!['video/mp4','video/webm','video/quicktime'].includes(file.type)||file.size>50*1024*1024)){status.textContent='Videos must be MP4, WebM or MOV and no larger than 50 MB each.';return}if(!sizes.length||!colors.length){status.textContent='Add at least one size and one colour.';return}const slug=String(values.name).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,75);const id=(slug||'product')+'-'+crypto.randomUUID().slice(0,8);let uploaded=[],productSaved=false;button.disabled=true;status.textContent='Uploading product images and videos to Supabase Storage…';try{const imagePaths=await uploadProductFiles(images,id,'images',uploaded);const videoPaths=videos.length?await uploadProductFiles(videos,id,'videos',uploaded):[];status.textContent='Saving product details to Supabase…';await api('/api/admin/products',{method:'POST',body:JSON.stringify({id,name:values.name,category:values.category,price:values.price,stockQty:values.stockQty,description:values.description,sizes,colors,imagePaths,videoPaths})});productSaved=true;form.reset();$('new-product-colours').innerHTML='<div class="flex items-center gap-2" data-colour-row><input class="field flex-1 min-w-0" data-colour-name maxlength="30" value="Black" aria-label="Colour name"><input class="field w-24" data-colour-hex-text value="#171717" maxlength="7" aria-label="HEX colour"><input type="color" data-colour-hex value="#171717" aria-label="Colour palette"><button class="btn" type="button" data-remove-colour aria-label="Remove colour">×</button></div>';status.textContent='Product published. It is now saved in Supabase and available to the storefront.';note('New product published.');await products();await inventory()}catch(error){if(!productSaved){const existing=await api('/api/admin/products').catch(()=>null);productSaved=Boolean(existing?.products?.some(product=>product.id===id))}if(!productSaved){try{if(uploaded.length)await sb.storage.from('product-images').remove(uploaded)}catch(cleanupError){console.error('Media cleanup failed:',cleanupError)}}status.textContent=productSaved?'Product was saved, but the admin list could not refresh. Use Refresh to reload.':(error.message||'Could not publish this product.');note(status.textContent,!productSaved)}finally{button.disabled=false}};
$('new-product-form').addEventListener('click',async e=>{const button=e.target.closest('[data-detect-colours]');if(!button)return;const files=[...$('new-product-form').elements.images.files],status=$('new-product-status');if(!files.length){status.textContent='Upload or select product images first.';return}button.disabled=true;status.textContent='Analysing image colours locally…';try{const suggestions=await suggestImageColours(files);const container=$('new-product-colours');for(const colour of suggestions){const exists=[...container.querySelectorAll('[data-colour-row]')].some(row=>row.querySelector('[data-colour-name]').value.trim().toLowerCase()===colour.name.toLowerCase());if(exists)continue;const row=document.createElement('div');row.className='flex items-center gap-2';row.dataset.colourRow='';row.innerHTML='<input class="field flex-1 min-w-0" data-colour-name maxlength="30" aria-label="Colour name"><input class="field w-24" data-colour-hex-text maxlength="7" aria-label="HEX colour"><input type="color" data-colour-hex aria-label="Colour palette"><button class="btn" type="button" data-remove-colour aria-label="Remove colour">×</button>';row.querySelector('[data-colour-name]').value=colour.name;row.querySelector('[data-colour-hex-text]').value=colour.hex;row.querySelector('[data-colour-hex]').value=colour.hex;container.append(row)}status.textContent=suggestions.length?'Suggested '+suggestions.map(c=>c.name).join(', ')+'. Review and edit these suggestions before publishing.':'Could not identify clear colour groups. Add colours manually.'}catch(error){status.textContent='Could not analyse these images. Add colours manually.'}finally{button.disabled=false}});
async function products(){const d=await api('/api/admin/products');const all=d.products||[];$('active-product-count').textContent='('+all.filter(p=>p.active!==false).length+')';$('archived-product-count').textContent='('+all.filter(p=>p.active===false).length+')';document.querySelectorAll('[data-product-view]').forEach(button=>button.classList.toggle('active',button.dataset.productView===productView));$('products').innerHTML=(d.products||[]).filter(p=>productView==='archive'?p.active===false:p.active!==false).map(p=>'<article class="panel p-4 product-admin-card" data-product="'+esc(p.id)+'"><div class="product-admin-gallery">'+((p.images||[]).length?'<img class="product-admin-hero" src="'+esc(p.images[0].url)+'" alt="'+esc(p.name)+'" loading="lazy">'+((p.images||[]).length>1?'<div class="product-admin-thumbs">'+p.images.slice(1,4).map(im=>'<img src="'+esc(im.url)+'" alt="" loading="lazy">').join('')+'</div>':''):'<div class="product-admin-placeholder">CHHALA<br><span>IMAGE NOT AVAILABLE</span></div>')+'</div>'+((p.videos||[]).length?'<div class="space-y-2 my-3">'+p.videos.map((url,i)=>'<video controls playsinline preload="metadata" class="w-full max-h-56 rounded" aria-label="'+esc(p.name)+' video '+(i+1)+'"><source src="'+esc(url)+'"></video>').join('')+'</div>':'')+'<div class="product-admin-heading"><div><b>'+esc(p.name)+'</b><p class="muted text-xs">'+esc(p.category||'Uncategorised')+'</p></div><span class="product-admin-stock">'+(Number(p.stock_qty||0)>0?'In stock':'Out of stock')+'</span></div><p class="muted text-xs mb-3">'+esc(p.id)+'</p><a class="btn mb-3" href="./product.html?id='+encodeURIComponent(p.id)+'" target="_blank" rel="noopener">View on storefront ↗</a><label class="muted text-xs">Price (NPR)<input class="field mt-1" data-price type="number" min="0" value="'+Number(p.price||0)+'"></label><label class="muted text-xs block mt-2">Description<textarea class="field mt-1" data-description rows="3">'+esc(p.description||'')+'</textarea></label><label class="muted text-xs block mt-2">Sizes (comma separated)<input class="field mt-1" data-sizes value="'+esc((p.sizes||[]).join(', '))+'"></label><label class="muted text-xs block mt-2">Colours (Name:#RRGGBB, comma separated)<textarea class="field mt-1" data-colours rows="2">'+esc(colourText(p.colors))+'</textarea></label><label class="muted text-xs block mt-2">Stock<input class="field mt-1" data-stock type="number" min="0" value="'+Number(p.stock_qty||0)+'"></label><label class="muted text-xs block mt-2">Stock reason<input class="field mt-1" data-reason placeholder="Reason for stock change"></label><button class="btn active w-full mt-3" data-save>Save changes</button><button class="btn w-full mt-2" data-archive="'+esc(p.id)+'" '+(p.active===false?'hidden':'')+' >Archive product</button><button class="btn w-full mt-2" data-restore="'+esc(p.id)+'" '+(p.active===false?'':'hidden')+'>Restore to storefront</button>'+(p.active===false?'<button class="btn w-full mt-2 text-red-400" data-permanent-delete="'+esc(p.id)+'">Permanently delete</button>':'')+'</article>').join('')||'<p class="muted">No products found.</p>'}
$('product-list-filters').onclick=e=>{const button=e.target.closest('[data-product-view]');if(!button)return;productView=button.dataset.productView;products().catch(error=>note(error.message,true))};
$('products').onclick=async e=>{const action=e.target.closest('[data-archive],[data-restore],[data-permanent-delete]');if(action){const id=action.dataset.archive||action.dataset.restore||action.dataset.permanentDelete,restore=Boolean(action.dataset.restore),permanent=Boolean(action.dataset.permanentDelete);const message=permanent?'PERMANENTLY delete this archived product? Its product images/videos, reviews and inventory adjustment history will be deleted. Historical order item snapshots will be kept. This cannot be undone.':restore?'Restore this product to the storefront?':'Archive this product? It will disappear from the storefront but remain recoverable in Archive.';if(!confirm(message))return;action.disabled=true;try{await api('/api/admin/products/'+encodeURIComponent(id)+(permanent?'/permanent':restore?'/restore':''),{method:permanent?'DELETE':restore?'POST':'DELETE'});note(permanent?'Product permanently deleted.':restore?'Product restored.':'Product archived.');await products();await inventory()}catch(err){note(err.message,true);action.disabled=false}return}const b=e.target.closest('[data-save]');if(!b)return;
const c=b.closest('[data-product]');
if(!c){note('Could not identify this product card. Refresh the catalogue and try again.',true);return}
const field=name=>{const node=c.querySelector('[data-'+name+']');if(!node)throw Error('Product editor is missing the '+name+' field. Refresh the page.');return node};
b.disabled=true;
const originalLabel=b.textContent;b.textContent='Saving…';
try{
 const payload={
  price:field('price').value,
  description:field('description').value,
  stockQty:field('stock').value,
  sizes:field('sizes').value.split(',').map(x=>x.trim()).filter(Boolean),
  colors:parseColourText(field('colours').value),
  reason:field('reason').value||'Updated from product editor'
 };
 if(payload.price===''||!Number.isFinite(Number(payload.price))||Number(payload.price)<0)throw Error('Enter a valid product price.');
 if(payload.description.trim().length<5)throw Error('Description must contain at least 5 characters.');
 if(payload.stockQty===''||!Number.isInteger(Number(payload.stockQty))||Number(payload.stockQty)<0)throw Error('Stock must be a non-negative whole number.');
 const result=await api('/api/admin/products/'+encodeURIComponent(c.dataset.product),{method:'PATCH',body:JSON.stringify(payload)});
 if(!result?.ok)throw Error(result?.message||'The server did not confirm the product update.');
 note('Saved '+(result.product?.name||'product')+'. Changes are stored in Supabase.');
 await products();
 await inventory();
}catch(err){
 console.error('CHHALA product save failed:',{productId:c.dataset.product,error:err});
 note(err.message||'Could not save product changes.',true);
}finally{b.disabled=false;b.textContent=originalLabel}};
async function inventory(){const d=await api('/api/admin/inventory');$('stockrows').innerHTML=(d.products||[]).filter(p=>p.active!==false).map(p=>'<tr class="border-t border-brand-line"><td class="p-3">'+esc(p.name)+'<div class="muted text-xs">'+esc(p.id)+'</div></td><td class="p-3">'+esc(p.category||'')+'</td><td class="p-3">'+esc(p.stock_qty)+'</td><td class="p-3"><form class="flex gap-2 min-w-64" data-stock="'+esc(p.id)+'"><input class="field max-w-24" name="stockQty" type="number" min="0" value="'+Number(p.stock_qty)+'" required><input class="field min-w-36" name="reason" placeholder="Reason" minlength="3" required><button class="btn active">Save</button></form></td><td class="p-3"><button class="btn" data-inventory-archive="'+esc(p.id)+'" '+(p.active===false?'hidden':'')+'>Archive</button><button class="btn" data-inventory-restore="'+esc(p.id)+'" '+(p.active===false?'':'hidden')+'>Restore</button><div class="muted text-xs">'+(p.active===false?'Archived':'Active')+'</div></td></tr>').join('');$('history').innerHTML=(d.adjustments||[]).map(a=>'<div class="border-b border-brand-line pb-2">'+esc(a.product_id)+' · '+esc(a.previous_stock)+' → '+esc(a.new_stock)+' · '+esc(a.reason)+' <span class="muted">'+esc(new Date(a.created_at).toLocaleString())+'</span></div>').join('')||'<p class="muted">No adjustments recorded.</p>'}
$('stockrows').onclick=async e=>{const b=e.target.closest('[data-inventory-archive],[data-inventory-restore]');if(!b)return;const id=b.dataset.inventoryArchive||b.dataset.inventoryRestore,restore=Boolean(b.dataset.inventoryRestore);if(!confirm(restore?'Restore this product to the storefront?':'Remove this product from the storefront? Existing orders and sales history will be kept.'))return;b.disabled=true;try{await api('/api/admin/products/'+encodeURIComponent(id)+(restore?'/restore':''),{method:restore?'POST':'DELETE'});note(restore?'Product restored.':'Product removed from storefront.');await inventory();await products()}catch(err){note(err.message,true);b.disabled=false}};
$('stockrows').onsubmit=async e=>{const f=e.target.closest('[data-stock]');if(!f)return;e.preventDefault();const x=new FormData(f);try{await api('/api/admin/products/'+encodeURIComponent(f.dataset.stock)+'/stock',{method:'PATCH',body:JSON.stringify({stockQty:x.get('stockQty'),reason:x.get('reason')})});note('Stock updated.');await inventory()}catch(err){note(err.message,true)}};
async function reviews(){const s=$('review-status').value,d=await api('/api/admin/reviews?status='+s);$('reviews').innerHTML=(d.reviews||[]).map(r=>'<article class="panel p-5"><div class="flex justify-between gap-3"><div><b>'+esc(r.title||'Customer review')+'</b><p class="muted text-xs">'+esc(r.display_name)+' · '+esc(r.email)+' · '+esc(r.product_id||'General')+'</p></div><span class="text-amber-300">'+('★'.repeat(Number(r.rating)||0))+'</span></div><p class="my-3 text-sm whitespace-pre-wrap">'+esc(r.body)+'</p><div class="flex gap-2">'+(s!=='approved'?'<button class="btn active" data-review="approved" data-id="'+esc(r.id)+'">Approve</button>':'')+(s!=='rejected'?'<button class="btn" data-review="rejected" data-id="'+esc(r.id)+'">Reject</button>':'')+'</div></article>').join('')||'<p class="muted">No '+s+' reviews.</p>'}
$('review-status').onchange=()=>reviews().catch(e=>note(e.message,true));$('reviews').onclick=async e=>{const b=e.target.closest('[data-review]');if(!b)return;try{await api('/api/admin/reviews/'+encodeURIComponent(b.dataset.id),{method:'PATCH',body:JSON.stringify({status:b.dataset.review})});note('Review updated.');await reviews()}catch(err){note(err.message,true)}};
auth();
