/* A photograph of the sea that moves, lit by one lamp whose beam can be aimed.
   Mask: red = water, green = sky. The rest (boat, rock, tower) stays still. */
(function(){
const FS=`precision highp float;varying vec2 v;uniform sampler2D uImg,uMask;uniform vec2 uScale,uOff,uLamp,uAim;uniform float uT,uAsp,uDark,uSig,uPow;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 im(vec2 u){return texture2D(uImg,clamp(u,.001,.999)).rgb;}
void main(){vec2 u=v*uScale+uOff;vec4 m=texture2D(uMask,u);vec3 b=im(u);
 float ps=smoothstep(.38,1.,u.y),P=4.6,p0=fract(uT/P),p1=fract(uT/P+.5),w=1.-abs(2.*p0-1.);
 vec2 fl=vec2(-.25,1.)*.0055*(.15+ps*1.2);
 vec2 rp=vec2(n(u*vec2(26.,60.)+vec2(uT*.35,-uT*.6))-.5,n(u*vec2(34.,80.)-vec2(uT*.3,uT*.5))-.5)*.0042*(.2+ps);
 vec3 sea=im(u-fl*p0+rp)*w+im(u-fl*p1+rp)*(1.-w);
 float Q=9.,q0=fract(uT/Q),q1=fract(uT/Q+.5),k=1.-abs(2.*q0-1.);vec2 sf=vec2(.014,.0015),sw=vec2(n(u*5.+uT*.05)-.5,n(u*5.-uT*.04)-.5)*.004;
 vec3 sky=im(u-sf*q0+sw)*k+im(u-sf*q1+sw)*(1.-k);
 vec3 c=mix(b,sea,m.r);c=mix(c,sky,m.g);
 vec2 A=vec2(uAsp,1.),d=(u-uLamp)*A,bd=normalize((uAim-uLamp)*A);
 float al=dot(d,bd),ac=abs(d.x*bd.y-d.y*bd.x),r=length(d),l=max(al,0.);
 float cone=smoothstep(.0,.03,al)*exp(-pow(ac/(.018+l*.17),2.));
 float mist=.55+.45*n(u*vec2(9.,20.)-vec2(uT*.10,uT*.03));
 float lum=dot(c,vec3(.3,.59,.11));
 vec3 night=mix(vec3(lum)*vec3(.62,.86,1.18),c,1.-uDark)*(1.-uDark);
 float lit=clamp(cone*exp(-l*.55)*uPow+exp(-r*r/.006)*.9,0.,1.);
 vec3 o=mix(night,c*vec3(1.22,1.08,.88)*1.16,lit);
 o+=vec3(1.,.77,.42)*cone*exp(-l*2.3)*.34*mist*uPow*(.8+.35*uSig);
 o+=vec3(1.,.82,.52)*(exp(-r*r/.00016)*(.5+.6*uSig)+exp(-r/.03)*(.14+.22*uSig));
 gl_FragColor=vec4(o,1.);}`;
const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
window.Sea=async function(cv,o){
  const g=cv.getContext('webgl',{alpha:false,antialias:false});if(!g)throw 0;
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x};
  const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'p');g.vertexAttribPointer(g.getAttribLocation(p,'p'),2,g.FLOAT,false,0,0);
  const U=k=>g.getUniformLocation(p,k),L={};['uImg','uMask','uScale','uOff','uLamp','uAim','uT','uAsp','uDark','uSig','uPow'].forEach(k=>L[k]=U(k));
  const tex=(i,n)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(a=>g.texParameteri(g.TEXTURE_2D,a[0],a[1]));g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i)};
  const S={aim:o.aim.slice(),dark:o.dark,pow:1,sig:0,map:null},cur=o.aim.slice();let ia=1,on=false,last=0,q=1;
  async function set(src){const [a,b]=await Promise.all([load(src.img),load(src.mask)]);tex(a,0);tex(b,1);ia=a.width/a.height;S.lamp=src.lamp;S.fx=src.fx==null?.5:src.fx;size()}
  function size(){const d=Math.min(devicePixelRatio||1,1.5)*q,w=cv.clientWidth,h=cv.clientHeight;if(!w)return;cv.width=w*d;cv.height=h*d;g.viewport(0,0,cv.width,cv.height);const va=w/h;let sx=1,sy=1;if(va>ia)sy=ia/va;else sx=va/ia;S.map=[sx,sy,(1-sx)*S.fx,(1-sy)*.5]}
  let slow=0;
  function draw(t){if(!S.map)return;const m=S.map;cur[0]+=(S.aim[0]-cur[0])*.07;cur[1]+=(S.aim[1]-cur[1])*.07;
    g.uniform1i(L.uImg,0);g.uniform1i(L.uMask,1);g.uniform2f(L.uScale,m[0],m[1]);g.uniform2f(L.uOff,m[2],m[3]);g.uniform2f(L.uLamp,S.lamp[0],S.lamp[1]);g.uniform2f(L.uAim,cur[0],cur[1]);g.uniform1f(L.uT,t);g.uniform1f(L.uAsp,ia);g.uniform1f(L.uDark,S.dark);g.uniform1f(L.uSig,S.sig);g.uniform1f(L.uPow,S.pow);g.drawArrays(g.TRIANGLES,0,3)}
  function tick(n){if(!on)return;const dt=n-last;last=n;if(dt>45&&dt<400){if(++slow>40&&q>.5){q*=.75;slow=0;size()}}else if(slow)slow--;S.sig=window.morse(n/1000);o.frame&&o.frame(S,n/1000);draw(n/1000);requestAnimationFrame(tick)}
  S.toUV=(x,y)=>{const r=cv.getBoundingClientRect(),m=S.map;return m?[(x-r.left)/r.width*m[0]+m[2],(y-r.top)/r.height*m[1]+m[3]]:S.aim};
  S.run=v=>{if(v&&!on){on=true;last=performance.now();requestAnimationFrame(tick)}else if(!v)on=false};S.set=set;S.draw=draw;S.size=size;S.snap=()=>{cur[0]=S.aim[0];cur[1]=S.aim[1]};
  await set(o.src);addEventListener('resize',size);return S};
/* our own light: N N C in Morse code, slow enough to be calm (under two flashes a second) */
const D=.3,seq=[];let T=0;'-. -. -.-.'.split(' ').forEach(l=>{[...l].forEach(c=>{const d=c==='-'?D*3:D;seq.push([T,T+d]);T+=d+D});T+=D*2});T+=2.6;
window.morse=t=>{t%=T;let v=0;for(const [a,b] of seq)v=Math.max(v,Math.min(Math.max((t-a+.07)/.14,0),1)*Math.min(Math.max((b-t+.07)/.14,0),1));return v};
})();
