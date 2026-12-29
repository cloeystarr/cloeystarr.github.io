const form = document.getElementById('reading-brief');
const status = document.getElementById('brief-status');
const output = document.getElementById('brief-output');
function briefText() {
 const question=form.elements.question.value.trim();
 return `Reading request for Ancient Witch\n\nReading: ${form.elements.reading.value}\nQuestion: ${question || '[Your question]'}\nContext: ${form.elements.context.value.trim() || '[Optional context]'}\nPreferences or boundaries: ${form.elements.boundaries.value.trim() || '[Optional]'}\n\nPlease let me know pricing and availability. I would like to discuss a written reading.`;
}
function refreshBrief(){ output.value=briefText(); }
form.addEventListener('input',refreshBrief);
form.addEventListener('change',refreshBrief);
form.addEventListener('submit',e=>e.preventDefault());
document.querySelectorAll('[data-reading]').forEach(link=>link.addEventListener('click',()=>{form.elements.reading.value=link.dataset.reading;refreshBrief();}));
document.getElementById('copy-brief').addEventListener('click',async()=>{refreshBrief();try{await navigator.clipboard.writeText(output.value);status.textContent='Brief copied. Review it before sending.';}catch{document.getElementById('manual-copy').open=true;output.focus();output.select();status.textContent='Your brief is ready below. Select and copy it to send.';}});
document.getElementById('email-brief').addEventListener('click',()=>{refreshBrief();status.textContent='Opening an email draft. Review it before sending.';location.href=`mailto:chloe@pushs.ai?subject=${encodeURIComponent('Ancient Witch reading request')}&body=${encodeURIComponent(output.value)}`;});
refreshBrief();

const search=document.getElementById('episode-search');
const rows=[...document.querySelectorAll('.episode-list li')];
const filters=[...document.querySelectorAll('[data-filter]')];
const more=document.getElementById('more-episodes');
let topic='all';
function filterEpisodes(){
 const q=search.value.trim().toLowerCase();let count=0;
 rows.forEach(row=>{const show=(topic==='all'||row.dataset.topic===topic)&&row.dataset.search.includes(q);row.hidden=!show;if(show)count++;});
 document.getElementById('result-count').textContent=count+' conversation'+(count===1?'':'s')+(q||topic!=='all'?' found':' in this collection');
 document.querySelector('.empty').hidden=count!==0;
 more.open=Boolean(q||topic!=='all');
}
search.addEventListener('input',filterEpisodes);
filters.forEach(button=>button.addEventListener('click',()=>{topic=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));filterEpisodes();}));

