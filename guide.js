const icons={
play:'M6 4l13 8-13 8z',pause:'M8 5v14M16 5v14',sound:'M3 9h4l6-5v16l-6-5H3zM17 8q4 4 0 8M20 5q6 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m-5 0 5-5',full:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
calendar:'M3 6h18v15H3zM3 10h18M7 3v5m10-5v5M8 15l3 3 5-5',screen:'M2 4h20v13H2zM8 21h8m-4-4v4',photo:'M3 3h18v18H3zM3 17l6-6 5 5 3-3 4 4M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
check:'M20 12v9H3V4h12M8 11l4 4L22 4',target:'M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4M12 12l9-9m-4 0v4h4',
edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4M13 21h8',phone:'M4 3h5l1 5-3 2q2 5 7 7l2-3 5 1v5Q5 22 3 4z',mail:'M2 5h20v14H2zM2 6l10 7 10-7',download:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',chart:'M3 3v18h18M8 16v-5m5 5V8m5 8V4',chat:'M3 4h18v13H9l-6 4zM8 9h8m-8 4h5'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>',all=s=>[...document.querySelectorAll(s)];
all('[data-i]').forEach(x=>x.innerHTML=icon(x.dataset.i));
all('#list label').forEach((x,i)=>x.insertAdjacentHTML('afterbegin',icon(['calendar','screen','photo','check','target'][i])));
const v=$('video'),seek=$('#seek'),screenEl=$('#screen'),chapters=all('#chapters button');
let src,drag=false,auto=false,goal='',current=0;
function loadVideo(){
 if(!src)src=fetch('InstaBuzz-V7.mp4').then(async r=>{if(!r.ok)throw Error();const blob=await r.blob();v.src=URL.createObjectURL(blob.slice(0,blob.size,'video/mp4'))}).catch(()=>{v.src='InstaBuzz-V7.mp4'}).then(()=>new Promise((resolve,reject)=>{v.onloadedmetadata=resolve;v.onerror=()=>{if(v.src.startsWith('blob:'))v.src='InstaBuzz-V7.mp4';else reject()};if(v.readyState)resolve();else if(v.error)v.onerror()}));
 return src
}
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function tick(t){seek.value=t;seek.style.setProperty('--p',t/60*100+'%');$('time').textContent=stamp(t);seek.setAttribute('aria-valuetext',stamp(t));chapters.forEach((b,i)=>b.classList.toggle('active',t>=+b.dataset.t&&t<+(chapters[i+1]?.dataset.t||61)))}
async function go(t,play=true){try{if(!v.readyState)$('#msg').textContent='Loading video…';await loadVideo();$('#msg').textContent='';screenEl.classList.add('started');if(t!=null){v.currentTime=t;tick(t)}if(play)await v.play()}catch(e){$('#msg').innerHTML=v.readyState?'Press play to continue.':'<a href="InstaBuzz-V7.mp4">Open the video file</a>'}}
v.ontimeupdate=()=>{if(!drag)tick(v.currentTime)};
function sync(){const paused=v.paused;$('#toggle').innerHTML=icon(paused?'play':'pause');$('#toggle').ariaLabel=paused?'Play':'Pause';screenEl.classList.toggle('playing',!paused)}
v.onplay=v.onpause=sync;
v.onclick=$('#toggle').onclick=$('.bigplay').onclick=()=>v.paused?go():v.pause();
seek.oninput=()=>{if(!drag){auto=!v.paused;drag=true;v.pause()}tick(+seek.value);if(v.readyState)v.currentTime=+seek.value;screenEl.classList.add('started')};
seek.onchange=()=>{drag=false;go(+seek.value,auto)};
chapters.forEach(b=>b.onclick=()=>go(+b.dataset.t));tick(0);
$('#cc').onclick=()=>{let tr=v.textTracks[0],on=tr.mode!=='showing';tr.mode=on?'showing':'disabled';$('#cc').ariaPressed=String(on)};
$('#sound').onclick=()=>{v.muted=!v.muted;$('#sound').innerHTML=icon(v.muted?'mute':'sound');$('#sound').ariaLabel=v.muted?'Unmute':'Mute'};
$('#full').onclick=async()=>{await loadVideo();if(document.fullscreenElement)document.exitFullscreen();else if(screenEl.requestFullscreen)screenEl.requestFullscreen();else v.webkitEnterFullscreen?.()};
loadVideo().catch(()=>{src=null});
let goals=all('#goalBtns button');
function setGoal(b){goal=b.dataset.goal;goals.forEach(g=>g.ariaPressed=String(g===b));$('#hint').textContent=['Bring the best number for new inquiries and your usual answering hours.','Bring your booking link or the best way to request a visit.','Choose the details you need to prepare a quote, such as location and project size.'][goals.indexOf(b)];try{localStorage.setItem('ibGoal',goal)}catch{}}
goals.forEach(b=>{b.onclick=()=>setGoal(b);try{if(localStorage.getItem('ibGoal')===b.dataset.goal)setGoal(b)}catch{}});
const labels=all('#fields label'),tabs=$('#tabs');
function question(i){
 current=i;$('#step').textContent=i<6?'Question '+(i+1)+' of 6':'Review your notes';
 labels.forEach((l,j)=>l.hidden=i!==j);
 all('#tabs button').forEach((b,j)=>{b.ariaPressed=String(i===j);b.classList.toggle('done',!!items[j+5].value.trim())});
 $('#prev').disabled=!i;$('#next').textContent=i<5?'Next question':i===5?'Review notes':'Edit notes';
 const summary=$('#summary');summary.hidden=i!==6;summary.replaceChildren();
 if(i===6)qs.forEach((q,j)=>{let b=document.createElement('button');b.textContent=q;b.onclick=()=>question(j);let p=document.createElement('p');p.textContent=items[j+5].value||'No notes yet';summary.append(b,p)})
}
qs.forEach((q,i)=>{let b=document.createElement('button');b.ariaLabel=q;b.onclick=()=>question(i);tabs.append(b)});
$('#next').onclick=()=>question((current+1)%7);$('#prev').onclick=()=>question(Math.max(0,current-1));question(0);
all('#process details').forEach((el,i)=>{
 el.name='stage';el.querySelector('summary').insertAdjacentHTML('afterbegin',icon(['chat','edit','check','target','chart'][i]));
 function show(){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#still').animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320});$('#still').src='s'+[17,25,31,38,45][i]+'.jpg';$('#jump').onclick=()=>{$('#video').scrollIntoView({block:'center'});go(+chapters[i+1].dataset.t)}}
 if(!i)show();el.ontoggle=()=>{if(el.open)show()}
});
const samples=['Real estate','Pet care','Dining','Automotive','Land sales','Beauty'],tips=['Use a clear headline to tell buyers and sellers exactly who you help.','Show the care a pet will receive and give owners an easy way to reach you.','Feature a signature dish and make the location easy to find.','Pair a recognizable vehicle with one service and a clear next step.','Include property details that help buyers decide if the land fits their plans.','Show a real result with permission and invite clients to book.'];
samples.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s;$('#choices').append(b);b.onclick=()=>{all('#choices button').forEach(x=>x.ariaPressed=String(x===b));$('#sample').src='ad'+i+([0,4].includes(i)?'.webp':'.jpg');$('#sample').alt=s+' Facebook ad example';$('#tip').textContent=tips[i];if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#sample').animate([{transform:'translateY(18px) rotate(3deg)',opacity:.4},{transform:'none',opacity:1}],{duration:360})};if(!i)b.click()});
all('#help summary').forEach((x,i)=>x.insertAdjacentHTML('afterbegin',icon(['screen','photo','target','edit','calendar'][i])));
const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('enter');obs.unobserve(e.target)}}));all('section .split,footer .wrap').forEach(el=>obs.observe(el));
const stepNum=Number(new URLSearchParams(location.search).get('step'));
if(Number.isInteger(stepNum)&&stepNum>0&&stepNum<chapters.length)go(+chapters[stepNum].dataset.t,false);
