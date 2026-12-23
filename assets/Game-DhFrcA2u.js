const Be="srgb",cr="srgb-linear",hr="linear",ve="srgb";const Ja="300 es";function Ec(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function ur(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Tc(){const s=ur("canvas");return s.style.display="block",s}const $a={};function dr(...s){const t="THREE."+s.shift();console.log(t,...s)}function wl(s){const t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Xt(...s){s=wl(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function de(...s){s=wl(s);const t="THREE."+s.shift();{const e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Un(...s){const t=s.join(" ");t in $a||($a[t]=!0,Xt(...s))}function Ac(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}const Rc={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3};class li{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const Ze=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Pr=Math.PI/180,fa=180/Math.PI;function Zn(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ze[s&255]+Ze[s>>8&255]+Ze[s>>16&255]+Ze[s>>24&255]+"-"+Ze[t&255]+Ze[t>>8&255]+"-"+Ze[t>>16&15|64]+Ze[t>>24&255]+"-"+Ze[e&63|128]+Ze[e>>8&255]+"-"+Ze[e>>16&255]+Ze[e>>24&255]+Ze[n&255]+Ze[n>>8&255]+Ze[n>>16&255]+Ze[n>>24&255]).toLowerCase()}function re(s,t,e){return Math.max(t,Math.min(e,s))}function Cc(s,t){return(s%t+t)%t}function Lr(s,t,e){return(1-e)*s+e*t}function pa(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Mr(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function El(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;const e=Mr(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Tl(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;const e=Mr(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}const Fa=class Fa{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Fa.prototype.isVector2=!0;let st=Fa;class ci{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[a+0],f=r[a+1],p=r[a+2],S=r[a+3];if(u!==S||l!==d||c!==f||h!==p){let v=l*d+c*f+h*p+u*S;v<0&&(d=-d,f=-f,p=-p,S=-S,v=-v);let m=1-o;if(v<.9995){const M=Math.acos(v),b=Math.sin(M);m=Math.sin(m*M)/b,o=Math.sin(o*M)/b,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+S*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+S*o;const M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*f-c*d,t[e+1]=l*p+h*d+c*u-o*f,t[e+2]=c*p+h*f+o*d-l*u,t[e+3]=h*p-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Xt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(re(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Ua=class Ua{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Qa.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Qa.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Dr.copy(this).projectOnVector(t),this.sub(Dr)}reflect(t){return this.sub(Dr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ua.prototype.isVector3=!0;let O=Ua;const Dr=new O,Qa=new ci,Oa=class Oa{constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],S=i[0],v=i[3],m=i[6],M=i[1],b=i[4],x=i[7],A=i[2],y=i[5],g=i[8];return r[0]=a*S+o*M+l*A,r[3]=a*v+o*b+l*y,r[6]=a*m+o*x+l*g,r[1]=c*S+h*M+u*A,r[4]=c*v+h*b+u*y,r[7]=c*m+h*x+u*g,r[2]=d*S+f*M+p*A,r[5]=d*v+f*b+p*y,r[8]=d*m+f*x+p*g,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=e*u+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const S=1/p;return t[0]=u*S,t[1]=(i*c-h*n)*S,t[2]=(o*n-i*a)*S,t[3]=d*S,t[4]=(h*e-i*l)*S,t[5]=(i*r-o*e)*S,t[6]=f*S,t[7]=(n*l-c*e)*S,t[8]=(a*e-n*r)*S,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Un("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Nr.makeScale(t,e)),this}rotate(t){return Un("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Nr.makeRotation(-t)),this}translate(t,e){return Un("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Nr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Oa.prototype.isMatrix3=!0;let Yt=Oa;const Nr=new Yt,ja=new Yt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),to=new Yt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Pc(){const s={enabled:!0,workingColorSpace:cr,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ve&&(i.r=On(i.r),i.g=On(i.g),i.b=On(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ve&&(i.r=Ni(i.r),i.g=Ni(i.g),i.b=Ni(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===""?hr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[cr]:{primaries:t,whitePoint:n,transfer:hr,toXYZ:ja,fromXYZ:to,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Be},outputColorSpaceConfig:{drawingBufferColorSpace:Be}},[Be]:{primaries:t,whitePoint:n,transfer:ve,toXYZ:ja,fromXYZ:to,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Be}}}),s}const ce=Pc();function On(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ni(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let fi;class Lc{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{fi===void 0&&(fi=ur("canvas")),fi.width=t.width,fi.height=t.height;const i=fi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=fi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ur("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=On(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(On(e[n]/255)*255):e[n]=On(e[n]);return{data:e,width:t.width,height:t.height}}else return Xt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Dc=0;class ba{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Dc++}),this.uuid=Zn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Ir(i[a].image)):r.push(Ir(i[a]))}else r=Ir(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function Ir(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Lc.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Xt("Texture: Unable to serialize Texture."),{})}let Nc=0;const Fr=new O;class $e extends li{constructor(t=$e.DEFAULT_IMAGE,e=$e.DEFAULT_MAPPING,n=1001,i=1001,r=1006,a=1008,o=1023,l=1009,c=$e.DEFAULT_ANISOTROPY,h=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Nc++}),this.uuid=Zn(),this.name="",this.source=new ba(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new st(0,0),this.repeat=new st(1,1),this.center=new st(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Yt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Fr).x}get height(){return this.source.getSize(Fr).y}get depth(){return this.source.getSize(Fr).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){Xt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){Xt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case 1e3:t.x=t.x-Math.floor(t.x);break;case 1001:t.x=t.x<0?0:1;break;case 1002:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case 1e3:t.y=t.y-Math.floor(t.y);break;case 1001:t.y=t.y<0?0:1;break;case 1002:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}$e.DEFAULT_IMAGE=null;$e.DEFAULT_MAPPING=300;$e.DEFAULT_ANISOTROPY=1;const Ba=class Ba{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){const e=re(t.w,-1,1);this.w=2*Math.acos(e);const n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],S=l[2],v=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-S)<.01&&Math.abs(p-v)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+S)<.1&&Math.abs(p+v)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(c+1)/2,x=(f+1)/2,A=(m+1)/2,y=(h+d)/4,g=(u+S)/4,w=(p+v)/4;return b>x&&b>A?b<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(b),i=y/n,r=g/n):x>A?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=y/i,r=w/i):A<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(A),n=g/r,i=w/r),this.set(n,i,r,e),this}let M=Math.sqrt((v-p)*(v-p)+(u-S)*(u-S)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(v-p)/M,this.y=(u-S)/M,this.z=(d-h)/M,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this.w=re(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this.w=re(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Ba.prototype.isVector4=!0;let xe=Ba;class Ic extends li{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e),this.textures=[];const i=n.count;for(let r=0;r<i;r++)this.textures[r]=new $e({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new ba(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class wn extends Ic{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Al extends $e{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Fc extends $e{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}const xr=class xr{constructor(t,e,n,i,r,a,o,l,c,h,u,d,f,p,S,v){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,S,v)}set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,S,v){const m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=S,m[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new xr().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,n=t.elements,i=1/pi.setFromMatrixColumn(t,0).length(),r=1/pi.setFromMatrixColumn(t,1).length(),a=1/pi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,f=a*u,p=o*h,S=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+p*c,e[5]=d-S*c,e[9]=-o*l,e[2]=S-d*c,e[6]=p+f*c,e[10]=a*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,p=c*h,S=c*u;e[0]=d+S*o,e[4]=p*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-p,e[6]=S+d*o,e[10]=a*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,p=c*h,S=c*u;e[0]=d-S*o,e[4]=-a*u,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*h,e[9]=S-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const d=a*h,f=a*u,p=o*h,S=o*u;e[0]=l*h,e[4]=p*c-f,e[8]=d*c+S,e[1]=l*u,e[5]=S*c+d,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const d=a*l,f=a*c,p=o*l,S=o*c;e[0]=l*h,e[4]=S-d*u,e[8]=p*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+p,e[10]=d-S*u}else if(t.order==="XZY"){const d=a*l,f=a*c,p=o*l,S=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+S,e[5]=a*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=o*h,e[10]=S*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Uc,t,Oc)}lookAt(t,e,n){const i=this.elements;return sn.subVectors(t,e),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),Gn.crossVectors(n,sn),Gn.lengthSq()===0&&(Math.abs(n.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),Gn.crossVectors(n,sn)),Gn.normalize(),xs.crossVectors(sn,Gn),i[0]=Gn.x,i[4]=xs.x,i[8]=sn.x,i[1]=Gn.y,i[5]=xs.y,i[9]=sn.y,i[2]=Gn.z,i[6]=xs.z,i[10]=sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],S=n[6],v=n[10],m=n[14],M=n[3],b=n[7],x=n[11],A=n[15],y=i[0],g=i[4],w=i[8],C=i[12],_=i[1],R=i[5],L=i[9],P=i[13],N=i[2],I=i[6],B=i[10],U=i[14],H=i[3],G=i[7],V=i[11],Z=i[15];return r[0]=a*y+o*_+l*N+c*H,r[4]=a*g+o*R+l*I+c*G,r[8]=a*w+o*L+l*B+c*V,r[12]=a*C+o*P+l*U+c*Z,r[1]=h*y+u*_+d*N+f*H,r[5]=h*g+u*R+d*I+f*G,r[9]=h*w+u*L+d*B+f*V,r[13]=h*C+u*P+d*U+f*Z,r[2]=p*y+S*_+v*N+m*H,r[6]=p*g+S*R+v*I+m*G,r[10]=p*w+S*L+v*B+m*V,r[14]=p*C+S*P+v*U+m*Z,r[3]=M*y+b*_+x*N+A*H,r[7]=M*g+b*R+x*I+A*G,r[11]=M*w+b*L+x*B+A*V,r[15]=M*C+b*P+x*U+A*Z,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],S=t[7],v=t[11],m=t[15],M=l*f-c*d,b=o*f-c*u,x=o*d-l*u,A=a*f-c*h,y=a*d-l*h,g=a*u-o*h;return e*(S*M-v*b+m*x)-n*(p*M-v*A+m*y)+i*(p*b-S*A+m*g)-r*(p*x-S*y+v*g)}determinantAffine(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],S=t[13],v=t[14],m=t[15],M=e*o-n*a,b=e*l-i*a,x=e*c-r*a,A=n*l-i*o,y=n*c-r*o,g=i*c-r*l,w=h*S-u*p,C=h*v-d*p,_=h*m-f*p,R=u*v-d*S,L=u*m-f*S,P=d*m-f*v,N=M*P-b*L+x*R+A*_-y*C+g*w;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const I=1/N;return t[0]=(o*P-l*L+c*R)*I,t[1]=(i*L-n*P-r*R)*I,t[2]=(S*g-v*y+m*A)*I,t[3]=(d*y-u*g-f*A)*I,t[4]=(l*_-a*P-c*C)*I,t[5]=(e*P-i*_+r*C)*I,t[6]=(v*x-p*g-m*b)*I,t[7]=(h*g-d*x+f*b)*I,t[8]=(a*L-o*_+c*w)*I,t[9]=(n*_-e*L-r*w)*I,t[10]=(p*y-S*x+m*M)*I,t[11]=(u*x-h*y-f*M)*I,t[12]=(o*C-a*R-l*w)*I,t[13]=(e*R-n*C+i*w)*I,t[14]=(S*b-p*A-v*M)*I,t[15]=(h*A-u*b+d*M)*I,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,S=a*h,v=a*u,m=o*u,M=l*c,b=l*h,x=l*u,A=n.x,y=n.y,g=n.z;return i[0]=(1-(S+m))*A,i[1]=(f+x)*A,i[2]=(p-b)*A,i[3]=0,i[4]=(f-x)*y,i[5]=(1-(d+m))*y,i[6]=(v+M)*y,i[7]=0,i[8]=(p+b)*g,i[9]=(v-M)*g,i[10]=(1-(d+S))*g,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=pi.set(i[0],i[1],i[2]).length();const o=pi.set(i[4],i[5],i[6]).length(),l=pi.set(i[8],i[9],i[10]).length();r<0&&(a=-a),fn.copy(this);const c=1/a,h=1/o,u=1/l;return fn.elements[0]*=c,fn.elements[1]*=c,fn.elements[2]*=c,fn.elements[4]*=h,fn.elements[5]*=h,fn.elements[6]*=h,fn.elements[8]*=u,fn.elements[9]*=u,fn.elements[10]*=u,e.setFromRotationMatrix(fn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=2e3,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i);let p,S;if(l)p=r/(a-r),S=a*r/(a-r);else if(o===2e3)p=-(a+r)/(a-r),S=-2*a*r/(a-r);else if(o===2001)p=-a/(a-r),S=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=S,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=2e3,l=!1){const c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i);let p,S;if(l)p=1/(a-r),S=a/(a-r);else if(o===2e3)p=-2/(a-r),S=-(a+r)/(a-r);else if(o===2001)p=-1/(a-r),S=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=S,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};xr.prototype.isMatrix4=!0;let ge=xr;const pi=new O,fn=new ge,Uc=new O(0,0,0),Oc=new O(1,1,1),Gn=new O,xs=new O,sn=new O,eo=new ge,no=new ci;class Kn{constructor(t=0,e=0,n=0,i=Kn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(re(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-re(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(re(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-re(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(re(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-re(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Xt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return eo.makeRotationFromQuaternion(t),this.setFromRotationMatrix(eo,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return no.setFromEuler(this),this.setFromQuaternion(no,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Kn.DEFAULT_ORDER="XYZ";class Rl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Bc=0;const io=new O,mi=new ci,Rn=new ge,Ms=new O,Vi=new O,zc=new O,kc=new ci,so=new O(1,0,0),ro=new O(0,1,0),ao=new O(0,0,1),oo={type:"added"},Gc={type:"removed"},gi={type:"childadded",child:null},Ur={type:"childremoved",child:null};let Or=!0,Br=!0;class qe extends li{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Bc++}),this.uuid=Zn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=qe.DEFAULT_UP.clone();const t=new O,e=new Kn,n=new ci,i=new O(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ge},normalMatrix:{value:new Yt}}),this.matrix=new ge,this.matrixWorld=new ge,this.matrixAutoUpdate=Or,this.matrixWorldAutoUpdate=Br,this.matrixWorldNeedsUpdate=!1,this.layers=new Rl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return mi.setFromAxisAngle(t,e),this.quaternion.multiply(mi),this}rotateOnWorldAxis(t,e){return mi.setFromAxisAngle(t,e),this.quaternion.premultiply(mi),this}rotateX(t){return this.rotateOnAxis(so,t)}rotateY(t){return this.rotateOnAxis(ro,t)}rotateZ(t){return this.rotateOnAxis(ao,t)}translateOnAxis(t,e){return io.copy(t).applyQuaternion(this.quaternion),this.position.add(io.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(so,t)}translateY(t){return this.translateOnAxis(ro,t)}translateZ(t){return this.translateOnAxis(ao,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Rn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ms.copy(t):Ms.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Vi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Rn.lookAt(Vi,Ms,this.up):Rn.lookAt(Ms,Vi,this.up),this.quaternion.setFromRotationMatrix(Rn),i&&(Rn.extractRotation(i.matrixWorld),mi.setFromRotationMatrix(Rn),this.quaternion.premultiply(mi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(de("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(oo),gi.child=t,this.dispatchEvent(gi),gi.child=null):de("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Gc),Ur.child=t,this.dispatchEvent(Ur),Ur.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Rn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Rn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Rn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(oo),gi.child=t,this.dispatchEvent(gi),gi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Vi,t,zc),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Vi,kc,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Un('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Or}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Un('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Or=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Un('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Br}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Un('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Br=t}}qe.DEFAULT_UP=new O(0,1,0);class De extends qe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Hc={type:"move"};class zr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new De,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new De,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new De,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const S of t.hand.values()){const v=e.getJointPose(S,n),m=this._getHandJoint(c,S);v!==null&&(m.matrix.fromArray(v.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=v.radius),m.visible=v!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Hc)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new De;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Cl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pn={h:0,s:0,l:0},jn={h:0,s:0,l:0};function kr(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Ht{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Be){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=ce.workingColorSpace){return this.r=t,this.g=e,this.b=n,ce.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=ce.workingColorSpace){if(t=Cc(t,1),e=re(e,0,1),n=re(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=kr(a,r,t+1/3),this.g=kr(a,r,t),this.b=kr(a,r,t-1/3)}return ce.colorSpaceToWorking(this,i),this}setStyle(t,e=Be){function n(r){r!==void 0&&parseFloat(r)<1&&Xt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Xt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Xt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Be){const n=Cl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Xt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=On(t.r),this.g=On(t.g),this.b=On(t.b),this}copyLinearToSRGB(t){return this.r=Ni(t.r),this.g=Ni(t.g),this.b=Ni(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Be){return ce.workingToColorSpace(Je.copy(this),t),Math.round(re(Je.r*255,0,255))*65536+Math.round(re(Je.g*255,0,255))*256+Math.round(re(Je.b*255,0,255))}getHexString(t=Be){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.workingToColorSpace(Je.copy(this),e);const n=Je.r,i=Je.g,r=Je.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ce.workingColorSpace){return ce.workingToColorSpace(Je.copy(this),e),t.r=Je.r,t.g=Je.g,t.b=Je.b,t}getStyle(t=Be){ce.workingToColorSpace(Je.copy(this),t);const e=Je.r,n=Je.g,i=Je.b;return t!==Be?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(pn),this.setHSL(pn.h+t,pn.s+e,pn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(pn),t.getHSL(jn),pn.s===0&&(pn.h=jn.h),jn.s===0&&(jn.h=pn.h);const n=Lr(pn.h,jn.h,e),i=Lr(pn.s,jn.s,e),r=Lr(pn.l,jn.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Je=new Ht;Ht.NAMES=Cl;class wa{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ht(t),this.density=e}clone(){return new wa(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Vc extends qe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Kn,this.environmentIntensity=1,this.environmentRotation=new Kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const mn=new O,Cn=new O,Gr=new O,Pn=new O,vi=new O,_i=new O,lo=new O,Hr=new O,Vr=new O,Wr=new O,Xr=new xe,qr=new xe,Yr=new xe;class Fn{constructor(t=new O,e=new O,n=new O){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),mn.subVectors(t,e),i.cross(mn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){mn.subVectors(i,e),Cn.subVectors(n,e),Gr.subVectors(t,e);const a=mn.dot(mn),o=mn.dot(Cn),l=mn.dot(Gr),c=Cn.dot(Cn),h=Cn.dot(Gr),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Pn)===null?!1:Pn.x>=0&&Pn.y>=0&&Pn.x+Pn.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Pn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Pn.x),l.addScaledVector(a,Pn.y),l.addScaledVector(o,Pn.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return Xr.setScalar(0),qr.setScalar(0),Yr.setScalar(0),Xr.fromBufferAttribute(t,e),qr.fromBufferAttribute(t,n),Yr.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Xr,r.x),a.addScaledVector(qr,r.y),a.addScaledVector(Yr,r.z),a}static isFrontFacing(t,e,n,i){return mn.subVectors(n,e),Cn.subVectors(t,e),mn.cross(Cn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return mn.subVectors(this.c,this.b),Cn.subVectors(this.a,this.b),mn.cross(Cn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Fn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Fn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return Fn.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return Fn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Fn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;vi.subVectors(i,n),_i.subVectors(r,n),Hr.subVectors(t,n);const l=vi.dot(Hr),c=_i.dot(Hr);if(l<=0&&c<=0)return e.copy(n);Vr.subVectors(t,i);const h=vi.dot(Vr),u=_i.dot(Vr);if(h>=0&&u<=h)return e.copy(i);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(vi,a);Wr.subVectors(t,r);const f=vi.dot(Wr),p=_i.dot(Wr);if(p>=0&&f<=p)return e.copy(r);const S=f*c-l*p;if(S<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(_i,o);const v=h*p-f*u;if(v<=0&&u-h>=0&&f-p>=0)return lo.subVectors(r,i),o=(u-h)/(u-h+(f-p)),e.copy(i).addScaledVector(lo,o);const m=1/(v+S+d);return a=S*m,o=d*m,e.copy(n).addScaledVector(vi,a).addScaledVector(_i,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class hi{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(gn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(gn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=gn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,gn):gn.fromBufferAttribute(r,a),gn.applyMatrix4(t.matrixWorld),this.expandByPoint(gn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ys.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ys.copy(n.boundingBox)),ys.applyMatrix4(t.matrixWorld),this.union(ys)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,gn),gn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Wi),Ss.subVectors(this.max,Wi),xi.subVectors(t.a,Wi),Mi.subVectors(t.b,Wi),yi.subVectors(t.c,Wi),!Kr(Wc,xi,Mi,yi,Ss)))return!1;Hn.subVectors(Mi,xi),Vn.subVectors(yi,Mi),ti.subVectors(xi,yi);let e=[0,-Hn.z,Hn.y,0,-Vn.z,Vn.y,0,-ti.z,ti.y,Hn.z,0,-Hn.x,Vn.z,0,-Vn.x,ti.z,0,-ti.x,-Hn.y,Hn.x,0,-Vn.y,Vn.x,0,-ti.y,ti.x,0];return Kr(e,xi,Mi,yi,Ss)?(bs.crossVectors(Hn,Vn),e=[bs.x,bs.y,bs.z],Kr(e,xi,Mi,yi,Ss)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,gn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(gn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ln[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ln[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ln[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ln[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ln[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ln[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ln[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ln[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ln),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Ln=[new O,new O,new O,new O,new O,new O,new O,new O],gn=new O,ys=new hi,xi=new O,Mi=new O,yi=new O,Hn=new O,Vn=new O,ti=new O,Wi=new O,Ss=new O,bs=new O,ei=new O,Wc=[1,0,0,0,1,0,0,0,1];function Kr(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){ei.fromArray(s,r);const o=i.x*Math.abs(ei.x)+i.y*Math.abs(ei.y)+i.z*Math.abs(ei.z),l=t.dot(ei),c=e.dot(ei),h=n.dot(ei);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Fe=new O,ws=new st;let Xc=0;class Xe extends li{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Xc++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=t!==void 0?Mr(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)ws.fromBufferAttribute(this,e),ws.applyMatrix3(t),this.setXY(e,ws.x,ws.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyMatrix3(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyMatrix4(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyNormalMatrix(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.transformDirection(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):El(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Tl(t,this.array)}}class Pl extends Xe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Ll extends Xe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Jt extends Xe{constructor(t,e,n){super(new Float32Array(t),e,n)}}const qc=new hi,Xi=new O,Zr=new O;class ui{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):qc.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Xi.subVectors(t,this.center);const e=Xi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Xi,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Zr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Xi.copy(t.center).add(Zr)),this.expandByPoint(Xi.copy(t.center).sub(Zr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let Yc=0;const cn=new ge,Jr=new qe,Si=new O,rn=new hi,qi=new hi,Mn=new O,Es=new O,Ts=new O;class be extends li{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Yc++}),this.uuid=Zn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ec(t)?Ll:Pl)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Yt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return cn.makeRotationFromQuaternion(t),this.applyMatrix4(cn),this}rotateX(t){return cn.makeRotationX(t),this.applyMatrix4(cn),this}rotateY(t){return cn.makeRotationY(t),this.applyMatrix4(cn),this}rotateZ(t){return cn.makeRotationZ(t),this.applyMatrix4(cn),this}translate(t,e,n){return cn.makeTranslation(t,e,n),this.applyMatrix4(cn),this}scale(t,e,n){return cn.makeScale(t,e,n),this.applyMatrix4(cn),this}lookAt(t){return Jr.lookAt(t),Jr.updateMatrix(),this.applyMatrix4(Jr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Si).negate(),this.translate(Si.x,Si.y,Si.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Jt(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Xt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new hi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){de("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Es.addVectors(this.boundingBox.min,rn.min),Ts.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(Es),this.boundingBox.expandByPoint(Ts)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&de('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ui);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){de("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){const n=this.boundingSphere.center;if(rn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];qi.setFromBufferAttribute(o),this.morphTargetsRelative?(Es.addVectors(rn.min,qi.min),Ts.addVectors(rn.max,qi.max),rn.expandByPoint(Es),rn.expandByPoint(Ts)):(rn.expandByPoint(qi.min),rn.expandByPoint(qi.max))}rn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Mn.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Mn));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Mn.fromBufferAttribute(o,c),l&&(Si.fromBufferAttribute(t,c),Mn.add(Si)),i=Math.max(i,n.distanceToSquared(Mn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&de('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){de("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Xe(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let C=0;C<n.count;C++)o[C]=new O,l[C]=new O;const h=new O,u=new O,d=new O,f=new st,p=new st,S=new st,v=new O,m=new O;function M(C,_,R){c[C]=c[_]=c[R]=1,h.fromBufferAttribute(n,C),u.fromBufferAttribute(n,_),d.fromBufferAttribute(n,R),f.fromBufferAttribute(r,C),p.fromBufferAttribute(r,_),S.fromBufferAttribute(r,R),u.sub(h),d.sub(h),p.sub(f),S.sub(f);const L=1/(p.x*S.y-S.x*p.y);isFinite(L)&&(v.copy(u).multiplyScalar(S.y).addScaledVector(d,-p.y).multiplyScalar(L),m.copy(d).multiplyScalar(p.x).addScaledVector(u,-S.x).multiplyScalar(L),o[C].add(v),o[_].add(v),o[R].add(v),l[C].add(m),l[_].add(m),l[R].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let C=0,_=b.length;C<_;++C){const R=b[C],L=R.start,P=R.count;for(let N=L,I=Math.min(t.count,L+P);N<I;N+=3)M(t.getX(N+0),t.getX(N+1),t.getX(N+2))}const x=new O,A=new O,y=new O,g=new O;function w(C){y.fromBufferAttribute(i,C),g.copy(y);const _=o[C];x.copy(_),x.sub(y.multiplyScalar(y.dot(_))).normalize(),x.lengthSq()===0&&(Math.abs(g.x)<.9?x.set(1,0,0):x.set(0,1,0),x.crossVectors(g,x).normalize()),A.crossVectors(g,_);const L=A.dot(l[C])<0?-1:1;a.setXYZW(C,x.x,x.y,x.z,L)}for(let C=0,_=n.count;C<_;++C)c[C]&&w(C);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Xe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new O,r=new O,a=new O,o=new O,l=new O,c=new O,h=new O,u=new O;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),S=t.getX(d+1),v=t.getX(d+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,S),a.fromBufferAttribute(e,v),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,S),c.fromBufferAttribute(n,v),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(S,l.x,l.y,l.z),n.setXYZ(v,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Mn.fromBufferAttribute(t,e),Mn.normalize(),t.setXYZ(e,Mn.x,Mn.y,Mn.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,p=0;for(let S=0,v=l.length;S<v;S++){o.isInterleavedBufferAttribute?f=l[S]*o.data.stride+o.offset:f=l[S]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new Xe(d,h,u)}if(this.index===null)return Xt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new be,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Kc{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=Zn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=co(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=co(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function co(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Zn()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const je=new O;class fr{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?Mr(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)je.fromBufferAttribute(this,e),je.applyMatrix4(t),this.setXYZ(e,je.x,je.y,je.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)je.fromBufferAttribute(this,e),je.applyNormalMatrix(t),this.setXYZ(e,je.x,je.y,je.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)je.fromBufferAttribute(this,e),je.transformDirection(t),this.setXYZ(e,je.x,je.y,je.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){dr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new Xe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new fr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){dr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):El(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Tl(t,this.data.array)}}const $r=new O,Zc=new O,Jc=new Yt;class Xn{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=$r.subVectors(n,e).cross(Zc.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){const i=t.delta($r),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Jc.getNormalMatrix(t),i=this.coplanarPoint($r).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let $c=0;class zn extends li{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:$c++}),this.uuid=Zn(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ht(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){Xt(`Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){Xt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ht().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Xn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new st().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new st().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class ma extends zn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ht(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let bi;const Yi=new O,wi=new O,Ei=new O,Ti=new st,Ki=new st,Dl=new ge,As=new O,Zi=new O,Rs=new O,ho=new st,Qr=new st,uo=new st;class fo extends qe{constructor(t=new ma){if(super(),this.isSprite=!0,this.type="Sprite",bi===void 0){bi=new be;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Kc(e,5);bi.setIndex([0,1,2,0,2,3]),bi.setAttribute("position",new fr(n,3,0,!1)),bi.setAttribute("uv",new fr(n,2,3,!1))}this.geometry=bi,this.material=t,this.center=new st(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&de('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),wi.setFromMatrixScale(this.matrixWorld),Dl.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Ei.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&wi.multiplyScalar(-Ei.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const a=this.center;Cs(As.set(-.5,-.5,0),Ei,a,wi,i,r),Cs(Zi.set(.5,-.5,0),Ei,a,wi,i,r),Cs(Rs.set(.5,.5,0),Ei,a,wi,i,r),ho.set(0,0),Qr.set(1,0),uo.set(1,1);let o=t.ray.intersectTriangle(As,Zi,Rs,!1,Yi);if(o===null&&(Cs(Zi.set(-.5,.5,0),Ei,a,wi,i,r),Qr.set(0,1),o=t.ray.intersectTriangle(As,Rs,Zi,!1,Yi),o===null))return;const l=t.ray.origin.distanceTo(Yi);l<t.near||l>t.far||e.push({distance:l,point:Yi.clone(),uv:Fn.getInterpolation(Yi,As,Zi,Rs,ho,Qr,uo,new st),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}}function Cs(s,t,e,n,i,r){Ti.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Ki.x=r*Ti.x-i*Ti.y,Ki.y=i*Ti.x+r*Ti.y):Ki.copy(Ti),s.copy(t),s.x+=Ki.x,s.y+=Ki.y,s.applyMatrix4(Dl)}const Dn=new O,jr=new O,Ps=new O,Ls=new O;class Ea{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Dn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Dn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Dn.copy(this.origin).addScaledVector(this.direction,e),Dn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){jr.copy(t).add(e).multiplyScalar(.5),Ps.copy(e).sub(t).normalize(),Ls.copy(this.origin).sub(jr);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Ps),o=Ls.dot(this.direction),l=-Ls.dot(Ps),c=Ls.lengthSq(),h=Math.abs(1-a*a);let u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){const S=1/h;u*=S,d*=S,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(jr).addScaledVector(Ps,d),f}intersectSphere(t,e){if(t.radius<0)return null;Dn.subVectors(t.center,this.origin);const n=Dn.dot(this.direction),i=Dn.dot(Dn)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Dn)!==null}intersectTriangle(t,e,n,i,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,p=e.x-a.x,S=e.y-a.y,v=e.z-a.z,m=n.x-a.x,M=n.y-a.y,b=n.z-a.z,x=Math.abs(l),A=Math.abs(c),y=Math.abs(h);let g,w,C,_,R,L,P,N,I,B,U,H;if(x>=A&&x>=y?(C=l,L=u,I=p,H=m,l>=0?(g=c,w=h,_=d,R=f,P=S,N=v,B=M,U=b):(g=h,w=c,_=f,R=d,P=v,N=S,B=b,U=M)):A>=y?(C=c,L=d,I=S,H=M,c>=0?(g=h,w=l,_=f,R=u,P=v,N=p,B=b,U=m):(g=l,w=h,_=u,R=f,P=p,N=v,B=m,U=b)):(C=h,L=f,I=v,H=b,h>=0?(g=l,w=c,_=u,R=d,P=p,N=S,B=m,U=M):(g=c,w=l,_=d,R=u,P=S,N=p,B=M,U=m)),C===0)return null;const G=g/C,V=w/C,Z=1/C,at=_-G*L,Et=R-V*L,Y=P-G*I,rt=N-V*I,xt=B-G*H,Ct=U-V*H,ot=xt*rt-Ct*Y,At=at*Ct-Et*xt,Qt=Y*Et-rt*at;if(i){if(ot<0||At<0||Qt<0)return null}else if((ot<0||At<0||Qt<0)&&(ot>0||At>0||Qt>0))return null;const Nt=ot+At+Qt;if(Nt===0)return null;const Kt=Z*(ot*L+At*I+Qt*H);return(Nt>0?Kt<0:Kt>0)?null:this.at(Kt/Nt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class yr extends zn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ht(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const po=new ge,ni=new Ea,Ds=new ui,mo=new O,Ns=new O,Is=new O,Fs=new O,go=new O,vo=new O,_o=new O,Us=new st,Os=new st,Bs=new st,ta=new xe,zs=new xe,xo=new O,ks=new O;class Ut extends qe{constructor(t=new be,e=new yr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){const i=this.geometry,r=i.attributes[t],a=i.morphAttributes[t],o=i.morphTargetsRelative;n.fromBufferAttribute(r,e);const l=this.morphTargetInfluences;if(a&&l){zs.setScalar(0);for(let c=0,h=a.length;c<h;c++){const u=l[c];u!==0&&(ta.fromBufferAttribute(a[c],e),o?zs.addScaledVector(ta,u):zs.addScaledVector(ta.sub(n),u))}n.add(zs)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ds.copy(n.boundingSphere),Ds.applyMatrix4(r),ni.copy(t.ray).recast(t.near),!(Ds.containsPoint(ni.origin)===!1&&(ni.intersectSphere(Ds,mo)===null||ni.origin.distanceToSquared(mo)>(t.far-t.near)**2))&&(po.copy(r).invert(),ni.copy(t.ray).applyMatrix4(po),!(n.boundingBox!==null&&ni.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ni)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,S=d.length;p<S;p++){const v=d[p],m=a[v.materialIndex],M=Math.max(v.start,f.start),b=Math.min(o.count,Math.min(v.start+v.count,f.start+f.count));for(let x=M,A=b;x<A;x+=3){const y=o.getX(x),g=o.getX(x+1),w=o.getX(x+2);i=Gs(this,m,t,n,c,h,u,y,g,w),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=v.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),S=Math.min(o.count,f.start+f.count);for(let v=p,m=S;v<m;v+=3){const M=o.getX(v),b=o.getX(v+1),x=o.getX(v+2);i=Gs(this,a,t,n,c,h,u,M,b,x),i&&(i.faceIndex=Math.floor(v/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,S=d.length;p<S;p++){const v=d[p],m=a[v.materialIndex],M=Math.max(v.start,f.start),b=Math.min(l.count,Math.min(v.start+v.count,f.start+f.count));for(let x=M,A=b;x<A;x+=3){const y=x,g=x+1,w=x+2;i=Gs(this,m,t,n,c,h,u,y,g,w),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=v.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),S=Math.min(l.count,f.start+f.count);for(let v=p,m=S;v<m;v+=3){const M=v,b=v+1,x=v+2;i=Gs(this,a,t,n,c,h,u,M,b,x),i&&(i.faceIndex=Math.floor(v/3),e.push(i))}}}}function Qc(s,t,e,n,i,r,a,o){let l;if(t.side===1?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===0,o),l===null)return null;ks.copy(o),ks.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(ks);return c<e.near||c>e.far?null:{distance:c,point:ks.clone(),object:s}}function Gs(s,t,e,n,i,r,a,o,l,c){s.getVertexAttribute("position",o,Ns),s.getVertexAttribute("position",l,Is),s.getVertexAttribute("position",c,Fs);const h=Qc(s,t,e,n,Ns,Is,Fs,xo);if(h){const u=new O;Fn.getBarycoord(xo,Ns,Is,Fs,u),i&&(s.getVertexAttribute("uv",o,Us),s.getVertexAttribute("uv",l,Os),s.getVertexAttribute("uv",c,Bs),h.uv=new st().addScaledVector(Us,u.x).addScaledVector(Os,u.y).addScaledVector(Bs,u.z)),r&&(s.getVertexAttribute("uv1",o,Us),s.getVertexAttribute("uv1",l,Os),s.getVertexAttribute("uv1",c,Bs),h.uv1=new st().addScaledVector(Us,u.x).addScaledVector(Os,u.y).addScaledVector(Bs,u.z)),a&&(s.getVertexAttribute("normal",o,go),s.getVertexAttribute("normal",l,vo),s.getVertexAttribute("normal",c,_o),h.normal=new O().addScaledVector(go,u.x).addScaledVector(vo,u.y).addScaledVector(_o,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new O,materialIndex:0};Fn.getNormal(Ns,Is,Fs,d.normal),h.face=d,h.barycoord=u}return h}class Bi extends $e{constructor(t=null,e=1,n=1,i,r,a,o,l,c=1003,h=1003,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Bn extends Xe{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ai=new ge,Mo=new ge,Hs=[],yo=new hi,jc=new ge,Ji=new Ut,$i=new ui;class th extends Ut{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Bn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,jc)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new hi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ai),yo.copy(t.boundingBox).applyMatrix4(Ai),this.boundingBox.union(yo)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ui),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ai),$i.copy(t.boundingSphere).applyMatrix4(Ai),this.boundingSphere.union($i)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Ji.geometry=this.geometry,Ji.material=this.material,Ji.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),$i.copy(this.boundingSphere),$i.applyMatrix4(n),t.ray.intersectsSphere($i)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Ai),Mo.multiplyMatrices(n,Ai),Ji.matrixWorld=Mo,Ji.raycast(t,Hs);for(let a=0,o=Hs.length;a<o;a++){const l=Hs[a];l.instanceId=r,l.object=this,e.push(l)}Hs.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Bn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Bi(new Float32Array(i*this.count),i,this.count,1028,1015));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const ii=new ui,eh=new st(.5,.5),Vs=new O;class us{constructor(t=new Xn,e=new Xn,n=new Xn,i=new Xn,r=new Xn,a=new Xn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=2e3,n=!1){const i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],S=r[9],v=r[10],m=r[11],M=r[12],b=r[13],x=r[14],A=r[15];if(i[0].setComponents(c-a,f-h,m-p,A-M).normalize(),i[1].setComponents(c+a,f+h,m+p,A+M).normalize(),i[2].setComponents(c+o,f+u,m+S,A+b).normalize(),i[3].setComponents(c-o,f-u,m-S,A-b).normalize(),n)i[4].setComponents(l,d,v,x).normalize(),i[5].setComponents(c-l,f-d,m-v,A-x).normalize();else if(i[4].setComponents(c-l,f-d,m-v,A-x).normalize(),e===2e3)i[5].setComponents(c+l,f+d,m+v,A+x).normalize();else if(e===2001)i[5].setComponents(l,d,v,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ii.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ii.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ii)}intersectsSprite(t){ii.center.set(0,0,0);const e=eh.distanceTo(t.center);return ii.radius=.7071067811865476+e,ii.applyMatrix4(t.matrixWorld),this.intersectsSphere(ii)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Vs.x=i.normal.x>0?t.max.x:t.min.x,Vs.y=i.normal.y>0?t.max.y:t.min.y,Vs.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Vs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const So=new ge;class Ta{constructor(){this.coordinateSystem=2e3,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){const r=e[i];So.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new us),n[i].setFromProjectionMatrix(So,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new us),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new Ta().copy(this)}}class Nl extends zn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ht(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const pr=new O,mr=new O,bo=new ge,Qi=new Ea,Ws=new ui,ea=new O,wo=new O;class nh extends qe{constructor(t=new be,e=new Nl){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)pr.fromBufferAttribute(e,i-1),mr.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=pr.distanceTo(mr);t.setAttribute("lineDistance",new Jt(n,1))}else Xt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ws.copy(n.boundingSphere),Ws.applyMatrix4(i),Ws.radius+=r,t.ray.intersectsSphere(Ws)===!1)return;bo.copy(i).invert(),Qi.copy(t.ray).applyMatrix4(bo);const o=r/i.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let S=f,v=p-1;S<v;S+=c){const m=h.getX(S),M=h.getX(S+1),b=Xs(this,t,Qi,l,m,M,S);b&&e.push(b)}if(this.isLineLoop){const S=h.getX(p-1),v=h.getX(f),m=Xs(this,t,Qi,l,S,v,p-1);m&&e.push(m)}}else{const f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let S=f,v=p-1;S<v;S+=c){const m=Xs(this,t,Qi,l,S,S+1,S);m&&e.push(m)}if(this.isLineLoop){const S=Xs(this,t,Qi,l,p-1,f,p-1);S&&e.push(S)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Xs(s,t,e,n,i,r,a){const o=s.geometry.attributes.position;if(pr.fromBufferAttribute(o,i),mr.fromBufferAttribute(o,r),e.distanceSqToSegment(pr,mr,ea,wo)>n)return;ea.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(ea);if(!(c<t.near||c>t.far))return{distance:c,point:wo.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}const Eo=new O,To=new O;class Il extends nh{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Eo.fromBufferAttribute(e,i),To.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Eo.distanceTo(To);t.setAttribute("lineDistance",new Jt(n,1))}else Xt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class ih extends zn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ht(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Ao=new ge,ga=new Ea,qs=new ui,Ys=new O;class sh extends qe{constructor(t=new be,e=new ih){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),qs.copy(n.boundingSphere),qs.applyMatrix4(i),qs.radius+=r,t.ray.intersectsSphere(qs)===!1)return;Ao.copy(i).invert(),ga.copy(t.ray).applyMatrix4(Ao);const o=r/i.getMaxScaleOnAxis(),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){const d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,S=f;p<S;p++){const v=c.getX(p);Ys.fromBufferAttribute(u,v),Ro(Ys,v,l,i,t,e,this)}}else{const d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,S=f;p<S;p++)Ys.fromBufferAttribute(u,p),Ro(Ys,p,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Ro(s,t,e,n,i,r,a){const o=ga.distanceSqToPoint(s);if(o<e){const l=new O;ga.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class Fl extends $e{constructor(t=[],e=301,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class ai extends $e{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Fi extends $e{constructor(t,e,n=1014,i,r,a,o=1003,l=1003,c,h=1026,u=1){if(h!==1026&&h!==1027)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ba(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class Ul extends Fi{constructor(t,e=1014,n=301,i,r,a=1003,o=1003,l,c=1026){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class Ol extends $e{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Te extends be{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(u,2));function p(S,v,m,M,b,x,A,y,g,w,C){const _=x/g,R=A/w,L=x/2,P=A/2,N=y/2,I=g+1,B=w+1;let U=0,H=0;const G=new O;for(let V=0;V<B;V++){const Z=V*R-P;for(let at=0;at<I;at++){const Et=at*_-L;G[S]=Et*M,G[v]=Z*b,G[m]=N,c.push(G.x,G.y,G.z),G[S]=0,G[v]=0,G[m]=y>0?1:-1,h.push(G.x,G.y,G.z),u.push(at/g),u.push(1-V/w),U+=1}}for(let V=0;V<w;V++)for(let Z=0;Z<g;Z++){const at=d+Z+I*V,Et=d+Z+I*(V+1),Y=d+(Z+1)+I*(V+1),rt=d+(Z+1)+I*V;l.push(at,Et,rt),l.push(Et,Y,rt),H+=6}o.addGroup(f,H,C),f+=H,d+=U}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Te(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class In extends be{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));const a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,p=n*2+r,S=i+1,v=new O,m=new O;for(let M=0;M<=p;M++){let b=0,x=0,A=0,y=0;if(M<=n){const C=M/n,_=C*Math.PI/2;x=-h-t*Math.cos(_),A=t*Math.sin(_),y=-t*Math.cos(_),b=C*u}else if(M<=n+r){const C=(M-n)/r;x=-h+C*e,A=t,y=0,b=u+C*d}else{const C=(M-n-r)/n,_=C*Math.PI/2;x=h+t*Math.sin(_),A=t*Math.cos(_),y=t*Math.sin(_),b=u+d+C*u}const g=Math.max(0,Math.min(1,b/f));let w=0;M===0?w=-.5/i:M===p&&(w=.5/i);for(let C=0;C<=i;C++){const _=C/i,R=_*Math.PI*2,L=Math.sin(R),P=Math.cos(R);m.x=-A*P,m.y=x,m.z=A*L,o.push(m.x,m.y,m.z),v.set(-A*P,y,A*L),v.normalize(),l.push(v.x,v.y,v.z),c.push(_+w,g)}if(M>0){const C=(M-1)*S;for(let _=0;_<i;_++){const R=C+_,L=C+_+1,P=M*S+_,N=M*S+_+1;a.push(R,L,P),a.push(L,N,P)}}}this.setIndex(a),this.setAttribute("position",new Jt(o,3)),this.setAttribute("normal",new Jt(l,3)),this.setAttribute("uv",new Jt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new In(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}}class Aa extends be{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new O,h=new st;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Jt(a,3)),this.setAttribute("normal",new Jt(o,3)),this.setAttribute("uv",new Jt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Aa(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class ln extends be{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],d=[],f=[];let p=0;const S=[],v=n/2;let m=0;M(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new Jt(u,3)),this.setAttribute("normal",new Jt(d,3)),this.setAttribute("uv",new Jt(f,2));function M(){const x=new O,A=new O;let y=0;const g=(e-t)/n;for(let w=0;w<=r;w++){const C=[],_=w/r,R=_*(e-t)+t;for(let L=0;L<=i;L++){const P=L/i,N=P*l+o,I=Math.sin(N),B=Math.cos(N);A.x=R*I,A.y=-_*n+v,A.z=R*B,u.push(A.x,A.y,A.z),x.set(I,g,B).normalize(),d.push(x.x,x.y,x.z),f.push(P,1-_),C.push(p++)}S.push(C)}for(let w=0;w<i;w++)for(let C=0;C<r;C++){const _=S[C][w],R=S[C+1][w],L=S[C+1][w+1],P=S[C][w+1];(t>0||C!==0)&&(h.push(_,R,P),y+=3),(e>0||C!==r-1)&&(h.push(R,L,P),y+=3)}c.addGroup(m,y,0),m+=y}function b(x){const A=p,y=new st,g=new O;let w=0;const C=x===!0?t:e,_=x===!0?1:-1;for(let L=1;L<=i;L++)u.push(0,v*_,0),d.push(0,_,0),f.push(.5,.5),p++;const R=p;for(let L=0;L<=i;L++){const N=L/i*l+o,I=Math.cos(N),B=Math.sin(N);g.x=C*B,g.y=v*_,g.z=C*I,u.push(g.x,g.y,g.z),d.push(0,_,0),y.x=I*.5+.5,y.y=B*.5*_+.5,f.push(y.x,y.y),p++}for(let L=0;L<i;L++){const P=A+L,N=R+L;x===!0?h.push(N,N+1,P):h.push(N+1,N,P),w+=3}c.addGroup(m,w,x===!0?1:2),m+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ln(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class zi extends ln{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new zi(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ra extends be{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new Jt(r,3)),this.setAttribute("normal",new Jt(r.slice(),3)),this.setAttribute("uv",new Jt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(M){const b=new O,x=new O,A=new O;for(let y=0;y<e.length;y+=3)f(e[y+0],b),f(e[y+1],x),f(e[y+2],A),l(b,x,A,M)}function l(M,b,x,A){const y=A+1,g=[];for(let w=0;w<=y;w++){g[w]=[];const C=M.clone().lerp(x,w/y),_=b.clone().lerp(x,w/y),R=y-w;for(let L=0;L<=R;L++)L===0&&w===y?g[w][L]=C:g[w][L]=C.clone().lerp(_,L/R)}for(let w=0;w<y;w++)for(let C=0;C<2*(y-w)-1;C++){const _=Math.floor(C/2);C%2===0?(d(g[w][_+1]),d(g[w+1][_]),d(g[w][_])):(d(g[w][_+1]),d(g[w+1][_+1]),d(g[w+1][_]))}}function c(M){const b=new O;for(let x=0;x<r.length;x+=3)b.x=r[x+0],b.y=r[x+1],b.z=r[x+2],b.normalize().multiplyScalar(M),r[x+0]=b.x,r[x+1]=b.y,r[x+2]=b.z}function h(){const M=new O;for(let b=0;b<r.length;b+=3){M.x=r[b+0],M.y=r[b+1],M.z=r[b+2];const x=v(M)/2/Math.PI+.5,A=m(M)/Math.PI+.5;a.push(x,1-A)}p(),u()}function u(){for(let M=0;M<a.length;M+=6){const b=a[M+0],x=a[M+2],A=a[M+4],y=Math.max(b,x,A),g=Math.min(b,x,A);y>.9&&g<.1&&(b<.2&&(a[M+0]+=1),x<.2&&(a[M+2]+=1),A<.2&&(a[M+4]+=1))}}function d(M){r.push(M.x,M.y,M.z)}function f(M,b){const x=M*3;b.x=t[x+0],b.y=t[x+1],b.z=t[x+2]}function p(){const M=new O,b=new O,x=new O,A=new O,y=new st,g=new st,w=new st;for(let C=0,_=0;C<r.length;C+=9,_+=6){M.set(r[C+0],r[C+1],r[C+2]),b.set(r[C+3],r[C+4],r[C+5]),x.set(r[C+6],r[C+7],r[C+8]),y.set(a[_+0],a[_+1]),g.set(a[_+2],a[_+3]),w.set(a[_+4],a[_+5]),A.copy(M).add(b).add(x).divideScalar(3);const R=v(A);S(y,_+0,M,R),S(g,_+2,b,R),S(w,_+4,x,R)}}function S(M,b,x,A){A<0&&M.x===1&&(a[b]=M.x-1),x.x===0&&x.z===0&&(a[b]=A/2/Math.PI+.5)}function v(M){return Math.atan2(M.z,-M.x)}function m(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ra(t.vertices,t.indices,t.radius,t.detail)}}class Tn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Xt("Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new st:new O);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new O,i=[],r=[],a=[],o=new O,l=new ge;for(let f=0;f<=t;f++){const p=f/t;i[f]=this.getTangentAt(p,new O)}r[0]=new O,a[0]=new O;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(re(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(re(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class Ca extends Tn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new st){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class rh extends Ca{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Pa(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const Co=new O,Po=new O,na=new Pa,ia=new Pa,sa=new Pa;class ah extends Tn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new O){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(Po.subVectors(i[0],i[1]).add(i[0]),c=Po);const u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(Co.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=Co),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(u),f),S=Math.pow(u.distanceToSquared(d),f),v=Math.pow(d.distanceToSquared(h),f);S<1e-4&&(S=1),p<1e-4&&(p=S),v<1e-4&&(v=S),na.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,S,v),ia.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,S,v),sa.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,S,v)}else this.curveType==="catmullrom"&&(na.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),ia.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),sa.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(na.calc(l),ia.calc(l),sa.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new O().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Lo(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function oh(s,t){const e=1-s;return e*e*t}function lh(s,t){return 2*(1-s)*s*t}function ch(s,t){return s*s*t}function ls(s,t,e,n){return oh(s,t)+lh(s,e)+ch(s,n)}function hh(s,t){const e=1-s;return e*e*e*t}function uh(s,t){const e=1-s;return 3*e*e*s*t}function dh(s,t){return 3*(1-s)*s*s*t}function fh(s,t){return s*s*s*t}function cs(s,t,e,n,i){return hh(s,t)+uh(s,e)+dh(s,n)+fh(s,i)}class Bl extends Tn{constructor(t=new st,e=new st,n=new st,i=new st){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new st){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(cs(t,i.x,r.x,a.x,o.x),cs(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class ph extends Tn{constructor(t=new O,e=new O,n=new O,i=new O){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new O){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(cs(t,i.x,r.x,a.x,o.x),cs(t,i.y,r.y,a.y,o.y),cs(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class zl extends Tn{constructor(t=new st,e=new st){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new st){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new st){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class mh extends Tn{constructor(t=new O,e=new O){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new O){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new O){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class kl extends Tn{constructor(t=new st,e=new st,n=new st){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new st){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(ls(t,i.x,r.x,a.x),ls(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class gh extends Tn{constructor(t=new O,e=new O,n=new O){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new O){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(ls(t,i.x,r.x,a.x),ls(t,i.y,r.y,a.y),ls(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Gl extends Tn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new st){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(Lo(o,l.x,c.x,h.x,u.x),Lo(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new st().fromArray(i))}return this}}var va=Object.freeze({__proto__:null,ArcCurve:rh,CatmullRomCurve3:ah,CubicBezierCurve:Bl,CubicBezierCurve3:ph,EllipseCurve:Ca,LineCurve:zl,LineCurve3:mh,QuadraticBezierCurve:kl,QuadraticBezierCurve3:gh,SplineCurve:Gl});class vh extends Tn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new va[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new va[i.type]().fromJSON(i))}return this.cacheLengths=null,this}}class Do extends vh{constructor(t){super(),this.type="Path",this.currentPoint=new st,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new zl(this.currentPoint.clone(),new st(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new kl(this.currentPoint.clone(),new st(t,e),new st(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new Bl(this.currentPoint.clone(),new st(t,e),new st(n,i),new st(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Gl(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){const c=new Ca(t,e,n,i,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class La extends Do{constructor(t){super(t),this.uuid=Zn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new Do().fromJSON(i))}return this}}function _h(s,t,e=2){const n=t&&t.length,i=n?t[0]*e:s.length;let r=Hl(s,0,i,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=bh(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let d=e;d<i;d+=e){const f=s[d],p=s[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return ds(r,a,e,o,l,c,0),a}function Hl(s,t,e,n,i){let r;if(i===Ih(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=No(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=No(a/n|0,s[a],s[a+1],r);return r&&Ui(r,r.next)&&(ps(r),r=r.next),r}function oi(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(Ui(e,e.next)||Ae(e.prev,e,e.next)===0)){if(ps(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ds(s,t,e,n,i,r,a){if(!s)return;!a&&r&&Rh(s,n,i,r);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(r?Mh(s,n,i,r):xh(s)){t.push(l.i,s.i,c.i),ps(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=yh(oi(s),t),ds(s,t,e,n,i,r,2)):a===2&&Sh(s,t,e,n,i,r):ds(oi(s),t,e,n,i,r,1);break}}}function xh(s){const t=s.prev,e=s,n=s.next;if(Ae(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),u=Math.min(o,l,c),d=Math.max(i,r,a),f=Math.max(o,l,c);let p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&rs(i,o,r,l,a,c,p.x,p.y)&&Ae(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Mh(s,t,e,n){const i=s.prev,r=s,a=s.next;if(Ae(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),S=Math.max(o,l,c),v=Math.max(h,u,d),m=_a(f,p,t,e,n),M=_a(S,v,t,e,n);let b=s.prevZ,x=s.nextZ;for(;b&&b.z>=m&&x&&x.z<=M;){if(b.x>=f&&b.x<=S&&b.y>=p&&b.y<=v&&b!==i&&b!==a&&rs(o,h,l,u,c,d,b.x,b.y)&&Ae(b.prev,b,b.next)>=0||(b=b.prevZ,x.x>=f&&x.x<=S&&x.y>=p&&x.y<=v&&x!==i&&x!==a&&rs(o,h,l,u,c,d,x.x,x.y)&&Ae(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;b&&b.z>=m;){if(b.x>=f&&b.x<=S&&b.y>=p&&b.y<=v&&b!==i&&b!==a&&rs(o,h,l,u,c,d,b.x,b.y)&&Ae(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;x&&x.z<=M;){if(x.x>=f&&x.x<=S&&x.y>=p&&x.y<=v&&x!==i&&x!==a&&rs(o,h,l,u,c,d,x.x,x.y)&&Ae(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function yh(s,t){let e=s;do{const n=e.prev,i=e.next.next;!Ui(n,i)&&Wl(n,e,e.next,i)&&fs(n,i)&&fs(i,n)&&(t.push(n.i,e.i,i.i),ps(e),ps(e.next),e=s=i),e=e.next}while(e!==s);return oi(e)}function Sh(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Lh(a,o)){let l=Xl(a,o);a=oi(a,a.next),l=oi(l,l.next),ds(a,t,e,n,i,r,0),ds(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function bh(s,t,e,n){const i=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=Hl(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Ph(c))}i.sort(wh);for(let r=0;r<i.length;r++)e=Eh(i[r],e);return e}function wh(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function Eh(s,t){const e=Th(s,t);if(!e)return t;const n=Xl(e,s);return oi(n,n.next),oi(e,e.next)}function Th(s,t){let e=t;const n=s.x,i=s.y;let r=-1/0,a;if(Ui(s,e))return e;do{if(Ui(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){const u=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Vl(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){const u=Math.abs(i-e.y)/(n-e.x);fs(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&Ah(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function Ah(s,t){return Ae(s.prev,s,t.prev)<0&&Ae(t.next,s,s.next)<0}function Rh(s,t,e,n){let i=s;do i.z===0&&(i.z=_a(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Ch(i)}function Ch(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function _a(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Ph(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Vl(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function rs(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&Vl(s,t,e,n,i,r,a,o)}function Lh(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Dh(s,t)&&(fs(s,t)&&fs(t,s)&&Nh(s,t)&&(Ae(s.prev,s,t.prev)||Ae(s,t.prev,t))||Ui(s,t)&&Ae(s.prev,s,s.next)>0&&Ae(t.prev,t,t.next)>0)}function Ae(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Ui(s,t){return s.x===t.x&&s.y===t.y}function Wl(s,t,e,n){const i=Zs(Ae(s,t,e)),r=Zs(Ae(s,t,n)),a=Zs(Ae(e,n,s)),o=Zs(Ae(e,n,t));return!!(i!==r&&a!==o||i===0&&Ks(s,e,t)||r===0&&Ks(s,n,t)||a===0&&Ks(e,s,n)||o===0&&Ks(e,t,n))}function Ks(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Zs(s){return s>0?1:s<0?-1:0}function Dh(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Wl(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function fs(s,t){return Ae(s.prev,s,s.next)<0?Ae(s,t,s.next)>=0&&Ae(s,s.prev,t)>=0:Ae(s,t,s.prev)<0||Ae(s,s.next,t)<0}function Nh(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Xl(s,t){const e=xa(s.i,s.x,s.y),n=xa(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function No(s,t,e,n){const i=xa(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function ps(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function xa(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ih(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class Fh{static triangulate(t,e,n=2){return _h(t,e,n)}}class Di{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return Di.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];Io(t),Fo(n,t);let a=t.length;e.forEach(Io);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,Fo(n,e[l]);const o=Fh.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function Io(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Fo(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Sr extends be{constructor(t=new La([new st(.5,.5),new st(-.5,.5),new st(-.5,-.5),new st(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){const c=t[o];a(c)}this.setAttribute("position",new Jt(i,3)),this.setAttribute("uv",new Jt(r,2)),this.computeVertexNormals();function a(o){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,S=e.bevelOffset!==void 0?e.bevelOffset:0,v=e.bevelSegments!==void 0?e.bevelSegments:3;const m=e.extrudePath,M=e.UVGenerator!==void 0?e.UVGenerator:Uh;let b,x=!1,A,y,g,w;if(m){b=m.getSpacedPoints(h),x=!0,d=!1;const tt=m.isCatmullRomCurve3?m.closed:!1;A=m.computeFrenetFrames(h,tt),y=new O,g=new O,w=new O}d||(v=0,f=0,p=0,S=0);const C=o.extractPoints(c);let _=C.shape;const R=C.holes;!Di.isClockWise(_)&&(_=_.reverse());for(let tt=0,dt=R.length;tt<dt;tt++){const ct=R[tt];Di.isClockWise(ct)&&(R[tt]=ct.reverse())}function P(tt){const ct=10000000000000001e-36;let Rt=tt[0];for(let vt=1;vt<=tt.length;vt++){const Zt=vt%tt.length,Bt=tt[Zt],ne=Bt.x-Rt.x,oe=Bt.y-Rt.y,pe=ne*ne+oe*oe,k=Math.max(Math.abs(Bt.x),Math.abs(Bt.y),Math.abs(Rt.x),Math.abs(Rt.y)),Ne=ct*k*k;if(pe<=Ne){tt.splice(Zt,1),vt--;continue}Rt=Bt}}P(_),R.forEach(P);const N=R.length,I=_;for(let tt=0;tt<N;tt++){const dt=R[tt];_=_.concat(dt)}function B(tt,dt,ct){return dt||de("ExtrudeGeometry: vec does not exist"),tt.clone().addScaledVector(dt,ct)}const U=_.length;function H(tt,dt,ct){let Rt,vt,Zt;const Bt=tt.x-dt.x,ne=tt.y-dt.y,oe=ct.x-tt.x,pe=ct.y-tt.y,k=Bt*Bt+ne*ne,Ne=Bt*pe-ne*oe;if(Math.abs(Ne)>Number.EPSILON){const ie=Math.sqrt(k),Me=Math.sqrt(oe*oe+pe*pe),ht=dt.x-ne/ie,Re=dt.y+Bt/ie,Gt=ct.x-pe/Me,qt=ct.y+oe/Me,D=((Gt-ht)*pe-(qt-Re)*oe)/(Bt*pe-ne*oe);Rt=ht+Bt*D-tt.x,vt=Re+ne*D-tt.y;const E=Rt*Rt+vt*vt;if(E<=2)return new st(Rt,vt);Zt=Math.sqrt(E/2)}else{let ie=!1;Bt>Number.EPSILON?oe>Number.EPSILON&&(ie=!0):Bt<-Number.EPSILON?oe<-Number.EPSILON&&(ie=!0):Math.sign(ne)===Math.sign(pe)&&(ie=!0),ie?(Rt=-ne,vt=Bt,Zt=Math.sqrt(k)):(Rt=Bt,vt=ne,Zt=Math.sqrt(k/2))}return new st(Rt/Zt,vt/Zt)}const G=[];for(let tt=0,dt=I.length,ct=dt-1,Rt=tt+1;tt<dt;tt++,ct++,Rt++)ct===dt&&(ct=0),Rt===dt&&(Rt=0),G[tt]=H(I[tt],I[ct],I[Rt]);const V=[];let Z,at=G.concat();for(let tt=0,dt=N;tt<dt;tt++){const ct=R[tt];Z=[];for(let Rt=0,vt=ct.length,Zt=vt-1,Bt=Rt+1;Rt<vt;Rt++,Zt++,Bt++)Zt===vt&&(Zt=0),Bt===vt&&(Bt=0),Z[Rt]=H(ct[Rt],ct[Zt],ct[Bt]);V.push(Z),at=at.concat(Z)}let Et;if(v===0)Et=Di.triangulateShape(I,R);else{const tt=[],dt=[];for(let ct=0;ct<v;ct++){const Rt=ct/v,vt=f*Math.cos(Rt*Math.PI/2),Zt=p*Math.sin(Rt*Math.PI/2)+S;for(let Bt=0,ne=I.length;Bt<ne;Bt++){const oe=B(I[Bt],G[Bt],Zt);At(oe.x,oe.y,-vt),Rt===0&&tt.push(oe)}for(let Bt=0,ne=N;Bt<ne;Bt++){const oe=R[Bt];Z=V[Bt];const pe=[];for(let k=0,Ne=oe.length;k<Ne;k++){const ie=B(oe[k],Z[k],Zt);At(ie.x,ie.y,-vt),Rt===0&&pe.push(ie)}Rt===0&&dt.push(pe)}}Et=Di.triangulateShape(tt,dt)}const Y=Et.length,rt=p+S;for(let tt=0;tt<U;tt++){const dt=d?B(_[tt],at[tt],rt):_[tt];x?(g.copy(A.normals[0]).multiplyScalar(dt.x),y.copy(A.binormals[0]).multiplyScalar(dt.y),w.copy(b[0]).add(g).add(y),At(w.x,w.y,w.z)):At(dt.x,dt.y,0)}for(let tt=1;tt<=h;tt++)for(let dt=0;dt<U;dt++){const ct=d?B(_[dt],at[dt],rt):_[dt];x?(g.copy(A.normals[tt]).multiplyScalar(ct.x),y.copy(A.binormals[tt]).multiplyScalar(ct.y),w.copy(b[tt]).add(g).add(y),At(w.x,w.y,w.z)):At(ct.x,ct.y,u/h*tt)}for(let tt=v-1;tt>=0;tt--){const dt=tt/v,ct=f*Math.cos(dt*Math.PI/2),Rt=p*Math.sin(dt*Math.PI/2)+S;for(let vt=0,Zt=I.length;vt<Zt;vt++){const Bt=B(I[vt],G[vt],Rt);At(Bt.x,Bt.y,u+ct)}for(let vt=0,Zt=R.length;vt<Zt;vt++){const Bt=R[vt];Z=V[vt];for(let ne=0,oe=Bt.length;ne<oe;ne++){const pe=B(Bt[ne],Z[ne],Rt);x?At(pe.x,pe.y+b[h-1].y,b[h-1].x+ct):At(pe.x,pe.y,u+ct)}}}xt(),Ct();function xt(){const tt=i.length/3;if(d){let dt=0,ct=U*dt;for(let Rt=0;Rt<Y;Rt++){const vt=Et[Rt];Qt(vt[2]+ct,vt[1]+ct,vt[0]+ct)}dt=h+v*2,ct=U*dt;for(let Rt=0;Rt<Y;Rt++){const vt=Et[Rt];Qt(vt[0]+ct,vt[1]+ct,vt[2]+ct)}}else{for(let dt=0;dt<Y;dt++){const ct=Et[dt];Qt(ct[2],ct[1],ct[0])}for(let dt=0;dt<Y;dt++){const ct=Et[dt];Qt(ct[0]+U*h,ct[1]+U*h,ct[2]+U*h)}}n.addGroup(tt,i.length/3-tt,0)}function Ct(){const tt=i.length/3;let dt=0;ot(I,dt),dt+=I.length;for(let ct=0,Rt=R.length;ct<Rt;ct++){const vt=R[ct];ot(vt,dt),dt+=vt.length}n.addGroup(tt,i.length/3-tt,1)}function ot(tt,dt){let ct=tt.length;for(;--ct>=0;){const Rt=ct;let vt=ct-1;vt<0&&(vt=tt.length-1);for(let Zt=0,Bt=h+v*2;Zt<Bt;Zt++){const ne=U*Zt,oe=U*(Zt+1),pe=dt+Rt+ne,k=dt+vt+ne,Ne=dt+vt+oe,ie=dt+Rt+oe;Nt(pe,k,Ne,ie)}}}function At(tt,dt,ct){l.push(tt),l.push(dt),l.push(ct)}function Qt(tt,dt,ct){Kt(tt),Kt(dt),Kt(ct);const Rt=i.length/3,vt=M.generateTopUV(n,i,Rt-3,Rt-2,Rt-1);ee(vt[0]),ee(vt[1]),ee(vt[2])}function Nt(tt,dt,ct,Rt){Kt(tt),Kt(dt),Kt(Rt),Kt(dt),Kt(ct),Kt(Rt);const vt=i.length/3,Zt=M.generateSideWallUV(n,i,vt-6,vt-3,vt-2,vt-1);ee(Zt[0]),ee(Zt[1]),ee(Zt[3]),ee(Zt[1]),ee(Zt[2]),ee(Zt[3])}function Kt(tt){i.push(l[tt*3+0]),i.push(l[tt*3+1]),i.push(l[tt*3+2])}function ee(tt){r.push(tt.x),r.push(tt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Oh(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,a=t.shapes.length;r<a;r++){const o=e[t.shapes[r]];n.push(o)}const i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new va[i.type]().fromJSON(i)),new Sr(n,t.options)}}const Uh={generateTopUV:function(s,t,e,n,i){const r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],h=t[i*3+1];return[new st(r,a),new st(o,l),new st(c,h)]},generateSideWallUV:function(s,t,e,n,i,r){const a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[i*3],f=t[i*3+1],p=t[i*3+2],S=t[r*3],v=t[r*3+1],m=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new st(a,1-l),new st(c,1-u),new st(d,1-p),new st(S,1-m)]:[new st(o,1-l),new st(h,1-u),new st(f,1-p),new st(v,1-m)]}};function Oh(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class br extends Ra{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new br(t.radius,t.detail)}}class En extends be{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],p=[],S=[],v=[];for(let m=0;m<h;m++){const M=m*d-a;for(let b=0;b<c;b++){const x=b*u-r;p.push(x,-M,0),S.push(0,0,1),v.push(b/o),v.push(1-m/l)}}for(let m=0;m<l;m++)for(let M=0;M<o;M++){const b=M+c*m,x=M+c*(m+1),A=M+1+c*(m+1),y=M+1+c*m;f.push(b,x,y),f.push(x,A,y)}this.setIndex(f),this.setAttribute("position",new Jt(p,3)),this.setAttribute("normal",new Jt(S,3)),this.setAttribute("uv",new Jt(v,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new En(t.width,t.height,t.widthSegments,t.heightSegments)}}class nn extends be{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new O,d=new O,f=[],p=[],S=[],v=[];for(let m=0;m<=n;m++){const M=[],b=m/n,x=a+b*o,A=t*Math.cos(x),y=Math.sqrt(t*t-A*A);let g=0;m===0&&a===0?g=.5/e:m===n&&l===Math.PI&&(g=-.5/e);for(let w=0;w<=e;w++){const C=w/e,_=i+C*r;u.x=-y*Math.cos(_),u.y=A,u.z=y*Math.sin(_),p.push(u.x,u.y,u.z),d.copy(u).normalize(),S.push(d.x,d.y,d.z),v.push(C+g,1-b),M.push(c++)}h.push(M)}for(let m=0;m<n;m++)for(let M=0;M<e;M++){const b=h[m][M+1],x=h[m][M],A=h[m+1][M],y=h[m+1][M+1];(m!==0||a>0)&&f.push(b,x,y),(m!==n-1||l<Math.PI)&&f.push(x,A,y)}this.setIndex(f),this.setAttribute("position",new Jt(p,3)),this.setAttribute("normal",new Jt(S,3)),this.setAttribute("uv",new Jt(v,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new nn(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Da extends be{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);const l=[],c=[],h=[],u=[],d=new O,f=new O,p=new O;for(let S=0;S<=n;S++){const v=a+S/n*o;for(let m=0;m<=i;m++){const M=m/i*r;f.x=(t+e*Math.cos(v))*Math.cos(M),f.y=(t+e*Math.cos(v))*Math.sin(M),f.z=e*Math.sin(v),c.push(f.x,f.y,f.z),d.x=t*Math.cos(M),d.y=t*Math.sin(M),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(m/i),u.push(S/n)}}for(let S=1;S<=n;S++)for(let v=1;v<=i;v++){const m=(i+1)*S+v-1,M=(i+1)*(S-1)+v-1,b=(i+1)*(S-1)+v,x=(i+1)*S+v;l.push(m,M,x),l.push(M,b,x)}this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Da(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}function Oi(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];if(Uo(i))i.isRenderTargetTexture?(Xt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(Uo(i[0])){const r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function tn(s){const t={};for(let e=0;e<s.length;e++){const n=Oi(s[e]);for(const i in n)t[i]=n[i]}return t}function Uo(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Bh(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function ql(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}const Yl={clone:Oi,merge:tn};var zh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,kh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ve extends zn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=zh,this.fragmentShader=kh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Oi(t.uniforms),this.uniformsGroups=Bh(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const n in t.uniforms){const i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new Ht().setHex(i.value);break;case"v2":this.uniforms[n].value=new st().fromArray(i.value);break;case"v3":this.uniforms[n].value=new O().fromArray(i.value);break;case"v4":this.uniforms[n].value=new xe().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Yt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new ge().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Gh extends Ve{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Hh extends zn{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Ht(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ht(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new st(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}class Vh extends zn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Wh extends zn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Kl extends qe{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ht(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class Xh extends Kl{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(qe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ht(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const ra=new ge,Oo=new O,Bo=new O;class qh{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new st(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new ge,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new us,this._frameExtents=new st(1,1),this._viewportCount=1,this._viewports=[new xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;Oo.setFromMatrixPosition(t.matrixWorld),e.position.copy(Oo),Bo.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Bo),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){ra.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(ra,t.coordinateSystem,t.reversedDepth);const r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===2001||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(ra)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Js=new O,$s=new ci,yn=new O;class Zl extends qe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ge,this.projectionMatrix=new ge,this.projectionMatrixInverse=new ge,this.coordinateSystem=2e3,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Js,$s,yn),yn.x===1&&yn.y===1&&yn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Js,$s,yn.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){const i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Js,$s,yn),yn.x===1&&yn.y===1&&yn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Js,$s,yn.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}}const Wn=new O,zo=new st,ko=new st;class _n extends Zl{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=fa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Pr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return fa*2*Math.atan(Math.tan(Pr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Wn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Wn.x,Wn.y).multiplyScalar(-t/Wn.z),Wn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Wn.x,Wn.y).multiplyScalar(-t/Wn.z)}getViewSize(t,e){return this.getViewBounds(t,zo,ko),e.subVectors(ko,zo)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Pr*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class Jl extends Zl{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Yh extends qh{constructor(){super(new Jl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Kh extends Kl{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(qe.DEFAULT_UP),this.updateMatrix(),this.target=new qe,this.shadow=new Yh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}class wr extends be{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){const t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}}const Ri=-90,Ci=1;class Na extends qe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new _n(Ri,Ci,t,e);i.layers=this.layers,this.add(i);const r=new _n(Ri,Ci,t,e);r.layers=this.layers,this.add(r);const a=new _n(Ri,Ci,t,e);a.layers=this.layers,this.add(a);const o=new _n(Ri,Ci,t,e);o.layers=this.layers,this.add(o);const l=new _n(Ri,Ci,t,e);l.layers=this.layers,this.add(l);const c=new _n(Ri,Ci,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const S=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let v=!1;t.isWebGLRenderer===!0?v=t.state.buffers.depth.getReversed():v=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),v&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),v&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),v&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),v&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),v&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=S,t.setRenderTarget(n,5,i),v&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class Zh extends _n{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}function Go(s,t,e,n){const i=Jh(n);switch(e){case 1021:return s*t;case 1028:return s*t/i.components*i.byteLength;case 1029:return s*t/i.components*i.byteLength;case 1030:return s*t*2/i.components*i.byteLength;case 1031:return s*t*2/i.components*i.byteLength;case 1022:return s*t*3/i.components*i.byteLength;case 1023:return s*t*4/i.components*i.byteLength;case 1033:return s*t*4/i.components*i.byteLength;case 33776:case 33777:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(s,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(s,8)*Math.max(t,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case 37808:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(s/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(s/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Jh(s){switch(s){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Xt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function $l(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function $h(s){const t=new WeakMap;function e(l,c){const h=l.array,u=l.usage,d=h.byteLength,f=s.createBuffer();s.bindBuffer(c,f),s.bufferData(c,h,u),l.onUploadCallback();let p;if(h instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=s.HALF_FLOAT;else if(h instanceof Uint16Array)p=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=s.SHORT;else if(h instanceof Uint32Array)p=s.UNSIGNED_INT;else if(h instanceof Int32Array)p=s.INT;else if(h instanceof Int8Array)p=s.BYTE;else if(h instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){const u=c.array,d=c.updateRanges;if(s.bindBuffer(h,l),d.length===0)s.bufferSubData(h,0,u);else{d.sort(i);let f=0;for(let p=1;p<d.length;p++){const S=d[f],v=d[p];v.start<=S.start+S.count+1?S.count=Math.max(S.count,v.start+v.count-S.start):(++f,d[f]=v)}d.length=f+1;for(let p=0,S=d.length;p<S;p++){const v=d[p];s.bufferSubData(h,v.start*u.BYTES_PER_ELEMENT,u,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=t.get(l);c&&(s.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Qh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,tu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,eu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,nu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,iu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,su=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,ru=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,au=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,ou=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,lu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,cu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,hu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,uu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,du=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,fu=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,pu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,mu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,gu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,_u=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,xu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Mu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,yu=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Su=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,bu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,wu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Eu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Au="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ru=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Pu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Lu=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Du=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Iu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Fu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Uu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ou=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Bu=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ku=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gu=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hu=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Vu=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Wu=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xu=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,qu=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Yu=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ku=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Zu=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Ju=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,$u=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Qu=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ju=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,td=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ed=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,nd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,id=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,sd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,rd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ad=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,od=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ld=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,cd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,hd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ud=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,dd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,pd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,md=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,gd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,vd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_d=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Md=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,yd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Sd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,bd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,wd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ed=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Td=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Ad=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Cd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Pd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ld=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Nd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Id=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Fd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ud=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Od=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,zd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,kd=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Gd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Hd=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Vd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Wd=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Xd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,qd=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Yd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Kd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Zd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Jd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const $d=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,tf=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ef=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,nf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,rf=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,af=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,of=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,lf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,cf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,uf=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,df=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ff=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,vf=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_f=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,xf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Mf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sf=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,bf=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wf=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ef=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Af=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Rf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Pf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Lf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,te={alphahash_fragment:Qh,alphahash_pars_fragment:jh,alphamap_fragment:tu,alphamap_pars_fragment:eu,alphatest_fragment:nu,alphatest_pars_fragment:iu,aomap_fragment:su,aomap_pars_fragment:ru,batching_pars_vertex:au,batching_vertex:ou,begin_vertex:lu,beginnormal_vertex:cu,bsdfs:hu,iridescence_fragment:uu,bumpmap_pars_fragment:du,clipping_planes_fragment:fu,clipping_planes_pars_fragment:pu,clipping_planes_pars_vertex:mu,clipping_planes_vertex:gu,color_fragment:vu,color_pars_fragment:_u,color_pars_vertex:xu,color_vertex:Mu,common:yu,defaultnormal_vertex:Su,displacementmap_pars_vertex:bu,displacementmap_vertex:wu,emissivemap_fragment:Eu,emissivemap_pars_fragment:Tu,colorspace_fragment:Au,colorspace_pars_fragment:Ru,envmap_fragment:Cu,envmap_common_pars_fragment:Pu,envmap_pars_fragment:Lu,envmap_pars_vertex:Du,envmap_physical_pars_fragment:Vu,envmap_vertex:Nu,fog_vertex:Iu,fog_pars_vertex:Fu,fog_fragment:Uu,fog_pars_fragment:Ou,gradientmap_pars_fragment:Bu,lightmap_pars_fragment:zu,lights_lambert_fragment:ku,lights_lambert_pars_fragment:Gu,lights_pars_begin:Hu,lights_toon_fragment:Wu,lights_toon_pars_fragment:Xu,lights_phong_fragment:qu,lights_phong_pars_fragment:Yu,lights_physical_fragment:Ku,lights_physical_pars_fragment:Zu,lights_fragment_begin:Ju,lights_fragment_maps:$u,lights_fragment_end:Qu,lightprobes_pars_fragment:ju,logdepthbuf_fragment:td,logdepthbuf_pars_fragment:ed,logdepthbuf_pars_vertex:nd,logdepthbuf_vertex:id,map_fragment:sd,map_pars_fragment:rd,map_particle_fragment:ad,map_particle_pars_fragment:od,metalnessmap_fragment:ld,metalnessmap_pars_fragment:cd,morphinstance_vertex:hd,morphcolor_vertex:ud,morphnormal_vertex:dd,morphtarget_pars_vertex:fd,morphtarget_vertex:pd,normal_fragment_begin:md,normal_fragment_maps:gd,normal_pars_fragment:vd,normal_pars_vertex:_d,normal_vertex:xd,normalmap_pars_fragment:Md,clearcoat_normal_fragment_begin:yd,clearcoat_normal_fragment_maps:Sd,clearcoat_pars_fragment:bd,iridescence_pars_fragment:wd,opaque_fragment:Ed,packing:Td,premultiplied_alpha_fragment:Ad,project_vertex:Rd,dithering_fragment:Cd,dithering_pars_fragment:Pd,roughnessmap_fragment:Ld,roughnessmap_pars_fragment:Dd,shadowmap_pars_fragment:Nd,shadowmap_pars_vertex:Id,shadowmap_vertex:Fd,shadowmask_pars_fragment:Ud,skinbase_vertex:Od,skinning_pars_vertex:Bd,skinning_vertex:zd,skinnormal_vertex:kd,specularmap_fragment:Gd,specularmap_pars_fragment:Hd,tonemapping_fragment:Vd,tonemapping_pars_fragment:Wd,transmission_fragment:Xd,transmission_pars_fragment:qd,uv_pars_fragment:Yd,uv_pars_vertex:Kd,uv_vertex:Zd,worldpos_vertex:Jd,background_vert:$d,background_frag:Qd,backgroundCube_vert:jd,backgroundCube_frag:tf,cube_vert:ef,cube_frag:nf,depth_vert:sf,depth_frag:rf,distance_vert:af,distance_frag:of,equirect_vert:lf,equirect_frag:cf,linedashed_vert:hf,linedashed_frag:uf,meshbasic_vert:df,meshbasic_frag:ff,meshlambert_vert:pf,meshlambert_frag:mf,meshmatcap_vert:gf,meshmatcap_frag:vf,meshnormal_vert:_f,meshnormal_frag:xf,meshphong_vert:Mf,meshphong_frag:yf,meshphysical_vert:Sf,meshphysical_frag:bf,meshtoon_vert:wf,meshtoon_frag:Ef,points_vert:Tf,points_frag:Af,shadow_vert:Rf,shadow_frag:Cf,sprite_vert:Pf,sprite_frag:Lf};class Ia extends wn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Fl(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Te(5,5,5),r=new Ve({name:"CubemapFromEquirect",uniforms:Oi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});r.uniforms.tEquirect.value=e;const a=new Ut(i,r),o=e.minFilter;return e.minFilter===1008&&(e.minFilter=1006),new Na(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class Ql{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Na(1,10,null),this._boxMesh=new Ut(new Te(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===301||t.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vo(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ho(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){const i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;const a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vo(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ho(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function gr(s,t,e){return new Ia(s,{minFilter:1008,generateMipmaps:t,type:1016,colorSpace:cr,depthBuffer:e})}function ki(s,t,e){return new Ve({name:s,uniforms:t,vertexShader:te.cube_vert,fragmentShader:e,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Ho(s){return ki(s+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Vo(s){return ki(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const Df=256,Wo=256,Nf=512;class If{constructor(t){this._cubeMapGenerator=new Ql(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){const i=e*9-1,r=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(pa(6/r),16),Df),o=Math.min(2*a,Wo),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=gr(a,!1,!1),n.texture.minFilter=1006);const u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Ff());const d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){const e=t.image,i=t.mapping===301||t.mapping===302?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(pa(i),Wo),Nf);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=gr(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}}function Ff(){return ki("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}const St={common:{diffuse:{value:new Ht(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Yt}},envmap:{envMap:{value:null},envMapRotation:{value:new Yt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Yt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Yt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Yt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Yt},normalScale:{value:new st(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Yt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Yt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Yt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Yt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ht(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ht(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0},uvTransform:{value:new Yt}},sprite:{diffuse:{value:new Ht(16777215)},opacity:{value:1},center:{value:new st(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}}},bn={basic:{uniforms:tn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.fog]),vertexShader:te.meshbasic_vert,fragmentShader:te.meshbasic_frag},lambert:{uniforms:tn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new Ht(0)},envMapIntensity:{value:1}}]),vertexShader:te.meshlambert_vert,fragmentShader:te.meshlambert_frag},phong:{uniforms:tn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new Ht(0)},specular:{value:new Ht(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:te.meshphong_vert,fragmentShader:te.meshphong_frag},standard:{uniforms:tn([St.common,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.roughnessmap,St.metalnessmap,St.fog,St.lights,{emissive:{value:new Ht(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag},toon:{uniforms:tn([St.common,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.gradientmap,St.fog,St.lights,{emissive:{value:new Ht(0)}}]),vertexShader:te.meshtoon_vert,fragmentShader:te.meshtoon_frag},matcap:{uniforms:tn([St.common,St.bumpmap,St.normalmap,St.displacementmap,St.fog,{matcap:{value:null}}]),vertexShader:te.meshmatcap_vert,fragmentShader:te.meshmatcap_frag},points:{uniforms:tn([St.points,St.fog]),vertexShader:te.points_vert,fragmentShader:te.points_frag},dashed:{uniforms:tn([St.common,St.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:te.linedashed_vert,fragmentShader:te.linedashed_frag},depth:{uniforms:tn([St.common,St.displacementmap]),vertexShader:te.depth_vert,fragmentShader:te.depth_frag},normal:{uniforms:tn([St.common,St.bumpmap,St.normalmap,St.displacementmap,{opacity:{value:1}}]),vertexShader:te.meshnormal_vert,fragmentShader:te.meshnormal_frag},sprite:{uniforms:tn([St.sprite,St.fog]),vertexShader:te.sprite_vert,fragmentShader:te.sprite_frag},background:{uniforms:{uvTransform:{value:new Yt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:te.background_vert,fragmentShader:te.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Yt}},vertexShader:te.backgroundCube_vert,fragmentShader:te.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:te.cube_vert,fragmentShader:te.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:te.equirect_vert,fragmentShader:te.equirect_frag},distance:{uniforms:tn([St.common,St.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:te.distance_vert,fragmentShader:te.distance_frag},shadow:{uniforms:tn([St.lights,St.fog,{color:{value:new Ht(0)},opacity:{value:1}}]),vertexShader:te.shadow_vert,fragmentShader:te.shadow_frag}};bn.physical={uniforms:tn([bn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Yt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Yt},clearcoatNormalScale:{value:new st(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Yt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Yt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Yt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Yt},sheen:{value:0},sheenColor:{value:new Ht(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Yt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Yt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Yt},transmissionSamplerSize:{value:new st},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Yt},attenuationDistance:{value:0},attenuationColor:{value:new Ht(0)},specularColor:{value:new Ht(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Yt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Yt},anisotropyVector:{value:new st},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Yt}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag};const Qs={r:0,b:0,g:0},Uf=new ge,jl=new Yt;jl.set(-1,0,0,0,1,0,0,0,1);function Of(s,t,e,n,i,r){const a=new Ht(0);let o=i===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,p=null;function S(A){let y=A.isScene===!0?A.background:null;if(y&&y.isTexture){const g=y.mapping;(g===301||g===302||g===303||g===304)&&A.backgroundBlurriness>0&&y.isPMREMTexture===!1?y=v(A):y=t.get(y)}return y}function v(A){const y=A.background;let g=f.get(A);g===void 0&&(g={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){g.texture.removeEventListener("dispose",g.onTextureDispose),g.texture=null,g.renderTarget.dispose(),g.renderTarget=null}},f.set(A,g));const w=A.backgroundBlurriness;if(g.texture!==y||g.version!==y.pmremVersion||g.blurriness!==w){const C=y.image;if(!(C&&(y.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;p===null&&(p=new If(s)),g.renderTarget=p.fromTexture(y,w,g.renderTarget),g.texture!==y&&(g.texture!==null&&g.texture.removeEventListener("dispose",g.onTextureDispose),y.addEventListener("dispose",g.onTextureDispose),g.texture=y),g.version=y.pmremVersion,g.blurriness=w}return g.renderTarget.texture}function m(A){let y=!1;const g=S(A);g===null?b(a,o):g&&g.isColor&&(b(g,1),y=!0);const w=s.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||y)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function M(A,y){const g=S(y);g&&g.isCubeTexture?(c===void 0&&(c=new Ut(new Te(1,1,1),new Ve({name:"BackgroundCubeMaterial",uniforms:Oi(bn.backgroundCube.uniforms),vertexShader:bn.backgroundCube.vertexShader,fragmentShader:bn.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,C,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=g,c.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Uf.makeRotationFromEuler(y.backgroundRotation)).transpose(),g.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(jl),c.material.toneMapped=ce.getTransfer(g.colorSpace)!==ve,(h!==g||u!==g.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=g,u=g.version,d=s.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):g&&g.isTexture&&(l===void 0&&(l=new Ut(new En(2,2),new Ve({name:"BackgroundMaterial",uniforms:Oi(bn.background.uniforms),vertexShader:bn.background.vertexShader,fragmentShader:bn.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=g,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=ce.getTransfer(g.colorSpace)!==ve,g.matrixAutoUpdate===!0&&g.updateMatrix(),l.material.uniforms.uvTransform.value.copy(g.matrix),(h!==g||u!==g.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=g,u=g.version,d=s.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function b(A,y){A.getRGB(Qs,ql(s)),e.buffers.color.setClear(Qs.r,Qs.g,Qs.b,y,r)}function x(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(A,y=1){a.set(A),o=y,b(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,b(a,o)},render:m,addToRenderList:M,dispose:x}}function Bf(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null);let r=i,a=!1;function o(R,L,P,N,I){let B=!1;const U=u(R,N,P,L);r!==U&&(r=U,c(r.object)),B=f(R,N,P,I),B&&p(R,N,P,I),I!==null&&t.update(I,s.ELEMENT_ARRAY_BUFFER),(B||a)&&(a=!1,x(R,L,P,N),I!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(I).buffer))}function l(){return s.createVertexArray()}function c(R){return s.bindVertexArray(R)}function h(R){return s.deleteVertexArray(R)}function u(R,L,P,N){const I=N.wireframe===!0;let B=n[L.id];B===void 0&&(B={},n[L.id]=B);const U=R.isInstancedMesh===!0?R.id:0;let H=B[U];H===void 0&&(H={},B[U]=H);let G=H[P.id];G===void 0&&(G={},H[P.id]=G);let V=G[I];return V===void 0&&(V=d(l()),G[I]=V),V}function d(R){const L=[],P=[],N=[];for(let I=0;I<e;I++)L[I]=0,P[I]=0,N[I]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:P,attributeDivisors:N,object:R,attributes:{},index:null}}function f(R,L,P,N){const I=r.attributes,B=L.attributes;let U=0;const H=P.getAttributes();for(const G in H)if(H[G].location>=0){const Z=I[G];let at=B[G];if(at===void 0&&(G==="instanceMatrix"&&R.instanceMatrix&&(at=R.instanceMatrix),G==="instanceColor"&&R.instanceColor&&(at=R.instanceColor)),Z===void 0||Z.attribute!==at||at&&Z.data!==at.data)return!0;U++}return r.attributesNum!==U||r.index!==N}function p(R,L,P,N){const I={},B=L.attributes;let U=0;const H=P.getAttributes();for(const G in H)if(H[G].location>=0){let Z=B[G];Z===void 0&&(G==="instanceMatrix"&&R.instanceMatrix&&(Z=R.instanceMatrix),G==="instanceColor"&&R.instanceColor&&(Z=R.instanceColor));const at={};at.attribute=Z,Z&&Z.data&&(at.data=Z.data),I[G]=at,U++}r.attributes=I,r.attributesNum=U,r.index=N}function S(){const R=r.newAttributes;for(let L=0,P=R.length;L<P;L++)R[L]=0}function v(R){m(R,0)}function m(R,L){const P=r.newAttributes,N=r.enabledAttributes,I=r.attributeDivisors;P[R]=1,N[R]===0&&(s.enableVertexAttribArray(R),N[R]=1),I[R]!==L&&(s.vertexAttribDivisor(R,L),I[R]=L)}function M(){const R=r.newAttributes,L=r.enabledAttributes;for(let P=0,N=L.length;P<N;P++)L[P]!==R[P]&&(s.disableVertexAttribArray(P),L[P]=0)}function b(R,L,P,N,I,B,U){U===!0?s.vertexAttribIPointer(R,L,P,I,B):s.vertexAttribPointer(R,L,P,N,I,B)}function x(R,L,P,N){S();const I=N.attributes,B=P.getAttributes(),U=L.defaultAttributeValues;for(const H in B){const G=B[H];if(G.location>=0){let V=I[H];if(V===void 0&&(H==="instanceMatrix"&&R.instanceMatrix&&(V=R.instanceMatrix),H==="instanceColor"&&R.instanceColor&&(V=R.instanceColor)),V!==void 0){const Z=V.normalized,at=V.itemSize,Et=t.get(V);if(Et===void 0)continue;const Y=Et.buffer,rt=Et.type,xt=Et.bytesPerElement,Ct=rt===s.INT||rt===s.UNSIGNED_INT||V.gpuType===1013;if(V.isInterleavedBufferAttribute){const ot=V.data,At=ot.isInterleavedBuffer===!0?ot.stride:ot.itemSize,Qt=V.offset;if(ot.isInstancedInterleavedBuffer||ot.isInstancedBufferAttribute){for(let Nt=0;Nt<G.locationSize;Nt++)m(G.location+Nt,ot.meshPerAttribute);R.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let Nt=0;Nt<G.locationSize;Nt++)v(G.location+Nt);s.bindBuffer(s.ARRAY_BUFFER,Y);for(let Nt=0;Nt<G.locationSize;Nt++)b(G.location+Nt,at/G.locationSize,rt,Z,At*xt,(Qt+at/G.locationSize*Nt)*xt,Ct)}else{if(V.isInstancedBufferAttribute){for(let ot=0;ot<G.locationSize;ot++)m(G.location+ot,V.meshPerAttribute);R.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let ot=0;ot<G.locationSize;ot++)v(G.location+ot);s.bindBuffer(s.ARRAY_BUFFER,Y);for(let ot=0;ot<G.locationSize;ot++)b(G.location+ot,at/G.locationSize,rt,Z,at*xt,at/G.locationSize*ot*xt,Ct)}}else if(U!==void 0){const Z=U[H];if(Z!==void 0)switch(Z.length){case 2:s.vertexAttrib2fv(G.location,Z);break;case 3:s.vertexAttrib3fv(G.location,Z);break;case 4:s.vertexAttrib4fv(G.location,Z);break;default:s.vertexAttrib1fv(G.location,Z)}}}}M()}function A(){C();for(const R in n){const L=n[R];for(const P in L){const N=L[P];for(const I in N){const B=N[I];for(const U in B)h(B[U].object),delete B[U];delete N[I]}}delete n[R]}}function y(R){if(n[R.id]===void 0)return;const L=n[R.id];for(const P in L){const N=L[P];for(const I in N){const B=N[I];for(const U in B)h(B[U].object),delete B[U];delete N[I]}}delete n[R.id]}function g(R){for(const L in n){const P=n[L];for(const N in P){const I=P[N];if(I[R.id]===void 0)continue;const B=I[R.id];for(const U in B)h(B[U].object),delete B[U];delete I[R.id]}}}function w(R){for(const L in n){const P=n[L],N=R.isInstancedMesh===!0?R.id:0,I=P[N];if(I!==void 0){for(const B in I){const U=I[B];for(const H in U)h(U[H].object),delete U[H];delete I[B]}delete P[N],Object.keys(P).length===0&&delete n[L]}}}function C(){_(),a=!0,r!==i&&(r=i,c(r.object))}function _(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:C,resetDefaultState:_,dispose:A,releaseStatesOfGeometry:y,releaseStatesOfObject:w,releaseStatesOfProgram:g,initAttributes:S,enableAttribute:v,disableUnusedAttributes:M}}function zf(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function kf(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const g=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(g){return!(g!==1023&&n.convert(g)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(g){const w=g===1016&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(g!==1009&&g!==1015&&!w&&n.convert(g)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(g){if(g==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(Xt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Xt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Xt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=s.getParameter(s.MAX_TEXTURE_SIZE),v=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),M=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),A=s.getParameter(s.MAX_SAMPLES),y=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:S,maxCubemapSize:v,maxAttributes:m,maxVertexUniforms:M,maxVaryings:b,maxFragmentUniforms:x,maxSamples:A,samples:y}}function Gf(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new Xn,o=new Yt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const p=u.clippingPlanes,S=u.clipIntersection,v=u.clipShadows,m=s.get(u);if(!i||p===null||p.length===0||r&&!v)r?h(null):c();else{const M=r?0:n,b=M*4;let x=m.clippingState||null;l.value=x,x=h(p,d,b,f);for(let A=0;A!==b;++A)x[A]=e[A];m.clippingState=x,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,p){const S=u!==null?u.length:0;let v=null;if(S!==0){if(v=l.value,p!==!0||v===null){const m=f+S*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(v===null||v.length<m)&&(v=new Float32Array(m));for(let b=0,x=f;b!==S;++b,x+=4)a.copy(u[b]).applyMatrix4(M,o),a.normal.toArray(v,x),v[x+3]=a.constant}l.value=v,l.needsUpdate=!0}return t.numPlanes=S,t.numIntersection=0,v}}const Xo=256,Hf=3,Vf=20,tc=256,ec=16,Wf=3,Xf=new O,qf=new Ht;class vr{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ql(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){const{size:a=256,position:o=Xf}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,S=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,S===null&&(t.background=l.getClearColor(qf));const v=new Na(n,i,h);return v.position.copy(o),v.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,t.background=S,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Xo,pa(t))}_fromTexture(t,e){t.mapping===301||t.mapping===302?this._setSize(t.image.length===0?Xo:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const t=this._cubeSize,e=gr(t,!1,!1),n=Math.log2(t)-Hf;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=gr(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Yf(),this._integrationMaterial=Kf());const e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/ec);for(let a=0;a<=n;a++){const o=vr.lodToRoughness(a,n);if(a>n-Wf)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{const l=o>0?Math.log2(e)+.5*Math.log2(6/(tc*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Zf());const n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}}function Yf(){return ki("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${tc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Kf(){return ki("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ec}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Zf(){return ki("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Vf}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Jf(s){let t=new WeakMap,e=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===303||f===304)if(t.has(d)){const p=t.get(d).texture;return o(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const S=new Ia(p.height);return S.fromEquirectangularTexture(s,d),t.set(d,S),d.addEventListener("dispose",c),o(S.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,p=f===303||f===304,S=f===301||f===302;if(p||S){let v=e.get(d);const m=v!==void 0?v.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new vr(s)),v=p?n.fromEquirectangular(d,v):n.fromCubemap(d,v),v.texture.pmremVersion=d.pmremVersion,e.set(d,v),v.texture;if(v!==void 0)return v.texture;{const M=d.image;return p&&M&&M.height>0||S&&M&&l(M)?(n===null&&(n=new vr(s)),v=p?n.fromEquirectangular(d):n.fromCubemap(d),v.texture.pmremVersion=d.pmremVersion,e.set(d,v),d.addEventListener("dispose",h),v.texture):null}}}return d}function o(d,f){return f===303?d.mapping=301:f===304&&(d.mapping=302),d}function l(d){let f=0;const p=6;for(let S=0;S<p;S++)d[S]!==void 0&&f++;return f===p}function c(d){const f=d.target;f.removeEventListener("dispose",c);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(d){const f=d.target;f.removeEventListener("dispose",h);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function $f(s){const t={};function e(n){if(t[n]!==void 0)return t[n];const i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Un("WebGLRenderer: "+n+" extension not supported."),i}}}function Qf(s,t,e,n){const i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(const v in p.attributes)t.remove(p.attributes[v]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);const S=r.get(p);S&&(t.remove(S),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,S){return i[S.id]!==void 0||(S.addEventListener("dispose",o),i[S.id]=new WeakRef(S),a.register(S,S.id,S),e.memory.geometries++),S}function h(p){const S=p.attributes;for(const v in S)t.update(S[v],s.ARRAY_BUFFER)}function u(p){const S=p.index,v=p.attributes.position;let m=0;if(v===void 0)return;const M=S!==null?S.count:v.count-1,b=v.count>=65535?Ll:Pl,x=new b(Math.ceil(M/3)*6,1),A=x.array;if(S!==null){const g=S.array;m=S.version;for(let w=0,C=0;w<M;w+=3){const _=g[w+0],R=g[w+1],L=g[w+2];A[C++]=_,A[C++]=R,A[C++]=R,A[C++]=L,A[C++]=L,A[C++]=_}}else{m=v.version;for(let g=0,w=0;g<M;g+=3){const C=g+0,_=g+1,R=g+2;A[w++]=C,A[w++]=_,A[w++]=_,A[w++]=R,A[w++]=R,A[w++]=C}}x.version=m;const y=r.get(p);y&&t.remove(y),r.set(p,x)}function d(p){const S=r.get(p);if(S){const v=p.index;v!==null&&S.version<v.version&&u(p)}else u(p);return r.get(p)}function f(){for(const p in i){const S=i[p].deref();S!==void 0&&l(S)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function jf(s,t,e){let n;function i(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(n,d,r,u*a),e.update(d,n,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(n,d,r,u*a,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let S=0;for(let v=0;v<f;v++)S+=d[v];e.update(S,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function tp(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:de("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function ep(s,t,e){const n=new WeakMap,i=new xe;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let C=function(){g.dispose(),n.delete(o),o.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,S=o.morphAttributes.color!==void 0,v=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let b=0;f===!0&&(b=1),p===!0&&(b=2),S===!0&&(b=3);let x=o.attributes.position.count*b,A=1;x>t.maxTextureSize&&(A=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);const y=new Float32Array(x*A*4*u),g=new Al(y,x,A,u);g.type=1015,g.needsUpdate=!0;const w=b*4;for(let _=0;_<u;_++){const R=v[_],L=m[_],P=M[_],N=x*A*4*_;for(let I=0;I<R.count;I++){const B=I*w;f===!0&&(i.fromBufferAttribute(R,I),y[N+B+0]=i.x,y[N+B+1]=i.y,y[N+B+2]=i.z,y[N+B+3]=0),p===!0&&(i.fromBufferAttribute(L,I),y[N+B+4]=i.x,y[N+B+5]=i.y,y[N+B+6]=i.z,y[N+B+7]=0),S===!0&&(i.fromBufferAttribute(P,I),y[N+B+8]=i.x,y[N+B+9]=i.y,y[N+B+10]=i.z,y[N+B+11]=P.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new st(x,A)},n.set(o,d),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let S=0;S<c.length;S++)f+=c[S];const p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function np(s,t,e,n,i){let r=new WeakMap;function a(c){const h=i.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}const ip={1:"LINEAR_TONE_MAPPING",2:"REINHARD_TONE_MAPPING",3:"CINEON_TONE_MAPPING",4:"ACES_FILMIC_TONE_MAPPING",6:"AGX_TONE_MAPPING",7:"NEUTRAL_TONE_MAPPING",5:"CUSTOM_TONE_MAPPING"};function sp(s,t,e,n,i,r){const a=new wn(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new be;h.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Jt([0,2,0,0,2,0],2));const u=new Gh({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Ut(h,u),f=new Jl(-1,1,1,-1,0,1);let p=null,S=null,v=!1,m,M=null,b=[],x=!1,A=performance.now();this.setSize=function(y,g){a.setSize(y,g),o!==null&&o.setSize(y,g),l!==null&&l.setSize(y,g);for(let w=0;w<b.length;w++){const C=b[w];C.setSize&&C.setSize(y,g)}},this.setEffects=function(y){b=y,x=b.length>0&&b[0].isRenderPass===!0;const g=a.width,w=a.height;b.length>0&&o===null&&(o=new wn(g,w,{type:1016,depthBuffer:!1,stencilBuffer:!1}),l=new wn(g,w,{type:1016,depthBuffer:!1,stencilBuffer:!1}));const C=i===!0&&b.some(_=>_.needsDepthTexture===!0);C!==(a.depthTexture!==null)&&(C===!0&&c===null&&(c=new Fi(g,w),r===!0&&(c.format=1027,c.type=1020)),a.dispose(),a.depthTexture=C?c:null,a.resolveDepthBuffer=C,a.storeMultisampledDepthBuffer=C);for(let _=0;_<b.length;_++){const R=b[_];R.setSize&&R.setSize(g,w),C&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(y,g){if(v||y.toneMapping===0&&b.length===0)return!1;if(M=g,g!==null){const w=g.width,C=g.height;(a.width!==w||a.height!==C)&&this.setSize(w,C)}return x===!1&&y.setRenderTarget(a),m=y.toneMapping,y.toneMapping=0,!0},this.hasRenderPass=function(){return x},this.end=function(y){y.toneMapping=m,v=!0;const g=performance.now(),w=(g-A)/1e3;A=g;let C=a,_=o;for(let R=0;R<b.length;R++){const L=b[R];L.enabled!==!1&&(L.render(y,_,C,w),L.needsSwap!==!1&&(C=_,_=_===o?l:o))}if(p!==y.outputColorSpace||S!==y.toneMapping){p=y.outputColorSpace,S=y.toneMapping,u.defines={},ce.getTransfer(p)===ve&&(u.defines.SRGB_TRANSFER="");const R=ip[S];R&&(u.defines[R]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=C.texture,y.setRenderTarget(M),y.render(d,f),M=null,v=!1},this.isCompositing=function(){return v},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}const nc=new $e,ic=new Fi(1,1),sc=new Ul(1),rc=new Al,ac=new Fc,oc=new Fl,qo=[],Yo=[],Ko=new Float32Array(16),Zo=new Float32Array(9),Jo=new Float32Array(4);function Gi(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=qo[i];if(r===void 0&&(r=new Float32Array(i),qo[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function ze(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function ke(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Er(s,t){let e=Yo[t];e===void 0&&(e=new Int32Array(t),Yo[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function rp(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function ap(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2fv(this.addr,t),ke(e,t)}}function op(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ze(e,t))return;s.uniform3fv(this.addr,t),ke(e,t)}}function lp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4fv(this.addr,t),ke(e,t)}}function cp(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),ke(e,t)}else{if(ze(e,n))return;Jo.set(n),s.uniformMatrix2fv(this.addr,!1,Jo),ke(e,n)}}function hp(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),ke(e,t)}else{if(ze(e,n))return;Zo.set(n),s.uniformMatrix3fv(this.addr,!1,Zo),ke(e,n)}}function up(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),ke(e,t)}else{if(ze(e,n))return;Ko.set(n),s.uniformMatrix4fv(this.addr,!1,Ko),ke(e,n)}}function dp(s,t){const e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function fp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2iv(this.addr,t),ke(e,t)}}function pp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;s.uniform3iv(this.addr,t),ke(e,t)}}function mp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4iv(this.addr,t),ke(e,t)}}function gp(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function vp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2uiv(this.addr,t),ke(e,t)}}function _p(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;s.uniform3uiv(this.addr,t),ke(e,t)}}function xp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4uiv(this.addr,t),ke(e,t)}}function Tr(s){return s.version===0&&(s.compareFunction=519,s.needsUpdate=!0),s}function Mp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Tr(ic):r=nc,e.setTexture2D(t||r,i)}function yp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||ac,i)}function Sp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Tr(sc):r=oc,e.setTextureCube(t||r,i)}function bp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||rc,i)}function wp(s){switch(s){case 5126:return rp;case 35664:return ap;case 35665:return op;case 35666:return lp;case 35674:return cp;case 35675:return hp;case 35676:return up;case 5124:case 35670:return dp;case 35667:case 35671:return fp;case 35668:case 35672:return pp;case 35669:case 35673:return mp;case 5125:return gp;case 36294:return vp;case 36295:return _p;case 36296:return xp;case 35678:case 36198:case 36298:case 36306:case 35682:return Mp;case 35679:case 36299:case 36307:return yp;case 35680:case 36300:case 36308:case 36293:return Sp;case 36289:case 36303:case 36311:case 36292:return bp}}function Ep(s,t){s.uniform1fv(this.addr,t)}function Tp(s,t){const e=Gi(t,this.size,2);s.uniform2fv(this.addr,e)}function Ap(s,t){const e=Gi(t,this.size,3);s.uniform3fv(this.addr,e)}function Rp(s,t){const e=Gi(t,this.size,4);s.uniform4fv(this.addr,e)}function Cp(s,t){const e=Gi(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Pp(s,t){const e=Gi(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Lp(s,t){const e=Gi(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Dp(s,t){s.uniform1iv(this.addr,t)}function Np(s,t){s.uniform2iv(this.addr,t)}function Ip(s,t){s.uniform3iv(this.addr,t)}function Fp(s,t){s.uniform4iv(this.addr,t)}function Up(s,t){s.uniform1uiv(this.addr,t)}function Op(s,t){s.uniform2uiv(this.addr,t)}function Bp(s,t){s.uniform3uiv(this.addr,t)}function zp(s,t){s.uniform4uiv(this.addr,t)}function kp(s,t,e){const n=this.cache,i=t.length,r=Er(e,i);ze(n,r)||(s.uniform1iv(this.addr,r),ke(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Tr(ic):a=nc;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function Gp(s,t,e){const n=this.cache,i=t.length,r=Er(e,i);ze(n,r)||(s.uniform1iv(this.addr,r),ke(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||ac,r[a])}function Hp(s,t,e){const n=this.cache,i=t.length,r=Er(e,i);ze(n,r)||(s.uniform1iv(this.addr,r),ke(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Tr(sc):a=oc;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function Vp(s,t,e){const n=this.cache,i=t.length,r=Er(e,i);ze(n,r)||(s.uniform1iv(this.addr,r),ke(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||rc,r[a])}function Wp(s){switch(s){case 5126:return Ep;case 35664:return Tp;case 35665:return Ap;case 35666:return Rp;case 35674:return Cp;case 35675:return Pp;case 35676:return Lp;case 5124:case 35670:return Dp;case 35667:case 35671:return Np;case 35668:case 35672:return Ip;case 35669:case 35673:return Fp;case 5125:return Up;case 36294:return Op;case 36295:return Bp;case 36296:return zp;case 35678:case 36198:case 36298:case 36306:case 35682:return kp;case 35679:case 36299:case 36307:return Gp;case 35680:case 36300:case 36308:case 36293:return Hp;case 36289:case 36303:case 36311:case 36292:return Vp}}class Xp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=wp(e.type)}}class qp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Wp(e.type)}}class Yp{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const aa=/(\w+)(\])?(\[|\.)?/g;function $o(s,t){s.seq.push(t),s.map[t.id]=t}function Kp(s,t,e){const n=s.name,i=n.length;for(aa.lastIndex=0;;){const r=aa.exec(n),a=aa.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){$o(e,c===void 0?new Xp(o,s,t):new qp(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Yp(o),$o(e,u)),e=u}}}class sr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Kp(o,l,this)}const i=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function Qo(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const Zp=37297;let Jp=0;function $p(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const jo=new Yt;function Qp(s){ce._getMatrix(jo,ce.workingColorSpace,s);const t=`mat3( ${jo.elements.map(e=>e.toFixed(4))} )`;switch(ce.getTransfer(s)){case hr:return[t,"LinearTransferOETF"];case ve:return[t,"sRGBTransferOETF"];default:return Xt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function tl(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+$p(s.getShaderSource(t),o)}else return r}function jp(s,t){const e=Qp(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const tm={1:"Linear",2:"Reinhard",3:"Cineon",4:"ACESFilmic",6:"AgX",7:"Neutral",5:"Custom"};function em(s,t){const e=tm[t];return e===void 0?(Xt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const js=new O;function nm(){ce.getLuminanceCoefficients(js);const s=js.x.toFixed(4),t=js.y.toFixed(4),e=js.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function im(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(as).join(`
`)}function sm(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function rm(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function as(s){return s!==""}function el(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function nl(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const am=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ma(s){return s.replace(am,om)}function om(s,t){const e=te[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Ma(e)}const lm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function il(s){return s.replace(lm,cm)}function cm(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function sl(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const hm={1:"SHADOWMAP_TYPE_PCF",3:"SHADOWMAP_TYPE_VSM"};function um(s){return hm[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const dm={302:"ENVMAP_MODE_REFRACTION"};function fm(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":dm[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const pm={0:"ENVMAP_BLENDING_MULTIPLY",1:"ENVMAP_BLENDING_MIX",2:"ENVMAP_BLENDING_ADD"};function mm(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":pm[s.combine]||"ENVMAP_BLENDING_NONE"}function gm(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=um(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=fm(e),u=mm(e),d=im(e),f=sm(r),p=i.createProgram();let S,v,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(S=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(as).join(`
`),S.length>0&&(S+=`
`),v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(as).join(`
`),v.length>0&&(v+=`
`)):(S=[sl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(as).join(`
`),v=[sl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==0?"#define TONE_MAPPING":"",e.toneMapping!==0?te.tonemapping_pars_fragment:"",e.toneMapping!==0?em("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",te.colorspace_pars_fragment,jp("linearToOutputTexel",e.outputColorSpace),nm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(as).join(`
`)),a=Ma(a),a=el(a,e),a=nl(a,e),o=Ma(o),o=el(o,e),o=nl(o,e),a=il(a),o=il(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,S=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,v=["#define varying in",e.glslVersion===Ja?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ja?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+v);const M=m+S+a,b=m+v+o,x=Qo(i,i.VERTEX_SHADER,M),A=Qo(i,i.FRAGMENT_SHADER,b);i.attachShader(p,x),i.attachShader(p,A),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function y(_){if(s.debug.checkShaderErrors){const R=i.getProgramInfoLog(p)||"",L=i.getShaderInfoLog(x)||"",P=i.getShaderInfoLog(A)||"",N=R.trim(),I=L.trim(),B=P.trim();let U=!0,H=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(U=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,x,A);else{const G=tl(i,x,"vertex"),V=tl(i,A,"fragment");de("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+_.name+`
Material Type: `+_.type+`

Program Info Log: `+N+`
`+G+`
`+V)}else N!==""?Xt("WebGLProgram: Program Info Log:",N):(I===""||B==="")&&(H=!1);H&&(_.diagnostics={runnable:U,programLog:N,vertexShader:{log:I,prefix:S},fragmentShader:{log:B,prefix:v}})}i.deleteShader(x),i.deleteShader(A),g=new sr(i,p),w=rm(i,p)}let g;this.getUniforms=function(){return g===void 0&&y(this),g};let w;this.getAttributes=function(){return w===void 0&&y(this),w};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=i.getProgramParameter(p,Zp)),C},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Jp++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=x,this.fragmentShader=A,this}let vm=0;class _m{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){const i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new xm(t),e.set(t,n)),n}}class xm{constructor(t){this.id=vm++,this.code=t,this.usedTimes=0}}function Mm(s){return s===1030||s===37490||s===36285}function ym(s,t,e,n,i,r){const a=new Rl,o=new _m,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(g){return l.add(g),g===0?"uv":`uv${g}`}function p(g,w,C,_,R,L){const P=_.fog,N=R.geometry,I=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?_.environment:null,B=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,U=t.get(g.envMap||I,B),H=d[g.type];let G=n.precision;g.precision!==null&&(G=n.getMaxPrecision(g.precision),G!==g.precision&&Xt("WebGLProgram.getParameters:",g.precision,"not supported, using",G,"instead."));const V=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Z=V!==void 0?V.length:0;let at=0;N.morphAttributes.position!==void 0&&(at=1),N.morphAttributes.normal!==void 0&&(at=2),N.morphAttributes.color!==void 0&&(at=3);let Et,Y,rt,xt;if(H){const yt=bn[H];Et=yt.vertexShader,Y=yt.fragmentShader}else{Et=g.vertexShader,Y=g.fragmentShader;const yt=o.getVertexShaderStage(g),jt=o.getFragmentShaderStage(g);o.update(g,yt,jt),rt=yt.id,xt=jt.id}const Ct=s.getRenderTarget(),ot=s.state.buffers.depth.getReversed(),At=R.isInstancedMesh===!0,Qt=R.isBatchedMesh===!0,Nt=!!g.map,Kt=!!g.matcap,ee=!!U,tt=ee&&U.isPMREMTexture===!0,dt=!!g.aoMap,ct=!!g.lightMap,Rt=!!g.bumpMap&&g.wireframe===!1,vt=!!g.normalMap,Zt=!!g.displacementMap,Bt=!!g.emissiveMap,ne=!!g.metalnessMap,oe=!!g.roughnessMap,pe=g.anisotropy>0,k=g.clearcoat>0,Ne=g.diffuseRoughness>0,ie=g.dispersion>0,Me=g.retroreflectivity>0,ht=g.iridescence>0,Re=g.sheen>0,Gt=g.transmission>0,qt=pe&&!!g.anisotropyMap,D=k&&!!g.clearcoatMap,E=k&&!!g.clearcoatNormalMap,W=k&&!!g.clearcoatRoughnessMap,et=Ne&&!!g.diffuseRoughnessMap,j=ht&&!!g.iridescenceMap,ut=ht&&!!g.iridescenceThicknessMap,pt=Re&&!!g.sheenColorMap,$=Re&&!!g.sheenRoughnessMap,Q=!!g.specularMap,ft=!!g.specularColorMap,Pt=!!g.specularIntensityMap,F=Gt&&!!g.transmissionMap,J=Gt&&!!g.thicknessMap,nt=!!g.gradientMap,lt=!!g.alphaMap,_t=g.alphaTest>0,Mt=!!g.alphaHash,Vt=!!g.extensions;let it=0;g.toneMapped&&(Ct===null||Ct.isXRRenderTarget===!0)&&(it=s.toneMapping);const $t=tt?U.isCompressedCubeTexture?U.image[0].mipmaps:U.mipmaps:null,Ot={shaderID:H,shaderType:g.type,shaderName:g.name,vertexShader:Et,fragmentShader:Y,defines:g.defines,customVertexShaderID:rt,customFragmentShaderID:xt,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:G,batching:Qt,batchingColor:Qt&&R._colorsTexture!==null,instancing:At,instancingColor:At&&R.instanceColor!==null,instancingMorph:At&&R.morphTexture!==null,outputColorSpace:Ct===null?s.outputColorSpace:Ct.isXRRenderTarget===!0?Ct.texture.colorSpace:ce.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Nt,matcap:Kt,envMap:ee,envMapMode:ee&&U.mapping,envMapPMREM:tt,envMapMaxLod:tt?$t.length-1:null,envMapSize:tt?$t[0].width:null,aoMap:dt,lightMap:ct,bumpMap:Rt,normalMap:vt,displacementMap:Zt,emissiveMap:Bt,normalMapObjectSpace:vt&&g.normalMapType===1,normalMapTangentSpace:vt&&g.normalMapType===0,packedNormalMap:vt&&g.normalMapType===0&&Mm(g.normalMap.format),metalnessMap:ne,roughnessMap:oe,anisotropy:pe,anisotropyMap:qt,clearcoat:k,clearcoatMap:D,clearcoatNormalMap:E,clearcoatRoughnessMap:W,diffuseRoughness:Ne,diffuseRoughnessMap:et,dispersion:ie,retroreflection:Me,iridescence:ht,iridescenceMap:j,iridescenceThicknessMap:ut,sheen:Re,sheenColorMap:pt,sheenRoughnessMap:$,specularMap:Q,specularColorMap:ft,specularIntensityMap:Pt,transmission:Gt,transmissionMap:F,thicknessMap:J,gradientMap:nt,opaque:g.transparent===!1&&g.blending===1&&g.alphaToCoverage===!1,alphaMap:lt,alphaTest:_t,alphaHash:Mt,combine:g.combine,mapUv:Nt&&f(g.map.channel),aoMapUv:dt&&f(g.aoMap.channel),lightMapUv:ct&&f(g.lightMap.channel),bumpMapUv:Rt&&f(g.bumpMap.channel),normalMapUv:vt&&f(g.normalMap.channel),displacementMapUv:Zt&&f(g.displacementMap.channel),emissiveMapUv:Bt&&f(g.emissiveMap.channel),metalnessMapUv:ne&&f(g.metalnessMap.channel),roughnessMapUv:oe&&f(g.roughnessMap.channel),anisotropyMapUv:qt&&f(g.anisotropyMap.channel),clearcoatMapUv:D&&f(g.clearcoatMap.channel),clearcoatNormalMapUv:E&&f(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&f(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&f(g.diffuseRoughnessMap.channel),iridescenceMapUv:j&&f(g.iridescenceMap.channel),iridescenceThicknessMapUv:ut&&f(g.iridescenceThicknessMap.channel),sheenColorMapUv:pt&&f(g.sheenColorMap.channel),sheenRoughnessMapUv:$&&f(g.sheenRoughnessMap.channel),specularMapUv:Q&&f(g.specularMap.channel),specularColorMapUv:ft&&f(g.specularColorMap.channel),specularIntensityMapUv:Pt&&f(g.specularIntensityMap.channel),transmissionMapUv:F&&f(g.transmissionMap.channel),thicknessMapUv:J&&f(g.thicknessMap.channel),alphaMapUv:lt&&f(g.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(vt||pe),vertexNormals:!!N.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!N.attributes.uv&&(Nt||lt),fog:!!P,useFog:g.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||N.attributes.normal===void 0&&vt===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ot,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:Z,morphTextureStride:at,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:L.filter(yt=>yt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:it,decodeVideoTexture:Nt&&g.map.isVideoTexture===!0&&ce.getTransfer(g.map.colorSpace)===ve,decodeVideoTextureEmissive:Bt&&g.emissiveMap.isVideoTexture===!0&&ce.getTransfer(g.emissiveMap.colorSpace)===ve,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===2,flipSided:g.side===1,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Vt&&g.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Vt&&g.extensions.multiDraw===!0||Qt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Ot.vertexUv1s=l.has(1),Ot.vertexUv2s=l.has(2),Ot.vertexUv3s=l.has(3),l.clear(),Ot}function S(g){const w=[];if(g.shaderID?w.push(g.shaderID):(w.push(g.customVertexShaderID),w.push(g.customFragmentShaderID)),g.defines!==void 0)for(const C in g.defines)w.push(C),w.push(g.defines[C]);return g.isRawShaderMaterial===!1&&(v(w,g),m(w,g)),w.push(g.customProgramCacheKey),w.join()}function v(g,w){g.push(w.precision),g.push(w.outputColorSpace),g.push(w.envMapMode),g.push(w.envMapPMREM),g.push(w.envMapMaxLod),g.push(w.envMapSize),g.push(w.mapUv),g.push(w.alphaMapUv),g.push(w.lightMapUv),g.push(w.aoMapUv),g.push(w.bumpMapUv),g.push(w.normalMapUv),g.push(w.displacementMapUv),g.push(w.emissiveMapUv),g.push(w.metalnessMapUv),g.push(w.roughnessMapUv),g.push(w.anisotropyMapUv),g.push(w.clearcoatMapUv),g.push(w.clearcoatNormalMapUv),g.push(w.clearcoatRoughnessMapUv),g.push(w.diffuseRoughnessMapUv),g.push(w.iridescenceMapUv),g.push(w.iridescenceThicknessMapUv),g.push(w.sheenColorMapUv),g.push(w.sheenRoughnessMapUv),g.push(w.specularMapUv),g.push(w.specularColorMapUv),g.push(w.specularIntensityMapUv),g.push(w.transmissionMapUv),g.push(w.thicknessMapUv),g.push(w.combine),g.push(w.fogExp2),g.push(w.sizeAttenuation),g.push(w.morphTargetsCount),g.push(w.numSunLights),g.push(w.numDirLights),g.push(w.numPointLights),g.push(w.numSpotLights),g.push(w.numSpotLightMaps),g.push(w.numHemiLights),g.push(w.numRectAreaLights),g.push(w.numSunLightShadows),g.push(w.numDirLightShadows),g.push(w.numPointLightShadows),g.push(w.numSpotLightShadows),g.push(w.numSpotLightShadowsWithMaps),g.push(w.numLightProbeGrids),g.push(w.shadowMapType),g.push(w.toneMapping),g.push(w.numClippingPlanes),g.push(w.numClipIntersection),g.push(w.depthPacking)}function m(g,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),g.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),g.push(a.mask)}function M(g){const w=d[g.type];let C;if(w){const _=bn[w];C=Yl.clone(_.uniforms)}else C=g.uniforms;return C}function b(g,w){let C=h.get(w);return C!==void 0?++C.usedTimes:(C=new gm(s,w,g,i),c.push(C),h.set(w,C)),C}function x(g){if(--g.usedTimes===0){const w=c.indexOf(g);c[w]=c[c.length-1],c.pop(),h.delete(g.cacheKey),g.destroy()}}function A(g){o.remove(g)}function y(){o.dispose()}return{getParameters:p,getProgramCacheKey:S,getUniforms:M,acquireProgram:b,releaseProgram:x,releaseShaderCache:A,programs:c,dispose:y}}function Sm(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function bm(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function rl(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function al(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,S,v,m){let M=s[t];return M===void 0?(M={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:S,renderOrder:d.renderOrder,z:v,group:m},s[t]=M):(M.id=d.id,M.object=d,M.geometry=f,M.material=p,M.materialVariant=a(d),M.groupOrder=S,M.renderOrder=d.renderOrder,M.z=v,M.group=m),t++,M}function l(d,f,p,S,v,m,M){M.reversedDepth===!0&&(v=-v);const b=o(d,f,p,S,v,m);p.transmission>0?n.push(b):p.transparent===!0?i.push(b):e.push(b)}function c(d,f,p,S,v,m){const M=o(d,f,p,S,v,m);p.transmission>0?n.unshift(M):p.transparent===!0?i.unshift(M):e.unshift(M)}function h(d,f){e.length>1&&e.sort(d||bm),n.length>1&&n.sort(f||rl),i.length>1&&i.sort(f||rl)}function u(){for(let d=t,f=s.length;d<f;d++){const p=s[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:u,sort:h}}function wm(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new al,s.set(n,[a])):i>=r.length?(a=new al,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function Em(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new O,color:new Ht};break;case"SpotLight":e={position:new O,direction:new O,color:new Ht,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new O,color:new Ht,distance:0,decay:0};break;case"HemisphereLight":e={direction:new O,skyColor:new Ht,groundColor:new Ht};break;case"RectAreaLight":e={color:new Ht,position:new O,halfWidth:new O,halfHeight:new O};break}return s[t.id]=e,e}}}function Tm(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let Am=0;function Rm(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Cm(s){const t=new Em,e=Tm(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new O,r=new ge,a=new ge;function o(c){let h=0,u=0,d=0,f=0,p=0,S=0,v=0,m=0,M=0,b=0,x=0,A=0,y=0,g=0,w=0,C=0;c.sort(Rm);for(let R=0,L=c.length;R<L;R++){const P=c[R],N=P.color,I=P.intensity,B=P.distance;let U=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===1030?U=P.shadow.map.texture:U=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=N.r*I,u+=N.g*I,d+=N.b*I;else if(P.isSunLight){const H=t.get(P);if(H.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const G=P.shadow,V=e.get(P);V.shadowIntensity=G.intensity,V.shadowBias=G.bias,V.shadowNormalBias=G.normalBias,V.shadowRadius=G.radius,V.shadowMapSize.copy(G.mapSize).multiply(G.getFrameExtents()),n.sunShadow[p]=V,n.sunShadowMap[p]=U;const Z=G.getViewportCount();for(let at=0;at<Z;at++)n.sunShadowMatrix[S+at]=G.getMatrix(at),n.sunShadowCascade[S+at]=G._cascadeData[at];S+=Z,p++}n.sun[f]=H,f++}else if(P.isDirectionalLight){const H=t.get(P);if(H.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const G=P.shadow,V=e.get(P);V.shadowIntensity=G.intensity,V.shadowBias=G.bias,V.shadowNormalBias=G.normalBias,V.shadowRadius=G.radius,V.shadowMapSize=G.mapSize,n.directionalShadow[v]=V,n.directionalShadowMap[v]=U,n.directionalShadowMatrix[v]=P.shadow.matrix,A++}n.directional[v]=H,v++}else if(P.isSpotLight){const H=t.get(P);H.position.setFromMatrixPosition(P.matrixWorld),H.color.copy(N).multiplyScalar(I),H.distance=B,H.coneCos=Math.cos(P.angle),H.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),H.decay=P.decay,n.spot[M]=H;const G=P.shadow;if(P.map&&(n.spotLightMap[w]=P.map,w++,G.updateMatrices(P),P.castShadow&&C++),n.spotLightMatrix[M]=G.matrix,P.castShadow){const V=e.get(P);V.shadowIntensity=G.intensity,V.shadowBias=G.bias,V.shadowNormalBias=G.normalBias,V.shadowRadius=G.radius,V.shadowMapSize=G.mapSize,n.spotShadow[M]=V,n.spotShadowMap[M]=U,g++}M++}else if(P.isRectAreaLight){const H=t.get(P);H.color.copy(N).multiplyScalar(I),H.halfWidth.set(P.width*.5,0,0),H.halfHeight.set(0,P.height*.5,0),n.rectArea[b]=H,b++}else if(P.isPointLight){const H=t.get(P);if(H.color.copy(P.color).multiplyScalar(P.intensity),H.distance=P.distance,H.decay=P.decay,P.castShadow){const G=P.shadow,V=e.get(P);V.shadowIntensity=G.intensity,V.shadowBias=G.bias,V.shadowNormalBias=G.normalBias,V.shadowRadius=G.radius,V.shadowMapSize=G.mapSize,V.shadowCameraNear=G.camera.near,V.shadowCameraFar=G.camera.far,n.pointShadow[m]=V,n.pointShadowMap[m]=U,n.pointShadowMatrix[m]=P.shadow.matrix,y++}n.point[m]=H,m++}else if(P.isHemisphereLight){const H=t.get(P);H.skyColor.copy(P.color).multiplyScalar(I),H.groundColor.copy(P.groundColor).multiplyScalar(I),n.hemi[x]=H,x++}}b>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=St.LTC_FLOAT_1,n.rectAreaLTC2=St.LTC_FLOAT_2):(n.rectAreaLTC1=St.LTC_HALF_1,n.rectAreaLTC2=St.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const _=n.hash;(_.sunLength!==f||_.directionalLength!==v||_.pointLength!==m||_.spotLength!==M||_.rectAreaLength!==b||_.hemiLength!==x||_.numSunShadows!==p||_.numDirectionalShadows!==A||_.numPointShadows!==y||_.numSpotShadows!==g||_.numSpotMaps!==w)&&(n.sun.length=f,n.directional.length=v,n.spot.length=M,n.rectArea.length=b,n.point.length=m,n.hemi.length=x,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=S,n.sunShadowCascade.length=S,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=y,n.pointShadowMap.length=y,n.pointShadowMatrix.length=y,n.spotShadow.length=g,n.spotShadowMap.length=g,n.spotLightMatrix.length=g+w-C,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=C,_.sunLength=f,_.directionalLength=v,_.pointLength=m,_.spotLength=M,_.rectAreaLength=b,_.hemiLength=x,_.numSunShadows=p,_.numDirectionalShadows=A,_.numPointShadows=y,_.numSpotShadows=g,_.numSpotMaps=w,n.version=Am++)}function l(c,h){let u=0,d=0,f=0,p=0,S=0,v=0;const m=h.matrixWorldInverse;for(let M=0,b=c.length;M<b;M++){const x=c[M];if(x.isSunLight){const A=n.sun[u];A.direction.setFromMatrixPosition(x.matrixWorld),A.direction.transformDirection(m),u++}else if(x.isDirectionalLight){const A=n.directional[d];A.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),A.direction.sub(i),A.direction.transformDirection(m),d++}else if(x.isSpotLight){const A=n.spot[p];A.position.setFromMatrixPosition(x.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),A.direction.sub(i),A.direction.transformDirection(m),p++}else if(x.isRectAreaLight){const A=n.rectArea[S];A.position.setFromMatrixPosition(x.matrixWorld),A.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),A.halfWidth.set(x.width*.5,0,0),A.halfHeight.set(0,x.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),S++}else if(x.isPointLight){const A=n.point[f];A.position.setFromMatrixPosition(x.matrixWorld),A.position.applyMatrix4(m),f++}else if(x.isHemisphereLight){const A=n.hemi[v];A.direction.setFromMatrixPosition(x.matrixWorld),A.direction.transformDirection(m),v++}}}return{setup:o,setupView:l,state:n}}function ol(s){const t=new Cm(s),e=[],n=[],i=[];function r(u){h.camera=u,e.length=0,n.length=0,i.length=0}function a(u){u.isLightProbeGrid?i.push(u):e.push(u)}function o(u){n.push(u)}function l(){t.setup(e),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Pm(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new ol(s),t.set(i,[o])):r>=a.length?(o=new ol(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const Lm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Dm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Nm=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],Im=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],ll=new ge,ji=new O,oa=new O;function Fm(s,t,e){let n=new us;const i=new st,r=new st,a=new xe,o=new Vh,l=new Wh,c={},h=e.maxTextureSize,u={0:1,1:0,2:2},d=new Ve({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new st},radius:{value:4}},vertexShader:Lm,fragmentShader:Dm}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new be;p.setAttribute("position",new Xe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const S=new Ut(p,d),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let m=this.type;this.render=function(y,g,w){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||y.length===0)return;this.type===2&&(Xt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=1);const C=s.getRenderTarget(),_=s.getActiveCubeFace(),R=s.getActiveMipmapLevel(),L=s.state;L.setBlending(0),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const P=m!==this.type;P&&g.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(I=>I.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,I=y.length;N<I;N++){const B=y[N],U=B.shadow;if(U===void 0){Xt("WebGLShadowMap:",B,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;i.copy(U.mapSize);const H=U.getFrameExtents();i.multiply(H),r.copy(U.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/H.x),i.x=r.x*H.x,U.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/H.y),i.y=r.y*H.y,U.mapSize.y=r.y));const G=s.state.buffers.depth.getReversed();if(U.camera._reversedDepth=G,U.map===null||P===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===3){if(B.isPointLight){Xt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new wn(i.x,i.y,{format:1030,type:1016,minFilter:1006,magFilter:1006,generateMipmaps:!1}),U.map.texture.name=B.name+".shadowMap",U.map.depthTexture=new Fi(i.x,i.y,1015),U.map.depthTexture.name=B.name+".shadowMapDepth",U.map.depthTexture.format=1026,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=1003,U.map.depthTexture.magFilter=1003}else B.isPointLight?(U.map=new Ia(i.x),U.map.depthTexture=new Ul(i.x,1014)):(U.map=new wn(i.x,i.y),U.map.depthTexture=new Fi(i.x,i.y,1014)),U.map.depthTexture.name=B.name+".shadowMap",U.map.depthTexture.format=1026,this.type===1?(U.map.depthTexture.compareFunction=G?518:515,U.map.depthTexture.minFilter=1006,U.map.depthTexture.magFilter=1006):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=1003,U.map.depthTexture.magFilter=1003);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==i.x||U.map.height!==i.y)&&U.map.setSize(i.x,i.y);const V=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();B.isPointLight!==!0&&U.updateMatrices(B,w);const Z=(U.camera.layers.mask&4294967294)!==0?U.camera.layers:w.layers;for(let at=0;at<V;at++){const Et=U.getCamera(at);if(B.isPointLight){const Y=U.camera,rt=U.matrix,xt=B.distance||Y.far;xt!==Y.far&&(Y.far=xt,Y.updateProjectionMatrix()),ji.setFromMatrixPosition(B.matrixWorld),Y.position.copy(ji),oa.copy(Y.position),oa.add(Nm[at]),Y.up.copy(Im[at]),Y.lookAt(oa),Y.updateMatrixWorld(),rt.makeTranslation(-ji.x,-ji.y,-ji.z),ll.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),U._frustum.setFromProjectionMatrix(ll,Y.coordinateSystem,Y.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)s.setRenderTarget(U.map,at),s.clear();else{at===0&&(s.setRenderTarget(U.map),s.clear());const Y=U.getViewport(at);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),L.viewport(a)}n=U.getFrustum(at),x(g,w,Et,B,Z,this.type)}U.isPointLightShadow!==!0&&this.type===3&&M(U,w),U.needsUpdate=!1}m=this.type,v.needsUpdate=!1,s.setRenderTarget(C,_,R)};function M(y,g){const w=t.update(S);d.defines.VSM_SAMPLES!==y.blurSamples&&(d.defines.VSM_SAMPLES=y.blurSamples,f.defines.VSM_SAMPLES=y.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),y.mapPass===null?y.mapPass=new wn(i.x,i.y,{format:1030,type:1016}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),d.uniforms.shadow_pass.value=y.map.depthTexture,d.uniforms.resolution.value.set(y.map.width,y.map.height),d.uniforms.radius.value=y.radius,s.setRenderTarget(y.mapPass),s.clear(),s.renderBufferDirect(g,null,w,d,S,null),f.uniforms.shadow_pass.value=y.mapPass.texture,f.uniforms.resolution.value.set(y.map.width,y.map.height),f.uniforms.radius.value=y.radius,s.setRenderTarget(y.map),s.clear(),s.renderBufferDirect(g,null,w,f,S,null)}function b(y,g,w,C){let _=null;const R=w.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(R!==void 0)_=R;else if(_=w.isPointLight===!0?l:o,s.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){const L=_.uuid,P=g.uuid;let N=c[L];N===void 0&&(N={},c[L]=N);let I=N[P];I===void 0&&(I=_.clone(),N[P]=I,g.addEventListener("dispose",A)),_=I}if(_.visible=g.visible,_.wireframe=g.wireframe,C===3?_.side=g.shadowSide!==null?g.shadowSide:g.side:_.side=g.shadowSide!==null?g.shadowSide:u[g.side],_.alphaMap=g.alphaMap,_.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,_.map=g.map,_.clipShadows=g.clipShadows,_.clippingPlanes=g.clippingPlanes,_.clipIntersection=g.clipIntersection,_.displacementMap=g.displacementMap,_.displacementScale=g.displacementScale,_.displacementBias=g.displacementBias,_.wireframeLinewidth=g.wireframeLinewidth,_.linewidth=g.linewidth,w.isPointLight===!0&&_.isMeshDistanceMaterial===!0){const L=s.properties.get(_);L.light=w}return _}function x(y,g,w,C,_,R){if(y.visible===!1)return;if(y.layers.test(_)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&R===3)&&(!y.frustumCulled||y.intersectsFrustum(n))){y.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,y.matrixWorld);const N=t.update(y),I=y.material;if(Array.isArray(I)){const B=N.groups;for(let U=0,H=B.length;U<H;U++){const G=B[U],V=I[G.materialIndex];if(V&&V.visible){const Z=b(y,V,C,R);y.onBeforeShadow(s,y,g,w,N,Z,G),s.renderBufferDirect(w,null,N,Z,y,G),y.onAfterShadow(s,y,g,w,N,Z,G)}}}else if(I.visible){const B=b(y,I,C,R);y.onBeforeShadow(s,y,g,w,N,B,null),s.renderBufferDirect(w,null,N,B,y,null),y.onAfterShadow(s,y,g,w,N,B,null)}}const P=y.children;for(let N=0,I=P.length;N<I;N++)x(P[N],g,w,C,_,R)}function A(y){y.target.removeEventListener("dispose",A);for(const w in c){const C=c[w],_=y.target.uuid;_ in C&&(C[_].dispose(),delete C[_])}}}function Um(s,t){function e(){let F=!1;const J=new xe;let nt=null;const lt=new xe(0,0,0,0);return{setMask:function(_t){nt!==_t&&!F&&(s.colorMask(_t,_t,_t,_t),nt=_t)},setLocked:function(_t){F=_t},setClear:function(_t,Mt,Vt,it,$t){$t===!0&&(_t*=it,Mt*=it,Vt*=it),J.set(_t,Mt,Vt,it),lt.equals(J)===!1&&(s.clearColor(_t,Mt,Vt,it),lt.copy(J))},reset:function(){F=!1,nt=null,lt.set(-1,0,0,0)}}}function n(){let F=!1,J=!1,nt=null,lt=null,_t=null;return{setReversed:function(Mt){if(J!==Mt){const Vt=t.get("EXT_clip_control");Mt?Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.ZERO_TO_ONE_EXT):Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.NEGATIVE_ONE_TO_ONE_EXT),J=Mt;const it=_t;_t=null,this.setClear(it)}},getReversed:function(){return J},setTest:function(Mt){Mt?ot(s.DEPTH_TEST):At(s.DEPTH_TEST)},setMask:function(Mt){nt!==Mt&&!F&&(s.depthMask(Mt),nt=Mt)},setFunc:function(Mt){if(J&&(Mt=Rc[Mt]),lt!==Mt){switch(Mt){case 0:s.depthFunc(s.NEVER);break;case 1:s.depthFunc(s.ALWAYS);break;case 2:s.depthFunc(s.LESS);break;case 3:s.depthFunc(s.LEQUAL);break;case 4:s.depthFunc(s.EQUAL);break;case 5:s.depthFunc(s.GEQUAL);break;case 6:s.depthFunc(s.GREATER);break;case 7:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}lt=Mt}},setLocked:function(Mt){F=Mt},setClear:function(Mt){_t!==Mt&&(_t=Mt,J&&(Mt=1-Mt),s.clearDepth(Mt))},reset:function(){F=!1,nt=null,lt=null,_t=null,J=!1}}}function i(){let F=!1,J=null,nt=null,lt=null,_t=null,Mt=null,Vt=null,it=null,$t=null;return{setTest:function(Ot){F||(Ot?ot(s.STENCIL_TEST):At(s.STENCIL_TEST))},setMask:function(Ot){J!==Ot&&!F&&(s.stencilMask(Ot),J=Ot)},setFunc:function(Ot,yt,jt){(nt!==Ot||lt!==yt||_t!==jt)&&(s.stencilFunc(Ot,yt,jt),nt=Ot,lt=yt,_t=jt)},setOp:function(Ot,yt,jt){(Mt!==Ot||Vt!==yt||it!==jt)&&(s.stencilOp(Ot,yt,jt),Mt=Ot,Vt=yt,it=jt)},setLocked:function(Ot){F=Ot},setClear:function(Ot){$t!==Ot&&(s.clearStencil(Ot),$t=Ot)},reset:function(){F=!1,J=null,nt=null,lt=null,_t=null,Mt=null,Vt=null,it=null,$t=null}}}const r=new e,a=new n,o=new i;let l={};const c=new WeakMap;let h={},u={},d={},f=new WeakMap,p=[],S=null,v=!1,m=null,M=null,b=null,x=null,A=null,y=null,g=null,w=new Ht(0,0,0),C=0,_=!1,R=null,L=null,P=null,N=null,I=null;const B=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let U=!1,H=0;const G=s.getParameter(s.VERSION);G.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(G)[1]),U=H>=1):G.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),U=H>=2);let V=null,Z={};const at=s.getParameter(s.SCISSOR_BOX),Et=s.getParameter(s.VIEWPORT),Y=new xe().fromArray(at),rt=new xe().fromArray(Et);function xt(F,J,nt,lt){const _t=new Uint8Array(4),Mt=s.createTexture();s.bindTexture(F,Mt),s.texParameteri(F,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(F,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Vt=0;Vt<nt;Vt++)F===s.TEXTURE_3D||F===s.TEXTURE_2D_ARRAY?s.texImage3D(J,0,s.RGBA,1,1,lt,0,s.RGBA,s.UNSIGNED_BYTE,_t):s.texImage2D(J+Vt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,_t);return Mt}const Ct={};Ct[s.TEXTURE_2D]=xt(s.TEXTURE_2D,s.TEXTURE_2D,1),Ct[s.TEXTURE_CUBE_MAP]=xt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ct[s.TEXTURE_2D_ARRAY]=xt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ct[s.TEXTURE_3D]=xt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ot(s.DEPTH_TEST),a.setFunc(3),vt(!1),Zt(1),ot(s.CULL_FACE),ct(0);function ot(F){h[F]!==!0&&(s.enable(F),h[F]=!0)}function At(F){h[F]!==!1&&(s.disable(F),h[F]=!1)}function Qt(F,J){return F===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===J&&d[s.READ_FRAMEBUFFER]===J?!1:(s.bindFramebuffer(s.FRAMEBUFFER,J),d[s.DRAW_FRAMEBUFFER]=J,d[s.READ_FRAMEBUFFER]=J,!0):d[F]===J?!1:(s.bindFramebuffer(F,J),d[F]=J,!0)}function Nt(F){return F===s.FRAMEBUFFER&&(F=s.DRAW_FRAMEBUFFER),d[F]||null}function Kt(F,J){let nt=p,lt=!1;if(F){nt=f.get(J),nt===void 0&&(nt=[],f.set(J,nt));const _t=F.textures;if(nt.length!==_t.length||nt[0]!==s.COLOR_ATTACHMENT0){for(let Mt=0,Vt=_t.length;Mt<Vt;Mt++)nt[Mt]=s.COLOR_ATTACHMENT0+Mt;nt.length=_t.length,lt=!0}}else nt[0]!==s.BACK&&(nt[0]=s.BACK,lt=!0);lt&&s.drawBuffers(nt)}function ee(F){return S!==F?(s.useProgram(F),S=F,!0):!1}const tt={100:s.FUNC_ADD,101:s.FUNC_SUBTRACT,102:s.FUNC_REVERSE_SUBTRACT};tt[103]=s.MIN,tt[104]=s.MAX;const dt={200:s.ZERO,201:s.ONE,202:s.SRC_COLOR,204:s.SRC_ALPHA,210:s.SRC_ALPHA_SATURATE,208:s.DST_COLOR,206:s.DST_ALPHA,203:s.ONE_MINUS_SRC_COLOR,205:s.ONE_MINUS_SRC_ALPHA,209:s.ONE_MINUS_DST_COLOR,207:s.ONE_MINUS_DST_ALPHA,211:s.CONSTANT_COLOR,212:s.ONE_MINUS_CONSTANT_COLOR,213:s.CONSTANT_ALPHA,214:s.ONE_MINUS_CONSTANT_ALPHA};function ct(F,J,nt,lt,_t,Mt,Vt,it,$t,Ot){if(F===0){v===!0&&(At(s.BLEND),v=!1);return}if(v===!1&&(ot(s.BLEND),v=!0),F!==5){if(F!==m||Ot!==_){if((M!==100||A!==100)&&(s.blendEquation(s.FUNC_ADD),M=100,A=100),Ot)switch(F){case 1:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case 2:s.blendFunc(s.ONE,s.ONE);break;case 3:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case 4:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:de("WebGLState: Invalid blending: ",F);break}else switch(F){case 1:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case 2:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case 3:de("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case 4:de("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:de("WebGLState: Invalid blending: ",F);break}b=null,x=null,y=null,g=null,w.set(0,0,0),C=0,m=F,_=Ot}return}_t=_t||J,Mt=Mt||nt,Vt=Vt||lt,(J!==M||_t!==A)&&(s.blendEquationSeparate(tt[J],tt[_t]),M=J,A=_t),(nt!==b||lt!==x||Mt!==y||Vt!==g)&&(s.blendFuncSeparate(dt[nt],dt[lt],dt[Mt],dt[Vt]),b=nt,x=lt,y=Mt,g=Vt),(it.equals(w)===!1||$t!==C)&&(s.blendColor(it.r,it.g,it.b,$t),w.copy(it),C=$t),m=F,_=!1}function Rt(F,J){F.side===2?At(s.CULL_FACE):ot(s.CULL_FACE);let nt=F.side===1;J&&(nt=!nt),vt(nt),F.blending===1&&F.transparent===!1?ct(0):ct(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);const lt=F.stencilWrite;o.setTest(lt),lt&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),ne(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ot(s.SAMPLE_ALPHA_TO_COVERAGE):At(s.SAMPLE_ALPHA_TO_COVERAGE)}function vt(F){R!==F&&(F?s.frontFace(s.CW):s.frontFace(s.CCW),R=F)}function Zt(F){F!==0?(ot(s.CULL_FACE),F!==L&&(F===1?s.cullFace(s.BACK):F===2?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):At(s.CULL_FACE),L=F}function Bt(F){F!==P&&(U&&s.lineWidth(F),P=F)}function ne(F,J,nt){F?(ot(s.POLYGON_OFFSET_FILL),(N!==J||I!==nt)&&(N=J,I=nt,a.getReversed()&&(J=-J,nt=-nt),s.polygonOffset(J,nt))):At(s.POLYGON_OFFSET_FILL)}function oe(F){F?ot(s.SCISSOR_TEST):At(s.SCISSOR_TEST)}function pe(F){F===void 0&&(F=s.TEXTURE0+B-1),V!==F&&(s.activeTexture(F),V=F)}function k(F,J,nt){nt===void 0&&(V===null?nt=s.TEXTURE0+B-1:nt=V);let lt=Z[nt];lt===void 0&&(lt={type:void 0,texture:void 0},Z[nt]=lt),(lt.type!==F||lt.texture!==J)&&(V!==nt&&(s.activeTexture(nt),V=nt),s.bindTexture(F,J||Ct[F]),lt.type=F,lt.texture=J)}function Ne(){const F=Z[V];F!==void 0&&F.type!==void 0&&(s.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function ie(){try{s.compressedTexImage2D(...arguments)}catch(F){de("WebGLState:",F)}}function Me(){try{s.compressedTexImage3D(...arguments)}catch(F){de("WebGLState:",F)}}function ht(){try{s.texSubImage2D(...arguments)}catch(F){de("WebGLState:",F)}}function Re(){try{s.texSubImage3D(...arguments)}catch(F){de("WebGLState:",F)}}function Gt(){try{s.compressedTexSubImage2D(...arguments)}catch(F){de("WebGLState:",F)}}function qt(){try{s.compressedTexSubImage3D(...arguments)}catch(F){de("WebGLState:",F)}}function D(){try{s.texStorage2D(...arguments)}catch(F){de("WebGLState:",F)}}function E(){try{s.texStorage3D(...arguments)}catch(F){de("WebGLState:",F)}}function W(){try{s.texImage2D(...arguments)}catch(F){de("WebGLState:",F)}}function et(){try{s.texImage3D(...arguments)}catch(F){de("WebGLState:",F)}}function j(F){return u[F]!==void 0?u[F]:s.getParameter(F)}function ut(F,J){u[F]!==J&&(s.pixelStorei(F,J),u[F]=J)}function pt(F){Y.equals(F)===!1&&(s.scissor(F.x,F.y,F.z,F.w),Y.copy(F))}function $(F){rt.equals(F)===!1&&(s.viewport(F.x,F.y,F.z,F.w),rt.copy(F))}function Q(F,J){let nt=c.get(J);nt===void 0&&(nt=new WeakMap,c.set(J,nt));let lt=nt.get(F);lt===void 0&&(lt=s.getUniformBlockIndex(J,F.name),s.uniformBlockBinding(J,lt,lt),nt.set(F,lt))}function ft(F,J,nt){const _t=c.get(J).get(F);l[_t]!==nt&&(s.bindBufferBase(s.UNIFORM_BUFFER,_t,nt),l[_t]=nt)}function Pt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},V=null,Z={},d={},l={},f=new WeakMap,p=[],S=null,v=!1,m=null,M=null,b=null,x=null,A=null,y=null,g=null,w=new Ht(0,0,0),C=0,_=!1,R=null,L=null,P=null,N=null,I=null,Y.set(0,0,s.canvas.width,s.canvas.height),rt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ot,disable:At,bindFramebuffer:Qt,getBoundFramebuffer:Nt,drawBuffers:Kt,useProgram:ee,setBlending:ct,setMaterial:Rt,setFlipSided:vt,setCullFace:Zt,setLineWidth:Bt,setPolygonOffset:ne,setScissorTest:oe,activeTexture:pe,bindTexture:k,unbindTexture:Ne,compressedTexImage2D:ie,compressedTexImage3D:Me,texImage2D:W,texImage3D:et,pixelStorei:ut,getParameter:j,updateUBOMapping:Q,uniformBlockBinding:ft,texStorage2D:D,texStorage3D:E,texSubImage2D:ht,texSubImage3D:Re,compressedTexSubImage2D:Gt,compressedTexSubImage3D:qt,scissor:pt,viewport:$,reset:Pt}}function Om(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new st,h=new WeakMap,u=new Set;let d;const f=new WeakMap,p=new Set,S=new FinalizationRegistry(D=>p.delete(D));let v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(D,E){return v?new OffscreenCanvas(D,E):ur("canvas")}function M(D,E,W){let et=1;const j=qt(D);if((j.width>W||j.height>W)&&(et=W/Math.max(j.width,j.height)),et<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){const ut=Math.floor(et*j.width),pt=Math.floor(et*j.height);d===void 0&&(d=m(ut,pt));const $=E?m(ut,pt):d;return $.width=ut,$.height=pt,$.getContext("2d").drawImage(D,0,0,ut,pt),Xt("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+ut+"x"+pt+")."),$}else return"data"in D&&Xt("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),D;return D}function b(D){return D.type===1015&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:D.generateMipmaps}function x(D){s.generateMipmap(D)}function A(D){return D.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?s.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function y(D,E,W,et,j,ut=!1){if(D!==null){if(s[D]!==void 0)return s[D];Xt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let pt;et&&(pt=t.get("EXT_texture_norm16"),pt||Xt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=E;if(E===s.RED&&(W===s.FLOAT&&($=s.R32F),W===s.HALF_FLOAT&&($=s.R16F),W===s.UNSIGNED_BYTE&&($=s.R8),W===s.UNSIGNED_SHORT&&pt&&($=pt.R16_EXT),W===s.SHORT&&pt&&($=pt.R16_SNORM_EXT)),E===s.RED_INTEGER&&(W===s.UNSIGNED_BYTE&&($=s.R8UI),W===s.UNSIGNED_SHORT&&($=s.R16UI),W===s.UNSIGNED_INT&&($=s.R32UI),W===s.BYTE&&($=s.R8I),W===s.SHORT&&($=s.R16I),W===s.INT&&($=s.R32I)),E===s.RG&&(W===s.FLOAT&&($=s.RG32F),W===s.HALF_FLOAT&&($=s.RG16F),W===s.UNSIGNED_BYTE&&($=s.RG8),W===s.UNSIGNED_SHORT&&pt&&($=pt.RG16_EXT),W===s.SHORT&&pt&&($=pt.RG16_SNORM_EXT)),E===s.RG_INTEGER&&(W===s.UNSIGNED_BYTE&&($=s.RG8UI),W===s.UNSIGNED_SHORT&&($=s.RG16UI),W===s.UNSIGNED_INT&&($=s.RG32UI),W===s.BYTE&&($=s.RG8I),W===s.SHORT&&($=s.RG16I),W===s.INT&&($=s.RG32I)),E===s.RGB_INTEGER&&(W===s.UNSIGNED_BYTE&&($=s.RGB8UI),W===s.UNSIGNED_SHORT&&($=s.RGB16UI),W===s.UNSIGNED_INT&&($=s.RGB32UI),W===s.BYTE&&($=s.RGB8I),W===s.SHORT&&($=s.RGB16I),W===s.INT&&($=s.RGB32I)),E===s.RGBA_INTEGER&&(W===s.UNSIGNED_BYTE&&($=s.RGBA8UI),W===s.UNSIGNED_SHORT&&($=s.RGBA16UI),W===s.UNSIGNED_INT&&($=s.RGBA32UI),W===s.BYTE&&($=s.RGBA8I),W===s.SHORT&&($=s.RGBA16I),W===s.INT&&($=s.RGBA32I)),E===s.RGB&&(W===s.UNSIGNED_SHORT&&pt&&($=pt.RGB16_EXT),W===s.SHORT&&pt&&($=pt.RGB16_SNORM_EXT),W===s.UNSIGNED_INT_5_9_9_9_REV&&($=s.RGB9_E5),W===s.UNSIGNED_INT_10F_11F_11F_REV&&($=s.R11F_G11F_B10F)),E===s.RGBA){const Q=ut?hr:ce.getTransfer(j);W===s.FLOAT&&($=s.RGBA32F),W===s.HALF_FLOAT&&($=s.RGBA16F),W===s.UNSIGNED_BYTE&&($=Q===ve?s.SRGB8_ALPHA8:s.RGBA8),W===s.UNSIGNED_SHORT&&pt&&($=pt.RGBA16_EXT),W===s.SHORT&&pt&&($=pt.RGBA16_SNORM_EXT),W===s.UNSIGNED_SHORT_4_4_4_4&&($=s.RGBA4),W===s.UNSIGNED_SHORT_5_5_5_1&&($=s.RGB5_A1)}return($===s.R16F||$===s.R32F||$===s.RG16F||$===s.RG32F||$===s.RGBA16F||$===s.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function g(D,E){let W;return D?E===null||E===1014||E===1020?W=s.DEPTH24_STENCIL8:E===1015?W=s.DEPTH32F_STENCIL8:E===1012&&(W=s.DEPTH24_STENCIL8,Xt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===1014||E===1020?W=s.DEPTH_COMPONENT24:E===1015?W=s.DEPTH_COMPONENT32F:E===1012&&(W=s.DEPTH_COMPONENT16),W}function w(D,E){return b(D)===!0||D.isFramebufferTexture&&D.minFilter!==1003&&D.minFilter!==1006?Math.log2(Math.max(E.width,E.height))+1:D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?E.mipmaps.length:1}function C(D){const E=new WeakRef(D);n.get(D).__ref=E,p.add(E),S.register(D,E,E)}function _(D){const E=n.get(D).__ref;E!==void 0&&(p.delete(E),S.unregister(E))}function R(D){P(D.target)}function L(D){N(D.target)}function P(D){D.removeEventListener("dispose",R),_(D),B(D),D.isVideoTexture&&h.delete(D),D.isHTMLTexture&&u.delete(D)}function N(D){D.removeEventListener("dispose",L),_(D),H(D)}function I(){for(const D of p){const E=D.deref();E!==void 0&&(E.isRenderTarget===!0?N(E):P(E))}p.clear(),u.clear()}function B(D){const E=n.get(D);if(E.__webglInit===void 0)return;const W=D.source,et=f.get(W);if(et){const j=et[E.__cacheKey];j.usedTimes--,j.usedTimes===0&&U(D),Object.keys(et).length===0&&f.delete(W)}n.remove(D)}function U(D){const E=n.get(D);s.deleteTexture(E.__webglTexture);const W=D.source,et=f.get(W);delete et[E.__cacheKey],a.memory.textures--}function H(D){const E=n.get(D);E.__depthDisposeCallback&&E.__depthDisposeCallback();const W=D.depthTexture;if(W&&W.renderTarget===D&&P(W),D.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(E.__webglFramebuffer[j]))for(let ut=0;ut<E.__webglFramebuffer[j].length;ut++)s.deleteFramebuffer(E.__webglFramebuffer[j][ut]);else s.deleteFramebuffer(E.__webglFramebuffer[j]);E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer[j])}else{if(Array.isArray(E.__webglFramebuffer))for(let j=0;j<E.__webglFramebuffer.length;j++)s.deleteFramebuffer(E.__webglFramebuffer[j]);else s.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&s.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let j=0;j<E.__webglColorRenderbuffer.length;j++)E.__webglColorRenderbuffer[j]&&s.deleteRenderbuffer(E.__webglColorRenderbuffer[j]);E.__webglDepthRenderbuffer&&s.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const et=D.textures;for(let j=0,ut=et.length;j<ut;j++){const pt=n.get(et[j]);pt.__webglTexture&&(s.deleteTexture(pt.__webglTexture),a.memory.textures--),n.remove(et[j])}n.remove(D)}let G=0;function V(){G=0}function Z(){return G}function at(D){G=D}function Et(){const D=G;return D>=i.maxTextures&&Xt("WebGLTextures: Trying to use "+(D+1)+" texture units while this GPU supports only "+i.maxTextures),G+=1,D}function Y(D){const E=[];return E.push(D.wrapS),E.push(D.wrapT),E.push(D.wrapR||0),E.push(D.magFilter),E.push(D.minFilter),E.push(D.anisotropy),E.push(D.internalFormat),E.push(D.format),E.push(D.type),E.push(D.generateMipmaps),E.push(D.mipmapsAutoUpdate),E.push(D.premultiplyAlpha),E.push(D.flipY),E.push(D.unpackAlignment),E.push(D.colorSpace),E.join()}function rt(D,E){const W=n.get(D);if(D.isVideoTexture&&Re(D),D.isRenderTargetTexture===!1&&D.isExternalTexture!==!0&&D.version>0&&W.__version!==D.version){const et=D.image;if(et===null)Xt("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)Xt("WebGLRenderer: Texture marked for update but image is incomplete");else{ct(W,D,E);return}}else D.isExternalTexture&&(W.__webglTexture=D.sourceTexture?D.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,W.__webglTexture,s.TEXTURE0+E)}function xt(D,E){const W=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&W.__version!==D.version){ct(W,D,E);return}else D.isExternalTexture&&(W.__webglTexture=D.sourceTexture?D.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,W.__webglTexture,s.TEXTURE0+E)}function Ct(D,E){const W=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&W.__version!==D.version){ct(W,D,E);return}e.bindTexture(s.TEXTURE_3D,W.__webglTexture,s.TEXTURE0+E)}function ot(D,E){const W=n.get(D);if(D.version>0&&W.__version!==D.version){Rt(W,D,E);return}e.bindTexture(s.TEXTURE_CUBE_MAP,W.__webglTexture,s.TEXTURE0+E)}const At={1e3:s.REPEAT,1001:s.CLAMP_TO_EDGE,1002:s.MIRRORED_REPEAT},Qt={1003:s.NEAREST,1004:s.NEAREST_MIPMAP_NEAREST,1005:s.NEAREST_MIPMAP_LINEAR,1006:s.LINEAR,1007:s.LINEAR_MIPMAP_NEAREST,1008:s.LINEAR_MIPMAP_LINEAR},Nt={512:s.NEVER,519:s.ALWAYS,513:s.LESS,515:s.LEQUAL,514:s.EQUAL,518:s.GEQUAL,516:s.GREATER,517:s.NOTEQUAL};function Kt(D,E){let W=E.magFilter,et=E.minFilter;if(E.type===1015&&E.format!==1026&&E.format!==1027&&t.has("OES_texture_float_linear")===!1&&((W!==1003||et!==1003&&et!==1004)&&Un("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),W=1003,et=et!==1003&&et!==1006&&E.mipmaps.length>0?1004:1003),s.texParameteri(D,s.TEXTURE_WRAP_S,At[E.wrapS]),s.texParameteri(D,s.TEXTURE_WRAP_T,At[E.wrapT]),(D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY)&&s.texParameteri(D,s.TEXTURE_WRAP_R,At[E.wrapR]),s.texParameteri(D,s.TEXTURE_MAG_FILTER,Qt[W]),s.texParameteri(D,s.TEXTURE_MIN_FILTER,Qt[et]),E.compareFunction&&(s.texParameteri(D,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(D,s.TEXTURE_COMPARE_FUNC,Nt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===1003||E.minFilter!==1005&&E.minFilter!==1008||E.type===1015&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){const j=t.get("EXT_texture_filter_anisotropic");s.texParameterf(D,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function ee(D,E){let W=!1;D.__webglInit===void 0&&(D.__webglInit=!0,E.addEventListener("dispose",R),C(E));const et=E.source;let j=f.get(et);j===void 0&&(j={},f.set(et,j));const ut=Y(E);if(ut!==D.__cacheKey){j[ut]===void 0&&(j[ut]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,W=!0),j[ut].usedTimes++;const pt=j[D.__cacheKey];pt!==void 0&&(j[D.__cacheKey].usedTimes--,pt.usedTimes===0&&U(E)),D.__cacheKey=ut,D.__webglTexture=j[ut].texture}return W}function tt(D,E,W){return Math.floor(Math.floor(D/W)/E)}function dt(D,E,W,et){const ut=D.updateRanges;if(ut.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,E.width,E.height,W,et,E.data);else{ut.sort((Pt,F)=>Pt.start-F.start);let pt=0;for(let Pt=1;Pt<ut.length;Pt++){const F=ut[pt],J=ut[Pt],nt=F.start+F.count,lt=tt(J.start,E.width,4),_t=tt(F.start,E.width,4);J.start<=nt+1&&lt===_t&&tt(J.start+J.count-1,E.width,4)===lt?F.count=Math.max(F.count,J.start+J.count-F.start):(++pt,ut[pt]=J)}ut.length=pt+1;const $=e.getParameter(s.UNPACK_ROW_LENGTH),Q=e.getParameter(s.UNPACK_SKIP_PIXELS),ft=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,E.width);for(let Pt=0,F=ut.length;Pt<F;Pt++){const J=ut[Pt],nt=Math.floor(J.start/4),lt=Math.ceil(J.count/4),_t=nt%E.width,Mt=Math.floor(nt/E.width),Vt=lt,it=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,_t),e.pixelStorei(s.UNPACK_SKIP_ROWS,Mt),e.texSubImage2D(s.TEXTURE_2D,0,_t,Mt,Vt,it,W,et,E.data)}D.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,$),e.pixelStorei(s.UNPACK_SKIP_PIXELS,Q),e.pixelStorei(s.UNPACK_SKIP_ROWS,ft)}}function ct(D,E,W){let et=s.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(et=s.TEXTURE_2D_ARRAY),E.isData3DTexture&&(et=s.TEXTURE_3D);const j=ee(D,E),ut=E.source;e.bindTexture(et,D.__webglTexture,s.TEXTURE0+W);const pt=n.get(ut);if(ut.version!==pt.__version||j===!0){if(e.activeTexture(s.TEXTURE0+W),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){const it=ce.getPrimaries(ce.workingColorSpace),$t=E.colorSpace===""?null:ce.getPrimaries(E.colorSpace),Ot=E.colorSpace===""||it===$t?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ot)}e.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment);let Q=M(E.image,!1,i.maxTextureSize);Q=Gt(E,Q);const ft=r.convert(E.format,E.colorSpace),Pt=r.convert(E.type);let F=y(E.internalFormat,ft,Pt,E.normalized,E.colorSpace,E.isVideoTexture);Kt(et,E);let J;const nt=E.mipmaps,lt=E.isVideoTexture!==!0,_t=pt.__version===void 0||j===!0,Mt=ut.dataReady,Vt=w(E,Q);if(E.isDepthTexture)F=g(E.format===1027,E.type),_t&&(lt?e.texStorage2D(s.TEXTURE_2D,1,F,Q.width,Q.height):e.texImage2D(s.TEXTURE_2D,0,F,Q.width,Q.height,0,ft,Pt,null));else if(E.isDataTexture)if(nt.length>0){lt&&_t&&e.texStorage2D(s.TEXTURE_2D,Vt,F,nt[0].width,nt[0].height);for(let it=0,$t=nt.length;it<$t;it++)J=nt[it],lt?Mt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,J.width,J.height,ft,Pt,J.data):e.texImage2D(s.TEXTURE_2D,it,F,J.width,J.height,0,ft,Pt,J.data);E.generateMipmaps=!1}else lt?(_t&&e.texStorage2D(s.TEXTURE_2D,Vt,F,Q.width,Q.height),Mt&&dt(E,Q,ft,Pt)):e.texImage2D(s.TEXTURE_2D,0,F,Q.width,Q.height,0,ft,Pt,Q.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){lt&&_t&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Vt,F,nt[0].width,nt[0].height,Q.depth);for(let it=0,$t=nt.length;it<$t;it++)if(J=nt[it],E.format!==1023)if(ft!==null)if(lt){if(Mt)if(E.layerUpdates.size>0){const Ot=Go(J.width,J.height,E.format,E.type);for(const yt of E.layerUpdates){const jt=J.data.subarray(yt*Ot/J.data.BYTES_PER_ELEMENT,(yt+1)*Ot/J.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,yt,J.width,J.height,1,ft,jt)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,0,J.width,J.height,Q.depth,ft,J.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,it,F,J.width,J.height,Q.depth,0,J.data,0,0);else Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else lt?Mt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,0,J.width,J.height,Q.depth,ft,Pt,J.data):e.texImage3D(s.TEXTURE_2D_ARRAY,it,F,J.width,J.height,Q.depth,0,ft,Pt,J.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{lt&&_t&&e.texStorage2D(s.TEXTURE_2D,Vt,F,nt[0].width,nt[0].height);for(let it=0,$t=nt.length;it<$t;it++)J=nt[it],E.format!==1023?ft!==null?lt?Mt&&e.compressedTexSubImage2D(s.TEXTURE_2D,it,0,0,J.width,J.height,ft,J.data):e.compressedTexImage2D(s.TEXTURE_2D,it,F,J.width,J.height,0,J.data):Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):lt?Mt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,J.width,J.height,ft,Pt,J.data):e.texImage2D(s.TEXTURE_2D,it,F,J.width,J.height,0,ft,Pt,J.data)}else if(E.isDataArrayTexture)if(lt){if(_t&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Vt,F,Q.width,Q.height,Q.depth),Mt)if(E.layerUpdates.size>0){const it=Go(Q.width,Q.height,E.format,E.type);for(const $t of E.layerUpdates){const Ot=Q.data.subarray($t*it/Q.data.BYTES_PER_ELEMENT,($t+1)*it/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,$t,Q.width,Q.height,1,ft,Pt,Ot)}E.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,ft,Pt,Q.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,F,Q.width,Q.height,Q.depth,0,ft,Pt,Q.data);else if(E.isData3DTexture)lt?(_t&&e.texStorage3D(s.TEXTURE_3D,Vt,F,Q.width,Q.height,Q.depth),Mt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,ft,Pt,Q.data)):e.texImage3D(s.TEXTURE_3D,0,F,Q.width,Q.height,Q.depth,0,ft,Pt,Q.data);else if(E.isFramebufferTexture){if(_t)if(lt)e.texStorage2D(s.TEXTURE_2D,Vt,F,Q.width,Q.height);else{let it=Q.width,$t=Q.height;for(let Ot=0;Ot<Vt;Ot++)e.texImage2D(s.TEXTURE_2D,Ot,F,it,$t,0,ft,Pt,null),it>>=1,$t>>=1}}else if(E.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){const it=s.canvas;if(it.getAttribute("content")!=="drawable"&&it.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==it){it.appendChild(Q),u.add(E),it.onpaint=jt=>{const Ie=jt.changedElements;for(const un of u)Ie.includes(un.image)&&(un.needsUpdate=!0)},it.requestPaint();return}let $t;try{$t=it.getElementImageDefaultSize(Q)}catch(jt){if(jt.name!=="InvalidStateError")throw jt;it.requestPaint();return}const Ot=Math.ceil($t.width),yt=Math.ceil($t.height);if(Ot===0||yt===0)return;(_t||D.__width!==Ot||D.__height!==yt)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,Ot,yt,0,s.RGBA,s.UNSIGNED_BYTE,null),D.__width=Ot,D.__height=yt),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,Q,{width:Ot,height:yt}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(nt.length>0){if(lt&&_t){const it=qt(nt[0]);e.texStorage2D(s.TEXTURE_2D,Vt,F,it.width,it.height)}for(let it=0,$t=nt.length;it<$t;it++)J=nt[it],lt?Mt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,ft,Pt,J):e.texImage2D(s.TEXTURE_2D,it,F,ft,Pt,J);E.generateMipmaps=!1}else if(lt){if(_t){const it=qt(Q);e.texStorage2D(s.TEXTURE_2D,Vt,F,it.width,it.height)}Mt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ft,Pt,Q)}else e.texImage2D(s.TEXTURE_2D,0,F,ft,Pt,Q);b(E)&&E.mipmapsAutoUpdate===!0&&x(et),pt.__version=ut.version,E.onUpdate&&E.onUpdate(E)}D.__version=E.version}function Rt(D,E,W){if(E.image.length!==6)return;const et=ee(D,E),j=E.source;e.bindTexture(s.TEXTURE_CUBE_MAP,D.__webglTexture,s.TEXTURE0+W);const ut=n.get(j);if(j.version!==ut.__version||et===!0){e.activeTexture(s.TEXTURE0+W);const pt=ce.getPrimaries(ce.workingColorSpace),$=E.colorSpace===""?null:ce.getPrimaries(E.colorSpace),Q=E.colorSpace===""||pt===$?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);const ft=E.isCompressedTexture||E.image[0].isCompressedTexture,Pt=E.image[0]&&E.image[0].isDataTexture,F=[];for(let yt=0;yt<6;yt++)!ft&&!Pt?F[yt]=M(E.image[yt],!0,i.maxCubemapSize):F[yt]=Pt?E.image[yt].image:E.image[yt],F[yt]=Gt(E,F[yt]);const J=F[0],nt=r.convert(E.format,E.colorSpace),lt=r.convert(E.type);let _t=y(E.internalFormat,nt,lt,E.normalized,E.colorSpace);const Mt=E.isVideoTexture!==!0,Vt=ut.__version===void 0||et===!0,it=j.dataReady;let $t=w(E,J);Kt(s.TEXTURE_CUBE_MAP,E);let Ot;if(E.isDepthTexture){if(_t=g(E.format===1027,E.type),Vt)if(Mt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,_t,J.width,J.height);else for(let yt=0;yt<6;yt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,_t,J.width,J.height,0,nt,lt,null)}else if(ft){Mt&&Vt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,$t,_t,J.width,J.height);for(let yt=0;yt<6;yt++){Ot=F[yt].mipmaps;for(let jt=0;jt<Ot.length;jt++){const Ie=Ot[jt];E.format!==1023?nt!==null?Mt?it&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt,0,0,Ie.width,Ie.height,nt,Ie.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt,_t,Ie.width,Ie.height,0,Ie.data):Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Mt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt,0,0,Ie.width,Ie.height,nt,lt,Ie.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt,_t,Ie.width,Ie.height,0,nt,lt,Ie.data)}}}else{if(Ot=E.mipmaps,Mt&&Vt){Ot.length>0&&$t++;const yt=qt(F[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,$t,_t,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(Pt){Mt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,F[yt].width,F[yt].height,nt,lt,F[yt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,_t,F[yt].width,F[yt].height,0,nt,lt,F[yt].data);for(let jt=0;jt<Ot.length;jt++){const un=Ot[jt].image[yt].image;Mt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt+1,0,0,un.width,un.height,nt,lt,un.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt+1,_t,un.width,un.height,0,nt,lt,un.data)}}else{Mt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,nt,lt,F[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,_t,nt,lt,F[yt]);for(let jt=0;jt<Ot.length;jt++){const Ie=Ot[jt];Mt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt+1,0,0,nt,lt,Ie.image[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,jt+1,_t,nt,lt,Ie.image[yt])}}}b(E)&&E.mipmapsAutoUpdate===!0&&x(s.TEXTURE_CUBE_MAP),ut.__version=j.version,E.onUpdate&&E.onUpdate(E)}D.__version=E.version}function vt(D,E,W,et,j,ut){const pt=r.convert(W.format,W.colorSpace),$=r.convert(W.type),Q=y(W.internalFormat,pt,$,W.normalized,W.colorSpace),ft=n.get(E),Pt=n.get(W);if(Pt.__renderTarget=E,!ft.__hasExternalTextures){const F=Math.max(1,E.width>>ut),J=Math.max(1,E.height>>ut);j===s.TEXTURE_3D||j===s.TEXTURE_2D_ARRAY?e.texImage3D(j,ut,Q,F,J,E.depth,0,pt,$,null):e.texImage2D(j,ut,Q,F,J,0,pt,$,null)}e.bindFramebuffer(s.FRAMEBUFFER,D),ht(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,et,j,Pt.__webglTexture,0,Me(E)):(j===s.TEXTURE_2D||j>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,et,j,Pt.__webglTexture,ut),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Zt(D,E,W){if(s.bindRenderbuffer(s.RENDERBUFFER,D),E.depthBuffer){const et=E.depthTexture,j=et&&et.isDepthTexture?et.type:null,ut=g(E.stencilBuffer,j),pt=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ht(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Me(E),ut,E.width,E.height):W?s.renderbufferStorageMultisample(s.RENDERBUFFER,Me(E),ut,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,ut,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,pt,s.RENDERBUFFER,D)}else{const et=E.textures;for(let j=0;j<et.length;j++){const ut=et[j],pt=r.convert(ut.format,ut.colorSpace),$=r.convert(ut.type),Q=y(ut.internalFormat,pt,$,ut.normalized,ut.colorSpace);ht(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Me(E),Q,E.width,E.height):W?s.renderbufferStorageMultisample(s.RENDERBUFFER,Me(E),Q,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,Q,E.width,E.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Bt(D,E,W){const et=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,D),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const j=n.get(E.depthTexture);j.__renderTarget=E;const ut=et?E.depthTexture.image[0]:E.depthTexture.image;(!j.__webglTexture||ut.width!==E.width||ut.height!==E.height)&&(ut.width=E.width,ut.height=E.height,E.depthTexture.needsUpdate=!0),et?ot(E.depthTexture,0):rt(E.depthTexture,0);const pt=j.__webglTexture,$=Me(E),Q=et?s.TEXTURE_CUBE_MAP_POSITIVE_X+W:s.TEXTURE_2D,ft=E.depthTexture.format===1027?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(E.depthTexture.format===1026)ht(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,Q,pt,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,ft,Q,pt,0);else if(E.depthTexture.format===1027)ht(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,Q,pt,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,ft,Q,pt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ne(D){const E=n.get(D),W=D.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==D.depthTexture){const et=D.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),et){const j=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,et.removeEventListener("dispose",j)};et.addEventListener("dispose",j),E.__depthDisposeCallback=j}E.__boundDepthTexture=et}if(D.depthTexture&&!E.__autoAllocateDepthBuffer)if(W)for(let et=0;et<6;et++)Bt(E.__webglFramebuffer[et],D,et);else D.texture.mipmaps.length>0?Bt(E.__webglFramebuffer[0],D,0):Bt(E.__webglFramebuffer,D,0);else if(W){E.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[et]),E.__webglDepthbuffer[et]===void 0)E.__webglDepthbuffer[et]=s.createRenderbuffer(),Zt(E.__webglDepthbuffer[et],D,!1);else{const j=D.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=E.__webglDepthbuffer[et];s.bindRenderbuffer(s.RENDERBUFFER,ut),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,ut)}}else if(D.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=s.createRenderbuffer(),Zt(E.__webglDepthbuffer,D,!1);else{const j=D.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=E.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,ut),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,ut)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function oe(D,E,W){const et=n.get(D);E!==void 0&&vt(et.__webglFramebuffer,D,D.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),W!==void 0&&ne(D)}function pe(D){const E=D.texture,W=n.get(D),et=n.get(E);D.addEventListener("dispose",L),C(D);const j=D.textures,ut=D.isWebGLCubeRenderTarget===!0,pt=j.length>1;if(pt||(et.__webglTexture===void 0&&(et.__webglTexture=s.createTexture()),et.__version=E.version,a.memory.textures++),ut){W.__webglFramebuffer=[];for(let $=0;$<6;$++)if(E.mipmaps.length>0){W.__webglFramebuffer[$]=[];for(let Q=0;Q<E.mipmaps.length;Q++)W.__webglFramebuffer[$][Q]=s.createFramebuffer()}else W.__webglFramebuffer[$]=s.createFramebuffer()}else{if(E.mipmaps.length>0){W.__webglFramebuffer=[];for(let $=0;$<E.mipmaps.length;$++)W.__webglFramebuffer[$]=s.createFramebuffer()}else W.__webglFramebuffer=s.createFramebuffer();if(pt)for(let $=0,Q=j.length;$<Q;$++){const ft=n.get(j[$]);ft.__webglTexture===void 0&&(ft.__webglTexture=s.createTexture(),a.memory.textures++)}if(D.samples>0&&ht(D)===!1){W.__webglMultisampledFramebuffer=s.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let $=0;$<j.length;$++){const Q=j[$];W.__webglColorRenderbuffer[$]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,W.__webglColorRenderbuffer[$]);const ft=r.convert(Q.format,Q.colorSpace),Pt=r.convert(Q.type),F=y(Q.internalFormat,ft,Pt,Q.normalized,Q.colorSpace,D.isXRRenderTarget===!0),J=Me(D);s.renderbufferStorageMultisample(s.RENDERBUFFER,J,F,D.width,D.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+$,s.RENDERBUFFER,W.__webglColorRenderbuffer[$])}s.bindRenderbuffer(s.RENDERBUFFER,null),D.depthBuffer&&(W.__webglDepthRenderbuffer=s.createRenderbuffer(),Zt(W.__webglDepthRenderbuffer,D,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(ut){e.bindTexture(s.TEXTURE_CUBE_MAP,et.__webglTexture),Kt(s.TEXTURE_CUBE_MAP,E);for(let $=0;$<6;$++)if(E.mipmaps.length>0)for(let Q=0;Q<E.mipmaps.length;Q++)vt(W.__webglFramebuffer[$][Q],D,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+$,Q);else vt(W.__webglFramebuffer[$],D,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);b(E)?x(s.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(pt){for(let $=0,Q=j.length;$<Q;$++){const ft=j[$],Pt=n.get(ft);let F=s.TEXTURE_2D;(D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(F=D.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(F,Pt.__webglTexture),Kt(F,ft),vt(W.__webglFramebuffer,D,ft,s.COLOR_ATTACHMENT0+$,F,0),b(ft)&&x(F)}e.unbindTexture()}else{let $=s.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&($=D.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture($,et.__webglTexture),Kt($,E),E.mipmaps.length>0)for(let Q=0;Q<E.mipmaps.length;Q++)vt(W.__webglFramebuffer[Q],D,E,s.COLOR_ATTACHMENT0,$,Q);else vt(W.__webglFramebuffer,D,E,s.COLOR_ATTACHMENT0,$,0);b(E)?x($):E.mipmaps.length>0&&s.texParameteri($,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}D.depthBuffer&&ne(D)}function k(D){const E=D.textures;for(let W=0,et=E.length;W<et;W++){const j=E[W];if(b(j)&&j.mipmapsAutoUpdate===!0){const ut=A(D),pt=n.get(j).__webglTexture;e.bindTexture(ut,pt),x(ut),e.unbindTexture()}}}const Ne=[];function ie(D){if(D.samples>0){if(ht(D)===!1){const E=D.textures,W=D.width,et=D.height;let j=s.COLOR_BUFFER_BIT;const ut=D.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,pt=n.get(D),$=E.length>1;if($)for(let ft=0;ft<E.length;ft++)e.bindFramebuffer(s.FRAMEBUFFER,pt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,pt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,pt.__webglMultisampledFramebuffer),D.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,pt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,pt.__webglFramebuffer);for(let ft=0;ft<E.length;ft++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(j|=s.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(j|=s.STENCIL_BUFFER_BIT)),$){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,pt.__webglColorRenderbuffer[ft]);const Pt=n.get(E[ft]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Pt,0)}s.blitFramebuffer(0,0,W,et,0,0,W,et,j,s.NEAREST),l===!0&&(Ne.length=0,Ne.push(s.COLOR_ATTACHMENT0+ft),D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&Ne.push(ut),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ne))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),$)for(let ft=0;ft<E.length;ft++){e.bindFramebuffer(s.FRAMEBUFFER,pt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,pt.__webglColorRenderbuffer[ft]);const Pt=n.get(E[ft]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,pt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,Pt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,pt.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&l){const E=D.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[E])}}}function Me(D){return Math.min(i.maxSamples,D.samples)}function ht(D){const E=n.get(D);return D.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Re(D){const E=a.render.frame;h.get(D)!==E&&(h.set(D,E),D.update())}function Gt(D,E){const W=D.colorSpace,et=D.format,j=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||W!==cr&&W!==""&&(ce.getTransfer(W)===ve?(et!==1023||j!==1009)&&Xt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):de("WebGLTextures: Unsupported texture color space:",W)),E}function qt(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(c.width=D.naturalWidth||D.width,c.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(c.width=D.displayWidth,c.height=D.displayHeight):(c.width=D.width,c.height=D.height),c}this.allocateTextureUnit=Et,this.resetTextureUnits=V,this.getTextureUnits=Z,this.setTextureUnits=at,this.setTexture2D=rt,this.setTexture2DArray=xt,this.setTexture3D=Ct,this.setTextureCube=ot,this.rebindTextures=oe,this.setupRenderTarget=pe,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=ie,this.setupDepthRenderbuffer=ne,this.setupFrameBufferTexture=vt,this.useMultisampledRTT=ht,this.dispose=I}function Bm(s,t){function e(n,i=""){let r;const a=ce.getTransfer(i);if(n===1009)return s.UNSIGNED_BYTE;if(n===1017)return s.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return s.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return s.BYTE;if(n===1011)return s.SHORT;if(n===1012)return s.UNSIGNED_SHORT;if(n===1013)return s.INT;if(n===1014)return s.UNSIGNED_INT;if(n===1015)return s.FLOAT;if(n===1016)return s.HALF_FLOAT;if(n===1021)return s.ALPHA;if(n===1022)return s.RGB;if(n===1023)return s.RGBA;if(n===1026)return s.DEPTH_COMPONENT;if(n===1027)return s.DEPTH_STENCIL;if(n===1028)return s.RED;if(n===1029)return s.RED_INTEGER;if(n===1030)return s.RG;if(n===1031)return s.RG_INTEGER;if(n===1033)return s.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(a===ve)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===33776)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===33776)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===35840)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===36196||n===37492)return a===ve?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===37496)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return r.COMPRESSED_R11_EAC;if(n===37489)return r.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return r.COMPRESSED_RG11_EAC;if(n===37491)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===37808)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===36492)return a===ve?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===36283)return r.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const zm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,km=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Gm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new Ol(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Ve({vertexShader:zm,fragmentShader:km,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ut(new En(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Hm extends li{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null;const S=typeof XRWebGLBinding<"u",v=new Gm,m={},M=e.getContextAttributes();let b=null,x=null;const A=[],y=[],g=new st;let w=null,C=null;const _=new _n;_.viewport=new xe;const R=new _n;R.viewport=new xe;const L=[_,R],P=new Zh;let N=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let rt=A[Y];return rt===void 0&&(rt=new zr,A[Y]=rt),rt.getTargetRaySpace()},this.getControllerGrip=function(Y){let rt=A[Y];return rt===void 0&&(rt=new zr,A[Y]=rt),rt.getGripSpace()},this.getHand=function(Y){let rt=A[Y];return rt===void 0&&(rt=new zr,A[Y]=rt),rt.getHandSpace()};function B(Y){const rt=y.indexOf(Y.inputSource);if(rt===-1)return;const xt=A[rt];xt!==void 0&&(xt.update(Y.inputSource,Y.frame,c||a),xt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function U(){i.removeEventListener("select",B),i.removeEventListener("selectstart",B),i.removeEventListener("selectend",B),i.removeEventListener("squeeze",B),i.removeEventListener("squeezestart",B),i.removeEventListener("squeezeend",B),i.removeEventListener("end",U),i.removeEventListener("inputsourceschange",H);for(let Y=0;Y<A.length;Y++){const rt=y[Y];rt!==null&&(y[Y]=null,A[Y].disconnect(rt))}N=null,I=null,v.reset();for(const Y in m)delete m[Y];if(t.setRenderTarget(b),f=null,d=null,u=null,i=null,x=null,Et.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(g.width,g.height,!1),C!==null){const Y=C.camera;Y.fov=C.fov,Y.zoom=C.zoom,Y.updateProjectionMatrix(),C=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&Xt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&Xt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&S&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(b=t.getRenderTarget(),i.addEventListener("select",B),i.addEventListener("selectstart",B),i.addEventListener("selectend",B),i.addEventListener("squeeze",B),i.addEventListener("squeezestart",B),i.addEventListener("squeezeend",B),i.addEventListener("end",U),i.addEventListener("inputsourceschange",H),M.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(g),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let xt=null,Ct=null,ot=null;M.depth&&(ot=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,xt=M.stencil?1027:1026,Ct=M.stencil?1020:1014);const At={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(At),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),x=new wn(d.textureWidth,d.textureHeight,{format:1023,type:1009,depthTexture:new Fi(d.textureWidth,d.textureHeight,Ct,void 0,void 0,void 0,void 0,void 0,void 0,xt),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const xt={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,xt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new wn(f.framebufferWidth,f.framebufferHeight,{format:1023,type:1009,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Et.setContext(i),Et.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function H(Y){for(let rt=0;rt<Y.removed.length;rt++){const xt=Y.removed[rt],Ct=y.indexOf(xt);Ct>=0&&(y[Ct]=null,A[Ct].disconnect(xt))}for(let rt=0;rt<Y.added.length;rt++){const xt=Y.added[rt];let Ct=y.indexOf(xt);if(Ct===-1){for(let At=0;At<A.length;At++)if(At>=y.length){y.push(xt),Ct=At;break}else if(y[At]===null){y[At]=xt,Ct=At;break}if(Ct===-1)break}const ot=A[Ct];ot&&ot.connect(xt)}}function G(Y,rt){rt===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(rt.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;let rt=Y.near,xt=Y.far;v.texture!==null&&(v.depthNear>0&&(rt=v.depthNear),v.depthFar>0&&(xt=v.depthFar)),P.near=R.near=_.near=rt,P.far=R.far=_.far=xt,(N!==P.near||I!==P.far)&&(i.updateRenderState({depthNear:P.near,depthFar:P.far}),N=P.near,I=P.far),P.layers.mask=Y.layers.mask|6,_.layers.mask=P.layers.mask&-5,R.layers.mask=P.layers.mask&-3;const Ct=Y.parent,ot=P.cameras;G(P,Ct);for(let At=0;At<ot.length;At++)G(ot[At],Ct);P.projectionMatrix.copy(_.projectionMatrix),P.projectionMatrixInverse.copy(_.projectionMatrixInverse),C===null&&Y.isPerspectiveCamera&&(C={camera:Y,fov:Y.fov,zoom:Y.zoom}),V(Y,P,Ct)};function V(Y,rt,xt){xt===null?Y.matrix.copy(rt.matrixWorld):(Y.matrix.copy(xt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(rt.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(rt.projectionMatrix),Y.projectionMatrixInverse.copy(rt.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=fa*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(P)},this.getCameraTexture=function(Y){return m[Y]};let Z=null;function at(Y,rt){if(h=rt.getViewerPose(c||a),p=rt,h!==null){const xt=h.views;f!==null&&(t.setRenderTargetFramebuffer(x,f.framebuffer),t.setRenderTarget(x));let Ct=!1;xt.length!==P.cameras.length&&(P.cameras.length=0,Ct=!0);for(let Nt=0;Nt<xt.length;Nt++){const Kt=xt[Nt];let ee=null;if(f!==null)ee=f.getViewport(Kt);else{const dt=u.getViewSubImage(d,Kt);ee=dt.viewport,Nt===0&&(t.setRenderTargetTextures(x,dt.colorTexture,dt.depthStencilTexture),t.setRenderTarget(x))}let tt=L[Nt];tt===void 0&&(tt=new _n,tt.layers.enable(Nt),tt.viewport=new xe,L[Nt]=tt),tt.matrix.fromArray(Kt.transform.matrix),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.projectionMatrix.fromArray(Kt.projectionMatrix),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert(),tt.viewport.set(ee.x,ee.y,ee.width,ee.height),Nt===0&&(P.matrix.copy(tt.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Ct===!0&&P.cameras.push(tt)}const ot=i.enabledFeatures;if(ot&&ot.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&S){u=n.getBinding();const Nt=u.getDepthInformation(xt[0]);Nt&&Nt.isValid&&Nt.texture&&v.init(Nt,i.renderState)}if(ot&&ot.includes("camera-access")&&S){t.state.unbindTexture(),u=n.getBinding();for(let Nt=0;Nt<xt.length;Nt++){const Kt=xt[Nt].camera;if(Kt){let ee=m[Kt];ee||(ee=new Ol,m[Kt]=ee);const tt=u.getCameraImage(Kt);ee.sourceTexture=tt}}}}for(let xt=0;xt<A.length;xt++){const Ct=y[xt],ot=A[xt];Ct!==null&&ot!==void 0&&ot.update(Ct,rt,c||a)}Z&&Z(Y,rt),rt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:rt}),p=null}const Et=new $l;Et.setAnimationLoop(at),this.setAnimationLoop=function(Y){Z=Y},this.dispose=function(){}}}const Vm=new ge,lc=new Yt;lc.set(-1,0,0,0,1,0,0,0,1);function Wm(s,t){function e(v,m){v.matrixAutoUpdate===!0&&v.updateMatrix(),m.value.copy(v.matrix)}function n(v,m){m.color.getRGB(v.fogColor.value,ql(s)),m.isFog?(v.fogNear.value=m.near,v.fogFar.value=m.far):m.isFogExp2&&(v.fogDensity.value=m.density)}function i(v,m,M,b,x){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(v,m):m.isMeshLambertMaterial?(r(v,m),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(v,m),u(v,m)):m.isMeshPhongMaterial?(r(v,m),h(v,m),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(v,m),d(v,m),m.isMeshPhysicalMaterial&&f(v,m,x)):m.isMeshMatcapMaterial?(r(v,m),p(v,m)):m.isMeshDepthMaterial?r(v,m):m.isMeshDistanceMaterial?(r(v,m),S(v,m)):m.isMeshNormalMaterial?r(v,m):m.isLineBasicMaterial?(a(v,m),m.isLineDashedMaterial&&o(v,m)):m.isPointsMaterial?l(v,m,M,b):m.isSpriteMaterial?c(v,m):m.isShadowMaterial?(v.color.value.copy(m.color),v.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(v,m){v.opacity.value=m.opacity,m.color&&v.diffuse.value.copy(m.color),m.emissive&&v.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(v.map.value=m.map,e(m.map,v.mapTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,e(m.alphaMap,v.alphaMapTransform)),m.bumpMap&&(v.bumpMap.value=m.bumpMap,e(m.bumpMap,v.bumpMapTransform),v.bumpScale.value=m.bumpScale,m.side===1&&(v.bumpScale.value*=-1)),m.normalMap&&(v.normalMap.value=m.normalMap,e(m.normalMap,v.normalMapTransform),v.normalScale.value.copy(m.normalScale),m.side===1&&v.normalScale.value.negate()),m.displacementMap&&(v.displacementMap.value=m.displacementMap,e(m.displacementMap,v.displacementMapTransform),v.displacementScale.value=m.displacementScale,v.displacementBias.value=m.displacementBias),m.emissiveMap&&(v.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,v.emissiveMapTransform)),m.specularMap&&(v.specularMap.value=m.specularMap,e(m.specularMap,v.specularMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest);const M=t.get(m),b=M.envMap,x=M.envMapRotation;b&&(v.envMap.value=b,v.envMapRotation.value.setFromMatrix4(Vm.makeRotationFromEuler(x)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&v.envMapRotation.value.premultiply(lc),v.reflectivity.value=m.reflectivity,v.ior.value=m.ior,v.refractionRatio.value=m.refractionRatio),m.lightMap&&(v.lightMap.value=m.lightMap,v.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,v.lightMapTransform)),m.aoMap&&(v.aoMap.value=m.aoMap,v.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,v.aoMapTransform))}function a(v,m){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,m.map&&(v.map.value=m.map,e(m.map,v.mapTransform))}function o(v,m){v.dashSize.value=m.dashSize,v.totalSize.value=m.dashSize+m.gapSize,v.scale.value=m.scale}function l(v,m,M,b){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,v.size.value=m.size*M,v.scale.value=b*.5,m.map&&(v.map.value=m.map,e(m.map,v.uvTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,e(m.alphaMap,v.alphaMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest)}function c(v,m){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,v.rotation.value=m.rotation,m.map&&(v.map.value=m.map,e(m.map,v.mapTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,e(m.alphaMap,v.alphaMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest)}function h(v,m){v.specular.value.copy(m.specular),v.shininess.value=Math.max(m.shininess,1e-4)}function u(v,m){m.gradientMap&&(v.gradientMap.value=m.gradientMap)}function d(v,m){v.metalness.value=m.metalness,m.metalnessMap&&(v.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,v.metalnessMapTransform)),v.roughness.value=m.roughness,m.roughnessMap&&(v.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,v.roughnessMapTransform)),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)}function f(v,m,M){v.ior.value=m.ior,m.diffuseRoughness>0&&(v.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(v.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,v.diffuseRoughnessMapTransform))),m.sheen>0&&(v.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),v.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(v.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,v.sheenColorMapTransform)),m.sheenRoughnessMap&&(v.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,v.sheenRoughnessMapTransform))),m.clearcoat>0&&(v.clearcoat.value=m.clearcoat,v.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(v.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,v.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(v.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,v.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(v.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,v.clearcoatNormalMapTransform),v.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===1&&v.clearcoatNormalScale.value.negate())),m.dispersion>0&&(v.dispersion.value=m.dispersion),m.retroreflectivity>0&&(v.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(v.iridescence.value=m.iridescence,v.iridescenceIOR.value=m.iridescenceIOR,v.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,v.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(v.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,v.iridescenceMapTransform)),m.iridescenceThicknessMap&&(v.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,v.iridescenceThicknessMapTransform))),m.transmission>0&&(v.transmission.value=m.transmission,v.transmissionSamplerMap.value=M.texture,v.transmissionSamplerSize.value.set(M.width,M.height),m.transmissionMap&&(v.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,v.transmissionMapTransform)),v.thickness.value=m.thickness,m.thicknessMap&&(v.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,v.thicknessMapTransform)),v.attenuationDistance.value=m.attenuationDistance,v.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(v.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(v.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,v.anisotropyMapTransform))),v.specularIntensity.value=m.specularIntensity,v.specularColor.value.copy(m.specularColor),m.specularColorMap&&(v.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,v.specularColorMapTransform)),m.specularIntensityMap&&(v.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,v.specularIntensityMapTransform))}function p(v,m){m.matcap&&(v.matcap.value=m.matcap)}function S(v,m){const M=t.get(m).light;v.referencePosition.value.setFromMatrixPosition(M.matrixWorld),v.nearDistance.value=M.shadow.camera.near,v.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Xm(s,t,e,n){let i={},r={};function a(M,b){const x=b.program;n.uniformBlockBinding(M,x,i[M.id])}function o(M,b){let x=i[M.id];x===void 0&&(p(M),x=l(M),i[M.id]=x,M.addEventListener("dispose",v));const A=b.program;n.updateUBOMapping(M,A);const y=t.render.frame;r[M.id]!==y&&(c(M),r[M.id]=y)}function l(M){const b=s.createBuffer(),x=M.__size,A=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,b),s.bufferData(s.UNIFORM_BUFFER,x,A),s.bindBuffer(s.UNIFORM_BUFFER,null),b}function c(M){const b=i[M.id],x=M.uniforms,A=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let y=0,g=x.length;y<g;y++){const w=x[y];if(Array.isArray(w))for(let C=0,_=w.length;C<_;C++)h(w[C],y,C,A);else h(w,y,0,A)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(M,b,x,A){if(d(M,b,x,A)===!0){const y=M.__offset,g=M.value;if(Array.isArray(g)){let w=0;for(let C=0;C<g.length;C++){const _=g[C],R=S(_,!0);u(_,M.__data,w),w+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else u(g,M.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,y,M.__data)}}function u(M,b,x){typeof M=="number"||typeof M=="boolean"?b[x]=M:M.isMatrix3?(b[x]=M.elements[0],b[x+1]=M.elements[1],b[x+2]=M.elements[2],b[x+3]=0,b[x+4]=M.elements[3],b[x+5]=M.elements[4],b[x+6]=M.elements[5],b[x+7]=0,b[x+8]=M.elements[6],b[x+9]=M.elements[7],b[x+10]=M.elements[8],b[x+11]=0):ArrayBuffer.isView(M)?b.set(M.subarray(0,b.length-x),x):M.toArray(b,x)}function d(M,b,x,A){const y=M.value,g=b+"_"+x;if(Array.isArray(y)){A[g]===void 0&&(A[g]=[]);const w=A[g];let C=!1;for(let _=0;_<y.length;_++)f(y[_],w,_)===!0&&(C=!0);return C}return f(y,A,g)}function f(M,b,x){if(b[x]===void 0)return typeof M=="number"||typeof M=="boolean"?b[x]=M:ArrayBuffer.isView(M)?b[x]=M.slice():b[x]=M.clone(),!0;{const A=b[x];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return b[x]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(A.equals(M)===!1)return A.copy(M),!0}}return!1}function p(M){const b=M.uniforms;let x=0;const A=16;for(let g=0,w=b.length;g<w;g++){const C=Array.isArray(b[g])?b[g]:[b[g]];for(let _=0,R=C.length;_<R;_++){const L=C[_],P=Array.isArray(L.value)?L.value:[L.value],N=Array.isArray(b[g])||Array.isArray(L.value);let I=x;for(let U=0,H=P.length;U<H;U++){const G=P[U],V=S(G,N),Z=x%A,at=Z%V.boundary,Et=Z+at;x+=at,Et!==0&&A-Et<V.storage&&(x+=A-Et),U===0&&(I=x),x+=V.storage}const B=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new B((x-I)/Float32Array.BYTES_PER_ELEMENT),L.__offset=I}}const y=x%A;return y>0&&(x+=A-y),M.__size=x,M.__cache={},this}function S(M,b){const x={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(x.boundary=4,x.storage=4):M.isVector2?(x.boundary=8,x.storage=8):M.isVector3||M.isColor?(x.boundary=16,x.storage=12):M.isVector4?(x.boundary=16,x.storage=16):M.isMatrix3?(x.boundary=16,x.storage=48):M.isMatrix4?(x.boundary=16,x.storage=64):M.isTexture?Xt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(x.boundary=16,x.storage=M.byteLength):Xt("WebGLRenderer: Unsupported uniform value type.",M),b===!0&&(x.boundary=16,x.storage=Math.ceil(x.storage/16)*16),x}function v(M){const b=M.target;b.removeEventListener("dispose",v),s.deleteBuffer(i[b.id]),delete i[b.id],delete r[b.id]}function m(){for(const M in i)s.deleteBuffer(i[M]);i={},r={}}return{bind:a,update:o,dispose:m}}const qm=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Sn=null;function Ym(){return Sn===null&&(Sn=new Bi(qm,16,16,1030,1016),Sn.name="DFG_LUT",Sn.minFilter=1006,Sn.magFilter=1006,Sn.wrapS=1001,Sn.wrapT=1001,Sn.generateMipmaps=!1,Sn.needsUpdate=!0),Sn}class Km{constructor(t={}){const{canvas:e=Tc(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=1009}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const S=f,v=new Set([1033,1031,1029]),m=new Set([1009,1014,1012,1020,1017,1018]),M=new Uint32Array(4),b=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[],intensity:[]};let A=null,y=null;const g=[],w=[];let C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const _=this;let R=!1,L=null,P=null,N=null,I=null;this._outputColorSpace=Be;let B=0,U=0,H=null,G=-1,V=null;const Z=new xe,at=new xe;let Et=null;const Y=new Ht(0);let rt=0,xt=e.width,Ct=e.height,ot=1,At=null,Qt=null;const Nt=new xe(0,0,xt,Ct),Kt=new xe(0,0,xt,Ct);let ee=!1;const tt=new us,dt=new Ta;let ct=!1,Rt=!1;const vt=new ge,Zt=new O,Bt=new xe,ne={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let oe=!1;function pe(){return H===null?ot:1}let k=n;function Ne(T,z){return e.getContext(T,z)}let ie,Me,ht,Re,Gt,qt,D,E,W,et,j,ut,pt,$,Q,ft,Pt,F,J,nt,lt,_t,Mt;try{const T={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r188"),e.addEventListener("webglcontextlost",$t,!1),e.addEventListener("webglcontextrestored",Ot,!1),e.addEventListener("webglcontextcreationerror",yt,!1),k===null){const z="webgl2";if(k=Ne(z,T),k===null)throw Ne(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Vt()}catch(T){throw e.removeEventListener("webglcontextlost",$t,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),de("WebGLRenderer: "+T.message),T}function Vt(){ie=new $f(k),ie.init(),lt=new Bm(k,ie),Me=new kf(k,ie,t,lt),ht=new Um(k,ie),Me.reversedDepthBuffer&&d&&ht.buffers.depth.setReversed(!0),P=k.createFramebuffer(),N=k.createFramebuffer(),I=k.createFramebuffer(),Re=new tp(k),Gt=new Sm,qt=new Om(k,ie,ht,Gt,Me,lt,Re),D=new Jf(_),E=new $h(k),_t=new Bf(k,E),W=new Qf(k,E,Re,_t),et=new np(k,W,E,_t,Re),F=new ep(k,Me,qt),Q=new Gf(Gt),j=new ym(_,D,ie,Me,_t,Q),ut=new Wm(_,Gt),pt=new wm,$=new Pm(ie),Pt=new Of(_,D,ht,et,p,l),ft=new Fm(_,et,Me),Mt=new Xm(k,Re,Me,ht),J=new zf(k,ie,Re),nt=new jf(k,ie,Re),Re.programs=j.programs,_.capabilities=Me,_.extensions=ie,_.properties=Gt,_.renderLists=pt,_.shadowMap=ft,_.state=ht,_.info=Re}S!==1009&&(C=new sp(S,e.width,e.height,o,i,r));const it=new Hm(_,k);this.xr=it,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){const T=ie.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=ie.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return ot},this.setPixelRatio=function(T){T===void 0||T===ot||(ot=T,this.setSize(xt,Ct,!1))},this.getSize=function(T){return T.set(xt,Ct)},this.setSize=function(T,z,K=!0){if(it.isPresenting){Xt("WebGLRenderer: Can't change size while VR device is presenting.");return}xt=T,Ct=z,e.width=Math.floor(T*ot),e.height=Math.floor(z*ot),K===!0&&(e.style.width=T+"px",e.style.height=z+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,T,z)},this.getDrawingBufferSize=function(T){return T.set(xt*ot,Ct*ot).floor()},this.setDrawingBufferSize=function(T,z,K){xt=T,Ct=z,ot=K,e.width=Math.floor(T*K),e.height=Math.floor(z*K),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,T,z)},this.setEffects=function(T){if(S===1009){de("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let z=0;z<T.length;z++)if(T[z].isOutputPass===!0){Xt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(Z)},this.getViewport=function(T){return T.copy(Nt)},this.setViewport=function(T,z,K,X){T.isVector4?Nt.set(T.x,T.y,T.z,T.w):Nt.set(T,z,K,X),ht.viewport(Z.copy(Nt).multiplyScalar(pe()).round())},this.getScissor=function(T){return T.copy(Kt)},this.setScissor=function(T,z,K,X){T.isVector4?Kt.set(T.x,T.y,T.z,T.w):Kt.set(T,z,K,X),ht.scissor(at.copy(Kt).multiplyScalar(pe()).round())},this.getScissorTest=function(){return ee},this.setScissorTest=function(T){ht.setScissorTest(ee=T)},this.setOpaqueSort=function(T){At=T},this.setTransparentSort=function(T){Qt=T},this.getClearColor=function(T){return T.copy(Pt.getClearColor())},this.setClearColor=function(){Pt.setClearColor(...arguments)},this.getClearAlpha=function(){return Pt.getClearAlpha()},this.setClearAlpha=function(){Pt.setClearAlpha(...arguments)},this.clear=function(T=!0,z=!0,K=!0){let X=0;if(T){let q=!1;if(H!==null){const mt=H.texture.format;q=v.has(mt)}if(q){const mt=H.texture.type,Lt=m.has(mt),gt=Pt.getClearColor(),bt=Pt.getClearAlpha(),zt=gt.r,Wt=gt.g,le=gt.b;Lt?(M[0]=zt,M[1]=Wt,M[2]=le,M[3]=bt,k.clearBufferuiv(k.COLOR,0,M)):(b[0]=zt,b[1]=Wt,b[2]=le,b[3]=bt,k.clearBufferiv(k.COLOR,0,b))}else X|=k.COLOR_BUFFER_BIT}z&&(X|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(X|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&k.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),L=T},this.dispose=function(){e.removeEventListener("webglcontextlost",$t,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),C!==null&&C.dispose(),Pt.dispose(),pt.dispose(),$.dispose(),qt.dispose(),Gt.dispose(),D.dispose(),et.dispose(),W.dispose(),_t.dispose(),Mt.dispose(),j.dispose(),it.dispose(),it.removeEventListener("sessionstart",ka),it.removeEventListener("sessionend",Ga),Jn.stop()};function $t(T){T.preventDefault(),dr("WebGLRenderer: Context Lost."),R=!0}function Ot(){dr("WebGLRenderer: Context Restored."),R=!1;const T=Re.autoReset,z=ft.enabled,K=ft.autoUpdate,X=ft.needsUpdate,q=ft.type;Vt(),Re.autoReset=T,ft.enabled=z,ft.autoUpdate=K,ft.needsUpdate=X,ft.type=q}function yt(T){de("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function jt(T){const z=T.target;z.removeEventListener("dispose",jt),Ie(z)}function Ie(T){un(T),Gt.remove(T)}function un(T){const z=Gt.get(T).programs;z!==void 0&&(z.forEach(function(K){j.releaseProgram(K)}),(T.isShaderMaterial||T.isNodeMaterial)&&j.releaseShaderCache(T))}this.renderBufferDirect=function(T,z,K,X,q,mt){z===null&&(z=ne);const Lt=q.isMesh&&q.matrixWorld.determinantAffine()<0,gt=Sc(T,z,K,X,q);ht.setMaterial(X,Lt);let bt=K.index,zt=1;if(X.wireframe===!0){if(bt=W.getWireframeAttribute(K),bt===void 0)return;zt=2}const Wt=K.drawRange,le=K.attributes.position;let It=Wt.start*zt,se=(Wt.start+Wt.count)*zt;mt!==null&&(It=Math.max(It,mt.start*zt),se=Math.min(se,(mt.start+mt.count)*zt)),bt!==null?(It=Math.max(It,0),se=Math.min(se,bt.count)):le!=null&&(It=Math.max(It,0),se=Math.min(se,le.count));const Ce=se-It;if(Ce<0||Ce===1/0)return;_t.setup(q,X,gt,K,bt);let we,ye=J;if(bt!==null&&(we=E.get(bt),ye=nt,ye.setIndex(we)),q.isMesh)X.wireframe===!0?(ht.setLineWidth(X.wireframeLinewidth*pe()),ye.setMode(k.LINES)):ye.setMode(k.TRIANGLES);else if(q.isLine){let Ye=X.linewidth;Ye===void 0&&(Ye=1),ht.setLineWidth(Ye*pe()),q.isLineSegments?ye.setMode(k.LINES):q.isLineLoop?ye.setMode(k.LINE_LOOP):ye.setMode(k.LINE_STRIP)}else q.isPoints?ye.setMode(k.POINTS):q.isSprite&&ye.setMode(k.TRIANGLES);if(q.isBatchedMesh)if(ie.get("WEBGL_multi_draw"))ye.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{const Ye=q._multiDrawStarts,Dt=q._multiDrawCounts,Qe=q._multiDrawCount,me=bt?E.get(bt).bytesPerElement:1,$n=Gt.get(X).currentProgram.getUniforms();for(let Ke=0;Ke<Qe;Ke++)$n.setValue(k,"_gl_DrawID",Ke),ye.render(Ye[Ke]/me,Dt[Ke])}else if(q.isInstancedMesh)ye.renderInstances(It,Ce,q.count);else if(K.isInstancedBufferGeometry){const Ye=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Dt=Math.min(K.instanceCount,Ye);ye.renderInstances(It,Ce,Dt)}else ye.render(It,Ce)};function za(T,z,K,X){L!==null&&T.isNodeMaterial&&L.setObject(X,T),ct===!0&&Q.setState(T,K,!1),T.transparent===!0&&T.side===2&&T.forceSinglePass===!1?(T.side=1,T.needsUpdate=!0,Hi(T,z,X),T.side=0,T.needsUpdate=!0,Hi(T,z,X),T.side=2):Hi(T,z,X)}this.compile=function(T,z,K=null){K===null&&(K=T),L!==null&&L.renderStart(T,z,K),y=$.get(K),y.init(z),w.push(y),K.traverseVisible(function(q){q.isLight&&q.layers.test(z.layers)&&(y.pushLight(q),q.castShadow&&y.pushShadow(q))}),T!==K&&T.traverseVisible(function(q){q.isLight&&q.layers.test(z.layers)&&(y.pushLight(q),q.castShadow&&y.pushShadow(q))}),y.setupLights(),L!==null&&L.updateLights(y.state.lightsArray),Rt=this.localClippingEnabled,ct=Q.init(this.clippingPlanes,Rt),ct===!0&&Q.setGlobalState(this.clippingPlanes,z),L!==null&&ft.render(y.state.shadowsArray,K,z);const X=new Set;return T.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;const mt=q.material;if(mt)if(Array.isArray(mt))for(let Lt=0;Lt<mt.length;Lt++){const gt=mt[Lt];za(gt,K,z,q),X.add(gt)}else za(mt,K,z,q),X.add(mt)}),y=w.pop(),L!==null&&L.renderEnd(),X},this.compileAsync=function(T,z,K=null){const X=this.compile(T,z,K);return new Promise(q=>{function mt(){if(X.forEach(function(Lt){const bt=Gt.get(Lt).currentProgram;(bt===void 0||bt.isReady())&&X.delete(Lt)}),X.size===0){q(T);return}setTimeout(mt,10)}ie.get("KHR_parallel_shader_compile")!==null?mt():setTimeout(mt,10)})};let Rr=null;function Mc(T){Rr&&Rr(T)}function ka(){Jn.stop()}function Ga(){Jn.start()}const Jn=new $l;Jn.setAnimationLoop(Mc),typeof self<"u"&&Jn.setContext(self),this.setAnimationLoop=function(T){Rr=T,it.setAnimationLoop(T),T===null?Jn.stop():Jn.start()},it.addEventListener("sessionstart",ka),it.addEventListener("sessionend",Ga),this.render=function(T,z){if(z!==void 0&&z.isCamera!==!0){de("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;L!==null&&L.renderStart(T,z);const K=it.enabled===!0&&it.isPresenting===!0,X=C!==null&&(H===null||K)&&C.begin(_,H);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(it.cameraAutoUpdate===!0&&it.updateCamera(z),z=it.getCamera()),T.isScene===!0&&T.onBeforeRender(_,T,z,H),y=$.get(T,w.length),y.init(z),y.state.textureUnits=qt.getTextureUnits(),w.push(y),vt.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?dt.setFromArrayCamera(z):tt.setFromProjectionMatrix(vt,2e3,z.reversedDepth),Rt=this.localClippingEnabled,ct=Q.init(this.clippingPlanes,Rt),A=pt.get(T,g.length),A.init(),g.push(A),this.info.render.frame++,it.enabled===!0&&it.isPresenting===!0){const Lt=_.xr.getDepthSensingMesh();Lt!==null&&Cr(Lt,z,-1/0,_.sortObjects)}Cr(T,z,0,_.sortObjects),A.finish(),L!==null&&L.updateLights(y.state.lightsArray),_.sortObjects===!0&&A.sort(At,Qt),oe=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,oe&&Pt.addToRenderList(A,T),this.info.autoReset===!0&&this.info.reset(),ct===!0&&Q.beginShadows();const q=y.state.shadowsArray;if(ft.render(q,T,z),ct===!0&&Q.endShadows(),(X&&C.hasRenderPass())===!1){const Lt=A.opaque,gt=A.transmissive;if(y.setupLights(),z.isArrayCamera){const bt=z.cameras;if(gt.length>0)for(let zt=0,Wt=bt.length;zt<Wt;zt++){const le=bt[zt];Va(Lt,gt,T,le)}oe&&Pt.render(T);for(let zt=0,Wt=bt.length;zt<Wt;zt++){const le=bt[zt];Ha(A,T,le,le.viewport)}}else gt.length>0&&Va(Lt,gt,T,z),oe&&Pt.render(T),Ha(A,T,z)}H!==null&&U===0&&(qt.updateMultisampleRenderTarget(H),qt.updateRenderTargetMipmap(H)),X&&C.end(_),T.isScene===!0&&T.onAfterRender(_,T,z),_t.resetDefaultState(),G=-1,V=null,w.pop(),w.length>0?(y=w[w.length-1],qt.setTextureUnits(y.state.textureUnits),ct===!0&&Q.setGlobalState(_.clippingPlanes,y.state.camera)):y=null,g.pop(),g.length>0?A=g[g.length-1]:A=null,L!==null&&L.renderEnd()};function Cr(T,z,K,X){if(T.visible===!1)return;if(T.layers.test(z.layers)){if(T.isGroup)K=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(z);else if(T.isLight)y.pushLight(T),T.castShadow&&y.pushShadow(T);else if(T.isSprite){const Lt=z.isArrayCamera?dt:tt;if(!T.frustumCulled||T.intersectsFrustum(Lt)){X&&Bt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(vt);const gt=et.update(T),bt=T.material;bt.visible&&A.push(T,gt,bt,K,Bt.z,null,z)}}else if(T.isMesh||T.isLine||T.isPoints){const Lt=z.isArrayCamera?dt:tt;if(!T.frustumCulled||T.intersectsFrustum(Lt)){const gt=et.update(T),bt=T.material;if(X&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Bt.copy(T.boundingSphere.center)):(gt.boundingSphere===null&&gt.computeBoundingSphere(),Bt.copy(gt.boundingSphere.center)),Bt.applyMatrix4(T.matrixWorld).applyMatrix4(vt)),Array.isArray(bt)){const zt=gt.groups;for(let Wt=0,le=zt.length;Wt<le;Wt++){const It=zt[Wt],se=bt[It.materialIndex];se&&se.visible&&A.push(T,gt,se,K,Bt.z,It,z)}}else bt.visible&&A.push(T,gt,bt,K,Bt.z,null,z)}}}const mt=T.children;for(let Lt=0,gt=mt.length;Lt<gt;Lt++)Cr(mt[Lt],z,K,X)}function Ha(T,z,K,X){const{opaque:q,transmissive:mt,transparent:Lt}=T;y.setupLightsView(K),ct===!0&&Q.setGlobalState(_.clippingPlanes,K),X&&ht.viewport(Z.copy(X)),q.length>0&&vs(q,z,K),mt.length>0&&vs(mt,z,K),Lt.length>0&&vs(Lt,z,K),ht.buffers.depth.setTest(!0),ht.buffers.depth.setMask(!0),ht.buffers.color.setMask(!0),ht.setPolygonOffset(!1)}function Va(T,z,K,X){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[X.id]===void 0){const It=ie.has("EXT_color_buffer_half_float")||ie.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[X.id]=new wn(1,1,{generateMipmaps:!0,type:It?1016:1009,minFilter:1008,samples:Math.max(4,Me.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ce.workingColorSpace})}const mt=y.state.transmissionRenderTarget[X.id],Lt=X.viewport||Z;mt.setSize(Lt.z*_.transmissionResolutionScale,Lt.w*_.transmissionResolutionScale);const gt=_.getRenderTarget(),bt=_.getActiveCubeFace(),zt=_.getActiveMipmapLevel();_.setRenderTarget(mt),_.getClearColor(Y),rt=_.getClearAlpha(),rt<1&&_.setClearColor(16777215,.5),_.clear(),oe&&Pt.render(K);const Wt=_.toneMapping;_.toneMapping=0;const le=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),y.setupLightsView(X),ct===!0&&Q.setGlobalState(_.clippingPlanes,X),vs(T,K,X),qt.updateMultisampleRenderTarget(mt),qt.updateRenderTargetMipmap(mt),ie.has("WEBGL_multisampled_render_to_texture")===!1){let It=!1;for(let se=0,Ce=z.length;se<Ce;se++){const we=z[se],{object:ye,geometry:Ye,material:Dt,group:Qe}=we;if(Dt.side===2&&ye.layers.test(X.layers)){const me=Dt.side;Dt.side=1,Dt.needsUpdate=!0,Wa(ye,K,X,Ye,Dt,Qe),Dt.side=me,Dt.needsUpdate=!0,It=!0}}It===!0&&(qt.updateMultisampleRenderTarget(mt),qt.updateRenderTargetMipmap(mt))}_.setRenderTarget(gt,bt,zt),_.setClearColor(Y,rt),le!==void 0&&(X.viewport=le),_.toneMapping=Wt}function vs(T,z,K){const X=z.isScene===!0?z.overrideMaterial:null;for(let q=0,mt=T.length;q<mt;q++){const Lt=T[q],{object:gt,geometry:bt,group:zt}=Lt;let Wt=Lt.material;Wt.allowOverride===!0&&X!==null&&(Wt=X),gt.layers.test(K.layers)&&Wa(gt,z,K,bt,Wt,zt)}}function Wa(T,z,K,X,q,mt){L!==null&&q.isNodeMaterial&&L.setObject(T,q),T.onBeforeRender(_,z,K,X,q,mt),T.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),q.onBeforeRender(_,z,K,X,T,mt),q.transparent===!0&&q.side===2&&q.forceSinglePass===!1?(q.side=1,q.needsUpdate=!0,_.renderBufferDirect(K,z,X,q,T,mt),q.side=0,q.needsUpdate=!0,_.renderBufferDirect(K,z,X,q,T,mt),q.side=2):_.renderBufferDirect(K,z,X,q,T,mt),T.onAfterRender(_,z,K,X,q,mt)}function Xa(T){let z=0;for(const K of T)K.texture!==null&&z++;return z}function Hi(T,z,K){z.isScene!==!0&&(z=ne);const X=Gt.get(T),q=y.state.lights,mt=y.state.shadowsArray,Lt=q.state.version,gt=j.getParameters(T,q.state,mt,z,K,y.state.lightProbeGridArray),bt=j.getProgramCacheKey(gt);let zt=X.programs;X.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?z.environment:null,X.fog=z.fog;const Wt=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;X.envMap=D.get(T.envMap||X.environment,Wt),X.envMapRotation=X.environment!==null&&T.envMap===null?z.environmentRotation:T.envMapRotation,zt===void 0&&(T.addEventListener("dispose",jt),zt=new Map,X.programs=zt,X.programVariants=new Map);let le=zt.get(bt);if(le!==void 0){if(X.currentProgram===le&&X.lightsStateVersion===Lt)return Ya(T,gt),le}else gt.uniforms=j.getUniforms(T),L!==null&&T.isNodeMaterial&&L.build(T,K,gt),T.onBeforeCompile(gt,_),le=j.acquireProgram(gt,bt),zt.set(bt,le),X.uniforms=gt.uniforms;const It=X.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(It.clippingPlanes=Q.uniform),Ya(T,gt),X.needsLights=wc(T),X.lightsStateVersion=Lt,X.needsLights&&(It.ambientLightColor.value=q.state.ambient,It.sunLights.value=q.state.sun,It.sunLightShadows.value=q.state.sunShadow,It.directionalLights.value=q.state.directional,It.directionalLightShadows.value=q.state.directionalShadow,It.spotLights.value=q.state.spot,It.spotLightShadows.value=q.state.spotShadow,It.rectAreaLights.value=q.state.rectArea,It.ltc_1.value=q.state.rectAreaLTC1,It.ltc_2.value=q.state.rectAreaLTC2,It.pointLights.value=q.state.point,It.pointLightShadows.value=q.state.pointShadow,It.hemisphereLights.value=q.state.hemi,It.sunShadowMatrix.value=q.state.sunShadowMatrix,It.sunShadowCascade.value=q.state.sunShadowCascade,It.directionalShadowMatrix.value=q.state.directionalShadowMatrix,It.spotLightMatrix.value=q.state.spotLightMatrix,It.spotLightMap.value=q.state.spotLightMap,It.pointShadowMatrix.value=q.state.pointShadowMatrix),X.numLightProbeGrids=Xa(y.state.lightProbeGridArray),X.currentProgram=le,X.uniformsList=null,le}function yc(T,z,K,X,q){const mt=Gt.get(T),Lt=mt.currentProgram.id+","+X+","+q;let gt=mt.programVariants.get(Lt);return gt===void 0?(gt=Hi(T,z,K),mt.programVariants.set(Lt,gt)):(mt.currentProgram=gt,mt.uniformsList=null,mt.outputColorSpace=X,mt.toneMapping=q),gt}function qa(T){if(T.uniformsList===null){const z=T.currentProgram.getUniforms();T.uniformsList=sr.seqWithValue(z.seq,T.uniforms)}return T.uniformsList}function Ya(T,z){const K=Gt.get(T);K.outputColorSpace=z.outputColorSpace,K.batching=z.batching,K.batchingColor=z.batchingColor,K.instancing=z.instancing,K.instancingColor=z.instancingColor,K.instancingMorph=z.instancingMorph,K.skinning=z.skinning,K.morphTargets=z.morphTargets,K.morphNormals=z.morphNormals,K.morphColors=z.morphColors,K.morphTargetsCount=z.morphTargetsCount,K.numClippingPlanes=z.numClippingPlanes,K.numIntersection=z.numClipIntersection,K.vertexAlphas=z.vertexAlphas,K.vertexTangents=z.vertexTangents,K.toneMapping=z.toneMapping}function Sc(T,z,K,X,q){z.isScene!==!0&&(z=ne),qt.resetTextureUnits();const mt=z.fog,Lt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?z.environment:null,gt=H===null?_.outputColorSpace:H.isXRRenderTarget===!0?H.texture.colorSpace:ce.workingColorSpace,bt=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,zt=D.get(X.envMap||Lt,bt),Wt=X.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,le=!!K.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),It=!!K.morphAttributes.position,se=!!K.morphAttributes.normal,Ce=!!K.morphAttributes.color;let we=0;X.toneMapped&&(H===null||H.isXRRenderTarget===!0)&&(we=_.toneMapping);const ye=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,Ye=ye!==void 0?ye.length:0,Dt=Gt.get(X),Qe=y.state.lights;if(ct===!0&&(Rt===!0||T!==V)){const Ee=T===V&&X.id===G;Q.setState(X,T,Ee)}let me=!1,$n=!1;X.version===Dt.__version?Dt.needsLights&&Dt.lightsStateVersion!==Qe.state.version||q.isBatchedMesh&&Dt.batching===!1||!q.isBatchedMesh&&Dt.batching===!0||q.isBatchedMesh&&Dt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Dt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Dt.instancing===!1||!q.isInstancedMesh&&Dt.instancing===!0||q.isSkinnedMesh&&Dt.skinning===!1||!q.isSkinnedMesh&&Dt.skinning===!0||q.isInstancedMesh&&Dt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Dt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Dt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Dt.instancingMorph===!1&&q.morphTexture!==null||Dt.envMap!==zt||X.fog===!0&&Dt.fog!==mt||Dt.numClippingPlanes!==void 0&&(Dt.numClippingPlanes!==Q.numPlanes||Dt.numIntersection!==Q.numIntersection)||Dt.vertexAlphas!==Wt||Dt.vertexTangents!==le||Dt.morphTargets!==It||Dt.morphNormals!==se||Dt.morphColors!==Ce||Dt.morphTargetsCount!==Ye||Dt.numLightProbeGrids!==Xa(y.state.lightProbeGridArray)?me=!0:(Dt.outputColorSpace!==gt||Dt.toneMapping!==we)&&($n=!0):(me=!0,Dt.__version=X.version);let Ke=Dt.currentProgram;(me===!0||$n===!0)&&(Ke=$n===!0?yc(X,z,q,gt,we):Hi(X,z,q),L&&X.isNodeMaterial&&L.onUpdateProgram(X,Ke,Dt));let _s=!1,kn=!1,Qn=!1;const ue=Ke.getUniforms(),Ge=Dt.uniforms;if(ht.useProgram(Ke.program)&&(_s=!0,kn=!0,Qn=!0),X.id!==G&&(G=X.id,kn=!0),_s||V!==T){ht.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),ue.setValue(k,"projectionMatrix",T.projectionMatrix),ue.setValue(k,"viewMatrix",T.matrixWorldInverse);const Ue=ue.map.cameraPosition;Ue!==void 0&&Ue.setValue(k,Zt.setFromMatrixPosition(T.matrixWorld)),Me.logarithmicDepthBuffer&&ue.setValue(k,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&ue.setValue(k,"isOrthographic",T.isOrthographicCamera===!0),V!==T&&(V=T,kn=!0,Qn=!0)}if(Dt.needsLights&&(Qe.state.sunShadowMap.length>0&&ue.setValue(k,"sunShadowMap",Qe.state.sunShadowMap,qt),Qe.state.directionalShadowMap.length>0&&ue.setValue(k,"directionalShadowMap",Qe.state.directionalShadowMap,qt),Qe.state.spotShadowMap.length>0&&ue.setValue(k,"spotShadowMap",Qe.state.spotShadowMap,qt),Qe.state.pointShadowMap.length>0&&ue.setValue(k,"pointShadowMap",Qe.state.pointShadowMap,qt)),q.isSkinnedMesh){ue.setOptional(k,q,"bindMatrix"),ue.setOptional(k,q,"bindMatrixInverse");const Ee=q.skeleton;Ee&&(Ee.boneTexture===null&&Ee.computeBoneTexture(),ue.setValue(k,"boneTexture",Ee.boneTexture,qt))}q.isBatchedMesh&&(ue.setOptional(k,q,"batchingTexture"),ue.setValue(k,"batchingTexture",q._matricesTexture,qt),ue.setOptional(k,q,"batchingIdTexture"),ue.setValue(k,"batchingIdTexture",q._indirectTexture,qt),ue.setOptional(k,q,"batchingColorTexture"),q._colorsTexture!==null&&ue.setValue(k,"batchingColorTexture",q._colorsTexture,qt));const dn=K.morphAttributes;if((dn.position!==void 0||dn.normal!==void 0||dn.color!==void 0)&&F.update(q,K,Ke),(kn||Dt.receiveShadow!==q.receiveShadow)&&(Dt.receiveShadow=q.receiveShadow,ue.setValue(k,"receiveShadow",q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&z.environment!==null&&(Ge.envMapIntensity.value=z.environmentIntensity),Ge.dfgLUT!==void 0&&(Ge.dfgLUT.value=Ym()),kn){if(ue.setValue(k,"toneMappingExposure",_.toneMappingExposure),Dt.needsLights&&bc(Ge,Qn),mt&&X.fog===!0&&ut.refreshFogUniforms(Ge,mt),ut.refreshMaterialUniforms(Ge,X,ot,Ct,y.state.transmissionRenderTarget[T.id]),Dt.needsLights&&Dt.numLightProbeGrids>0){const Ee=x;let Ue=0;for(const xn of y.state.lightProbeGridArray)xn.texture!==null&&(Ee.textures[Ue]=xn.texture,Ee.min[Ue]=xn.boundingBox.min,Ee.max[Ue]=xn.boundingBox.max,Ee.resolution[Ue]=xn.resolution,Ee.intensity[Ue]=xn.intensity,Ue++);for(const xn in Ee)Ee[xn].length=Ue;Ge.probesSH.value=Ee.textures,Ge.probesMin.value=Ee.min,Ge.probesMax.value=Ee.max,Ge.probesResolution.value=Ee.resolution,Ge.probesIntensity.value=Ee.intensity}sr.upload(k,qa(Dt),Ge,qt)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(sr.upload(k,qa(Dt),Ge,qt),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&ue.setValue(k,"center",q.center),ue.setValue(k,"modelViewMatrix",q.modelViewMatrix),ue.setValue(k,"normalMatrix",q.normalMatrix),ue.setValue(k,"modelMatrix",q.matrixWorld),X.uniformsGroups!==void 0){const Ee=X.uniformsGroups;for(let Ue=0,xn=Ee.length;Ue<xn;Ue++){const Za=Ee[Ue];Mt.update(Za,Ke),Mt.bind(Za,Ke)}}return Ke}function bc(T,z){T.ambientLightColor.needsUpdate=z,T.sunLights.needsUpdate=z,T.sunLightShadows.needsUpdate=z,T.directionalLights.needsUpdate=z,T.directionalLightShadows.needsUpdate=z,T.pointLights.needsUpdate=z,T.pointLightShadows.needsUpdate=z,T.spotLights.needsUpdate=z,T.spotLightShadows.needsUpdate=z,T.rectAreaLights.needsUpdate=z,T.hemisphereLights.needsUpdate=z}function wc(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return H},this.setRenderTargetTextures=function(T,z,K){const X=Gt.get(T);X.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Gt.get(T.texture).__webglTexture=z,Gt.get(T.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:K,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,z){const K=Gt.get(T);K.__webglFramebuffer=z,K.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(T,z=0,K=0){H=T,B=z,U=K;let X=null,q=!1,mt=!1;if(T){const gt=Gt.get(T);if(gt.__useDefaultFramebuffer!==void 0){ht.bindFramebuffer(k.FRAMEBUFFER,gt.__webglFramebuffer),Z.copy(T.viewport),at.copy(T.scissor),Et=T.scissorTest,ht.viewport(Z),ht.scissor(at),ht.setScissorTest(Et),G=-1;return}else if(gt.__webglFramebuffer===void 0)qt.setupRenderTarget(T);else if(gt.__hasExternalTextures)qt.rebindTextures(T,Gt.get(T.texture).__webglTexture,Gt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Wt=T.depthTexture;if(gt.__boundDepthTexture!==Wt){if(Wt!==null&&Gt.has(Wt)&&(T.width!==Wt.image.width||T.height!==Wt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");qt.setupDepthRenderbuffer(T)}}const bt=T.texture;(bt.isData3DTexture||bt.isDataArrayTexture||bt.isCompressedArrayTexture)&&(mt=!0);const zt=Gt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(zt[z])?X=zt[z][K]:X=zt[z],q=!0):T.samples>0&&qt.useMultisampledRTT(T)===!1?X=Gt.get(T).__webglMultisampledFramebuffer:Array.isArray(zt)?X=zt[K]:X=zt,Z.copy(T.viewport),at.copy(T.scissor),Et=T.scissorTest}else Z.copy(Nt).multiplyScalar(ot).round(),at.copy(Kt).multiplyScalar(ot).round(),Et=ee;if(K!==0&&(X=P),ht.bindFramebuffer(k.FRAMEBUFFER,X)&&ht.drawBuffers(T,X),ht.viewport(Z),ht.scissor(at),ht.setScissorTest(Et),q){const gt=Gt.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+z,gt.__webglTexture,K)}else if(mt){const gt=z;for(let bt=0;bt<T.textures.length;bt++){const zt=Gt.get(T.textures[bt]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+bt,zt.__webglTexture,K,gt)}}else if(T!==null&&K!==0){const gt=Gt.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,gt.__webglTexture,K)}G=-1};function Ka(T){const z=Gt.get(T);return(z.__readFormat!==T.format||z.__readType!==T.type)&&(z.__readFormat=T.format,z.__readType=T.type,z.__formatReadable=Me.textureFormatReadable(T.format),z.__typeReadable=Me.textureTypeReadable(T.type)),z}this.readRenderTargetPixels=function(T,z,K,X,q,mt,Lt,gt=0){if(!(T&&T.isWebGLRenderTarget)){de("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let bt=Gt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Lt!==void 0&&(bt=bt[Lt]),Array.isArray(bt)&&(bt=bt[0]),bt){const zt=ht.getBoundFramebuffer(k.READ_FRAMEBUFFER);ht.bindFramebuffer(k.READ_FRAMEBUFFER,bt);try{const Wt=T.textures[gt],le=Wt.format,It=Wt.type;T.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+gt);const se=Ka(Wt);if(se.__formatReadable===!1){de("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(se.__typeReadable===!1){de("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=T.width-X&&K>=0&&K<=T.height-q&&k.readPixels(z,K,X,q,lt.convert(le),lt.convert(It),mt)}finally{ht.bindFramebuffer(k.READ_FRAMEBUFFER,zt)}}},this.readRenderTargetPixelsAsync=async function(T,z,K,X,q,mt,Lt,gt=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let bt=Gt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Lt!==void 0&&(bt=bt[Lt]),Array.isArray(bt)&&(bt=bt[0]),bt)if(z>=0&&z<=T.width-X&&K>=0&&K<=T.height-q){const zt=ht.getBoundFramebuffer(k.READ_FRAMEBUFFER);ht.bindFramebuffer(k.READ_FRAMEBUFFER,bt);const Wt=T.textures[gt],le=Wt.format,It=Wt.type;T.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+gt);const se=Ka(Wt);if(se.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(se.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ce=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,Ce),k.bufferData(k.PIXEL_PACK_BUFFER,mt.byteLength,k.STREAM_READ),k.readPixels(z,K,X,q,lt.convert(le),lt.convert(It),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),ht.bindFramebuffer(k.READ_FRAMEBUFFER,zt);const we=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Ac(k,we,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,Ce),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,mt),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(Ce),k.deleteSync(we),mt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,z=null,K=0){const X=Math.pow(2,-K),q=Math.floor(T.image.width*X),mt=Math.floor(T.image.height*X),Lt=z!==null?z.x:0,gt=z!==null?z.y:0;qt.setTexture2D(T,0),ht.activeTexture(k.TEXTURE0),k.copyTexSubImage2D(k.TEXTURE_2D,K,0,0,Lt,gt,q,mt),ht.unbindTexture()},this.copyTextureToTexture=function(T,z,K=null,X=null,q=0,mt=0){let Lt,gt,bt,zt,Wt,le,It,se,Ce;const we=T.isCompressedTexture?T.mipmaps[mt]:T.image;if(K!==null)Lt=K.max.x-K.min.x,gt=K.max.y-K.min.y,bt=K.isBox3?K.max.z-K.min.z:1,zt=K.min.x,Wt=K.min.y,le=K.isBox3?K.min.z:0;else{const ue=Math.pow(2,-q);Lt=Math.floor(T.width*ue),gt=Math.floor(T.height*ue),T.isDataArrayTexture?bt=we.depth:T.isData3DTexture?bt=Math.floor(we.depth*ue):bt=1,zt=0,Wt=0,le=0}X!==null?(It=X.x,se=X.y,Ce=X.z):(It=0,se=0,Ce=0);const ye=lt.convert(z.format),Ye=lt.convert(z.type);let Dt;z.isData3DTexture?(qt.setTexture3D(z,0),Dt=k.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(qt.setTexture2DArray(z,0),Dt=k.TEXTURE_2D_ARRAY):(qt.setTexture2D(z,0),Dt=k.TEXTURE_2D),ht.activeTexture(k.TEXTURE0),ht.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,z.flipY),ht.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),ht.pixelStorei(k.UNPACK_ALIGNMENT,z.unpackAlignment);const Qe=ht.getParameter(k.UNPACK_ROW_LENGTH),me=ht.getParameter(k.UNPACK_IMAGE_HEIGHT),$n=ht.getParameter(k.UNPACK_SKIP_PIXELS),Ke=ht.getParameter(k.UNPACK_SKIP_ROWS),_s=ht.getParameter(k.UNPACK_SKIP_IMAGES);ht.pixelStorei(k.UNPACK_ROW_LENGTH,we.width),ht.pixelStorei(k.UNPACK_IMAGE_HEIGHT,we.height),ht.pixelStorei(k.UNPACK_SKIP_PIXELS,zt),ht.pixelStorei(k.UNPACK_SKIP_ROWS,Wt),ht.pixelStorei(k.UNPACK_SKIP_IMAGES,le);const kn=T.isDataArrayTexture||T.isData3DTexture,Qn=z.isDataArrayTexture||z.isData3DTexture;if(T.isDepthTexture){const ue=Gt.get(T),Ge=Gt.get(z),dn=Gt.get(ue.__renderTarget),Ee=Gt.get(Ge.__renderTarget);ht.bindFramebuffer(k.READ_FRAMEBUFFER,dn.__webglFramebuffer),ht.bindFramebuffer(k.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let Ue=0;Ue<bt;Ue++)kn&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Gt.get(T).__webglTexture,q,le+Ue),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Gt.get(z).__webglTexture,mt,Ce+Ue)),k.blitFramebuffer(zt,Wt,zt+Lt,Wt+gt,It,se,It+Lt,se+gt,k.DEPTH_BUFFER_BIT,k.NEAREST);ht.bindFramebuffer(k.READ_FRAMEBUFFER,null),ht.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(q!==0||T.isRenderTargetTexture||Gt.has(T)){const ue=Gt.get(T),Ge=Gt.get(z);ht.bindFramebuffer(k.READ_FRAMEBUFFER,N),ht.bindFramebuffer(k.DRAW_FRAMEBUFFER,I);for(let dn=0;dn<bt;dn++)kn?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,ue.__webglTexture,q,le+dn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,ue.__webglTexture,q),Qn?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ge.__webglTexture,mt,Ce+dn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Ge.__webglTexture,mt),q!==0?k.blitFramebuffer(zt,Wt,zt+Lt,Wt+gt,It,se,It+Lt,se+gt,k.COLOR_BUFFER_BIT,k.NEAREST):Qn?k.copyTexSubImage3D(Dt,mt,It,se,Ce+dn,zt,Wt,Lt,gt):k.copyTexSubImage2D(Dt,mt,It,se,zt,Wt,Lt,gt);ht.bindFramebuffer(k.READ_FRAMEBUFFER,null),ht.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Qn?T.isDataTexture||T.isData3DTexture?k.texSubImage3D(Dt,mt,It,se,Ce,Lt,gt,bt,ye,Ye,we.data):z.isCompressedArrayTexture?k.compressedTexSubImage3D(Dt,mt,It,se,Ce,we.width,we.height,bt,ye,we.data):k.texSubImage3D(Dt,mt,It,se,Ce,Lt,gt,bt,ye,Ye,we):T.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,mt,It,se,Lt,gt,ye,Ye,we.data):T.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,mt,It,se,we.width,we.height,ye,we.data):k.texSubImage2D(k.TEXTURE_2D,mt,It,se,Lt,gt,ye,Ye,we);ht.pixelStorei(k.UNPACK_ROW_LENGTH,Qe),ht.pixelStorei(k.UNPACK_IMAGE_HEIGHT,me),ht.pixelStorei(k.UNPACK_SKIP_PIXELS,$n),ht.pixelStorei(k.UNPACK_SKIP_ROWS,Ke),ht.pixelStorei(k.UNPACK_SKIP_IMAGES,_s),mt===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&k.generateMipmap(Dt),ht.unbindTexture()},this.initRenderTarget=function(T){Gt.get(T).__webglFramebuffer===void 0&&qt.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?qt.setTextureCube(T,0):T.isData3DTexture?qt.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?qt.setTexture2DArray(T,0):qt.setTexture2D(T,0),ht.unbindTexture()},this.resetState=function(){B=0,U=0,H=null,ht.reset(),_t.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=ce._getUnpackColorSpace()}}const An=(s=1)=>{let t=s>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}},Zm=.5*(Math.sqrt(3)-1),ts=(3-Math.sqrt(3))/6,la=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],Ar=(s=7)=>{const t=An(s),e=new Uint8Array(256);for(let o=0;o<256;o++)e[o]=o;for(let o=255;o>0;o--){const l=Math.floor(t()*(o+1));[e[o],e[l]]=[e[l],e[o]]}const n=new Uint8Array(512);for(let o=0;o<512;o++)n[o]=e[o&255];const i=(o,l)=>{const c=(o+l)*Zm,h=Math.floor(o+c),u=Math.floor(l+c),d=(h+u)*ts,f=o-(h-d),p=l-(u-d),S=f>p?1:0,v=f>p?0:1,m=f-S+ts,M=p-v+ts,b=f-1+2*ts,x=p-1+2*ts,A=h&255,y=u&255;let g=0,w=.5-f*f-p*p;if(w>0){const R=la[n[A+n[y]]&7];w*=w,g+=w*w*(R[0]*f+R[1]*p)}let C=.5-m*m-M*M;if(C>0){const R=la[n[A+S+n[y+v]]&7];C*=C,g+=C*C*(R[0]*m+R[1]*M)}let _=.5-b*b-x*x;if(_>0){const R=la[n[A+1+n[y+1]]&7];_*=_,g+=_*_*(R[0]*b+R[1]*x)}return 70*g};return{noise:i,fbm:(o,l,c=4)=>{let h=0,u=.5,d=1,f=0;for(let p=0;p<c;p++)h+=u*i(o*d,l*d),f+=u,u*=.5,d*=2.03;return h/f},ridged:(o,l,c=5)=>{let h=0,u=.5,d=1,f=0,p=1;for(let S=0;S<c;S++){let v=1-Math.abs(i(o*d,l*d));v*=v,h+=v*u*p,p=v,f+=u,u*=.5,d*=2.1}return h/f}}},Pe=(s,t=0,e=1)=>s<t?t:s>e?e:s,he=(s,t,e)=>{const n=Pe((e-s)/(t-s));return n*n*(3-2*n)},en=(s,t,e)=>s+(t-s)*e,Le=(s,t,e,n)=>en(s,t,1-Math.exp(-e*n)),cc=(s,t,e,n)=>{let i=t-s;for(;i>Math.PI;)i-=Math.PI*2;for(;i<-Math.PI;)i+=Math.PI*2;return s+i*(1-Math.exp(-e*n))},hc=(s,t,e,n,i,r)=>{const a=i-e,o=r-n,l=a*a+o*o||1;let c=((s-e)*a+(t-n)*o)/l;c=Pe(c);const h=e+a*c-s,u=n+o*c-t;return{d:Math.sqrt(h*h+u*u),t:c}},fe=700,Se=0,uc=600,{noise:cl,fbm:qn,ridged:ya}=Ar(20261223),rr=s=>-130+55*Math.sin(s/150+.6)+22*Math.sin(s/61),hs=[];for(let s=-900;s<=900;s+=15)hs.push([rr(s),s]);const Yn=11,dc=[{name:"Lily pond",x:-40,z:-58,r:12,depth:2.4},{name:"Willow pond",x:-215,z:-150,r:24,depth:3.2},{name:"Frog pond",x:70,z:205,r:17,depth:2.8},{name:"Hill pond",x:190,z:252,r:15,depth:2.5}],We={name:"Mirror lake",x:330,z:-170,r:100,depth:9,island:{x:340,z:-175,r:16,h:4}},os={x:0,z:0,r:24},ms={x:168,z:-268},fc=[{kind:"paddy",name:"Rice paddies",x0:18,z0:58,x1:138,z1:152,cols:5,rows:4},{kind:"wheat",name:"Wheat field",x0:152,z0:28,x1:262,z1:138},{kind:"veg",name:"Skills farm",x0:46,z0:2,x1:122,z1:34},{kind:"veg",name:"Vegetable plots",x0:-122,z0:-196,x1:-66,z1:-118}],Jm=[[-285,125,38,70],[262,335,30,60],[118,385,22,50],[-160,420,28,60],[ms.x,ms.z,32,46],[40,-560,150,95],[-420,40,40,90],[430,110,36,80]],pc=[{w:2.8,pts:[[-300,262],[-200,248],[-120,236],[-96,231],[-70,222],[-36,160],[-8,70],[0,24],[0,0],[30,-20],[62,-40],[120,-66],[180,-92],[222,-128],[232,-152]]},{w:1.7,pts:[[0,0],[-34,-14],[-70,-26],[-104,-36],[-126,-41],[-150,-48],[-190,-66],[-222,-100],[-226,-126]]},{w:1.6,pts:[[30,-20],[60,-70],[100,-142],[138,-200],[150,-222],[160,-244],[168,-262]]},{w:1.6,pts:[[-8,70],[10,50],[80,46],[148,46],[150,90],[150,150],[110,172],[72,186]]},{w:1.5,pts:[[-34,-14],[-30,-90],[-24,-180],[-6,-280],[12,-360],[26,-430],[34,-500],[40,-552]]},{w:1.5,pts:[[180,-92],[176,-40],[200,10],[210,28]]}],hl=(s,t)=>{const e=rr(s),n=rr(s+1)-rr(s-1),i=Math.hypot(2,n),r=2/i,a=-n/i;return{x:e,z:s,ax:r,az:a,rot:Math.atan2(r,a),len:Yn*2+12,width:t==="flat"?6.5:3.2,kind:t}},$m=[hl(-42,"arched"),hl(232,"flat")],Tt={river:hs,riverHalf:Yn,ponds:dc,lake:We,plaza:os,shrine:ms,farms:fc,roads:pc,bridges:$m},mc=(s,t,e)=>4.4-Math.floor(Pe((e-s.z0)/(s.z1-s.z0),0,.9999)*s.rows)*.55,gc=(s,t)=>{let e=1e9,n=0;for(let i=0;i<hs.length-1;i++){const[r,a]=hs[i],[o,l]=hs[i+1];if(t<Math.min(a,l)-60||t>Math.max(a,l)+60)continue;const c=hc(s,t,r,a,o,l);c.d<e&&(e=c.d,n=i+c.t)}return{d:e,at:n}},vc=(s,t,e=pc)=>{let n=1e9,i=1;for(const r of e)for(let a=0;a<r.pts.length-1;a++){const[o,l]=r.pts[a],[c,h]=r.pts[a+1];if(s<Math.min(o,c)-30||s>Math.max(o,c)+30||t<Math.min(l,h)-30||t>Math.max(l,h)+30)continue;const{d:u}=hc(s,t,o,l,c,h);u-r.w<n-i&&(n=u,i=r.w)}return{d:n,w:i}},Qm=(s,t)=>{const e=Math.hypot(s*1,t*.92);let n=4.5+qn(s*.0035,t*.0035,4)*6.5+qn(s*.02,t*.02,2)*.8;for(const[u,d,f,p]of Jm){const S=(s-u)**2+(t-d)**2;n+=f*Math.exp(-S/(2*p*p))*(.85+.15*cl(s*.03,t*.03))}const i=he(370,680,e);n+=Math.pow(i,1.5)*(55+120*ya(s*.0017+3.1,t*.0017-1.7,4)+90*(qn(s*.0022-5,t*.0022+2,3)*.5+.5)+18*qn(s*.006,t*.006,2));const r=Math.hypot(s-os.x,t-os.z);n=en(n,5,1-he(os.r+8,os.r+55,r));const a=Math.hypot(s-ms.x,t-ms.z),o=4.5+32*.97;n=en(n,o,1-he(10,22,a));for(const u of fc){const d=Pe(s,u.x0,u.x1),f=Pe(t,u.z0,u.z1),p=Math.hypot(s-d,t-f);if(p>25)continue;const S=u.kind==="paddy"?mc(u,d,f):5+qn(d*.01,f*.01,2)*1.2;n=en(n,S,1-he(0,22,p))}const l=vc(s,t);if(l.d<l.w+6){const u=4.5+qn(s*.0035,t*.0035,2)*4;n=en(n,Math.min(n,Math.max(u,n-3)),(1-he(l.w,l.w+6,l.d))*(1-i)*.6)}const{d:c}=gc(s,t);if(c<Yn+26){const u=c<Yn?-3.2+2.6*(c/Yn)**2:-.6+(c-Yn)*.32,d=1-he(Yn+6,Yn+26,c);n=en(n,Math.min(n,u),d)}for(const u of dc){const d=Math.hypot(s-u.x,t-u.z);if(d>u.r+22)continue;const f=d<u.r?-u.depth+(u.depth-.5)*(d/u.r)**2:-.5+(d-u.r)*.3;n=en(n,Math.min(n,f),1-he(u.r+4,u.r+22,d))}const h=Math.hypot((s-We.x)*1,(t-We.z)*1.15)+cl(s*.02,t*.02)*9;if(h<We.r+40){const u=h<We.r?-We.depth+(We.depth-.6)*(h/We.r)**2.2:-.6+(h-We.r)*.22;n=en(n,Math.min(n,u),1-he(We.r+8,We.r+40,h));const d=Math.hypot(s-We.island.x,t-We.island.z);d<We.island.r+6&&(n=Math.max(n,en(We.island.h,-2,he(We.island.r*.4,We.island.r+6,d))))}return n},jm=async(s,t=()=>{})=>{const e=s.low?256:512,n=fe*2/e,i=e+1,r=()=>new Promise(h=>setTimeout(h,0)),a=new Float32Array(i*i);for(let h=0;h<i;h++){const u=-fe+h*n;for(let d=0;d<i;d++)a[h*i+d]=Qm(-fe+d*n,u);h%48===0&&(t(.05+.4*(h/i)),await r())}const o=(h,u)=>{const d=Pe((h+fe)/n,0,e-1e-4),f=Pe((u+fe)/n,0,e-1e-4),p=Math.floor(d),S=Math.floor(f),v=d-p,m=f-S,M=a[S*i+p],b=a[S*i+p+1],x=a[(S+1)*i+p],A=a[(S+1)*i+p+1];return en(en(M,b,v),en(x,A,v),m)},l=(h,u,d={x:0,y:1,z:0})=>{const f=n,p=o(h+f,u)-o(h-f,u),S=o(h,u+f)-o(h,u-f),v=Math.hypot(p,2*f,S);return d.x=-p/v,d.y=2*f/v,d.z=-S/v,d},c=(h,u)=>{const d=Math.hypot(h,u),f=he(370,680,d),p=he(900,2600,d);let S=4.5+Math.pow(f,1.5)*(55+120*ya(h*.0017+3.1,u*.0017-1.7,4)+90*(qn(h*.0022-5,u*.0022+2,3)*.5+.5)+18*qn(h*.006,u*.006,2));return S+=p*(180+520*ya(h*8e-4-7,u*8e-4+2,4)),S*=1-he(3e3,3600,d)*.6,S};return t(.5),await r(),{heights:a,side:i,step:n,heightAt:o,normalAt:l,farHeight:c,distToRiver:gc,roadDist:vc,rand:An(4242)}},{noise:ul,fbm:dl}=Ar(99),an=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],on={meadowDark:an("#3f8f2c"),meadow:an("#63b538"),meadowLight:an("#9fd64c"),meadowSun:an("#c4e35a"),forest:an("#2f6e2a"),slope:an("#3d7a33"),alpine:an("#5d8e5e"),rock:an("#7c8a8c"),rockBlue:an("#8a9bb0"),snow:an("#eef4f8"),sand:an("#e2d6a2"),bed:an("#c9c28f"),deep:an("#4d7d6c")},vn=(s,t,e,n)=>(n[0]=s[0]+(t[0]-s[0])*e,n[1]=s[1]+(t[1]-s[1])*e,n[2]=s[2]+(t[2]-s[2])*e,n),es={meadow:0,forest:80,wheat:150,veg:205,rice:240},t0=(s,t)=>{const{heights:e,side:n,step:i}=s,r=n-1,a=document.createElement("canvas");a.width=a.height=r;const o=a.getContext("2d"),l=o.createImageData(r,r),c=o.createImageData(r,r),h=[0,0,0],u=[0,0,0];for(let x=0;x<r;x++)for(let A=0;A<r;A++){const y=x*n+A,g=e[y],w=(e[y+1]-e[y])/i,C=(e[y+n]-e[y])/i,_=Math.hypot(w,C),R=-fe+A*i,L=-fe+x*i,P=dl(R*.008,L*.008,3)*.5+.5,N=ul(R*.05,L*.05)*.5+.5,I=he(.62,.8,dl(R*.004+9,L*.004,3)*.5+.5);vn(on.meadowDark,on.meadow,he(.15,.6,P),h),vn(h,on.meadowLight,he(.55,.95,P)*.8,h),vn(h,on.meadowSun,I*.55,h),vn(h,on.slope,he(.35,.8,_),h),vn(h,vn(on.alpine,on.forest,N,u),he(60,180,g)*.6,h);const B=he(1.05,1.6,_+N*.3)*he(20,60,g);vn(h,vn(on.rock,on.rockBlue,he(120,280,g),u),B,h),vn(h,on.snow,he(250,300,g+N*30)*(1-he(1.1,1.6,_)),h);const U=1-he(.2,1.3,g+N*.4);vn(h,on.sand,U,h),g<-.1&&vn(on.bed,on.deep,he(.2,4,-g),h);const H=(x*r+A)*4;l.data[H]=h[0],l.data[H+1]=h[1],l.data[H+2]=h[2],l.data[H+3]=255;let G=he(.35,.9,g)*(1-he(.55,.95,_))*(1-he(110,170,g))*(1-B);G*=.75+.25*N;const V=he(.45,.8,ul(R*.012+40,L*.012)*.5+.5+N*.15)*G;c.data[H]=Pe(G)*255,c.data[H+1]=he(40,90,g)>.5?es.forest:es.meadow,c.data[H+2]=V*255,c.data[H+3]=255}o.putImageData(l,0,0);const d=document.createElement("canvas");d.width=d.height=r,d.getContext("2d").putImageData(c,0,0);const f=document.createElement("canvas");f.width=f.height=t;const p=f.getContext("2d");p.imageSmoothingEnabled=!0,p.drawImage(a,0,0,t,t);const S=document.createElement("canvas");S.width=S.height=t;const v=S.getContext("2d");v.imageSmoothingEnabled=!0,v.drawImage(d,0,0,t,t);const m=t/(fe*2),M=x=>(x+fe)*m;for(let x=0;x<1800;x++){const A=(s.rand()-.5)*fe*1.6,y=(s.rand()-.5)*fe*1.6;if(s.heightAt(A,y)>90||s.heightAt(A,y)<1)continue;const g=(6+s.rand()*18)*m;p.strokeStyle=s.rand()<.5?"rgba(190,230,90,0.10)":"rgba(30,90,30,0.10)",p.lineWidth=(2+s.rand()*4)*m,p.lineCap="round",p.beginPath(),p.moveTo(M(A),M(y)),p.lineTo(M(A)+g,M(y)+g*.2*(s.rand()-.5)),p.stroke()}for(const x of Tt.farms){const A=M(x.x0),y=M(x.z0),g=(x.x1-x.x0)*m,w=(x.z1-x.z0)*m;if(x.kind==="wheat"){const C=p.createLinearGradient(A,y,A+g,y+w);C.addColorStop(0,"#e9cf6a"),C.addColorStop(.5,"#d9b14a"),C.addColorStop(1,"#e4c45c"),p.fillStyle=C,p.fillRect(A,y,g,w),v.fillStyle=`rgb(255,${es.wheat},40)`,v.fillRect(A,y,g,w)}else if(x.kind==="veg"){p.fillStyle="#7a5b3a",p.fillRect(A,y,g,w),p.fillStyle="#4f9a34";for(let C=0;C<(x.x1-x.x0)/2.2;C++)p.fillRect(A+C*2.2*m+.4*m,y+1*m,1*m,w-2*m);v.fillStyle=`rgb(255,${es.veg},0)`,v.fillRect(A,y,g,w)}else if(x.kind==="paddy"){const C=(x.x1-x.x0)/x.cols,_=(x.z1-x.z0)/x.rows;for(let R=0;R<x.rows;R++)for(let L=0;L<x.cols;L++){const P=x.x0+L*C+.9,N=x.z0+R*_+.9;p.fillStyle="#6fa98f",p.fillRect(M(P),M(N),(C-1.8)*m,(_-1.8)*m),v.fillStyle=`rgb(255,${es.rice},0)`,v.fillRect(M(P),M(N),(C-1.8)*m,(_-1.8)*m)}p.strokeStyle="rgba(90,150,60,0.9)",p.lineWidth=1.6*m;for(let R=0;R<=x.cols;R++)p.beginPath(),p.moveTo(M(x.x0+R*C),M(x.z0)),p.lineTo(M(x.x0+R*C),M(x.z1)),p.stroke();for(let R=0;R<=x.rows;R++)p.beginPath(),p.moveTo(M(x.x0),M(x.z0+R*_)),p.lineTo(M(x.x1),M(x.z0+R*_)),p.stroke()}}{const x=p.createRadialGradient(M(Tt.plaza.x),M(Tt.plaza.z),0,M(Tt.plaza.x),M(Tt.plaza.z),(Tt.plaza.r+6)*m);x.addColorStop(0,"rgba(214,202,160,1)"),x.addColorStop(.8,"rgba(206,193,150,1)"),x.addColorStop(1,"rgba(206,193,150,0)"),p.fillStyle=x,p.beginPath(),p.arc(M(Tt.plaza.x),M(Tt.plaza.z),(Tt.plaza.r+6)*m,0,Math.PI*2),p.fill();const A=v.createRadialGradient(M(Tt.plaza.x),M(Tt.plaza.z),0,M(Tt.plaza.x),M(Tt.plaza.z),(Tt.plaza.r+4)*m);A.addColorStop(0,"rgba(0,0,0,1)"),A.addColorStop(.85,"rgba(0,0,0,1)"),A.addColorStop(1,"rgba(0,0,0,0)"),v.fillStyle=A,v.beginPath(),v.arc(M(Tt.plaza.x),M(Tt.plaza.z),(Tt.plaza.r+4)*m,0,Math.PI*2),v.fill();for(let y=0;y<140;y++){const g=s.rand()*Math.PI*2,w=Math.sqrt(s.rand())*Tt.plaza.r;p.fillStyle=s.rand()<.5?"rgba(170,160,130,0.55)":"rgba(230,220,185,0.6)",p.beginPath(),p.ellipse(M(Math.cos(g)*w),M(Math.sin(g)*w),(.4+s.rand()*.6)*m,(.3+s.rand()*.4)*m,s.rand()*3,0,Math.PI*2),p.fill()}}const b=(x,A,y,g)=>{x.lineCap="round",x.lineJoin="round",x.strokeStyle=g,x.lineWidth=y*m,x.beginPath(),A.forEach(([w,C],_)=>_?x.lineTo(M(w),M(C)):x.moveTo(M(w),M(C))),x.stroke()};for(const x of Tt.roads)b(p,x.pts,x.w*2+2.4,"rgba(170,190,110,0.45)"),b(p,x.pts,x.w*2+.6,"rgba(205,192,146,0.95)"),b(p,x.pts,x.w*2-.4,"rgba(222,212,168,1)"),x.w>2&&(b(p,x.pts,3.2,"rgba(190,176,132,0.7)"),b(p,x.pts,.9,"rgba(150,180,90,0.55)")),b(v,x.pts,x.w*2+1,"rgba(0,0,0,1)");return{color:f,ctx:p,mask:S,mctx:v,P:m,px:M}},e0=(s,t,e)=>{const{ctx:n,mctx:i,P:r,px:a}=s,o=-e.x/Math.max(.3,e.y),l=-e.z/Math.max(.3,e.y);for(const c of t.trees){const h=c.canopy*1.1,u=a(c.x+o*c.height*.35),d=a(c.z+l*c.height*.35),f=n.createRadialGradient(u,d,0,u,d,h*r);if(f.addColorStop(0,"rgba(20,60,30,0.42)"),f.addColorStop(1,"rgba(20,60,30,0)"),n.fillStyle=f,n.fillRect(u-h*r,d-h*r,h*2*r,h*2*r),c.kind==="cherry")for(let p=0;p<60;p++){const S=Math.random()*Math.PI*2,v=Math.sqrt(Math.random())*h*1.6;n.fillStyle=Math.random()<.5?"rgba(255,190,210,0.85)":"rgba(250,215,228,0.85)",n.beginPath(),n.arc(a(c.x+Math.cos(S)*v),a(c.z+Math.sin(S)*v),(.2+Math.random()*.25)*r,0,Math.PI*2),n.fill()}}for(const c of t.footprints)n.save(),n.translate(a(c.x+o*c.h*.3),a(c.z+l*c.h*.3)),n.rotate(-c.rot),n.fillStyle="rgba(30,50,30,0.35)",n.filter="blur(2px)",n.fillRect(-c.hw*r*1.15,-c.hd*r*1.15,c.hw*2.3*r,c.hd*2.3*r),n.restore(),i.save(),i.translate(a(c.x),a(c.z)),i.rotate(-c.rot),i.fillStyle="rgba(0,0,0,1)",i.fillRect(-c.hw*r-1,-c.hd*r-1,c.hw*2*r+2,c.hd*2*r+2),i.restore();n.filter="none"},fl=s=>{const{mask:t,P:e}=s,n=t.width,i=t.getContext("2d").getImageData(0,0,n,n).data;return(r,a)=>{const o=Pe(Math.floor((r+fe)*e),0,n-1),c=(Pe(Math.floor((a+fe)*e),0,n-1)*n+o)*4;return{grass:i[c]/255,kind:i[c+1],flowers:i[c+2]/255}}},ar=new O(.42,.62,-.66).normalize(),_e={uTime:{value:0},uWind:{value:new st(.6,.25)},uSunDir:{value:ar.clone()},uSunCol:{value:new Ht("#fff3d6")},uSkyCol:{value:new Ht("#d2e6ff")},uGroundCol:{value:new Ht("#a4b680")},uCloudOff:{value:new st(0,0)},uCloudCover:{value:.55},uWet:{value:0},uNoise:{value:null}},n0=(s=256)=>{const t=new Uint8Array(s*s*4),e=(a,o)=>{const l=new Float32Array(a*a);let c=o;for(let h=0;h<l.length;h++)c=c*16807%2147483647,l[h]=c/2147483647;return(h,u)=>{const d=Math.floor(h),f=Math.floor(u),p=h-d,S=u-f,v=y=>y*y*(3-2*y),m=(y,g)=>l[(g%a+a)%a*a+(y%a+a)%a],M=m(d,f),b=m(d+1,f),x=m(d,f+1),A=m(d+1,f+1);return M+(b-M)*v(p)+(x-M)*v(S)+(M-b-x+A)*v(p)*v(S)}},n=[4,8,16,32,64].map((a,o)=>({p:a,f:e(a,1234+o*77),amp:.5**o})),i=[6,12,24].map((a,o)=>({p:a,f:e(a,999+o*31),amp:.5**o}));for(let a=0;a<s;a++)for(let o=0;o<s;o++){let l=0,c=0;for(const f of n)l+=f.f(o/s*f.p,a/s*f.p)*f.amp,c+=f.amp;let h=0,u=0;for(const f of i)h+=f.f(o/s*f.p,a/s*f.p)*f.amp,u+=f.amp;const d=(a*s+o)*4;t[d]=l/c*255,t[d+1]=h/u*255,t[d+2]=n[4].f(o/s*64,a/s*64)*255,t[d+3]=255}const r=new Bi(t,s,s,1023);return r.wrapS=r.wrapT=1e3,r.magFilter=1006,r.minFilter=1008,r.generateMipmaps=!0,r.needsUpdate=!0,r},hn=`
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uGroundCol;
uniform vec2 uCloudOff;
uniform float uCloudCover;
uniform float uWet;
uniform sampler2D uNoise;

float cloudShadow(vec2 xz) {
    float v = texture2D(uNoise, xz * 0.0009 + uCloudOff).r;
    float s = smoothstep(0.52, 0.68, v) * uCloudCover;
    return 1.0 - s * 0.42;
}

// Soft two-tone light: lit and shaded, with a gentle edge, sky from above, grass from below.
vec3 paintLight(vec3 albedo, vec3 n, vec3 wp, float occlusion) {
    float ndl = dot(n, uSunDir);
    float lit = smoothstep(-0.05, 0.45, ndl) * cloudShadow(wp.xz);
    vec3 amb = mix(uGroundCol, uSkyCol, n.y * 0.5 + 0.5);
    vec3 c = albedo * (amb * 0.55 * occlusion + uSunCol * lit * 0.72);
    c = mix(c, c * vec3(0.78, 0.84, 0.95), uWet * 0.45);
    return c;
}
`,di=()=>Yl.clone(St.fog);let si=null;const i0=()=>{if(si)return si;const s=new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]);return si=new Bi(s,3,1,1023),si.minFilter=si.magFilter=1003,si.needsUpdate=!0,si},ae=(s,t={})=>new Hh({color:s,gradientMap:i0(),...t}),s0=`
varying vec3 vWorld;
varying vec3 vNormal;
varying float vSkirt;
attribute float skirt;
#include <fog_pars_vertex>
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vNormal = normal;
    vSkirt = skirt;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`,r0=`
uniform sampler2D uColorMap;
uniform float uHalf;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vSkirt;
${hn}
#include <fog_pars_fragment>
void main() {
    vec2 uv = (vWorld.xz + uHalf) / (2.0 * uHalf);
    vec3 albedo = texture2D(uColorMap, uv).rgb;
    // Brush grain: two scales of noise nudge the paint lighter and darker.
    float g1 = texture2D(uNoise, vWorld.xz * 0.045).b;
    float g2 = texture2D(uNoise, vWorld.xz * 0.0065).r;
    albedo *= 0.86 + g1 * 0.2 + (g2 - 0.5) * 0.18;
    vec3 n = normalize(vNormal);
    // Wet sand and mud at the water's edge.
    float edge = 1.0 - smoothstep(0.0, 0.7, vWorld.y);
    albedo *= 1.0 - edge * 0.22;
    vec3 c = paintLight(albedo, n, vWorld, 1.0);
    c *= 1.0 - vSkirt * 0.5;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`,a0=(s,t,e)=>{const{heights:n,side:i,step:r}=s,a=e.terrainSkip,o=Math.floor((i-1)/a)+1,l=o*o+o*4,c=new Float32Array(l*3),h=new Float32Array(l*3),u=new Float32Array(l),d={x:0,y:1,z:0};let f=0;for(let b=0;b<o;b++)for(let x=0;x<o;x++){const A=x*a,y=b*a,g=-fe+A*r,w=-fe+y*r;c[f*3]=g,c[f*3+1]=n[y*i+A],c[f*3+2]=w,s.normalAt(g,w,d),h[f*3]=d.x,h[f*3+1]=d.y,h[f*3+2]=d.z,f++}const p=[];for(let b=0;b<o-1;b++)for(let x=0;x<o-1;x++){const A=b*o+x,y=A+1,g=A+o,w=g+1;p.push(A,g,y,y,g,w)}[[...Array(o).keys()].map(b=>b),[...Array(o).keys()].map(b=>(o-1)*o+b),[...Array(o).keys()].map(b=>b*o),[...Array(o).keys()].map(b=>b*o+o-1)].forEach((b,x)=>{const A=f;b.forEach(y=>{c[f*3]=c[y*3],c[f*3+1]=c[y*3+1]-40,c[f*3+2]=c[y*3+2],h[f*3+1]=1,u[f]=1,f++});for(let y=0;y<o-1;y++){const g=b[y],w=b[y+1],C=A+y,_=A+y+1;x===0||x===3?p.push(g,w,C,w,_,C):p.push(g,C,w,w,C,_)}});const v=new be;v.setAttribute("position",new Xe(c,3)),v.setAttribute("normal",new Xe(h,3)),v.setAttribute("skirt",new Xe(u,1)),v.setIndex(p),v.computeBoundingSphere();const m=new Ve({uniforms:{..._e,...di(),uColorMap:{value:t},uHalf:{value:fe}},vertexShader:s0,fragmentShader:r0,fog:!0,side:2}),M=new Ut(v,m);return M.frustumCulled=!1,M},o0=`
varying vec3 vWorld;
varying vec3 vNormal;
#include <fog_pars_vertex>
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vNormal = normal;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`,l0=`
varying vec3 vWorld;
varying vec3 vNormal;
${hn}
#include <fog_pars_fragment>
void main() {
    vec3 n = normalize(vNormal);
    float slope = 1.0 - n.y;
    float h = vWorld.y;
    float g = texture2D(uNoise, vWorld.xz * 0.002).r;
    vec3 green = mix(vec3(0.045, 0.19, 0.045), vec3(0.10, 0.27, 0.10), g);
    vec3 rock = mix(vec3(0.20, 0.25, 0.32), vec3(0.30, 0.36, 0.46), g);
    vec3 albedo = mix(green, rock, smoothstep(0.45, 0.8, slope + (g - 0.5) * 0.3) * smoothstep(120.0, 380.0, h) * 0.8);
    albedo = mix(albedo, vec3(0.94, 0.96, 0.99), smoothstep(520.0, 640.0, h + g * 80.0) * (1.0 - smoothstep(0.55, 0.8, slope)));
    vec3 c = paintLight(albedo, n, vWorld, 1.0);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`,c0=(s,t)=>{const e=t.low?34:56,n=t.low?96:160,i=560,r=4200,a=[];for(let u=0;u<=e;u++){const d=u/e,f=i+(r-i)*d*d;for(let p=0;p<=n;p++){const S=p/n*Math.PI*2,v=Math.cos(S)*f,m=Math.sin(S)*f,M=Math.max(Math.abs(v),Math.abs(m))<fe-4;a.push(v,s.farHeight(v,m)-(M?12:0),m)}}const o=[];for(let u=0;u<e;u++)for(let d=0;d<n;d++){const f=u*(n+1)+d,p=f+1,S=f+n+1,v=S+1;o.push(f,p,S,p,v,S)}const l=new be;l.setAttribute("position",new Jt(a,3)),l.setIndex(o),l.computeVertexNormals();const c=new Ve({uniforms:{..._e,...di()},vertexShader:o0,fragmentShader:l0,fog:!0,side:2}),h=new Ut(l,c);return h.frustumCulled=!1,h},h0=`
varying vec3 vDir;
void main() {
    vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);
    vec4 p = projectionMatrix * viewMatrix * vec4((modelMatrix * vec4(position, 1.0)).xyz, 1.0);
    gl_Position = p.xyww;
}`,u0=`
uniform vec3 uSunDir;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform float uWet;
varying vec3 vDir;
void main() {
    vec3 d = normalize(vDir);
    float y = d.y;
    vec3 c = mix(uHorizon, uMid, smoothstep(-0.02, 0.22, y));
    c = mix(c, uTop, smoothstep(0.18, 0.85, y));
    // A brighter band just above the horizon, and the ground haze below it.
    c = mix(c, uHorizon * 1.05, (1.0 - smoothstep(0.0, 0.08, abs(y - 0.02))) * 0.5);
    c = mix(c, uHorizon * 0.95, smoothstep(0.0, -0.2, y));
    float s = max(dot(d, uSunDir), 0.0);
    c += vec3(1.0, 0.96, 0.85) * (pow(s, 6.0) * 0.18 + pow(s, 60.0) * 0.45);
    c = mix(c, vec3(1.0), smoothstep(0.9993, 0.99965, s));
    c = mix(c, mix(vec3(0.55, 0.6, 0.66), vec3(0.72, 0.76, 0.8), smoothstep(-0.1, 0.5, y)), uWet * 0.75);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
}`,Oe=(()=>{let s=11;return()=>(s=s*16807%2147483647,s/2147483647)})(),ns=(s,t,e)=>{const n=document.createElement("canvas");n.width=s,n.height=t;const i=n.getContext("2d"),r=[],a=t*.82,o=e?120:80;for(let u=0;u<o;u++){const d=Oe(),f=s*(.1+.8*d),p=e?Math.pow(Math.sin(Math.PI*d),.6):Math.pow(Math.sin(Math.PI*d),1.3),S=a-p*t*(e?.75:.5)*(.65+.35*Oe()),v=S+Math.pow(Oe(),1.6)*(a-S),m=t*(e?.055:.075)*(.5+Oe()*.9)*(.6+p*.7);r.push({x:f,y:v,r:m,top:(a-v)/(a-S+1)})}r.sort((u,d)=>d.y-u.y);const l=(u,d,f)=>{i.beginPath(),i.arc(u,d,Math.max(1,f),0,Math.PI*2),i.fill()};i.save(),i.beginPath(),i.rect(0,0,s,a+t*.02),i.clip(),i.fillStyle="#9ca8d9";for(const u of r)l(u.x,u.y+u.r*.1,u.r*1.08);i.fillStyle="#e4e8f8";for(const u of r)l(u.x-u.r*.14,u.y-u.r*.2,u.r*.92);i.fillStyle="#ffffff";for(const u of r)(u.top>.25||Oe()<.35)&&l(u.x-u.r*.3,u.y-u.r*.38,u.r*.68);const c=i.createLinearGradient(0,a-t*.12,0,a);c.addColorStop(0,"rgba(130,142,205,0)"),c.addColorStop(1,"rgba(120,132,200,0.55)"),i.globalCompositeOperation="source-atop",i.fillStyle=c,i.fillRect(0,0,s,t),i.restore();const h=new ai(n);return h.colorSpace=Be,h},d0=()=>{const t=document.createElement("canvas");t.width=t.height=512;const e=t.getContext("2d"),n=e.createRadialGradient(512/2,512/2,0,512/2,512/2,512/2);n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.06,"rgba(255,255,250,0.95)"),n.addColorStop(.15,"rgba(255,250,230,0.35)"),n.addColorStop(.5,"rgba(255,245,220,0.08)"),n.addColorStop(1,"rgba(255,245,220,0)"),e.fillStyle=n,e.fillRect(0,0,512,512),e.translate(512/2,512/2);for(let r=0;r<18;r++){e.rotate(Math.PI*2/18+Oe()*.2);const a=512*(.25+Oe()*.25),o=e.createLinearGradient(0,0,a,0);o.addColorStop(0,"rgba(255,252,240,0.18)"),o.addColorStop(1,"rgba(255,252,240,0)"),e.fillStyle=o,e.beginPath(),e.moveTo(0,-2),e.lineTo(a,-6-Oe()*8),e.lineTo(a,6+Oe()*8),e.lineTo(0,2),e.fill()}const i=new ai(t);return i.colorSpace=Be,i};class f0{constructor(t,e){this.group=new De,t.add(this.group),this.uniforms={uSunDir:_e.uSunDir,uWet:_e.uWet,uTop:{value:new Ht("#1a5ad8")},uMid:{value:new Ht("#3f95f0")},uHorizon:{value:new Ht("#bfe6ff")}};const n=new Ut(new nn(1,32,16),new Ve({uniforms:this.uniforms,vertexShader:h0,fragmentShader:u0,side:1,depthWrite:!1,depthTest:!1}));n.renderOrder=-10,n.frustumCulled=!1,n.scale.setScalar(5e3),this.dome=n,this.group.add(n);const i=new fo(new ma({map:d0(),transparent:!0,depthWrite:!1,blending:2,fog:!1}));i.scale.setScalar(1400),i.renderOrder=-9,this.sun=i,this.group.add(i);const r=[ns(1024,512,!1),ns(1024,512,!1),ns(1024,512,!1),ns(768,768,!0),ns(768,768,!0)];this.clouds=[];const a=(h,u,d,f,p,S,v)=>{const m=new ma({map:h,transparent:!0,depthWrite:!1,fog:!1,opacity:1}),M=new fo(m);M.scale.set(u,u/d,1),M.position.set(f,p,S),M.center.set(.5,.25),M.renderOrder=v?-8:2,M.userData={far:v,size:u},this.group.add(M),this.clouds.push(M)},o=e.low?26:44;for(let h=0;h<o;h++){const u=h/o*Math.PI*2+Oe()*.25,d=3e3+Oe()*900,f=Oe()<.3,p=f?1800+Oe()*1400:1600+Oe()*1800;a(r[f?3+h%2:h%3],p,f?1:2,Math.cos(u)*d,160+Oe()*520,Math.sin(u)*d,!0)}const l=e.low?22:40;for(let h=0;h<l;h++){const u=Oe()*Math.PI*2,d=150+Math.sqrt(Oe())*2200,f=160+Oe()*340;a(r[h%3],f,2,Math.cos(u)*d,300+Oe()*180,Math.sin(u)*d,!1)}this.cloudLayer=300;const c=new Ut(new Da(1500,70,8,96,Math.PI),new Ve({transparent:!0,depthWrite:!1,fog:!1,uniforms:{uOpacity:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} ",fragmentShader:`uniform float uOpacity; varying vec2 vUv;
                    vec3 hue(float h){ return clamp(abs(mod(h*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0); }
                    void main(){ float t = vUv.y; float band = smoothstep(0.0,0.2,t)*smoothstep(0.5,0.3,t);
                    vec3 c = hue(0.78 * (t / 0.5)); gl_FragColor = vec4(c, band * uOpacity * 0.35); }`}));c.renderOrder=-7,this.rainbow=c,this.group.add(c)}update(t,e,n){const i=e.position;this.dome.position.copy(i),this.sun.position.copy(i).addScaledVector(_e.uSunDir.value,4e3),this.sun.material.opacity=1-n.wet*.85;const r=_e.uWind.value.x*3.2,a=_e.uWind.value.y*3.2;for(const l of this.clouds){if(l.userData.far){l.position.x+=r*t*.4,l.position.z+=a*t*.4;const c=l.position.x,h=l.position.z,u=Math.hypot(c,h);if(u>4200||u<2600){const d=Math.atan2(h,c)+Math.PI;l.position.x=Math.cos(d)*3400,l.position.z=Math.sin(d)*3400}}else l.position.x+=r*t,l.position.z+=a*t,l.position.x>2400&&(l.position.x-=4800),l.position.x<-2400&&(l.position.x+=4800),l.position.z>2400&&(l.position.z-=4800),l.position.z<-2400&&(l.position.z+=4800);l.material.color.setScalar(1-n.wet*.38)}this.uniforms.uTop.value.set("#1a5ad8").lerp(new Ht("#6a7f99"),n.wet);const o=Math.atan2(-_e.uSunDir.value.x,-_e.uSunDir.value.z);this.rainbow.position.set(i.x-_e.uSunDir.value.x*3200,-250,i.z-_e.uSunDir.value.z*3200),this.rainbow.rotation.set(0,o,0),this.rainbow.material.uniforms.uOpacity.value=n.rainbow,this.rainbow.visible=n.rainbow>.01}}const p0=`
attribute vec2 aOffset;
attribute vec4 aRand;
uniform sampler2D uHeight;
uniform sampler2D uMask;
uniform float uHalf;
uniform float uSide;
uniform vec2 uCenter;
uniform float uRadius;
uniform vec4 uPush[3];
varying vec3 vColor;
varying float vY;
varying vec3 vWorld;
varying float vKind;
${hn}
#include <fog_pars_vertex>

float heightAt(vec2 xz) {
    vec2 g = clamp((xz + uHalf) / (2.0 * uHalf), 0.0, 1.0) * (uSide - 1.0);
    vec2 i = floor(g);
    vec2 f = g - i;
    ivec2 ii = ivec2(min(i, vec2(uSide - 2.0)));
    float a = texelFetch(uHeight, ii, 0).r;
    float b = texelFetch(uHeight, ii + ivec2(1, 0), 0).r;
    float c = texelFetch(uHeight, ii + ivec2(0, 1), 0).r;
    float d = texelFetch(uHeight, ii + ivec2(1, 1), 0).r;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
    vec2 origin = uCenter - uRadius;
    vec2 wp = origin + mod(aOffset - origin, 2.0 * uRadius);
    float dist = length(wp - uCenter);
    float fade = 1.0 - smoothstep(uRadius * 0.62, uRadius * 0.98, dist);

    vec4 m = texture2D(uMask, (wp + uHalf) / (2.0 * uHalf));
    float kind = m.g * 255.0;
    float ground = heightAt(wp);
    float alive = step(aRand.x, m.r) * step(0.25, ground);

    float patchN = texture2D(uNoise, wp * 0.012).g;
    float tall = smoothstep(0.35, 0.75, patchN);
    float hBlade = mix(0.4, 0.95, tall) * (0.65 + aRand.y * 0.7);
    float wBlade = 0.05 + aRand.z * 0.045;
    vec3 root = vec3(0.03, 0.15, 0.014);
    vec3 tip = mix(vec3(0.22, 0.52, 0.045), vec3(0.42, 0.66, 0.07), patchN);
    float stiff = 1.0;
    vKind = 0.0;
    if (kind > 225.0) {
        // Rice, in rows both ways.
        vec2 g = abs(fract(wp / vec2(0.6, 0.6)) - 0.5);
        alive = step(max(g.x, g.y), 0.3) * step(0.25, ground);
        hBlade = 0.55 + aRand.y * 0.2;
        wBlade = 0.05;
        root = vec3(0.07, 0.25, 0.04);
        tip = vec3(0.33, 0.72, 0.10);
        vKind = 3.0;
    } else if (kind > 190.0) {
        // Vegetables, in rows.
        float row = abs(fract((wp.x - 0.9) / 2.2) - 0.5) * 2.0;
        alive *= step(0.62, row);
        hBlade = 0.35 + aRand.y * 0.25;
        wBlade = 0.16;
        root = vec3(0.05, 0.19, 0.025);
        tip = vec3(0.21, 0.53, 0.07);
        stiff = 0.5;
        vKind = 2.0;
    } else if (kind > 130.0) {
        // Wheat.
        hBlade = 0.95 + aRand.y * 0.35;
        wBlade = 0.06;
        root = vec3(0.43, 0.25, 0.04);
        tip = vec3(0.87, 0.64, 0.19);
        vKind = 1.0;
    } else if (kind > 60.0) {
        hBlade *= 0.55;
        root = vec3(0.02, 0.08, 0.01);
        tip = vec3(0.10, 0.30, 0.04);
    }
    // Blades right in front of the camera bow out of the way, so they never fill the view.
    float nearCam = smoothstep(0.8, 4.0, length(wp - cameraPosition.xz));
    float scale = fade * alive * mix(nearCam, 1.0, step(4.0, cameraPosition.y - ground));

    float y = position.y;
    float ang = aRand.w * 6.2831;
    vec2 side = vec2(cos(ang), sin(ang));
    vec2 lean = vec2(-side.y, side.x) * (aRand.y - 0.5) * 0.5;

    float ws = length(uWind);
    vec2 wdir = uWind / max(ws, 0.0001);
    float wave = texture2D(uNoise, wp * 0.018 - uWind * uTime * 0.045).r;
    float sway = (0.12 + ws * 0.75) * (0.25 + wave * 1.5) + sin(uTime * (2.2 + aRand.z) + aRand.x * 6.2831 + dot(wp, wdir) * 0.35) * 0.07 * (0.4 + ws);
    vec2 bend = wdir * sway * stiff + lean;
    for (int i = 0; i < 3; i++) {
        vec2 d = wp - uPush[i].xy;
        float l = length(d);
        float k = (1.0 - smoothstep(uPush[i].z * 0.3, uPush[i].z, l)) * uPush[i].w;
        bend += d / (l + 0.001) * k * 1.4;
    }
    float curve = y * y;
    float width = wBlade * (1.0 - y * 0.85);
    if (vKind == 1.0) width = wBlade * (y > 0.72 ? 1.6 : 1.0 - y * 0.6);
    if (vKind == 2.0) width = wBlade * sin(3.1416 * clamp(y * 1.1, 0.0, 1.0)) * 1.4;
    float b2 = dot(bend, bend);
    vec3 p = vec3(wp.x, ground, wp.y);
    p.xz += side * position.x * width * scale;
    p.xz += bend * curve * hBlade * scale;
    p.y += y * hBlade * scale * (1.0 - 0.3 * min(b2, 1.0) * curve);

    vY = y;
    vWorld = p;
    vColor = mix(root, tip, smoothstep(0.0, 1.0, y));
    // A few blades go yellow, a few go dark.
    vColor *= 0.85 + aRand.z * 0.3;
    vec4 mvPosition = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`,m0=`
varying vec3 vColor;
varying float vY;
varying vec3 vWorld;
varying float vKind;
${hn}
#include <fog_pars_fragment>
void main() {
    // Grass is lit from above, glows a little when the sun is behind it, and is darker at the root.
    vec3 n = normalize(vec3(0.0, 1.0, 0.0) + uSunDir * 0.25);
    float occ = mix(0.55, 1.0, smoothstep(0.0, 0.6, vY));
    vec3 c = paintLight(vColor, n, vWorld, occ);
    c *= mix(0.72, 1.0, smoothstep(0.0, 0.45, vY));
    c += vColor * 0.12 * smoothstep(0.6, 1.0, vY) * cloudShadow(vWorld.xz);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`,g0=()=>{const t=[];for(let r=0;r<3;r++){const a=r/3;t.push(-.5,a,0,.5,a,0)}t.push(0,1,0);const e=[];for(let r=0;r<2;r++){const a=r*2;e.push(a,a+1,a+2,a+1,a+3,a+2)}const n=4;e.push(n,n+1,n+2);const i=new wr;return i.setAttribute("position",new Jt(t,3)),i.setIndex(e),i},v0=s=>{const t=new Bi(s.heights,s.side,s.side,1028,1015);return t.magFilter=t.minFilter=1003,t.needsUpdate=!0,t};class _0{constructor(t,e,n,i){const r=i.grass;this.radius=i.grassRadius;const a=g0(),o=new Float32Array(r*2),l=new Float32Array(r*4);let c=77;const h=()=>(c=c*16807%2147483647,c/2147483647);for(let d=0;d<r;d++)o[d*2]=h()*this.radius*2,o[d*2+1]=h()*this.radius*2,l[d*4]=h(),l[d*4+1]=h(),l[d*4+2]=h(),l[d*4+3]=h();a.setAttribute("aOffset",new Bn(o,2)),a.setAttribute("aRand",new Bn(l,4)),a.instanceCount=r,this.uniforms={..._e,...di(),uHeight:{value:t},uMask:{value:e},uHalf:{value:fe},uSide:{value:n.side},uCenter:{value:new st},uRadius:{value:this.radius},uPush:{value:[new xe(0,0,1,0),new xe(0,0,1,0),new xe(0,0,1,0)]}};const u=new Ve({uniforms:this.uniforms,vertexShader:p0,fragmentShader:m0,fog:!0,side:2});this.mesh=new Ut(a,u),this.mesh.frustumCulled=!1,this.full=r}setDensity(t){this.mesh.geometry.instanceCount=Math.max(1e3,Math.floor(this.full*t))}update(t,e){this.uniforms.uCenter.value.set(t.x,t.z);for(let n=0;n<3;n++){const i=e[n];i?this.uniforms.uPush.value[n].set(i.x,i.z,i.r,i.k):this.uniforms.uPush.value[n].w=0}}}const x0=`
attribute vec2 aOffset;
attribute vec4 aRand;
uniform sampler2D uHeight;
uniform sampler2D uMask;
uniform float uHalf;
uniform float uSide;
uniform vec2 uCenter;
uniform float uRadius;
varying vec2 vUv;
varying vec3 vWorld;
varying float vType;
${hn}
#include <fog_pars_vertex>
float heightAt(vec2 xz) {
    vec2 g = clamp((xz + uHalf) / (2.0 * uHalf), 0.0, 1.0) * (uSide - 1.0);
    vec2 i = floor(g); vec2 f = g - i; ivec2 ii = ivec2(min(i, vec2(uSide - 2.0)));
    float a = texelFetch(uHeight, ii, 0).r; float b = texelFetch(uHeight, ii + ivec2(1, 0), 0).r;
    float c = texelFetch(uHeight, ii + ivec2(0, 1), 0).r; float d = texelFetch(uHeight, ii + ivec2(1, 1), 0).r;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
void main() {
    vec2 origin = uCenter - uRadius;
    vec2 wp = origin + mod(aOffset - origin, 2.0 * uRadius);
    float fade = 1.0 - smoothstep(uRadius * 0.6, uRadius, length(wp - uCenter));
    vec4 m = texture2D(uMask, (wp + uHalf) / (2.0 * uHalf));
    float ground = heightAt(wp);
    float alive = step(aRand.x, m.b) * step(m.g * 255.0, 60.0) * step(0.3, ground) * fade;
    float sz = (0.16 + aRand.y * 0.12) * alive;
    float stem = 0.28 + aRand.z * 0.45;
    float ws = length(uWind);
    vec2 sway = uWind * (0.3 + 0.4 * sin(uTime * 2.0 + aRand.w * 30.0)) * 0.35;
    // Each flower head is a small card that turns to face you.
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(0.0, 1.0, 0.0);
    vec3 head = vec3(wp.x + sway.x, ground + stem * alive, wp.y + sway.y);
    vec3 p = head + camRight * position.x * sz + up * position.y * sz;
    vUv = position.xy + 0.5;
    vType = floor(aRand.w * 4.0);
    vWorld = p;
    vec4 mvPosition = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`,M0=`
uniform sampler2D uAtlas;
varying vec2 vUv;
varying vec3 vWorld;
varying float vType;
${hn}
#include <fog_pars_fragment>
void main() {
    vec2 uv = vec2((vUv.x + vType) / 4.0, vUv.y);
    vec4 t = texture2D(uAtlas, uv);
    if (t.a < 0.5) discard;
    vec3 c = paintLight(t.rgb, vec3(0.0, 1.0, 0.0), vWorld, 1.0) * 1.12;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`,y0=()=>{const t=document.createElement("canvas");t.width=256,t.height=64;const e=t.getContext("2d");[{petal:"#ffffff",mid:"#f5c623",n:12},{petal:"#ff9fc4",mid:"#ffe08a",n:6},{petal:"#ffd83a",mid:"#e48a12",n:8},{petal:"#c9b8ff",mid:"#fff3a0",n:5}].forEach((r,a)=>{const o=a*64+32,l=64/2;e.fillStyle=r.petal;for(let c=0;c<r.n;c++){const h=c/r.n*Math.PI*2;e.beginPath(),e.ellipse(o+Math.cos(h)*64*.22,l+Math.sin(h)*64*.22,64*.2,64*.09,h,0,Math.PI*2),e.fill()}e.fillStyle=r.mid,e.beginPath(),e.arc(o,l,64*.12,0,Math.PI*2),e.fill()});const i=new ai(t);return i.colorSpace=Be,i};class S0{constructor(t,e,n,i){const r=i.flowers,a=i.grassRadius*.85,o=new wr;o.setAttribute("position",new Jt([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),o.setIndex([0,1,2,0,2,3]);const l=new Float32Array(r*2),c=new Float32Array(r*4);let h=3141;const u=()=>(h=h*16807%2147483647,h/2147483647);for(let d=0;d<r;d++){l[d*2]=u()*a*2,l[d*2+1]=u()*a*2;for(let f=0;f<4;f++)c[d*4+f]=u()}o.setAttribute("aOffset",new Bn(l,2)),o.setAttribute("aRand",new Bn(c,4)),o.instanceCount=r,this.uniforms={..._e,...di(),uHeight:{value:t},uMask:{value:e},uHalf:{value:fe},uSide:{value:n.side},uCenter:{value:new st},uRadius:{value:a},uAtlas:{value:y0()}},this.mesh=new Ut(o,new Ve({uniforms:this.uniforms,vertexShader:x0,fragmentShader:M0,fog:!0})),this.mesh.frustumCulled=!1}update(t){this.uniforms.uCenter.value.set(t.x,t.z)}}const b0=`
varying vec3 vWorld;
uniform float uTimeW;
#include <fog_pars_vertex>
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    wp.y += sin(wp.x * 0.15 + uTimeW * 1.3) * 0.03 + sin(wp.z * 0.21 + uTimeW * 1.1) * 0.03;
    vWorld = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`,w0=`
uniform sampler2D uHeight;
uniform sampler2D uFlow;
uniform float uHalf;
uniform float uSide;
uniform float uLevel;
uniform float uPaddy;
varying vec3 vWorld;
${hn}
#include <fog_pars_fragment>
float heightAt(vec2 xz) {
    vec2 g = clamp((xz + uHalf) / (2.0 * uHalf), 0.0, 1.0) * (uSide - 1.0);
    vec2 i = floor(g); vec2 f = g - i; ivec2 ii = ivec2(min(i, vec2(uSide - 2.0)));
    float a = texelFetch(uHeight, ii, 0).r; float b = texelFetch(uHeight, ii + ivec2(1, 0), 0).r;
    float c = texelFetch(uHeight, ii + ivec2(0, 1), 0).r; float d = texelFetch(uHeight, ii + ivec2(1, 1), 0).r;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
void main() {
    float depth = uLevel - heightAt(vWorld.xz);
    if (uPaddy > 0.5) depth = 0.25;
    if (depth < -0.05) discard;
    vec2 flow = (texture2D(uFlow, (vWorld.xz + uHalf) / (2.0 * uHalf)).xy - 0.5) * 2.0;
    vec2 drift = flow * uTime * 0.9 + uWind * uTime * 0.25;
    float r1 = texture2D(uNoise, vWorld.xz * 0.11 - drift * 0.06).b;
    float r2 = texture2D(uNoise, vWorld.xz * 0.023 + drift.yx * 0.03).r;
    vec3 nrm = normalize(vec3((r1 - 0.5) * 0.6 + (r2 - 0.5) * 0.4, 1.0, (r2 - 0.5) * 0.6 - (r1 - 0.5) * 0.3));

    vec3 shallow = vec3(0.08, 0.64, 0.56);
    vec3 mid = vec3(0.023, 0.35, 0.67);
    vec3 deep = vec3(0.011, 0.115, 0.42);
    vec3 c = mix(shallow, mid, smoothstep(0.0, 1.6, depth));
    c = mix(c, deep, smoothstep(1.6, 6.0, depth));
    if (uPaddy > 0.5) c = vec3(0.10, 0.30, 0.22);

    vec3 view = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(view, nrm), 0.0), 3.0);
    vec3 sky = mix(vec3(0.25, 0.55, 0.95), vec3(0.7, 0.85, 1.0), 0.35);
    c = mix(c, sky, 0.06 + fres * 0.38);
    // Sun glints, with a hard edge, the way they are painted.
    vec3 h = normalize(uSunDir + view);
    float spec = pow(max(dot(nrm, h), 0.0), 220.0);
    c += vec3(1.0, 0.98, 0.9) * smoothstep(0.35, 0.6, spec) * 1.2 * cloudShadow(vWorld.xz);
    // Streaks of light along the current.
    float streak = smoothstep(0.78, 0.86, texture2D(uNoise, vWorld.xz * vec2(0.03, 0.03) - drift * 0.03).g);
    c += streak * 0.1 * length(flow);
    // Foam where it meets the shore.
    float foamN = texture2D(uNoise, vWorld.xz * 0.12 + vec2(uTime * 0.03, 0.0)).b;
    float foam = (1.0 - smoothstep(0.0, 0.35 + foamN * 0.25, depth)) * (uPaddy > 0.5 ? 0.0 : 1.0);
    c = mix(c, vec3(0.97, 0.99, 1.0), foam * 0.85);
    c *= cloudShadow(vWorld.xz) * 0.25 + 0.75;
    c = mix(c, c * vec3(0.8, 0.85, 0.95), uWet * 0.4);
    float alpha = uPaddy > 0.5 ? 0.55 : mix(0.72, 0.95, smoothstep(0.0, 2.5, depth));
    gl_FragColor = vec4(c, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`,E0=s=>{const e=new Uint8Array(262144);for(let i=0;i<256;i++)for(let r=0;r<256;r++){const a=-fe+(r+.5)/256*fe*2,o=-fe+(i+.5)/256*fe*2,{d:l,at:c}=s.distToRiver(a,o);let h=0,u=0;if(l<Tt.riverHalf+4){const f=Math.min(Math.floor(c),Tt.river.length-2),[p,S]=Tt.river[f],[v,m]=Tt.river[f+1],M=Math.hypot(v-p,m-S),b=1-Math.min(1,l/(Tt.riverHalf+4));h=(v-p)/M*b,u=(m-S)/M*b}const d=(i*256+r)*4;e[d]=(h*.5+.5)*255,e[d+1]=(u*.5+.5)*255,e[d+3]=255}const n=new Bi(e,256,256,1023);return n.magFilter=n.minFilter=1006,n.needsUpdate=!0,n};class T0{constructor(t,e){this.uniforms={..._e,...di(),uTimeW:_e.uTime,uHeight:{value:e},uFlow:{value:E0(t)},uHalf:{value:fe},uSide:{value:t.side},uLevel:{value:Se},uPaddy:{value:0}};const n=new Ve({uniforms:this.uniforms,vertexShader:b0,fragmentShader:w0,fog:!0,transparent:!0,depthWrite:!1}),i=new En(fe*2,fe*2,200,200);i.rotateX(-Math.PI/2),this.mesh=new Ut(i,n),this.mesh.position.y=Se,this.mesh.renderOrder=1,this.mesh.frustumCulled=!1;const r=n.clone();r.uniforms={...this.uniforms,uPaddy:{value:1}};const a=[];for(const o of Tt.farms){if(o.kind!=="paddy")continue;const l=(o.x1-o.x0)/o.cols,c=(o.z1-o.z0)/o.rows;for(let h=0;h<o.rows;h++)for(let u=0;u<o.cols;u++){const d=new En(l-1.8,c-1.8,4,4);d.rotateX(-Math.PI/2);const f=o.x0+u*l+l/2,p=o.z0+h*c+c/2;d.translate(f,mc(o,f,p)+.12,p),a.push(d)}}if(this.paddyMesh=null,a.length){const o=A0(a);this.paddyMesh=new Ut(o,r),this.paddyMesh.renderOrder=1}}}const A0=s=>{const t={},e=Object.keys(s[0].attributes);for(const a of e)t[a]=[];const n=[];let i=0;for(const a of s){for(const l of e)t[l].push(...a.attributes[l].array);const o=a.index?a.index.array:[...Array(a.attributes.position.count).keys()];for(const l of o)n.push(l+i);i+=a.attributes.position.count}const r=new be;for(const a of e)r.setAttribute(a,new Jt(t[a],s[0].attributes[a].itemSize));return r.setIndex(n),r},{fbm:R0,noise:_c}=Ar(5150),C0=`
attribute float aSway;
attribute vec3 color;
varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float vSway;
${hn}
#include <fog_pars_vertex>
void main() {
    vec4 local = vec4(position, 1.0);
    vec4 wp = modelMatrix * instanceMatrix * local;
    float phase = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.11;
    float ws = length(uWind);
    vec2 gust = uWind * (0.5 + 0.5 * texture2D(uNoise, wp.xz * 0.004 - uWind * uTime * 0.02).r);
    float s = aSway * aSway;
    wp.xz += (gust * 0.9 + vec2(sin(uTime * 1.7 + phase), cos(uTime * 1.3 + phase)) * 0.12 * (0.3 + ws)) * s;
    vWorld = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix * instanceMatrix) * normal);
    vColor = color;
    #ifdef USE_INSTANCING_COLOR
        vColor *= instanceColor;
    #endif
    vSway = aSway;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`,P0=`
varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float vSway;
${hn}
#include <fog_pars_fragment>
void main() {
    vec3 n = normalize(vNormalW);
    float grain = texture2D(uNoise, vWorld.xz * 0.35 + vWorld.y * 0.21).b;
    vec3 albedo = vColor * (0.88 + grain * 0.24);
    vec3 c = paintLight(albedo, n, vWorld, mix(0.75, 1.0, vSway));
    // Light through the leaves at the edges.
    vec3 view = normalize(cameraPosition - vWorld);
    float rim = pow(1.0 - max(dot(view, n), 0.0), 2.5);
    c += albedo * rim * 0.18 * uSunCol;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;let ca=null;const L0=()=>(ca||(ca=new Ve({uniforms:{..._e,...di()},vertexShader:C0,fragmentShader:P0,fog:!0})),ca),gs=s=>{const t=[],e=[],n=[],i=[],r=[];let a=0;for(const{geo:l,color:c,swayOf:h}of s){const u=(l.index,l),d=u.attributes.position,f=u.attributes.normal,p=new Ht(c);for(let v=0;v<d.count;v++){t.push(d.getX(v),d.getY(v),d.getZ(v)),e.push(f.getX(v),f.getY(v),f.getZ(v));const m=.9+Math.random()*.2;n.push(p.r*m,p.g*m,p.b*m),i.push(h(d.getY(v)))}const S=u.index?u.index.array:[...Array(d.count).keys()];for(const v of S)r.push(v+a);a+=d.count}const o=new be;return o.setAttribute("position",new Jt(t,3)),o.setAttribute("normal",new Jt(e,3)),o.setAttribute("color",new Jt(n,3)),o.setAttribute("aSway",new Jt(i,1)),o.setIndex(r),o.computeBoundingSphere(),o},Ii=(s,t,e,n,i,r=1)=>{const a=new br(s,r),o=a.attributes.position,l=a.attributes.normal,c=An(i),h=[0,1,2].map(()=>new O(c()-.5,c()-.5,c()-.5).normalize()),u=new O;for(let d=0;d<o.count;d++){u.set(o.getX(d),o.getY(d),o.getZ(d));const f=u.clone().normalize();let p=1;for(const S of h)p+=Math.max(0,f.dot(S))**3*.25;p*=.92+.08*_c(u.x*3+i,u.y*3+u.z*3),f.y<0&&(p*=1+f.y*.35),o.setXYZ(d,t+u.x*p,e+u.y*p,n+u.z*p),l.setXYZ(d,f.x,f.y*.8+.2,f.z)}return a.toNonIndexed,a},_r=(s,t,e,n=0)=>{const i=new ln(e,t,s,6,3);i.translate(0,s/2,0);const r=i.attributes.position;for(let a=0;a<r.count;a++){const o=r.getY(a)/s;r.setX(a,r.getX(a)+n*o*o)}return i.computeVertexNormals(),i},D0=(s,t)=>{const e=An(s),n=3.2,i=[{geo:_r(n+.6,.32,.18,.2),color:"#6b4a2f",swayOf:a=>Math.min(1,a/6)*.3}];return[[0,n+1.6,0,2.3],[1.3,n+1,.4,1.6],[-1.2,n+1.2,-.3,1.7],[.2,n+2.8,-.4,1.6],[-.3,n+.9,1.2,1.4]].forEach(([a,o,l,c],h)=>{i.push({geo:Ii(c*(.85+e()*.3),a,o,l,s*10+h),color:t,swayOf:u=>Math.min(1,u/7)})}),gs(i)},N0=s=>{const t=An(s),e=[{geo:_r(2.2,.28,.2),color:"#5a3d28",swayOf:()=>0}];for(let n=0;n<4;n++){const i=2.3-n*.48+t()*.2,r=new zi(i,3.2,7,2);r.translate(0,2.6+n*1.75,0);const a=r.attributes.position;for(let o=0;o<a.count;o++){const l=Math.atan2(a.getZ(o),a.getX(o)),c=1+Math.sin(l*5+n)*.08;a.setX(o,a.getX(o)*c),a.setZ(o,a.getZ(o)*c)}r.computeVertexNormals(),e.push({geo:r,color:n%2?"#2d6a3a":"#2a5f35",swayOf:o=>Math.min(1,o/10)})}return gs(e)},I0=s=>{const t=An(s),e=[{geo:_r(2.6,.34,.22,.6),color:"#4d3326",swayOf:()=>0},{geo:_r(2,.16,.1,-.8).translate(.3,2.2,0),color:"#4d3326",swayOf:()=>.1}],n=["#ff9ec0","#ffb0cc","#ffc4d8","#f78fb5","#ffd6e4"];e.push({geo:Ii(2.1,0,4.1,0,s*7,2),color:n[0],swayOf:i=>Math.min(1,i/6)});for(let i=0;i<16;i++){const r=t()*Math.PI*2,a=1.2+t()*1.9,o=Math.cos(r)*a,l=Math.sin(r)*a,c=3.4+(1-a/3.2)*1.8+t()*.7;e.push({geo:Ii(.75+t()*.6,o,c,l,s*7+i+1,2),color:n[i%n.length],swayOf:h=>Math.min(1,h/6)})}return gs(e)},F0=s=>gs([{geo:Ii(.9,0,.6,0,s),color:"#3f8a2f",swayOf:t=>Math.min(1,t)*.4},{geo:Ii(.7,.7,.45,.2,s+1),color:"#4b9a35",swayOf:t=>Math.min(1,t)*.4},{geo:Ii(.6,-.6,.4,-.2,s+2),color:"#367d2a",swayOf:t=>Math.min(1,t)*.4}]),U0=s=>{const t=new br(1,1),e=t.attributes.position,n=An(s);for(let i=0;i<e.count;i++){const r=.8+n()*.35;e.setXYZ(i,e.getX(i)*r*1.2,Math.max(-.3,e.getY(i))*r*.75,e.getZ(i)*r)}return t.computeVertexNormals(),gs([{geo:t,color:"#8d9497",swayOf:()=>0}])},O0=(s,t,e,n)=>{const i=An(808),r=[],a=[],o=[],l={x:0,y:1,z:0},c=(m,M,b)=>{const x=s.roadDist(m,M);return x.d<x.w+b},h=(m,M,b)=>!e.blocked(m,M,b,s.heightAt(m,M)),u=[],d=(m,M,b,x,A=0)=>{for(let y=0;y<x;y++){const g=A+y/x*Math.PI*2;u.push([m+Math.cos(g)*b,M+Math.sin(g)*b])}};d(Tt.ponds[0].x,Tt.ponds[0].z,Tt.ponds[0].r+6,6,.3),d(Tt.plaza.x,Tt.plaza.z,Tt.plaza.r+3,5,.6),d(Tt.shrine.x,Tt.shrine.z,13,5,.2);for(const m of[Tt.roads[2]])m.pts.forEach(([M,b],x)=>{x%1===0&&x>0&&u.push([M+5,b+2],[M-5,b-2])});for(const m of Tt.bridges)u.push([m.x+m.ax*20+6,m.z+m.az*20+4],[m.x-m.ax*20-5,m.z-m.az*20+6],[m.x+m.ax*22-6,m.z+m.az*22-7]);for(let m=-400;m<400;m+=55){const M=Tt.river[Math.round((m+900)/15)][0];u.push([M+Tt.riverHalf+9,m+i()*10],[M-Tt.riverHalf-9,m+20+i()*10])}for(const[m,M]of u){const b=s.heightAt(m,M);b<.6||c(m,M,2.5)||!h(m,M,2.5)||r.push({kind:"cherry",x:m,z:M,y:b,s:.9+i()*.35,rot:i()*6.28,height:6,canopy:3.6})}const f=7;for(let m=-fe+20;m<fe-20;m+=f)for(let M=-fe+20;M<fe-20;M+=f){const b=M+(i()-.5)*f*.9,x=m+(i()-.5)*f*.9,A=Math.hypot(b,x),y=s.heightAt(b,x);if(y<.9||(s.normalAt(b,x,l),l.y<.72))continue;const g=t(b,x);if(g.kind>=130)continue;const w=R0(b*.006,x*.006,3);let C;if(A<330?C=he(.22,.48,w)*.85+.012:C=he(-.2,.15,w)*(1-he(170,240,y))*.9,A<330&&g.grass<.25)continue;if(i()>C){A<420&&i()<.06&&!c(b,x,1.5)&&g.kind<130?a.push({x:b,z:x,y,s:.6+i()*.8,rot:i()*6.28}):i()<.012+(A>330?.02:0)&&o.push({x:b,z:x,y,s:.5+i()*(A>330?2.8:1.4),rot:i()*6.28});continue}if(c(b,x,3)||!h(b,x,2))continue;const _=y>55+_c(b*.01,x*.01)*30||A>360&&i()<.45;r.push({kind:_?"cedar":"broad",x:b,z:x,y,s:_?1+i()*.7:.75+i()*.6,rot:i()*6.28,height:_?10:7,canopy:_?2.4:3.2,variant:Math.floor(i()*3)})}const p=n.trees;let S=r;const v=r.filter(m=>m.kind!=="cherry");if(v.length>p){const m=p/v.length,M=b=>{const x=Math.sin(b.x*12.9898+b.z*78.233)*43758.5453;return x-Math.floor(x)};S=r.filter(b=>b.kind==="cherry"||M(b)<m)}for(const m of S)Math.hypot(m.x,m.z)<uc+20&&e.circle(m.x,m.z,.45*m.s,m.y-1,m.y+m.height*m.s,"tree"),m.height*=m.s,m.canopy*=m.s;for(const m of o)m.s>.9&&e.circle(m.x,m.z,m.s*.95,m.y-1,m.y+m.s*.7,"rock");return{trees:S,bushes:a.slice(0,n.bushes),rocks:o}},B0=s=>{const t=new De,e=L0(),n=new qe,i=["#4f9e34","#3f8f30","#5aa83a"],r=(o,l,c)=>{if(!l.length)return null;const h=new th(o,e,l.length),u=new Ht;return l.forEach((d,f)=>{n.position.set(d.x,d.y-.15,d.z),n.rotation.set(0,d.rot,0),n.scale.setScalar(d.s),n.updateMatrix(),h.setMatrixAt(f,n.matrix),c&&h.setColorAt(f,c(d,u))}),h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0),h.computeBoundingSphere(),t.add(h),h},a=(o,l)=>l.setHSL(0,0,.88+(Math.sin(o.x*3.1+o.z)+1)/2*.24);for(let o=0;o<3;o++)r(D0(11+o,i[o]),s.trees.filter(l=>l.kind==="broad"&&l.variant===o),a);return r(N0(31),s.trees.filter(o=>o.kind==="cedar"),a),r(I0(51),s.trees.filter(o=>o.kind==="cherry"),a),r(F0(71),s.bushes,a),r(U0(91),s.rocks,null),t};function z0(s,t=!1){const e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new be;l.morphTargetsRelative=o;let c=0;for(let h=0;h<s.length;++h){const u=s[h];let d=0,f=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in u.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==s[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(u.morphAttributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(e){let h=0;const u=[];for(let d=0;d<s.length;++d){const f=s[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=s[d].attributes.position.count}l.setIndex(u)}for(const h in r){const u=pl(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in a){const u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){const f=[];for(let S=0;S<a[h].length;++S)f.push(a[h][S][d]);const p=pl(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function pl(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){const h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const u=h.isInterleavedBufferAttribute?1015:h.gpuType;if(i===-1&&(i=u),i!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}const a=new t(r),o=new Xe(a,e,n);let l=0;for(let c=0;c<s.length;++c){const h=s[c];if(h.isInterleavedBufferAttribute){const u=l/e;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<e;p++){const S=h.getComponent(d,p);o.setComponent(d+u,p,S)}}else a.set(h.array,l);l+=h.count*e}return i!==void 0&&(o.gpuType=i),o}const k0=new Float64Array(1);new Int32Array(k0.buffer);const wt={plaster:"#efe6d2",plasterWarm:"#f3e1c2",wood:"#7a5234",woodDark:"#4e3423",woodLight:"#a77a4f",stone:"#9a9a92",stoneDark:"#77776f",thatch:"#b8955a",thatchDark:"#94743f",tile:"#4f5f72",tileDark:"#3b4858",red:"#d1402f",redDark:"#a72f22",black:"#2b2b2e",paper:"#fbf6e8",white:"#f5f5f2",metal:"#a6adb4",blue:"#3a6fb0"};class G0{constructor(){this.parts=new Map}add(t,e,n){const i=e.index?e.toNonIndexed():e.clone();n&&i.applyMatrix4(n),i.attributes.normal||i.computeVertexNormals();for(const r of Object.keys(i.attributes))r!=="position"&&r!=="normal"&&i.deleteAttribute(r);this.parts.has(t)||this.parts.set(t,[]),this.parts.get(t).push(i)}build(){const t=new De;for(const[e,n]of this.parts){const i=z0(n,!1),r=new Ut(i,ae(e));t.add(r)}return t}}const H0=new ge,ml=new ci,gl=new Kn,vl=new O,_l=new O,Ft=(s,t,e,n=0,i=1,r=1,a=1,o=0,l=0)=>(gl.set(o,n,l,"YXZ"),ml.setFromEuler(gl),vl.set(s,t,e),_l.set(i,r,a),H0.clone().compose(vl,ml,_l)),kt=(s,t,e)=>new Te(s,t,e),He=(s,t,e,n=8)=>new ln(t,s,e,n),or=(s,t,e,n=.25)=>{const i=s/2,r=t/2,a=new La;a.moveTo(-r,0),a.lineTo(0,e),a.lineTo(r,0),a.lineTo(r-n,0),a.lineTo(0,e-n*1.2),a.lineTo(-r+n,0),a.closePath();const o=new Sr(a,{depth:s,bevelEnabled:!1});return o.translate(0,0,-i),o.rotateY(Math.PI/2),o},V0=(s,t,e)=>{const n=new ln(.2,1,1,4,1);return n.rotateY(Math.PI/4),n.translate(0,.5,0),n.scale(s*.72,e,t*.72),n};let lr="Nanum Pen Script";const W0=s=>{lr=s},xc=(s,t,e,n="#f6ecd4")=>{const i=s.getContext("2d"),r=s.width,a=s.height;i.clearRect(0,0,r,a),i.fillStyle=n,i.fillRect(0,0,r,a);for(let l=0;l<26;l++){i.strokeStyle=`rgba(120,80,40,${.04+Math.random()*.05})`,i.lineWidth=1+Math.random()*2,i.beginPath();const c=Math.random()*a;i.moveTo(0,c),i.bezierCurveTo(r*.3,c+6,r*.6,c-6,r,c+Math.random()*6),i.stroke()}i.strokeStyle="#5c3b22",i.lineWidth=10,i.strokeRect(5,5,r-10,a-10),i.fillStyle="#2b1d14",i.textAlign="center",i.textBaseline="middle";let o=a*.42;for(i.font=`${o}px "${lr}", cursive`;i.measureText(t).width>r*.86&&o>12;)o-=2,i.font=`${o}px "${lr}", cursive`;i.fillText(t,r/2,e?a*.42:a/2),e&&(i.fillStyle="#7a3b22",i.font=`${a*.2}px "${lr}", cursive`,i.fillText(e,r/2,a*.76))},ha=(s,t,e=2.6,n=1,i)=>{const r=document.createElement("canvas");r.width=512,r.height=Math.round(512*(n/e)),xc(r,s,t,i);const a=new ai(r);a.colorSpace=Be,a.anisotropy=4;const o=new Ut(new En(e,n),new yr({map:a,side:2,toneMapped:!1}));return o.userData.canvas=r,o.userData.texture=a,o},X0=(s,t,e,n,i,r)=>{const a=An(r.seed||1),o=r.w||8,l=r.d||6,c=r.wallH||2.8,h=Ft(t,e,n,i),u=(f,p,S,v,m,M=0,b=1,x=1,A=1,y=0,g=0)=>s.add(f,p,h.clone().multiply(Ft(S,v,m,M,b,x,A,y,g)));u(wt.stoneDark,kt(o+.4,1.4,l+.4),0,-.3,0),u(r.wall||wt.plaster,kt(o,c,l),0,.4+c/2,0);for(const f of[-1,1])for(const p of[-1,1])u(wt.woodDark,kt(.28,c+.1,.28),f*o/2,.4+c/2,p*l/2);u(wt.woodDark,kt(o+.1,.24,l+.1),0,.4+c-.1,0),u(wt.woodDark,kt(o+.1,.2,l+.1),0,.45,0);for(let f=1;f<3;f++)u(wt.woodDark,kt(.18,c,.05),-o/2+o*f/3,.4+c/2,l/2+.02);u(wt.paper,kt(o*.22,c*.42,.06),-o*.3,.4+c*.58,l/2+.03),u(wt.paper,kt(o*.22,c*.42,.06),o*.3,.4+c*.58,l/2+.03),u(wt.woodLight,kt(o*.18,c*.78,.08),0,.4+c*.39,l/2+.04),u(wt.paper,kt(.06,c*.4,l*.3),o/2+.03,.4+c*.6,0),u(wt.paper,kt(.06,c*.4,l*.3),-o/2-.03,.4+c*.6,0),u(wt.woodLight,kt(o+.6,.16,1.3),0,.55,l/2+.7);for(const f of[-1,1])u(wt.woodDark,kt(.16,c,.16),f*(o+.4)/2,.4+c/2,l/2+1.25);const d=.4+c;if(r.roof==="thatch")u(wt.thatch,V0(o+2.2,l+2.4,3.4),0,d-.25,0),u(wt.thatchDark,kt(o*.7,.5,.9),0,d+3,0),u(wt.woodDark,kt(o*.72,.18,1.1),0,d+3.3,0);else{u(r.roofColor||wt.tile,or(o+1.8,l+2.4,2.3,.3),0,d,0),u(wt.tileDark,kt(o+2,.35,.5),0,d+2.15,0);for(const f of[-1,1])u(wt.tileDark,kt(.4,.5,.5),f*(o+2)/2,d+2.3,0,0,1,1,1,0,f*.35)}if(a()<.7&&u(wt.wood,He(.38,.42,.9,10),o/2-.4,.75,l/2+1.9),a()<.6)for(let f=0;f<4;f++)u(wt.woodLight,He(.12,.12,1.4,6),-o/2+.3,.3+f*.22,l/2+1.8,0,1,1,1,0,Math.PI/2);return{hw:o/2+.4,hd:l/2+1.4,h:c+4}},q0=(s,t,e,n,i,r=1)=>{const a=Ft(t,e,n,i,r,r,r),o=(l,c,h,u,d,f=0,p=1,S=1,v=1,m=0,M=0)=>s.add(l,c,a.clone().multiply(Ft(h,u,d,f,p,S,v,m,M)));for(const l of[-1,1])o(wt.red,He(.3,.26,5.2,12),l*2.2,2.6,0,0,1,1,1,0,-l*.04),o(wt.black,He(.36,.36,.5,12),l*2.2,.25,0);o(wt.red,kt(5.6,.35,.4),0,4,0),o(wt.red,kt(6.6,.4,.55),0,5,0),o(wt.black,kt(5,.38,.75),0,5.4,0);for(const l of[-1,1])o(wt.black,kt(1.4,.38,.75),l*3.1,5.5,0,0,1,1,1,0,l*.16);return o(wt.red,kt(.4,1,.3),0,4.5,0),2.2*r},Y0=(s,t,e,n,i=0,r=1)=>{const a=Ft(t,e,n,i,r,r,r),o=(l,c,h=wt.stone)=>s.add(h,l,a.clone().multiply(Ft(0,c,0)));o(kt(.9,.3,.9),.15),o(He(.22,.22,.9,8),.75),o(kt(.8,.2,.8),1.3),o(kt(.6,.55,.6),1.65,wt.stoneDark),o(new zi(.75,.5,4).rotateY(Math.PI/4),2.15),o(new nn(.14,8,6),2.45)},K0=(s,t,e,n)=>{const i=new G0,r=new De,a=[],o=[],l=[],c=[],h=An(2024),u=(_,R)=>s.heightAt(_,R),d=(_,R,L,P,N)=>{const I=u(_,R),B=X0(i,_,I,R,L,P);if(t.box(_,R,B.hw-.3,B.hd-.9,L,I-2,I+B.h,"house"),o.push({x:_,z:R,hw:B.hw,hd:B.hd,rot:L,h:B.h}),N){const U=_+Math.sin(L)*(B.hd+1.4),H=R+Math.cos(L)*(B.hd+1.4);a.push({...N,x:U,z:H,y:u(U,H),r:3.6,hx:_,hz:R})}return{x:_,z:R,y:I,rot:L,f:B}},f=(_,R,L,P)=>Math.atan2(L-_,P-R),p=d(-34,20,f(-34,20,0,0),{w:9,d:7,roof:"thatch",seed:3},{id:"home",kind:"about",label:"Shubhanshu’s house",verb:"Read about Shubhanshu"});{const _=ha("Shubhanshu","software engineer",2.4,.9);_.position.set(p.x+Math.sin(p.rot)*5.1,p.y+3.25,p.z+Math.cos(p.rot)*5.1),_.rotation.y=p.rot,r.add(_)}[[-38,-12,"tile"],[-18,42,"thatch"],[24,34,"tile"],[34,8,"thatch"],[-20,-40,"tile"],[160,8,"thatch"],[205,165,"thatch"],[-95,-95,"thatch"],[112,-110,"tile"],[222,-100,"tile"],[-200,280,"thatch"],[-250,-60,"tile"]].forEach(([_,R,L],P)=>{d(_,R,f(_,R,_*.6,R*.6)+(h()-.5)*.3,{w:7+h()*2.5,d:5.5+h()*1.5,roof:L,seed:10+P,wall:P%3?wt.plaster:wt.plasterWarm,roofColor:P%4===1?"#5c4a44":wt.tile})});const v=Tt.roads[0].pts.slice(8),m=_=>{for(let B=0;B<v.length-1;B++){const[U,H]=v[B],[G,V]=v[B+1],Z=Math.hypot(G-U,V-H);if(_<=Z)return{x:U+(G-U)*_/Z,z:H+(V-H)*_/Z,dx:(G-U)/Z,dz:(V-H)/Z};_-=Z}const[R,L]=v[v.length-2],[P,N]=v[v.length-1],I=Math.hypot(P-R,N-L);return{x:P,z:N,dx:(P-R)/I,dz:(N-L)/I}},M=[],b=Math.min(e.length,6);for(let _=0;_<b;_++){const R=m(44+_*19),L=_%2?1:-1,P=R.x-R.dz*12*L,N=R.z+R.dx*12*L,I=f(P,N,R.x,R.z),B=e[_],U=d(P,N,I,{w:8.5,d:6.5,roof:_%2?"tile":"thatch",seed:40+_,roofColor:["#4f5f72","#6b4f44","#4a6a5a"][_%3]},{id:`project:${B.k}`,kind:"project",key:B.k,label:B.title,verb:"Look inside"}),H=ha(B.title,B.kicker||"workshop",3.2,1.1),G=Math.sin(I),V=Math.cos(I);H.position.set(P+G*5,U.y+3.3,N+V*5),H.rotation.y=I,r.add(H),c.push(H);const Z=new Ut(new En(1.8,1,3,1),ae(["#3a6fb0","#c2452f","#2f7d5b","#7b4fa8","#c08a2b","#2f6f8f"][_%6],{side:2}));Z.position.set(P+G*3.42,U.y+2.55,N+V*3.42),Z.rotation.y=I,r.add(Z),M.push({...U,project:B})}{const _=u(8,-8),R=Ft(8,_,-8,f(8,-8,0,0)),L=(I,B,U)=>i.add(I,B,R.clone().multiply(U));L(wt.woodDark,kt(.25,2.6,.25),Ft(-1.6,1.3,0)),L(wt.woodDark,kt(.25,2.6,.25),Ft(1.6,1.3,0)),L(wt.wood,kt(3.6,1.8,.16),Ft(0,1.6,0)),L(wt.tileDark,or(4.2,1,.45,.12),Ft(0,2.6,0));for(let I=0;I<5;I++)L(I%2?wt.paper:"#f3e3b0",kt(.6,.75,.03),Ft(-1.25+I*.62,1.55+I%2*.18,.1,0,1,1,1,0,(h()-.5)*.15));t.box(8,-8,1.9,.4,f(8,-8,0,0),_-1,_+3,"board");const P=8-8/Math.hypot(8,8)*2.4,N=-8+8/Math.hypot(8,8)*2.4;a.push({id:"board",kind:"experience",label:"Village notice board",verb:"Read the notice board",x:P,z:N,y:_,r:3.4,hx:8,hz:-8})}{const L=u(13,15),P=f(13,15,0,0),N=Ft(13,L,15,P),I=(B,U,H)=>i.add(B,U,N.clone().multiply(H));I(wt.red,He(.38,.38,1.3,16),Ft(0,.65,0)),I(wt.redDark,new nn(.4,16,8,0,Math.PI*2,0,Math.PI/2),Ft(0,1.3,0)),I(wt.black,kt(.5,.06,.1),Ft(0,1,.36)),I(wt.stoneDark,kt(.9,.12,.9),Ft(0,.06,0)),t.circle(13,15,.5,L-1,L+1.7,"post"),a.push({id:"post",kind:"contact",label:"Post box",verb:"Write to Shubhanshu",x:13-Math.sin(P)*-1.8,z:15-Math.cos(P)*-1.8,y:L,r:3,hx:13,hz:15})}{const L=u(-14,-17),P=f(-14,-17,0,0),N=Ft(-14,L,-17,P),I=(U,H,G)=>i.add(U,H,N.clone().multiply(G));I(wt.white,kt(1.1,1.9,.8),Ft(0,.95,0)),I(wt.blue,kt(1,.5,.05),Ft(0,1.55,.41));const B=new Ut(new En(.9,.8),new yr({color:"#e9f6ff",toneMapped:!1}));B.position.set(-14+Math.sin(P)*.43,L+1.05,-17+Math.cos(P)*.43),B.rotation.y=P,r.add(B);for(let U=0;U<6;U++){const H=new Ut(new ln(.05,.05,.16,8),ae(["#e2403a","#2f8fd8","#f2c230","#36a852","#ef7f2a","#8b5cd6"][U]));H.position.set(B.position.x+Math.cos(P)*(-.32+U*.13)+Math.sin(P)*.03,L+1.22-Math.floor(U/6)*.25,B.position.z-Math.sin(P)*(-.32+U*.13)+Math.cos(P)*.03),r.add(H)}t.box(-14,-17,.6,.45,P,L-1,L+2,"vending"),a.push({id:"vending",kind:"vending",label:"Vending machine",verb:"Buy a cold drink",x:-14+Math.sin(P)*1.5,z:-17+Math.cos(P)*1.5,y:L,r:2.2,hx:-14,hz:-17})}{const L=u(-10,6),P=Ft(-10,L,6,.4),N=(G,V,Z)=>i.add(G,V,P.clone().multiply(Z));N(wt.stone,He(1.1,1.1,.9,14),Ft(0,.45,0)),N("#2a4f63",He(.85,.85,.02,14),Ft(0,.85,0));for(const G of[-1,1])N(wt.woodDark,kt(.16,2.2,.16),Ft(G*1,1.1,0));N(wt.tile,or(1.4,2.6,.7,.12),Ft(0,2.1,0,Math.PI/2)),N(wt.wood,He(.07,.07,2,6),Ft(0,1.7,0,0,1,1,1,0,Math.PI/2)),t.circle(-10,6,1.2,L-1,L+1,"well");const I=-2,B=19,U=u(I,B),H=Ft(I,U,B,f(I,B,0,0));i.add(wt.woodLight,kt(2.2,.1,.5),H.clone().multiply(Ft(0,.5,0)));for(const G of[-1,1])i.add(wt.woodDark,kt(.1,.5,.45),H.clone().multiply(Ft(G*.9,.25,0)))}{const _=Tt.farms.find(N=>N.name==="Skills farm"),R=d(_.x1+9,(_.z0+_.z1)/2,f(_.x1+9,(_.z0+_.z1)/2,_.x0,(_.z0+_.z1)/2),{w:6,d:4.5,roof:"tile",seed:77,wall:"#d9c7a4",roofColor:"#6b4f44"},{id:"skills",kind:"skills",label:"Skills farm shed",verb:"See every tool in the shed"}),L=ha("Skills farm","every row is a set of tools",2.8,1);L.position.set(R.x+Math.sin(R.rot)*4.1,R.y+3.1,R.z+Math.cos(R.rot)*4.1),L.rotation.y=R.rot,r.add(L);const P=(N,I,B,U)=>{const H=Math.hypot(B-N,U-I),G=Math.ceil(H/2.4);for(let Z=0;Z<=G;Z++){const at=N+(B-N)*Z/G,Et=I+(U-I)*Z/G;i.add(wt.wood,kt(.14,1,.14),Ft(at,u(at,Et)+.5,Et))}const V=Math.atan2(B-N,U-I);for(const Z of[.45,.85]){const at=(N+B)/2,Et=(I+U)/2;i.add(wt.woodLight,kt(.06,.1,H),Ft(at,u(at,Et)+Z,Et,V))}};P(_.x0-1,_.z0-1,_.x1+1,_.z0-1),P(_.x0-1,_.z1+1,_.x1+1,_.z1+1),P(_.x0-1,_.z0-1,_.x0-1,_.z1+1)}{const L=u(205,80),P=Ft(205,L,80,.6),N=(I,B,U)=>i.add(I,B,P.clone().multiply(U));N(wt.woodDark,kt(.14,2.6,.14),Ft(0,1.3,0)),N(wt.woodDark,kt(2,.12,.12),Ft(0,1.9,0)),N("#5778b8",kt(.8,.9,.4),Ft(0,1.7,0)),N(wt.paper,new nn(.32,10,8),Ft(0,2.45,0)),N("#d8b45a",new zi(.75,.35,16),Ft(0,2.75,0)),t.circle(205,80,.3,L-1,L+3)}{const{x:_,z:R}=Tt.shrine,L=u(_,R),P=f(_,R,150,-222),N=Ft(_,L,R,P),I=(V,Z,at)=>i.add(V,Z,N.clone().multiply(at));I(wt.stone,kt(7,.8,6),Ft(0,.2,0)),I(wt.woodLight,kt(5,2.6,4),Ft(0,1.9,0)),I(wt.red,kt(5.2,.3,4.2),Ft(0,3.2,0));for(const V of[-1,1])for(const Z of[-1,1])I(wt.red,He(.16,.16,2.6,8),Ft(V*2.5,1.9,Z*2));I("#36414f",or(6.8,6.4,2.4,.35),Ft(0,3.3,0)),I(wt.wood,kt(1.6,.8,.8),Ft(0,1,2.6)),I("#e7c45a",new nn(.28,12,10),Ft(0,3.05,2.4)),I(wt.paper,kt(.06,1.6,.06),Ft(0,2.1,2.45)),t.box(_,R,3.4,2.6,P,L-1,L+6,"shrine"),o.push({x:_,z:R,hw:3.5,hd:3,rot:P,h:6});const B=_+Math.sin(P)*4.6,U=R+Math.cos(P)*4.6;a.push({id:"shrine",kind:"notes",label:"Hilltop shrine",verb:"Ring the bell",x:B,z:U,y:u(B,U),r:3.2,hx:_,hz:R}),[[60,-70],[150,-222],[_+Math.sin(P)*9,R+Math.cos(P)*9]].forEach(([V,Z],at)=>{const Et=Tt.roads[2].pts;let Y=0,rt=1e9;Et.forEach(([Nt,Kt],ee)=>{const tt=Math.hypot(Nt-V,Kt-Z);tt<rt&&(rt=tt,Y=ee)});const xt=Et[Math.max(0,Y-1)],Ct=Et[Math.min(Et.length-1,Y+1)],ot=Math.atan2(Ct[0]-xt[0],Ct[1]-xt[1])+Math.PI/2,At=at===0?1.15:1,Qt=q0(i,V,u(V,Z)-.1,Z,ot,At);for(const Nt of[-1,1])t.circle(V+Math.cos(ot)*Qt*Nt,Z-Math.sin(ot)*Qt*Nt,.35,-50,500,"torii")});const G=Tt.roads[2].pts;for(let V=1;V<G.length-1;V++){const[Z,at]=G[V],[Et,Y]=G[V+1],rt=Math.hypot(Et-Z,Y-at),xt=-(Y-at)/rt,Ct=(Et-Z)/rt;for(const ot of[-1,1]){const At=Z+xt*3*ot,Qt=at+Ct*3*ot;Y0(i,At,u(At,Qt),Qt),t.circle(At,Qt,.5,-50,500)}}}for(const _ of Tt.bridges){const R=_.x-_.ax*_.len*.5,L=_.z-_.az*_.len*.5,P=_.x+_.ax*_.len*.5,N=_.z+_.az*_.len*.5,I=Math.max(.6,u(R,L)),B=Math.max(.6,u(P,N)),U=_.kind==="arched"?2.4:.5,H=Z=>I+(B-I)*Z+Math.sin(Math.PI*Z)*U+.15;l.push({x:_.x,z:_.z,hw:_.width/2,hd:_.len/2,rot:_.rot,cos:Math.cos(_.rot),sin:Math.sin(_.rot),y:Z=>H(Z/_.len+.5),wood:!0});const G=24,V=_.kind==="arched"?wt.red:wt.woodLight;for(let Z=0;Z<G;Z++){const at=Z/G,Et=(Z+1)/G,Y=H(at),rt=H(Et),xt=(at+Et)/2,Ct=R+(P-R)*xt,ot=L+(N-L)*xt,At=_.len/G,Qt=-Math.atan2(rt-Y,At);i.add(_.kind==="arched"?wt.woodLight:wt.wood,kt(_.width,.22,At+.05),Ft(Ct,(Y+rt)/2-.1,ot,_.rot,1,1,1,Qt));for(const Nt of[-1,1]){const Kt=Ct+Math.cos(_.rot)*(_.width/2)*Nt,ee=ot-Math.sin(_.rot)*(_.width/2)*Nt;Z%3===0&&i.add(V,kt(.16,1.1,.16),Ft(Kt,(Y+rt)/2+.5,ee,_.rot)),i.add(V,kt(.1,.1,At+.05),Ft(Kt,(Y+rt)/2+1,ee,_.rot,1,1,1,Qt))}if(_.kind==="flat"&&Z%6===3)for(const Nt of[-1,1])i.add(wt.woodDark,He(.25,.25,4,8),Ft(Ct+Math.cos(_.rot)*(_.width/2-.3)*Nt,Y-2.2,ot-Math.sin(_.rot)*(_.width/2-.3)*Nt))}for(const Z of[-1,1]){const at=_.x+Math.cos(_.rot)*(_.width/2+.15)*Z,Et=_.z-Math.sin(_.rot)*(_.width/2+.15)*Z;t.box(at,Et,.12,_.len/2-1.5,_.rot,.3,6,"rail")}}{const _=Tt.lake,R=new st(_.x-232,_.z+158).normalize();let L=232,P=-158;for(let G=0;G<60&&u(L,P)>.4;G++)L+=R.x,P+=R.y;L-=R.x*4,P-=R.y*4;const N=18,I=Math.atan2(R.x,R.y),B=L+R.x*N*.5,U=P+R.y*N*.5,H=.75;i.add(wt.woodLight,kt(3,.2,N),Ft(B,H,U,I));for(let G=0;G<=6;G++){const V=G/6-.5;for(const Z of[-1,1])i.add(wt.woodDark,He(.14,.14,3,6),Ft(B+R.x*N*V+Math.cos(I)*1.4*Z,H-1.2,U+R.y*N*V-Math.sin(I)*1.4*Z))}l.push({x:B,z:U,hw:1.5,hd:N/2,rot:I,cos:Math.cos(I),sin:Math.sin(I),y:()=>H+.1,wood:!0}),Tt.dock={x:B+R.x*(N*.5+3),z:U+R.y*(N*.5+3),rot:I},a.push({id:"dock",kind:"dock",label:"Lake dock",x:B,z:U,y:H,r:4,quiet:!0})}{const _=Tt.roads[0].pts,R=[];let L=0;for(let I=0;I<_.length-1;I++){const[B,U]=_[I],[H,G]=_[I+1],V=Math.hypot(H-B,G-U),Z=-(G-U)/V,at=(H-B)/V;for(let Et=L;Et<V;Et+=34){const Y=B+(H-B)*Et/V+Z*5,rt=U+(G-U)*Et/V+at*5;Math.hypot(Y-Tt.plaza.x,rt-Tt.plaza.z)<Tt.plaza.r+4||u(Y,rt)<.8||R.push([Y,u(Y,rt),rt,Math.atan2(H-B,G-U)])}L=(L+34-V%34)%34}const P=[];R.forEach(([I,B,U,H],G)=>{i.add("#6e5a48",He(.16,.12,9,6),Ft(I,B+4.5,U)),i.add("#5a4a3c",kt(2,.12,.12),Ft(I,B+8.3,U,H+Math.PI/2)),i.add(wt.white,He(.07,.07,.2,6),Ft(I,B+8.45,U)),t.circle(I,U,.25,B-1,B+9,"pole");const V=R[G+1];if(!(!V||Math.hypot(V[0]-I,V[2]-U)>60))for(const Z of[-.8,0,.8]){const at=Math.cos(H+Math.PI/2)*Z,Et=-Math.sin(H+Math.PI/2)*Z,Y=Math.cos(V[3]+Math.PI/2)*Z,rt=-Math.sin(V[3]+Math.PI/2)*Z;for(let xt=0;xt<10;xt++){const Ct=xt/10,ot=(xt+1)/10,At=Qt=>[I+at+(V[0]+Y-I-at)*Qt,B+8.35+(V[1]-B)*Qt-Math.sin(Math.PI*Qt)*1.1,U+Et+(V[2]+rt-U-Et)*Qt];P.push(...At(Ct),...At(ot))}}});const N=new be;N.setAttribute("position",new Jt(P,3)),r.add(new Il(N,new Nl({color:"#2c2f36",transparent:!0,opacity:.75})))}{const L=u(6,58);i.add(wt.metal,He(.06,.06,2.4,6),Ft(6,L+1.2,58)),i.add("#2f6fb8",He(.4,.4,.06,16),Ft(6,L+2.4,58,0,1,1,1,Math.PI/2)),i.add(wt.woodLight,kt(2,.1,.5),Ft(6+1.6,L+.5,58+.4)),t.circle(6,58,.15,L-1,L+3)}let x=null;{let _={h:-1,x:40,z:-560};for(let R=-90;R<=90;R+=6)for(let L=-90;L<=90;L+=6){const P=u(40+L,-560+R);P>_.h&&(_={h:P,x:40+L,z:-560+R})}Tt.summit=_,i.add(wt.metal,He(.07,.07,6,8),Ft(_.x,_.h+3,_.z)),i.add(wt.stone,He(1.4,1.8,.8,8),Ft(_.x,_.h+.2,_.z)),x=new Ut(new En(2.2,1.3,10,4),ae("#e0453a",{side:2})),x.geometry.translate(1.1,0,0),x.position.set(_.x,_.h+5.3,_.z),r.add(x),a.push({id:"summit",kind:"summit",label:"Summit flag",x:_.x,z:_.z,y:_.h,r:6,quiet:!0})}const A=i.build();A.traverse(_=>{_.isMesh&&(_.matrixAutoUpdate=!1)});const y=new De;y.add(A,r),n.add(y);const g=x.geometry.attributes.position.array.slice();return{group:y,places:a,footprints:o,decks:l,update:(_,R)=>{const L=x.geometry.attributes.position,P=Math.min(1.5,Math.hypot(R.x,R.y));for(let N=0;N<L.count;N++){const I=g[N*3];L.setZ(N,Math.sin(I*2.2-_*(4+P*4))*.18*I*(.3+P))}L.needsUpdate=!0,x.rotation.y=Math.atan2(-R.y,R.x)},setProjects:_=>{M.forEach((R,L)=>{const P=_[L];if(!P)return;const N=c[L];xc(N.userData.canvas,P.title,P.kicker||"workshop"),N.userData.texture.needsUpdate=!0;const I=a.find(B=>B.id===`project:${R.project.k}`);I&&(I.id=`project:${P.k}`,I.key=P.k,I.label=P.title),R.project=P})}}},Pi=16;class Z0{constructor(){this.cells=new Map,this.all=[]}key(t,e){return t*73856093+e*19349663}insert(t){this.all.push(t);const e=t.kind==="circle"?t.r:Math.hypot(t.hw,t.hd),n=Math.floor((t.x-e)/Pi),i=Math.floor((t.x+e)/Pi),r=Math.floor((t.z-e)/Pi),a=Math.floor((t.z+e)/Pi);for(let o=n;o<=i;o++)for(let l=r;l<=a;l++){const c=this.key(o,l);let h=this.cells.get(c);h||this.cells.set(c,h=[]),h.push(t)}return t}circle(t,e,n,i=-50,r=50,a=null){return this.insert({kind:"circle",x:t,z:e,r:n,y0:i,y1:r,tag:a})}box(t,e,n,i,r=0,a=-50,o=50,l=null){return this.insert({kind:"box",x:t,z:e,hw:n,hd:i,rot:r,cos:Math.cos(r),sin:Math.sin(r),y0:a,y1:o,tag:l})}near(t,e,n=[]){n.length=0;const i=Math.floor(t/Pi),r=Math.floor(e/Pi),a=this._seen||(this._seen=new Set);a.clear();for(let o=-1;o<=1;o++)for(let l=-1;l<=1;l++){const c=this.cells.get(this.key(i+o,r+l));if(c)for(const h of c)a.has(h)||(a.add(h),n.push(h))}return n}resolve(t,e,n,i){const r=this.near(t.x,t.z,this._buf||(this._buf=[]));let a=null;for(let o=0;o<2;o++)for(const l of r)if(!(i<l.y0||n>l.y1))if(l.kind==="circle"){const c=t.x-l.x,h=t.z-l.z,u=e+l.r,d=c*c+h*h;if(d<u*u){const f=Math.sqrt(d)||1e-4,p=c/f,S=h/f;t.x=l.x+p*u,t.z=l.z+S*u,a={nx:p,nz:S,c:l}}}else{const c=t.x-l.x,h=t.z-l.z,u=c*l.cos+h*l.sin,d=-c*l.sin+h*l.cos,f=Math.max(-l.hw,Math.min(l.hw,u)),p=Math.max(-l.hd,Math.min(l.hd,d));let S=u-f,v=d-p,m=S*S+v*v;if(m>=e*e)continue;let M,b,x;if(m>1e-8){const g=Math.sqrt(m);M=S/g,b=v/g,x=e-g}else{const g=l.hw-Math.abs(u),w=l.hd-Math.abs(d);g<w?(M=Math.sign(u)||1,b=0,x=g+e):(M=0,b=Math.sign(d)||1,x=w+e)}const A=M*l.cos-b*l.sin,y=M*l.sin+b*l.cos;t.x+=A*x,t.z+=y*x,a={nx:A,nz:y,c:l}}return a}insideWall(t,e,n){for(const i of this.near(t,e,this._buf2||(this._buf2=[]))){if(i.kind!=="box"||n<i.y0||n>i.y1)continue;const r=t-i.x,a=e-i.z,o=r*i.cos+a*i.sin,l=-r*i.sin+a*i.cos;if(Math.abs(o)<i.hw+.3&&Math.abs(l)<i.hd+.3)return!0}return!1}blocked(t,e,n=.5,i=0){const r={x:t,z:e};return!!this.resolve(r,n,i,i+1.8)}}const tr={skin:"#b47b56",skinShade:"#8f5c3e",hair:"#1b1511",beard:"#2a1d16",glasses:"#15171c",glassesFrame:"#2b2b2b",shirt:"#2d3542",blazer:"#c9c7c1",blazerLines:"#8d8a84",sweatshirt:"#b9bcbf",trousers:"#2b3140",shoes:"#f2f2ef",soles:"#c9c9c4",height:1.76},J0=(s,t)=>{const e=document.createElement("canvas");e.width=e.height=64;const n=e.getContext("2d");n.fillStyle=s,n.fillRect(0,0,64,64),n.strokeStyle=t,n.globalAlpha=.65,n.lineWidth=2;for(let r=0;r<=64;r+=16)n.beginPath(),n.moveTo(r,0),n.lineTo(r,64),n.stroke(),n.beginPath(),n.moveTo(0,r),n.lineTo(64,r),n.stroke();const i=new ai(e);return i.colorSpace=Be,i.wrapS=i.wrapT=1e3,i.repeat.set(3,3),i},er=(s,t,e)=>{const n=new In(s,t,4,10);return n.translate(0,-t/2-s,0),new Ut(n,e instanceof zn?e:ae(e))},Nn=(s,t,e,n)=>{const i=new De;return i.position.set(t,e,n),s.add(i),i};class $0{constructor(t="blazer"){this.root=new De,this.body=new De,this.root.add(this.body),this.outfit=t,this.phase=0,this.blend={walk:0,run:0,swim:0,fly:0,air:0,sit:0},this.build()}build(){const t=tr,e=ae(t.skin),n=this.outfit==="blazer"?ae("#ffffff",{map:J0(t.blazer,t.blazerLines)}):ae(t.sweatshirt),i=ae(t.trousers);this.body.position.y=.95;const r=Nn(this.body,0,0,0);this.hips=r;const a=new Ut(new In(.15,.12,4,10).rotateZ(Math.PI/2),i);a.scale.set(1,1,.75),r.add(a);const o=Nn(r,0,.06,0);this.spine=o;const l=new Ut(new In(.17,.32,4,12),ae(this.outfit==="blazer"?t.shirt:t.sweatshirt));if(l.position.y=.3,l.scale.set(1.05,1,.68),o.add(l),this.outfit==="blazer"){for(const g of[-1,1]){const w=new Ut(new In(.12,.36,4,8),n);w.position.set(g*.085,.29,.015),w.scale.set(1,1,.82),w.rotation.z=g*.06,o.add(w);const C=new Ut(new Te(.05,.2,.02),n);C.position.set(g*.06,.45,.115),C.rotation.z=-g*.35,o.add(C)}const y=new Ut(new In(.17,.34,4,12),n);y.position.set(0,.29,-.02),y.scale.set(1.08,1,.62),o.add(y)}const c=Nn(o,0,.6,0);c.add(new Ut(new ln(.05,.055,.1,10).translate(0,.04,0),e));const h=Nn(c,0,.1,.005);this.head=h,this.neck=c;const u=new Ut(new nn(.115,20,16),e);u.scale.set(.92,1.12,1),u.position.y=.11,h.add(u);const d=new Ut(new nn(.095,16,10,0,Math.PI*2,Math.PI*.45,Math.PI*.55),ae(t.beard));d.position.set(0,.075,.012),d.scale.set(.98,1,1.02),h.add(d);const f=new Ut(new nn(.082,14,8,0,Math.PI*2,Math.PI*.5,Math.PI*.32),e);f.position.set(0,.082,.028),h.add(f);const p=new Ut(new In(.008,.045,2,6).rotateZ(Math.PI/2),ae(t.beard));p.position.set(0,.07,.1),h.add(p);const S=new Ut(new zi(.018,.05,6).rotateX(Math.PI/2.3),ae(t.skinShade));S.position.set(0,.11,.112),h.add(S);for(const y of[-1,1]){const g=new Ut(new nn(.025,8,6),e);g.scale.set(.5,1,.8),g.position.set(y*.105,.115,-.005),h.add(g)}const v=ae(t.glasses,{emissive:"#0d1626",emissiveIntensity:.3}),m=ae(t.glassesFrame);for(const y of[-1,1]){const g=new Ut(new Te(.058,.038,.01),v);g.position.set(y*.04,.135,.112),g.rotation.y=y*.12,h.add(g);const w=new Ut(new Te(.006,.008,.11),m);w.position.set(y*.1,.142,.06),h.add(w)}const M=new Ut(new Te(.13,.008,.012),m);M.position.set(0,.153,.114),h.add(M);const b=ae(t.hair),x=[[0,.2,-.01,.112,1.05,.62,1.05],[0,.235,.045,.085,1,.7,.9],[.035,.255,.06,.06,1,.8,1],[-.03,.25,.07,.058,1,.75,1],[0,.26,0,.08,1.1,.7,1],[0,.17,-.07,.1,1.05,.95,.8],[.085,.17,-.01,.06,.6,1.1,1.2],[-.085,.17,-.01,.06,.6,1.1,1.2],[.05,.225,-.05,.07,1,.8,1],[-.05,.225,-.05,.07,1,.8,1]];for(const[y,g,w,C,_,R,L]of x){const P=new Ut(new nn(C,12,10),b);P.position.set(y,g,w),P.scale.set(_,R,L),h.add(P)}this.headParts=h,this.arms=[-1,1].map(y=>{const g=Nn(o,y*.22,.52,0),w=er(.055,.22,n);g.add(w);const C=Nn(g,0,-.32,0),_=er(.048,.2,n);C.add(_);const R=new Ut(new ln(.046,.046,.03,8),ae(this.outfit==="blazer"?"#f1f1ee":t.sweatshirt));R.position.y=-.27,C.add(R);const L=new Ut(new nn(.045,10,8),e);return L.scale.set(.8,1.15,.6),L.position.y=-.33,C.add(L),{shoulder:g,elbow:C,s:y}}),this.legs=[-1,1].map(y=>{const g=Nn(r,y*.09,-.02,0);g.add(er(.072,.3,i));const w=Nn(g,0,-.44,0);w.add(er(.06,.32,i));const C=Nn(w,0,-.44,0),_=new Ut(new In(.05,.12,3,8).rotateX(Math.PI/2),ae(tr.shoes));_.position.set(0,-.02,.05),_.scale.set(1.05,.8,1),C.add(_);const R=new Ut(new Te(.1,.025,.24),ae(tr.soles));return R.position.set(0,-.055,.05),C.add(R),{hip:g,knee:w,ankle:C,s:y}}),this.root.traverse(y=>{y.isMesh&&(y.castShadow=!1)});const A=tr.height/1.78;this.root.scale.setScalar(A)}setOutfit(t){t!==this.outfit&&(this.outfit=t,this.root.remove(this.body),this.body=new De,this.root.add(this.body),this.build())}setFirstPerson(t){this.head.visible=!t}animate(t,e){const n=1-Math.exp(-10*t),i=this.blend;Number.isFinite(this.phase)||(this.phase=0);for(const A in i)Number.isFinite(i[A])||(i[A]=0);Number.isFinite(e.speed)||(e.speed=0);const r=e.mode==="swim"?1:0,a=e.mode==="fly"?1:0,o=e.mode==="drive"?1:0,l=!r&&!a&&!o&&!e.grounded?1:0,c=Math.min(1,e.speed/3.5);i.swim+=(r-i.swim)*n,i.fly+=(a-i.fly)*n,i.sit+=(o-i.sit)*n,i.air+=(l-i.air)*n,i.walk+=((1-r-a-o)*c-i.walk)*n,i.run+=((1-r-a-o)*Math.max(0,Math.min(1,(e.speed-4.5)/3))-i.run)*n;const h=r?1.6:a?1:1.2+e.speed*.55;this.phase+=t*h*Math.PI;const u=this.phase,d=Math.sin(u),f=Math.cos(u),p=performance.now()/1e3,S=Math.sin(p*1.8)*.012,v=.45*i.walk+.35*i.run;this.legs.forEach((A,y)=>{const g=y===0?1:-1;let C=Math.sin(u+(y?Math.PI:0))*v,_=Math.max(0,-Math.cos(u+(y?Math.PI:0)))*(.6*i.walk+.7*i.run);C=C*(1-i.swim)+Math.sin(p*9+y*Math.PI)*.25*i.swim,_=_*(1-i.swim)+.15*i.swim,C=C*(1-i.fly)+(.08+g*.02)*i.fly,_=_*(1-i.fly)+(.25+Math.sin(p*2+y)*.05)*i.fly,C=C*(1-i.air)+(-.5+y*.25)*i.air,_=_*(1-i.air)+(.9-y*.3)*i.air,C=C*(1-i.sit)-1.45*i.sit,_=_*(1-i.sit)+1.5*i.sit,A.hip.rotation.x=-C,A.knee.rotation.x=_,A.hip.rotation.z=g*-.03}),this.arms.forEach((A,y)=>{let w=Math.sin(u+(y?0:Math.PI))*(.4*i.walk+.55*i.run),C=-(.25+.9*i.run)*(i.walk+i.run>.05?1:.3),_=.08;const R=p*4.2+(y?Math.PI:0);w=w*(1-i.swim)+R%(Math.PI*2)*i.swim-Math.PI*i.swim*0,C=C*(1-i.swim)-.3*i.swim;const L=Math.min(1,e.speed/14),P=y===0?-2.8*L+-.2*(1-L):.3*L-.2*(1-L),N=(1-L)*1.2;w=w*(1-i.fly)+P*i.fly,C=C*(1-i.fly)+(y===0?-.1:-.3)*i.fly,_=_*(1-i.fly)+N*i.fly,w=w*(1-i.air)-.9*i.air,_=_*(1-i.air)+.6*i.air,w=w*(1-i.sit)-1*i.sit,C=C*(1-i.sit)-.6*i.sit,_=_*(1-i.sit)+.1*i.sit,A.shoulder.rotation.x=-w,A.shoulder.rotation.z=A.s*_,A.elbow.rotation.x=C});const m=Math.abs(f)*(.03*i.walk+.06*i.run);this.hips.position.y=m-.42*i.sit+S*.3,this.spine.rotation.x=.06*i.walk+.18*i.run+S,this.spine.rotation.y=d*.06*(i.walk+i.run);const M=1.35,b=.3+Math.min(1,e.speed/14)*1.15-(e.climb||0)*.4,x=M*i.swim+b*i.fly;this.body.rotation.x+=(x-this.body.rotation.x)*n,this.body.rotation.z+=(-(e.turn||0)*.5*(i.fly+.15*i.run)-this.body.rotation.z)*n,this.neck.rotation.x=-.9*i.swim-.8*i.fly*Math.min(1,e.speed/14)+(e.look||0)*(1-i.swim-i.fly)*.4,this.neck.rotation.y=(e.lookYaw||0)*.6*(1-i.swim-i.fly)}}const ua=9.81,Q0=4.2,xl=8.2,j0=2.1,tg=3.4,eg=14,ng=38,ig=.35,sg=1.76,ri=Se-1.32;class rg{constructor(t){this.game=t,this.pos=new O(0,6,12),this.vel=new O,this.yaw=Math.PI,this.mode="walk",this.grounded=!1,this.groundKind="grass",this.speed=0,this.turn=0,this.climb=0,this.stepDist=0,this.coyote=0,this.lastJump=0,this.inWater=0,this.depth=0,this.airTime=0,this.stats={walked:0,grassWalked:0,swam:0,flown:0,maxAlt:0},this.normal={x:0,y:1,z:0}}ground(t,e,n=1e9){const i=this.game;let r=i.world.heightAt(t,e),a=null;for(const o of i.decks){const l=t-o.x,c=e-o.z,h=l*o.cos-c*o.sin,u=l*o.sin+c*o.cos;if(Math.abs(h)>o.hw+.3||Math.abs(u)>o.hd)continue;const d=o.y(u);n>=d-.7&&d>r&&(r=d,a="wood")}return{h:r,kind:a}}surface(t,e){const n=this.game.maskAt(t,e);return n.kind>=130?"soil":n.grass>.25?"grass":"path"}teleport(t,e,n){const i=this.ground(t,e);this.pos.set(t,n??Math.max(i.h,ri)+.05,e),this.vel.set(0,0,0),n==null&&i.h<ri+.3?this.mode="swim":this.mode==="swim"&&(this.mode="walk")}update(t,e,n,i){[this.pos.x,this.pos.y,this.pos.z,this.vel.x,this.vel.y,this.vel.z,this.yaw].every(Number.isFinite)||(this.yaw=0,this.teleport(4,12)),Number.isFinite(n)||(n=this.yaw);const r=e.move(),a=Math.sin(n),o=Math.cos(n),l=a*r.y-o*r.x,c=o*r.y+a*r.x,h=this.game,u=h.weather.windVec;e.take("fly")&&this.toggleFly();const d=this.ground(this.pos.x,this.pos.z,this.pos.y);this.depth=Se-d.h;const f=this.pos.clone();if(this.mode==="fly"){const A=r.run,y=A?ng:eg,g=Math.cos(i),w=Math.sin(-i),C=new O(a*g*r.y-o*r.x,w*r.y,o*g*r.y+a*r.x).multiplyScalar(y*r.amount);e.is("jump")&&(C.y+=y*.6),e.is("down")&&(C.y-=y*.6);const _=A?2.2:3.2;this.vel.x=Le(this.vel.x,C.x,_,t)+u.x*.35*t,this.vel.y=Le(this.vel.y,C.y,_,t),this.vel.z=Le(this.vel.z,C.z,_,t)+u.y*.35*t,this.pos.addScaledVector(this.vel,t);const R=this.ground(this.pos.x,this.pos.z,this.pos.y);this.pos.y<=R.h+.05&&(this.pos.y=R.h,(this.vel.y<-.5||r.amount<.1)&&this.land()),this.pos.y<ri&&Se-R.h>1.4&&(this.mode="swim",h.fx.splash(this.pos.x,Se,this.pos.z,1.2),h.audio.splash(1)),this.pos.y=Math.min(this.pos.y,1100),this.climb=Pe(this.vel.y/y,-1,1),this.stats.flown+=Math.hypot(this.vel.x,this.vel.z)*t}else if(this.mode==="swim"){const A=r.run?tg:j0;this.vel.x=Le(this.vel.x,l*A*r.amount,2.5,t),this.vel.z=Le(this.vel.z,c*A*r.amount,2.5,t);const g=((e.is("down")?Math.max(d.h+.2,ri-2.2):ri)-this.pos.y)*7;this.vel.y+=(g-this.vel.y*2.6)*t,e.take("jump")&&this.pos.y>ri-.3&&(this.vel.y=3.2),this.pos.addScaledVector(this.vel,t);const w=this.ground(this.pos.x,this.pos.z,this.pos.y);this.pos.y<w.h&&(this.pos.y=w.h),Se-w.h<1.15&&(this.mode="walk",this.pos.y=Math.max(this.pos.y,w.h)),this.stats.swam+=Math.hypot(this.vel.x,this.vel.z)*t,this.stepDist+=Math.hypot(this.vel.x,this.vel.z)*t,this.stepDist>1.6&&r.amount>.1&&(this.stepDist=0,h.audio.splash(.35),h.fx.splash(this.pos.x+this.vel.x*.3,Se,this.pos.z+this.vel.z*.3,.35))}else{const A=Pe((this.depth-.2)/1,0,1);let y=(r.run?xl:Q0)*(1-A*.55);const g=this.grounded?1:.25,w=l*y*r.amount,C=c*y*r.amount,_=this.grounded?r.amount>.05?9:11:1.5;this.vel.x=Le(this.vel.x,w,_*g+(1-g)*1.2,t),this.vel.z=Le(this.vel.z,C,_*g+(1-g)*1.2,t);const R=h.world.normalAt(this.pos.x,this.pos.z,this.normal),L=this.grounded&&!d.kind&&R.y<.7;if(L){this.vel.x+=R.x*ua*1.4*t,this.vel.z+=R.z*ua*1.4*t;const U=-(this.vel.x*R.x+this.vel.z*R.z);U>0&&(this.vel.x+=R.x*U*.8,this.vel.z+=R.z*U*.8)}if(this.coyote=this.grounded?.12:this.coyote-t,e.take("jump")){const U=performance.now();this.coyote>0&&!L?(this.vel.y=4.9,this.grounded=!1,this.coyote=0,h.audio.step(this.groundKind,.6)):!this.grounded&&U-this.lastJump<450&&this.toggleFly(),this.lastJump=U}this.vel.y-=ua*t,this.pos.addScaledVector(this.vel,t);const N=this.ground(this.pos.x,this.pos.z,this.pos.y),I=this.grounded;this.pos.y<=N.h+.001?(!I&&this.vel.y<-5&&(h.audio.step(this.groundKind,1),h.fx.dust(this.pos.x,N.h,this.pos.z,this.groundKind)),this.pos.y=N.h,this.vel.y=Math.max(0,this.vel.y),this.grounded=!0):I&&this.vel.y<=0&&this.pos.y-N.h<.45?(this.pos.y=N.h,this.vel.y=0):this.grounded=!1,this.groundKind=N.kind||(Se-N.h>.15?"water":this.surface(this.pos.x,this.pos.z)),Se-N.h>1.3&&this.pos.y<ri+.4&&(this.mode="swim",this.vel.y<-3&&(h.fx.splash(this.pos.x,Se,this.pos.z,1.4),h.audio.splash(1.2)));const B=Math.hypot(this.vel.x,this.vel.z);if(this.grounded){this.stepDist+=B*t;const U=r.run?1.35:.85;this.stepDist>U&&(this.stepDist=0,h.audio.step(this.groundKind,Pe(B/xl,.25,1)),this.groundKind==="water"?h.fx.splash(this.pos.x,Se,this.pos.z,.3):this.groundKind==="path"&&r.run&&h.fx.dust(this.pos.x,this.pos.y,this.pos.z,"path",.4)),this.stats.walked+=B*t,this.groundKind==="grass"&&(this.stats.grassWalked+=B*t)}}if(this.mode!=="fly"||this.pos.y-d.h<12){const A=h.colliders.resolve(this.pos,ig,this.pos.y+.2,this.pos.y+sg);if(A){const y=this.vel.x*A.nx+this.vel.z*A.nz;y<0&&(this.vel.x-=A.nx*y,this.vel.z-=A.nz*y)}}const p=Math.hypot(this.pos.x,this.pos.z),S=this.mode==="fly"?1150:uc+40;p>S&&(this.pos.x*=S/p,this.pos.z*=S/p,h.say(this.mode==="fly"?"The wind turns you back towards the valley":"The mountains are too steep beyond here"));const v=this.pos.x-f.x,m=this.pos.z-f.z,M=Math.hypot(v,m)/Math.max(t,1e-4);this.speed=this.mode==="fly"?this.vel.length():M;const b=this.yaw;h.view==="first"?this.yaw=n:M>.4&&r.amount>.05&&(this.yaw=cc(this.yaw,Math.atan2(v,m),12,t));let x=this.yaw-b;for(;x>Math.PI;)x-=Math.PI*2;for(;x<-Math.PI;)x+=Math.PI*2;this.turn=Le(this.turn,Pe(x/Math.max(t,1e-4)/3,-1,1),6,t),this.stats.maxAlt=Math.max(this.stats.maxAlt,this.pos.y)}toggleFly(){const t=this.game;this.mode!=="drive"&&(this.mode==="fly"?(this.mode="walk",this.grounded=!1,t.say("Gliding down")):(this.mode==="swim"&&(this.pos.y=Se+.3),this.mode="fly",this.vel.y=Math.max(this.vel.y,5),t.audio.whoosh(.8),t.events.emit("flew")))}land(){this.mode="walk",this.grounded=!0,this.vel.y=0,this.game.audio.step(this.groundKind,.9)}}class ag{constructor(t,e){this.camera=t,this.game=e,this.yaw=Math.PI,this.pitch=.18,this.dist=6.5,this.target=new O,this.smoothTarget=new O,this.attract=0,this.first=!1,this.tmp=new O,this.followLag=0}snap(){this.smoothTarget.copy(this.game.player.pos).add(new O(0,1.55,0))}update(t,e,n){Number.isFinite(this.yaw)||(this.yaw=0),Number.isFinite(this.pitch)||(this.pitch=.15);const i=this.game,r=this.camera;if(n==="attract"){this.attract+=t*(i.reduced?0:.03);const M=this.attract+.9,b=95;r.position.set(Math.cos(M)*b+20,0,Math.sin(M)*b+40);const x=i.world.heightAt(r.position.x,r.position.z);r.position.y=Math.max(x+9,16)+Math.sin(this.attract*.7)*2;const A=M+Math.PI+.55;r.lookAt(r.position.x+Math.cos(A)*400,r.position.y+30,r.position.z+Math.sin(A)*400);return}const a=i.player,o=i.vehicle;this.yaw-=e.look.x,this.pitch=Pe(this.pitch+e.look.y,-1.35,1.35),this.dist=Pe(this.dist+e.zoom*(this.dist*.15),2.2,22);const l=performance.now()-e.lastLook<1200;if(o&&!l&&(o.speed>1.5&&(this.yaw=cc(this.yaw,o.yaw,2.2,t)),this.pitch=Le(this.pitch,.2,1.5,t)),this.first){if(o)o.seatWorld(this.tmp,!0);else{const b=a.mode==="swim"?.35:a.mode==="fly"?1.45:1.62;this.tmp.set(a.pos.x,a.pos.y+b,a.pos.z)}r.position.copy(this.tmp);const M=Math.cos(this.pitch);r.lookAt(this.tmp.x+Math.sin(this.yaw)*M,this.tmp.y-Math.sin(this.pitch),this.tmp.z+Math.cos(this.yaw)*M);return}const c=o?o.kind==="boat"?1.6:2:a.mode==="swim"?.4:1.55,h=o?o.pos:a.pos;this.target.set(h.x,h.y+c,h.z),this.smoothTarget.x=Le(this.smoothTarget.x,this.target.x,14,t),this.smoothTarget.z=Le(this.smoothTarget.z,this.target.z,14,t),this.smoothTarget.y=Le(this.smoothTarget.y,this.target.y,9,t),this.smoothTarget.distanceTo(this.target)>30&&this.smoothTarget.copy(this.target);const u=o?Math.max(this.dist,o.kind==="boat"?8:7.5):this.dist+(a.mode==="fly"?2.5:0),d=Math.cos(this.pitch);let f=this.smoothTarget.x-Math.sin(this.yaw)*d*u,p=this.smoothTarget.z-Math.cos(this.yaw)*d*u,S=this.smoothTarget.y+Math.sin(this.pitch)*u;if(!o||o.kind==="truck"){const M={x:0,z:0};for(let b=1;b<=8;b++){const x=b/8;M.x=this.smoothTarget.x+(f-this.smoothTarget.x)*x,M.z=this.smoothTarget.z+(p-this.smoothTarget.z)*x;const A=this.smoothTarget.y+(S-this.smoothTarget.y)*x;if(x*u>(o?2.5:.6)&&i.colliders.insideWall(M.x,M.z,A)){const y=Math.max(.12,(b-1)/8);f=this.smoothTarget.x+(f-this.smoothTarget.x)*y,p=this.smoothTarget.z+(p-this.smoothTarget.z)*y,S=this.smoothTarget.y+(S-this.smoothTarget.y)*y;break}}}const v=i.world.heightAt(f,p),m=Math.max(v+.45,a.mode==="swim"||o?.kind==="boat"?Se+.35:-100);S<m&&(S=m),r.position.set(f,S,p),r.lookAt(this.smoothTarget.x,this.smoothTarget.y+.2,this.smoothTarget.z)}facing(){return this.yaw}}const og={forward:["KeyW","ArrowUp"],back:["KeyS","ArrowDown"],left:["KeyA","ArrowLeft"],right:["KeyD","ArrowRight"],run:["ShiftLeft","ShiftRight"],jump:["Space"],down:["KeyC","ControlLeft","ControlRight"]},Ml={KeyE:"act",Enter:"act",KeyF:"fly",KeyV:"view",KeyM:"map",KeyJ:"journal",KeyT:"tasks",KeyH:"horn",KeyP:"photo",Escape:"escape",Space:"jump"};class lg{constructor(t){this.el=t,this.down=new Set,this.pressed=new Set,this.look={x:0,y:0},this.zoom=0,this.joy={x:0,y:0,active:!1},this.touchButtons=new Set,this.enabled=!1,this.locked=!1,this.dragging=!1,this.sensitivity=1,this.invertY=!1,this.lastLook=0,this.onKeyDown=e=>{if(!this.enabled)return;const n=e.target;n&&(n.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName))||((e.code==="Space"||e.code.startsWith("Arrow"))&&e.preventDefault(),!e.repeat&&Ml[e.code]&&this.pressed.add(Ml[e.code]),this.down.add(e.code))},this.onKeyUp=e=>this.down.delete(e.code),this.onBlur=()=>this.down.clear(),this.onMouseDown=e=>{!this.enabled||e.button!==0&&e.button!==2||(this.dragging=!0,this.dragStart={x:e.clientX,y:e.clientY,t:performance.now()})},this.onMouseUp=e=>{if(this.dragging&&this.dragStart&&performance.now()-this.dragStart.t<220&&Math.hypot(e.clientX-this.dragStart.x,e.clientY-this.dragStart.y)<5&&!this.locked&&this.el.requestPointerLock&&matchMedia("(pointer: fine)").matches)try{const n=this.el.requestPointerLock();n&&n.catch&&n.catch(()=>{})}catch{}this.dragging=!1},this.onMouseMove=e=>{this.enabled&&(this.locked||this.dragging)&&(this.look.x+=e.movementX*.0024*this.sensitivity*(this.locked?1:1.4),this.look.y+=e.movementY*.0024*this.sensitivity*(this.invertY?-1:1)*(this.locked?1:1.4),this.lastLook=performance.now())},this.onWheel=e=>{this.enabled&&(e.preventDefault(),this.zoom+=Math.sign(e.deltaY)*.8)},this.onLock=()=>{this.locked=document.pointerLockElement===this.el},this.onContext=e=>e.preventDefault(),window.addEventListener("keydown",this.onKeyDown),window.addEventListener("keyup",this.onKeyUp),window.addEventListener("blur",this.onBlur),t.addEventListener("mousedown",this.onMouseDown),window.addEventListener("mouseup",this.onMouseUp),window.addEventListener("mousemove",this.onMouseMove),t.addEventListener("wheel",this.onWheel,{passive:!1}),t.addEventListener("contextmenu",this.onContext),document.addEventListener("pointerlockchange",this.onLock)}touchLook(t,e){this.look.x+=t*.0055*this.sensitivity,this.look.y+=e*.0055*this.sensitivity*(this.invertY?-1:1),this.lastLook=performance.now()}press(t){this.pressed.add(t)}hold(t,e){e?this.touchButtons.add(t):this.touchButtons.delete(t)}is(t){return this.touchButtons.has(t)?!0:og[t].some(e=>this.down.has(e))}move(){let t=0,e=0;this.is("forward")&&(e+=1),this.is("back")&&(e-=1),this.is("right")&&(t+=1),this.is("left")&&(t-=1);let n=this.is("run");this.joy.active&&(t+=this.joy.x,e+=this.joy.y,n=n||Math.hypot(this.joy.x,this.joy.y)>.92);const i=Math.hypot(t,e);return i>1&&(t/=i,e/=i),{x:t,y:e,run:n,amount:Math.min(1,i)}}take(t){return this.pressed.has(t)?(this.pressed.delete(t),!0):!1}endFrame(){this.pressed.clear(),this.look.x=0,this.look.y=0,this.zoom=0}unlock(){document.pointerLockElement===this.el&&document.exitPointerLock?.()}dispose(){window.removeEventListener("keydown",this.onKeyDown),window.removeEventListener("keyup",this.onKeyUp),window.removeEventListener("blur",this.onBlur),this.el.removeEventListener("mousedown",this.onMouseDown),window.removeEventListener("mouseup",this.onMouseUp),window.removeEventListener("mousemove",this.onMouseMove),this.el.removeEventListener("wheel",this.onWheel),this.el.removeEventListener("contextmenu",this.onContext),document.removeEventListener("pointerlockchange",this.onLock),this.unlock()}}const{noise:da}=Ar(31);class cg{constructor(){this.t=0,this.windVec=new st(.6,.2),this.windSpeed=3,this.windAngle=.4,this.wet=0,this.rain=0,this.rainbow=0,this.cover=.55,this.mode="auto",this.nextShower=240+Math.random()*180,this.shower=0,this.state="clear",this.listeners=new Set}set(t){this.mode=t,t==="rain"?this.shower=1e9:this.shower>1e3&&(this.shower=0)}update(t){this.t+=t;const e=this.t;let n=.28+.22*(da(e*.02,3.1)*.5+.5)+.32*Math.max(0,da(e*.15,7.7));this.mode==="clear"&&(n*=.55),this.mode==="breezy"&&(n=n*1.4+.3),this.mode==="auto"&&this.mode!=="clear"&&(this.nextShower-=t,this.nextShower<0&&this.shower<=0&&(this.shower=70+Math.random()*40,this.nextShower=300+Math.random()*300)),(this.mode==="clear"||this.mode==="breezy")&&(this.shower=0);const i=this.shower>0;this.shower>0&&(this.shower-=t);const r=this.shower>0;r&&(n+=.25),this.wet=Pe(this.wet+(r?t/12:-t/18)),this.rain=he(.35,.8,this.wet)*(r?1:.6),i&&!r&&this.mode!=="rain"&&(this.rainbowLeft=60),this.rainbowLeft>0?(this.rainbowLeft-=t,this.rainbow=en(this.rainbow,he(0,8,this.rainbowLeft)*(1-this.wet),.05)):this.rainbow*=.97,this.windAngle=.4+da(e*.004,1.3)*1.6,this.windSpeed=n*10,this.windVec.set(Math.cos(this.windAngle)*n,Math.sin(this.windAngle)*n),this.cover=en(.5,1,this.wet);const a=r?"rain":this.rainbow>.1?"rainbow":n>.75?"breezy":"clear";a!==this.state&&(this.state=a,this.listeners.forEach(o=>o(a)))}label(){return{rain:"Passing shower",rainbow:"Clearing, with a rainbow",breezy:"Breezy",clear:"Fair"}[this.state]}}const Li=s=>440*2**((s-69)/12),yl=[62,64,66,69,71],Sl=[[50,62,66,69,73],[47,59,62,66,69],[43,59,62,66,71],[45,57,62,64,69]];class hg{constructor(){this.ctx=null,this.started=!1,this.vol={music:.55,sfx:.8,ambience:.8};try{Object.assign(this.vol,JSON.parse(localStorage.getItem("village_audio_v1")||"{}"))}catch{}this.muted=!1}start(){if(this.started){this.ctx?.resume?.();return}const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.started=!0;const e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=.9;const n=e.createDynamicsCompressor();n.threshold.value=-16,n.ratio.value=3,this.master.connect(n).connect(e.destination),this.musicBus=e.createGain(),this.sfxBus=e.createGain(),this.ambBus=e.createGain(),this.musicBus.connect(this.master),this.sfxBus.connect(this.master),this.ambBus.connect(this.master),this.reverb=e.createConvolver(),this.reverb.buffer=this.impulse(3.2);const i=e.createGain();i.gain.value=.55,this.reverb.connect(i).connect(this.master),this.delay=e.createDelay(1),this.delay.delayTime.value=.68;const r=e.createGain();r.gain.value=.32;const a=e.createGain();a.gain.value=.25,this.delay.connect(r).connect(this.delay),this.delay.connect(a).connect(this.reverb),this.applyVolumes(),this.noise=this.noiseBuffer("white"),this.pink=this.noiseBuffer("pink"),this.brown=this.noiseBuffer("brown"),this.wind=this.bed(this.pink,"bandpass",500,.6),this.water=this.bed(this.brown,"lowpass",650,.5),this.rain=this.bed(this.noise,"highpass",1800,.4),this.engine=this.makeEngine(),this.beat=60/64,this.nextBar=e.currentTime+.5,this.bar=0,this.melodyNote=2,this.schedule=setInterval(()=>this.tick(),120),this.birdTimer=2}applyVolumes(){if(!this.ctx)return;const t=this.ctx.currentTime,e=this.muted?0:1;this.musicBus.gain.setTargetAtTime(this.vol.music*.5*e,t,.3),this.sfxBus.gain.setTargetAtTime(this.vol.sfx*e,t,.1),this.ambBus.gain.setTargetAtTime(this.vol.ambience*e,t,.3)}setVolume(t,e){this.vol[t]=e;try{localStorage.setItem("village_audio_v1",JSON.stringify(this.vol))}catch{}this.applyVolumes()}setMuted(t){this.muted=t,this.applyVolumes()}impulse(t){const e=this.ctx,n=Math.floor(e.sampleRate*t),i=e.createBuffer(2,n,e.sampleRate);for(let r=0;r<2;r++){const a=i.getChannelData(r);for(let o=0;o<n;o++)a[o]=(Math.random()*2-1)*(1-o/n)**2.6}return i}noiseBuffer(t){const e=this.ctx,n=e.sampleRate*3,i=e.createBuffer(1,n,e.sampleRate),r=i.getChannelData(0);let a=0,o=0,l=0,c=0;for(let h=0;h<n;h++){const u=Math.random()*2-1;t==="white"?r[h]=u*.5:t==="pink"?(a=.99765*a+u*.099046,o=.963*o+u*.2965164,l=.57*l+u*1.0526913,r[h]=(a+o+l+u*.1848)*.11):(c=(c+.02*u)/1.02,r[h]=c*3.2)}return i}bed(t,e,n,i){const r=this.ctx,a=r.createBufferSource();a.buffer=t,a.loop=!0;const o=r.createBiquadFilter();o.type=e,o.frequency.value=n,o.Q.value=i;const l=r.createGain();return l.gain.value=0,a.connect(o).connect(l).connect(this.ambBus),a.start(),{src:a,f:o,g:l}}makeEngine(){const t=this.ctx,e=t.createOscillator(),n=t.createOscillator();e.type="sawtooth",n.type="square";const i=t.createBiquadFilter();i.type="lowpass",i.frequency.value=500;const r=t.createGain();r.gain.value=0;const a=t.createOscillator(),o=t.createGain();return a.frequency.value=9,o.gain.value=0,a.connect(o).connect(r.gain),e.connect(i),n.connect(i),i.connect(r).connect(this.sfxBus),e.start(),n.start(),a.start(),{a:e,b:n,f:i,g:r,lfo:a,lfoGain:o}}tick(){const t=this.ctx;if(!(!t||t.state!=="running"))for(;this.nextBar<t.currentTime+.6;)this.playBar(this.nextBar,this.bar),this.nextBar+=this.beat*4,this.bar++}playBar(t,e){const n=Sl[Math.floor(e/2)%Sl.length];e%2===0&&(this.pad(t,n.slice(1),this.beat*8),this.bass(t,n[0],this.beat*7));const i=e%8>=6;for(let r=0;r<8&&!i;r++){if(Math.random()>(r%2?.28:.55))continue;this.melodyNote=Math.max(0,Math.min(9,this.melodyNote+Math.round((Math.random()-.5)*3)));const a=this.melodyNote>=5?12:0,o=yl[this.melodyNote%5]+12+a;this.pluck(t+r*(this.beat/2)+(Math.random()-.5)*.02,o,.09+Math.random()*.04)}if(e%8===4&&Math.random()<.7){const r=yl[Math.floor(Math.random()*5)]+12;this.flute(t+this.beat,r,this.beat*3)}}pad(t,e,n){const i=this.ctx,r=i.createBiquadFilter();r.type="lowpass",r.frequency.value=900;const a=i.createGain();a.gain.setValueAtTime(0,t),a.gain.linearRampToValueAtTime(.05,t+2.2),a.gain.setValueAtTime(.05,t+n-1.5),a.gain.linearRampToValueAtTime(0,t+n+1.5),r.connect(a),a.connect(this.musicBus),a.connect(this.reverb);for(const o of e)for(const l of[-6,5]){const c=i.createOscillator();c.type="triangle",c.frequency.value=Li(o),c.detune.value=l,c.connect(r),c.start(t),c.stop(t+n+1.6)}}bass(t,e,n){const i=this.ctx,r=i.createOscillator();r.type="sine",r.frequency.value=Li(e);const a=i.createGain();a.gain.setValueAtTime(0,t),a.gain.linearRampToValueAtTime(.09,t+.4),a.gain.exponentialRampToValueAtTime(.001,t+n),r.connect(a).connect(this.musicBus),r.start(t),r.stop(t+n+.1)}pluck(t,e,n){const i=this.ctx,r=i.createOscillator(),a=i.createOscillator(),o=i.createGain(),l=i.createGain(),c=Li(e);r.frequency.value=c,a.frequency.value=c*3.01,o.gain.setValueAtTime(c*2.2,t),o.gain.exponentialRampToValueAtTime(c*.05,t+.5),a.connect(o).connect(r.frequency),l.gain.setValueAtTime(0,t),l.gain.linearRampToValueAtTime(n,t+.005),l.gain.exponentialRampToValueAtTime(5e-4,t+2.2),r.connect(l),l.connect(this.musicBus),l.connect(this.delay),l.connect(this.reverb),r.start(t),a.start(t),r.stop(t+2.3),a.stop(t+2.3)}flute(t,e,n){const i=this.ctx,r=i.createOscillator();r.type="sine",r.frequency.value=Li(e);const a=i.createOscillator(),o=i.createGain();a.frequency.value=5,o.gain.value=3,a.connect(o).connect(r.frequency);const l=i.createBufferSource();l.buffer=this.noise;const c=i.createBiquadFilter();c.type="bandpass",c.frequency.value=Li(e)*2,c.Q.value=8;const h=i.createGain();h.gain.value=.15,l.connect(c).connect(h);const u=i.createGain();u.gain.setValueAtTime(0,t),u.gain.linearRampToValueAtTime(.045,t+.6),u.gain.setValueAtTime(.045,t+n-.6),u.gain.linearRampToValueAtTime(0,t+n),r.connect(u),h.connect(u),u.connect(this.musicBus),u.connect(this.reverb),r.start(t),a.start(t),l.start(t),r.stop(t+n+.1),a.stop(t+n+.1),l.stop(t+n+.1)}ambient(t,e){if(!this.ctx)return;const n=this.ctx.currentTime,i=Math.min(1,.08+e.wind*.07+(e.flying?.25+Math.min(.5,e.speed/60):0)+e.altitude/900);this.wind.g.gain.setTargetAtTime(i*.22,n,.4),this.wind.f.frequency.setTargetAtTime(380+e.wind*60+(e.flying?e.speed*12:0),n,.5),this.water.g.gain.setTargetAtTime(e.water*.16,n,.5),this.rain.g.gain.setTargetAtTime(e.rain*.12,n,.8);const r=this.engine;if(e.vehicle){const a=Math.min(1,e.vehicleSpeed/22),o=e.vehicle==="boat"?55+a*70:42+a*120+e.throttle*18;r.a.frequency.setTargetAtTime(o,n,.08),r.b.frequency.setTargetAtTime(o*.5,n,.08),r.f.frequency.setTargetAtTime(350+a*900+e.throttle*300,n,.1),r.g.gain.setTargetAtTime(.05+a*.05+e.throttle*.02,n,.1),r.lfo.frequency.setTargetAtTime(e.vehicle==="boat"?6+a*10:.1,n,.2),r.lfoGain.gain.setTargetAtTime(e.vehicle==="boat"?.03:0,n,.2),e.skid>.3&&Math.random()<e.skid*.3&&this.burst("bandpass",1200,.15,.06*e.skid,this.noise)}else r.g.gain.setTargetAtTime(0,n,.15),r.lfoGain.gain.setTargetAtTime(0,n,.15);this.birdTimer-=t,this.birdTimer<0&&(this.birdTimer=2+Math.random()*6,e.rain<.2&&e.altitude<120&&!e.vehicle&&this.bird())}burst(t,e,n,i,r=this.noise,a=1,o=0){const l=this.ctx;if(!l)return;const c=l.currentTime+o,h=l.createBufferSource();h.buffer=r,h.playbackRate.value=.9+Math.random()*.2;const u=l.createBiquadFilter();u.type=t,u.frequency.value=e,u.Q.value=a;const d=l.createGain();return d.gain.setValueAtTime(0,c),d.gain.linearRampToValueAtTime(i,c+.006),d.gain.exponentialRampToValueAtTime(8e-4,c+n),h.connect(u).connect(d).connect(this.sfxBus),h.start(c,Math.random()*2),h.stop(c+n+.05),{f:u,g:d,t:c}}tone(t,e,n,i="sine",r=0,a=this.sfxBus,o=0){const l=this.ctx;if(!l)return;const c=l.currentTime+r,h=l.createOscillator();h.type=i,h.frequency.setValueAtTime(t,c),o&&h.frequency.exponentialRampToValueAtTime(t*o,c+e);const u=l.createGain();return u.gain.setValueAtTime(0,c),u.gain.linearRampToValueAtTime(n,c+.005),u.gain.exponentialRampToValueAtTime(5e-4,c+e),h.connect(u).connect(a),h.start(c),h.stop(c+e+.05),u}step(t,e=.6){if(!this.ctx)return;const n=.12+e*.18;t==="grass"?(this.burst("bandpass",2600+Math.random()*1200,.16,n*.9,this.noise,.7),this.burst("lowpass",300,.08,n*.6,this.brown)):t==="path"?(this.burst("highpass",1600+Math.random()*800,.1,n*.7,this.noise,.8),this.burst("bandpass",700,.06,n*.5,this.noise,1.2)):t==="soil"?this.burst("bandpass",600+Math.random()*200,.1,n*.8,this.pink,1):t==="wood"?(this.tone(150+Math.random()*40,.1,n*.9,"triangle"),this.burst("bandpass",1800,.04,n*.5,this.noise,2)):t==="water"&&this.splash(.3*e+.15)}splash(t=1){if(!this.ctx)return;const e=this.burst("lowpass",3200,.35+t*.3,.12+t*.18,this.noise,.7);e&&e.f.frequency.exponentialRampToValueAtTime(380,e.t+.4+t*.3),t>.6&&this.tone(180,.25,.06,"sine",0,this.sfxBus,.5)}whoosh(t=1){const e=this.burst("bandpass",400,.9,.16*t,this.pink,1.2);e&&e.f.frequency.exponentialRampToValueAtTime(2400,e.t+.7)}thud(t=1){this.tone(70,.3,.25*t,"sine",0,this.sfxBus,.6),this.burst("lowpass",500,.2,.15*t,this.brown)}horn(){for(const[t,e]of[[466,0],[466,.22]]){const n=this.tone(t,.18,.08,"square",e);this.tone(t*1.26,.18,.06,"square",e),n&&n.gain.setValueAtTime(.08,this.ctx.currentTime+e+.15)}}bird(){const t=2400+Math.random()*1600,e=2+Math.floor(Math.random()*4);for(let n=0;n<e;n++){const i=this.tone(t*(.9+Math.random()*.25),.08+Math.random()*.06,.025,"sine",n*(.09+Math.random()*.05),this.ambBus,1.3+Math.random()*.3);i&&i.connect(this.reverb)}}chime(){this.ctx&&[74,78,81,86].forEach((t,e)=>this.pluckSfx(t,e*.12,.12))}pluckSfx(t,e,n){const i=this.ctx,r=i.currentTime+e,a=i.createOscillator(),o=i.createOscillator(),l=i.createGain(),c=i.createGain(),h=Li(t);a.frequency.value=h,o.frequency.value=h*3.5,l.gain.setValueAtTime(h*1.5,r),l.gain.exponentialRampToValueAtTime(1,r+1),o.connect(l).connect(a.frequency),c.gain.setValueAtTime(0,r),c.gain.linearRampToValueAtTime(n,r+.005),c.gain.exponentialRampToValueAtTime(5e-4,r+1.8),a.connect(c),c.connect(this.sfxBus),c.connect(this.reverb),a.start(r),o.start(r),a.stop(r+1.9),o.stop(r+1.9)}collect(){this.ctx&&[86,90,93,98].forEach((t,e)=>this.pluckSfx(t,e*.06,.08))}bell(){if(!this.ctx)return;const t=this.ctx,e=t.currentTime;[1,2.76,5.4,8.93,13.34].forEach((n,i)=>{const r=t.createOscillator();r.frequency.value=196*n;const a=t.createGain();a.gain.setValueAtTime(0,e),a.gain.linearRampToValueAtTime(.12/(i+1),e+.01),a.gain.exponentialRampToValueAtTime(3e-4,e+5/(1+i*.4)),r.connect(a),a.connect(this.sfxBus),a.connect(this.reverb),r.start(e),r.stop(e+5.2)}),this.burst("lowpass",900,.2,.15,this.brown)}clunk(){this.tone(120,.2,.2,"triangle"),this.tone(90,.25,.15,"sine",.35),this.burst("bandpass",2400,.3,.08,this.noise,3,.4)}stop(){clearInterval(this.schedule);try{this.ctx?.close()}catch{}this.ctx=null,this.started=!1}suspend(t){this.ctx&&(t?this.ctx.suspend():this.ctx.resume())}}const ug=`
attribute vec4 aTree;   // canopy centre (xyz) and radius
attribute vec4 aRand;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWorld;
${hn}
#include <fog_pars_vertex>
mat3 rotAxis(vec3 a, float t) {
    float s = sin(t), c = cos(t), o = 1.0 - c;
    return mat3(o*a.x*a.x + c, o*a.x*a.y + a.z*s, o*a.z*a.x - a.y*s,
                o*a.x*a.y - a.z*s, o*a.y*a.y + c, o*a.y*a.z + a.x*s,
                o*a.z*a.x + a.y*s, o*a.y*a.z - a.x*s, o*a.z*a.z + c);
}
void main() {
    float period = 7.0 + aRand.x * 5.0;
    float t = fract(uTime / period + aRand.y);
    float fall = aTree.y + 1.5 + aRand.z * 1.5;
    vec3 start = aTree.xyz + vec3((aRand.x - 0.5) * 2.0, 0.0, (aRand.w - 0.5) * 2.0) * aTree.w;
    vec3 p = start;
    p.y = mix(start.y + aRand.z, start.y - fall + 0.05, t);
    float age = t * period;
    p.xz += uWind * age * 1.6;
    p.x += sin(age * 1.7 + aRand.w * 20.0) * 0.6;
    p.z += cos(age * 1.3 + aRand.x * 20.0) * 0.6;
    vec3 axis = normalize(vec3(aRand.x - 0.5, 0.6, aRand.w - 0.5));
    vec3 local = rotAxis(axis, age * (2.0 + aRand.z * 3.0)) * vec3(position.xy * vec2(0.13, 0.11), 0.0);
    vec3 wp = p + local;
    vAlpha = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.9, 1.0, t)) * step(0.01, aTree.w);
    vUv = position.xy + 0.5;
    vWorld = wp;
    vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`,dg=`
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWorld;
${hn}
#include <fog_pars_fragment>
void main() {
    vec2 q = vUv - 0.5;
    // A petal: a soft oval with a notch at the tip.
    float d = length(q * vec2(1.0, 1.6));
    float notch = smoothstep(0.08, 0.0, length(q - vec2(0.0, 0.36)));
    float a = (1.0 - smoothstep(0.42, 0.48, d)) * (1.0 - notch);
    if (a * vAlpha < 0.3) discard;
    vec3 c = mix(vec3(1.0, 0.38, 0.56), vec3(1.0, 0.65, 0.76), vUv.y);
    gl_FragColor = vec4(c * (0.8 + 0.25 * cloudShadow(vWorld.xz)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;class fg{constructor(t,e){this.trees=t.filter(r=>r.kind==="cherry"),this.count=e;const n=new wr;n.setAttribute("position",new Jt([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),n.setIndex([0,1,2,0,2,3]),this.treeAttr=new Bn(new Float32Array(e*4),4),this.treeAttr.setUsage(35048);const i=new Float32Array(e*4);for(let r=0;r<i.length;r++)i[r]=Math.random();n.setAttribute("aTree",this.treeAttr),n.setAttribute("aRand",new Bn(i,4)),n.instanceCount=e,this.mesh=new Ut(n,new Ve({uniforms:{..._e,...di()},vertexShader:ug,fragmentShader:dg,fog:!0,side:2})),this.mesh.frustumCulled=!1,this.timer=0,this.nearest=[]}update(t,e){if(this.timer-=t,this.timer>0)return;this.timer=1;const n=this.trees.map(r=>({t:r,d:Math.hypot(r.x-e.x,r.z-e.z)})).filter(r=>r.d<120).sort((r,a)=>r.d-a.d).slice(0,10);this.nearest=n;const i=this.treeAttr.array;for(let r=0;r<this.count;r++){const a=n.length?n[r%n.length]:null;if(!a){i[r*4+3]=0;continue}i[r*4]=a.t.x,i[r*4+1]=a.t.y+a.t.height*.62,i[r*4+2]=a.t.z,i[r*4+3]=a.t.canopy*.9}this.treeAttr.needsUpdate=!0}under(t){return this.nearest.some(e=>Math.hypot(e.t.x-t.x,e.t.z-t.z)<e.t.canopy*1.1)}}const pg=`
attribute vec4 aRand;
uniform vec3 uCam;
uniform float uRain;
varying float vA;
${hn}
void main() {
    float box = 40.0;
    vec3 origin = uCam - vec3(box * 0.5, 0.0, box * 0.5);
    float speed = 11.0 + aRand.w * 4.0;
    float y = 30.0 - mod(uTime * speed + aRand.y * 30.0, 30.0);
    vec3 p = vec3(origin.x + mod(aRand.x * box - origin.x, box), uCam.y - 10.0 + y, origin.z + mod(aRand.z * box - origin.z, box));
    vec3 slant = vec3(uWind.x, -speed * 0.1, uWind.y) * 0.12;
    p += slant * position.y * 4.0;
    vA = step(aRand.w, uRain) * 0.45;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;class mg{constructor(t){const e=new wr;e.setAttribute("position",new Jt([0,0,0,0,1,0],3));const n=new Float32Array(t*4);for(let i=0;i<n.length;i++)n[i]=Math.random();e.setAttribute("aRand",new Bn(n,4)),e.instanceCount=t,this.uniforms={..._e,uCam:{value:new O},uRain:{value:0}},this.mesh=new Il(e,new Ve({uniforms:this.uniforms,vertexShader:pg,fragmentShader:"varying float vA; void main(){ if (vA < 0.01) discard; gl_FragColor = vec4(0.82, 0.88, 0.95, vA); }",transparent:!0,depthWrite:!1})),this.mesh.frustumCulled=!1}update(t,e){this.uniforms.uCam.value.copy(t.position),this.uniforms.uRain.value=e,this.mesh.visible=e>.01}}class gg{constructor(t=260){this.max=t,this.pos=new Float32Array(t*3),this.vel=new Float32Array(t*3),this.life=new Float32Array(t),this.col=new Float32Array(t*3),this.size=new Float32Array(t),this.alpha=new Float32Array(t),this.next=0;const e=new be;e.setAttribute("position",new Xe(this.pos,3).setUsage(35048)),e.setAttribute("color",new Xe(this.col,3).setUsage(35048)),e.setAttribute("size",new Xe(this.size,1).setUsage(35048)),e.setAttribute("alpha",new Xe(this.alpha,1).setUsage(35048)),this.geo=e,this.mesh=new sh(e,new Ve({vertexShader:`attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA;
                    void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 300.0 / -mv.z; gl_Position = projectionMatrix * mv; }`,fragmentShader:"varying vec3 vC; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); if (d > 0.5) discard; gl_FragColor = vec4(vC, vA * (1.0 - smoothstep(0.3, 0.5, d))); }",transparent:!0,depthWrite:!1})),this.mesh.frustumCulled=!1}emit(t,e,n,i,r,a,o,l,c,h,u){const d=this.next;this.next=(this.next+1)%this.max,this.pos.set([t,e,n],d*3),this.vel.set([i,r,a],d*3),this.col.set([c,h,u],d*3),this.life[d]=o,this.size[d]=l}splash(t,e,n,i=1){const r=Math.round(8+i*18);for(let a=0;a<r;a++){const o=Math.random()*Math.PI*2,l=(.6+Math.random()*1.6)*i;this.emit(t,e+.05,n,Math.cos(o)*l,2+Math.random()*3*i,Math.sin(o)*l,.6+Math.random()*.5,.12+Math.random()*.2*i,.92,.97,1)}}dust(t,e,n,i,r=1){const a=Math.round(4+r*10),o=i==="grass"?[.55,.75,.35]:i==="soil"?[.55,.42,.3]:[.85,.8,.66];for(let l=0;l<a;l++){const c=Math.random()*Math.PI*2,h=.4+Math.random()*1.2;this.emit(t,e+.1,n,Math.cos(c)*h,.4+Math.random()*.8,Math.sin(c)*h,.8+Math.random()*.6,.35+Math.random()*.4*r,...o)}}sparkle(t,e,n){for(let i=0;i<30;i++){const r=Math.random()*Math.PI*2,a=1+Math.random()*2;this.emit(t,e,n,Math.cos(r)*a,1+Math.random()*3,Math.sin(r)*a,.9+Math.random()*.6,.12+Math.random()*.12,1,.92,.6)}}update(t){for(let e=0;e<this.max;e++){if(this.life[e]<=0){this.alpha[e]=0;continue}this.life[e]-=t,this.vel[e*3+1]-=6*t,this.vel[e*3]*=1-t*1.5,this.vel[e*3+2]*=1-t*1.5,this.pos[e*3]+=this.vel[e*3]*t,this.pos[e*3+1]+=this.vel[e*3+1]*t,this.pos[e*3+2]+=this.vel[e*3+2]*t,this.alpha[e]=Math.min(1,this.life[e]*2)*.8,this.size[e]*=1+t*.6}for(const e of["position","alpha","size","color"])this.geo.attributes[e].needsUpdate=!0}}const nr=(s,t)=>{const e=new be;return e.setAttribute("position",new Jt([0,0,0,s,0,t*.4,s*.8,0,-t*.6,0,0,0,s*.6,0,-t*.6,0,0,-t*.4],3)),e.computeVertexNormals(),e};class vg{constructor(t,e){this.game=e,this.butterflies=[];const n=["#ffffff","#ffd23f","#9ad1ff","#ffa6c9"];for(let r=0;r<12;r++){const a=new De,o=ae(n[r%n.length],{side:2}),l=new Ut(nr(.09,.1),o),c=new Ut(nr(.09,.1),o);c.scale.x=-1,a.add(l,c),t.add(a),this.butterflies.push({g:a,l,r:c,home:new O,t:Math.random()*100,speed:.6+Math.random()*.6})}this.birds=[];const i=ae("#2b3346",{side:2});for(let r=0;r<3;r++){const a=new O((Math.random()-.5)*600,140+Math.random()*80,(Math.random()-.5)*600);for(let o=0;o<7;o++){const l=new De,c=new Ut(nr(.9,.5),i),h=new Ut(nr(.9,.5),i);h.scale.x=-1,l.add(c,h),t.add(l),this.birds.push({g:l,l:c,r:h,center:a,phase:o*.35+r*2,rad:60+Math.random()*40,off:new O((Math.random()-.5)*16,(Math.random()-.5)*6,(Math.random()-.5)*16)})}}}update(t,e){const n=performance.now()/1e3,i=this.game.world;for(const r of this.butterflies){if(r.home.distanceTo(e)>35){const u=Math.random()*Math.PI*2,d=6+Math.random()*18;r.home.set(e.x+Math.cos(u)*d,0,e.z+Math.sin(u)*d);const f=i.heightAt(r.home.x,r.home.z);r.g.visible=f>.5&&this.game.maskAt(r.home.x,r.home.z).grass>.3,r.home.y=f}r.t+=t*r.speed;const a=r.home.x+Math.sin(r.t*.7)*3+Math.sin(r.t*1.9)*.8,o=r.home.z+Math.cos(r.t*.5)*3+Math.cos(r.t*2.3)*.8,l=r.home.y+.7+Math.sin(r.t*1.3)*.4+Math.abs(Math.sin(n*9+r.t))*.08,c=r.g.position.clone();r.g.position.set(a,l,o),r.g.rotation.y=Math.atan2(a-c.x,o-c.z);const h=Math.sin(n*18+r.t*5)*1.1;r.l.rotation.z=h,r.r.rotation.z=-h}for(const r of this.birds){const a=n*.12+r.phase;r.center.x+=this.game.weather.windVec.x*t*.5,r.center.z+=this.game.weather.windVec.y*t*.5;const o=r.center.x+Math.cos(a)*r.rad+r.off.x,l=r.center.z+Math.sin(a)*r.rad+r.off.z,c=r.center.y+Math.sin(a*2)*6+r.off.y;r.g.position.set(o,c,l),r.g.rotation.y=a+Math.PI,r.g.rotation.z=.3;const h=Math.sin(n*6+r.phase*3)*.6;r.l.rotation.z=h,r.r.rotation.z=-h,Math.hypot(r.center.x,r.center.z)>900&&r.center.multiplyScalar(-.5)}}}const ir=9.81,_g=()=>{const s=new De,t=new Ut(new ln(.34,.34,.24,16).rotateZ(Math.PI/2),ae("#222327")),e=new Ut(new ln(.17,.17,.26,10).rotateZ(Math.PI/2),ae("#b9bec4"));return s.add(t,e),s.rotation.order="YXZ",s},xg=s=>{const t=new De,e=new De;t.add(e);const n=ae(s),i=ae("#2a2d33"),r=ae("#7fb0d8",{emissive:"#1d3550",emissiveIntensity:.25}),a=(l,c,h,u,d)=>{const f=new Ut(l,c);return f.position.set(h,u,d),e.add(f),f};a(new Te(1.48,.25,3.4),i,0,.45,0),a(new Te(1.48,.9,1.25),n,0,1,1),a(new Te(1.4,.6,1.1),n,0,1.72,.92),a(new Te(1.32,.48,.05),r,0,1.68,1.48).rotation.x=-.22;for(const l of[-1,1])a(new Te(.05,.4,.75),r,l*.71,1.72,.92);a(new Te(1.3,.18,.06),ae("#d4d8dc"),0,.72,1.64);for(const l of[-1,1])a(new ln(.09,.09,.05,12).rotateX(Math.PI/2),ae("#fff7d6",{emissive:"#fff2b0",emissiveIntensity:.4}),l*.52,.95,1.64),a(new Te(.06,.12,.16),i,l*.82,1.55,1.4);a(new Te(1.48,.08,2),n,0,.84,-.75);for(const l of[-1,1])a(new Te(.06,.36,2),n,l*.72,1.04,-.75);a(new Te(1.48,.36,.06),n,0,1.04,-1.74),a(new Te(1.48,.5,.06),i,0,1.12,.26);for(let l=0;l<2;l++)a(new Te(.55,.32,.45),ae("#a77a4f"),-.3+l*.6,1.04,-.9-l*.3),a(new nn(.2,8,6),ae(l?"#e8742c":"#4f9a34"),-.3+l*.6,1.24,-.9-l*.3).scale.set(1.1,.5,.9);const o=[];for(const[l,c]of[[-.66,1.05],[.66,1.05],[-.66,-1.1],[.66,-1.1]]){const h=_g();h.position.set(l,.34,c),t.add(h),o.push(h)}return{group:t,body:e,wheels:o,seat:new O(-.3,.62,.95),eye:new O(-.3,1.7,.95)}},Mg=()=>{const s=new De,t=new De;s.add(t);const e=ae("#9b6a42"),n=ae("#c3915e"),i=new La;i.moveTo(-.85,-1.9),i.lineTo(.85,-1.9),i.quadraticCurveTo(1,.4,0,2.2),i.quadraticCurveTo(-1,.4,-.85,-1.9);const r=new Sr(i,{depth:.7,bevelEnabled:!0,bevelSize:.08,bevelThickness:.08,bevelSegments:2});r.rotateX(-Math.PI/2),r.translate(0,-.35,0);const a=new Ut(r,e);a.scale.set(1,1,1),t.add(a);const o=new Ut(r.clone().scale(.86,.9,.9),ae("#6e4a2e"));o.position.y=.08,t.add(o);const l=new Ut(r.clone().scale(1.02,.12,1.02),ae("#e9e2d0"));l.position.y=.32,t.add(l);for(const d of[-.9,.5]){const f=new Ut(new Te(1.5,.08,.35),n);f.position.set(0,.25,d),t.add(f)}const c=new De,h=new Ut(new Te(.4,.45,.5),ae("#d8402f"));h.position.y=.55;const u=new Ut(new ln(.05,.05,.9,6),ae("#33363b"));return u.position.y=.05,c.add(h,u),c.position.set(0,0,-2.05),t.add(c),{group:s,body:t,motor:c,wheels:[],seat:new O(0,.05,-1.2),eye:new O(0,1.15,-1)}};class is{constructor(t,e,n,i,r,a){this.game=t,this.kind=e,this.model=e==="truck"?xg(a):Mg(),this.pos=new O(n,0,i),this.vel=new st,this.vy=0,this.yaw=r,this.yawRate=0,this.steer=0,this.pitch=0,this.roll=0,this.spin=0,this.airborne=!1,this.slip=0,this.driven=0,this.throttle=0;const o=t.player.ground(n,i);this.pos.y=e==="boat"?Se:o.h,t.scene.add(this.model.group),this.sync()}get speed(){return this.vel.length()}axes(){return{fx:Math.sin(this.yaw),fz:Math.cos(this.yaw),rx:Math.cos(this.yaw),rz:-Math.sin(this.yaw)}}update(t,e){this.kind==="truck"?this.updateTruck(t,e):this.updateBoat(t,e),this.sync()}updateTruck(t,e){const n=this.game,{fx:i,fz:r,rx:a,rz:o}=this.axes(),l=e?e.move():{x:0,y:0},c=this.vel.x*i+this.vel.y*r;let h=this.vel.x*a+this.vel.y*o;const u=820,d=5200,f=9e3;let p=0;this.throttle=l.y,e?(l.y>0?p=c<-.5?f:d*l.y*(l.run?1.25:1)*(1-Pe(c/30,0,1)*.6):l.y<0&&(p=c>.5?-f:d*.45*l.y),e.is("jump")&&(p=-Math.sign(c)*f*1.2)):p=-Math.sign(c)*Math.min(f,Math.abs(c)*u*3);const S=.42*c*Math.abs(c)+14*c,v=1.08,m=.66,M=this.game.player,b=M.ground(this.pos.x+i*v-a*m,this.pos.z+r*v-o*m,this.pos.y+1).h,x=M.ground(this.pos.x+i*v+a*m,this.pos.z+r*v+o*m,this.pos.y+1).h,A=M.ground(this.pos.x-i*v-a*m,this.pos.z-r*v-o*m,this.pos.y+1).h,y=M.ground(this.pos.x-i*v+a*m,this.pos.z-r*v+o*m,this.pos.y+1).h,g=(b+x+A+y)/4,w=(b+x-A-y)/2/(2*v),C=(x+y-b-A)/2/(2*m),_=Se-g;let R=0;this.airborne||(R=p/u-S/u-ir*Math.sin(Math.atan(w)),_>.1&&(R-=c*Pe(_,0,1)*2.5));let L=c+R*t;if(!e&&Math.abs(L)<.3&&(L=0),!this.airborne){const H=ir*.95*t,G=-h,V=Pe(G,-H,H);this.slip=Math.abs(G)>H?Math.min(1,(Math.abs(G)-H)*4):this.slip*.9,h+=V,h-=ir*Math.sin(Math.atan(C))*t*.6}this.vel.set(i*L+a*h,r*L+o*h);const P=.6/(1+Math.abs(L)*.05);this.steer=Le(this.steer,e?l.x*P:0,6,t);const N=this.airborne?this.yawRate:L*Math.tan(this.steer)/2.2;this.yawRate=Le(this.yawRate,-N,this.airborne?.5:12,t),this.yaw+=this.yawRate*t,this.pos.x+=this.vel.x*t,this.pos.z+=this.vel.y*t;const I=g;if(this.pos.y>I+.12&&(this.airborne||this.vy>.5||this.pos.y-I>.5))this.airborne=!0,this.vy-=ir*t,this.pos.y+=this.vy*t,this.pos.y<=I&&(this.vy<-4&&(n.audio.thud(Math.min(1,-this.vy/10)),n.fx.dust(this.pos.x,I,this.pos.z,"path",1)),this.pos.y=I,this.vy=0,this.airborne=!1);else{const H=this.pos.y;this.pos.y=Le(this.pos.y,I,18,t),this.vy=(this.pos.y-H)/Math.max(t,1e-4),this.airborne=!1}this.pitch=Le(this.pitch,-Math.atan(w),this.airborne?1:10,t)+(this.airborne?0:-R*.0025),this.roll=Le(this.roll,Math.atan(C)+this.yawRate*L*.012,this.airborne?1:10,t),this.spin+=L/.34*t;const B=n.colliders.resolve(this.pos,1.5,this.pos.y+.3,this.pos.y+2);if(B){const H=this.vel.x*B.nx+this.vel.y*B.nz;H<0&&(this.vel.x-=B.nx*H*1.35,this.vel.y-=B.nz*H*1.35,H<-3&&n.audio.thud(Math.min(1,-H/12)))}_>1&&(this.pos.x-=this.vel.x*t*1.5,this.pos.z-=this.vel.y*t*1.5,this.vel.multiplyScalar(.5),e&&Math.random()<.05&&n.say("Too deep for the truck")),_>.05&&Math.abs(L)>2&&Math.random()<.4?n.fx.splash(this.pos.x+a*.8,Se,this.pos.z+o*.8,.4):Math.abs(L)>8&&n.player.surface(this.pos.x,this.pos.z)==="path"&&Math.random()<.3&&n.fx.dust(this.pos.x-i*1.6,this.pos.y,this.pos.z-r*1.6,"path",.5);const U=Math.hypot(this.pos.x,this.pos.z);U>620&&(this.pos.x*=620/U,this.pos.z*=620/U,this.vel.multiplyScalar(.5)),this.driven+=Math.abs(L)*t*(e?1:0)}updateBoat(t,e){const n=this.game,{fx:i,fz:r,rx:a,rz:o}=this.axes(),l=e?e.move():{x:0,y:0},c=this.vel.x*i+this.vel.y*r;let h=this.vel.x*a+this.vel.y*o;const u=380,d=e?l.y*(l.run?2600:1800)*(l.y<0?.5:1):0;this.throttle=Math.abs(l.y);const f=2.8*c*Math.abs(c)+40*c;let p=c+(d-f)/u*t;h*=Math.exp(-2.2*t);const S=n.weather.windVec;this.vel.set(i*p+a*h+S.x*.05*t,r*p+o*h+S.y*.05*t),this.steer=Le(this.steer,e?l.x:0,5,t),this.yawRate=Le(this.yawRate,-this.steer*Pe(p/3,-1,1)*.9,4,t),this.yaw+=this.yawRate*t;const v=this.pos.x+this.vel.x*t,m=this.pos.z+this.vel.y*t;Se-n.world.heightAt(v+i*2*Math.sign(p||1),m+r*2*Math.sign(p||1))<.45?(this.vel.multiplyScalar(-.2),Math.abs(p)>1.5&&n.audio.thud(.3)):(this.pos.x=v,this.pos.z=m);const b=n.colliders.resolve(this.pos,1.4,-1,1.5);if(b){const A=this.vel.x*b.nx+this.vel.y*b.nz;A<0&&(this.vel.x-=b.nx*A*1.3,this.vel.y-=b.nz*A*1.3)}const x=performance.now()/1e3;this.pos.y=Se+Math.sin(x*1.6+this.pos.x*.2)*.06,this.pitch=Le(this.pitch,Math.sin(x*1.3)*.03-Pe(p/8,-.3,.3)*.25,4,t),this.roll=Le(this.roll,Math.sin(x*1.1+1)*.04+this.yawRate*p*.05,4,t),Math.abs(p)>1.5&&Math.random()<.5&&n.fx.splash(this.pos.x-i*2.2,Se,this.pos.z-r*2.2,.3+Math.abs(p)*.03),this.driven+=Math.abs(p)*t*(e?1:0)}sync(){const t=this.model;t.group.position.copy(this.pos),t.group.rotation.set(0,this.yaw,0),t.body.rotation.set(this.pitch,0,this.roll),t.wheels.forEach((e,n)=>{e.rotation.x=this.spin,n<2&&(e.rotation.y=-this.steer),e.position.y=.34+Math.sin(this.spin*.1+n)*.005}),t.motor&&(t.motor.rotation.y=-this.steer*.5)}seatWorld(t,e=!1){return t.copy(e?this.model.eye:this.model.seat),this.model.body.localToWorld(t),t}}const yg=(s,t)=>{const e=[],n=(o,l)=>s.player.ground(o,l).h;e.push(new is(s,"truck",18,-30,2.2,"#f4f4f0")),e.push(new is(s,"truck",140,40,-1.6,"#d9493a")),e.push(new is(s,"truck",-230,255,1.4,"#6fa3d0")),t.dock&&e.push(new is(s,"boat",t.dock.x,t.dock.z,t.dock.rot+.4));const i=t.bridges[0];let r=i.x,a=i.z+26;for(let o=0;o<40&&Se-n(r,a)<1.2;o++)a+=2;return e.push(new is(s,"boat",r,a,0)),e},bl="village_progress_v1",ss=[{id:"home",group:"Portfolio",title:"Visit Shubhanshu’s house",hint:"The thatched house on the village square."},{id:"workshops",group:"Portfolio",title:"Look inside every workshop",hint:"Each project has a workshop along the road east of the square.",goal:1},{id:"board",group:"Portfolio",title:"Read the village notice board",hint:"On the square: where he has worked."},{id:"skills",group:"Portfolio",title:"Find the skills farm",hint:"The fenced vegetable rows east of the square, and the shed beside them."},{id:"post",group:"Portfolio",title:"Leave a letter in the post box",hint:"The red post box on the square."},{id:"meadow",group:"Explore",title:"Walk a kilometre through the grass",hint:"Anywhere green.",goal:1e3,unit:"m"},{id:"sakura",group:"Explore",title:"Stand in the falling petals",hint:"Under any cherry tree in blossom."},{id:"swim",group:"Explore",title:"Swim fifty metres",hint:"The river, the ponds or the lake.",goal:50,unit:"m"},{id:"drive",group:"Explore",title:"Drive a kei truck half a kilometre",hint:"One is parked by the square. E to get in.",goal:500,unit:"m"},{id:"boat",group:"Explore",title:"Take a boat out",hint:"At the lake’s dock, or on the river by the red bridge.",goal:150,unit:"m"},{id:"fly",group:"Explore",title:"Fly above the clouds",hint:"F to fly, Space to climb."},{id:"summit",group:"Explore",title:"Reach the summit flag",hint:"The highest peak, north of the village."},{id:"bell",group:"Explore",title:"Ring the shrine bell",hint:"Up the lantern path, through the red gates."},{id:"island",group:"Explore",title:"Set foot on the island",hint:"In the middle of Mirror lake."},{id:"cranes",group:"Explore",title:"Find the paper cranes",hint:"Ten of them, hidden all over the valley. One is up in the clouds.",goal:10},{id:"drink",group:"Explore",title:"Buy a cold drink",hint:"The vending machine on the square."},{id:"rain",group:"Explore",title:"Get caught in a shower",hint:"Showers pass every few minutes, or pick rain in Settings."},{id:"firstperson",group:"Explore",title:"See it through his eyes",hint:"V switches to first person."},{id:"teleport",group:"Explore",title:"Travel by the map",hint:"M opens the map; pick anywhere."}];class Sg{constructor(t){this.onDone=t,this.state={done:{},counts:{},seen:{}};try{const e=JSON.parse(localStorage.getItem(bl)||"null");e&&e.done&&(this.state={done:e.done,counts:e.counts||{},seen:e.seen||{}})}catch{}this.goals={};for(const e of ss)this.goals[e.id]=e.goal||1}setGoal(t,e){this.goals[t]=Math.max(1,e)}save(){try{localStorage.setItem(bl,JSON.stringify(this.state))}catch{}}isDone(t){return!!this.state.done[t]}count(t){return this.state.counts[t]||0}progress(t,e){if(this.isDone(t))return;const n=this.state.counts[t]||0;e<=n||(this.state.counts[t]=e,e>=this.goals[t]?this.finish(t):Math.floor(e)!==Math.floor(n)&&this.saveSoon())}mark(t,e){const n=`${t}:${e}`;return this.state.seen[n]?!1:(this.state.seen[n]=1,this.progress(t,this.count(t)+1),this.save(),!0)}finish(t){if(this.isDone(t))return;this.state.done[t]=Date.now(),this.state.counts[t]=this.goals[t],this.save();const e=ss.find(n=>n.id===t);this.onDone?.(e,this.doneCount(),ss.length)}saveSoon(){clearTimeout(this._t),this._t=setTimeout(()=>this.save(),1500)}doneCount(){return ss.filter(t=>this.isDone(t.id)).length}list(){return ss.map(t=>({...t,done:this.isDone(t.id),count:Math.min(this.count(t.id),this.goals[t.id]),goal:this.goals[t.id]}))}reset(){this.state={done:{},counts:{},seen:{}},this.save()}}const Sa={low:{name:"low",dpr:1,grass:26e3,grassRadius:26,flowers:1500,trees:1500,bushes:300,terrainSkip:1,petals:900,rain:2500,antialias:!1,low:!0,colorRes:1024},medium:{name:"medium",dpr:1.25,grass:7e4,grassRadius:38,flowers:4e3,trees:3200,bushes:700,terrainSkip:1,petals:1e3,rain:5e3,antialias:!0,colorRes:2048},high:{name:"high",dpr:1.75,grass:15e4,grassRadius:52,flowers:7e3,trees:6e3,bushes:1200,terrainSkip:1,petals:1600,rain:8e3,antialias:!0,colorRes:2048}},bg=()=>{try{const i=localStorage.getItem("village_quality_v1");if(i&&Sa[i])return i}catch{}const s=matchMedia("(pointer: coarse)").matches,t=navigator.deviceMemory||4,e=navigator.hardwareConcurrency||4;let n="";try{const r=document.createElement("canvas").getContext("webgl2"),a=r&&r.getExtension("WEBGL_debug_renderer_info");n=a?String(r.getParameter(a.UNMASKED_RENDERER_WEBGL)):"",r?.getExtension("WEBGL_lose_context")?.loseContext()}catch{}return/swiftshader|llvmpipe|software|basic render/i.test(n)?"low":s?t>=6&&e>=8?"medium":"low":/intel|uhd|iris|mali|adreno|powervr/i.test(n)||e<=4?"medium":"high"},Ag=()=>{try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}};class wg{constructor(){this.map=new Map}on(t,e){return this.map.has(t)||this.map.set(t,new Set),this.map.get(t).add(e),()=>this.map.get(t).delete(e)}emit(t,...e){this.map.get(t)?.forEach(n=>n(...e))}}const Eg=()=>[[Tt.lake.island.x,3.5,Tt.lake.island.z],[Tt.bridges[0].x,.9,Tt.bridges[0].z],[Tt.shrine.x-6,null,Tt.shrine.z-9],[Tt.lake.x-40,400,Tt.lake.z+60],[208,null,120],[Tt.ponds[0].x,.8,Tt.ponds[0].z],[Tt.ponds[1].x,.8,Tt.ponds[1].z],[-285,null,125],[430,null,110],[-200,null,296]],Tg=()=>{const s=new be,t=[0,0,.5,0,.18,0,0,0,-.5,0,.1,.1,.7,.35,-.1,0,.1,-.2,0,.1,.1,-.7,.35,-.1,0,.1,-.2,0,.05,.3,0,.45,.62,0,.1,.4,0,.05,-.3,0,.4,-.66,0,.1,-.4];return s.setAttribute("position",new Jt(t,3)),s.computeVertexNormals(),s};class Rg{constructor(t,e={}){this.canvas=t,this.hooks=e,this.events=new wg,this.tierName=bg(),this.tier={...Sa[this.tierName]},this.mode="loading",this.view="third",this.vehicle=null,this.paused=!1,this.reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,this.last=0,this.frameTimes=[],this.dprScale=1,this.lastHud=0,this.messages=[],this.sakuraTime=0,this.disposed=!1}async init(t=[]){this.timings=[];const e=performance.now(),n=(b,x)=>{this.timings.push([x,Math.round(performance.now()-e)]),this.hooks.onLoad?.(b,x)};n(.02,"Raising the mountains");const i=new Km({canvas:this.canvas,antialias:this.tier.antialias,powerPreference:"high-performance"});i.setPixelRatio(Math.min(window.devicePixelRatio||1,this.tier.dpr)),i.outputColorSpace=Be,i.toneMapping=0,this.renderer=i,this.canvas.addEventListener("webglcontextlost",b=>{b.preventDefault(),this.hooks.onLost?.()});const r=this.scene=new Vc;r.fog=new wa(new Ht("#b9d8f2"),62e-5);const a=this.camera=new _n(62,1,.1,9e3);this.resize(),_e.uNoise.value=n0(256),_e.uSunDir.value.copy(ar);const o=new Xh("#c4e4ff","#78965a",1.9),l=new Kh("#fff3d6",2.45);l.position.copy(ar).multiplyScalar(100),r.add(o,l),this.lights={hemi:o,sun:l};const c=this.world=await jm(this.tier,b=>n(b*.7,"Raising the mountains"));n(.42,"Painting the fields"),await new Promise(b=>setTimeout(b,0));const h=t0(c,this.tier.colorRes);this.paint=h,this.maskAt=fl(h),this.colliders=new Z0,this.decks=[],n(.55,"Building the village"),await new Promise(b=>setTimeout(b,0));try{await document.fonts?.load?.('48px "Nanum Pen Script"')}catch{}W0("Nanum Pen Script");const u=K0(c,this.colliders,t,r);this.village=u,this.decks=u.decks,this.places=u.places,n(.65,"Planting trees"),await new Promise(b=>setTimeout(b,0));const d=O0(c,this.maskAt,this.colliders,this.tier);this.placed=d,e0(h,{trees:d.trees,footprints:u.footprints},ar),this.maskAt=fl(h),r.add(B0(d)),n(.78,"Filling the river"),await new Promise(b=>setTimeout(b,0));const f=new ai(h.color);f.colorSpace=Be,f.flipY=!1,f.anisotropy=i.capabilities.getMaxAnisotropy();const p=new ai(h.mask);p.flipY=!1,p.colorSpace="";const S=v0(c);r.add(a0(c,f,this.tier)),r.add(c0(c,this.tier));const v=new T0(c,S);r.add(v.mesh),v.paddyMesh&&r.add(v.paddyMesh),this.grass=new _0(S,p,c,this.tier),r.add(this.grass.mesh),this.flowers=new S0(S,p,c,this.tier),r.add(this.flowers.mesh),this.sky=new f0(r,this.tier),this.weather=new cg,this.audio=new hg,this.fx=new gg,r.add(this.fx.mesh),this.petals=new fg(d.trees,this.tier.petals),r.add(this.petals.mesh),this.rain=new mg(this.tier.rain),r.add(this.rain.mesh),this.critters=new vg(r,this),n(.9,"Waking everyone up"),this.player=new rg(this),this.player.teleport(4,12),this.player.yaw=Math.atan2(56,-52),this.character=new $0("blazer"),r.add(this.character.root),this.shadow=new Ut(new Aa(.55,20).rotateX(-Math.PI/2),new yr({color:"#1d3a1f",transparent:!0,opacity:.32,depthWrite:!1})),r.add(this.shadow),this.vehicles=yg(this,Tt),this.rig=new ag(a,this),this.input=new lg(this.canvas),this.quests=new Sg((b,x,A)=>{this.audio.chime(),this.hooks.onAchievement?.(b,x,A)}),this.quests.setGoal("workshops",Math.max(1,Math.min(t.length,6)));const m=Tg(),M=ae("#fffaf0",{side:2,emissive:"#fff1c4",emissiveIntensity:.25});this.cranes=Eg().map(([b,x,A],y)=>{const g=new Ut(m,M),w=x??c.heightAt(b,A)+1.6;g.position.set(b,w,A),g.scale.setScalar(1.2),g.userData={i:y,base:w};const C=this.quests.state.seen[`cranes:${y}`];return g.visible=!C,r.add(g),g}),n(.86,"Drawing the map"),this.mapImage=this.makeMapImage(),n(.88,"Drawing the map"),this.weather.listeners.add(b=>{b==="rain"&&this.say("A shower is passing over the valley"),b==="rainbow"&&this.say("The rain has stopped. Look for the rainbow")}),this.rig.update(0,this.input,"attract"),i.compile(r,a),n(1,"Ready"),this.mode="attract",this.last=performance.now(),this.loop=this.loop.bind(this),this.raf=requestAnimationFrame(this.loop),this.onResize=()=>this.resize(),window.addEventListener("resize",this.onResize),this.onVisibility=()=>{document.hidden?this.audio.suspend(!0):this.mode==="play"&&!this.paused&&this.audio.suspend(!1)},document.addEventListener("visibilitychange",this.onVisibility)}makeMapImage(){const{world:t,paint:e}=this,n=1024,i=document.createElement("canvas");i.width=i.height=n;const r=i.getContext("2d");r.drawImage(e.color,0,0,n,n);const a=r.getImageData(0,0,n,n),o=a.data,l=fe*2/n;for(let c=0;c<n;c++)for(let h=0;h<n;h++){const u=-fe+h*l,d=-fe+c*l,f=t.heightAt(u,d),p=(c*n+h)*4;if(f<Se){const M=Math.min(1,-f/5);o[p]=90-M*50,o[p+1]=190-M*70,o[p+2]=215-M*30;continue}const S=t.heightAt(u+l,d)-t.heightAt(u-l,d),v=t.heightAt(u,d+l)-t.heightAt(u,d-l),m=Math.max(.7,Math.min(1.18,1+(-S*.5-v*.7)/l*.18));o[p]=Math.min(255,o[p]*m),o[p+1]=Math.min(255,o[p+1]*m),o[p+2]=Math.min(255,o[p+2]*m)}return r.putImageData(a,0,0),i.toDataURL("image/jpeg",.86)}layoutInfo(){return Tt}resize(){const t=this.canvas.clientWidth||window.innerWidth,e=this.canvas.clientHeight||window.innerHeight;this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix()}start(t=!1){this.mode!=="play"&&(this.mode="play",this.input.enabled=!0,this.audio.start(),this.rig.yaw=this.player.yaw,this.rig.snap(),this.say(t?"Move with the stick on the left, drag on the right to look around.":"WASD or the arrow keys to walk. Click the world to look around with the mouse."))}setPaused(t){this.paused=t,this.input&&(this.input.enabled=!t&&this.mode==="play"),t&&(this.input?.unlock(),this.input?.down.clear())}setView(t){this.view=t,this.rig.first=t==="first",this.character.setFirstPerson(t==="first"),t==="first"&&this.quests.finish("firstperson")}toggleView(){this.setView(this.view==="first"?"third":"first"),this.hooks.onView?.(this.view)}setQuality(t){if(Sa[t]){try{localStorage.setItem("village_quality_v1",t)}catch{}this.hooks.onReload?.()}}setOutfit(t){this.character.setOutfit(t),this.character.setFirstPerson(this.view==="first")}teleport(t,e,n){this.vehicle&&this.exitVehicle(),this.player.mode==="fly"&&(this.player.mode="walk");let i=t,r=e;for(let a=0;a<24&&this.colliders.blocked(i,r,.6,this.world.heightAt(i,r));a++){const o=a*2.4;i=t+Math.cos(o)*(2+a*.6),r=e+Math.sin(o)*(2+a*.6)}this.player.teleport(i,r),typeof n=="number"&&Number.isFinite(n)?(this.rig.yaw=n,this.player.yaw=n,this.rig.pitch=.15):n&&Number.isFinite(n.x)&&Number.isFinite(n.z)&&(this.rig.yaw=Math.atan2(n.x-i,n.z-r),this.player.yaw=this.rig.yaw,this.rig.pitch=.15),this.rig.snap(),this.audio.whoosh(1),this.fx.sparkle(i,this.player.pos.y+1,r),this.quests.finish("teleport")}say(t){this.hooks.onMessage?.(t)}loop(){if(this.disposed)return;this.raf=requestAnimationFrame(this.loop);const t=performance.now(),e=Math.min(.05,(t-this.last)/1e3);if(this.last=t,this.paused)return;_e.uTime.value+=e,this.weather.update(e),_e.uWind.value.copy(this.weather.windVec),_e.uWet.value=this.weather.wet,_e.uCloudCover.value=this.weather.cover,_e.uCloudOff.value.x+=this.weather.windVec.x*e*.0035,_e.uCloudOff.value.y+=this.weather.windVec.y*e*.0035,this.scene.fog.color.set("#b9d8f2").lerp(new Ht("#a9b4bf"),this.weather.wet*.8),this.lights.sun.intensity=2.45*(1-this.weather.wet*.5),this.lights.hemi.color.set("#c4e4ff").lerp(new Ht("#aab4c0"),this.weather.wet),this.mode==="play"?this.step(e):this.rig.update(e,this.input,"attract");const n=this.mode==="play"?this.vehicle?this.vehicle.pos:this.player.pos:this.camera.position,i=[{x:this.player.pos.x,z:this.player.pos.z,r:1.1,k:this.vehicle||this.player.mode!=="walk"?0:1}];this.vehicle&&i.push({x:this.vehicle.pos.x,z:this.vehicle.pos.z,r:this.vehicle.kind==="truck"?2.4:0,k:this.vehicle.kind==="truck"?1.2:0}),this.player.mode==="fly"&&this.player.pos.y-this.world.heightAt(this.player.pos.x,this.player.pos.z)<6&&i.push({x:this.player.pos.x,z:this.player.pos.z,r:5,k:.8}),this.grass.update(n,i),this.flowers.update(n),this.petals.update(e,n),this.sky.update(e,this.camera,this.weather),this.rain.update(this.camera,this.weather.rain),this.fx.update(e),this.critters.update(e,n),this.village.update(_e.uTime.value,this.weather.windVec);for(const r of this.cranes)r.visible&&(r.rotation.y+=e*.8,r.position.y=r.userData.base+Math.sin(_e.uTime.value*1.5+r.userData.i)*.25);this.renderer.render(this.scene,this.camera),this.govern(e)}step(t){const{input:e,player:n}=this;e.take("view")&&this.toggleView(),e.take("map")&&this.hooks.onOpen?.({kind:"map"}),e.take("journal")&&this.hooks.onOpen?.({kind:"journal"}),e.take("tasks")&&this.hooks.onOpen?.({kind:"tasks"}),e.take("escape")&&this.hooks.onOpen?.({kind:"escape"}),this.rig.update(t,e,"play");const i=this.rig.facing();this.vehicle?(e.take("horn")&&this.vehicle.kind==="truck"&&this.audio.horn(),this.vehicle.update(t,e),this.vehicle.seatWorld(n.pos),n.pos.y-=.6,n.yaw=this.vehicle.yaw,n.mode="drive",n.speed=this.vehicle.speed,this.vehicle.kind==="truck"?this.quests.progress("drive",this.vehicle.driven):this.quests.progress("boat",this.vehicle.driven)):n.update(t,e,i,this.rig.pitch);for(const f of this.vehicles)f!==this.vehicle&&(f.speed>.05||f.airborne)&&f.update(t,null);const r=this.nearest();e.take("act")&&this.act(r);const a=this.character;a.root.position.copy(n.pos),a.root.rotation.y=n.yaw,this.vehicle?a.root.rotation.set(this.vehicle.pitch,this.vehicle.yaw,this.vehicle.roll,"YXZ"):a.root.rotation.set(0,n.yaw,0),n.mode==="swim"&&(a.root.position.y=Math.max(n.pos.y,Se-1.05)),a.animate(t,{mode:n.mode,speed:n.speed,grounded:n.grounded,turn:n.turn,climb:n.climb,look:-this.rig.pitch*.5});const o=n.ground(n.pos.x,n.pos.z,n.pos.y+.5).h,l=n.pos.y-o;this.shadow.visible=!this.vehicle&&n.mode!=="swim"&&l<30&&o>Se-.2,this.shadow.position.set(n.pos.x,o+.05,n.pos.z),this.shadow.scale.setScalar(Math.max(.3,1-l*.04)),this.shadow.material.opacity=.32*Math.max(0,1-l/30);const c=n.stats;this.quests.progress("meadow",c.grassWalked),this.quests.progress("swim",c.swam),n.pos.y>this.sky.cloudLayer+20&&this.quests.finish("fly"),Tt.summit&&Math.hypot(n.pos.x-Tt.summit.x,n.pos.z-Tt.summit.z)<9&&Math.abs(n.pos.y-Tt.summit.h)<6&&this.quests.finish("summit");const h=Tt.lake.island;Math.hypot(n.pos.x-h.x,n.pos.z-h.z)<h.r*.8&&n.mode==="walk"&&n.grounded&&this.quests.finish("island"),this.weather.rain>.5&&!this.vehicle&&this.quests.finish("rain"),this.petals.under(n.pos)&&n.mode==="walk"&&(this.sakuraTime+=t,this.sakuraTime>3&&this.quests.finish("sakura"));for(const f of this.cranes)f.visible&&(f.position.distanceTo(n.pos)<2.4||this.vehicle&&f.position.distanceTo(this.vehicle.pos)<3.2)&&(f.visible=!1,this.quests.mark("cranes",f.userData.i),this.audio.collect(),this.fx.sparkle(f.position.x,f.position.y,f.position.z),this.say(`Paper crane ${this.quests.count("cranes")} of 10`));const u=this.waterNearby(n.pos);this.audio.ambient(t,{wind:this.weather.windSpeed,flying:n.mode==="fly",speed:n.speed,altitude:Math.max(0,n.pos.y-o),water:u,rain:this.weather.rain,vehicle:this.vehicle?.kind||null,vehicleSpeed:this.vehicle?.speed||0,throttle:this.vehicle?Math.abs(this.vehicle.throttle):0,skid:this.vehicle?.slip||0});const d=performance.now();d-this.lastHud>120&&(this.lastHud=d,this.hooks.onHud?.({x:n.pos.x,z:n.pos.z,alt:Math.round(n.pos.y),heading:i,facing:n.yaw,mode:n.mode,vehicle:this.vehicle?.kind||null,speed:Math.round((this.vehicle?this.vehicle.speed:n.speed)*3.6),prompt:r?{label:r.label,verb:r.verb}:null,weather:this.weather.label(),wind:Math.round(this.weather.windSpeed),view:this.view,locked:e.locked})),e.endFrame()}waterNearby(t){if(!this._wn||performance.now()-this._wn.t>400){let e=0;const n=10;for(const i of[6,14,26])for(let r=0;r<n;r++){const a=r/n*Math.PI*2;this.world.heightAt(t.x+Math.cos(a)*i,t.z+Math.sin(a)*i)<Se&&(e+=i===6?2:i===14?1.3:.7)}this._wn={t:performance.now(),v:Math.min(1,e/18)}}return this._wn.v}nearest(){const t=this.player.pos;if(this.vehicle)return{kind:"exit",label:this.vehicle.kind==="truck"?"Kei truck":"Boat",verb:"Get out"};let e=null,n=1e9;for(const i of this.vehicles){const r=Math.hypot(i.pos.x-t.x,i.pos.z-t.z),a=i.kind==="truck"?3.2:3.6;r<a&&r<n&&Math.abs(i.pos.y-t.y)<3&&(n=r,e={kind:"vehicle",vehicle:i,label:i.kind==="truck"?"Kei truck":"Boat",verb:i.kind==="truck"?"Drive":"Take the boat"})}if(e)return e;for(const i of this.places){if(i.quiet)continue;const r=Math.hypot(i.x-t.x,i.z-t.z);r<i.r&&r<n&&Math.abs(i.y-t.y)<4&&(n=r,e={...i,kind:i.kind,place:i})}return e}act(t){if(!t)return;if(t.kind==="exit")return this.exitVehicle();if(t.kind==="vehicle")return this.enterVehicle(t.vehicle);const e=t.place;if(e.kind==="vending"){this.audio.clunk(),this.quests.finish("drink");const n=["a cold ramune","a can of green tea","a peach soda","a cold coffee","a melon soda"];this.say(`You bought ${n[Math.floor(Math.random()*n.length)]}. Refreshing.`);return}e.kind==="notes"&&(this.audio.bell(),this.quests.finish("bell")),e.kind==="about"&&this.quests.finish("home"),e.kind==="experience"&&this.quests.finish("board"),e.kind==="skills"&&this.quests.finish("skills"),e.kind==="contact"&&this.quests.finish("post"),e.kind==="project"&&this.quests.mark("workshops",e.key),this.hooks.onOpen?.({kind:e.kind,place:e})}enterVehicle(t){this.player.mode!=="fly"&&(this.vehicle=t,this.player.mode="drive",this.shadow.visible=!1,this.say(t.kind==="truck"?"W to drive, S to brake and reverse, A and D to steer, Space for the handbrake, H for the horn":"W for the motor, A and D to steer"),this.audio.thud(.2))}exitVehicle(){const t=this.vehicle;if(!t)return;this.vehicle=null;const{rx:e,rz:n}=t.axes(),i=[[-e*1.8,-n*1.8],[e*1.8,n*1.8],[Math.sin(t.yaw)*3.2,Math.cos(t.yaw)*3.2]];let r=!1;for(const[a,o]of i){const l=t.pos.x+a,c=t.pos.z+o,h=this.player.ground(l,c);if(!this.colliders.blocked(l,c,.4,h.h)&&(t.kind==="truck"||h.h>Se-.6)){this.player.pos.set(l,Math.max(h.h,t.pos.y),c),r=!0;break}}r||this.player.pos.set(t.pos.x-e*1.8,t.pos.y+.2,t.pos.z-n*1.8),this.player.vel.set(t.vel.x*.3,0,t.vel.y*.3),this.player.mode="walk",this.player.grounded=!1,Se-this.player.ground(this.player.pos.x,this.player.pos.z).h>1.3&&(this.player.mode="swim")}govern(t){if(this.frameTimes.push(t),this.frameTimes.length<90)return;const e=this.frameTimes.reduce((r,a)=>r+a,0)/this.frameTimes.length;this.frameTimes.length=0;const n=Math.min(window.devicePixelRatio||1,this.tier.dpr);e>1/40?this.dprScale>.6?this.dprScale-=.15:(this.grassScale===void 0||this.grassScale>.4)&&(this.grassScale=(this.grassScale??1)-.2,this.grass.setDensity(this.grassScale)):e<1/58&&this.dprScale<1&&(this.dprScale=Math.min(1,this.dprScale+.1));const i=Math.max(.6,n*this.dprScale);Math.abs(this.renderer.getPixelRatio()-i)>.01&&(this.renderer.setPixelRatio(i),this.resize())}dispose(){this.disposed=!0,cancelAnimationFrame(this.raf),window.removeEventListener("resize",this.onResize),document.removeEventListener("visibilitychange",this.onVisibility),this.input?.dispose(),this.audio?.stop(),this.scene?.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(n=>{for(const i of Object.keys(n))n[i]&&n[i].isTexture&&n[i].dispose();n.dispose()})}),this.renderer?.dispose()}}export{Rg as Game,Sa as TIERS,bg as detectTier,Ag as webglAvailable};
