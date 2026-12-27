const $ = id => document.getElementById(id);
const field = document.querySelector('textarea');
const durations = document.querySelectorAll('nav button');
const bank = 'the morning light falls across a quiet river as small birds fly above the trees every step along this winding path brings another view of distant hills and open sky soft golden clouds drift over green fields where we stop to watch shadows move through tall grass near an old stone bridge beyond town walk home under bright stars find your own rhythm keep steady hands slow down breathe clear mind focus make time for simple things'.split(' ');
const key = 'keyflow-v1';
let rows = [];
function warn(){ $('warning').textContent='Storage unavailable or invalid. Results may only last for this session.' }
try {
  const data = JSON.parse(localStorage.getItem(key) ?? '[]');
  rows = data.filter(r => r && [15,30,60].includes(r.seconds) &&
    [r.date,r.wpm,r.acc].every(Number.isSafeInteger) && r.acc>=0 && r.acc<=100 && r.wpm>=0).slice(0,50);
} catch { warn() }
function historyView(save=false){
  if(save) try { localStorage.setItem(key,JSON.stringify(rows)) } catch { warn() }
  $('best').textContent='Personal best · '+(rows.length?Math.max(...rows.map(r=>r.wpm)):'—')+' WPM';
  $('clear').hidden=!rows.length;
  $('history').innerHTML=rows.map(r=>'<div class="row"><span>'+new Date(r.date).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</span><span>'+r.seconds+'s</span><strong style="font-size:16px">'+r.wpm+' WPM</strong><span>'+r.acc+'% accuracy</span></div>').join('') || 'Finish a test to see your results here.';
}
$('clear').onclick=()=>{if(confirm('Delete all saved Keyflow results?')){rows=[];historyView(true)}};
historyView();

let seconds=30, start, timer, target, letters, pos, attempts, hits, correct, finished;
function appendWords(list){
  for(const word of list){
    const group=document.createElement('span');
    for(const char of word+' '){
      const el=document.createElement('em');
      el.textContent=char;
      group.append(el);
      letters.push(el);
      target+=char;
    }
    $('words').append(group);
  }
}
function cursor(){
  const el=letters[pos];
  el.className='here';
  const main=document.querySelector('main');
  main.scrollTop=Math.max(0,el.offsetTop-el.offsetHeight);
}
function reset(){
  clearInterval(timer);
  start=null; finished=false;
  pos=attempts=hits=correct=0;
  target=''; letters=[];
  durations.forEach(btn=>btn.setAttribute('aria-pressed',parseInt(btn.textContent)===seconds));
  $('words').replaceChildren();
  $('words').hidden=false;
  $('result').hidden=true;
  field.disabled=false;
  field.value='';
  $('hint').textContent='Start typing to begin the timer';
  $('reset').textContent='↻  Restart';
  appendWords(bank);
  cursor(); tick(); field.focus({preventScroll:true});
}
function tick(){
  if(finished) return;
  const elapsed=start===null?0:Math.min(seconds,(performance.now()-start)/1000);
  const wpm=Math.round(correct*12/Math.max(1,elapsed));
  const acc=attempts?Math.round(hits*100/attempts):100;
  $('time').textContent=Math.ceil(seconds-elapsed)+'s';
  $('bar').style.width=(1-elapsed/seconds)*100+'%';
  $('speed').textContent=wpm;
  $('accuracy').textContent=acc+'%';
  if(elapsed<seconds) return;
  finished=true; clearInterval(timer); field.disabled=true;
  $('words').hidden=true;
  $('result').hidden=false;
  $('result').innerHTML='Test complete<small>'+wpm+' WPM · '+acc+'% accuracy · '+correct+' correct characters</small>';
  $('hint').textContent=seconds+' second test finished';
  $('reset').textContent='Try again';
  rows.unshift({date:Date.now(),seconds,wpm,acc});
  rows.length=Math.min(rows.length,50);
  historyView(true);
}
function type(char){
  if(finished) return;
  if(start!==null && performance.now()-start>=seconds*1000){tick();return}
  if(char==='Backspace'){
    if(!pos) return;
    letters[pos].className='';
    if(letters[--pos].className==='good') correct--;
  } else {
    if(start===null){
      start=performance.now(); timer=setInterval(tick,80);
      $('hint').textContent='Use Backspace to correct a mistake';
    }
    attempts++;
    const match=char===target[pos];
    if(match){hits++;correct++}
    letters[pos++].className=match?'good':'bad';
    if(target.length-pos<150) appendWords(bank.map(()=>bank[Math.floor(Math.random()*bank.length)]));
  }
  cursor();tick();
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||finished) return;
  if(e.target.tagName==='BUTTON' && e.key===' ') return;
  if(e.key==='Backspace'||e.key.length===1){e.preventDefault();type(e.key)}
});
field.onbeforeinput=e=>{
  e.preventDefault();
  if(e.inputType==='deleteContentBackward') type('Backspace');
  else if(e.inputType==='insertText' && e.data?.length===1) type(e.data);
};
field.onpaste=field.ondrop=e=>e.preventDefault();
durations.forEach(btn=>btn.onclick=()=>{seconds=parseInt(btn.textContent);reset()});
$('reset').onclick=reset;
reset();
