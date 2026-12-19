import { config } from './config.js';
const API=String(config.orders.endpoint||'').replace(/\/+$/,'');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function getApprovedReviews(productId,{fetchImpl=fetch}={}) {
 if(!API)return [];
 try{const url=new URL(API+'/api/reviews');if(productId)url.searchParams.set('productId',productId);const r=await fetchImpl(url,{headers:{Accept:'application/json'}});if(!r.ok)return [];const data=await r.json();return Array.isArray(data.reviews)?data.reviews:[];}catch{return [];}
}
export async function submitReview(review,{fetchImpl=fetch}={}) {
 const payload={productId:String(review.productId||''),displayName:String(review.displayName||'').trim(),email:String(review.email||'').trim(),rating:Number(review.rating),title:String(review.title||'').trim(),body:String(review.body||'').trim()};
 if(payload.displayName.length<2||payload.displayName.length>80)throw new Error('Name must be 2–80 characters.');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email))throw new Error('Enter a valid email address.');
 if(!Number.isInteger(payload.rating)||payload.rating<1||payload.rating>5)throw new Error('Choose a rating from 1 to 5.');
 if(payload.body.length<8||payload.body.length>1200)throw new Error('Review must be 8–1200 characters.');
 if(!API)throw new Error('Reviews are temporarily unavailable.');
 const r=await fetchImpl(API+'/api/reviews',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.message||'Could not submit your review.');return data;
}
export function reviewListHTML(reviews){
 if(!reviews.length)return '<p class="muted">No approved reviews yet. Be the first to share your experience.</p>';
 return reviews.map(r=>'<article class="review"><div class="review__top"><strong>'+esc(r.display_name)+'</strong><span aria-label="'+esc(r.rating)+' out of 5 stars">'+('★'.repeat(Number(r.rating)||0))+'</span></div>'+(r.title?'<h4>'+esc(r.title)+'</h4>':'')+'<p>'+esc(r.body)+'</p></article>').join('');
}
