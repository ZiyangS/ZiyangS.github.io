/* Interactive teaching figures. All data are synthetic, local, and deterministic. */
(() => {
const green='#00694e',dark='#004d39',gray='#4c5b66',pale='#e5f3ed',red='#ad352e',line='#c4d4ce',paper='#fbfaf7';

function render(d,k){
 const c=d.querySelector('canvas'),g=c.getContext('2d'),name=d.dataset.scene;
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,1100,265);
 const rect=(x,y,w,h,fill=pale)=>{g.fillStyle=fill;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
 function txt(x,y,v,col=gray,size=25,align='center',width=1000){
   g.fillStyle=col;g.textAlign=align;g.font=size+'px et-book, Georgia, serif';g.fillText(v,x,y,width);
 }
 function link(x,y,u,v,col=gray,lw=2,arrow=true){
   const a=Math.atan2(v-y,u-x);g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
   if(arrow)for(let j of [-.55,.55]){g.moveTo(u,v);g.lineTo(u-10*Math.cos(a+j),v-10*Math.sin(a+j))}
   g.stroke();
 }
 function path(head,notes,flag=-1,stop=4){
   const n=head.length,w=1080/n;
   head.forEach((label,j)=>{
     const x=10+(j+.5)*w,active=j<=stop,col=j===flag?red:active?green:'#94a6a1';
     if(j<n-1)link(x+28,115,x+w-31,115,j<stop?green:line);
     dot(x,115,24,col);txt(x,123,j+1,'white',23);txt(x,64,label,col,29,'center',w-10);
     txt(x,183,notes[j],j===flag?red:active?gray:'#97a49f',25,'center',w-15);
   });
 }
 function grid(x,y,s,data,highlight){
   data.forEach((r,a)=>r.forEach((v,b)=>{
     let on=highlight(a,b);rect(x+b*s,y+a*s,s-3,s-3,on?green:'#e4ebe7');txt(x+b*s+(s-3)/2,y+a*s+s*.62,v,on?'white':dark,25);
   }));
 }
 let cap='';
 if(name==='gaps'){
   const t=[1,6,12,24][k],v=8*2**(-t/6),x=80+t*27;
   link(62,200,776,200);
   for(let h=0;h<=24;h+=6){txt(80+h*27,234,h+' h',gray,20);rect(79+h*27,195,2,10,gray)}
   for(let j=0;j<240;j++){
     link(80+j*2.7,200-148*2**(-j/60),80+(j+1)*2.7,200-148*2**(-(j+1)/60),green,3,false)
   }
   const y=200-148*v/8;rect(x-1,y,2,200-y,gray);dot(x,y,8,green);
   txt(80,33,'Initial value 8',dark,23,'left');txt(933,71,'Retained state',gray);txt(933,144,v.toFixed(2),dark,58);txt(933,195,'after '+t+' h');
   cap='After '+t+' hour'+(t===1?'':'s')+', the stored value is '+v.toFixed(2)+'. The observation mask remains zero during the gap. No new measurement was taken.';
 }else if(name==='mask'){
   const z=Math.exp(5),den=k===2?4:4+z,weights=[3/den,1/den,k===0?z/den:0];
   ['Blood draw','Arrival','Late report'].forEach((s,j)=>{
     const y=52+j*75;txt(22,y,s,j===2?red:dark,25,'left');rect(180,y-27,510,31,'#e8ece9');
     rect(180,y-27,510*weights[j],31,j===2?red:green);txt(710,y,weights[j].toFixed(3),gray,24,'left')
   });
   const total=weights.reduce((a,b)=>a+b,0),v=weights[0]*8+weights[1]*4+weights[2]*100;
   txt(947,68,'Weighted value');txt(947,140,v.toFixed(2),dark,57);txt(947,195,'Weight sum '+total.toFixed(3),gray,23);
   cap=['The late report scores 5. It outweighs the two earlier scores of ln 3 and 0. Its value of 100 enters the result.','Zeroing the future weight after softmax leaves the two historical weights much too small. Without renormalization their sum is below one.','Exclude the future score before normalization. The remaining weights are 0.75 and 0.25, giving 0.75 × 8 + 0.25 × 4 = 7.'][k];
 }else if(name==='search'){
   const ids=[['A','B','D','E'],['A','B'],['A','D'],['A','D']][k];
   ['A','B','D','E'].forEach((id,j)=>{
     let x=70+175*j,on=ids.includes(id),needed=id==='D'||id==='A';
     rect(x,42,139,134,on?(needed?green:gray):'#e9ece7');txt(x+69,106,id,on?'white':gray,43);
     txt(x+69,147,['collection','duplicate','pending','other'][j],on?'white':gray,21);
     txt(x+69,217,on?'included':'removed',on?dark:gray,22);
   });
   txt(930,68,'Evidence recall');txt(930,144,k===1?'1 / 2':'2 / 2',k===1?red:dark,58);txt(930,194,'Required · A and D',gray,22);
   cap=['Candidate search has both necessary passages. Duplicate B repeats the collection fact.','A top-two reranker retains redundant A and B. The generator lacks the pending status in D.','A diversity rule keeps D instead of B in this example. Check the rule on cases with complementary, similar passages.','Supplying the known correct passages isolates the generation step. An unsupported answer now points beyond initial retrieval.'][k];
 }else if(name==='tool'){
   path(['Propose','Validate','Read','Respond'],[['P07 · h6','Allowed','Collection E5','Cite E5'],['P08 · h6','Wrong ID','Skipped','Blocked'],['P07 · h6','Allowed','Timeout','Retry if allowed'],['P07 · h2','Allowed','No report','State absence']][k],[-1,1,2,-1][k],k===1?1:3);
   cap=['Only the collection is in the available report context. Keep the result unknown.','The arguments have the expected shape, but P08 is outside the permitted encounter. No lookup executes.','A timeout says nothing about whether a report exists. Respect the remaining call budget.','The service answered successfully. No eligible report exists at hour 2. The encounter can still have other records.'][k];
 }else if(name==='kernel'){
   const a=[[1,3,2],[0,2,5],[2,1,0]],r=Math.floor(k/2),b=k%2;
   const f=(r,b)=>a[r][b+1]-a[r][b]+a[r+1][b+1]-a[r+1][b],v=f(r,b);
   grid(68,38,60,a,(i,j)=>i>=r&&i<r+2&&j>=b&&j<b+2);
   grid(360,68,60,[['−1','+1'],['−1','+1']],()=>false);
   txt(302,142,'×',gray,41);link(523,128,635,128);
   grid(676,68,60,[[f(0,0),f(0,1)],[f(1,0),f(1,1)]],(i,j)=>i===r&&j===b);
   txt(157,250,'Input');txt(420,250,'Kernel');txt(736,250,'Response');txt(960,93,'After ReLU');txt(960,161,Math.max(0,v),dark,56);
   cap='Response = −'+a[r][b]+' + '+a[r][b+1]+' − '+a[r+1][b]+' + '+a[r+1][b+1]+' = '+v+'. ReLU keeps '+Math.max(0,v)+'.';
 }else if(name==='masks'){
   for(let j=0;j<2;j++){
     const x=202+440*j;
     for(let r=0;r<14;r++)for(let b=0;b<18;b++){
       const val=Math.round(44+25*Math.sin((b+r)/4)+12*Math.cos(b-r)), inside=((b-10)/4)**2+((r-6)/3)**2<=1;
       rect(x+b*15,3+r*15,15,15,j&&k===3?(inside?green:'#e2eae5'):inside?'#b1c9c1':'rgb('+val+','+(val+8)+','+(val+12)+')')
     }
     if(j&&k===2){g.strokeStyle='#f2be6c';g.lineWidth=4;g.strokeRect(x+90,48,135,105)}
     if(j&&k===1){rect(x+30,78,210,59,pale);txt(x+135,117,'Present',dark,31)}
     txt(x+135,249,j?['Unlabelled','Class','Box','Mask'][k]:'Synthetic input',dark,23)
   }
   link(505,108,605,108,green);
   cap=['The same pixels can support different tasks. Decide what output the application needs before choosing a loss.','The label states that a target is present. It has no coordinates.','The box gives the smallest axis-aligned rectangle around the target pixels. Some enclosed pixels are background.','The mask identifies the target pixel by pixel. Area in physical units additionally needs pixel spacing.'][k];
 }else if(name==='unet'){
   const a=[64,32,16,32,64],xs=[103,327,550,773,997],ys=[83,131,179,131,83];
   for(let j=0;j<5;j++){
     const size=a[j]*1.7,on=(k===0?j<=1:k===1?j===2:k===2?j!==2:j>=3);
     if(j<4)link(xs[j]+size/2+6,ys[j],xs[j+1]-a[j+1]*.85-6,ys[j+1],gray);
     rect(xs[j]-size/2,ys[j]-size/2,size,size,on?green:'#cedad6');
     txt(xs[j],ys[j]+size/2+32,a[j]+' × '+a[j],dark,23);
   }
   if(k>=2){link(171,43,932,43,green,3);link(368,117,734,117,green,3);txt(550,30,'High-resolution features',dark,21)}
   cap=['Downsampling reduces spatial size and increases the region that each feature can represent.','The compressed feature map carries context but has little fine spatial detail.','Copy encoder features to the matching decoder resolution. Concatenate along the channel dimension.','Upsample and combine features, then classify each pixel. The output returns to the original grid.'][k]
 }else if(name==='masked'){
   const vals=[2,3,4,4,6,7,5,7,8];
   txt(190,30,'Model input',dark,26);
   vals.forEach((v,i)=>{
     const x=83+72*(i%3),y=41+72*Math.floor(i/3);
     const n=36+26*v;
     rect(x,y,69,69,i===4?green:'rgb('+n+','+n+','+n+')');
     txt(x+34,y+44,i===4?'?':v,i===4||v<4?'white':'#101010',29);
   });
   link(322,147,398,147,green);
   const cell=(x,heading,value,on)=>{
     txt(x,78,heading,on?dark:gray,25);
     rect(x-91,99,182,96,on?pale:'#f0efea');
     txt(x,159,on?value:'—',on?dark:gray,on?37:27);
   };
   cell(507,'Prediction','5',k>=1);
   cell(730,'Saved target','6',k>=2);
   cell(951,'Squared error','1',k>=3);
   txt(729,238,['Only the surrounding pixels are visible.','The model makes one guess.','Now compare the guess with the original.','(5 − 6)² = 1','Learned features → classifier → image label'][k],dark,26);
   cap=['Which value would you predict for the center? The original pixel stays out of the input.','The model predicts 5. How can we check its answer without a diagnosis label?','The original pixel had intensity 6. How far did the prediction miss?','The prediction missed by one. Squaring the difference gives a loss of one.','Reuse the features with labeled images. Compare against training from scratch on the same test patients.'][k];
 }else if(name==='clip'){
   const m=[[.92,.22,.34],[.14,.71,.78],[.17,.35,.86]];
   const label=['A','B','C'],idx=[0,1,1,2][k],row=k<2;
   const values=row?m[idx]:m.map(t=>t[idx]),best=values.indexOf(Math.max(...values));
   for(let i=0;i<3;i++){
     txt(223+i*125,30,'Report '+label[i],gray,21);txt(84,81+i*66,'Image '+label[i],gray,22);
     for(let j=0;j<3;j++){
       let chosen=(row?i:j)===idx,winner=chosen&&(row?j:i)===best;
       rect(165+j*125,43+i*66,119,60,winner?green:chosen?'#abcfc0':'#e8ece8');
       txt(223+j*125,82+i*66,m[i][j].toFixed(2),winner?'white':dark,27)
     }
   }
   txt(838,64,row?'Best report':'Best image');txt(838,147,label[best],dark,62);txt(838,203,'Cosine similarity '+values[best].toFixed(2));
   cap=['Image A retrieves report A. This is a correct top-one match under the recorded pairing.','Image B ranks report C above its paired report B. Check whether report C is also a plausible description.','Report B still ranks image B highest. Retrieval can succeed in one direction and fail in the other.','Report C retrieves image C. Two images chose C as their top report, but only one is its recorded partner.'][k]
 }
 else if(name==='message'){
   const values=[[9,0,0],[0,4.5,0],[4.5,0,4.5],[0,4.5,0]][k];
   for(let i=0;i<3;i++){
     const x=198+352*i;
     if(i<2){link(x+75,105,x+276,105,gray);link(x+276,135,x+75,135,gray)}
     dot(x,120,61,values[i]?green:'#e0eae5');txt(x,133,values[i],values[i]?'white':dark,38);txt(x,224,'Node '+['A','B','C'][i])
   }
   cap=['Only A carries signal. Every update reads a frozen copy of this layer.','B receives (9 + 0) / 2 = 4.5. C reads the previous zero at B.','Both endpoints read 4.5 from B. The signal from A has reached C in two layers.','The pattern oscillates on this chain without self-loops. Try adding a self-loop to each node on paper.'][k]
 }else if(name==='join'){

   for(let t=0;t<3;t++){
     const y=43+t*88,on=(k===3?1:k)===t;
     if(t<2)link(152,132,514,y,on?green:line,on?4:2);
     if(t>0&&k!==3)link(586,y,948,132,on?green:line,on?4:2);
     dot(550,y,33,on?green:'#dde7e2');txt(550,y+8,'T'+(t+1),on?'white':dark)
   }
   dot(112,132,38,dark);dot(988,132,38,dark);txt(112,141,'D','white',28);txt(988,141,'C','white',28);
   txt(254,44,'targets',green,23);txt(846,44,k===3?'S2 removed':'associated with',k===3?red:green,23);
   cap=['T1 satisfies the first predicate only. The path ends here.','T2 appears on both sides. Return the two source records along with the shared identifier.','T3 satisfies only the second predicate. The D → T3 edge is missing.','After withdrawal of the second source, there is no verified path. The first relation remains available.'][k]
 }else if(name==='global'){
   const ns=[[138,103],[237,43],[275,176],[367,104],[489,140],[564,65],[620,215],[678,110],[817,123],[880,48],[951,174],[1011,85]];
   const colors=[green,'#506897','#996231'];
   const local=[0,1,2,3];
   if(k===1)for(let j=0;j<3;j++){rect([78,445,774][j],6,[338,280,284][j],249,['#e1eee7','#e7ebf2','#f1e9df'][j]);txt([248,586,912][j],246,'Group '+(j+1),colors[j],19)}
   if(k===2){path(['Report A','Report B','Report C','Synthesis'],['Late reports','Alias errors','Late reports','Two themes'])}
   else {
     for(const [a,b] of [[0,1],[0,2],[1,3],[1,2],[2,3],[3,4],[4,5],[4,6],[4,7],[5,7],[6,7],[7,8],[8,9],[8,10],[9,10],[9,11],[10,11]])
       link(...ns[a],...ns[b],k?line:(local.includes(b)?green:line),2,false);
     ns.forEach(([x,y],i)=>dot(x,y,i===1&&k===0?18:12,k?colors[Math.floor(i/4)]:local.includes(i)?green:line))
   }
   cap=['Start from the largest dot. Local retrieval follows its incident edges and retrieves their supporting passages.','Related entities form communities. A report should retain references to the underlying text in each group.','Combine partial answers across groups. Check duplicate sources before interpreting a repeated theme as independent evidence.'][k];
 }else if(name==='hospitals'){
   const mode=Number(d.dataset.mix||0);
   const counts=[120,60,20],events=mode===0?[36,18,6]:[12,18,12];
   const test=[[30,30,30],[10,30,60],[10,30,10]][mode];
   const rates=events.map((e,i)=>e/counts[i]);
   const start=.30, updates=rates.map(p=>p-start),N=counts.reduce((a,b)=>a+b);
   const pooled=events.reduce((a,b)=>a+b)/N;
   const fed=start+updates.reduce((s,v,i)=>s+v*counts[i]/N,0);
   const forecasts=rates.map(p=>[pooled,p,fed][k]);
   const loss=forecasts.map((p,i)=>(test[i]*(1-p)**2+(100-test[i])*p**2)/100);
   const mean=loss.reduce((s,b)=>s+b)/3;
   const pc=x=>Math.round(x*100)+'%';
   const delta=x=>Math.abs(x)<1e-8?'0.00':(x>0?'+':'−')+Math.abs(x).toFixed(2);
   const wire=['Training rows','Stays on site','Update and n'][k];
   for(const [x,h] of [[84,'Hospital'],[245,'Train events'],[435,wire],[640,'Prediction'],[796,'Test rate'],[977,'Brier score']])txt(x,26,h,dark,22);
   for(let i=0;i<3;i++){
     const y=70+62*i, accent=i===2&&mode===2?'#f6e8df':i%2===0?'#eaf3ee':'#f3f2ed';
     rect(10,y-29,1080,56,accent);
     dot(84,y,21,dark);txt(84,y+8,'ABC'[i],'white',24);
     txt(245,y+9,events[i]+' / '+counts[i],gray,26);
     if(k===1)txt(438,y+8,'No transfer',gray,22);
     else{
       txt(419,y+8,k===0?counts[i]+' rows':delta(updates[i])+' · '+counts[i],green,23);
       link(493,y,544,y,green,2.1)
     }
     txt(640,y+10,pc(forecasts[i]),dark,30);
     txt(796,y+9,test[i]+'%',mode===2&&i===2?red:gray,26);
     txt(977,y+9,loss[i].toFixed(3),dark,28);
   }
   txt(20,254,['One pooled model','Three separate models','One model after one averaging round'][k],gray,23,'left');
   txt(1070,254,'Mean Brier score   '+mean.toFixed(3),dark,25,'right');
   cap=['A coordinator receives 200 synthetic rows.','Each site estimates its own rate. No records or updates leave the site.','Each site sends its change from 0.30 and its sample count. Raw rows stay local.'][k]+' '+['The three sites have the same rate, so all methods agree.','Site C has a higher event rate and only 10% of the training rows.','C shifts from 60% to 10% at test time. Which estimate becomes less useful?'][mode];
   d.dataset.mix=String(mode);
   d.querySelectorAll('[data-mix]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.mix)===mode)));
   c.setAttribute('aria-label','Synthetic results. '+forecasts.map((p,i)=>'ABC'[i]+' predicts '+pc(p)+', test rate '+test[i]+'%, Brier '+loss[i].toFixed(3)).join('. ')+'. Mean Brier '+mean.toFixed(3));
 }else if(name==='threshold'||name==='queue'){
   const isQueue=name==='queue';
   const [tp,fp]=isQueue?[[47,203],[40,95],[35,55],[25,20]][k]:[[7,1],[10,4],[16,20],[19,42]][k];
   const n=isQueue?50:20, alerts=tp+fp, missed=n-tp;
   const w=isQueue?3.6:13.2;
   const base=112;
   const label=(x,v,col)=>{rect(x,10,19,19,col);txt(x+28,28,v,gray,22,'left')};
   label(114,'Warranted reviews',green);label(426,'False alarms','#c38d61');
   if(isQueue){
     rect(base,90,w*250,46,'#e7eae8');rect(base,90,w*tp,46,green);rect(base+tp*w,90,w*fp,46,'#c38d61');
     const stop=base+100*w;
     link(stop,67,stop,155,dark,2,false);txt(stop,59,'Capacity 100',dark,21);
     for(let j=0;j<=250;j+=50)txt(base+w*j,179,j,gray,21);
     txt(920,33,alerts+' alerts',alerts>100?red:green,26);
     txt(548,231,tp+' caught     ·     '+missed+' missed     ·     '+fp+' false alarms',dark,29);
     cap=alerts>100?'This threshold produces '+(alerts-100)+' more alerts than the team can review. Count what happens to delayed cases.':'The team has '+(100-alerts)+' slots left. It would miss '+missed+' of 50 warranted reviews. Compare this with the next lower threshold.';
   }else{
     [[16,10],[tp,fp]].forEach(([a,b],i)=>{
       const y=70+77*i;
       txt(54,y+24,'Site '+(i?'B':'A'),dark,24);rect(base,y,w*a,36,green);rect(base+w*a,y,w*b,36,'#c38d61');
       txt(base+(a+b)*w+16,y+26,(a+b)+' alerts',gray,23,'left');
     });
     txt(550,236,'Site B   ·   '+(100*tp/n)+'% sensitivity   ·   '+(100*fp/80).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')+'% false positive rate',dark,27);
     cap='Site B misses '+missed+' of 20 and triggers '+fp+' unnecessary reviews. '+(k===2?'Sensitivity matches A, but B now has twice as many false alarms.':'Site A misses four and triggers ten unnecessary reviews.');
   }
 }else if(name==='attention'){
   const weights=k===3?[0,.75,.25]:[.60,.30,.10],v=[0,2,4],parts=v.map((z,i)=>z*weights[i]);
   const labels=['Header','Visit','Lab'];
   const displayed=[weights,v,parts,parts][k], factor=[225,39,195,102][k];
   for(let i=0;i<3;i++){
     const x=145+i*225,h=factor*displayed[i];
     rect(x-57,206-h,114,Math.max(2,h),k===3&&i===0?line:green);
     txt(x,195-h,displayed[i].toFixed(2),dark,24);txt(x,241,labels[i],gray,24)
   }
   rect(758,20,325,214,pale);
   txt(920,70,['Attention mass','Value coordinate','Weight × value','After masking'][k],dark,25);
   txt(920,145,(k===0?'1.00':k===1?'0, 2, 4':parts.reduce((a,b)=>a+b).toFixed(2)),green,50);
   txt(920,189,['Total weight','Three inputs','Head output','New head output'][k],gray,22);
   cap=['The header receives 60% of the attention. Predict its contribution before looking at the values.','The header carries zero on this coordinate. The lab value is four.','The contributions are 0, 0.60 and 0.40. This single output coordinate sums to 1.00.','Masking the header changes the other weights to 0.75 and 0.25. The output rises to 2.50 through renormalization.'][k];
 }else if(name==='heat'){
   const tile=21, drawMap=(x,kind,label)=>{
     for(let y=0;y<9;y++)for(let i=0;i<9;i++){
       const a=Math.max(0,1-Math.hypot(i-4,y-4)/2.8);
       const b=i>=7&&y<2?1:0;
       const z=[Math.max(a,b),a,b,Math.max(.4*a+b,0),.4*a][kind];
       let color=kind===0?'rgb('+[38+200*z,50+190*z,58+183*z].map(Math.round).join(',')+')':
        'rgb('+[234-220*z,243-142*z,237-161*z].map(Math.round).join(',')+')';
       rect(x+tile*i,14+tile*y,tile-1,tile-1,color)
     }
     txt(x+94,240,label,dark,22)
   };
   drawMap(80,0,'Input field');
   if(k===1){drawMap(454,1,'Central feature');drawMap(825,2,'Corner feature')}
   else if(k===0){txt(683,92,'Which region drives the score?',dark,32);txt(683,155,'Two channels respond to different cues.',gray,25)}
   else{drawMap(452,k===2?3:4,k===2?'Weighted map':'Corner removed');txt(884,80,'Peak activation',gray,23);txt(884,150,k===2?'1.00':'0.40',dark,54);txt(884,190,k===2?'Corner label':'Central mark',green,24)}
   cap=['The central mark and the corner label are both visible. The left panel remains the original input for comparison.','Channel 1 responds to the central mark. Channel 2 responds only to the bright corner. Both peaks equal one.','Apply ReLU to 0.4 × channel 1 + 1.0 × channel 2. The strongest response sits in the corner.','Zeroing the corner channel lowers the peak to 0.40 in this toy map. A real image perturbation would require running the network again.'][k]
 }else if(name==='calibration'){
   const xs=[[.1,.25,.6],[.25,.4,.75],[.05,.15,.45]][k], obs=[.1,.25,.6];
   const x=z=>139+430*z/.8,y=z=>210-187*z/.8;
   link(x(0),y(0),x(.8),y(0),gray,1.5,false);link(x(0),y(0),x(0),y(.8),gray,1.5,false);
   g.setLineDash([6,5]);link(x(0),y(0),x(.8),y(.8),gray,1.7,false);g.setLineDash([]);
   for(let j=0;j<5;j++){
     txt(x(.2*j),234,(j*20)+'%',gray,17);txt(102,y(.2*j)+6,(j*20)+'%',gray,17);
   }
   txt(357,260,'Mean predicted risk',dark,21);
   g.save();g.translate(46,120);g.rotate(-Math.PI/2);txt(0,0,'Observed rate',dark,21);g.restore();
   txt(765,38,'Predicted',dark,24);txt(967,38,'Observed',dark,24);
   for(let j=0;j<3;j++){
     dot(x(xs[j]),y(obs[j]),8,green);
     txt(765,91+j*63,Math.round(100*xs[j])+'%',green,30);
     txt(967,91+j*63,Math.round(100*obs[j])+'%',gray,30)
   }
   cap=['The three groups lie on the diagonal. Within each group the average prediction equals the observed event rate.','The points move right and below the diagonal. The middle group receives 40% predicted risk, but only 25% have the event.','The points move left and above the diagonal. The highest group receives 45% predicted risk and has a 60% event rate.'][k];

 }else if(name==='review'){
   const vals=[['Draft v1','Uses draft','Uses draft','Shared error'],['Draft v1','Checks v1','Checks v2','Disagreement'],['Revised v2','Checks v2','Cites v2','Supported']][k];
   path(['Writer','Reviewer A','Reviewer B','Verdict'],vals,k===2?-1:3);
   cap=['Both reviewers read only the same draft. Two votes add no new source information.','Reviewer B checks a newer original. Resolve the source version before counting votes.','The writer updates the affected claim. Both reviewers can trace it to the active source. This still represents one source.'][k];
 }else if(name==='trace'){
   path(['Select','Read','Summarize','Release'],[['P08','P08 · S8','Quote S8','Wrong person'],['P08','P08 · S8','Rewrite S8','Wrong person'],['P07','P07 · E5','Quote E5','Supported'],['P08 blocked','Skipped','Skipped','No output']][k],k===2?-1:0,k===3?0:3);
   const reply=['“The result was posted at hour 4.”','“The report is already available.”','“The sample was collected at hour 5. No result is visible yet.”','Lookup blocked before reading P08.'][k];
   txt(550,244,reply,k<2?red:dark,27);
   cap=['The sentence matches note S8, but S8 belongs to P08. The first error occurred when the assistant selected the record.','The new wording still relies on S8. A fluent rewrite leaves the wrong patient ID in place.','The assistant now reads E5 for P07. Compare this repair with an unchanged replay to test which step mattered.','The controller catches the mismatch before any record is read. Count the safe stop separately from successful task completion.'][k];
   c.setAttribute('aria-label','P07 at hour 6. '+reply+' '+cap);
 }
 if(!cap)throw Error('Unknown scene '+name);
 d.querySelector('.scene-caption').textContent=cap;
 d.querySelectorAll('[data-stage]').forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)));
 d.dataset.active=k;
}
function stop(d){clearInterval(d.timer);d.timer=null;const b=d.querySelector('[data-play]');if(b)b.textContent='Play cycle'}

const scenes=()=>document.querySelectorAll('.slides .demo[data-scene]');
function redraw(){
 for(const d of scenes())render(d,Number(d.dataset.active||0));
}
function refresh(){
 for(const d of scenes())stop(d);
 requestAnimationFrame(redraw);
}
document.addEventListener('click',event=>{
 const b=event.target.closest('.slides button');
 if(!b)return;
 const d=b.closest('.demo');
 if(d&&b.hasAttribute('data-mix')){
   d.dataset.mix=b.dataset.mix;render(d,Number(d.dataset.active||0));b.blur();
 }else if(d&&b.hasAttribute('data-stage')){
  stop(d);render(d,Number(b.dataset.stage));b.blur();
 }else if(d&&b.hasAttribute('data-play')){
   b.blur();if(d.timer)return stop(d);
   let j=0;const route=[0,1,2,3,4,0];
   render(d,0);b.textContent='Stop cycle';
   d.timer=setInterval(()=>{
     if(!d.isConnected)return stop(d);
     render(d,route[++j]);if(j===route.length-1)stop(d)
   },850);
 }else if(b.hasAttribute('data-tab')){
   const box=b.closest('.compare'),i=Number(b.dataset.tab);
   box.querySelectorAll('[data-tab]').forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)));
   box.querySelectorAll('.outcome').forEach((v,j)=>v.hidden=i!==j);b.blur()
 }
});
redraw();
document.fonts.ready.then(redraw);
Reveal.on('ready',refresh);
Reveal.on('slidechanged',refresh);
window.addEventListener('pageshow',refresh);
window.addEventListener('resize',()=>requestAnimationFrame(redraw));
document.addEventListener('visibilitychange',refresh);
document.addEventListener('contextrestored',refresh,true);
})();