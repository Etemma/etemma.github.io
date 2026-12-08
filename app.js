const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
const fmt=v=>Math.abs(v)>=1000?Math.round(v).toLocaleString('en-GB'):+v.toFixed(3)+'';
const C=['var(--s1)','var(--s2)'];
function el(p,t,a={},text){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(text!=null)e.textContent=text;p.appendChild(e);return e}
function tip(node,text){const t=$('tip');node.addEventListener('pointermove',e=>{t.hidden=false;t.textContent=text;t.style.left=Math.min(e.clientX+12,innerWidth-t.offsetWidth-8)+'px';t.style.top=e.clientY+14+'px'});node.addEventListener('pointerleave',()=>t.hidden=true)}
function table(box,head,rows){const d=document.createElement('details');d.innerHTML='<summary>Show data</summary><div><table><tr>'+head.map(h=>`<th>${h}</th>`).join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(c=>`<td>${typeof c=='number'?fmt(c):c}</td>`).join('')+'</tr>').join('')+'</table></div>';box.appendChild(d)}
function legend(box,names){const d=document.createElement('div');d.className='legend';d.innerHTML=names.map((n,i)=>`<span><i style="background:${C[i]}"></i>${n}</span>`).join('');box.appendChild(d)}
// horizontal bars, handles negative values
function bars(id,rows,unit=''){const box=$(id);box.innerHTML='';const W=box.clientWidth||460,H=rows.length*30+4,L=Math.min(150,W*.36),R=64;
 const s=el(box,'svg',{viewBox:`0 0 ${W} ${H}`}),lo=Math.min(0,...rows.map(r=>r[1])),hi=Math.max(0,...rows.map(r=>r[1]));
 const x=v=>L+(v-lo)/(hi-lo||1)*(W-L-R);
 rows.forEach(([n,v],i)=>{const y=i*30+6;el(s,'text',{x:0,y:y+13},n.length>21?n.slice(0,20)+'…':n);
  const r=el(s,'rect',{x:Math.min(x(0),x(v)),y,width:Math.max(1,Math.abs(x(v)-x(0))),height:18,rx:4,fill:v<0?C[1]:C[0]});tip(r,`${n}: ${fmt(v)}${unit}`);
  el(s,'text',{x:Math.max(x(0),x(v))+6,y:y+13},fmt(v)+unit)});
 el(s,'line',{x1:x(0),x2:x(0),y1:0,y2:H,stroke:'var(--line)'});table(box,['Item','Value'],rows)}
function frame(id,xd,yd,xfmt=fmt,H=240){const box=$(id);box.innerHTML='';const W=box.clientWidth||460,L=52,B=22,s=el(box,'svg',{viewBox:`0 0 ${W} ${H}`});
 const x=v=>L+(v-xd[0])/(xd[1]-xd[0])*(W-L-10),y=v=>H-B-(v-yd[0])/(yd[1]-yd[0])*(H-B-8);
 for(let i=0;i<=4;i++){const v=yd[0]+(yd[1]-yd[0])*i/4;el(s,'line',{x1:L,x2:W-10,y1:y(v),y2:y(v),stroke:'var(--line)'});el(s,'text',{x:L-8,y:y(v)+4,'text-anchor':'end'},v>=1e6?(v/1e6).toFixed(1)+'m':v>=1e4||v<=-1e4?Math.round(v/1000)+'k':Math.round(v).toLocaleString('en-GB'))}
 const n=W<500?3:5;for(let i=0;i<=n;i++){const v=xd[0]+(xd[1]-xd[0])*i/n;el(s,'text',{x:x(v),y:H-5,'text-anchor':i==0?'start':i==n?'end':'middle'},xfmt(v))}
 return{box,s,x,y,W,H,L}}
function lines(id,series,names,labels,yd){const n=labels.length,max=Math.max(...series.flat()),min=Math.min(0,...series.flat());
 const f=frame(id,[0,n-1],yd||[min,max*1.05||1],v=>labels[Math.round(v)]);
 series.forEach((d,k)=>el(f.s,'path',{d:'M'+d.map((v,i)=>f.x(i)+','+f.y(v)).join('L'),fill:'none',stroke:C[k],'stroke-width':2,'stroke-linejoin':'round'}));
 const cross=el(f.s,'line',{y1:8,y2:f.H-22,stroke:'var(--mute)',visibility:'hidden'}),hit=el(f.s,'rect',{x:f.L,y:0,width:f.W-f.L-10,height:f.H,fill:'transparent'});
 const t=$('tip');hit.addEventListener('pointermove',e=>{const b=f.s.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round(((e.clientX-b.left)*f.W/b.width-f.L)/(f.W-f.L-10)*(n-1))));
  cross.setAttribute('x1',f.x(i));cross.setAttribute('x2',f.x(i));cross.setAttribute('visibility','visible');t.hidden=false;t.textContent=[labels[i],...series.map((d,k)=>`${names[k]}: ${fmt(d[i])}`)].join('\n');t.style.left=Math.min(e.clientX+12,innerWidth-t.offsetWidth-8)+'px';t.style.top=e.clientY+14+'px'});
 hit.addEventListener('pointerleave',()=>{t.hidden=true;cross.setAttribute('visibility','hidden')});
 if(names.length>1)legend(f.box,names);table(f.box,['',...names],labels.map((l,i)=>[l,...series.map(d=>d[i])]));return f}
function seg(id,opts,fn){const box=$(id);box.innerHTML='';opts.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.setAttribute('aria-pressed',i==0);b.onclick=()=>{[...box.children].forEach(c=>c.setAttribute('aria-pressed',c==b));fn(i)};box.appendChild(b)});fn(0)}
function slider(box,name,min,max,val,step,fn){const l=document.createElement('label');l.innerHTML=`<span>${name}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output>${val}</output>`;box.appendChild(l);const i=l.querySelector('input');i.oninput=()=>{l.querySelector('output').textContent=i.value;fn(+i.value)}}
const tiles=(id,a)=>$(id).innerHTML=a.map(([k,v])=>`<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('');
const load=n=>fetch(`data/${n}.json`).then(r=>{if(!r.ok)throw Error(n);return r.json()});
const fail=id=>()=>$(id).insertAdjacentHTML('afterbegin','<p>My dashboard could not load. Please refresh the page.</p>');

// fuel efficiency
function predict(M,car){const x=M.features.map(f=>{const[p,n]=f.split('__');if(p=='remainder')return Math.fround(car[n]);const i=n.lastIndexOf('_');return car[n.slice(0,i)]==+n.slice(i+1)?1:0});
 let sum=0;for(const[f,t,l,r,v]of M.trees){let i=0;while(l[i]!=-1)i=x[f[i]]<=t[i]?l[i]:r[i];sum+=v[i]}return sum/M.trees.length}
load('mpg').then(M=>{const car={cylinders:4,displacement:140,horsepower:90,weight:2600,acceleration:15.5,model_year:76,origin:1};let mark;
 const sc=frame('mpg-scatter',[1500,5200],[0,50]);M.cars.forEach(c=>tip(el(sc.s,'circle',{cx:sc.x(c[2]),cy:sc.y(c[1]),r:3.5,fill:'var(--dot)','fill-opacity':.7}),`${c[0]} (19${c[6]})\n${c[1]} MPG, ${c[2]} lb`));
 mark=el(sc.s,'circle',{r:8,fill:C[1],stroke:'var(--card)','stroke-width':2});
 const run=()=>{const p=predict(M,car);$('mpg-out').textContent=p.toFixed(1)+' MPG';mark.setAttribute('cx',sc.x(car.weight));mark.setAttribute('cy',sc.y(p))};
 const F=$('mpg-form');[['Weight (lb)','weight',1600,5100,10],['Displacement (cu in)','displacement',68,455,1],['Horsepower','horsepower',46,230,1],['Acceleration','acceleration',8,25,.5],['Model year (19xx)','model_year',70,82,1]].forEach(([n,k,a,b,s])=>slider(F,n,a,b,car[k],s,v=>{car[k]=v;run()}));
 [['Cylinders','cylinders',[[3,3],[4,4],[5,5],[6,6],[8,8]]],['Origin','origin',[[1,'USA'],[2,'Europe'],[3,'Japan']]]].forEach(([n,k,o])=>{const l=document.createElement('label');l.innerHTML=`<span>${n}</span><select>${o.map(([v,t])=>`<option value="${v}" ${v==car[k]?'selected':''}>${t}</option>`).join('')}</select>`;F.appendChild(l);l.querySelector('select').onchange=e=>{car[k]=+e.target.value;run()}});run();
 bars('mpg-bars',[['Baseline (mean)',6.645],['Linear regression',M.metrics['Linear regression'].mae],['Random forest',M.metrics['Random forest'].mae]]);
 const ap=frame('mpg-ap',[5,50],[5,50]);el(ap.s,'line',{x1:ap.x(5),y1:ap.y(5),x2:ap.x(50),y2:ap.y(50),stroke:'var(--mute)','stroke-dasharray':'4 4'});
 M.test.forEach(([a,p])=>tip(el(ap.s,'circle',{cx:ap.x(a),cy:ap.y(p),r:4,fill:C[0]}),`Actual ${a}\nPredicted ${p}`));table(ap.box,['Actual','Predicted'],M.test)}).catch(fail('mpg'));

// housing: figures as saved in the project notebook
bars('h-r2',[['Baseline',-0.0003],['Linear regression',0.601],['Random forest',0.196],['Tuned forest',0.8047]]);
seg('h-seg',['Untuned forest','Tuned forest'],i=>bars('h-gap',i?[['Training',0.908],['Unseen',0.805]]:[['Training',0.973],['Unseen',0.196]]));
bars('h-imp',[['Median income',.563],['Average occupancy',.136],['Longitude',.09],['Latitude',.086],['House age',.049],['Average rooms',.038],['Average bedrooms',.019],['Population',.019]]);

// bikes
load('bike').then(B=>{const hrs=[...Array(24).keys()].map(h=>String(h).padStart(2,'0')+':00');
 seg('b-seg',['Working days','Weekends and holidays'],i=>{const d=B.hours[i?0:1];lines('b-hours',[d.registered,d.casual],['Registered','Casual'],hrs)});
 seg('b-mseg',['Linear regression','Tuned random forest'],i=>lines('b-fc',[B.cnt.slice(B.split),i?B.rf:B.lr],['Actual','Predicted'],B.dates.slice(B.split)));
 bars('b-cv',B.cv.map((v,i)=>['Fold '+(i+1),v]))}).catch(fail('bike'));

// bank
load('bank').then(K=>{let model,thr=20,cost=1,value=10;const names=['Random forest','Logistic regression'];
 const net=([tp,fp])=>tp*value-(tp+fp)*cost;
 const show=()=>{const m=K.models[model],[tp,fp]=m.thr[thr],fn=K.pos-tp,tn=K.n-K.pos-fp,p=tp+fp?tp/(tp+fp):0,r=tp/K.pos,nets=m.thr.map(net),best=nets.indexOf(Math.max(...nets));
  tiles('k-tiles',[['Customers called',fmt(tp+fp)],['Precision',tp+fp?(p*100).toFixed(1)+'%':'n/a'],['Recall',(r*100).toFixed(1)+'%'],['F1 score',p+r?(2*p*r/(p+r)).toFixed(3):'0'],['Net value (units)',fmt(net(m.thr[thr]))],['Best threshold',(best/100).toFixed(2)]]);
  $('k-matrix').innerHTML=[['Called, subscribed',tp],['Called, did not',fp],['Not called, would have subscribed',fn],['Not called, would not',tn]].map(([a,b])=>`<div>${a}<b>${fmt(b)}</b></div>`).join('')};
 const chart=()=>lines('k-profit',[K.models[model].thr.map(net)],['Net value'],[...Array(101).keys()].map(i=>(i/100).toFixed(2)),(()=>{const a=K.models[model].thr.map(net);return[Math.min(0,...a),Math.max(1,...a)*1.05]})());
 const F=$('k-form');slider(F,'Threshold (%)',0,100,thr,1,v=>{thr=v;show()});slider(F,'Cost per call',1,10,cost,1,v=>{cost=v;show();chart()});slider(F,'Value per subscriber',1,50,value,1,v=>{value=v;show();chart()});
 seg('k-seg',names,i=>{model=names[i];show();chart()});
 const keys=['poutcome','month','job','education','housing','contact'],months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
 seg('k-rseg',['Previous outcome','Month','Job','Education','Housing loan','Contact type'],i=>{const r=[...K.rates[keys[i]]];i==1?r.sort((a,b)=>months.indexOf(a[0])-months.indexOf(b[0])):r.sort((a,b)=>b[2]-a[2]);bars('k-rates',r.map(a=>[a[0],a[2]]),'%')})}).catch(fail('bank'));

// retail
load('retail').then(R=>{const k=R.kpi;tiles('r-kpi',[['Revenue','£'+(k.revenue/1e6).toFixed(2)+'m'],['Orders',fmt(k.orders)],['Identified customers',fmt(k.customers)],['Units sold',(k.units/1e6).toFixed(2)+'m'],['Average order','£'+(k.revenue/k.orders).toFixed(2)]]);
 seg('r-seg',['Revenue (£)','Orders','Average order (£)'],i=>lines('r-month',[R.months.map(m=>i==0?m[1]:i==1?m[2]:+(m[1]/m[2]).toFixed(2))],[['Revenue','Orders','Average order'][i]],R.months.map(m=>m[0])));
 seg('r-sseg',['Revenue (£)','Customers'],i=>bars('r-segs',R.segments.map(s=>[s[0],s[i?1:2]])));
 seg('r-cseg',['All countries','Without the UK'],i=>bars('r-country',R.countries.slice(i,i+9).map(c=>[c[0]=='EIRE'?'Ireland':c[0],c[1]])));
 bars('r-prod',R.products);
 let n=20;const par=()=>{const f=lines('r-pareto',[R.pareto],['Revenue share %'],R.pareto.map((_,i)=>i+'%'),[0,100]);el(f.s,'circle',{cx:f.x(n),cy:f.y(R.pareto[n]),r:6,fill:C[1],stroke:'var(--card)','stroke-width':2});f.box.insertAdjacentHTML('afterbegin',`<p>I found that the top <b>${n}%</b> of items earn <b>${R.pareto[n]}%</b> of revenue.</p>`)};
 slider($('r-form'),'Top items (%)',1,100,n,1,v=>{n=v;par()});par()}).catch(fail('retail'));

'HeartDiseasePrediction BulldozerPricePrediction BreastCancerWisconsin HousePricingPrediction SpaceshipTitanic titanic MushroomClassification wine-quality Airquality-prediction weatherprediction mailSpamprediction energyEfficiency energyConsumptionprediction streDemandforecasting netflixClosingStock NeuralNet-from-scratch From-Perceptron-to-DeepNet'.split(' ').forEach(r=>$('archive').insertAdjacentHTML('beforeend',`<a href="https://github.com/Etemma/${r}">${r}</a>`));
