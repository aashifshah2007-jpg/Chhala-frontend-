const loader=document.getElementById('site-loader');
if(loader){const finish=()=>{loader.classList.add('is-hidden');loader.setAttribute('aria-hidden','true');};if(document.readyState==='complete')finish();else window.addEventListener('load',finish,{once:true});window.setTimeout(finish,3500);}
