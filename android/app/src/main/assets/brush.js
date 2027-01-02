// drag a finger over any video and colour shows up there, then fades
// the painted clip holds two frames (black and white above, its real colour map below);
// every other video gets warm film colours worked out from how bright each spot is
(()=>{const cv=document.getElementById('c'),v=document.getElementById('v'),gl=cv.getContext('webgl2');if(!gl)return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`uniform sampler2D tex,paint;uniform vec2 res,vid,grid;uniform float k,painted;out vec4 o;
// brown in the shadows, skin in the middle, cream in the light; always brighter than the grey it replaces
vec3 film(float l){float b=clamp(pow(l,.8)*1.5,0.,1.);
 vec3 t=b<.5?mix(vec3(1.,.62,.52),vec3(1.,.70,.52),b*2.):mix(vec3(1.,.70,.52),vec3(1.,.91,.76),b*2.-1.);
 return clamp(t*b/dot(t,vec3(.33)),0.,1.);}
void main(){vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec2 q=(f-res*.5)/(vid*k)+.5;
 if(q.x<0.||q.x>=1.||q.y<0.||q.y>=1.){o=vec4(0,0,0,1);return;}
 vec2 s=vec2(q.x,painted>.5?clamp(q.y,.002,.998)*.5:q.y);vec3 c=texture(tex,s).rgb;
 float m=texelFetch(paint,ivec2(q*grid),0).r,l=dot(c,vec3(.33));
 vec3 col=painted>.5?clamp(texture(tex,s+vec2(0,.5)).rgb*(.08+1.35*pow(l,.75)),0.,1.):film(l);
 // a video that already has colour keeps its own
 if(painted<.5&&max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))>.18)col=c;
 o=vec4(mix(c,col,m),1);}`));
gl.linkProgram(p);gl.useProgram(p);
const tex=(unit,filter)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
const video=tex(0,gl.LINEAR),mask=tex(1,gl.NEAREST),U=n=>gl.getUniformLocation(p,n);
gl.uniform1i(U('paint'),1);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
const GW=60;let GH=60,cells=new Float32Array(GW*GH),bytes=new Uint8Array(GW*GH);
const painted=()=>document.body.dataset.painted==='1';
// height of one picture inside the video, and a grid of square cells to match it
const tall=()=>painted()?v.videoHeight/2:v.videoHeight;
const fit=()=>{const h=Math.max(1,Math.round(GW*tall()/v.videoWidth));if(h!==GH){GH=h;cells=new Float32Array(GW*GH);bytes=new Uint8Array(GW*GH)}};
const size=()=>{try{return Number(localStorage.getItem('nyxBrush'))||3}catch{return 3}};
const scale=()=>{let fill=false;try{fill=localStorage.getItem('nyxVideoFit')==='fill'}catch{}return(fill?Math.max:Math.min)(innerWidth/v.videoWidth,innerHeight/tall())};
function dab(x,y){if(!v.videoWidth)return;fit();const k=scale(),w=v.videoWidth*k,h=tall()*k,gx=Math.floor((x-(innerWidth-w)/2)/w*GW),gy=Math.floor((y-(innerHeight-h)/2)/h*GH),r=size();
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const a=gx+i,b=gy+j;if(i*i+j*j<=r*r&&a>=0&&a<GW&&b>=0&&b<GH)cells[b*GW+a]=1}}
const at=new Map();
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);at.set(e.pointerId,[e.clientX,e.clientY]);dab(e.clientX,e.clientY);v.play().catch(()=>{})};
cv.onpointermove=e=>{const a=at.get(e.pointerId)||(e.pointerType==='mouse'?[e.clientX,e.clientY]:null);if(!a)return;
 const n=Math.ceil(Math.hypot(e.clientX-a[0],e.clientY-a[1])/5)||1;for(let i=1;i<=n;i++)dab(a[0]+(e.clientX-a[0])*i/n,a[1]+(e.clientY-a[1])*i/n);
 if(at.has(e.pointerId))at.set(e.pointerId,[e.clientX,e.clientY])};
cv.onpointerup=cv.onpointercancel=e=>at.delete(e.pointerId);
let last=0;
function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.1,(ms-last)/1000);if(ms-last<30)return;last=ms;
 if(!document.body.classList.contains('paint')||v.readyState<2)return;
 fit();for(const[x,y]of at.values())dab(x,y);
 for(let i=0;i<cells.length;i++){cells[i]=Math.max(0,cells[i]-dt*.5);bytes[i]=cells[i]*255}
 const d=Math.min(devicePixelRatio,2),W=Math.round(innerWidth*d),H=Math.round(innerHeight*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mask);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,GW,GH,0,gl.RED,gl.UNSIGNED_BYTE,bytes);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,video);
 // if the system won't hand over the picture, show the plain video rather than black
 try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v)}catch(e){console.error(e);document.body.classList.remove('paint');return}
 gl.viewport(0,0,W,H);gl.uniform2f(U('res'),W,H);gl.uniform2f(U('vid'),v.videoWidth,tall());gl.uniform1f(U('painted'),painted()?1:0);gl.uniform2f(U('grid'),GW,GH);gl.uniform1f(U('k'),scale()*d);gl.drawArrays(gl.TRIANGLES,0,3)}
requestAnimationFrame(frame);})();
