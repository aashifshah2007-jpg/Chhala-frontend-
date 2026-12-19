/** CHHALA footer; optional contact channels remain blank until configured. */
import { esc } from '../format.js';
export function mountFooter(root,{config}) {
 const {store,payments,delivery}=config;
 const contact=[store.phone&&`<a href="tel:${esc(store.phone)}">${esc(store.phone)}</a>`,store.email&&`<a href="mailto:${esc(store.email)}">${esc(store.email)}</a>`].filter(Boolean).join('<br>');
 root.innerHTML=`<div class="site-footer__in"><div><strong>${esc(store.name)}</strong><p class="muted">${esc(store.tagline)}</p></div><div><strong>Information</strong><p><a href="collections.html">Collections</a> · <a href="lookbook.html">Lookbook</a> · <a href="atelier.html">Atelier</a></p></div><div><strong>Delivery & payment</strong><p class="muted">${esc(delivery.note)}</p><p class="muted">${payments.map(p=>esc(p.label)).join(', ')}</p></div>${contact?`<div><strong>Contact</strong><p>${contact}</p></div>`:''}</div>`;
}
