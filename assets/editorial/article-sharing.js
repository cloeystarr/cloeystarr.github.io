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
 function wrap(ctx,text,max){const lines=[];let line='';for(const word of text.split(/\s+/)){const candidate=line?line+' '+word:word;if(line&&ctx.measureText(candidate).width>max){lines.push(line);line=word}else line=candidate}if(line)lines.push(line);return lines;}
 async function prepareCard(){
  if(document.fonts?.ready)await document.fonts.ready;
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');ctx.fillStyle='#101923';ctx.fillRect(0,0,1080,1920);
  const candidate=document.querySelector('meta[property="og:image"]')?.content||document.querySelector('main img, article img')?.getAttribute('src');
  if(candidate){try{const source=new URL(candidate,location.href);if(source.origin===location.origin){const image=new Image();image.src=source.href;await Promise.race([image.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Image timeout')),8000))]);const scale=Math.max(1080/image.naturalWidth,1344/image.naturalHeight);const w=image.naturalWidth*scale,h=image.naturalHeight*scale;ctx.drawImage(image,(1080-w)/2,(1344-h)*.3,w,h);}}catch{/* Text-only card remains shareable if its original image cannot load. */}}
  const gradient=ctx.createLinearGradient(0,900,0,1460);gradient.addColorStop(0,'rgba(16,25,35,0)');gradient.addColorStop(1,'#101923');ctx.fillStyle=gradient;ctx.fillRect(0,900,1080,1020);
  const font=getComputedStyle(document.querySelector('h1')||document.body).fontFamily;let size=100,lines;
  do{ctx.font='700 '+size+'px '+font;lines=wrap(ctx,title,900);size-=2}while(lines.length*(size+8)>470&&size>42);
  const lineHeight=(size+2)*1.12,start=Math.max(1240,1690-lines.length*lineHeight);ctx.fillStyle='#ffa16e';ctx.font='500 26px '+font;ctx.fillText('PORTALS / CHLOE STARR',90,start-125);ctx.fillStyle='#f5f5f3';ctx.font='700 '+(size+2)+'px '+font;lines.forEach((line,i)=>ctx.fillText(line,90,start+i*lineHeight));ctx.fillStyle='#f5f5f3';ctx.font='400 34px '+font;ctx.fillText('chloestarr.me',90,1810);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Card unavailable');cardFile=new File([blob],'portals-story.png',{type:'image/png'});previewURL=URL.createObjectURL(blob);const image=dialog.querySelector('[data-card]');image.src=previewURL;image.hidden=false;
  const button=dialog.querySelector('[data-phone]'),message=dialog.querySelector('[role="status"]');
  if(navigator.share&&navigator.canShare?.({files:[cardFile]})){button.disabled=false;message.textContent='Choose Instagram in your phone’s share sheet, if available.'}else{button.hidden=true;message.textContent='This browser cannot share a Story image directly. Open this article on your phone to share to Instagram. You can copy the article link here.'}
 }
 root.querySelector('[data-instagram]').addEventListener('click',()=>{
  if(!dialog){dialog=document.createElement('dialog');dialog.className='article-sharing-dialog';dialog.setAttribute('aria-labelledby','article-sharing-title');dialog.innerHTML='<div class="article-sharing-dialog-head"><div><p class="article-sharing-label">Instagram</p><h2 id="article-sharing-title">Take this story with you.</h2></div><button type="button" data-close aria-label="Close Instagram sharing">×</button></div><div class="article-sharing-layout"><img data-card hidden alt="Instagram Story card for this article"><div><p>A card for your Story, without saving a file first.</p><ol><li>Open your phone’s share sheet.</li><li>Choose Instagram, if available.</li><li>Add the article URL with Instagram’s Link sticker.</li></ol><button type="button" class="article-sharing-primary" data-phone disabled>Share from phone</button><button type="button" data-copy-card>Copy article link</button><p class="article-sharing-status" role="status" aria-live="polite">Preparing your Story card…</p></div></div>';document.body.append(dialog);dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());dialog.querySelector('[data-copy-card]').addEventListener('click',()=>copy(dialog.querySelector('[role="status"]')));dialog.querySelector('[data-phone]').addEventListener('click',async()=>{const message=dialog.querySelector('[role="status"]');try{if(!cardFile||!navigator.canShare?.({files:[cardFile]}))throw Error('Unsupported');await navigator.share({files:[cardFile]});message.textContent='Returned from your share sheet. Finish your Story in Instagram.'}catch(error){message.textContent=error.name==='AbortError'?'Sharing cancelled. Nothing was downloaded.':'Direct sharing is unavailable in this browser. Open the article on your phone or copy its link.'}});}
  dialog.showModal();if(!cardPromise)cardPromise=prepareCard().catch(()=>{dialog.querySelector('[data-phone]').hidden=true;dialog.querySelector('[role="status"]').textContent='The Story card could not be prepared. You can still copy the article link.'});
 });
 addEventListener('pagehide',()=>{if(previewURL)URL.revokeObjectURL(previewURL)});
})();
