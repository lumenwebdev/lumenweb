// Fundo animado em dobras de tecido. Uso: <canvas data-seda></canvas>
(()=>{
const c=document.querySelector("[data-seda]");if(!c)return;
const g=c.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"});if(!g){c.remove();return}
const vs="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const fs=`precision highp float;uniform vec2 r;uniform float t;
float dobra(float v,float suave){float s=fract(v);return smoothstep(0.,suave,s)*pow(1.-s,1.9);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/max(min(r.x,r.y),r.y*.62);
  vec2 q=p*mat2(.88,-.47,.47,.88)*.82;
  q.x+=.42*sin(q.y*1.7+t*.21+.6);
  q.y+=.34*sin(q.x*1.9-t*.17+1.9);
  q.x+=.16*sin(q.y*3.1-t*.13+4.);
  float largo=dobra(q.x*.62+q.y*.16+t*.016+.42,.022);
  float fino=dobra(q.x*1.15-q.y*.42-t*.022+.1,.30);
  float fios=dobra(q.x*2.3-q.y*1.25+.25*sin(q.y*2.7+t*.15)+t*.03,.38);
  float brilho=.5+.5*sin(q.y*2.3+q.x*1.1+t*.19);
  float l=largo*(.42+.58*brilho)+fino*.24*brilho+fios*.17*(1.-largo)*brilho;
  vec3 k=vec3(.0235,.0902,.1137);
  k=mix(k,vec3(.024,.29,.36),clamp(l*1.25,0.,1.));
  k=mix(k,vec3(.09,.60,.70),pow(clamp(l,0.,1.),2.6)*.75);
  k*=1.-.22*(1.-largo)*(1.-brilho);
  k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;
  gl_FragColor=vec4(k,1.);
}`;
const sh=(tp,s)=>{const o=g.createShader(tp);g.shaderSource(o,s);g.compileShader(o);return o};
const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,vs));g.attachShader(P,sh(g.FRAGMENT_SHADER,fs));g.linkProgram(P);
if(!g.getProgramParameter(P,g.LINK_STATUS)){c.remove();return}
g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
const a=g.getAttribLocation(P,"a");g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
const ur=g.getUniformLocation(P,"r"),ut=g.getUniformLocation(P,"t");
const calmo=matchMedia("(prefers-reduced-motion:reduce)");
let T=+(c.dataset.seda||28),ant=0,id=0,visivel=true;
const desenha=()=>{g.uniform2f(ur,c.width,c.height);g.uniform1f(ut,T);g.drawArrays(g.TRIANGLES,0,3)};
const mede=()=>{const e=Math.min(devicePixelRatio||1,1.5)*(innerWidth>900?.75:1),w=Math.round(c.clientWidth*e),h=Math.round(c.clientHeight*e);
  if(w&&h&&(w!==c.width||h!==c.height)){c.width=w;c.height=h;g.viewport(0,0,w,h);desenha()}};
const quadro=n=>{id=requestAnimationFrame(quadro);if(n-ant<32)return;T+=Math.min(n-ant,60)/1000*1.5;ant=n;desenha()};
const regula=()=>{cancelAnimationFrame(id);id=0;if(visivel&&!document.hidden&&!calmo.matches){ant=performance.now();id=requestAnimationFrame(quadro)}};
mede();new ResizeObserver(mede).observe(c);
new IntersectionObserver(e=>{visivel=e[0].isIntersecting;regula()}).observe(c);
document.addEventListener("visibilitychange",regula);calmo.addEventListener("change",regula);
c.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(id);c.style.display="none"});
c.classList.add("on");
})();
