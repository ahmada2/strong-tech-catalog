'use strict';
const byId=id=>document.getElementById(id),stage=byId('stage'),number=byId('number');
const wide=matchMedia('(min-width: 860px)'), params=new URLSearchParams(location.hash.slice(1));
let lang=params.get('lang')==='en'?'en':'tr',page=toPage(params.get('page'));
const strings={
 tr:{contents:'Kategoriler',prev:'Önceki',next:'Sonraki',go:'Git',label:'Sayfa',status:'Sayfa',link:'Bağlantıyı aç',detail:'Ürünlere göz at',dst:'Sayfaya git'},
 en:{contents:'Categories',prev:'Previous',next:'Next',go:'Go',label:'Page',status:'Page',link:'Open link',detail:'View products',dst:'Go to page'}
};
function toPage(p){return Math.max(1,Math.min(53,parseInt(p,10)||1))}
function spread(){if(!wide.matches||page===1||page===53)return [page];const left=page-page%2;return [left,left+1]}
function show(flip=false){
 const dict=strings[lang], visible=spread();
 document.documentElement.lang=lang;
 for(const key of ['contents','prev','next','go'])byId(key).textContent=dict[key];
 byId('pageLabel').textContent=dict.label; number.value=page;
 for(const code of ['en','tr'])byId(code).setAttribute('aria-pressed',String(code===lang));
 byId('prev').disabled=visible[0]===1;byId('next').disabled=visible.at(-1)===53;
 stage.replaceChildren();stage.classList.toggle('spread',visible.length>1);
 for(const p of visible){
  const sheet=document.createElement('article');sheet.className='sheet'+(flip?' turn-in':'');sheet.id='page-'+p;
  const src=n=>'pages/'+lang+'/'+String(n).padStart(2,'0')+'.jpg';
  const image=new Image();image.src=src(p);image.alt=dict.label+' '+p;image.draggable=false;sheet.append(image);
  for(const mark of catalogData[lang][p-1]){
   const a=document.createElement('a');a.className='hot';const [x,y,w,h]=mark.box;
   Object.assign(a.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
   a.setAttribute('aria-label',mark.url?dict.link:mark.detail?dict.detail:dict.dst+' '+mark.page);
   if(mark.url){a.href=mark.url;if(mark.url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer';}}
   else{a.href='#lang='+lang+'&page='+mark.page;a.addEventListener('click',e=>{e.preventDefault();go(mark.page,mark.detail);});}
   sheet.append(a);
  }
  stage.append(sheet);
 }
 byId('status').textContent=dict.status+' '+visible.join('–')+' / 53';
}
function go(n,detail=false){
 const before=page;page=toPage(n);
 try{history.replaceState(null,'','#lang='+lang+'&page='+page);}catch{location.hash='lang='+lang+'&page='+page;}
 if(before!==page||!detail)show(before!==page);
 if(detail){
  const sheet=byId('page-'+page);
  if(sheet)window.scrollTo({top:window.scrollY+sheet.getBoundingClientRect().top+sheet.offsetHeight*.52-18,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 }else window.scrollTo(0,0);
}
function turn(delta){const v=spread();go(delta>0?v.at(-1)+1:v[0]-1)}
byId('prev').onclick=()=>turn(-1); byId('next').onclick=()=>turn(1); byId('contents').onclick=()=>go(2);
for(const code of ['en','tr'])byId(code).onclick=()=>{lang=code;go(page);};
byId('jump').onsubmit=e=>{e.preventDefault();go(number.value);};
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}});
let start=null;
stage.addEventListener('touchstart',e=>{start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
stage.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:-1);},{passive:true});
wide.addEventListener('change',()=>show());show();
