// NYX procedural formations. A genome (genes + warps) is mutated from its parent,
// turned into target points once, and then left to the particle engine.
const NyxForms=(()=>{
const TAU=Math.PI*2;
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const newSeed=()=>(Math.random()*4294967296)>>>0;
const range=(r,a,b)=>a+r()*(b-a),int=(r,a,b)=>Math.floor(range(r,a,b+1));
const frac=x=>x-Math.floor(x);

// each gene kind builds a function (u,v) -> [x,y,z] from its own random numbers
const KINDS={
 knot(r){const f=[0,1,2].map(()=>[int(r,1,5),int(r,2,9),range(r,0,TAU),range(r,0,TAU),range(r,.1,.6)]),
   thick=range(r,.02,.16),wind=int(r,7,60);
  return(u,v)=>{const t=u*TAU,a=v*TAU+t*wind;return f.map(([m,n,p,q,w],k)=>Math.sin(m*t+p)+w*Math.sin(n*t+q)+thick*Math.cos(a+k*2.1))}},
 shell(r){const m=int(r,2,11),n=int(r,1,8),a=range(r,.25,3),b=range(r,.4,3),c=range(r,.4,3);
  const sf=(t,m)=>Math.pow(Math.pow(Math.abs(Math.cos(m*t/4)),b)+Math.pow(Math.abs(Math.sin(m*t/4)),c),-1/a);
  return(u,v)=>{const lat=Math.asin(2*u-1),lon=frac(v+u*89)*TAU-Math.PI,p=Math.min(3,sf(lon,m)),q=Math.min(3,sf(lat,n));
   return[p*Math.cos(lon)*q*Math.cos(lat),q*Math.sin(lat),p*Math.sin(lon)*q*Math.cos(lat)]}},
 orbits(r){const rings=Array.from({length:int(r,3,9)},()=>({rad:range(r,.25,1.2),tilt:range(r,0,Math.PI),turn:range(r,0,TAU),
   wob:range(r,0,.2),n:int(r,1,9)})),core=range(r,0,.3),size=range(r,.1,.4);
  return(u,v)=>{if(u<core){const y=2*v-1,s=Math.sqrt(1-y*y),a=u/core*TAU*31;return[s*Math.cos(a)*size,y*size,s*Math.sin(a)*size]}
   const t=(u-core)/(1-core)*rings.length,o=rings[Math.min(rings.length-1,t|0)],a=frac(t)*TAU,rad=o.rad*(1+o.wob*Math.sin(o.n*a))+(v-.5)*.04,
    x=rad*Math.cos(a),z=rad*Math.sin(a),y=z*Math.sin(o.tilt),q=z*Math.cos(o.tilt);
   return[x*Math.cos(o.turn)-q*Math.sin(o.turn),y,x*Math.sin(o.turn)+q*Math.cos(o.turn)]}},
 vortex(r){const arms=int(r,2,9),turns=range(r,.6,5),pow=range(r,.4,2.2),lift=range(r,-1.6,1.6),spread=range(r,.02,.18),curl=range(r,0,.5),n=int(r,1,4);
  return(u,v)=>{const t=u*arms,k=t|0,s=frac(t),a=k*TAU/arms+s*turns*TAU,rad=Math.pow(s,pow)+(v-.5)*spread;
   return[rad*Math.cos(a),lift*(s-.5)+curl*Math.sin(s*n*TAU)+(frac(v*7)-.5)*spread,rad*Math.sin(a)]}},
 fractal(r){const maps=Array.from({length:int(r,3,6)},()=>{const d=[range(r,-1,1),range(r,-1,1),range(r,-1,1)],l=Math.hypot(...d)||1,
    a=range(r,-1.2,1.2);return{d:d.map(c=>c/l),s:range(r,.32,.55),c:Math.cos(a),n:Math.sin(a)}});
  return(u,v)=>{const pick=rng((u*1e9^v*7e8)>>>0);let x=0,y=0,z=0;
   for(let i=0;i<9;i++){const m=maps[pick()*maps.length|0],px=x*m.c-y*m.n,py=x*m.n+y*m.c;
    x=px*m.s+m.d[0];y=py*m.s+m.d[1];z=z*m.s+m.d[2]}return[x,y,z]}},
 wave(r){const w=Array.from({length:3},()=>[range(r,1,7),range(r,0,TAU),range(r,0,TAU),range(r,.08,.3)]),wrap=r()<.4;
  return(u,v)=>{const rad=Math.sqrt(u),a=v*TAU,x=rad*Math.cos(a),z=rad*Math.sin(a);
   let h=0;for(const[f,d,p,amp]of w)h+=amp*Math.sin(f*(x*Math.cos(d)+z*Math.sin(d))*2+p);
   if(!wrap)return[x*1.2,h,z*1.2];
   const y=1-2*u,s=Math.sqrt(1-y*y),g=a+u*400,k=1+h*.7;return[s*Math.cos(g)*k,y*k,s*Math.sin(g)*k]}},
 flow(r){const c=Array.from({length:9},()=>range(r,.8,3.2)*(r()<.5?-1:1)),strands=int(r,5,40),start=range(r,.2,1);
  return(u,v)=>{const t=u*strands,k=t|0,steps=4+frac(t)*50;let x=start*Math.sin(k*2.4),y=start*Math.cos(k*1.7),z=start*Math.sin(k*.9+1);
   for(let i=0;i<steps;i++){const nx=x+.09*(Math.sin(c[0]*y+c[1])-c[6]*.15*x),ny=y+.09*(Math.sin(c[2]*z+c[3])-c[7]*c[7]*.04*y),nz=z+.09*(Math.sin(c[4]*x+c[5])-c[8]*c[8]*.04*z);x=nx;y=ny;z=nz}
   return[x+(v-.5)*.04,y,z]}}
};
const NAMES=Object.keys(KINDS);

const WARPS={
 twist:(p,a,f)=>{const t=p[1]*a*f,c=Math.cos(t),s=Math.sin(t);return[p[0]*c-p[2]*s,p[1],p[0]*s+p[2]*c]},
 stretch:(p,a,f)=>{const k=1+Math.abs(a)*.8,i=f|0;const q=p.map(c=>c/Math.sqrt(k));q[i%3]*=Math.pow(k,1.5);return q},
 bend:(p,a)=>[p[0]+a*.6*p[1]*p[1],p[1],p[2]+a*.3*p[0]*p[0]],
 ripple:(p,a,f)=>[p[0]+a*.18*Math.sin(p[1]*f*3),p[1]+a*.18*Math.sin(p[2]*f*3),p[2]+a*.18*Math.sin(p[0]*f*3)],
 taper:(p,a)=>{const k=Math.max(.15,1+a*p[1]*.6);return[p[0]*k,p[1],p[2]*k]},
 mirror:(p,a,f)=>{const n=2+(f|0),r=Math.hypot(p[0],p[2]),w=TAU/n;let t=((Math.atan2(p[2],p[0])%w)+w)%w;if(t>w/2)t=w-t;
  const side=Math.floor(frac(Math.abs(p[1]*37.3+r*91.7))*n);t+=side*w;return[r*Math.cos(t),p[1],r*Math.sin(t)]}
};
const WNAMES=Object.keys(WARPS);

const gene=(r,weight)=>({kind:NAMES[r()*NAMES.length|0],seed:(r()*4294967296)>>>0,weight});
const warp=r=>({kind:WNAMES[r()*WNAMES.length|0],a:range(r,-1,1),f:range(r,.6,3.4)});
function mutate(parent,seed){const r=rng(seed);
 if(!parent)return{seed,generation:1,genes:[gene(r,1)],warps:[warp(r)]};
 const genes=parent.genes.map(g=>({...g})),warps=parent.warps.map(w=>({...w,a:Math.max(-1.3,Math.min(1.3,w.a+range(r,-.35,.35))),f:Math.max(.4,w.f+range(r,-.4,.4))}));
 // a newcomer takes over while the old shape stays mixed in, then drifts out
 if(r()<.65){genes.forEach(g=>g.weight*=range(r,.2,.55));genes.push(gene(r,1))}
 else{const g=genes[genes.length-1];g.seed=(r()*4294967296)>>>0}
 while(genes.length>2)genes.shift();
 if(r()<.55)warps.push(warp(r));
 while(warps.length>3||(warps.length&&r()<.2))warps.splice(r()*warps.length|0,1);
 return{seed,generation:parent.generation+1,genes,warps}}

function fit(pts){const mid=[0,1,2].map(k=>pts.reduce((s,p)=>s+p[k],0)/pts.length);
 for(const p of pts)for(let k=0;k<3;k++)p[k]-=mid[k];
 const d=pts.map(p=>Math.hypot(p[0],p[1],p[2])).sort((a,b)=>a-b),s=1.15/(d[d.length*.97|0]||1);
 for(const p of pts){const l=Math.hypot(p[0],p[1],p[2])*s,cap=l>1.35?1.35/l:1;for(let k=0;k<3;k++)p[k]=(p[k]*s*cap)||0}return pts}
function build(genome,uv){
 const fs=genome.genes.map(g=>{const f=KINDS[g.kind](rng(g.seed)),pts=fit(uv.map(([u,v])=>f(u,v)));return{pts,w:g.weight}});
 const total=fs.reduce((s,g)=>s+g.w,0);
 return fit(uv.map((_,i)=>{let p=[0,0,0];for(const g of fs)for(let k=0;k<3;k++)p[k]+=g.pts[i][k]*g.w/total;
  for(const w of genome.warps)p=WARPS[w.kind](p,w.a,w.f);return p}))}

// rotation-friendly shape fingerprint: occupancy of a coarse grid over radius and height
function fingerprint(pts){const h=new Array(48).fill(0);
 for(const p of pts){const r=Math.min(5,Math.hypot(p[0],p[2])/1.36*6|0),y=Math.max(0,Math.min(7,(p[1]+1.36)/2.72*8|0));h[y*6+r]+=1/pts.length}return h}
const distance=(a,b)=>a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0);

function create(uv,keep=24){
 const sample=uv.filter((_,i)=>i%Math.max(1,uv.length/500|0)===0),recent=[];let parent=null;
 return{recent,next(){let best=null;
  for(let tries=0;tries<8;tries++){const genome=mutate(parent,newSeed()),print=fingerprint(build(genome,sample));
   const novelty=recent.length?Math.min(...recent.map(o=>distance(o,print))):2;
   if(!best||novelty>best.novelty)best={genome,print,novelty};
   if(novelty>.35)break}
  parent=best.genome;recent.push(best.print);if(recent.length>keep)recent.shift();
  return{points:build(parent,uv),genome:parent,novelty:best.novelty,
   name:'gen '+parent.generation+' · '+parent.genes.map(g=>g.kind).join(' + ')}}}}
return{create,mutate,build,fingerprint,distance}
})();
