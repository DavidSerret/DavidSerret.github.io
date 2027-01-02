// Black hole in the header of the home page (WebGL 2).
(function () {
'use strict';

const canvas  = document.getElementById('bh');
if (!canvas) return;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
if (!gl) { console.warn('WebGL 2 not available'); return; }
if (!gl.getExtension('EXT_color_buffer_float')) { console.warn('EXT_color_buffer_float not supported'); return; }

const VS = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const UNI = `
uniform vec3  iResolution;
uniform float iTime;
uniform int   iFrame;
uniform vec4  iMouse;
uniform sampler2D iChannel0;
uniform sampler2D iChannel1;
uniform sampler2D iChannel2;
uniform sampler2D iChannel3;
`;

const FS_A = `#version 300 es
precision highp float;
out vec4 fragColor;
${UNI}
#define ITERATIONS 200
#define TEMPORAL_AA
const vec3 MainColor = vec3(1.0, 0.96, 0.86);
float saturate(float x) { return clamp(x, 0.0, 1.0); }
vec3  saturate(vec3  x) { return clamp(x, vec3(0.0), vec3(1.0)); }
float rand(vec2 coord) { return saturate(fract(sin(dot(coord, vec2(12.9898, 78.223))) * 43758.5453)); }
float noise(in vec3 x) {
    vec3 p = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
    vec2 uv = (p.xy + vec2(37.0,17.0)*p.z) + f.xy;
    vec2 rg = textureLod(iChannel0, (uv + 0.5)/256.0, 0.0).yx;
    return -1.0 + 2.0*mix(rg.x, rg.y, f.z);
}
vec3 rotate(vec3 p, float x, float y, float z) {
    mat3 matx = mat3(1.0,0.0,0.0, 0.0,cos(x),sin(x), 0.0,-sin(x),cos(x));
    mat3 maty = mat3(cos(y),0.0,-sin(y), 0.0,1.0,0.0, sin(y),0.0,cos(y));
    mat3 matz = mat3(cos(z),sin(z),0.0, -sin(z),cos(z),0.0, 0.0,0.0,1.0);
    p = matx * p; p = matz * p; p = maty * p; return p;
}
float pcurve(float x, float a, float b) { float k = pow(a+b,a+b)/(pow(a,a)*pow(b,b)); return k*pow(x,a)*pow(1.0-x,b); }
float sdTorus(vec3 p, vec2 t) { vec2 q = vec2(length(p.xz)-t.x,p.y); return length(q)-t.y; }
void Haze(inout vec3 color, vec3 pos, float alpha) {
    float torusDist = length(sdTorus(pos+vec3(0.0,-0.05,0.0), vec2(1.0,0.01)));
    float bloomDisc = 1.0/(pow(torusDist,2.0)+0.001);
    bloomDisc *= length(pos)<1.0?0.0:1.0;
    color += MainColor*bloomDisc*(2.9/float(ITERATIONS))*(1.0-alpha);
}
void GasDisc(inout vec3 color, inout float alpha, vec3 pos) {
    float discRadius=3.2, discWidth=5.3;
    float discInner=discRadius-discWidth*0.5;
    float distFromCenter=distance(pos,vec3(0.0));
    float distFromDisc=dot(vec3(0.0,1.0,0.0),pos);
    float radialGradient=1.0-saturate((distFromCenter-discInner)/discWidth*0.5);
    float coverage=pcurve(radialGradient,4.0,0.9);
    float discThickness=0.1*radialGradient;
    coverage *= saturate(1.0-abs(distFromDisc)/discThickness);
    vec3 dustColorLit=MainColor;
    float dustGlow=1.0/(pow(1.0-radialGradient,2.0)*290.0+0.002);
    vec3 dustColor=dustColorLit*dustGlow*8.2;
    coverage=saturate(coverage*0.7);
    float fade=pow((abs(distFromCenter-discInner)+0.4),4.0)*0.04;
    float bloomFactor=1.0/(pow(distFromDisc,2.0)*40.0+fade+0.00002);
    vec3 b=dustColorLit*pow(bloomFactor,1.5);
    b *= mix(vec3(1.0,0.75,0.38),vec3(1.85,1.55,1.0),vec3(pow(radialGradient,2.0)));
    b *= mix(vec3(1.45,0.82,0.28),vec3(1.0,0.97,0.88),vec3(pow(radialGradient,0.5)));
    dustColor=mix(dustColor,b*150.0,saturate(1.0-coverage));
    coverage=saturate(coverage+bloomFactor*bloomFactor*0.1);
    if(coverage<0.01) return;
    vec3 radialCoords; radialCoords.x=distFromCenter*1.5+0.55; radialCoords.y=atan(-pos.x,-pos.z)*1.5; radialCoords.z=distFromDisc*1.5; radialCoords*=0.95;
    float speed=0.06; float noise1=1.0; vec3 rc=radialCoords;
    rc.y+=iTime*speed; noise1*=noise(rc*3.0)*0.5+0.5; rc.y-=iTime*speed; noise1*=noise(rc*6.0)*0.5+0.5;
    rc.y+=iTime*speed; noise1*=noise(rc*12.0)*0.5+0.5; rc.y-=iTime*speed; noise1*=noise(rc*24.0)*0.5+0.5;
    float noise2=2.0; rc=radialCoords+30.0;
    rc.y+=iTime*speed; noise2*=noise(rc*3.0)*0.5+0.5; rc.y-=iTime*speed; noise2*=noise(rc*6.0)*0.5+0.5;
    rc.y+=iTime*speed; noise2*=noise(rc*12.0)*0.5+0.5; rc.y-=iTime*speed; noise2*=noise(rc*24.0)*0.5+0.5;
    rc.y+=iTime*speed; noise2*=noise(rc*48.0)*0.5+0.5; rc.y-=iTime*speed; noise2*=noise(rc*92.0)*0.5+0.5;
    dustColor*=noise1*0.998+0.002; coverage*=noise2;
    radialCoords.y+=iTime*speed*0.5;
    dustColor*=pow(texture(iChannel1,radialCoords.yx*vec2(0.15,0.27)).rgb,vec3(2.0))*4.0;
    coverage=saturate(coverage);
    color+=dustColor*coverage*(1.0-alpha); alpha+=coverage*(1.0-alpha);
}
void WarpSpace(inout vec3 eyevec, inout vec3 raypos) {
    float warpFactor=1.0/(pow(length(raypos),2.0)+0.000001);
    eyevec=normalize(eyevec+normalize(-raypos)*warpFactor*5.0/float(ITERATIONS));
}
void RotateCamera(inout vec3 eyevec, inout vec3 eyepos) {
    vec3 angle=vec3(iMouse.y/iResolution.y*0.05+0.05,1.0+iMouse.x/iResolution.x*1.0,-0.45);
    eyevec=rotate(eyevec,angle.x,angle.y,angle.z); eyepos=rotate(eyepos,angle.x,angle.y,angle.z);
}
void main() {
    vec2 uv=gl_FragCoord.xy/iResolution.xy; float aspect=iResolution.x/iResolution.y; vec2 uveye=uv;
#ifdef TEMPORAL_AA
    uveye.x+=(rand(uv+sin(iTime))/iResolution.x)*(iMouse.z>1.0?0.0:1.0);
    uveye.y+=(rand(uv+1.0+sin(iTime))/iResolution.y)*(iMouse.z>1.0?0.0:1.0);
#endif
    vec3 eyevec=normalize(vec3((uveye*2.0-1.0)*vec2(aspect,1.0),6.0));
    vec3 eyepos=vec3(0.0,0.0,-10.0);
    vec2 mousepos=iMouse.xy/iResolution.xy; if(mousepos.x==0.0) mousepos.x=0.35;
    eyepos.x+=mousepos.x*3.0-1.5;
    RotateCamera(eyevec,eyepos);
    vec3 color=vec3(0.0); float alpha=0.0;
    float dither=rand(uv
#ifdef TEMPORAL_AA
    +sin(iTime)*(iMouse.z>1.0?0.0:1.0)
#endif
    )*2.0;
    vec3 raypos=eyepos+eyevec*dither*15.0/float(ITERATIONS);
    for(int i=0;i<ITERATIONS;i++){
        WarpSpace(eyevec,raypos); raypos+=eyevec*15.0/float(ITERATIONS);
        if(length(raypos)<1.0) break;
        GasDisc(color,alpha,raypos); Haze(color,raypos,alpha);
    }
    color*=0.0001;
#ifdef TEMPORAL_AA
    vec3 previous=pow(texture(iChannel2,uv).rgb,vec3(1.0));
    color=pow(color,vec3(1.0)); float blendWeight=0.9*(iMouse.z>1.0?0.0:1.0);
    color=mix(color,previous,blendWeight); color=pow(color,vec3(1.0));
#endif
    fragColor=vec4(saturate(color),1.0);
}`;

const FS_B = `#version 300 es
precision highp float; out vec4 fragColor; ${UNI}
vec3 CF(vec2 c){return texture(iChannel0,c).rgb;}
vec3 G1(vec2 c,float o,vec2 off){float s=exp2(o);c+=off;c*=s;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return vec3(0.);return CF(c);}
vec3 G4(vec2 c,float o,vec2 off){float s=exp2(o);c+=off;c*=s;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return vec3(0.);vec3 col=vec3(0.);float w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 d=(vec2(i,j)/iResolution.xy)*s/4.;col+=CF(c+d);w+=1.;}return col/w;}
vec3 G8(vec2 c,float o,vec2 off){float s=exp2(o);c+=off;c*=s;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return vec3(0.);vec3 col=vec3(0.);float w=0.;for(int i=0;i<8;i++)for(int j=0;j<8;j++){vec2 d=(vec2(i,j)/iResolution.xy)*s/8.;col+=CF(c+d);w+=1.;}return col/w;}
vec3 G16(vec2 c,float o,vec2 off){float s=exp2(o);c+=off;c*=s;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return vec3(0.);vec3 col=vec3(0.);float w=0.;for(int i=0;i<16;i++)for(int j=0;j<16;j++){vec2 d=(vec2(i,j)/iResolution.xy)*s/16.;col+=CF(c+d);w+=1.;}return col/w;}
vec2 CO(float o){vec2 pad=vec2(10.)/iResolution.xy,off=vec2(0.);off.x=-min(1.,floor(o/3.))*(0.25+pad.x);off.y=-(1.-(1./exp2(o)))-pad.y*o;off.y+=min(1.,floor(o/3.))*0.35;return off;}
void main(){vec2 uv=gl_FragCoord.xy/iResolution.xy;vec3 c=vec3(0.);c+=G1(uv,1.,CO(0.));c+=G4(uv,2.,CO(1.));c+=G8(uv,3.,CO(2.));c+=G16(uv,4.,CO(3.));c+=G16(uv,5.,CO(4.));c+=G16(uv,6.,CO(5.));c+=G16(uv,7.,CO(6.));c+=G16(uv,8.,CO(7.));fragColor=vec4(c,1.);}`;

const FS_C = `#version 300 es
precision highp float; out vec4 fragColor; ${UNI}
void main(){
    float w[5];float o[5];w[0]=.19638;w[1]=.29675;w[2]=.09442;w[3]=.01038;w[4]=.00026;o[0]=0.;o[1]=1.41176;o[2]=3.29412;o[3]=5.17647;o[4]=7.05882;
    vec2 uv=gl_FragCoord.xy/iResolution.xy;vec3 c=vec3(0.);float ws=0.;
    if(uv.x<.52){c+=texture(iChannel0,uv).rgb*w[0];ws+=w[0];for(int i=1;i<5;i++){vec2 d=vec2(o[i])/iResolution.xy;c+=texture(iChannel0,uv+d*vec2(.5,0.)).rgb*w[i];c+=texture(iChannel0,uv-d*vec2(.5,0.)).rgb*w[i];ws+=w[i]*2.;}c/=ws;}
    fragColor=vec4(c,1.);}`;

const FS_D = `#version 300 es
precision highp float; out vec4 fragColor; ${UNI}
void main(){
    float w[5];float o[5];w[0]=.19638;w[1]=.29675;w[2]=.09442;w[3]=.01038;w[4]=.00026;o[0]=0.;o[1]=1.41176;o[2]=3.29412;o[3]=5.17647;o[4]=7.05882;
    vec2 uv=gl_FragCoord.xy/iResolution.xy;vec3 c=vec3(0.);float ws=0.;
    if(uv.x<.52){c+=texture(iChannel0,uv).rgb*w[0];ws+=w[0];for(int i=1;i<5;i++){vec2 d=vec2(o[i])/iResolution.xy;c+=texture(iChannel0,uv+d*vec2(0.,.5)).rgb*w[i];c+=texture(iChannel0,uv-d*vec2(0.,.5)).rgb*w[i];ws+=w[i]*2.;}c/=ws;}
    fragColor=vec4(c,1.);}`;

const FS_IMG = `#version 300 es
precision highp float; out vec4 fragColor; ${UNI}
float sat(float x){return clamp(x,0.,1.);} vec3 sat(vec3 x){return clamp(x,vec3(0.),vec3(1.));}
vec2 CO(float o){vec2 pad=vec2(10.)/iResolution.xy,off=vec2(0.);off.x=-min(1.,floor(o/3.))*(0.25+pad.x);off.y=-(1.-(1./exp2(o)))-pad.y*o;off.y+=min(1.,floor(o/3.))*0.35;return off;}
vec3 GB(vec2 c,float o,vec2 off){float s=exp2(o);c/=s;c-=off;return texture(iChannel1,c).rgb;}
vec3 bloom(vec2 c){vec3 b=vec3(0.);b+=GB(c,1.,CO(0.))*1.;b+=GB(c,2.,CO(1.))*1.5;b+=GB(c,3.,CO(2.))*1.;b+=GB(c,4.,CO(3.))*1.5;b+=GB(c,5.,CO(4.))*1.8;b+=GB(c,6.,CO(5.))*1.;b+=GB(c,7.,CO(6.))*1.;b+=GB(c,8.,CO(7.))*1.;return b;}
void main(){
    vec2 uv=gl_FragCoord.xy/iResolution.xy;
    vec3 c=texture(iChannel0,uv).rgb+bloom(uv)*0.08; c*=200.;
    c=pow(c,vec3(1.5)); c=c/(1.+c); c=pow(c,vec3(1./1.5));
    c=mix(c,c*c*(3.-2.*c),vec3(1.)); c=pow(c,vec3(1.,1.05,1.4)); c=sat(c*1.01); c=pow(c,vec3(.7/2.2));
    fragColor=vec4(c,1.);}`;

function mkShader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error('Shader:',gl.getShaderInfoLog(s));return null;}return s;}
function mkProg(fs){const vs=mkShader(gl.VERTEX_SHADER,VS),f=mkShader(gl.FRAGMENT_SHADER,fs);if(!vs||!f)return null;const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error('Link:',gl.getProgramInfoLog(p));return null;}return p;}

const pA=mkProg(FS_A),pB=mkProg(FS_B),pC=mkProg(FS_C),pD=mkProg(FS_D),pI=mkProg(FS_IMG);
if(!pA||!pB||!pC||!pD||!pI)return;

const vao=gl.createVertexArray();gl.bindVertexArray(vao);
const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
for(const p of[pA,pB,pC,pD,pI]){gl.useProgram(p);const l=gl.getAttribLocation(p,'a_pos');if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);}}
gl.bindVertexArray(null);

function genNoise(seed){const d=new Uint8Array(256*256*4),s=seed|0;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;let h;h=Math.imul((x^s)^(y*57),0x9e3779b9);h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;d[i]=h&255;h=Math.imul((x*31+s)^(y*73),0x6c62272e);h^=h>>>16;h=Math.imul(h,0x27d4eb2f);h^=h>>>15;d[i+1]=h&255;h=Math.imul((x^37+s)+(y*101),0x7fb5d329);h^=h>>>16;h=Math.imul(h,0xb55a4f09);h^=h>>>15;d[i+2]=h&255;h=Math.imul((x*17+s)^(y*41+13),0x8da6b343);h^=h>>>16;h=Math.imul(h,0xd8163841);h^=h>>>15;d[i+3]=h&255;}return d;}

function mkTex(d,w,h,wr){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);gl.generateMipmap(gl.TEXTURE_2D);return t;}
const n0=mkTex(genNoise(0),256,256,gl.REPEAT),n1=mkTex(genNoise(1),256,256,gl.REPEAT);

function mkFBO(w,h){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{fbo,tex};}

let W=0,H=0,A0,A1,B,C,D;
function rebuild(w,h){[A0,A1,B,C,D].forEach(f=>{if(f){gl.deleteTexture(f.tex);gl.deleteFramebuffer(f.fbo);}});A0=mkFBO(w,h);A1=mkFBO(w,h);B=mkFBO(w,h);C=mkFBO(w,h);D=mkFBO(w,h);W=w;H=h;}

function uLoc(p){gl.useProgram(p);return{r:gl.getUniformLocation(p,'iResolution'),t:gl.getUniformLocation(p,'iTime'),f:gl.getUniformLocation(p,'iFrame'),m:gl.getUniformLocation(p,'iMouse'),c0:gl.getUniformLocation(p,'iChannel0'),c1:gl.getUniformLocation(p,'iChannel1'),c2:gl.getUniformLocation(p,'iChannel2')};}
const uA=uLoc(pA),uB=uLoc(pB),uC=uLoc(pC),uD=uLoc(pD),uI=uLoc(pI);

function su(p,u,w,h,t,fr,mo){gl.useProgram(p);gl.uniform3f(u.r,w,h,1);gl.uniform1f(u.t,t);gl.uniform1i(u.f,fr);gl.uniform4fv(u.m,mo);}
function bt(u,unit,name,tex){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(u[name],unit);}

function resize(){const dpr=Math.min(window.devicePixelRatio||1,1.25),w=Math.round(canvas.offsetWidth*dpr),h=Math.round(canvas.offsetHeight*dpr);if(w===W&&h===H)return;canvas.width=w;canvas.height=h;rebuild(w,h);}
window.addEventListener('resize',resize,{passive:true});
resize();

let mo=[0,0,0,0];
canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect(),dpr=canvas.width/r.width;mo[0]=(e.clientX-r.left)*dpr;mo[1]=H-(e.clientY-r.top)*dpr;if(e.buttons){mo[2]=mo[0];mo[3]=mo[1];}});
canvas.addEventListener('mousedown',()=>{mo[2]=mo[0];mo[3]=mo[1];});
canvas.addEventListener('mouseup',()=>{mo[2]=0;mo[3]=0;});

let fn=0,pp=false,visible=false;
function draw(){gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,6);gl.bindVertexArray(null);}

function render(ts){
  if(!reduced){if(!visible)return;requestAnimationFrame(render);}
  const t=ts*.001;resize();
  const AC=pp?A1:A0,AP=pp?A0:A1;

  gl.bindFramebuffer(gl.FRAMEBUFFER,AC.fbo);gl.viewport(0,0,W,H);su(pA,uA,W,H,t,fn,mo);bt(uA,0,'c0',n0);bt(uA,1,'c1',n1);bt(uA,2,'c2',AP.tex);draw();
  gl.bindFramebuffer(gl.FRAMEBUFFER,B.fbo);gl.viewport(0,0,W,H);su(pB,uB,W,H,t,fn,mo);bt(uB,0,'c0',AC.tex);draw();
  gl.bindFramebuffer(gl.FRAMEBUFFER,C.fbo);gl.viewport(0,0,W,H);su(pC,uC,W,H,t,fn,mo);bt(uC,0,'c0',B.tex);draw();
  gl.bindFramebuffer(gl.FRAMEBUFFER,D.fbo);gl.viewport(0,0,W,H);su(pD,uD,W,H,t,fn,mo);bt(uD,0,'c0',C.tex);draw();
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);su(pI,uI,W,H,t,fn,mo);bt(uI,0,'c0',AC.tex);bt(uI,1,'c1',D.tex);draw();

  pp=!pp;fn++;
}

if(reduced)render(0);
else new IntersectionObserver(e=>{ // only draws while it is on the screen
  const on=e[e.length-1].isIntersecting;
  if(on&&!visible){visible=true;requestAnimationFrame(render);}
  visible=on;
}).observe(canvas.closest('.hero')||canvas);

})();
