import { config } from './config.js';
export async function loadPublicInventory({fetchImpl=fetch}={}) {
 const endpoint=String(config.orders.endpoint||'').replace(/\/+$/,'');
 if(!endpoint)return new Map();
 try{
  const response=await fetchImpl(endpoint+'/api/inventory',{headers:{Accept:'application/json'}});
  if(!response.ok)return new Map();
  const data=await response.json();
  return new Map((Array.isArray(data.inventory)?data.inventory:[]).map(item=>[String(item.id),Number(item.stock_qty)]));
 }catch{return new Map();}
}
