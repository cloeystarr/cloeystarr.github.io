const sequence=document.querySelector('.sequence');
if(sequence){
 const stills=sequence.querySelectorAll('img'),label=document.querySelector('#shot');
 let last,frame=0;
 function show(n){
  frame=n; stills[0].style.visibility=n?'hidden':'visible';stills[1].style.visibility=n?'visible':'hidden';
  label.textContent=n?'I Am Filled With Light':'Star Thief';
 }
 function update(){
  const r=sequence.getBoundingClientRect();
  const step=Number(r.top+r.height/2<=innerHeight/2);
  if(step!==last){show(step);last=step}
 }
 sequence.querySelector('button').addEventListener('click',()=>show(1-frame));
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
}
document.addEventListener('play',event=>document.querySelectorAll('audio').forEach(a=>{if(a!==event.target)a.pause()}),true)
