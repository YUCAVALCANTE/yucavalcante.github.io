// Quadro do Entrelinha: o nome em cápsulas, os fios e o Bandeira andando entre as duas linhas.
const cenaEntrelinha=(()=>{
const T='#1d2038',L='#e8691b',V='#d8443c',A='#2f3f8f',R='#6a4490',S='#e9c79a',C='#f4f2ec';
const P=(a,r,o)=>[o[0]+r*Math.cos(a*Math.PI/180),o[1]+r*Math.sin(a*Math.PI/180)];
const f=n=>(+n).toFixed(1), pt=p=>f(p[0])+' '+f(p[1]);
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
const ramp=(cs,k)=>{const x=k*(cs.length-1),i=Math.min(cs.length-2,Math.floor(x));return mix(cs[i],cs[i+1],x-i)};
const grad=(id,x1,y1,x2,y2,...st)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map((c,i)=>`<stop offset="${i/(st.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const olho=(x,y,r,a=0,fech)=>fech?`<path d="M${x-r*1.3} ${y}q${r*1.3} ${r*1.5} ${r*2.6} 0" fill="none" stroke="${C}" stroke-width="${r*.5}" stroke-linecap="round"/>`:`<circle cx="${x}" cy="${y}" r="${r*1.75}" fill="${C}"/><circle cx="${x+r*.45*Math.cos(a)}" cy="${y+r*.45*Math.sin(a)}" r="${r}" fill="${T}"/>`;

function leque(O,contorno,cs,n,w=1.5,fundo=.9){
  let h='';const pts=[];for(let i=0;i<=n;i++)pts.push(contorno(i/n));
  for(let i=0;i<n;i++)h+=`<path d="M${pt(O)}L${pt(pts[i])}L${pt(pts[i+1])}Z" fill="${ramp(cs,i/n)}" opacity="${fundo}"/>`;
  for(let i=0;i<=n;i++)h+=`<path d="M${pt(O)}L${pt(pts[i])}" stroke="${i%3?mix(ramp(cs,i/n),T,.45):C}" stroke-width="${i%3?w*.5:w*.55}" opacity="${i%3?.8:.75}"/>`;
  return h}


const linha=(d,op=.45,w=1.1)=>`<path d="${d}" fill="none" stroke="${T}" stroke-width="${w}" opacity="${op}"/>`;
const circ=(x,y,r,op,w)=>linha(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`,op,w);
const gira=(g,x,y)=>`transform="rotate(${g||0} ${x} ${y})"`;


const BOTAO=[404,296];
const cordao=g=>{const p=rot([464,262],g||0,[372,240]),q=BOTAO,m=[(p[0]+q[0])/2+8,Math.max(p[1],q[1])+34];return`M${pt(p)}Q${pt(m)} ${pt(q)}`};
const CORD=g=>`<path class="bd-cordao" d="${cordao(g)}" fill="none" stroke="${S}" stroke-width="4" stroke-linecap="round"/><circle cx="${BOTAO[0]}" cy="${BOTAO[1]}" r="7" fill="${S}"/>`;
const cartola=`<g transform="translate(438 165) rotate(20) scale(1.14)"><path d="M-27 -4L-31 -74Q0 -82 31 -74L27 -4Z" fill="${T}" stroke="${C}" stroke-width="5" stroke-linejoin="round"/><path d="M-28 -12L-29 -28Q0 -22 29 -28L28 -12Q0 -6 -28 -12Z" fill="${L}"/><path d="M-50 -7Q0 9 50 -7Q56 -2 48 4Q0 20 -48 4Q-56 -2 -50 -7Z" fill="${T}" stroke="${C}" stroke-width="5" stroke-linejoin="round"/></g>`;
const monoculo=(a,k=1)=>`<g transform="translate(476 236) scale(${k})"><circle r="26" fill="${C}"/><path d="M-17 -3A17 17 0 0 1 -4 -17" fill="none" stroke="${S}" stroke-width="4" stroke-linecap="round"/><circle class="bd-iris" cx="${f(7*Math.cos(a))}" cy="${f(7*Math.sin(a))}" r="10.500" fill="${T}"/><circle r="26" fill="none" stroke="${T}" stroke-width="9"/><circle r="26" fill="none" stroke="${S}" stroke-width="5"/></g>`;
function tamandua(o={}){
  const id=o.id||'t',D=[232,218],chao=402,g=o.cabeca||0;
  const a0=o.a0??132,a1=o.a1??194,R0=o.r||292;
  const cont=k=>{const p=P(a0+(a1-a0)*k,R0*(1-.22*Math.max(0,(k-.72)/.28)**2),D);if(p[1]>chao&&!o.solto){const q=(chao-D[1])/(p[1]-D[1]);p[0]=D[0]+(p[0]-D[0])*q;p[1]=chao}return p};
  const pele=`url(#${id}c)`,cab=x=>`<g class="bd-cab"><g class="bd-gira" ${gira(g,372,240)}>${x}</g></g>`;
  const perna=(n,x)=>`<g class="bd-p${n}">${x}</g>`;
  return `<defs>${grad(id+'c',130,170,660,370,'#f0a04a',L,V,V,L,S)}</defs>
  ${o.icone?'':`<g class="bd-rab">${leque(D,cont,[T,A,R,V],o.n||54)}</g>`
   +perna(1,`<path d="M256 290C266 340 268 366 266 402H302C309 402 309 390 298 386C297 356 300 330 312 290Z" fill="${T}"/>`)
   +perna(2,`<path d="M392 280C396 330 402 350 400 402H452C454 392 448 384 440 382C440 340 446 310 440 276Z" fill="${T}"/>`)}
  ${o.icone?`<path d="M250 152H372L470 300C444 350 436 420 436 540H200Z" fill="${pele}"/>`:''}
  ${cab(`<path d="M340 160L372 152C424 152 452 180 480 212C528 268 610 330 668 366A9.5 9.5 0 0 1 659 383C590 366 520 336 470 318C430 304 400 330 350 330Z" fill="${pele}"/>
   ${linha('M500 262C560 298 620 344 662 374')}<circle cx="663" cy="374.500" r="${o.icone?12:9.5}" fill="${T}"/>`)}
  ${o.icone?'':`<path d="M142 246A94 94 0 0 1 236 152H372A88 88 0 0 1 372 328H236C184 328 142 296 142 246Z" fill="${pele}"/>`
   +perna(3,`<path d="M144 262C150 326 183 346 190 400H244C244 362 256 338 284 327L290 262Z" fill="${pele}"/><path d="M186.500 402.500C186.500 394 185 388 182.500 379H246C259 384 263 392 260 402.500Z" fill="${T}"/>`)
   +perna(4,`<path d="M318 262C322 320 326 350 318 402H392C398 402 398 390 386 384C388 340 392 310 392 262Z" fill="${S}"/><path d="M323 340C323 350 323 356 322 364H387C388 354 390 346 392 338Z" fill="${T}"/><path d="M320 384C320 390 319 396 318 402H392C398 402 398 390 386 384Z" fill="${T}"/>`)}
  <path d="M206 158L443 292C430 316 404 329 372 328L344 328C300 280 246 214 206 158Z" fill="${T}" stroke="${C}" stroke-width="7" stroke-linejoin="round"/>
  ${o.icone?'':circ(236,246,60)+linha('M236 152V246H142')}
  ${cab(`<path d="M394 190C358 182 340 146 350 112C386 120 408 154 394 190Z" fill="${T}" stroke="${C}" stroke-width="5" stroke-linejoin="round"/>${cartola}${monoculo(o.olhar??.7,o.olho||1)}`)}
  ${o.icone?'':o.junto?cab('').replace('></g></g>',` fill="none"></g>${CORD(0)}</g>`):CORD(g)}`;
}

const rot=(p,g,o)=>{const a=g*Math.PI/180,x=p[0]-o[0],y=p[1]-o[1];return[o[0]+x*Math.cos(a)-y*Math.sin(a),o[1]+x*Math.sin(a)+y*Math.cos(a)]};

const W=1240,H=846,B0=346,B1=500,r=37;
const COR=[['#ffb13b','#f0552f'],['#f0552f','#c22f6d'],['#c22f6d','#7a4fd0'],['#ffd08a','#f58a2a'],['#7a4fd0','#3f86e8'],['#3f86e8','#35c0c8']];
// cada letra: traços em coordenadas do centro da cápsula, na caixa 0..1
const G={
 E:[[0,0,0,1],[0,0,1,0],[0,.5,.8,.5],[0,1,1,1]],
 N:[[0,0,0,1],[0,0,1,1],[1,0,1,1]],
 T:[[.5,0,.5,1],[0,0,1,0]],
 R:[[0,0,0,1],'b',[.45,.52,1,1]],
 L:[[0,0,0,1],[0,1,1,1]],
 I:[[0,0,0,1]],
 H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],
 A:[[0,1,.5,0],[.5,0,1,1],[.2,.66,.8,.66]]};
const CS={E:[0,1,3,2],N:[4,1,5],T:[2,3],R:[4,0,1],L:[5,3],I:[1],H:[0,4,2],A:[1,3,4]};
const linhas=[['ENTRE',58,214],['LINHA',60+B1-26,214]];
const letras=[];
linhas.forEach(([p,y,h],li)=>{const tot=W-2*68,gap=40,ni=[...p].filter(c=>c!='I').length,w=(tot-(p.length-1)*gap-(p.length-ni)*2*r)/ni;let x=68;
 for(const c of p){const l=c=='I'?2*r:w;letras.push({c,x:x+r,y:y+r-20,w:l-2*r,h:h,li,i:letras.length});x+=l+gap}});
letras.forEach(l=>{l.cx=l.x+l.w/2;l.cy=l.y+l.h/2;
 l.t=G[l.c].map((s,k)=>{const cor=COR[(CS[l.c][k]+(l.li&&l.c=='N'?2:0)+l.i)%6];
  if(s=='b'){const R=l.h*.26,x2=l.x+l.w-R*.95;return{d:`M${l.x} ${l.y}H${f(x2)}A${f(R)} ${f(R)} 0 0 1 ${f(x2)} ${f(l.y+2*R)}H${l.x}`,cor,p:[l.x,l.y,l.x+l.w,l.y+R],L:2*(x2-l.x)+Math.PI*R}}
  const p=[l.x+s[0]*l.w,l.y+s[1]*l.h,l.x+s[2]*l.w,l.y+s[3]*l.h];
  return{d:`M${f(p[0])} ${f(p[1])}L${f(p[2])} ${f(p[3])}`,cor,p,L:Math.hypot(p[2]-p[0],p[3]-p[1])}})});
const M='#1c1d58',PAPEL='#f3e9d6';
return fig=>{
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.setAttribute('aria-hidden','true');
 let defs='',tr='',fin='';
 letras.forEach(l=>{tr+=`<g class="en-l">`;l.t.forEach((t,k)=>{const id=`en${l.i}_${k}`;
   defs+=`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x1="${f(t.p[0])}" y1="${f(t.p[1])}" x2="${f(t.p[2])}" y2="${f(t.p[3])}"><stop stop-color="${t.cor[0]}"/><stop offset="1" stop-color="${t.cor[1]}"/></linearGradient>`;
   tr+=`<path class="en-t" d="${t.d}" stroke="url(#${id})"/>`});
  tr+='</g>';
  l.t.forEach(t=>{const[a,b,c,d]=t.p;fin+=`<path d="${t.d}"/><circle cx="${f(a)}" cy="${f(b)}" r="${r*.62}"/><circle cx="${f(c)}" cy="${f(d)}" r="${r*.62}"/>`})});
 s.innerHTML=`<defs>${defs}<clipPath id="en-b"><path d="M0 ${B0}H${W}V${B1}H0Z"/></clipPath><clipPath id="en-f"><path d="M0 0H${W}V${B0}H0ZM0 ${B1}H${W}V${H}H0Z"/></clipPath></defs>
 <rect width="${W}" height="${H}" fill="${M}"/><g class="en-fu" fill="none" stroke="#5b5fd0" stroke-width="1.1" opacity=".55"></g>
 <rect y="${B0}" width="${W}" height="${B1-B0}" fill="${PAPEL}"/>
 <g fill="none" stroke-width="${2*r}" stroke-linecap="round" stroke-linejoin="round" opacity="1">${tr}</g>
 <g fill="none" stroke="${M}" stroke-width="1" opacity=".5">${fin}</g>
 <g class="en-le" fill="none" stroke="#fff6e2" stroke-width="1.3"></g>
 <g clip-path="url(#en-f)"><path class="en-o1" fill="none" stroke="#fff6e2" stroke-width="1.5"/></g>
 <g clip-path="url(#en-b)"><path class="en-o2" fill="none" stroke="${M}" stroke-width="1.2" opacity=".75"/></g>
 <g clip-path="url(#en-b)"><path class="en-fi" fill="none" stroke="#d8443c" stroke-width="5" stroke-linecap="round"/><g class="en-pi" fill="#e8691b"></g></g><g class="en-bi">${tamandua({id:'enb',a0:150,a1:222,r:250,solto:1,n:34})}</g>`;
 fig.append(s);
 const q=x=>s.querySelector(x),qa=x=>[...s.querySelectorAll(x)];
 const gl=qa('.en-l'),tt=gl.map(g=>[...g.children]),gr=letras.map(l=>l.t.map((t,k)=>q(`#en${l.i}_${k}`))),bi=q('.en-bi'),gira=qa('.bd-gira'),rab=q('.bd-rab'),cd=q('.bd-cordao'),iris=q('.bd-iris'),pes=[1,2,3,4].map(i=>q('.bd-p'+i)),PV=[[284,300],[420,290],[216,275],[356,275]],le=q('.en-le'),fu=q('.en-fu'),o1=q('.en-o1'),o2=q('.en-o2'),fi=q('.en-fi'),pi=q('.en-pi');for(let i=0;i<34;i++)pi.innerHTML+=`<circle cx="${60+i*35}" cy="${B1-22-(i%2?0:9)-(i%5==2?5:0)}" r="${[6,4.6,5.4][i%3]}"/>`;const pts=[...pi.children];
 const e=.365,by=B1-10-402*e,ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 // paradas: letras de cima e de baixo, na ordem da leitura
 const alvo=[0,5,1,2,7,3,8,4].map(i=>letras[i]);
 const xb=l=>l.li?l.cx-600*e:l.cx-575*e;
 const passos=[];let tt0=0,ox=-900*e;
 alvo.forEach(l=>{const x=Math.max(ox,xb(l),12),d=Math.max(.35,(x-ox)/150);passos.push({t:tt0,d,x0:ox,x1:x,l});tt0+=d+1.9;ox=x});
 passos.push({t:tt0,d:(W+300-ox)/210,x0:ox,x1:W+300,l:null});const ciclo=tt0+(W+300-ox)/210+.6;
 let ang=0;
 // t em segundos desde que entrou na tela; ini=true desenha o quadro parado
 const quadro=(t,dt,parado)=>{
  const ent=parado?9:t;
  // letras: entram traço a traço, o degradê corre por dentro delas
  const tb=Math.max(0,parado?PARADO:t-1.6)%ciclo;let k=0;while(k<passos.length-1&&tb>=passos[k+1].t)k++;
  const P0=passos[k],u=(tb-P0.t)/P0.d,x=P0.x0+(P0.x1-P0.x0)*ss(u),anda=u<1?Math.sin(Math.PI*Math.min(1,u))*.9+.1:0,ol=P0.l?ss((tb-P0.t-P0.d)/.4)*(1-ss((tb-P0.t-P0.d-1.45)/.4)):0;
  letras.forEach((l,i)=>{const abre=P0.l===l?ol:0;
   l.t.forEach((c,j)=>{const z=ss((ent-i*.09-j*.13)/.7),n=tt[i][j];
    if(z<1||n.dataset.z!=='1'){n.setAttribute('stroke-dasharray',`${f(c.L*z)} ${f(c.L+400)}`);n.style.opacity=z?.94:0;n.dataset.z=z<1?'0':'1';if(z>=1)n.removeAttribute('stroke-dasharray')}
    const g=gr[i][j],v=c.L*.9*Math.sin(t*.5+i*.8+j*1.7),ux=(c.p[2]-c.p[0])/(Math.hypot(c.p[2]-c.p[0],c.p[3]-c.p[1])||1),uy=(c.p[3]-c.p[1])/(Math.hypot(c.p[2]-c.p[0],c.p[3]-c.p[1])||1);
    g.setAttribute('gradientTransform',`translate(${f(ux*v)} ${f(uy*v)})`);
    const a=(j-(l.t.length-1)/2)*7*abre;n.setAttribute('transform',abre?`rotate(${f(a)} ${f(l.cx)} ${f(l.cy)})`:'')});
  });
  // fios dentro das letras: de uma ponta até o outro traço, varrendo
  let h='';letras.forEach((l,i)=>{if(l.t.length<2)return;const z=ss((ent-1-i*.09)/.8);if(!z)return;const a=l.t[0].p,b=l.t[l.t.length-1].p,o=l.c=='A'?[a[2],a[3]]:l.c=='R'?[a[0],a[3]]:'ENHL'.includes(l.c)?[a[0],a[1]]:[a[0],a[3]],m=.5+.5*Math.sin(t*.7+i);
   for(let j=0;j<=15;j++){const w=j/15*(.55+.45*m)*z;h+=`M${f(o[0])} ${f(o[1])}L${f(b[0]+(b[2]-b[0])*w)} ${f(b[1]+(b[3]-b[1])*w)}`}});
  le.innerHTML=`<path d="${h}" opacity=".62"/>`;
  // fundo: leques largos que respiram
  let hf='';[[0,0,1],[W,B0,-1],[0,H,1],[W,B1,-1]].forEach(([x0,y0,s0],i)=>{for(let j=0;j<=26;j++){const x1=s0>0?j/26*W*(.75+.2*Math.sin(t*.25+i)):W-j/26*W*(.75+.2*Math.sin(t*.25+i));const y1=[B0,0,B1,H][i];hf+=`M${x0} ${y0}L${f(x1)} ${y1}`}});
  fu.innerHTML=`<path d="${hf}"/>`;
  // o bicho
  const fuc=x+rot([668,379],ang,[372,240])[0]*e,fim=k==passos.length-1?ss((u-.45)/.5):0;pts.forEach((p,i)=>{const X=60+i*35,z=ss((ent-1-i*.03)/.4)*(k==passos.length-1&&u>.5?ss((u-.5)/.4-i*.01+.2):ss((X-fuc+6)/26));p.setAttribute('opacity',f(z))});
  let hv='';const xr=x+140*e,x00=xr*fim;for(let X=x00;X<xr;X+=14)hv+=(hv?'L':'M')+f(X)+' '+f(B1-16-7*Math.sin(X/46)*Math.min(1,(xr-X)/60));fi.setAttribute('d',hv);
  const l=P0.l,ps=x/e/26,O0=[476,236],mira=l?Math.max(-44,Math.min(6,Math.atan2(l.cy-(by+240*e),l.cx-(x+372*e))*180/Math.PI-24.5)):-4,quer=mira*Math.max(ol,.12)+(anda?3*Math.sin(t*5):0);
  ang=parado?mira*ol:ang+(quer-ang)*(1-Math.exp(-dt/.13));
  bi.setAttribute('transform',`translate(${f(x)} ${f(by-Math.abs(Math.sin(ps))*2.2*anda)}) scale(${e})`);
  gira.forEach(g=>g.setAttribute('transform',`rotate(${f(ang)} 372 240)`));cd.setAttribute('d',cordao(ang));
  rab.setAttribute('transform',`rotate(${f(8*Math.sin(t*2.3)+10*ol)} 232 218)`);
  pes.forEach((p,i)=>p.setAttribute('transform',`rotate(${f(13*anda*Math.sin(ps+[Math.PI,0,0,Math.PI][i]))} ${PV[i]})`));
  const o=rot(O0,ang,[372,240]),O=[x+o[0]*e,by+o[1]*e];
  if(l){const a=Math.atan2(l.cy-O[1],l.cx-O[0])-ang*Math.PI/180;iris.setAttribute('cx',f(8*Math.cos(a)));iris.setAttribute('cy',f(8*Math.sin(a)))}
  let d='';if(ol>.01){const y=l.li?l.y:l.y+l.h,xa=l.x,xz=l.x+l.w;for(let j=0;j<=28;j++){const X=xa+(xz-xa)*(.5+(j/28-.5)*ol),Y=y;d+=`M${f(O[0])} ${f(O[1])}L${f(O[0]+(X-O[0])*ol)} ${f(O[1]+(Y-O[1])*ol)}`}}
  o1.setAttribute('d',d);o2.setAttribute('d',d);
 };
 const PARADO=passos[3].t+passos[3].d+.9;
 return quadro;
}})();
// Quadro do Respingo: o nome bordado, o vinho que se espalha no linho e a Nair no prato.
const cenaRespingo=(()=>{
const W=1240,H=846,CEL='3ffe07fffc0ff81fff0,3fff87fffc3ffe1fffc,3fffc7fffc7fff1fffe,3f1fc7f000fc1f9f87f,3f07c7f000fc1f9f83f,3f07c7f000fc1f9f83f,3f07e7f000fc1f9f83f,3f07e7f000fc1f9f83f,3f07e7f000fc0f1f83f,3f07c7f000ff001f83f,3f07c7fff87ff81f83f,3f1fc7fff83ffe1f87f,3fffc7fff80fff1fffe,3fff87f000003f9fffc,3ffe07f0007c1f9fff8,3f3f07f000fc1f9f800,3f3f07f000fc1f9f800,3f1f07f000fc1f9f800,3f1f87f000fc1f9f800,3f1f87f000fc1f9f800,3f0fc7fffc7fff1f800,3f0fc7fffc3ffe1f800,3f07e7fffc0ff81f800,0,0,1fc07f07c0ff800000,1fc07f07c3ffe00000,1fc07f87c7fff00000,1fc07f87cfc3f00000,1fc07fc7cfc1f80000,1fc07fc7cfc1f80000,1fc07fc7cfc1f80000,1fc07fe7cfc1f80000,1fc07fe7cfc1f00000,1fc07ff7cfc0000000,1fc07ff7cfc0000000,1fc07dffcfc0000000,1fc07dffcfc7f80000,1fc07dffcfc7f80000,1fc07cffcfc7f80000,1fc07cffcfc1f80000,1fc07c7fcfc1f80000,1fc07c7fcfc1f80000,1fc07c7fcfc1f80000,1fc07c3fcfc1f80000,1fc07c3fc7fff00000,1fc07c1fc3ffe00000,1fc07c1fc0ff800000'.split(',');
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D pano,cel;uniform float sew,fade,tm,px;uniform vec4 g[6];
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void main(){
 vec2 p=v*vec2(1240.,846.);vec3 c=texture2D(pano,v).rgb;
 float an=.0383972;vec2 q=p-vec2(620.,423.);q=vec2(q.x*cos(an)-q.y*sin(an),q.x*sin(an)+q.y*cos(an))+vec2(620.,423.);
 float dentro=smoothstep(51.,53.,q.x)*smoothstep(807.,805.,q.y);float U=14.5;if(q.y>54.+24.5*U)q.x+=3.*U;vec2 gr=(q-vec2(112.,54.))/U,ci=floor(gr),f=fract(gr);
 
 // vinho: gotas que crescem e se juntam, com a borda mordida pela trama
 float nn=fb(p*.011+3.)-.5,nf=fb(p*.05)-.5,sd=1e4;
 for(int i=0;i<6;i++){float R=g[i].z;if(R>1.){float d=length(p-g[i].xy)-R*(1.+.95*nn+.16*nf);float k=46.,hh=clamp(.5+.5*(sd-d)/k,0.,1.);sd=mix(sd,d,hh)-k*hh*(1.-hh);}}
 float w=smoothstep(3.,-3.,sd)*dentro*fade,borda=exp(-pow((sd+5.)/8.,2.))+.55*exp(-max(-sd,0.)/42.);
 float tom=.86+.3*fb(p*.006+9.+tm*.02)-.24*borda;
 vec3 vinho=c*c*vec3(.52,.072,.205)*1.06*tom+vec3(.02,0.,.012);
 float halo=exp(-max(sd,0.)/11.)*.22*dentro*fade;
 vec3 base=mix(c*(1.-halo*vec3(.25,.9,.7)),vinho,w);
 // ponto cruz
 if(ci.x>=0.&&ci.y>=0.&&ci.x<74.&&ci.y<48.){
  float tem=texture2D(cel,(ci+.5)/vec2(74.,48.)).r;float li=floor(ci.y/25.),co=floor(ci.x/19.),k=li*4.+co;
  vec2 lc=ci-vec2(co*19.,li*25.);float od=k*.6+lc.y/23.*2.2+lc.x/17.*.09;float s=clamp((sew-od)*9.,0.,2.);
  if(tem>.5&&s>0.){
   vec2 j=(vec2(h(ci+1.),h(ci+7.))-.5)*.07;vec2 z=f+j;float aa=px/U;
   float d1=seg(z,vec2(.12),mix(vec2(.12),vec2(.88),min(s,1.))),d2=s>1.?seg(z,vec2(.12,.88),mix(vec2(.12,.88),vec2(.88,.12),s-1.)):9.;
   float sb=seg(z-vec2(.06,.1),vec2(.12),vec2(.88));sb=min(sb,seg(z-vec2(.06,.1),vec2(.12,.88),vec2(.88,.12)));
   base*=1.-.42*smoothstep(.3,.12,sb)*min(s,1.);
   vec3 A;if(k<.5)A=vec3(.50,.06,.20);else if(k<1.5)A=vec3(.66,.09,.24);else if(k<2.5)A=vec3(.86,.25,.31);else if(k<3.5)A=vec3(.90,.45,.20);else if(k<4.5)A=vec3(.88,.62,.13);else if(k<5.5)A=vec3(.36,.45,.15);else A=vec3(.10,.38,.27);
   vec3 B=mix(vec3(1.,.95,.84),vec3(1.,.80,.60),.75*h(vec2(k,3.)));
   vec3 L=mix(A,B,w);float t=.93+.14*h(ci+3.);
   float a1=smoothstep(.235+aa,.235-aa,d1),a2=smoothstep(.235+aa,.235-aa,d2);
   float r1=sqrt(max(0.,1.-pow(d1/.235,2.))),r2=sqrt(max(0.,1.-pow(d2/.235,2.)));
   float to1=.9+.12*sin((z.x-z.y)*3.+(z.x+z.y)*42.),to2=.9+.12*sin((z.x+z.y)*3.+(z.x-z.y)*42.);
   base=mix(base,L*t*(.55+.36*r1)*to1,a1);base=mix(base,L*t*(.74+.4*r2)*to2+.05*r2*r2,a2);
  }}
 gl_FragColor=vec4(base,1.);}`;
// gotas: x, y, raio, instante da queda, duração do espalhar
const GOTAS=[[60,790,330,0,5],[500,690,165,1.3,4.6],[1130,170,235,3.1,4.6],[1170,690,190,1.9,4.6],[925,30,95,4.2,4],[690,428,46,4.9,3]];
const BORDA=5.4,CICLO=19;
const taca=`<g class="re-ta"><defs><radialGradient id="reV" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#4a0a22"/><stop offset=".62" stop-color="#6a1030"/><stop offset=".9" stop-color="#99244a"/><stop offset="1" stop-color="#c04a68"/></radialGradient><radialGradient id="reS"><stop offset=".55" stop-color="#2a0810" stop-opacity=".5"/><stop offset="1" stop-color="#2a0810" stop-opacity="0"/></radialGradient><radialGradient id="reG"><stop offset=".72" stop-color="#fff" stop-opacity="0"/><stop offset=".88" stop-color="#eadfd4" stop-opacity=".4"/><stop offset=".96" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></radialGradient></defs>
<ellipse cx="16" cy="22" rx="150" ry="146" fill="url(#reS)"/><circle r="118" fill="url(#reG)"/><g class="re-li"><circle r="97" fill="url(#reV)"/><path d="M-70-26a74 74 0 0 1 52-48" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".45"/><path d="M68 30a74 74 0 0 1-24 30" fill="none" stroke="#ffd9e0" stroke-width="6" stroke-linecap="round" opacity=".4"/><circle class="re-on" r="1" fill="none" stroke="#f3a9bb" stroke-width="3"/></g><circle r="117" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="3"/><path d="M-106-38a113 113 0 0 1 56-63" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".95"/></g>`;
// a Nair no lugar do O
const OX=1048,OY=578,OR=160;
return (fig,pasta)=>{
 const pr=document.createElementNS('http://www.w3.org/2000/svg','svg');pr.setAttribute('viewBox',`0 0 ${W} ${H}`);pr.setAttribute('aria-hidden','true');
 pr.innerHTML=`<defs><clipPath id="reC"><circle r="${OR-22}"/></clipPath><radialGradient id="reP"><stop offset=".84" stop-color="#fffaf0"/><stop offset=".87" stop-color="#e2d6c4"/><stop offset=".9" stop-color="#fffdf7"/><stop offset="1" stop-color="#efe5d4"/></radialGradient></defs>
 <g class="re-go">${GOTAS.map(()=>'<g opacity="0"><ellipse class="s" rx="13" ry="13" fill="#2a0810" opacity=".35"/><circle class="b" r="13" fill="#7d1434"/><circle class="c" r="4" cx="-4" cy="-4" fill="#f5b6c4"/></g>').join('')}</g>
 <g transform="translate(${OX} ${OY})"><circle cx="8" cy="12" r="${OR+7}" fill="url(#reS)"/><circle r="${OR}" fill="url(#reP)"/><circle r="${OR-7}" fill="none" stroke="#1f7a55" stroke-width="5"/><g class="re-na" clip-path="url(#reC)"></g></g>
 <g transform="translate(28 780)">${taca}</g>`;
 const cv=document.createElement('canvas'),na=pr.querySelector('.re-na'),l=(OR-22)*2.06;
 const caras=[0,1,2,3,4,5].map(i=>{const a=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const[k,z]of Object.entries({x:-l/2,y:-l/2+2,width:l,height:l,viewBox:`${i*340} 0 340 340`,opacity:i?0:1}))a.setAttribute(k,z);a.innerHTML=`<image href="${pasta}respingo-nair.webp" width="2040" height="340"/>`;na.append(a);return a});
 const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});
 fig.append(cv,pr);
 const gs=[...pr.querySelectorAll('.re-go>g')],ta=pr.querySelector('.re-ta'),onda=pr.querySelector('.re-on'),li=pr.querySelector('.re-li');
 const cl=x=>Math.max(0,Math.min(1,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)};
 let U=null,pronto=false;
 if(gl)try{
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const pg=gl.createProgram();gl.attachShader(pg,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error('link');gl.useProgram(pg);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pg,0,'a');const al=gl.getAttribLocation(pg,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
  const loc=n=>gl.getUniformLocation(pg,n);U={sew:loc('sew'),fade:loc('fade'),tm:loc('tm'),px:loc('px'),g:loc('g')};
  const tex=(u,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,u?gl.NEAREST:gl.LINEAR);f()};
  const b=new Uint8Array(74*48);CEL.forEach((r,y)=>BigInt('0x'+r).toString(2).padStart(74,'0').split('').forEach((v,x)=>b[y*74+x]=v*255));
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);tex(1,()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,74,48,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,b));gl.uniform1i(loc('cel'),1);gl.uniform1i(loc('pano'),0);
  const im=new Image;im.onload=()=>{tex(0,()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im));pronto=true};im.src=pasta+'respingo-pano.webp';
 }catch(e){U=null}
 if(!U)cv.remove();
 cv.addEventListener('webglcontextlost',()=>{U=null;cv.remove()});
 const quadro=(t,dt,parado)=>{
  const tb=parado?11:Math.max(0,t-BORDA)%CICLO,ini=parado||t>=BORDA,seca=ini?1-ss((tb-15.4)/2.6):0,d=[];
  GOTAS.forEach((g,i)=>{const a=tb-g[3]-.9,z=cl(a/g[4]);d.push(g[0],g[1],ini&&a>0?g[2]*(1-Math.pow(1-z,4))*(1+.02*Math.sin(t*.6+i)):0,0);
   const c=(tb-g[3])/.9,el=gs[i],on=ini&&!parado&&c>0&&c<1;el.setAttribute('opacity',on?cl(c*6):0);
   if(on){const q=1-c*c,e=1+q*2.6;el.children[0].setAttribute('transform',`translate(${g[0]+q*46} ${g[1]+q*64}) scale(${1+q*.9})`);el.children[0].setAttribute('opacity',.12+.3*c);el.children[1].setAttribute('transform',`translate(${g[0]} ${g[1]}) scale(${e})`);el.children[2].setAttribute('transform',`translate(${g[0]} ${g[1]}) scale(${e})`)}});
  if(U&&pronto){const k=Math.min(1600,Math.round(fig.clientWidth*Math.min(devicePixelRatio||1,2))),kh=Math.round(k*H/W);if(cv.width!==k){cv.width=k;cv.height=kh}gl.viewport(0,0,k,kh);
   gl.uniform1f(U.sew,parado?99:t*1.35);gl.uniform1f(U.fade,seca);gl.uniform1f(U.tm,t);gl.uniform1f(U.px,W/k);gl.uniform4fv(U.g,new Float32Array(d));gl.drawArrays(gl.TRIANGLES,0,3);cv.style.opacity=1}
  // a Nair: olá, surpresa com a primeira gota, desconfiada, pensando, sorri e brinda
  const F=!ini?[[0,0]]:[[0,0],[1,2],[3.6,3],[6.4,5],[9,1],[12,4],[15.6,0]];let q=0;while(q<F.length-1&&tb>=F[q+1][0])q++;const cara=parado?1:F[q][1],pul=parado?0:Math.exp(-(tb-F[q][0])*5)*Math.sin((tb-F[q][0])*16);
  caras.forEach((c,i)=>c.setAttribute('opacity',i===cara?1:0));na.setAttribute('transform',`rotate(${f1(2.2*Math.sin(t*.9))}) scale(${(1+.05*pul).toFixed(3)})`);
  // a taça balança e a superfície ondula
  const b=Math.sin(t*1.1);ta.setAttribute('transform',`translate(${f1(b*3)} ${f1(Math.cos(t*.9)*2)})`);li.setAttribute('transform',`translate(${f1(b*4)} ${f1(Math.cos(t*1.1)*3)})`);const o=(t%2.6)/2.6;onda.setAttribute('r',f1(8+o*86));onda.setAttribute('opacity',f1((1-o)*.7));
 };
 quadro.pronto=()=>pronto||!U;return quadro}
})();
const f1=n=>n.toFixed(2);
// Liga as cenas quando o quadro chega perto da tela e só anima o que está visível.
(()=>{
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const monta=(sel,criar)=>{
  const fig=document.querySelector(sel+' figure');if(!fig)return;let q=null,vis=false,t=0,ant=0,raf=0;
  const passo=ms=>{raf=0;if(!vis)return;const dt=Math.min(.05,(ms-ant)/1000||.016);ant=ms;if(!q.pronto||q.pronto()){t+=dt;q(t,dt,false)}raf=requestAnimationFrame(passo)};
  new IntersectionObserver((e,o)=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();q=criar(fig);q(0,0,false);
   const abre=()=>{fig.classList.add('viva');q(0,0,false);
    new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;if(vis&&!raf){ant=performance.now();raf=requestAnimationFrame(passo)}},{threshold:.2}).observe(fig)};
   const espera=()=>!q.pronto||q.pronto()?abre():setTimeout(espera,60);espera();
  },{rootMargin:'900px 0px'}).observe(fig)};
 monta('.q-entrelinha',cenaEntrelinha);monta('.q-respingo',f=>cenaRespingo(f,'img/'));
})();
