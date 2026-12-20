import { config } from './config.js';
export async function loadPublicCatalogue({fetchImpl=fetch}={}) {
 const endpoint=String(config.orders.endpoint||'').replace(/\/+$/,'');
 if(!endpoint)return [];
 try{
  const response=await fetchImpl(endpoint+'/api/catalogue',{headers:{Accept:'application/json'},cache:'force-cache'});
  if(!response.ok)return [];
  const data=await response.json();
  return Array.isArray(data.products)?data.products:[];
 }catch{return [];}
}
