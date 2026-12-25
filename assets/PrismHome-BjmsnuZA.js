import{r as g,j as e,L as ge,u as Be,e as We,a as He}from"./index-CXZqWslM.js";import{G as X,S as Ye}from"./Shell-DbAKPR8Y.js";import{d as Ke,a as Q,e as Ue,v as Xe,F as Ze,m as Je,h as Qe,i as et}from"./index-C8lqFlmf.js";import{u as ne,a as be,b as Ge,f as Fe,s as he,T as tt,r as ce,p as st,c as K,d as rt,e as $e,g as z,h as G,i as Ve,w as nt,P as se,j as ie,k as re,l as ze,m as at,n as ye,t as ot,o as it,q as lt,v as ct,x as Ee,y as ut,z as dt}from"./Wipe-B--qhaE7.js";import{h as pt,u as fe,D as ae,m as Oe,c as Re,a as V,b as Me,d as Ce,e as A,f as I,C as xe,g as ke,i as me,G as ht,j as je,p as mt}from"./heroScene-CkJA1TAH.js";import{g as F}from"./lenis-Bz5VWzlg.js";import{u as ue,S as ve,B as ft}from"./reveal-DvsrxyDu.js";import{p as xt}from"./portraits-DRVvadcT.js";import{N as vt}from"./Notes-5cghIa3g.js";import{S as we}from"./ScrollTrigger-DIOrBQLF.js";import{u as gt}from"./useHomeData-BcMEuuPv.js";import{e as yt,b as jt}from"./content-B2u1o61A.js";import"./index-DAaxUo86.js";import"./CustomEase-nthnqUHP.js";import"./live-CZunrLU2.js";const _t=s=>1+2.70158*Math.pow(s-1,3)+1.70158*Math.pow(s-1,2),bt=(s,n,m,r,c)=>(f,i,u)=>{const d=s.current?.[0],p=s.current?.[1],v=c.current?(performance.now()-c.current)/1e3:-1,a=o=>u?1:v<0?0:_t(Math.min(1,Math.max(0,(v-o)/1.1))),x=(o,_)=>u?0:Math.sin(f*.55+o*1.9)*_,y=(o,_,l=0)=>u?0:Math.sin(f*o+l)*_,j=i*m;if(!d||!p){const o=m*.2;return{unit:o,lens:{x:n*.8,y:m*.62,r:o*.6},prism:{x:n*.2,y:m*.62,s:o*.6,rot:.1},pill:{x:n*.5,y:m*.36,h:o*.4,rot:-.3},drop:o*.2}}if(r){const o=p.height*.7;return{unit:o,lens:{x:d.x+d.width*.84,y:d.top-o*.55+x(0,o*.06)-j*.5,r:o*.78*a(0)},prism:{x:p.x+p.width*.16,y:p.top+p.height*1.12+x(1,o*.05)-j*.3,s:o*.62*a(.15),rot:.18+y(.21,.06)+i*1.1},pill:{x:d.x+d.width*.2,y:d.top-o*.42+x(2,o*.05)-j*.8,h:o*.42*a(.3),rot:-.42+y(.3,.05)+i*.7},drop:o*.24}}const t=d.height;return{unit:t,prism:{x:p.x-t*.3,y:p.top+p.height*.47+x(1,t*.035)-j*.3,s:t*.62*a(.15),rot:.1+y(.21,.05)+i*1.3+(1-a(.15))*.8},lens:{x:p.x+p.width-t*.06,y:p.top+p.height*.28+x(0,t*.04)-j*.6,r:t*.62*a(0)},pill:{x:d.x+d.width*.5,y:d.top+t*.24+x(2,t*.03)-j*.9,h:t*.42*a(.3),rot:-.3+y(.3,.04,1)+i*.8-(1-a(.3))*.6},drop:t*.19}},kt=({profile:s,preface:n})=>{const m=g.useRef(null),r=g.useRef(null),c=g.useRef(null),f=g.useRef(null),i=g.useRef(null),u=g.useRef({at:0,amount:0}),d=g.useRef(0),p=ne("(max-width: 720px)"),v=ne("(hover: hover) and (pointer: fine)"),a=be($=>$.intro),x=be($=>$.revealed),[y,j]=g.useState(!1),{time:t}=Ge(),o=g.useCallback(($,w)=>pt({taps:p?4:6,drop:Fe(),lines:()=>!r.current||!document.fonts?.check(`800 100px ${ae}`)?null:(i.current=Oe([c.current,f.current],r.current),i.current),layout:(k,M,T,C,L)=>bt(i,k,M,p,d)(T,C,L),expose:()=>{const k=u.current;if(!k.at)return 1;const M=Math.min(1,(performance.now()-k.at)/1400);return 1+k.amount*Math.pow(1-M,2.2)},painted:()=>j(!0)})($,w),[p]),[_,l]=fe(r,o,{maxDpr:2,key:p?"narrow":"wide"});g.useEffect(()=>{const $=document.fonts,w=()=>{l.current.scene?.refresh?.(),l.current.kick()};let k=!0;$?.load(`800 100px ${ae}`).then(()=>k&&w()),$?.addEventListener?.("loadingdone",w);const M=new ResizeObserver(w);return c.current&&M.observe(c.current),()=>{k=!1,$?.removeEventListener?.("loadingdone",w),M.disconnect()}},[l,_]);const h=g.useRef(a);g.useEffect(()=>{a&&(h.current=!0),!(!x||d.current)&&(d.current=performance.now(),h.current&&(u.current={at:performance.now(),amount:document.documentElement.classList.contains("light")?.6:.35}),l.current.kick())},[a,x,l]);const b=(n.paragraphs?.[0]||"").split(new RegExp("(?<=\\.)\\s"))[0];return e.jsxs("section",{id:"top",ref:m,className:`pr-hero ${_==="live"?"is-gl":""} ${_==="live"&&y?"has-text":""} ${_==="failed"?"is-flat":""} ${x?"is-up":""}`,"aria-labelledby":"pr-hero-name",children:[e.jsx("canvas",{ref:r,className:"pr-hero__gl","aria-hidden":"true"}),e.jsxs("div",{className:"pr-hero__flat","aria-hidden":"true",children:[e.jsx("span",{className:"pr-hero__chip pr-hero__chip--lens"}),e.jsx("span",{className:"pr-hero__chip pr-hero__chip--prism"}),e.jsx("span",{className:"pr-hero__chip pr-hero__chip--pill"})]}),e.jsxs("div",{className:"pr-wrap pr-hero__inner",children:[e.jsxs("div",{className:"pr-hero__top",children:[e.jsxs("p",{className:"pr-hero__status pr-hero__in",style:{"--d":0},children:[e.jsx("span",{className:"pr-live","aria-hidden":"true"})," Open to engineering roles"]}),e.jsxs("p",{className:"pr-hero__where pr-hero__in",style:{"--d":1},children:[s.title,e.jsxs("span",{children:[s.location," · ",e.jsx("time",{children:t})," IST"]})]})]}),e.jsxs("h1",{id:"pr-hero-name",className:"pr-hero__name",children:[e.jsx("span",{className:"pr-hero__line",ref:c,children:s.firstName}),e.jsx("span",{className:"pr-hero__line pr-hero__line--2",ref:f,children:s.lastName})]}),e.jsxs("div",{className:"pr-hero__foot",children:[e.jsx("p",{className:"pr-hero__lede pr-hero__in",style:{"--d":2},children:b}),e.jsxs("div",{className:"pr-hero__ctas pr-hero__in",style:{"--d":3},children:[e.jsxs(X,{tone:"ink",onClick:()=>he("#work"),children:["See the work ",e.jsx(Ke,{"aria-hidden":"true"})]}),e.jsxs(X,{as:tt,to:"/resume",label:"Résumé",children:["Résumé ",e.jsx(Q,{"aria-hidden":"true"})]})]}),e.jsxs("p",{className:"pr-hero__hint pr-hero__in",style:{"--d":4},"aria-hidden":"true",children:[e.jsx("span",{className:"pr-hero__sun"}),v?"Your pointer is the light. Move it.":"Your finger is the light. Touch the glass."]})]})]})]})},wt=s=>s.split(/(\*[^*]+\*)/g).filter(Boolean).flatMap(n=>{const m=n.startsWith("*")&&n.endsWith("*")&&n.length>2;return(m?n.slice(1,-1):n).split(/(\s+)/).filter(c=>c.length).map(c=>({w:c,marked:m,space:/^\s+$/.test(c)}))}),Nt=({statement:s})=>{const n=g.useRef(null),m=g.useRef(null),r=g.useMemo(()=>wt(s),[s]);return g.useEffect(()=>{const c=n.current;if(!c)return;const f=[...c.querySelectorAll(".pr-word")];if(ce()){f.forEach(p=>p.style.setProperty("--f",1));return}const i=f.map(()=>0);let u=-1;const d=()=>{const p=c.getBoundingClientRect(),v=window.innerHeight;if(p.bottom<-v*.2||p.top>v*1.2)return;const a=v*.62,x=v*.22;let y=0;f.forEach((t,o)=>{const _=t.getBoundingClientRect(),l=_.top+_.height*.5+(_.left-p.left)/Math.max(1,p.width)*_.height*1.4,h=rt(a+x,a-x*.2,l);Math.abs(h-i[o])>.001&&(i[o]=h,t.style.setProperty("--f",h.toFixed(3))),y+=i[o]});const j=y/Math.max(1,f.length);if(Math.abs(j-u)>.002&&m.current){u=j;const t=.45+Math.pow(1-j,2)*9.5;m.current.textContent=j>.995?"In focus":`${t.toFixed(2)} m`,c.style.setProperty("--pr-focus",j.toFixed(3))}};return F.ticker.add(d),()=>F.ticker.remove(d)},[r]),e.jsx("section",{className:"pr-statement",ref:n,"aria-label":"In short",children:e.jsxs("div",{className:"pr-wrap pr-statement__inner",children:[e.jsxs("div",{className:"pr-statement__meta","aria-hidden":"true",children:[e.jsx("span",{className:"pr-label",children:"Focus"}),e.jsx("span",{className:"pr-statement__readout",ref:m,children:"9.95 m"}),e.jsx("span",{className:"pr-statement__ring",children:e.jsx("i",{})}),e.jsx("span",{className:"pr-label",children:"ƒ/1.4 · 50 mm"})]}),e.jsxs("p",{className:"pr-statement__text",children:[e.jsx("span",{className:"pr-sr",children:st(s)}),e.jsx("span",{"aria-hidden":"true",children:r.map((c,f)=>c.space?" ":e.jsx("span",{className:`pr-word ${c.marked?"is-marked":""}`,style:{"--k":K(f/r.length,0,1)},children:c.marked?e.jsx("em",{children:c.w}):c.w},f))})]})]})})},St=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform vec2 uRes;
uniform sampler2D uImg;
uniform vec2 uImgSize;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform float uTime;
uniform vec4 uLens;   // x, y, radius (px, y up), amount
uniform float uRib;   // flute width (px)
uniform float uAmt;   // how strongly the flutes bend (0 = clear glass)
uniform vec2 uLight;
uniform float uReady; // the photo has arrived
${xe}

// The photo is fitted to the frame's height, standing on its bottom edge.
vec4 photoAt(vec2 p) {
    vec2 uv = p / uRes;
    float ca = uRes.x / uRes.y;
    float ia = uImgSize.x / uImgSize.y;
    float h = 0.97;
    vec2 size = vec2(h * ia / ca, h);
    vec2 iuv = vec2((uv.x - 0.5) / size.x + 0.5, uv.y / size.y);
    if (iuv.x < 0.0 || iuv.x > 1.0 || iuv.y < 0.0 || iuv.y > 1.0) return vec4(0.0);
    return texture(uImg, iuv) * uReady;
}

vec3 wall(vec2 p) {
    vec2 uv = p / uRes;
    vec3 col = uPaper;
    // Lit from the light's side, falling off toward the far corner.
    float lit = dot(uv - 0.5, uLight) * 0.5 + 0.5;
    col *= mix(mix(0.9, 1.03, lit), mix(0.85, 1.25, lit), uDark);
    // A band of spectrum thrown across the wall, as if from a prism out of shot.
    vec2 dir = normalize(vec2(0.82, -0.57));
    float across = dot(uv - vec2(0.5, 0.56), vec2(-dir.y, dir.x));
    float along = dot(uv - vec2(0.5, 0.56), dir);
    float band = exp(-pow(across * 3.2, 2.0));
    float t = clamp(along * 1.1 + 0.5 + sin(uTime * 0.2) * 0.03, 0.0, 1.0);
    vec3 gel = spectral(t);
    vec3 lightGel = mix(vec3(1.0), gel * 1.25 + 0.15, 0.55);
    col = mix(col, col * lightGel, band * 0.55 * (1.0 - uDark));
    col += gel * band * 0.2 * uDark;
    // Grain, so the wall reads as paper and not as a gradient.
    col += (hash12(p) - 0.5) * 0.018;
    return col;
}

vec3 sceneAt(vec2 p) {
    vec4 ph = photoAt(p);
    vec3 photo = ph.rgb;
    // The photo is black and white: hold its blacks at the page's ink.
    vec3 lifted = mix(uInk * (1.0 - uDark) + vec3(0.02) * uDark, vec3(1.0), clamp(photo / max(ph.a, 1e-3), 0.0, 1.0)) * ph.a;
    return lifted + wall(p) * (1.0 - ph.a);
}

void main() {
    vec2 p = vUv * uRes;

    // The lens: clear glass, magnifying a little, with a refracting rim.
    vec2 q = p - uLens.xy;
    float d = length(q);
    float R = max(uLens.z, 1.0);
    float inLens = (1.0 - smoothstep(R - 1.5, R + 1.5, d)) * uLens.w;
    float rim = smoothstep(R * 0.7, R, d);
    vec2 lensOff = -q * (0.09 + rim * rim * 0.3);

    // The flutes.
    float lx = fract(p.x / uRib) - 0.5;
    float nx = lx * 2.0;
    float slope = nx / sqrt(max(1.0 - nx * nx * 0.9, 0.1));
    float amt = uAmt * (1.0 - inLens);
    vec2 ribOff = vec2(-slope * uRib * 0.85 * amt, 0.0);

    vec2 off = ribOff + lensOff * inLens;
    float spread = 0.07 * (amt + inLens * rim * 1.6);
    vec3 col;
    col.r = sceneAt(p + off * (1.0 - spread)).r;
    col.g = sceneAt(p + off).g;
    col.b = sceneAt(p + off * (1.0 + spread)).b;

    // Light on the flutes: a darker seam where two meet, a highlight on the side toward the light.
    float seam = smoothstep(0.32, 0.5, abs(lx));
    col *= 1.0 - amt * seam * mix(0.09, 0.3, uDark);
    float hl = pow(max(0.0, 1.0 - abs(lx + 0.2 * sign(uLight.x + 1e-4)) * 4.5), 3.0);
    col += amt * hl * mix(0.07, 0.05, uDark);

    // The lens's rim catches the light on one side.
    float ring = 1.0 - smoothstep(0.0, 2.2, abs(d - R));
    float facing = dot(normalize(q + 1e-5), uLight) * 0.5 + 0.5;
    col += ring * uLens.w * mix(0.15, 0.85, facing) * mix(0.8, 0.6, uDark);
    col *= 1.0 - (1.0 - smoothstep(0.0, R * 0.12, abs(d - R - R * 0.05))) * uLens.w * 0.1 * (1.0 - facing);

    outColor = vec4(col, 1.0);
}
`,Le={sunset:[.37,.8],blazer:[.52,.85]},$t=s=>(n,{still:m,invalidate:r})=>{const c=Re(n,{alpha:!1});if(!c)return null;const f=V(c,St),i=Me(c),u=new Image;let d=0,p=[1,1];u.decoding="async",u.onload=()=>{Ce(c,i,u),p=[u.naturalWidth,u.naturalHeight],d=1,r()},u.src=s.url;let v=2,a=2,x=1,y=1,j=1;const t={x:0,y:0,r:0,a:0,ready:!1},o={x:-.6,y:.8};let _=m?1:1.9;const l=()=>{const[h,b]=Le[s.key]||Le.sunset,$=p[0]/p[1],w=.97*j,k=w*$;return[y*.5+(h-.5)*k,j-b*w]};return{resize(h,b,$,w,k){v=h,a=b,x=$,y=w,j=k,n.width=h,n.height=b},frame(h,b){const $=$e(),w=n.getBoundingClientRect(),k=s.seen(),M=z.x-w.left,T=z.y-w.top,C=z.active&&M>=0&&T>=0&&M<=y&&T<=j,[L,q]=l();let N=L+(m?0:Math.sin(h*.37)*y*.07),R=q+(m?0:Math.sin(h*.53+1.2)*y*.05);C&&!m&&(N=M,R=T),(!t.ready||m)&&(t.x=N,t.y=R,t.ready=!0),t.x=G(t.x,N,C?10:2.2,b),t.y=G(t.y,R,C?10:2.2,b);const D=y*(C?.25:.21);t.r=m?D:G(t.r,k?D:0,3.5,b),t.a=m?1:G(t.a,k?1:0,3,b),_=m?1:G(_,k?1:1.9,1.6,b);let P,E;C&&!m?(P=M-y*.5,E=-(T-j*.4)):(P=-.62,E=.78);const B=Math.hypot(P,E)||1;o.x=G(o.x,P/B,4,b),o.y=G(o.y,E/B,4,b),A(c,f,{uRes:[v,a],uImg:{tex:i,unit:0},uImgSize:p,uPaper:$.paper,uInk:$.ink,uDark:$.dark,uTime:m?0:h,uLens:[t.x*x,(j-t.y)*x,t.r*x,t.a],uRib:K(y/22,10,26)*x,uAmt:_,uLight:[o.x,o.y],uReady:d}),I(c,null,v,a)},destroy(){u.onload=null,c.deleteTexture(i),c.deleteProgram(f.program),c.getExtension("WEBGL_lose_context")?.loseContext()}}},Rt=[{key:"yearsOfExperience",label:"Years shipping to production"},{key:"projectsCompleted",label:"Projects shipped"},{key:"technologiesUsed",label:"Technologies in daily use"},{key:"codeCommits",label:"Commits this year"}],Mt=({value:s,label:n})=>{const m=g.useRef(null),r=g.useRef(null),c=Number(s),f=String(s??""),i=Number.isFinite(c)&&f.includes(".")?f.split(".")[1].length:0;return g.useEffect(()=>{const u=m.current;if(!u||!Number.isFinite(c)||ce())return;let d=0;const p=new IntersectionObserver(([v])=>{if(!v.isIntersecting)return;p.disconnect();const a=performance.now(),x=y=>{const j=Math.min(1,(y-a)/1500),t=1-Math.pow(1-j,4);r.current&&(r.current.textContent=(c*t).toFixed(i)),u.style.setProperty("--blur",`${((1-t)*8).toFixed(2)}px`),u.style.setProperty("--split",`${((1-t)*6).toFixed(2)}px`),j<1&&(d=requestAnimationFrame(x))};d=requestAnimationFrame(x)},{threshold:.6});return p.observe(u),()=>{p.disconnect(),cancelAnimationFrame(d)}},[c,i]),e.jsxs("div",{className:"pr-reading",ref:m,children:[e.jsx("dt",{children:n}),e.jsx("dd",{children:e.jsx("span",{ref:r,children:f})})]})},Ct=({preface:s,profile:n,experience:m,education:r,portrait:c,n:f})=>{const i=g.useRef(null),u=g.useRef(null),d=g.useRef(!1),p=ne("(hover: hover) and (pointer: fine)"),[v,a]=g.useState(!1);ue(i,s);const x=xt(c),y=c==="blazer"?"blazer":"sunset",j=g.useCallback((h,b)=>$t({url:x,key:y,seen:()=>d.current})(h,b),[x,y]),[t]=fe(u,j,{maxDpr:2,key:x});g.useEffect(()=>{const h=u.current;if(!h)return;const b=new IntersectionObserver(([$])=>{$.isIntersecting&&(d.current=!0,a(!0))},{threshold:.3});return b.observe(h),()=>b.disconnect()},[]);const o=m.filter(h=>Ve(h.end)),[_,...l]=s.paragraphs||[];return e.jsx("section",{id:"about",ref:i,className:"pr-section pr-about","aria-labelledby":"about-title",children:e.jsxs("div",{className:"pr-wrap",children:[e.jsx(ve,{id:"about",n:f,label:"About",title:"The person behind the glass"}),e.jsxs("div",{className:"pr-about__grid",children:[e.jsxs("figure",{className:`pr-about__fig ${t==="failed"?"is-flat":""} ${v?"is-lit":""}`,children:[e.jsxs("div",{className:"pr-about__frame pr-rim",children:[e.jsx("canvas",{ref:u,className:"pr-about__gl","aria-hidden":"true"}),e.jsx("img",{className:"pr-about__img",src:x,alt:"",loading:"lazy",decoding:"async"}),e.jsx("span",{className:"pr-about__tag pr-about__tag--tl","aria-hidden":"true",children:"Fig. 1"}),e.jsx("span",{className:"pr-about__tag pr-about__tag--tr","aria-hidden":"true",children:"Reeded glass · 22 flutes"})]}),e.jsxs("figcaption",{children:[e.jsx("span",{children:n.name}),e.jsx("span",{children:p?"Move over the glass to see through it.":"Touch the glass to see through it."})]})]}),e.jsxs("div",{className:"pr-about__copy",children:[_&&e.jsx("p",{className:"pr-about__lead","data-rv":"rise",children:_}),l.map((h,b)=>e.jsx("p",{className:"pr-about__p","data-rv":"rise",style:{"--d":b+1},children:h},b)),o.length>0&&e.jsxs("p",{className:"pr-about__now","data-rv":"rise",style:{"--d":2},children:[e.jsx("span",{className:"pr-live","aria-hidden":"true"}),e.jsx("span",{className:"pr-label",children:"Now"}),e.jsx("span",{children:o.map((h,b)=>e.jsxs("span",{children:[b>0&&e.jsx("span",{"aria-hidden":"true",children:" · "}),h.role," at ",e.jsx("strong",{children:h.company})]},h.company))})]}),e.jsx("dl",{className:"pr-readings","data-rv":"kids",children:Rt.map(h=>e.jsx(Mt,{label:h.label,value:n.stats?.[h.key]},h.key))}),r?.length>0&&e.jsxs("div",{className:"pr-about__edu",children:[e.jsx("h3",{className:"pr-label",children:"Education"}),e.jsx("ul",{"data-rv":"kids",children:r.map(h=>e.jsxs("li",{children:[e.jsx("span",{className:"pr-about__years",children:h.years}),e.jsxs("span",{className:"pr-about__school",children:[e.jsx("strong",{children:h.degree}),h.school]}),e.jsx("span",{className:"pr-about__note",children:h.note})]},h.school))})]})]})]})]})})},Tt={prime:0,alpha:1,geojobs:2,voice:3,forms:4},Dt=5,Pt=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform sampler2D uPosterA;
uniform sampler2D uPosterB;
uniform float uMix;
uniform vec3 uGelA;
uniform vec3 uGelB;
uniform float uGrid;
uniform float uDpr;
uniform vec2 uLight;
${xe}

void main() {
    vec2 p = vUv * uRes;
    vec2 uv = vUv;
    vec3 gel = mix(uGelA, uGelB, smoothstep(0.0, 1.0, uMix));

    // Paper lit by a coloured gel from the light's side.
    vec3 col = uPaper;
    float side = dot(uv - 0.5, uLight) * 0.8 + 0.5;
    float pool = smoothstep(1.15, 0.0, length((uv - 0.5 - uLight * 0.32) * vec2(1.0, 1.2)));
    col = mix(col, col * mix(vec3(1.0), gel * 1.3 + 0.12, 0.26), pool * (1.0 - uDark));
    col += gel * pool * 0.16 * uDark;
    col *= mix(mix(0.95, 1.02, side), 1.0, uDark);

    // Dot grid.
    vec2 g = (mod(p + uGrid * 0.5, uGrid) - uGrid * 0.5) / uDpr;
    float grid = 1.0 - smoothstep(0.5, 1.3, length(g));
    col = mix(col, uInk, grid * mix(0.1, 0.14, uDark));

    // The poster: the outgoing name breaks up along noise as the next one forms.
    float w = sin(uMix * PI);
    float n = fbm(p / (90.0 * uDpr) + vec2(uTime * 0.05, 0.0));
    vec2 warp = (vec2(fbm(p / (70.0 * uDpr) + 3.1), fbm(p / (70.0 * uDpr) + 7.7)) - 0.5) * 60.0 * uDpr * w;
    float a = texture(uPosterA, (p + warp) / uRes).a;
    float b = texture(uPosterB, (p - warp) / uRes).a;
    float m = smoothstep(n - 0.1, n + 0.1, uMix * 1.3 - 0.15);
    float ink = mix(a, b, m);
    col = mix(col, uInk, ink * 0.94);
    outColor = vec4(col, 1.0);
}
`,Et=s=>`#version 300 es
precision highp float;
#define TAPS ${s}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uScene;
uniform vec2 uCenter;
uniform float uS;      // size unit (px)
uniform float uA;      // shape now
uniform float uB;      // shape next
uniform float uT;      // morph, 0..1
uniform float uTime;
uniform vec2 uDrop;    // the pointer's drop
uniform float uDropR;
${xe}

float bars(vec2 p, float S, float t) {
    float d = 1e5;
    for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float x = (fi - 1.5) * 0.78 * S;
        float h = S * (0.55 + 0.42 * (0.5 + 0.5 * sin(t * 0.9 + fi * 1.7)) + fi * 0.16);
        float base = -1.15 * S;
        d = smin(d, sdBox(p - vec2(x, base + h * 0.5), vec2(0.27 * S, h * 0.5), 0.22 * S), 0.12 * S);
    }
    return d;
}

float bottle(vec2 p, float S, float t) {
    p = rot(0.22 + sin(t * 0.6) * 0.06) * p;
    float body = sdBox(p - vec2(0.0, -0.4 * S), vec2(0.6 * S, 0.88 * S), 0.42 * S);
    float shoulder = sdCircle(p - vec2(0.0, 0.42 * S), 0.46 * S);
    float neck = sdBox(p - vec2(0.0, 0.92 * S), vec2(0.21 * S, 0.34 * S), 0.1 * S);
    float cap = sdBox(p - vec2(0.0, 1.3 * S), vec2(0.27 * S, 0.12 * S), 0.06 * S);
    float d = smin(body, shoulder, 0.3 * S);
    d = smin(d, neck, 0.22 * S);
    return smin(d, cap, 0.06 * S);
}

float pins(vec2 p, float S, float t) {
    float d = sdPin(p - vec2(0.0, 0.18 * S + sin(t * 1.1) * 0.06 * S), 0.72 * S);
    d = smin(d, sdPin(p - vec2(-1.42 * S, -0.62 * S + sin(t * 1.1 + 2.0) * 0.07 * S), 0.38 * S), 0.1 * S);
    d = smin(d, sdPin(p - vec2(1.38 * S, -0.42 * S + sin(t * 1.1 + 4.0) * 0.07 * S), 0.44 * S), 0.1 * S);
    return d;
}

float rings(vec2 p, float S, float t) {
    float d = sdCircle(p, 0.42 * S * (1.0 + 0.06 * sin(t * 2.4)));
    for (int i = 0; i < 2; i++) {
        float fi = float(i);
        float r = (0.92 + fi * 0.56) * S + sin(t * 1.6 - fi * 1.2) * 0.07 * S;
        d = smin(d, sdRing(p, r, 0.09 * S), 0.08 * S);
    }
    return d;
}

float form(vec2 p, float S, float t) {
    float d = 1e5;
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float y = (0.78 - fi * 0.72) * S;
        float len = (fi == 1.0 ? 0.55 : 1.0) * S;
        d = smin(d, sdSegment(p, vec2(-1.2 * S, y), vec2(-1.2 * S + len + 0.6 * S, y), 0.2 * S), 0.04 * S);
    }
    vec2 c = p - vec2(1.0 * S, -0.66 * S);
    float button = sdCircle(c, 0.34 * S * (1.0 + 0.04 * sin(t * 2.0)));
    return smin(d, button, 0.05 * S);
}

float lens(vec2 p, float S, float t) {
    float d = sdCircle(p - vec2(-0.35 * S, 0.1 * S), 0.78 * S);
    return smin(d, sdRing(p - vec2(0.75 * S, -0.35 * S), 0.62 * S, 0.12 * S), 0.2 * S);
}

float shape(float id, vec2 p, float S, float t) {
    if (id < 0.5) return bars(p, S, t);
    if (id < 1.5) return bottle(p, S, t);
    if (id < 2.5) return pins(p, S, t);
    if (id < 3.5) return rings(p, S, t);
    if (id < 4.5) return form(p, S, t);
    return lens(p, S, t);
}

float map(vec2 p) {
    vec2 q = p - uCenter;
    // Mid-morph the glass gathers itself a little, like liquid finding its new shape.
    float squeeze = 1.0 - 0.12 * sin(uT * PI);
    q /= squeeze;
    float e = uT * uT * (3.0 - 2.0 * uT);
    float d = mix(shape(uA, q, uS, uTime), shape(uB, q, uS, uTime), e) * squeeze;
    if (uDropR > 0.5) d = smin(d, sdCircle(p - uDrop, uDropR), uS * 0.35);
    return d;
}
${ht}

void main() {
    vec2 p = vUv * uRes;
    outColor = vec4(composite(p), 1.0);
}
`,Lt=(s,n,m,r,c,f)=>{s.width=Math.max(2,Math.round(m)),s.height=Math.max(2,Math.round(r));const i=s.getContext("2d");i.setTransform(1,0,0,1,0,0),i.clearRect(0,0,s.width,s.height),i.fillStyle="#fff",i.textBaseline="alphabetic";const u=n.length?n:["—"],d=m*.06,p=m-d*2;let v=r*.42;i.font=`800 ${v}px ${f}`;const a=-.045,x=l=>(i.font=`800 ${l}px ${f}`,Math.max(...u.map(h=>i.measureText(h).width+h.length*l*a)));v=Math.min(v,v*p/Math.max(1,x(v))),v=Math.min(v,r*.8/(u.length*.86));const y=x(v),j=Math.max(0,Math.min(m*.12,p-y));i.font=`800 ${v}px ${f}`,"letterSpacing"in i&&(i.letterSpacing=`${v*a}px`);const t=v*.86,o=t*u.length;let _=(r-o)/2+v*.74;return u.forEach((l,h)=>{i.fillText(l,d+h%2*j,_),_+=t}),"letterSpacing"in i&&(i.letterSpacing="0px"),s},At=s=>(n,{still:m})=>{const r=Re(n,{alpha:!1});if(!r)return null;const c=V(r,Pt),f=V(r,Et(s.taps||6)),i=s.projects.map(()=>({tex:Me(r),canvas:document.createElement("canvas")}));let u=null,d=2,p=2,v=1,a=1,x=1,y=!0,j=0;const t={x:-.6,y:.8},o={x:0,y:0,r:0},_=()=>document.fonts?.check(`800 100px ${s.font}`)?(s.projects.forEach((l,h)=>{Lt(i[h].canvas,l.words,d,p,v,s.font),Ce(r,i[h].tex,i[h].canvas)}),!0):!1;return{resize(l,h,b,$,w){d=l,p=h,v=b,a=$,x=w,n.width=l,n.height=h,me(r,u),u=ke(r,l,h,{float:!1}),y=!0},refresh(){y=!0},frame(l,h){y&&_()&&(y=!1);const b=$e(),$=s.projects.length,w=K(s.progress(),0,Math.max(0,$-1));j=m?Math.round(w):G(j,w,7,h);const k=K(Math.floor(j),0,$-1),M=K(k+1,0,$-1),T=j-k,C=K((T-.18)/.64,0,1),L=s.projects[k],q=s.projects[M],N=n.getBoundingClientRect(),R=z.x-N.left,D=z.y-N.top,P=z.active&&!z.touch&&R>=0&&D>=0&&R<=a&&D<=x;let E=-.62,B=.78;if(P&&!m)E=R-a*.5,B=-(D-x*.45);else if(!m){const U=2.25+Math.sin(l*.2)*.45;E=Math.cos(U),B=Math.sin(U)}const O=Math.hypot(E,B)||1;t.x=G(t.x,E/O,4,h),t.y=G(t.y,B/O,4,h);const W=Math.hypot(t.x,t.y)||1,ee=Math.min(a,x*1.25)*.19;o.x=G(o.x,R,14,h),o.y=G(o.y,D,14,h),o.r=G(o.r,P&&!m?ee*.3:0,P?9:6,h),A(r,c,{uRes:[d,p],uTime:m?3:l,uPaper:b.paper,uInk:b.ink,uDark:b.dark,uPosterA:{tex:i[k].tex,unit:0},uPosterB:{tex:i[M].tex,unit:1},uMix:C,uGelA:L.gel,uGelB:q.gel,uGrid:Math.max(16,Math.round(ee*.16))*v,uDpr:v,uLight:[t.x/W,t.y/W]}),I(r,u);const Z=ee*v;A(r,f,{uRes:[d,p],uScene:{tex:u.tex,unit:2},uCenter:[d*.5,p*.47],uS:Z,uA:L.shape,uB:q.shape,uT:C,uTime:m?3:l,uDrop:[o.x*v,(x-o.y)*v],uDropR:o.r>1?o.r*v:0,uBevel:Z*.42,uDepth:Z*.42,uThick:Z*.5,uIor:1.5,uDisp:.12,uLight:[t.x/W,t.y/W],uDark:b.dark,uShadow:Z*.22,uTint:b.tint}),I(r,null,d,p)},destroy(){me(r,u),i.forEach(l=>r.deleteTexture(l.tex)),r.deleteProgram(c.program),r.deleteProgram(f.program),r.getExtension("WEBGL_lose_context")?.loseContext()}}},It={prime:470,alpha:530,geojobs:585,voice:640,forms:420},oe=(s,n)=>It[s.key]??430+n*47%230,qe=s=>s.map((n,m)=>({...n,k:at(n)||`project-${m+1}`})),Ne=s=>{if(Array.isArray(s.stage)&&s.stage.length)return s.stage.slice(0,2);const n=String(s.title||"").toUpperCase().split(/\s+/).filter(Boolean);return n.length<=2?n:[n[0],n.slice(1).join(" ")]},Bt=({projects:s,github:n,n:m})=>{const r=g.useRef(null),c=g.useRef(null),f=g.useRef(null),i=g.useRef(null),u=g.useRef(0),[d,p]=g.useState(0),v=ne("(max-width: 959px)"),a=g.useMemo(()=>qe(s),[s]);ue(r,a);const x=g.useMemo(()=>a.map((l,h)=>({shape:Tt[l.key]??Dt,words:Ne(l),gel:nt(oe(l,h))})),[a]),y=g.useCallback((l,h)=>At({projects:x,progress:()=>u.current,font:ae,taps:v?4:6})(l,h),[x,v]),[j,t]=fe(c,y,{maxDpr:1.75,key:`${v}-${a.length}`});g.useEffect(()=>{let l=!0;return document.fonts?.load(`800 100px ${ae}`).then(()=>{l&&(t.current.scene?.refresh?.(),t.current.kick())}),()=>{l=!1}},[t,j]),g.useEffect(()=>{const l=f.current;if(!l)return;let h=-1;const b=()=>{const $=l.children;if(!$.length)return;const w=window.innerHeight,k=$[0].getBoundingClientRect();if($[$.length-1].getBoundingClientRect().bottom<-w||k.top>w*2)return;let T=w*.5;if(v&&i.current){const N=i.current.getBoundingClientRect().bottom;T=N+(w-N)*.42}const C=[...$].map(N=>{const R=N.getBoundingClientRect();return R.top+R.height*.5});let L=0;if(T<=C[0])L=0;else if(T>=C[C.length-1])L=C.length-1;else for(let N=0;N<C.length-1;N++)if(T>=C[N]&&T<C[N+1]){L=N+(T-C[N])/Math.max(1,C[N+1]-C[N]);break}u.current=L;const q=K(Math.round(L),0,$.length-1);q!==h&&(h=q,p(q),t.current.kick())};return b(),F.ticker.add(b),()=>F.ticker.remove(b)},[v,a.length,t]);const o=a[d]||a[0],_=o?oe(o,d):500;return e.jsxs("section",{id:"work",ref:r,className:"pr-section pr-work","aria-labelledby":"work-title",children:[e.jsx("div",{className:"pr-wrap",children:e.jsx(ve,{id:"work",n:m,label:"Work",title:"Selected work",note:`${a.length} systems, each shown as a piece of glass in the shape of what it does. Scroll and it changes shape; open one for the whole story.`})}),e.jsxs("div",{className:"pr-wrap pr-work__body",children:[e.jsxs("div",{className:"pr-work__stage",ref:i,children:[e.jsxs(ge,{className:`pr-work__frame pr-rim ${j==="failed"?"is-flat":""}`,to:{hash:`${se}${o?.k}`},state:{pr:"keep"},"aria-label":o?`Open the case study: ${o.title}`:void 0,style:{"--gel":re(_)},children:[e.jsx("canvas",{ref:c,className:"pr-work__gl","aria-hidden":"true"}),e.jsx("span",{className:"pr-work__flat","aria-hidden":"true",children:Ne(o||{}).map(l=>e.jsx("span",{children:l},l))}),e.jsxs("span",{className:"pr-work__hud pr-work__hud--tl","aria-hidden":"true",children:["Specimen ",ie(d+1)," / ",ie(a.length)]}),e.jsxs("span",{className:"pr-work__hud pr-work__hud--tr","aria-hidden":"true",children:[e.jsx("i",{}),_," nm"]}),e.jsxs("span",{className:"pr-work__hud pr-work__hud--bl","aria-hidden":"true",children:[e.jsx("strong",{children:o?.title},o?.k),e.jsx("span",{children:o?.kicker})]}),e.jsxs("span",{className:"pr-work__hud pr-work__hud--br","aria-hidden":"true",children:["Open ",e.jsx(Q,{})]})]}),e.jsx("ol",{className:"pr-work__ticks","aria-hidden":"true",children:a.map((l,h)=>e.jsx("li",{className:h===d?"is-on":"",style:{"--c":re(oe(l,h))}},l.k))})]}),e.jsx("ol",{className:"pr-work__list",ref:f,children:a.map((l,h)=>e.jsxs("li",{className:`pr-proj ${h===d?"is-active":""}`,style:{"--c":re(oe(l,h))},children:[e.jsxs("p",{className:"pr-proj__meta",children:[e.jsx("span",{className:"pr-proj__n",children:ie(h+1)}),e.jsx("span",{children:l.kicker}),l.year&&e.jsx("span",{children:l.year})]}),e.jsx("h3",{className:"pr-proj__title",children:e.jsx(ge,{to:{hash:`${se}${l.k}`},state:{pr:"keep"},children:l.title})}),l.deck&&e.jsx("p",{className:"pr-proj__deck",children:l.deck}),l.techStack?.length>0&&e.jsx("ul",{className:"pr-proj__stack","aria-label":"Built with",children:l.techStack.slice(0,7).map(b=>e.jsx("li",{children:b},b))}),e.jsxs("div",{className:"pr-proj__ctas",children:[e.jsxs(X,{as:ge,tone:"ink",to:{hash:`${se}${l.k}`},state:{pr:"keep"},className:"pr-btn--small",children:["Case study ",e.jsx(Q,{"aria-hidden":"true"})]}),l.liveUrl&&e.jsxs(X,{as:"a",href:l.liveUrl,target:"_blank",rel:"noreferrer",className:"pr-btn--small",children:[ze(l.liveUrl)||"Live"," ",e.jsx(Q,{"aria-hidden":"true"})]}),l.githubUrl&&e.jsxs(X,{as:"a",href:l.githubUrl,target:"_blank",rel:"noreferrer",className:"pr-btn--small","aria-label":`${l.title} on GitHub`,children:[e.jsx(Ue,{"aria-hidden":"true"})," Code"]})]})]},l.k))})]}),n&&e.jsx("div",{className:"pr-wrap pr-work__more",children:e.jsxs("a",{href:n,target:"_blank",rel:"noreferrer",children:["More on GitHub ",e.jsx(Q,{"aria-hidden":"true"})]})})]})},Ut=({projects:s})=>{const{hash:n,state:m}=Be(),r=We(),c=g.useMemo(()=>qe(s),[s]),f=n.startsWith(se)?decodeURIComponent(n.slice(se.length)):null,i=f?c.findIndex(w=>w.k===f):-1,u=i>=0,[d,p]=g.useState(i),v=g.useRef(null),a=g.useRef(null),x=g.useRef(null),y=g.useRef(null),j=g.useRef(!1);u&&i!==d&&p(i);const t=c[u?i:d],o=w=>{const k=c[(w+c.length)%c.length];r({hash:`${se}${k.k}`},{replace:!0,state:{pr:"keep"}})},_=()=>{m?.pr==="keep"&&window.history.length>1&&window.history.state?.idx>0?r(-1):r({hash:""},{replace:!0,state:{pr:"keep"}})};g.useLayoutEffect(()=>{const w=v.current,k=a.current;if(!w||!k)return;const M=ce();if(u&&!j.current){j.current=!0,y.current=document.activeElement,ye(!0),w.classList.add("is-open"),k.scrollTop=0;const T=k.querySelectorAll("[data-case-in]");M?(F.set(k,{yPercent:0,opacity:1}),F.set(T,{opacity:1,y:0,filter:"none"})):(F.fromTo(k,{yPercent:104},{yPercent:0,duration:1.05,ease:"pr-glass"}),F.fromTo(T,{opacity:0,y:30,filter:"blur(10px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.9,ease:"pr-out",stagger:.06,delay:.25})),requestAnimationFrame(()=>k.querySelector(".pr-case__close")?.focus({preventScroll:!0}))}else!u&&j.current&&(j.current=!1,ye(!1),F.to(k,{yPercent:104,duration:M?0:.7,ease:"power3.in",onComplete:()=>w.classList.remove("is-open")}),y.current?.isConnected&&y.current.focus({preventScroll:!0}))},[u]),g.useEffect(()=>()=>{j.current&&ye(!1)},[]),g.useEffect(()=>{!u||ce()||!x.current||(a.current.scrollTo({top:0}),F.fromTo(x.current.querySelectorAll("[data-case-in]"),{opacity:0,filter:"blur(8px)",x:16},{opacity:1,filter:"blur(0px)",x:0,duration:.6,ease:"pr-out",stagger:.04}))},[i]),g.useEffect(()=>{if(!u)return;const w=k=>{if(!ot(k)&&(k.key==="Escape"&&_(),k.key==="ArrowRight"&&o(i+1),k.key==="ArrowLeft"&&o(i-1),k.key==="Tab")){const M=[...a.current.querySelectorAll("a, button")].filter(T=>!T.disabled);if(!M.length)return;k.shiftKey&&document.activeElement===M[0]?(k.preventDefault(),M[M.length-1].focus()):!k.shiftKey&&document.activeElement===M[M.length-1]&&(k.preventDefault(),M[0].focus())}};return window.addEventListener("keydown",w),()=>window.removeEventListener("keydown",w)});const l=u?i:Math.max(0,d),h=c[(l-1+c.length)%c.length],b=c[(l+1)%c.length],$=t?oe(t,l):500;return e.jsxs("div",{className:"pr-case",ref:v,inert:!u,"aria-hidden":!u,children:[e.jsx("div",{className:"pr-case__veil",onClick:_}),e.jsx("article",{className:"pr-case__sheet pr-rim",ref:a,role:"dialog","aria-modal":"true","aria-labelledby":"pr-case-title",style:{"--c":re($)},children:t&&e.jsxs("div",{className:"pr-case__in",ref:x,children:[e.jsxs("header",{className:"pr-case__bar",children:[e.jsxs("span",{className:"pr-label",children:["Case study ",ie(l+1)," / ",ie(c.length)," · ",$," nm"]}),e.jsxs("button",{type:"button",className:"pr-case__close",onClick:_,"aria-label":"Close the case study",children:[e.jsx(Xe,{"aria-hidden":"true"}),e.jsx("span",{children:"Esc"})]})]}),e.jsxs("div",{className:"pr-case__hero",children:[e.jsxs("p",{className:"pr-case__kicker","data-case-in":!0,children:[e.jsx("i",{"aria-hidden":"true"}),t.kicker,t.year&&e.jsx("span",{children:t.year})]}),e.jsx("h2",{id:"pr-case-title",className:"pr-case__title","data-case-in":!0,children:t.title}),t.deck&&e.jsx("p",{className:"pr-case__deck","data-case-in":!0,children:t.deck})]}),e.jsx("div",{className:"pr-case__plate","data-case-in":!0,"aria-hidden":"true",children:Ne(t).map(w=>e.jsx("span",{children:w},w))}),e.jsxs("div",{className:"pr-case__grid",children:[e.jsx("div",{className:"pr-case__body",children:(t.body?.length?t.body:[t.deck]).filter(Boolean).map((w,k)=>e.jsx("p",{"data-case-in":!0,children:w},k))}),e.jsxs("aside",{className:"pr-case__spec","data-case-in":!0,children:[e.jsxs("dl",{children:[t.year&&e.jsxs("div",{children:[e.jsx("dt",{children:"Year"}),e.jsx("dd",{children:t.year})]}),t.category&&e.jsxs("div",{children:[e.jsx("dt",{children:"Kind"}),e.jsx("dd",{children:t.category})]}),t.techStack?.length>0&&e.jsxs("div",{children:[e.jsx("dt",{children:"Built with"}),e.jsx("dd",{children:e.jsx("ul",{className:"pr-case__chips",children:t.techStack.map(w=>e.jsx("li",{children:w},w))})})]})]}),e.jsxs("div",{className:"pr-case__links",children:[t.liveUrl&&e.jsxs(X,{as:"a",tone:"ink",href:t.liveUrl,target:"_blank",rel:"noreferrer",children:["Visit ",ze(t.liveUrl)," ",e.jsx(Q,{"aria-hidden":"true"})]}),t.githubUrl&&e.jsxs(X,{as:"a",href:t.githubUrl,target:"_blank",rel:"noreferrer",children:[e.jsx(Ue,{"aria-hidden":"true"})," Source"]}),!t.liveUrl&&!t.githubUrl&&e.jsx("p",{className:"pr-case__private",children:"Private client work: no public link."})]})]})]}),c.length>1&&e.jsxs("nav",{className:"pr-case__nav","aria-label":"More case studies",children:[e.jsxs("button",{type:"button",onClick:()=>o(l-1),children:[e.jsxs("span",{className:"pr-label",children:[e.jsx(Ze,{"aria-hidden":"true"})," Previous"]}),e.jsx("strong",{children:h.title})]}),e.jsxs("button",{type:"button",onClick:()=>o(l+1),children:[e.jsxs("span",{className:"pr-label",children:["Next ",e.jsx(Je,{"aria-hidden":"true"})]}),e.jsx("strong",{children:b.title})]})]})]})})]})},Se=new Date,Ae=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"],Ie=s=>{if(Ve(s))return Se;const n=String(s||"").toLowerCase().match(/([a-z]{3})[a-z]*\.?\s+(\d{4})/);if(n&&Ae.includes(n[1]))return new Date(Number(n[2]),Ae.indexOf(n[1]),1);const m=String(s||"").match(/(\d{4})/);return m?new Date(Number(m[1]),0,1):null},Gt=(s,n)=>(n.getFullYear()-s.getFullYear())*12+(n.getMonth()-s.getMonth())+1,Ft=s=>{const n=Math.floor(s/12),m=s%12;return[n&&`${n} yr`,m&&`${m} mo`].filter(Boolean).join(" ")||"1 mo"},Vt=({experience:s,n})=>{const m=g.useRef(null),r=g.useRef(null),c=g.useRef(null),[f,i]=g.useState(0);ue(m,s);const u=g.useMemo(()=>{const a=s.map(o=>{const _=Ie(o.start),l=Ie(o.end)||_;return{...o,a:_,b:l}}),x=a.filter(o=>o.a);if(!x.length)return a.map((o,_)=>({...o,x0:_/Math.max(1,a.length),x1:(_+1)/Math.max(1,a.length),nm:420+_*60}));const y=Math.min(...x.map(o=>o.a.getTime())),j=Math.max(Se.getTime(),...x.map(o=>o.b.getTime())),t=o=>K((o.getTime()-y)/Math.max(1,j-y),0,1);return a.map((o,_)=>{const l=o.a?t(o.a):_/a.length,h=o.b?t(o.b):l;return{...o,x0:l,x1:Math.max(h,l+.01),nm:Math.round(415+l*250),len:o.a&&o.b?Ft(Gt(o.a,o.b)):""}})},[s]),d=g.useMemo(()=>{const a=u.filter(t=>t.a);if(!a.length)return[];const x=Math.min(...a.map(t=>t.a.getTime())),y=Math.max(Se.getTime(),...a.map(t=>t.b.getTime())),j=[];for(let t=new Date(x).getFullYear()+1;t<=new Date(y).getFullYear();t++)j.push({y:t,x:(new Date(t,0,1).getTime()-x)/Math.max(1,y-x)});return j},[u]);g.useEffect(()=>{const a=r.current;if(!a)return;let x=-1;const y=()=>{const j=[...a.children];if(!j.length)return;const t=window.innerHeight,o=a.getBoundingClientRect();if(o.bottom<-t||o.top>t*2)return;const _=t*.5;let l=0,h=1/0;j.forEach((k,M)=>{const T=k.getBoundingClientRect(),C=_<T.top?T.top-_:_>T.bottom?_-T.bottom:0;C<h&&(h=C,l=M)});const b=j[l].getBoundingClientRect(),$=K((_-b.top)/Math.max(1,b.height),0,1),w=u[l];if(w&&c.current){const k=w.x0+(w.x1-w.x0)*$;c.current.style.transform=`translateX(${(k*100).toFixed(3)}cqw)`}l!==x&&(x=l,i(l))};return y(),F.ticker.add(y),()=>F.ticker.remove(y)},[u]);const p=a=>{if(!Fe()||ce())return;const x=a.currentTarget,y=x.getBoundingClientRect(),j=(a.clientX-y.left)/y.width,t=(a.clientY-y.top)/y.height;x.style.setProperty("--mx",`${(j*100).toFixed(1)}%`),x.style.setProperty("--my",`${(t*100).toFixed(1)}%`),x.style.setProperty("--ry",`${((j-.5)*3).toFixed(2)}deg`),x.style.setProperty("--rx",`${((.5-t)*3).toFixed(2)}deg`)},v=a=>{a.currentTarget.style.setProperty("--rx","0deg"),a.currentTarget.style.setProperty("--ry","0deg")};return e.jsx("section",{id:"experience",ref:m,className:"pr-section pr-xp","aria-labelledby":"experience-title",children:e.jsxs("div",{className:"pr-wrap",children:[e.jsx(ve,{id:"experience",n,label:"Experience",title:"A spectrum of work",note:"Every job leaves a line in the light, where it began. Newest at the red end."}),e.jsxs("div",{className:"pr-xp__scope","data-rv":"draw","aria-hidden":"true",children:[e.jsxs("div",{className:"pr-xp__strip",children:[e.jsx("span",{className:"pr-xp__rainbow"}),u.map((a,x)=>e.jsxs("span",{className:`pr-xp__line ${x===f?"is-on":""}`,style:{left:`${a.x0*100}%`,width:`${(a.x1-a.x0)*100}%`,"--c":re(a.nm)},children:[e.jsx("i",{}),e.jsxs("b",{children:[e.jsx("span",{children:String(x+1).padStart(2,"0")})," ",a.company]})]},`${a.company}-${x}`)),e.jsx("span",{className:"pr-xp__scan",ref:c})]}),e.jsxs("div",{className:"pr-xp__axis",children:[d.map(a=>e.jsx("span",{style:{left:`${a.x*100}%`},children:a.y},a.y)),e.jsx("span",{className:"pr-xp__now",children:"Now"})]})]}),e.jsx("ol",{className:"pr-xp__list",ref:r,children:u.map((a,x)=>e.jsxs("li",{className:`pr-job ${x===f?"is-on":""}`,style:{"--c":re(a.nm)},onPointerMove:p,onPointerLeave:v,children:[e.jsx("span",{className:"pr-job__sheen","aria-hidden":"true"}),e.jsxs("div",{className:"pr-job__when",children:[e.jsx("span",{className:"pr-job__n",children:String(x+1).padStart(2,"0")}),e.jsxs("span",{children:[a.start," – ",a.end]}),a.len&&e.jsx("span",{className:"pr-job__len",children:a.len}),e.jsxs("span",{className:"pr-job__nm",children:[e.jsx("i",{"aria-hidden":"true"}),a.nm," nm"]})]}),e.jsxs("div",{className:"pr-job__main",children:[e.jsxs("h3",{className:"pr-job__title",children:[a.role,e.jsxs("span",{children:[a.company,a.place&&e.jsxs("small",{children:[" · ",a.place]})]})]}),a.summary&&e.jsx("p",{className:"pr-job__summary",children:a.summary}),a.points?.length>0&&e.jsx("ul",{className:"pr-job__points",children:a.points.map((y,j)=>e.jsx("li",{children:y},j))}),a.tags?.length>0&&e.jsx("ul",{className:"pr-job__tags","aria-label":"Tools",children:a.tags.map(y=>e.jsx("li",{className:"pr-chip",children:y},y))})]})]},`${a.company}-${x}`))})]})})},zt={Backend:{kind:"lens",name:"Convex lens"},Database:{kind:"prism",name:"Prism"},DevOps:{kind:"splitter",name:"Beam splitter"},Tools:{kind:"aperture",name:"Aperture"},Frontend:{kind:"concave",name:"Concave lens"},Other:{kind:"grating",name:"Grating"}},Y=1e3,le=180,S=82,Ot=({kind:s,x:n,on:m,i:r})=>{const c="url(#pr-bench-glass)";let f;return s==="lens"?f=e.jsx("path",{d:`M${n} ${S-40} C${n+15} ${S-22} ${n+15} ${S+22} ${n} ${S+40} C${n-15} ${S+22} ${n-15} ${S-22} ${n} ${S-40}Z`}):s==="concave"?f=e.jsx("path",{d:`M${n-11} ${S-40} L${n+11} ${S-40} C${n+3} ${S-16} ${n+3} ${S+16} ${n+11} ${S+40} L${n-11} ${S+40} C${n-3} ${S+16} ${n-3} ${S-16} ${n-11} ${S-40}Z`}):s==="prism"?f=e.jsx("path",{d:`M${n} ${S-36} L${n+31} ${S+22} L${n-31} ${S+22}Z`}):s==="splitter"?f=e.jsxs("g",{children:[e.jsx("rect",{x:n-26,y:S-26,width:"52",height:"52",rx:"3"}),e.jsx("path",{d:`M${n-26} ${S+26} L${n+26} ${S-26}`,className:"pr-bench__seam"})]}):s==="grating"?f=e.jsxs("g",{children:[e.jsx("rect",{x:n-8,y:S-40,width:"16",height:"80",rx:"3"}),Array.from({length:9},(i,u)=>e.jsx("path",{d:`M${n-8} ${S-34+u*8.5} L${n+8} ${S-34+u*8.5}`,className:"pr-bench__seam"},u))]}):f=e.jsxs("g",{children:[e.jsx("rect",{x:n-5,y:S-44,width:"10",height:"34",rx:"2"}),e.jsx("rect",{x:n-5,y:S+10,width:"10",height:"34",rx:"2"})]}),e.jsxs("g",{className:`pr-bench__el ${m?"is-on":""}`,style:{"--i":r},fill:c,children:[e.jsx("g",{className:"pr-bench__drop",children:f}),e.jsx("path",{className:"pr-bench__post",d:`M${n} ${S+46} L${n} ${le-34}`}),e.jsx("rect",{className:"pr-bench__foot",x:n-16,y:le-36,width:"32",height:"7",rx:"2"})]})},qt=s=>{const n=[0,...s,Y],m=f=>f===0||f===Y?10:22;let r=`M0 ${S-m(0)}`,c="";for(let f=1;f<n.length;f++){const i=n[f-1],u=n[f],d=(i+u)/2;r+=` C${i+(d-i)*.6} ${S-m(i)} ${d-(d-i)*.4} ${S-2} ${d} ${S-2}`,r+=` C${d+(u-d)*.4} ${S-2} ${u-(u-d)*.6} ${S-m(u)} ${u} ${S-m(u)}`}for(let f=n.length-1;f>0;f--){const i=n[f],u=n[f-1],d=(i+u)/2;c+=` C${i-(i-d)*.6} ${S+m(i)} ${d+(i-d)*.4} ${S+2} ${d} ${S+2}`,c+=` C${d-(d-u)*.4} ${S+2} ${u+(d-u)*.6} ${S+m(u)} ${u} ${S+m(u)}`}return`${r} L${Y} ${S+m(Y)}${c} Z`},Wt=({skills:s,groups:n,n:m})=>{const r=g.useRef(null),[c,f]=g.useState(null);ue(r,s);const i=g.useMemo(()=>{const p=new Set(n.map(v=>v.key));return n.map(v=>({...v,...zt[v.key]||{kind:"lens",name:"Lens"},items:s.filter(a=>a.category===v.key||v.key==="Other"&&!p.has(a.category)).map(a=>a.name)})).filter(v=>v.items.length)},[s,n]),u=i.map((p,v)=>Y/i.length*(v+.5)),d=qt(u);return e.jsx("section",{id:"stack",ref:r,className:"pr-section pr-stack","aria-labelledby":"stack-title",children:e.jsxs("div",{className:"pr-wrap",children:[e.jsx(ve,{id:"stack",n:m,label:"Stack",title:"The optical bench",note:"The tools the work passes through, a group to each element. The beam picks up a colour at every one."}),e.jsx("div",{className:"pr-bench","data-rv":"draw",style:{"--n":i.length},children:e.jsxs("svg",{className:"pr-bench__svg",viewBox:`0 0 ${Y} ${le}`,role:"img","aria-label":"A beam of light passing through one optical element per group of tools",children:[e.jsxs("defs",{children:[e.jsxs("linearGradient",{id:"pr-bench-spectrum",x1:"0",x2:"1",y1:"0",y2:"0",children:[e.jsx("stop",{offset:"0",stopColor:"#ffffff",stopOpacity:"0.9"}),e.jsx("stop",{offset:"0.12",stopColor:"#7a3cff"}),e.jsx("stop",{offset:"0.3",stopColor:"#2f6bff"}),e.jsx("stop",{offset:"0.45",stopColor:"#12c6e0"}),e.jsx("stop",{offset:"0.6",stopColor:"#3ee07a"}),e.jsx("stop",{offset:"0.74",stopColor:"#f5e33a"}),e.jsx("stop",{offset:"0.87",stopColor:"#ff9a1f"}),e.jsx("stop",{offset:"1",stopColor:"#ff3d5a"})]}),e.jsxs("linearGradient",{id:"pr-bench-glass",x1:"0",x2:"1",y1:"0",y2:"1",children:[e.jsx("stop",{offset:"0",className:"pr-bench__ga"}),e.jsx("stop",{offset:"1",className:"pr-bench__gb"})]})]}),e.jsx("path",{className:"pr-bench__rail",d:`M0 ${le-29} L${Y} ${le-29}`}),e.jsxs("g",{className:"pr-bench__beam",children:[e.jsx("path",{d,fill:"url(#pr-bench-spectrum)",className:"pr-bench__envelope"}),e.jsx("path",{d:`M0 ${S} L${Y} ${S}`,stroke:"url(#pr-bench-spectrum)",className:"pr-bench__ray"}),e.jsx("path",{d:`M0 ${S} L${Y} ${S}`,stroke:"url(#pr-bench-spectrum)",className:"pr-bench__photons"})]}),i.map((p,v)=>e.jsx(Ot,{kind:p.kind,x:u[v],i:v,on:c===p.key},p.key))]})}),e.jsx("ol",{className:"pr-bench__lanes","data-rv":"kids",style:{"--n":i.length},children:i.map((p,v)=>e.jsxs("li",{className:`pr-lane ${c===p.key?"is-on":""}`,onPointerEnter:()=>f(p.key),onPointerLeave:()=>f(null),children:[e.jsxs("p",{className:"pr-lane__el",children:["E",v+1," · ",p.name]}),e.jsxs("h3",{className:"pr-lane__title",children:[p.label," ",e.jsx("span",{children:p.items.length})]}),p.note&&e.jsx("p",{className:"pr-lane__note",children:p.note}),e.jsx("ul",{className:"pr-lane__list",children:p.items.map(a=>e.jsx("li",{children:a},a))})]},p.key))})]})})},H=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
`,Ht=`${H}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;
void main() {
    vec2 p = vUv - uPoint;
    p.x *= uAspect;
    vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
    outColor = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`,Yt=`${H}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDissipation;
void main() {
    vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
    outColor = texture(uSource, coord) / (1.0 + uDissipation * uDt);
}`,de=`
uniform vec2 uTexel;
vec2 L() { return vUv - vec2(uTexel.x, 0.0); }
vec2 R() { return vUv + vec2(uTexel.x, 0.0); }
vec2 T() { return vUv + vec2(0.0, uTexel.y); }
vec2 B() { return vUv - vec2(0.0, uTexel.y); }
`,Kt=`${H}
uniform sampler2D uVelocity;
${de}
void main() {
    float l = texture(uVelocity, L()).x;
    float r = texture(uVelocity, R()).x;
    float t = texture(uVelocity, T()).y;
    float b = texture(uVelocity, B()).y;
    vec2 c = texture(uVelocity, vUv).xy;
    // Walls: the flow cannot leave the frame.
    if (L().x < 0.0) l = -c.x;
    if (R().x > 1.0) r = -c.x;
    if (T().y > 1.0) t = -c.y;
    if (B().y < 0.0) b = -c.y;
    outColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`,Xt=`${H}
uniform sampler2D uVelocity;
${de}
void main() {
    float l = texture(uVelocity, L()).y;
    float r = texture(uVelocity, R()).y;
    float t = texture(uVelocity, T()).x;
    float b = texture(uVelocity, B()).x;
    outColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}`,Zt=`${H}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uCurlAmt;
uniform float uDt;
${de}
void main() {
    float l = texture(uCurl, L()).x;
    float r = texture(uCurl, R()).x;
    float t = texture(uCurl, T()).x;
    float b = texture(uCurl, B()).x;
    float c = texture(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
    force /= length(force) + 1e-4;
    force *= uCurlAmt * c;
    force.y *= -1.0;
    vec2 v = texture(uVelocity, vUv).xy + force * uDt;
    outColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`,Jt=`${H}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
${de}
void main() {
    float l = texture(uPressure, L()).x;
    float r = texture(uPressure, R()).x;
    float t = texture(uPressure, T()).x;
    float b = texture(uPressure, B()).x;
    float d = texture(uDivergence, vUv).x;
    outColor = vec4((l + r + b + t - d) * 0.25, 0.0, 0.0, 1.0);
}`,Qt=`${H}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
${de}
void main() {
    float l = texture(uPressure, L()).x;
    float r = texture(uPressure, R()).x;
    float t = texture(uPressure, T()).x;
    float b = texture(uPressure, B()).x;
    vec2 v = texture(uVelocity, vUv).xy - vec2(r - l, t - b);
    outColor = vec4(v, 0.0, 1.0);
}`,es=`${H}
uniform sampler2D uTarget;
uniform float uValue;
void main() {
    outColor = uValue * texture(uTarget, vUv);
}`,ts=`${H}
uniform vec2 uRes;
uniform sampler2D uDye;
uniform sampler2D uVelocity;
uniform sampler2D uText;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform float uWarp;
uniform float uDpr;
uniform float uGrid;
${xe}
void main() {
    vec2 p = vUv * uRes;
    vec2 vel = texture(uVelocity, vUv).xy;
    vec3 dye = texture(uDye, vUv).rgb;

    // The headline, carried a little by the flow, its colours parting where it moves fastest.
    vec2 shift = vel * uWarp / uRes;
    float r = texture(uText, vUv - shift * 1.18).a;
    float g = texture(uText, vUv - shift).a;
    float b = texture(uText, vUv - shift * 0.82).a;

    vec3 col = uPaper;
    vec2 gp = (mod(p + uGrid * 0.5, uGrid) - uGrid * 0.5) / uDpr;
    float grid = 1.0 - smoothstep(0.5, 1.3, length(gp));
    col = mix(col, uInk, grid * mix(0.08, 0.12, uDark));

    // Light mode: the colour is a wash of tinted light on paper. Dark mode: light on black.
    float amount = clamp(max(dye.r, max(dye.g, dye.b)), 0.0, 1.0);
    vec3 hue = dye / max(amount, 1e-3);
    vec3 washed = mix(col, col * (hue * 0.75 + 0.3), amount * 0.8);
    col = mix(washed, col + dye * 0.9, uDark);

    col.r = mix(col.r, uInk.r, r);
    col.g = mix(col.g, uInk.g, g);
    col.b = mix(col.b, uInk.b, b);
    outColor = vec4(col, 1.0);
}`,ss=`${H}
uniform vec2 uRes;
uniform sampler2D uText;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform float uDpr;
uniform float uGrid;
void main() {
    vec2 p = vUv * uRes;
    vec3 col = uPaper;
    vec2 gp = (mod(p + uGrid * 0.5, uGrid) - uGrid * 0.5) / uDpr;
    float grid = 1.0 - smoothstep(0.5, 1.3, length(gp));
    col = mix(col, uInk, grid * mix(0.08, 0.12, uDark));
    col = mix(col, uInk, texture(uText, vUv).a);
    outColor = vec4(col, 1.0);
}`,rs=s=>(n,{still:m})=>{const r=Re(n,{alpha:!1});if(!r)return null;const c=r.__float&&!m,f=Me(r),i=document.createElement("canvas"),u=V(r,c?ts:ss),d=c?{splat:V(r,Ht),advect:V(r,Yt),divergence:V(r,Kt),curl:V(r,Xt),vorticity:V(r,Zt),pressure:V(r,Jt),gradient:V(r,Qt),fade:V(r,es)}:null;let p=2,v=2,a=1,x=1,y=1,j=!0,t=null,o=null,_=null,l=null,h=null;const b={x:0,y:0,inside:!1};let $=0,w=!1,k=Math.random();const M=N=>{const R=p/v;return R>1?[Math.round(N*R),N]:[N,Math.round(N/R)]},T=()=>{const[N,R]=M(s.small?96:128),[D,P]=M(s.small?320:512);t&&t.width===N&&t.height===R&&o.width===D&&o.height===P||([t,o,_,l,h].forEach(E=>me(r,E)),w=!1,t=je(r,N,R,{channels:2}),o=je(r,D,P,{channels:4}),_=je(r,N,R,{channels:1}),l=ke(r,N,R,{channels:1}),h=ke(r,N,R,{channels:1}))},C=(N,R,D,P,E,B)=>{const O=p/v;A(r,d.splat,{uTarget:{tex:t.read.tex,unit:0},uAspect:O,uPoint:[N,R],uColor:[D,P,0],uRadius:B}),I(r,t.write),t.swap(),A(r,d.splat,{uTarget:{tex:o.read.tex,unit:0},uAspect:O,uPoint:[N,R],uColor:E,uRadius:B}),I(r,o.write),o.swap()},L=N=>{k=(k+.071)%1;const R=k,D=[Math.max(0,1-Math.abs(R*3-2.6)*1.4),Math.max(0,1-Math.abs(R*3-1.5)*1.3),Math.max(0,1-Math.abs(R*3-.4)*1.3)],P=Math.max(...D)||1;return D.map(E=>E/P*N)},q=N=>{const R=t.texel;A(r,d.curl,{uVelocity:{tex:t.read.tex,unit:0},uTexel:R}),I(r,h),A(r,d.vorticity,{uVelocity:{tex:t.read.tex,unit:0},uCurl:{tex:h.tex,unit:1},uCurlAmt:22,uDt:N,uTexel:R}),I(r,t.write),t.swap(),A(r,d.divergence,{uVelocity:{tex:t.read.tex,unit:0},uTexel:R}),I(r,l),A(r,d.fade,{uTarget:{tex:_.read.tex,unit:0},uValue:.8}),I(r,_.write),_.swap();for(let D=0;D<18;D++)A(r,d.pressure,{uPressure:{tex:_.read.tex,unit:0},uDivergence:{tex:l.tex,unit:1},uTexel:R}),I(r,_.write),_.swap();A(r,d.gradient,{uPressure:{tex:_.read.tex,unit:0},uVelocity:{tex:t.read.tex,unit:1},uTexel:R}),I(r,t.write),t.swap(),A(r,d.advect,{uVelocity:{tex:t.read.tex,unit:0},uSource:{tex:t.read.tex,unit:0},uTexel:R,uDt:N,uDissipation:.9}),I(r,t.write),t.swap(),A(r,d.advect,{uVelocity:{tex:t.read.tex,unit:0},uSource:{tex:o.read.tex,unit:1},uTexel:R,uDt:N,uDissipation:.45}),I(r,o.write),o.swap()};return{resize(N,R,D,P,E){p=N,v=R,a=D,x=P,y=E,n.width=N,n.height=R,j=!0,c&&T()},refresh(){j=!0},frame(N,R){j&&s.text(i,p,v,a)&&(Ce(r,f,i),j=!1);const D=$e(),P=Math.max(18,Math.round(x/60))*a;if(!c){A(r,u,{uRes:[p,v],uText:{tex:f,unit:0},uPaper:D.paper,uInk:D.ink,uDark:D.dark,uDpr:a,uGrid:P}),I(r,null,p,v);return}const E=Math.min(R,1/30),B=n.getBoundingClientRect(),O=z.x-B.left,W=z.y-B.top,ee=z.active&&O>=0&&W>=0&&O<=x&&W<=y;if(ee){if(b.inside){const U=O-b.x,te=W-b.y;Math.abs(U)+Math.abs(te)>.5&&C(O/x,1-W/y,U*9,-te*9,L(z.touch?.55:.4),.0024)}b.x=O,b.y=W}b.inside=ee;const Z=(U,te,J,pe,Te)=>{const De=Math.cos(J+Math.PI/2)*.03,Pe=Math.sin(J+Math.PI/2)*.03;C(U+De,te+Pe,Math.cos(J)*pe,Math.sin(J)*pe,L(Te),.006),C(U-De,te-Pe,-Math.cos(J)*pe*.6,-Math.sin(J)*pe*.6,L(Te*.8),.005)};if(!w){w=!0;for(let U=0;U<5;U++)Z(.15+Math.random()*.7,.2+Math.random()*.6,Math.random()*6.28,380,.4)}if($-=E,$<=0&&(!ee||performance.now()-z.moved>1600)){$=.45+Math.random()*.4;const U=N*.7+Math.random()*6.28,te=.5+Math.cos(N*.31)*.36,J=.5+Math.sin(N*.47)*.3;Z(te,J,U,320,.36)}q(E),A(r,u,{uRes:[p,v],uDye:{tex:o.read.tex,unit:0},uVelocity:{tex:t.read.tex,unit:1},uText:{tex:f,unit:2},uPaper:D.paper,uInk:D.ink,uDark:D.dark,uWarp:.012*(p/Math.max(1,t.width)),uDpr:a,uGrid:P}),I(r,null,p,v)},destroy(){[t,o,_,l,h].forEach(N=>me(r,N)),r.deleteTexture(f),r.deleteProgram(u.program),d&&Object.values(d).forEach(N=>r.deleteProgram(N.program)),r.getExtension("WEBGL_lose_context")?.loseContext()}}},ns=["Let’s make","light work","of it."],as=({profile:s,socials:n,n:m})=>{const r=g.useRef(null),c=g.useRef(null),f=g.useRef([]),i=ne("(max-width: 720px)"),u=ne("(hover: hover) and (pointer: fine)"),[d,p]=g.useState(!1),{time:v}=Ge();ue(r,n);const a=g.useCallback((t,o)=>rs({small:i,text:(_,l,h,b)=>{if(!c.current||!document.fonts?.check(`700 100px ${ae}`))return!1;const $=Oe(f.current,c.current);return $.length?(mt($,l,h,b,_),p(!0),!0):!1}})(t,o),[i]),[x,y]=fe(c,a,{maxDpr:1.5,key:i?"n":"w"});g.useEffect(()=>{const t=()=>{y.current.scene?.refresh?.(),y.current.kick()};let o=!0;document.fonts?.load(`700 100px ${ae}`).then(()=>o&&t());const _=new ResizeObserver(t);return f.current.forEach(l=>l&&_.observe(l)),()=>{o=!1,_.disconnect()}},[y,x]);const j=async()=>{const t=await it(s.email);lt(t?"Email copied":s.email)};return e.jsxs("section",{id:"contact",ref:r,className:"pr-contact","aria-labelledby":"contact-title",children:[e.jsxs("div",{className:`pr-contact__stage ${x==="live"&&d?"is-gl":""}`,children:[e.jsx("canvas",{ref:c,className:"pr-contact__gl","aria-hidden":"true"}),e.jsxs("div",{className:"pr-wrap pr-contact__inner",children:[e.jsx("div",{className:"pr-contact__band",children:e.jsx(ft,{id:"contact",n:m,label:"Contact"})}),e.jsx("h2",{id:"contact-title",className:"pr-contact__title",children:ns.map((t,o)=>e.jsx("span",{className:"pr-contact__line",ref:_=>f.current[o]=_,children:t},t))}),e.jsxs("p",{className:"pr-contact__hint","aria-hidden":"true",children:[e.jsx("span",{className:"pr-hero__sun"}),u?"Stir the light: move across it.":"Stir the light: swipe sideways across it."]})]})]}),e.jsxs("div",{className:"pr-wrap pr-contact__body",children:[e.jsx("p",{className:"pr-contact__lede","data-rv":"rise",children:"Open to software and forward-deployed engineering roles. Email is the quickest way to reach me."}),e.jsxs("div",{className:"pr-contact__ctas","data-rv":"rise",style:{"--d":1},children:[e.jsxs(X,{as:"a",tone:"ink",href:`mailto:${s.email}`,children:["Write to me ",e.jsx(Q,{"aria-hidden":"true"})]}),e.jsxs(X,{onClick:j,"aria-label":`Copy ${s.email}`,children:[s.email," ",e.jsx(Qe,{"aria-hidden":"true"})]})]}),e.jsxs("ul",{className:"pr-contact__socials","data-rv":"kids",children:[n.map(t=>e.jsx("li",{children:e.jsxs("a",{href:t.url,target:"_blank",rel:"noreferrer",children:[e.jsx("span",{children:t.platform}),e.jsx(Q,{"aria-hidden":"true"})]})},t.platform)),e.jsx("li",{className:"pr-contact__clock",children:e.jsxs("span",{children:[s.location," · ",e.jsx("time",{children:v})," IST"]})})]})]}),e.jsx("footer",{className:"pr-foot",children:e.jsxs("div",{className:"pr-wrap pr-foot__in",children:[e.jsxs("p",{children:["© ",new Date().getFullYear()," ",s.name]}),e.jsx("p",{className:"pr-foot__colophon",children:"Set in Funnel Display, Funnel Sans and Martian Mono. The glass, the light and the fluid are drawn live in WebGL 2."}),e.jsxs("button",{type:"button",className:"pr-foot__top",onClick:()=>he(0),children:["Back to the top ",e.jsx(et,{"aria-hidden":"true"})]})]})})]})};let _e=0;const os=()=>{const s=g.useRef(null),n=g.useRef(null),m=g.useRef(null),r=g.useRef(null),c=g.useRef(null),f=g.useRef(null);return g.useEffect(()=>{const i=s.current;if(!i)return;_e+=1;const u=!document.documentElement.classList.contains("light"),d={v:380};let p=!1;const v=()=>{p||(p=!0,Ee())},a=F.timeline({onComplete:v});a.set(i,{autoAlpha:1}).fromTo(n.current,{scaleX:0},{scaleX:1,duration:1.15,ease:"pr-sweep"},.25).fromTo(d,{v:380},{v:780,duration:1.15,ease:"pr-sweep",onUpdate:()=>{c.current&&(c.current.textContent=`${Math.round(d.v)} nm`)}},.25).to(f.current,{opacity:1,duration:.4},.3).to(n.current,{scaleY:70,opacity:0,duration:.6,ease:"power2.in"},1.3).fromTo(m.current,{scaleY:.004,opacity:1},{scaleY:1,duration:.65,ease:"pr-out"},1.35).to(f.current,{opacity:0,duration:.25},1.45).fromTo(r.current,{opacity:0},{opacity:u?.9:1,duration:.45,ease:"power2.in"},1.7).set(m.current,{opacity:0},2.16).add(()=>ct(),2.2).to(i,{autoAlpha:0,duration:u?.55:.75,ease:"power2.out"},2.2);const x=()=>{a.progress(1),v()},y=j=>{j.key!=="Tab"&&x()};return window.addEventListener("keydown",y),window.addEventListener("wheel",x,{passive:!0}),window.addEventListener("touchmove",x,{passive:!0}),()=>{_e-=1,a.kill(),window.removeEventListener("keydown",y),window.removeEventListener("wheel",x),window.removeEventListener("touchmove",x),setTimeout(()=>{_e||v()},0)}},[]),e.jsxs("div",{className:"pr-intro",ref:s,"aria-hidden":"true",onClick:()=>Ee(),children:[e.jsx("span",{className:"pr-intro__band",ref:m}),e.jsx("span",{className:"pr-intro__line",ref:n}),e.jsx("span",{className:"pr-intro__white",ref:r}),e.jsxs("p",{className:"pr-intro__caption",ref:f,children:[e.jsx("span",{ref:c,children:"380 nm"}),e.jsx("span",{children:"Every colour, added up"})]})]})},is=()=>{const{hash:s,key:n,state:m}=Be(),r=g.useRef(!0);g.useEffect(()=>{const c=r.current;if(r.current=!1,m?.pr==="keep"||s.startsWith(se))return;if(!s){c&&he(0,{immediate:!0});return}const f=decodeURIComponent(s.slice(1));let i=0;const u=setInterval(()=>{const d=document.getElementById(f);if(d||i++>25){if(clearInterval(u),!d)return;const p=c||!!ut.get().wipe;p&&we.refresh(),he(d,{immediate:p})}},60);return()=>clearInterval(u)},[s,n,m])},ks=()=>{const s=gt(),{portrait:n}=He(),m=s.blogs.length>0,r=be(i=>i.intro);dt(),is();const c=g.useMemo(()=>["about","work","experience","stack",m&&"notes","contact"].filter(Boolean),[m]),f=i=>c.indexOf(i)+1;return g.useEffect(()=>{let i=!0;return document.fonts?.ready.then(()=>i&&we.refresh()),()=>{i=!1}},[]),g.useEffect(()=>{const i=requestAnimationFrame(()=>we.refresh());return()=>cancelAnimationFrame(i)},[s]),e.jsxs(Ye,{home:!0,children:[e.jsxs("main",{id:"main",className:"pr-main",children:[e.jsx(kt,{profile:s.profile,preface:s.preface}),e.jsx(Nt,{statement:s.preface.statement}),e.jsx(Ct,{preface:s.preface,profile:s.profile,experience:s.experience,education:yt,portrait:n,n:f("about")}),e.jsx(Bt,{projects:s.projects,github:s.github,n:f("work")}),e.jsx(Vt,{experience:s.experience,n:f("experience")}),e.jsx(Wt,{skills:s.skills,groups:jt,n:f("stack")}),m&&e.jsx(vt,{blogs:s.blogs,n:f("notes")}),e.jsx(as,{profile:s.profile,socials:s.socials,n:f("contact")})]}),e.jsx(Ut,{projects:s.projects}),r&&e.jsx(os,{})]})};export{ks as default};
