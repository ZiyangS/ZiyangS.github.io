// Local teaching controls. No request is sent to a server.
window.setupTeaching=function(){
 const root=document.querySelector('.reveal');
 let sheet=null,figure=null,origin=null;
 function fit(){
  if(!sheet)return;
  const w=figure.offsetWidth,h=figure.offsetHeight;
  const k=Math.min((sheet.clientWidth-76)/w,(sheet.clientHeight-76)/h);
  figure.style.transform='translate('+((sheet.clientWidth-k*w)/2)+'px,'+((sheet.clientHeight-k*h)/2)+'px) scale('+k+')';
 }
 function close(){
  if(!sheet)return;
  sheet.remove();sheet=null;figure=null;
  if(origin&&origin.closest('section.present'))origin.focus({preventScroll:true});
  origin=null
 }
 function open(t){
  if(sheet)return;
  origin=t;sheet=document.createElement('div');sheet.className='zoom-screen';
  sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Enlarged figure');
  figure=t.cloneNode(true);figure.removeAttribute('role');figure.removeAttribute('tabindex');
  sheet.appendChild(figure);
  const b=document.createElement('button');
  b.className='dismiss';b.textContent='×';b.setAttribute('aria-label','Close enlarged figure');
  sheet.appendChild(b);root.appendChild(sheet);fit();b.focus({preventScroll:true});
  sheet.onclick=e=>{if(!e.target.closest('a'))close()}
 }
 for(const t of root.querySelectorAll('.slides .plate')){
  t.setAttribute('role','button');t.setAttribute('tabindex','0');
  t.setAttribute('aria-label','Enlarge figure on slide '+t.closest('section').dataset.page);
  t.onclick=e=>{if(!e.target.closest('a')&&!window.checkingSlides)open(t)}
 }
 window.addEventListener('resize',fit);
 Reveal.on('slidechanged',close);
 window.addEventListener('keydown',e=>{
  if(sheet&&['Escape','Enter',' ','o','O'].includes(e.key)){
   e.preventDefault();e.stopImmediatePropagation();close();return
  }
  if(!sheet&&e.target.matches?.('.slides .plate')&&['Enter',' '].includes(e.key)){
   e.preventDefault();e.stopImmediatePropagation();open(e.target)
  }
 },true);
 // Reveal's built-in speaker view uses HTTP origin checks. For a direct file
 // launch a separate notes window sharing this document's originating context.
 if(location.protocol!=='file:')return;
 let win=null;
 function render(){
  if(!win||win.closed)return;
  const doc=win.document,s=Reveal.getCurrentSlide(),next=s.nextElementSibling;
  doc.querySelector('small').textContent=document.title+'   ·   '+s.querySelector('.pg').textContent;
  doc.querySelector('h1').textContent=s.querySelector('h1,h2').textContent;
  const source=s.querySelector('aside.notes'),dest=doc.querySelector('article');
  dest.replaceChildren();
  if(source)for(const child of source.childNodes)dest.append(doc.importNode(child,true));
  else dest.textContent='No notes for this slide.';
  doc.querySelector('footer').textContent=next?'Next  ·  '+next.querySelector('h1,h2').textContent:'End of lecture';
  win.scrollTo(0,0)
 }
 function notes(){
  if(win&&!win.closed){render();win.focus();return}
  win=window.open('','_blank','popup,width=910,height=650');
  if(!win){alert('Allow the speaker window to open, then press S again.');return}
  const doc=win.document;doc.title='ZiyangSong_Ohio_Presentation_Style · Speaker notes';
  const style=doc.createElement('style');
  style.textContent='body{margin:5%;background:#fbfaf7;font:25px/1.65 Georgia,serif;color:#1f1e1b}small,footer{color:#4c5b66;font-size:17px}h1{color:#004d39;font-size:34px;line-height:1.2}article{margin-bottom:32px}footer{border-top:1px solid #00694e;padding:18px 0}math{font-family:"Cambria Math",math}button{font:20px Georgia;margin:4px 12px 0 0;padding:6px 18px;color:#004d39;background:#e5f3ed;border:1px solid #00694e;cursor:pointer}';
  doc.head.appendChild(style);
  doc.body.innerHTML='<small></small><h1></h1><article></article><footer></footer><button>← Previous</button><button>Next →</button>';
  const buttons=doc.querySelectorAll('button');
  buttons[0].onclick=()=>Reveal.prev();buttons[1].onclick=()=>Reveal.next();
  win.onkeydown=e=>{
   if(e.key==='ArrowRight')Reveal.next();
   if(e.key==='ArrowLeft')Reveal.prev();
   if(e.key==='Escape')win.close()
  };
  render()
 }
 Reveal.on('slidechanged',render);
 window.addEventListener('pagehide',()=>{if(win&&!win.closed)win.close()});
 window.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='s'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   e.preventDefault();e.stopImmediatePropagation();notes()
  }
 },true)
};
