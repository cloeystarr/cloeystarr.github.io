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
document.querySelector('[data-play]').addEventListener('click',()=>{document.querySelector('.episode').innerHTML='<iframe width="100%" style="aspect-ratio:16/9;border:0" src="https://www.youtube-nocookie.com/embed/QPWvMCrCahE" title="Chloe Starr and Ancient Witch: I’m betting on worlds" allow="encrypted-media;picture-in-picture" allowfullscreen></iframe>';});
refreshBrief();
