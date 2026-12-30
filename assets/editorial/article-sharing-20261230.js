/* Reader-initiated sharing only. No downloads, uploads or automatic posting. */
(()=>{'use strict';
 if(document.querySelector('[data-article-sharing]'))return;
 const main=document.querySelector('main')||document.querySelector('article');if(!main||!/^\/journal\//.test(location.pathname))return;
 const canonical=document.querySelector('link[rel="canonical"]')?.href;
 let url=new URL(canonical||location.href);url.search='';url.hash='';
 if(!['http:','https:'].includes(url.protocol))return;
 const title=(document.querySelector('h1')?.innerText||document.title).replace(/\s+/g,' ').trim();
 const root=document.createElement('section');root.className='article-sharing';root.dataset.articleSharing='';root.setAttribute('aria-label','Share this article');
 root.innerHTML='<p class="article-sharing-label">Share this story</p><div class="article-sharing-buttons"><button type="button" data-instagram><span aria-hidden="true">◎</span> Instagram</button><a data-linkedin target="_blank" rel="noopener noreferrer"><span aria-hidden="true">in</span> LinkedIn</a><button type="button" data-copy>Copy link</button></div><p class="article-sharing-status" role="status" aria-live="polite"></p>';
 root.querySelector('[data-linkedin]').href='https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(url.href);
 // End of the authored page, before the global site footer and sharing controls elsewhere.
 main.append(root);
 const status=root.querySelector('[role="status"]');
 async function copy(target){try{await navigator.clipboard.writeText(url.href);target.textContent='Article link copied.'}catch{target.replaceChildren();const label=document.createElement('label');label.textContent='Copy article link: ';const input=document.createElement('input');input.readOnly=true;input.value=url.href;input.setAttribute('aria-label','Article link');label.append(input);target.append(label);input.focus();input.select();}}
 root.querySelector('[data-copy]').addEventListener('click',()=>copy(status));
 let dialog,cardFile,cardPromise,previewURL;
 async function prepareCard(){
  const candidate=document.querySelector('meta[property="article:share:card"]')?.content;
  const credit=document.querySelector('meta[property="article:share:credit"]')?.content;
  if(!candidate||!credit)throw Error('A checked article card and credit are required');
  const source=new URL(candidate,location.href);if(source.origin!==location.origin)throw Error('Article card must belong to this site');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);let response;
  try{response=await fetch(source.href,{signal:controller.signal,credentials:'same-origin'})}finally{clearTimeout(timer)}
  if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error('Article card unavailable');
  const blob=await response.blob();if(!blob.size||blob.size>32*1024*1024)throw Error('Article card unavailable');
  const probe=new Image(),objectURL=URL.createObjectURL(blob);probe.src=objectURL;
  try{await probe.decode();if(!probe.naturalWidth)throw Error('Article card unavailable')}catch(error){URL.revokeObjectURL(objectURL);throw error}
  cardFile=new File([blob],'portals-story.png',{type:blob.type});previewURL=objectURL;
  const preview=dialog.querySelector('[data-card]');preview.src=previewURL;preview.alt=title+'. '+credit;preview.hidden=false;
  const creditLine=document.createElement('p');creditLine.className='article-sharing-status';creditLine.textContent=credit;dialog.querySelector('.article-sharing-layout > div').prepend(creditLine);
  const button=dialog.querySelector('[data-phone]'),message=dialog.querySelector('[role="status"]');
  if(navigator.share&&navigator.canShare?.({files:[cardFile]})){button.disabled=false;message.textContent='Choose Instagram in your phone’s share sheet, if available.'}else{button.hidden=true;message.textContent='This browser cannot share a Story image directly. Open this article on your phone to share to Instagram. You can copy the article link here.'}
 }
 root.querySelector('[data-instagram]').addEventListener('click',()=>{
  if(!dialog){dialog=document.createElement('dialog');dialog.className='article-sharing-dialog';dialog.setAttribute('aria-labelledby','article-sharing-title');dialog.innerHTML='<div class="article-sharing-dialog-head"><div><p class="article-sharing-label">Instagram</p><h2 id="article-sharing-title">Take this story with you.</h2></div><button type="button" data-close aria-label="Close Instagram sharing">×</button></div><div class="article-sharing-layout"><img data-card hidden alt="Instagram Story card for this article"><div><p>A card for your Story, without saving a file first.</p><ol><li>Open your phone’s share sheet.</li><li>Choose Instagram, if available.</li><li>Add the article URL with Instagram’s Link sticker.</li></ol><button type="button" class="article-sharing-primary" data-phone disabled>Share from phone</button><button type="button" data-copy-card>Copy article link</button><p class="article-sharing-status" role="status" aria-live="polite">Preparing your Story card…</p></div></div>';document.body.append(dialog);dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());dialog.querySelector('[data-copy-card]').addEventListener('click',()=>copy(dialog.querySelector('[role="status"]')));dialog.querySelector('[data-phone]').addEventListener('click',async()=>{const message=dialog.querySelector('[role="status"]');try{if(!cardFile||!navigator.canShare?.({files:[cardFile]}))throw Error('Unsupported');await navigator.share({files:[cardFile]});message.textContent='Returned from your share sheet. Finish your Story in Instagram.'}catch(error){message.textContent=error.name==='AbortError'?'Sharing cancelled. Nothing was downloaded.':'Direct sharing is unavailable in this browser. Open the article on your phone or copy its link.'}});}
  dialog.showModal();if(!cardPromise)cardPromise=prepareCard().catch(()=>{dialog.querySelector('[data-phone]').hidden=true;dialog.querySelector('[role="status"]').textContent='The Story card could not be prepared. You can still copy the article link.'});
 });
 addEventListener('pagehide',()=>{if(previewURL)URL.revokeObjectURL(previewURL)});
})();
