// Fundo da abertura: malha de quadradinhos com ondas que saem da foto e luz que segue o mouse.
// Adaptado do canvas do componente FluxPay para as cores da Lumen Web, sem dependências.
(()=>{
const c=document.querySelector("[data-fundo]"),x=c&&c.getContext("2d");if(!x)return;
const area=c.parentElement,foto=document.querySelector(".foto"),card=document.querySelector(".card");
const calmo=matchMedia("(prefers-reduced-motion:reduce)"),mouse=matchMedia("(hover:hover) and (pointer:fine)");
const COR={base:[30,96,114,.62],acesa:[62,226,255,1],clara:[190,244,255,.6],crista:[46,190,216,1],branca:[238,253,255,.95]};
const CEL=[14,24],COLUNAS=74,LADO=.26,CADA=3000,VIAGEM=6200,LARG=48,EMPURRA=3,FORCA=.85,FAISCA=.2,RAIO=170,REVELA=1500,BORDA=70;
const ZONAS=6,PASSOS=32,N=ZONAS*2*PASSOS,OCULTO=65535;
const lim=(v,a,b)=>Math.min(Math.max(v,a),b),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const css=v=>`rgba(${v.slice(0,3).map(Math.round)},${v[3].toFixed(3)})`;
const ruido=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const tintas=[];
for(let z=0;z<ZONAS;z++){const g=z/(ZONAS-1),r=mix(COR.base,COR.clara,g),l=mix(COR.acesa,COR.branca,g*.8),k=mix(COR.crista,COR.branca,g*.7);
  for(let f=0;f<2;f++)for(let p=0;p<PASSOS;p++){const n=p/(PASSOS-1);
    tintas.push(css(f?(n>.3?mix(k,COR.branca,Math.min(1,(n-.3)/.4)):mix(r,k,n/.3)):(n>.5?mix(l,k,(n-.5)*2):mix(r,l,n*2))))}}
const qtd=new Uint32Array(N),ini=new Uint32Array(N),P={x:0,y:0,ax:0,ay:0,f:0,alvo:0};
let W=0,H=0,n=0,alcance=1,lado=4,X,Y,D,DX,DY,Z,F,PX,PY,E,T,O,comeco=-1,ultima=-1e9,id=0,rid=0,aneis=[],naTela=true;
const monta=()=>{
  W=area.clientWidth;H=area.clientHeight;if(!W||!H)return;
  const a=area.getBoundingClientRect(),f=foto.getBoundingClientRect(),k=card.getBoundingClientRect();
  const ox=f.left+f.width/2-a.left,oy=f.top+f.height/2-a.top,luz=k.top-a.top+k.height*.4;
  area.style.setProperty("--luz",luz+"px");
  const e=Math.min(devicePixelRatio||1,2),cel=lim(W/COLUNAS,...CEL),cs=Math.ceil(W/cel)+1,ls=Math.ceil(H/cel)+1;
  c.width=Math.round(W*e);c.height=Math.round(H*e);x.setTransform(e,0,0,e,0,0);
  alcance=Math.hypot(Math.max(ox,W-ox),Math.max(oy,H-oy));lado=cel*LADO;n=cs*ls;
  [X,Y,D,DX,DY,F,PX,PY,E]=Array.from({length:9},()=>new Float32Array(n));Z=new Uint8Array(n);T=new Uint16Array(n);O=new Uint32Array(n);
  const mx=(W-(cs-1)*cel)/2,rx=Math.min(W*1.05,900);
  for(let i=0;i<n;i++){const px=mx+(i%cs)*cel,py=Math.floor(i/cs)*cel,d=Math.hypot(px-ox,py-oy);
    X[i]=px;Y[i]=py;D[i]=d;DX[i]=d?(px-ox)/d:0;DY[i]=d?(py-oy)/d:0;F[i]=ruido(i,0)*Math.PI*2;
    const t=lim(Math.hypot((px-W/2)/rx,(py-luz)/330)/.8,0,1);Z[i]=Math.round((1-t*t*(3-2*t))*.7*(ZONAS-1))}
};
const quadro=agora=>{
  if(!n)return;if(comeco<0)comeco=agora;
  const anima=!calmo.matches,pr=anima?lim((agora-comeco)/REVELA,0,1):1,frente=pr<1?(1-(1-pr)**3)*(alcance+BORDA*3):1/0,vel=alcance/VIAGEM;
  if(anima&&agora-ultima>=CADA){aneis.push({t:agora,id:rid++});ultima=agora}
  aneis=anima?aneis.filter(a=>(agora-a.t)*vel<=alcance+LARG*3):[];
  P.x+=(P.ax-P.x)*.16;P.y+=(P.ay-P.y)*.16;P.f+=(P.alvo-P.f)*.08;
  const pulso=agora/3200*Math.PI*2;qtd.fill(0);
  for(let i=0;i<n;i++){const d=D[i];if(d>frente){T[i]=OCULTO;continue}
    let v=0,s=0,forte=0,qual=-1,g=1;
    if(pr<1){const o=(d-frente)/BORDA;v+=Math.exp(-o*o)*.5*(1-pr)}
    for(const a of aneis){const r=(agora-a.t)*vel,o=(d-r)/LARG;if(o>3||o<-3)continue;
      const b=Math.exp(-o*o)*Math.max(0,1-(r/alcance)**2);v+=FORCA*b;s+=EMPURRA*b;if(b>forte){forte=b;qual=a.id}}
    if(P.f>.01){const q=Math.hypot(X[i]-P.x,Y[i]-P.y);if(q<RAIO){const h=(1-q/RAIO)**2*P.f;v+=.5*h*(.6+.4*Math.sin(pulso+F[i]));g+=1.4*h}}
    const k=(Z[i]*2+(qual>=0&&ruido(i,qual)<FAISCA?1:0))*PASSOS+Math.round(lim(v,0,1)*(PASSOS-1));
    T[i]=k;qtd[k]++;PX[i]=X[i]+DX[i]*s;PY[i]=Y[i]+DY[i]*s;E[i]=g}
  let t=0;for(let f=0;f<N;f++){ini[f]=t;t+=qtd[f]}
  for(let i=0;i<n;i++)if(T[i]!==OCULTO)O[ini[T[i]]++]=i;
  x.clearRect(0,0,W,H);let k=0;
  for(let f=0;f<N;f++){if(!qtd[f])continue;x.beginPath();
    for(const fim=k+qtd[f];k<fim;k++){const i=O[k],l=lado*E[i];x.rect(PX[i]-l/2,PY[i]-l/2,l,l)}
    x.fillStyle=tintas[f];x.fill()}
};
const gira=t=>{quadro(t);id=requestAnimationFrame(gira)};
const regula=()=>{cancelAnimationFrame(id);id=0;if(calmo.matches)quadro(performance.now());else if(naTela&&!document.hidden)id=requestAnimationFrame(gira)};
new ResizeObserver(()=>{monta();quadro(performance.now())}).observe(area);
monta();regula();
new IntersectionObserver(e=>{naTela=e[0].isIntersecting;regula()}).observe(c);
document.addEventListener("visibilitychange",regula);calmo.addEventListener("change",regula);
addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||!mouse.matches)return;const r=c.getBoundingClientRect();
  P.ax=e.clientX-r.left;P.ay=e.clientY-r.top;if(P.f<.01){P.x=P.ax;P.y=P.ay}P.alvo=1},{passive:true});
document.documentElement.addEventListener("pointerleave",()=>P.alvo=0);addEventListener("blur",()=>P.alvo=0);
})();
