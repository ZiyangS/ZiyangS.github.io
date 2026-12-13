
// Adapted from aquastar/talks overlap_check.js and orphan_check.js.
function collisions(){
  const sec=Reveal.getCurrentSlide();const vis=e=>{let x=e;while(x&&x!==sec){const cs=getComputedStyle(x);if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)<0.2)return false;x=x.parentElement;}return true;};
  const shrink=(r,d)=>({l:r.left+d,r:r.right-d,t:r.top+d,b:r.bottom-d});
  const T=[...sec.querySelectorAll('svg text,h1,h2,.sub,.ref,.pg,.mark,.cv-cap,.cv-kicker,.cv-author,p,li')].filter(e=>e.textContent.trim()&&vis(e)).map(e=>({e,r:shrink(e.getBoundingClientRect(),1.5),s:e.textContent.trim().slice(0,40)}));
  const hit=(a,b)=>a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b;const out=[];
  for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){if(T[i].e.contains(T[j].e)||T[j].e.contains(T[i].e))continue;if(hit(T[i].r,T[j].r))out.push('text/text: "'+T[i].s+'" x "'+T[j].s+'"');}
  const G=[...sec.querySelectorAll('svg line, svg path, svg polyline')].filter(e=>vis(e)&&e.getAttribute('stroke')&&e.getAttribute('stroke')!=='none'&&!e.closest('marker')&&!e.closest('defs'));
  for(const g of G){let len=0;try{len=g.getTotalLength();}catch(e){continue;}if(!len)continue;const m=g.getScreenCTM();if(!m)continue;
   const step=Math.max(2,len/300);for(const t of T){const r=t.r;if(!hit(shrink(g.getBoundingClientRect(),-1),r))continue;let crossed=false;
    for(let s=0;s<=len;s+=step){const q=g.getPointAtLength(s);const x=m.a*q.x+m.c*q.y+m.e,y=m.b*q.x+m.d*q.y+m.f;if(x>r.l+1&&x<r.r-1&&y>r.t+2&&y<r.b-2){crossed=true;break;}}
    if(crossed)out.push('line/text: <'+g.tagName+'> crosses "'+t.s+'"');}}
  // clipped: anything drawn past the edge of its own svg, or past the slide
  const slideR=sec.getBoundingClientRect();
  for(const svg of sec.querySelectorAll('svg')){if(!vis(svg)||svg.closest('foreignObject')||getComputedStyle(svg).overflow==='visible')continue;const R=svg.getBoundingClientRect();
   for(const e of svg.querySelectorAll('rect,line,path,circle,ellipse,text,image,polygon,polyline')){if(!vis(e)||e.closest('defs')||e.closest('marker'))continue;
    const r=e.getBoundingClientRect();if(!r.width&&!r.height)continue;const sw=parseFloat(getComputedStyle(e).strokeWidth)||0;
    if(r.left<R.left-1-sw/2||r.top<R.top-1-sw/2||r.right>R.right+1+sw/2||r.bottom>R.bottom+1+sw/2)out.push('clipped: <'+e.tagName+'> '+(e.textContent||'').trim().slice(0,30)+' runs past its svg');
    if(r.right>slideR.right+1||r.bottom>slideR.bottom+1)out.push('clipped: <'+e.tagName+'> '+(e.textContent||'').trim().slice(0,30)+' runs past the slide');}}
  
  const mark=sec.querySelector('.ohio');
  const items=[...sec.querySelectorAll('img,canvas,svg text,h1,h2,.sub,.ref,.mark,.pg,.cv-author,.cv-cap,p,li')];
  for(const el of items.filter(vis)){
    const r=el.getBoundingClientRect(), label=el.textContent.trim().slice(0,40)||el.tagName;
    if(r.left<slideR.left-1||r.top<slideR.top-1||r.right>slideR.right+1||r.bottom>slideR.bottom+1)
      out.push('slide overflow: '+label);
    if(el.clientWidth && el.scrollWidth>el.clientWidth+2 && el.matches('h1,h2,.sub,.ref,.cv-cap'))
      out.push('text overflow: '+label);
    if(mark && el!==mark && hit(shrink(mark.getBoundingClientRect(),1),shrink(r,1)) &&
       (!el.matches('h1,h2,.sub')||(()=>{const range=document.createRange();range.selectNodeContents(el);
          return [...range.getClientRects()].some(t=>hit(shrink(mark.getBoundingClientRect(),1),shrink(t,1)));})()))
      out.push('logo overlap: '+label);
    if(el.tagName==='IMG'&&!el.naturalWidth)out.push('broken image: '+el.alt);
  }
  for(const svg of sec.querySelectorAll('svg'))for(const el of svg.querySelectorAll('rect,line,path,circle,image,polygon,polyline')){
    if(!vis(el)||el.closest('defs'))continue;
    const r=el.getBoundingClientRect();
    if(r.left<slideR.left-1||r.top<slideR.top-1||r.right>slideR.right+1||r.bottom>slideR.bottom+1)
      out.push('graphic outside slide: '+el.tagName);
  }
  const body=sec.querySelector('.box,.titleblock');
  if(body&&(body.scrollHeight>body.clientHeight+2||body.scrollWidth>body.clientWidth+2))out.push('content overflows the teaching area');
  const head=sec.querySelector('h2'),sub=sec.querySelector('.sub');
  if(head&&sub&&sub.getBoundingClientRect().bottom>body.getBoundingClientRect().top+1)out.push('subtitle reaches content area');
  return [...new Set(out)];
}
function orphans(){
  const sec=Reveal.getCurrentSlide(),out=[];
  const els=[...sec.querySelectorAll('h1,h2,.sub,p,li,figcaption,.key,.tldr,div.side')].filter(e=>getComputedStyle(e).visibility==='visible'&&!e.closest('aside')&&!e.closest('.ref')&&e.getBoundingClientRect().height>0);
  for(const e of els){if(els.some(o=>o!==e&&e.contains(o)&&/^(P|LI|H2)$/.test(o.tagName)))continue;
   const words=[];const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let t;
   while(t=w.nextNode()){if(t.parentElement.closest('svg,button,.status'))continue;const re=/\S+/g;let m;while(m=re.exec(t.data)){const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);const b=r.getClientRects()[0];if(b)words.push({w:m[0],top:Math.round(b.top)})}}
   if(words.length<3||(e.tagName==='FIGCAPTION'&&e.querySelector('span')))continue;const lines=[];for(const x of words){const L=lines.find(l=>Math.abs(l.top-x.top)<6);if(L)L.n.push(x.w);else lines.push({top:x.top,n:[x.w]})}
   lines.sort((a,b)=>a.top-b.top);if(lines.length>1&&lines[lines.length-1].n.length===1)out.push(e.tagName+': "'+e.textContent.trim().replace(/\s+/g,' ').slice(0,70)+'" ends with "'+lines[lines.length-1].n[0]+'"')}
  
  return out;
}
async function checkSlides(){
  if(window.checkingSlides)return;
  window.checkingSlides=true;
  const orig=Reveal.getIndices(), results=[];
  const fast=new URLSearchParams(location.search).has('check');
  const settle=()=>new Promise(resolve=>setTimeout(resolve,fast?48:380));
  const report=document.createElement('pre');
  report.id='slide-check';
  report.style.cssText='position:fixed;right:12px;bottom:10px;z-index:999;background:white;color:#1F1E1B;padding:12px;max-height:45vh;overflow:auto;font:14px/1.5 monospace;white-space:pre-wrap;max-width:85vw';
  document.getElementById(report.id)?.remove();
  document.body.append(report);
  try {
    await document.fonts.ready;
    for(const [h,row] of Reveal.getHorizontalSlides().entries()){
      const subs=row.querySelectorAll(':scope > section');
      for(const [v,slide] of [...(subs.length?subs:[row])].entries()){
        Reveal.slide(h,v,-1);await settle();
        const count=new Set([...slide.querySelectorAll('.fragment')].map(e=>e.dataset.fragmentIndex)).size;
        for(let f=-1;f<count;f++){
          if(f>=0){Reveal.slide(h,v,f);await settle();}
          const pos=Reveal.getIndices();
          if(pos.h!==h||(pos.v||0)!==v||(pos.f??-1)!==f)throw Error('Cannot reach '+[h,v,f].join('/'));
          const issues=collisions().concat(orphans());
          if([...slide.querySelectorAll('.demo')].some(d=>!d.querySelector('canvas')))issues.push('missing canvas');
          const options=[...slide.querySelectorAll('button[data-i]')];
          if(slide.querySelector('.plot') && (options.length!==5 || options.some(b=>{
            const rect=b.getBoundingClientRect();
            return !rect.width || !rect.height || getComputedStyle(b).visibility!=='visible';
          })))issues.push('Interactive choices missing or hidden');
          results.push({h,v,f,issues});
          report.textContent='Checking slide '+(h+1)+' · '+results.length+' states';
        }
      }
    }
    const hits=results.flatMap(r=>r.issues.map(x=>[r.h+1,r.v,r.f].join('/')+' '+x));
    report.textContent=results.length+' states checked · '+hits.length+' findings\n'+hits.join('\n')+'\nClick to close';
    window.slideCheckResults=results;
    console.table(results);
  } catch(e) {report.textContent='Check failed: '+e.message;throw e;}
  finally {
    Reveal.slide(orig.h,orig.v||0,orig.f??-1);window.checkingSlides=false;
    report.onclick=()=>report.remove();
  }
}
window.addEventListener('keydown',e=>{
  if(e.shiftKey&&e.key.toLowerCase()==='c'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault();e.stopImmediatePropagation();checkSlides();
  }
},true);
