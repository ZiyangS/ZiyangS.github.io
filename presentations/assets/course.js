// Measure each slide at the native Reveal canvas size before projection.
// Slides remain real HTML, MathML, SVG and the original PPTX pictures.
(() => {
'use strict';
const all=(e,q)=>Array.from(e.querySelectorAll(q)), one=(e,q)=>e.querySelector(q);
const root=document.querySelector('.reveal'), slides=all(root,'.slides>section');
const params=new URLSearchParams(location.search);
const audit=params.has('audit') && location.hostname==='127.0.0.1';
const rect=e=>e.getBoundingClientRect();
function measure(s){
 const b=one(s,'.body');
 const h=one(s,'h2');
 if(!b){
  const title=one(s,'h1'), box=one(s,'.cv-left');
  for(let n=70;n>36;n-=2){title.style.fontSize=n+'px';if(box.offsetHeight<=545)break}
  box.style.top=Math.max(72,Math.min(122,(705-box.offsetHeight)/2))+'px';return
 }
 const range=document.createRange();range.selectNodeContents(h);
 const titleWidth=range.getBoundingClientRect().width;
 if(titleWidth>1070)h.style.setProperty('font-size',Math.min(40,Math.floor(40*1070/titleWidth))+'px','important');
 const copies=all(b,'.copy'),ps=all(b,'p'),panels=all(b,'.panel');
 const sparse=ps.length<=6 && b.textContent.length<425;
 const reading=b.classList.contains('reading'),side=b.classList.contains('side');
 if(reading && sparse && !/outline|agenda/i.test(h.textContent))b.classList.add('air');
 if(reading && /outline|agenda/i.test(h.textContent))b.classList.add('agenda');
 const inner=one(b,'.column');
 let target=0;const panelHeight=t=>+t.dataset.h*Math.min(1.04,1152/+t.dataset.w);
 if(side){
   let w=Math.max(485,Math.min(702,Math.round(1110-530*panels.at(-1).dataset.w/panels.at(-1).dataset.h)));
   (inner||copies[0]).style.width=w+'px';
   target=inner?Math.min(235,panelHeight(panels[0])):0
 }else if(panels.length){
   const heights=panels.map(panelHeight),sum=heights.reduce((v,h)=>v+h,0);
   target=Math.min(sum,Math.max(199,435-Math.min(235,Math.max(0,b.textContent.length-90)*.55)-Math.max(0,ps.length-2)*12));
   for(const [idx,p] of panels.entries())p.style.flexGrow=heights[idx]/sum
 }
 const limit=reading?(sparse?33:30):side?29:30;
 let sz=limit;
 if(copies.length){
  const maxH=b.clientHeight-(b.classList.contains('air')?38:0);
  for(;sz>=14;sz-=.5){
   const gap=sz<21?6:Math.round((reading?(sparse?25:18):side?15:12)*(sz/limit)**2);
   b.style.setProperty('--size',sz+'px');b.style.setProperty('--gap',gap+'px');
   const used=copies.map(c=>c.offsetHeight);
   const fitted=(reading||side||b.classList.contains('pair'))?Math.max(...used):used.reduce((a,h)=>a+h,0);
   const spacing=inner?20:b.classList.contains('stack')?18*(b.children.length-1):0;
   if(fitted+target*Math.min(1,sz/24)+spacing<=maxH+1 && copies.every(c=>c.scrollWidth<=c.clientWidth+1))break
  }
  for(const p of ps){
   const formulas=all(p,'math');
   if(!formulas.length)continue;
   for(const m of formulas){
    let w=rect(m).width;const max=p.clientWidth-parseFloat(getComputedStyle(p).paddingLeft)-2;
    if(w>max)m.style.fontSize=(parseFloat(getComputedStyle(m).fontSize)*max/w*.99)+'px'
   }
  }
 }
 for(const t of all(b,'.caption,.cell')){
  const q=t.parentElement;const cell=t.classList.contains('cell');
  const limitW=q.clientWidth-(cell?7:10),limitH=cell?q.closest('.grid').offsetHeight/q.closest('table').rows.length-2:q.clientHeight-2;
  let n=parseFloat(getComputedStyle(t).fontSize);
  if(cell)t.style.fontSize=Math.min(n,limitH*.65)+'px';
  while((t.offsetHeight>limitH+1||t.scrollWidth>limitW+2)&&n>10){n-=.5;t.style.fontSize=n+'px'}
 }
 for(const panel of panels){
  const w=+panel.dataset.w,h=+panel.dataset.h,plate=panel.firstElementChild;
  const scale=Math.min((panel.clientWidth-4)/w,(panel.clientHeight-4)/h,1.48);
  plate.style.transform='translate('+((panel.clientWidth-w*scale)/2)+'px,'+((panel.clientHeight-h*scale)/2)+'px) scale('+scale+')';
  panel.dataset.ratio=scale.toFixed(3)
 }
}
function auditSection(s){
 const r=rect(s), issues=[], outliers=[];
 const wire=e=>e.className?.baseVal||e.className||e.localName;
 const allContent=all(s,'h1,h2,.cv-author,.cv-kicker,.cv-logos img,.mark,.ohio,.ref,.pg,.copy p,.object,.caption,.grid table,math');
 for(const e of allContent){
  if(e.closest('aside'))continue;
  const t=rect(e);
  if(t.left<r.left-1||t.right>r.right+1||t.top<r.top-1||t.bottom>r.bottom+1)issues.push('page bounds '+wire(e));
  if(!e.matches('.object,.grid table,math') && e.clientWidth && e.scrollWidth>e.clientWidth+3)issues.push('text width '+wire(e));
  if(e.localName==='math'&&(!t.width||!t.height||e.namespaceURI!=='http://www.w3.org/1998/Math/MathML'))issues.push('formula');
 }
 for(const t of all(s,'img'))if(!t.naturalWidth)issues.push('image load');
 for(const t of all(s,'.panel')){
   const z=rect(t),p=rect(t.firstElementChild);
   if(p.height<5||p.width<5||p.height>z.height+2||p.width>z.width+2)issues.push('figure bounds');
 }
 const elems=all(s,'.copy p,.panel,h2,.pg,.ref,.mark,.ohio,.cv-author,.cv-kicker,.cv-logos img,h1');
 for(let i=0;i<elems.length;i++)for(let j=0;j<i;j++){
  if(elems[i].contains(elems[j])||elems[j].contains(elems[i]))continue;
  const a=rect(elems[i]),b=rect(elems[j]);
  if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1.5 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1.5)issues.push('overlap '+wire(elems[i])+' / '+wire(elems[j]))
 }
 const range=document.createRange();
 for(const p of all(s,'.copy p')){
   const a=rect(p);range.selectNodeContents(p);
   // PowerPoint often keeps a trailing space. Exclude invisible hanging whitespace only.
   const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
   let last=null,node;
   while(node=w.nextNode())if(node.data.trim())last=node;
   if(last&&!last.parentElement.closest('math')&&last.data.trimEnd().length<last.data.length)range.setEnd(last,last.data.trimEnd().length);
   const pieces=Array.from(range.getClientRects()).filter(v=>v.width>1);
   if(pieces.some(v=>v.right>r.right+2||v.left<r.left-2))issues.push('inline outside');
   if(pieces.some(v=>v.right>a.right+6||v.left<a.left-6))outliers.push('inline width');
 }
 return {page:+s.dataset.page,layout:one(s,'.body')?.className||'cover',font:parseFloat(getComputedStyle(one(s,'.copy')||s).fontSize),math:all(s,'math').length,images:all(s,'.image img').length,notes:!!one(s,'aside'),tables:all(s,'table').length,fig:all(s,'.panel').map(p=>+p.dataset.ratio),issues:[...new Set(issues)],review:[...new Set(outliers)]}
}
async function start(){
 document.body.classList.add('preparing');
 await Promise.all([document.fonts.load('29px et-book'),document.fonts.load('600 29px et-book'),document.fonts.load('italic 29px et-book')]);
 await document.fonts.ready;
 const stage=document.createElement('div');
 stage.className='slides';
 stage.style.cssText='display:block!important;position:fixed;top:0;left:0;transform:none!important;width:1280px;height:720px;visibility:hidden';
 root.appendChild(stage);
 const dest=root.querySelector('.slides'),rows=[];
 if(audit)await Promise.all(all(dest,'img').map(i=>i.decode().catch(()=>{})));
 for(const s of slides){
  stage.append(s);s.style.cssText='display:block;visibility:visible;opacity:1;width:1280px;height:720px;position:absolute';
  measure(s);
  if(audit)rows.push(auditSection(s));
  s.removeAttribute('style');dest.append(s)
 }
 stage.remove();
 await Reveal.initialize({width:1280,height:720,margin:.03,center:false,scrollActivationWidth:0,hash:true,fragmentInURL:true,overview:false,controls:false,progress:false,transition:audit||params.has('check')?'none':'fade',transitionSpeed:'fast',backgroundTransition:'none',plugins:[RevealNotes]});
 document.body.classList.remove('preparing');
 window.ohioAudit=auditSection;
 if(!audit)window.setupTeaching();

 if(audit){
  let n=0;
  for (const s of slides){
   Reveal.slide(n,0,-1);
   if(Reveal.getCurrentSlide()!==s)rows[n].issues.push('navigation');
   const extra=collisions().concat(orphans());
   rows[n].checker=extra;
   n++
  }
  Reveal.slide(0);window.parent.postMessage({deck:location.pathname,rows},location.origin);
 }else if(params.has('check'))await checkSlides()
}
start().catch(error=>{
 document.body.classList.remove('preparing');
 let msg=String(error)+' '+error.stack;document.body.textContent=msg;
 if(audit)window.parent.postMessage({deck:location.pathname,error:msg},location.origin)
})
})();
