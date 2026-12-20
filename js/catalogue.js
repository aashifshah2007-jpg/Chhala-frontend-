import { config } from './config.js';
const endpoint=()=>String(config.orders?.endpoint||'').replace(/\/+$/,'');
async function read(path,{fetchImpl=fetch}={}){
 const base=endpoint();if(!base)throw new Error('CHHALA backend URL is not configured.');
 const response=await fetchImpl(base+path,{headers:{Accept:'application/json'},cache:'no-store'});
 if(!response.ok)throw new Error('Store API returned HTTP '+response.status+'.');
 return response.json();
}
export async function loadPublicCatalogue(options={}){
 const data=await read('/api/catalogue',options);
 if(!Array.isArray(data.products))throw new Error('Store API returned an invalid product catalogue.');
 return data.products;
}
export async function loadPublicStorefront(options={}){
 const data=await read('/api/storefront',options);
 if(!data.settings||typeof data.settings!=='object')throw new Error('Store API returned invalid storefront settings.');
 return data;
}
