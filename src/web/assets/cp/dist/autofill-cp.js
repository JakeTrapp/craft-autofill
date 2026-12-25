/**
* @vue/shared v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/function Ws(e){const t=Object.create(null);for(const o of e.split(","))t[o]=1;return o=>o in t}const ft={},Io=[],Ae=()=>{},Ga=()=>!1,Rn=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&(e.charCodeAt(2)>122||e.charCodeAt(2)<97),Gs=e=>e.startsWith("onUpdate:"),Bt=Object.assign,Ys=(e,t)=>{const o=e.indexOf(t);o>-1&&e.splice(o,1)},du=Object.prototype.hasOwnProperty,pt=(e,t)=>du.call(e,t),J=Array.isArray,Do=e=>qi(e)==="[object Map]",In=e=>qi(e)==="[object Set]",jr=e=>qi(e)==="[object Date]",it=e=>typeof e=="function",Et=e=>typeof e=="string",ve=e=>typeof e=="symbol",gt=e=>e!==null&&typeof e=="object",Ya=e=>(gt(e)||it(e))&&it(e.then)&&it(e.catch),Xa=Object.prototype.toString,qi=e=>Xa.call(e),uu=e=>qi(e).slice(8,-1),Ja=e=>qi(e)==="[object Object]",Xs=e=>Et(e)&&e!=="NaN"&&e[0]!=="-"&&""+parseInt(e,10)===e,_i=Ws(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"),Dn=e=>{const t=Object.create(null);return(o=>t[o]||(t[o]=e(o)))},pu=/-\w/g,eo=Dn(e=>e.replace(pu,t=>t.slice(1).toUpperCase())),hu=/\B([A-Z])/g,no=Dn(e=>e.replace(hu,"-$1").toLowerCase()),Za=Dn(e=>e.charAt(0).toUpperCase()+e.slice(1)),ss=Dn(e=>e?`on${Za(e)}`:""),to=(e,t)=>!Object.is(e,t),sn=(e,...t)=>{for(let o=0;o<e.length;o++)e[o](...t)},Qa=(e,t,o,i=!1)=>{Object.defineProperty(e,t,{configurable:!0,enumerable:!1,writable:i,value:o})},hn=e=>{const t=parseFloat(e);return isNaN(t)?e:t};let Br;const Fn=()=>Br||(Br=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});function Js(e){if(J(e)){const t={};for(let o=0;o<e.length;o++){const i=e[o],n=Et(i)?vu(i):Js(i);if(n)for(const s in n)t[s]=n[s]}return t}else if(Et(e)||gt(e))return e}const fu=/;(?![^(]*\))/g,gu=/:([^]+)/,mu=/\/\*[^]*?\*\//g;function vu(e){const t={};return e.replace(mu,"").split(fu).forEach(o=>{if(o){const i=o.split(gu);i.length>1&&(t[i[0].trim()]=i[1].trim())}}),t}function ge(e){let t="";if(Et(e))t=e;else if(J(e))for(let o=0;o<e.length;o++){const i=ge(e[o]);i&&(t+=i+" ")}else if(gt(e))for(const o in e)e[o]&&(t+=o+" ");return t.trim()}const bu="itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,readonly",yu=Ws(bu);function tl(e){return!!e||e===""}function ku(e,t){if(e.length!==t.length)return!1;let o=!0;for(let i=0;o&&i<e.length;i++)o=Nn(e[i],t[i]);return o}function Nn(e,t){if(e===t)return!0;let o=jr(e),i=jr(t);if(o||i)return o&&i?e.getTime()===t.getTime():!1;if(o=ve(e),i=ve(t),o||i)return e===t;if(o=J(e),i=J(t),o||i)return o&&i?ku(e,t):!1;if(o=gt(e),i=gt(t),o||i){if(!o||!i)return!1;const n=Object.keys(e).length,s=Object.keys(t).length;if(n!==s)return!1;for(const r in e){const a=e.hasOwnProperty(r),l=t.hasOwnProperty(r);if(a&&!l||!a&&l||!Nn(e[r],t[r]))return!1}}return String(e)===String(t)}function wu(e,t){return e.findIndex(o=>Nn(o,t))}const el=e=>!!(e&&e.__v_isRef===!0),rt=e=>Et(e)?e:e==null?"":J(e)||gt(e)&&(e.toString===Xa||!it(e.toString))?el(e)?rt(e.value):JSON.stringify(e,ol,2):String(e),ol=(e,t)=>el(t)?ol(e,t.value):Do(t)?{[`Map(${t.size})`]:[...t.entries()].reduce((o,[i,n],s)=>(o[rs(i,s)+" =>"]=n,o),{})}:In(t)?{[`Set(${t.size})`]:[...t.values()].map(o=>rs(o))}:ve(t)?rs(t):gt(t)&&!J(t)&&!Ja(t)?String(t):t,rs=(e,t="")=>{var o;return ve(e)?`Symbol(${(o=e.description)!=null?o:t})`:e};/**
* @vue/reactivity v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/let Jt;class xu{constructor(t=!1){this.detached=t,this._active=!0,this._on=0,this.effects=[],this.cleanups=[],this._isPaused=!1,this.parent=Jt,!t&&Jt&&(this.index=(Jt.scopes||(Jt.scopes=[])).push(this)-1)}get active(){return this._active}pause(){if(this._active){this._isPaused=!0;let t,o;if(this.scopes)for(t=0,o=this.scopes.length;t<o;t++)this.scopes[t].pause();for(t=0,o=this.effects.length;t<o;t++)this.effects[t].pause()}}resume(){if(this._active&&this._isPaused){this._isPaused=!1;let t,o;if(this.scopes)for(t=0,o=this.scopes.length;t<o;t++)this.scopes[t].resume();for(t=0,o=this.effects.length;t<o;t++)this.effects[t].resume()}}run(t){if(this._active){const o=Jt;try{return Jt=this,t()}finally{Jt=o}}}on(){++this._on===1&&(this.prevScope=Jt,Jt=this)}off(){this._on>0&&--this._on===0&&(Jt=this.prevScope,this.prevScope=void 0)}stop(t){if(this._active){this._active=!1;let o,i;for(o=0,i=this.effects.length;o<i;o++)this.effects[o].stop();for(this.effects.length=0,o=0,i=this.cleanups.length;o<i;o++)this.cleanups[o]();if(this.cleanups.length=0,this.scopes){for(o=0,i=this.scopes.length;o<i;o++)this.scopes[o].stop(!0);this.scopes.length=0}if(!this.detached&&this.parent&&!t){const n=this.parent.scopes.pop();n&&n!==this&&(this.parent.scopes[this.index]=n,n.index=this.index)}this.parent=void 0}}}function _u(){return Jt}let mt;const as=new WeakSet;class il{constructor(t){this.fn=t,this.deps=void 0,this.depsTail=void 0,this.flags=5,this.next=void 0,this.cleanup=void 0,this.scheduler=void 0,Jt&&Jt.active&&Jt.effects.push(this)}pause(){this.flags|=64}resume(){this.flags&64&&(this.flags&=-65,as.has(this)&&(as.delete(this),this.trigger()))}notify(){this.flags&2&&!(this.flags&32)||this.flags&8||sl(this)}run(){if(!(this.flags&1))return this.fn();this.flags|=2,Ur(this),rl(this);const t=mt,o=me;mt=this,me=!0;try{return this.fn()}finally{al(this),mt=t,me=o,this.flags&=-3}}stop(){if(this.flags&1){for(let t=this.deps;t;t=t.nextDep)tr(t);this.deps=this.depsTail=void 0,Ur(this),this.onStop&&this.onStop(),this.flags&=-2}}trigger(){this.flags&64?as.add(this):this.scheduler?this.scheduler():this.runIfDirty()}runIfDirty(){Cs(this)&&this.run()}get dirty(){return Cs(this)}}let nl=0,Si,Ei;function sl(e,t=!1){if(e.flags|=8,t){e.next=Ei,Ei=e;return}e.next=Si,Si=e}function Zs(){nl++}function Qs(){if(--nl>0)return;if(Ei){let t=Ei;for(Ei=void 0;t;){const o=t.next;t.next=void 0,t.flags&=-9,t=o}}let e;for(;Si;){let t=Si;for(Si=void 0;t;){const o=t.next;if(t.next=void 0,t.flags&=-9,t.flags&1)try{t.trigger()}catch(i){e||(e=i)}t=o}}if(e)throw e}function rl(e){for(let t=e.deps;t;t=t.nextDep)t.version=-1,t.prevActiveLink=t.dep.activeLink,t.dep.activeLink=t}function al(e){let t,o=e.depsTail,i=o;for(;i;){const n=i.prevDep;i.version===-1?(i===o&&(o=n),tr(i),Su(i)):t=i,i.dep.activeLink=i.prevActiveLink,i.prevActiveLink=void 0,i=n}e.deps=t,e.depsTail=o}function Cs(e){for(let t=e.deps;t;t=t.nextDep)if(t.dep.version!==t.version||t.dep.computed&&(ll(t.dep.computed)||t.dep.version!==t.version))return!0;return!!e._dirty}function ll(e){if(e.flags&4&&!(e.flags&16)||(e.flags&=-17,e.globalVersion===Li)||(e.globalVersion=Li,!e.isSSR&&e.flags&128&&(!e.deps&&!e._dirty||!Cs(e))))return;e.flags|=2;const t=e.dep,o=mt,i=me;mt=e,me=!0;try{rl(e);const n=e.fn(e._value);(t.version===0||to(n,e._value))&&(e.flags|=128,e._value=n,t.version++)}catch(n){throw t.version++,n}finally{mt=o,me=i,al(e),e.flags&=-3}}function tr(e,t=!1){const{dep:o,prevSub:i,nextSub:n}=e;if(i&&(i.nextSub=n,e.prevSub=void 0),n&&(n.prevSub=i,e.nextSub=void 0),o.subs===e&&(o.subs=i,!i&&o.computed)){o.computed.flags&=-5;for(let s=o.computed.deps;s;s=s.nextDep)tr(s,!0)}!t&&!--o.sc&&o.map&&o.map.delete(o.key)}function Su(e){const{prevDep:t,nextDep:o}=e;t&&(t.nextDep=o,e.prevDep=void 0),o&&(o.prevDep=t,e.nextDep=void 0)}let me=!0;const cl=[];function Ue(){cl.push(me),me=!1}function He(){const e=cl.pop();me=e===void 0?!0:e}function Ur(e){const{cleanup:t}=e;if(e.cleanup=void 0,t){const o=mt;mt=void 0;try{t()}finally{mt=o}}}let Li=0;class Eu{constructor(t,o){this.sub=t,this.dep=o,this.version=o.version,this.nextDep=this.prevDep=this.nextSub=this.prevSub=this.prevActiveLink=void 0}}class er{constructor(t){this.computed=t,this.version=0,this.activeLink=void 0,this.subs=void 0,this.map=void 0,this.key=void 0,this.sc=0,this.__v_skip=!0}track(t){if(!mt||!me||mt===this.computed)return;let o=this.activeLink;if(o===void 0||o.sub!==mt)o=this.activeLink=new Eu(mt,this),mt.deps?(o.prevDep=mt.depsTail,mt.depsTail.nextDep=o,mt.depsTail=o):mt.deps=mt.depsTail=o,dl(o);else if(o.version===-1&&(o.version=this.version,o.nextDep)){const i=o.nextDep;i.prevDep=o.prevDep,o.prevDep&&(o.prevDep.nextDep=i),o.prevDep=mt.depsTail,o.nextDep=void 0,mt.depsTail.nextDep=o,mt.depsTail=o,mt.deps===o&&(mt.deps=i)}return o}trigger(t){this.version++,Li++,this.notify(t)}notify(t){Zs();try{for(let o=this.subs;o;o=o.prevSub)o.sub.notify()&&o.sub.dep.notify()}finally{Qs()}}}function dl(e){if(e.dep.sc++,e.sub.flags&4){const t=e.dep.computed;if(t&&!e.dep.subs){t.flags|=20;for(let i=t.deps;i;i=i.nextDep)dl(i)}const o=e.dep.subs;o!==e&&(e.prevSub=o,o&&(o.nextSub=e)),e.dep.subs=e}}const As=new WeakMap,go=Symbol(""),$s=Symbol(""),Oi=Symbol("");function Ft(e,t,o){if(me&&mt){let i=As.get(e);i||As.set(e,i=new Map);let n=i.get(o);n||(i.set(o,n=new er),n.map=i,n.key=o),n.track()}}function De(e,t,o,i,n,s){const r=As.get(e);if(!r){Li++;return}const a=l=>{l&&l.trigger()};if(Zs(),t==="clear")r.forEach(a);else{const l=J(e),d=l&&Xs(o);if(l&&o==="length"){const u=Number(i);r.forEach((p,c)=>{(c==="length"||c===Oi||!ve(c)&&c>=u)&&a(p)})}else switch((o!==void 0||r.has(void 0))&&a(r.get(o)),d&&a(r.get(Oi)),t){case"add":l?d&&a(r.get("length")):(a(r.get(go)),Do(e)&&a(r.get($s)));break;case"delete":l||(a(r.get(go)),Do(e)&&a(r.get($s)));break;case"set":Do(e)&&a(r.get(go));break}}Qs()}function To(e){const t=ut(e);return t===e?t:(Ft(t,"iterate",Oi),pe(e)?t:t.map(Rt))}function jn(e){return Ft(e=ut(e),"iterate",Oi),e}const Cu={__proto__:null,[Symbol.iterator](){return ls(this,Symbol.iterator,Rt)},concat(...e){return To(this).concat(...e.map(t=>J(t)?To(t):t))},entries(){return ls(this,"entries",e=>(e[1]=Rt(e[1]),e))},every(e,t){return Le(this,"every",e,t,void 0,arguments)},filter(e,t){return Le(this,"filter",e,t,o=>o.map(Rt),arguments)},find(e,t){return Le(this,"find",e,t,Rt,arguments)},findIndex(e,t){return Le(this,"findIndex",e,t,void 0,arguments)},findLast(e,t){return Le(this,"findLast",e,t,Rt,arguments)},findLastIndex(e,t){return Le(this,"findLastIndex",e,t,void 0,arguments)},forEach(e,t){return Le(this,"forEach",e,t,void 0,arguments)},includes(...e){return cs(this,"includes",e)},indexOf(...e){return cs(this,"indexOf",e)},join(e){return To(this).join(e)},lastIndexOf(...e){return cs(this,"lastIndexOf",e)},map(e,t){return Le(this,"map",e,t,void 0,arguments)},pop(){return vi(this,"pop")},push(...e){return vi(this,"push",e)},reduce(e,...t){return Hr(this,"reduce",e,t)},reduceRight(e,...t){return Hr(this,"reduceRight",e,t)},shift(){return vi(this,"shift")},some(e,t){return Le(this,"some",e,t,void 0,arguments)},splice(...e){return vi(this,"splice",e)},toReversed(){return To(this).toReversed()},toSorted(e){return To(this).toSorted(e)},toSpliced(...e){return To(this).toSpliced(...e)},unshift(...e){return vi(this,"unshift",e)},values(){return ls(this,"values",Rt)}};function ls(e,t,o){const i=jn(e),n=i[t]();return i!==e&&!pe(e)&&(n._next=n.next,n.next=()=>{const s=n._next();return s.done||(s.value=o(s.value)),s}),n}const Au=Array.prototype;function Le(e,t,o,i,n,s){const r=jn(e),a=r!==e&&!pe(e),l=r[t];if(l!==Au[t]){const p=l.apply(e,s);return a?Rt(p):p}let d=o;r!==e&&(a?d=function(p,c){return o.call(this,Rt(p),c,e)}:o.length>2&&(d=function(p,c){return o.call(this,p,c,e)}));const u=l.call(r,d,i);return a&&n?n(u):u}function Hr(e,t,o,i){const n=jn(e);let s=o;return n!==e&&(pe(e)?o.length>3&&(s=function(r,a,l){return o.call(this,r,a,l,e)}):s=function(r,a,l){return o.call(this,r,Rt(a),l,e)}),n[t](s,...i)}function cs(e,t,o){const i=ut(e);Ft(i,"iterate",Oi);const n=i[t](...o);return(n===-1||n===!1)&&nr(o[0])?(o[0]=ut(o[0]),i[t](...o)):n}function vi(e,t,o=[]){Ue(),Zs();const i=ut(e)[t].apply(e,o);return Qs(),He(),i}const $u=Ws("__proto__,__v_isRef,__isVue"),ul=new Set(Object.getOwnPropertyNames(Symbol).filter(e=>e!=="arguments"&&e!=="caller").map(e=>Symbol[e]).filter(ve));function Tu(e){ve(e)||(e=String(e));const t=ut(this);return Ft(t,"has",e),t.hasOwnProperty(e)}class pl{constructor(t=!1,o=!1){this._isReadonly=t,this._isShallow=o}get(t,o,i){if(o==="__v_skip")return t.__v_skip;const n=this._isReadonly,s=this._isShallow;if(o==="__v_isReactive")return!n;if(o==="__v_isReadonly")return n;if(o==="__v_isShallow")return s;if(o==="__v_raw")return i===(n?s?Nu:ml:s?gl:fl).get(t)||Object.getPrototypeOf(t)===Object.getPrototypeOf(i)?t:void 0;const r=J(t);if(!n){let l;if(r&&(l=Cu[o]))return l;if(o==="hasOwnProperty")return Tu}const a=Reflect.get(t,o,jt(t)?t:i);if((ve(o)?ul.has(o):$u(o))||(n||Ft(t,"get",o),s))return a;if(jt(a)){const l=r&&Xs(o)?a:a.value;return n&&gt(l)?zs(l):l}return gt(a)?n?zs(a):Fo(a):a}}class hl extends pl{constructor(t=!1){super(!1,t)}set(t,o,i,n){let s=t[o];if(!this._isShallow){const l=oo(s);if(!pe(i)&&!oo(i)&&(s=ut(s),i=ut(i)),!J(t)&&jt(s)&&!jt(i))return l||(s.value=i),!0}const r=J(t)&&Xs(o)?Number(o)<t.length:pt(t,o),a=Reflect.set(t,o,i,jt(t)?t:n);return t===ut(n)&&(r?to(i,s)&&De(t,"set",o,i):De(t,"add",o,i)),a}deleteProperty(t,o){const i=pt(t,o);t[o];const n=Reflect.deleteProperty(t,o);return n&&i&&De(t,"delete",o,void 0),n}has(t,o){const i=Reflect.has(t,o);return(!ve(o)||!ul.has(o))&&Ft(t,"has",o),i}ownKeys(t){return Ft(t,"iterate",J(t)?"length":go),Reflect.ownKeys(t)}}class zu extends pl{constructor(t=!1){super(!0,t)}set(t,o){return!0}deleteProperty(t,o){return!0}}const Pu=new hl,Mu=new zu,Lu=new hl(!0);const Ts=e=>e,Qi=e=>Reflect.getPrototypeOf(e);function Ou(e,t,o){return function(...i){const n=this.__v_raw,s=ut(n),r=Do(s),a=e==="entries"||e===Symbol.iterator&&r,l=e==="keys"&&r,d=n[e](...i),u=o?Ts:t?fn:Rt;return!t&&Ft(s,"iterate",l?$s:go),{next(){const{value:p,done:c}=d.next();return c?{value:p,done:c}:{value:a?[u(p[0]),u(p[1])]:u(p),done:c}},[Symbol.iterator](){return this}}}}function tn(e){return function(...t){return e==="delete"?!1:e==="clear"?void 0:this}}function Ru(e,t){const o={get(n){const s=this.__v_raw,r=ut(s),a=ut(n);e||(to(n,a)&&Ft(r,"get",n),Ft(r,"get",a));const{has:l}=Qi(r),d=t?Ts:e?fn:Rt;if(l.call(r,n))return d(s.get(n));if(l.call(r,a))return d(s.get(a));s!==r&&s.get(n)},get size(){const n=this.__v_raw;return!e&&Ft(ut(n),"iterate",go),n.size},has(n){const s=this.__v_raw,r=ut(s),a=ut(n);return e||(to(n,a)&&Ft(r,"has",n),Ft(r,"has",a)),n===a?s.has(n):s.has(n)||s.has(a)},forEach(n,s){const r=this,a=r.__v_raw,l=ut(a),d=t?Ts:e?fn:Rt;return!e&&Ft(l,"iterate",go),a.forEach((u,p)=>n.call(s,d(u),d(p),r))}};return Bt(o,e?{add:tn("add"),set:tn("set"),delete:tn("delete"),clear:tn("clear")}:{add(n){!t&&!pe(n)&&!oo(n)&&(n=ut(n));const s=ut(this);return Qi(s).has.call(s,n)||(s.add(n),De(s,"add",n,n)),this},set(n,s){!t&&!pe(s)&&!oo(s)&&(s=ut(s));const r=ut(this),{has:a,get:l}=Qi(r);let d=a.call(r,n);d||(n=ut(n),d=a.call(r,n));const u=l.call(r,n);return r.set(n,s),d?to(s,u)&&De(r,"set",n,s):De(r,"add",n,s),this},delete(n){const s=ut(this),{has:r,get:a}=Qi(s);let l=r.call(s,n);l||(n=ut(n),l=r.call(s,n)),a&&a.call(s,n);const d=s.delete(n);return l&&De(s,"delete",n,void 0),d},clear(){const n=ut(this),s=n.size!==0,r=n.clear();return s&&De(n,"clear",void 0,void 0),r}}),["keys","values","entries",Symbol.iterator].forEach(n=>{o[n]=Ou(n,e,t)}),o}function or(e,t){const o=Ru(e,t);return(i,n,s)=>n==="__v_isReactive"?!e:n==="__v_isReadonly"?e:n==="__v_raw"?i:Reflect.get(pt(o,n)&&n in i?o:i,n,s)}const Iu={get:or(!1,!1)},Du={get:or(!1,!0)},Fu={get:or(!0,!1)};const fl=new WeakMap,gl=new WeakMap,ml=new WeakMap,Nu=new WeakMap;function ju(e){switch(e){case"Object":case"Array":return 1;case"Map":case"Set":case"WeakMap":case"WeakSet":return 2;default:return 0}}function Bu(e){return e.__v_skip||!Object.isExtensible(e)?0:ju(uu(e))}function Fo(e){return oo(e)?e:ir(e,!1,Pu,Iu,fl)}function Uu(e){return ir(e,!1,Lu,Du,gl)}function zs(e){return ir(e,!0,Mu,Fu,ml)}function ir(e,t,o,i,n){if(!gt(e)||e.__v_raw&&!(t&&e.__v_isReactive))return e;const s=Bu(e);if(s===0)return e;const r=n.get(e);if(r)return r;const a=new Proxy(e,s===2?i:o);return n.set(e,a),a}function No(e){return oo(e)?No(e.__v_raw):!!(e&&e.__v_isReactive)}function oo(e){return!!(e&&e.__v_isReadonly)}function pe(e){return!!(e&&e.__v_isShallow)}function nr(e){return e?!!e.__v_raw:!1}function ut(e){const t=e&&e.__v_raw;return t?ut(t):e}function Hu(e){return!pt(e,"__v_skip")&&Object.isExtensible(e)&&Qa(e,"__v_skip",!0),e}const Rt=e=>gt(e)?Fo(e):e,fn=e=>gt(e)?zs(e):e;function jt(e){return e?e.__v_isRef===!0:!1}function Ot(e){return vl(e,!1)}function Vu(e){return vl(e,!0)}function vl(e,t){return jt(e)?e:new qu(e,t)}class qu{constructor(t,o){this.dep=new er,this.__v_isRef=!0,this.__v_isShallow=!1,this._rawValue=o?t:ut(t),this._value=o?t:Rt(t),this.__v_isShallow=o}get value(){return this.dep.track(),this._value}set value(t){const o=this._rawValue,i=this.__v_isShallow||pe(t)||oo(t);t=i?t:ut(t),to(t,o)&&(this._rawValue=t,this._value=i?t:Rt(t),this.dep.trigger())}}function tt(e){return jt(e)?e.value:e}const Ku={get:(e,t,o)=>t==="__v_raw"?e:tt(Reflect.get(e,t,o)),set:(e,t,o,i)=>{const n=e[t];return jt(n)&&!jt(o)?(n.value=o,!0):Reflect.set(e,t,o,i)}};function bl(e){return No(e)?e:new Proxy(e,Ku)}class Wu{constructor(t,o,i){this.fn=t,this.setter=o,this._value=void 0,this.dep=new er(this),this.__v_isRef=!0,this.deps=void 0,this.depsTail=void 0,this.flags=16,this.globalVersion=Li-1,this.next=void 0,this.effect=this,this.__v_isReadonly=!o,this.isSSR=i}notify(){if(this.flags|=16,!(this.flags&8)&&mt!==this)return sl(this,!0),!0}get value(){const t=this.dep.track();return ll(this),t&&(t.version=this.dep.version),this._value}set value(t){this.setter&&this.setter(t)}}function Gu(e,t,o=!1){let i,n;return it(e)?i=e:(i=e.get,n=e.set),new Wu(i,n,o)}const en={},gn=new WeakMap;let po;function Yu(e,t=!1,o=po){if(o){let i=gn.get(o);i||gn.set(o,i=[]),i.push(e)}}function Xu(e,t,o=ft){const{immediate:i,deep:n,once:s,scheduler:r,augmentJob:a,call:l}=o,d=E=>n?E:pe(E)||n===!1||n===0?Fe(E,1):Fe(E);let u,p,c,m,v=!1,x=!1;if(jt(e)?(p=()=>e.value,v=pe(e)):No(e)?(p=()=>d(e),v=!0):J(e)?(x=!0,v=e.some(E=>No(E)||pe(E)),p=()=>e.map(E=>{if(jt(E))return E.value;if(No(E))return d(E);if(it(E))return l?l(E,2):E()})):it(e)?t?p=l?()=>l(e,2):e:p=()=>{if(c){Ue();try{c()}finally{He()}}const E=po;po=u;try{return l?l(e,3,[m]):e(m)}finally{po=E}}:p=Ae,t&&n){const E=p,U=n===!0?1/0:n;p=()=>Fe(E(),U)}const A=_u(),T=()=>{u.stop(),A&&A.active&&Ys(A.effects,u)};if(s&&t){const E=t;t=(...U)=>{E(...U),T()}}let R=x?new Array(e.length).fill(en):en;const B=E=>{if(!(!(u.flags&1)||!u.dirty&&!E))if(t){const U=u.run();if(n||v||(x?U.some((Y,V)=>to(Y,R[V])):to(U,R))){c&&c();const Y=po;po=u;try{const V=[U,R===en?void 0:x&&R[0]===en?[]:R,m];R=U,l?l(t,3,V):t(...V)}finally{po=Y}}}else u.run()};return a&&a(B),u=new il(p),u.scheduler=r?()=>r(B,!1):B,m=E=>Yu(E,!1,u),c=u.onStop=()=>{const E=gn.get(u);if(E){if(l)l(E,4);else for(const U of E)U();gn.delete(u)}},t?i?B(!0):R=u.run():r?r(B.bind(null,!0),!0):u.run(),T.pause=u.pause.bind(u),T.resume=u.resume.bind(u),T.stop=T,T}function Fe(e,t=1/0,o){if(t<=0||!gt(e)||e.__v_skip||(o=o||new Map,(o.get(e)||0)>=t))return e;if(o.set(e,t),t--,jt(e))Fe(e.value,t,o);else if(J(e))for(let i=0;i<e.length;i++)Fe(e[i],t,o);else if(In(e)||Do(e))e.forEach(i=>{Fe(i,t,o)});else if(Ja(e)){for(const i in e)Fe(e[i],t,o);for(const i of Object.getOwnPropertySymbols(e))Object.prototype.propertyIsEnumerable.call(e,i)&&Fe(e[i],t,o)}return e}/**
* @vue/runtime-core v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/function Ki(e,t,o,i){try{return i?e(...i):e()}catch(n){Bn(n,t,o)}}function $e(e,t,o,i){if(it(e)){const n=Ki(e,t,o,i);return n&&Ya(n)&&n.catch(s=>{Bn(s,t,o)}),n}if(J(e)){const n=[];for(let s=0;s<e.length;s++)n.push($e(e[s],t,o,i));return n}}function Bn(e,t,o,i=!0){const n=t?t.vnode:null,{errorHandler:s,throwUnhandledErrorInProduction:r}=t&&t.appContext.config||ft;if(t){let a=t.parent;const l=t.proxy,d=`https://vuejs.org/error-reference/#runtime-${o}`;for(;a;){const u=a.ec;if(u){for(let p=0;p<u.length;p++)if(u[p](e,l,d)===!1)return}a=a.parent}if(s){Ue(),Ki(s,null,10,[e,l,d]),He();return}}Ju(e,o,n,i,r)}function Ju(e,t,o,i=!0,n=!1){if(n)throw e;console.error(e)}const Kt=[];let _e=-1;const jo=[];let Xe=null,Lo=0;const yl=Promise.resolve();let mn=null;function mo(e){const t=mn||yl;return e?t.then(this?e.bind(this):e):t}function Zu(e){let t=_e+1,o=Kt.length;for(;t<o;){const i=t+o>>>1,n=Kt[i],s=Ri(n);s<e||s===e&&n.flags&2?t=i+1:o=i}return t}function sr(e){if(!(e.flags&1)){const t=Ri(e),o=Kt[Kt.length-1];!o||!(e.flags&2)&&t>=Ri(o)?Kt.push(e):Kt.splice(Zu(t),0,e),e.flags|=1,kl()}}function kl(){mn||(mn=yl.then(xl))}function Qu(e){J(e)?jo.push(...e):Xe&&e.id===-1?Xe.splice(Lo+1,0,e):e.flags&1||(jo.push(e),e.flags|=1),kl()}function Vr(e,t,o=_e+1){for(;o<Kt.length;o++){const i=Kt[o];if(i&&i.flags&2){if(e&&i.id!==e.uid)continue;Kt.splice(o,1),o--,i.flags&4&&(i.flags&=-2),i(),i.flags&4||(i.flags&=-2)}}}function wl(e){if(jo.length){const t=[...new Set(jo)].sort((o,i)=>Ri(o)-Ri(i));if(jo.length=0,Xe){Xe.push(...t);return}for(Xe=t,Lo=0;Lo<Xe.length;Lo++){const o=Xe[Lo];o.flags&4&&(o.flags&=-2),o.flags&8||o(),o.flags&=-2}Xe=null,Lo=0}}const Ri=e=>e.id==null?e.flags&2?-1:1/0:e.id;function xl(e){try{for(_e=0;_e<Kt.length;_e++){const t=Kt[_e];t&&!(t.flags&8)&&(t.flags&4&&(t.flags&=-2),Ki(t,t.i,t.i?15:14),t.flags&4||(t.flags&=-2))}}finally{for(;_e<Kt.length;_e++){const t=Kt[_e];t&&(t.flags&=-2)}_e=-1,Kt.length=0,wl(),mn=null,(Kt.length||jo.length)&&xl()}}let Nt=null,_l=null;function vn(e){const t=Nt;return Nt=e,_l=e&&e.type.__scopeId||null,t}function yt(e,t=Nt,o){if(!t||e._n)return e;const i=(...n)=>{i._d&&kn(-1);const s=vn(t);let r;try{r=e(...n)}finally{vn(s),i._d&&kn(1)}return r};return i._n=!0,i._c=!0,i._d=!0,i}function Oe(e,t){if(Nt===null)return e;const o=qn(Nt),i=e.dirs||(e.dirs=[]);for(let n=0;n<t.length;n++){let[s,r,a,l=ft]=t[n];s&&(it(s)&&(s={mounted:s,updated:s}),s.deep&&Fe(r),i.push({dir:s,instance:o,value:r,oldValue:void 0,arg:a,modifiers:l}))}return e}function ao(e,t,o,i){const n=e.dirs,s=t&&t.dirs;for(let r=0;r<n.length;r++){const a=n[r];s&&(a.oldValue=s[r].value);let l=a.dir[i];l&&(Ue(),$e(l,o,8,[e.el,a,e,t]),He())}}const Sl=Symbol("_vte"),tp=e=>e.__isTeleport,Ci=e=>e&&(e.disabled||e.disabled===""),qr=e=>e&&(e.defer||e.defer===""),Kr=e=>typeof SVGElement<"u"&&e instanceof SVGElement,Wr=e=>typeof MathMLElement=="function"&&e instanceof MathMLElement,Ps=(e,t)=>{const o=e&&e.to;return Et(o)?t?t(o):null:o},El={name:"Teleport",__isTeleport:!0,process(e,t,o,i,n,s,r,a,l,d){const{mc:u,pc:p,pbc:c,o:{insert:m,querySelector:v,createText:x,createComment:A}}=d,T=Ci(t.props);let{shapeFlag:R,children:B,dynamicChildren:E}=t;if(e==null){const U=t.el=x(""),Y=t.anchor=x("");m(U,o,i),m(Y,o,i);const V=(nt,st)=>{R&16&&u(B,nt,st,n,s,r,a,l)},q=()=>{const nt=t.target=Ps(t.props,v),st=Al(nt,t,x,m);nt&&(r!=="svg"&&Kr(nt)?r="svg":r!=="mathml"&&Wr(nt)&&(r="mathml"),n&&n.isCE&&(n.ce._teleportTargets||(n.ce._teleportTargets=new Set)).add(nt),T||(V(nt,st),rn(t,!1)))};T&&(V(o,Y),rn(t,!0)),qr(t.props)?(t.el.__isMounted=!1,qt(()=>{q(),delete t.el.__isMounted},s)):q()}else{if(qr(t.props)&&e.el.__isMounted===!1){qt(()=>{El.process(e,t,o,i,n,s,r,a,l,d)},s);return}t.el=e.el,t.targetStart=e.targetStart;const U=t.anchor=e.anchor,Y=t.target=e.target,V=t.targetAnchor=e.targetAnchor,q=Ci(e.props),nt=q?o:Y,st=q?U:V;if(r==="svg"||Kr(Y)?r="svg":(r==="mathml"||Wr(Y))&&(r="mathml"),E?(c(e.dynamicChildren,E,nt,n,s,r,a),cr(e,t,!0)):l||p(e,t,nt,st,n,s,r,a,!1),T)q?t.props&&e.props&&t.props.to!==e.props.to&&(t.props.to=e.props.to):on(t,o,U,d,1);else if((t.props&&t.props.to)!==(e.props&&e.props.to)){const It=t.target=Ps(t.props,v);It&&on(t,It,null,d,0)}else q&&on(t,Y,V,d,1);rn(t,T)}},remove(e,t,o,{um:i,o:{remove:n}},s){const{shapeFlag:r,children:a,anchor:l,targetStart:d,targetAnchor:u,target:p,props:c}=e;if(p&&(n(d),n(u)),s&&n(l),r&16){const m=s||!Ci(c);for(let v=0;v<a.length;v++){const x=a[v];i(x,t,o,m,!!x.dynamicChildren)}}},move:on,hydrate:ep};function on(e,t,o,{o:{insert:i},m:n},s=2){s===0&&i(e.targetAnchor,t,o);const{el:r,anchor:a,shapeFlag:l,children:d,props:u}=e,p=s===2;if(p&&i(r,t,o),(!p||Ci(u))&&l&16)for(let c=0;c<d.length;c++)n(d[c],t,o,2);p&&i(a,t,o)}function ep(e,t,o,i,n,s,{o:{nextSibling:r,parentNode:a,querySelector:l,insert:d,createText:u}},p){function c(x,A,T,R){A.anchor=p(r(x),A,a(x),o,i,n,s),A.targetStart=T,A.targetAnchor=R}const m=t.target=Ps(t.props,l),v=Ci(t.props);if(m){const x=m._lpa||m.firstChild;if(t.shapeFlag&16)if(v)c(e,t,x,x&&r(x));else{t.anchor=r(e);let A=x;for(;A;){if(A&&A.nodeType===8){if(A.data==="teleport start anchor")t.targetStart=A;else if(A.data==="teleport anchor"){t.targetAnchor=A,m._lpa=t.targetAnchor&&r(t.targetAnchor);break}}A=r(A)}t.targetAnchor||Al(m,t,u,d),p(x&&r(x),t,m,o,i,n,s)}rn(t,v)}else v&&t.shapeFlag&16&&c(e,t,e,r(e));return t.anchor&&r(t.anchor)}const Cl=El;function rn(e,t){const o=e.ctx;if(o&&o.ut){let i,n;for(t?(i=e.el,n=e.anchor):(i=e.targetStart,n=e.targetAnchor);i&&i!==n;)i.nodeType===1&&i.setAttribute("data-v-owner",o.uid),i=i.nextSibling;o.ut()}}function Al(e,t,o,i){const n=t.targetStart=o(""),s=t.targetAnchor=o("");return n[Sl]=s,e&&(i(n,e),i(s,e)),s}const op=Symbol("_leaveCb");function rr(e,t){e.shapeFlag&6&&e.component?(e.transition=t,rr(e.component.subTree,t)):e.shapeFlag&128?(e.ssContent.transition=t.clone(e.ssContent),e.ssFallback.transition=t.clone(e.ssFallback)):e.transition=t}function qe(e,t){return it(e)?Bt({name:e.name},t,{setup:e}):e}function $l(e){e.ids=[e.ids[0]+e.ids[2]+++"-",0,0]}const bn=new WeakMap;function Ai(e,t,o,i,n=!1){if(J(e)){e.forEach((v,x)=>Ai(v,t&&(J(t)?t[x]:t),o,i,n));return}if(Bo(i)&&!n){i.shapeFlag&512&&i.type.__asyncResolved&&i.component.subTree.component&&Ai(e,t,o,i.component.subTree);return}const s=i.shapeFlag&4?qn(i.component):i.el,r=n?null:s,{i:a,r:l}=e,d=t&&t.r,u=a.refs===ft?a.refs={}:a.refs,p=a.setupState,c=ut(p),m=p===ft?Ga:v=>pt(c,v);if(d!=null&&d!==l){if(Gr(t),Et(d))u[d]=null,m(d)&&(p[d]=null);else if(jt(d)){d.value=null;const v=t;v.k&&(u[v.k]=null)}}if(it(l))Ki(l,a,12,[r,u]);else{const v=Et(l),x=jt(l);if(v||x){const A=()=>{if(e.f){const T=v?m(l)?p[l]:u[l]:l.value;if(n)J(T)&&Ys(T,s);else if(J(T))T.includes(s)||T.push(s);else if(v)u[l]=[s],m(l)&&(p[l]=u[l]);else{const R=[s];l.value=R,e.k&&(u[e.k]=R)}}else v?(u[l]=r,m(l)&&(p[l]=r)):x&&(l.value=r,e.k&&(u[e.k]=r))};if(r){const T=()=>{A(),bn.delete(e)};T.id=-1,bn.set(e,T),qt(T,o)}else Gr(e),A()}}}function Gr(e){const t=bn.get(e);t&&(t.flags|=8,bn.delete(e))}Fn().requestIdleCallback;Fn().cancelIdleCallback;const Bo=e=>!!e.type.__asyncLoader,Tl=e=>e.type.__isKeepAlive;function ip(e,t){zl(e,"a",t)}function np(e,t){zl(e,"da",t)}function zl(e,t,o=Wt){const i=e.__wdc||(e.__wdc=()=>{let n=o;for(;n;){if(n.isDeactivated)return;n=n.parent}return e()});if(Un(t,i,o),o){let n=o.parent;for(;n&&n.parent;)Tl(n.parent.vnode)&&sp(i,t,o,n),n=n.parent}}function sp(e,t,o,i){const n=Un(t,e,i,!0);Ml(()=>{Ys(i[t],n)},o)}function Un(e,t,o=Wt,i=!1){if(o){const n=o[e]||(o[e]=[]),s=t.__weh||(t.__weh=(...r)=>{Ue();const a=Gi(o),l=$e(t,o,e,r);return a(),He(),l});return i?n.unshift(s):n.push(s),s}}const Ke=e=>(t,o=Wt)=>{(!Fi||e==="sp")&&Un(e,(...i)=>t(...i),o)},rp=Ke("bm"),Pl=Ke("m"),ap=Ke("bu"),lp=Ke("u"),Wi=Ke("bum"),Ml=Ke("um"),cp=Ke("sp"),dp=Ke("rtg"),up=Ke("rtc");function pp(e,t=Wt){Un("ec",e,t)}const hp=Symbol.for("v-ndc");function oe(e,t,o,i){let n;const s=o,r=J(e);if(r||Et(e)){const a=r&&No(e);let l=!1,d=!1;a&&(l=!pe(e),d=oo(e),e=jn(e)),n=new Array(e.length);for(let u=0,p=e.length;u<p;u++)n[u]=t(l?d?fn(Rt(e[u])):Rt(e[u]):e[u],u,void 0,s)}else if(typeof e=="number"){n=new Array(e);for(let a=0;a<e;a++)n[a]=t(a+1,a,void 0,s)}else if(gt(e))if(e[Symbol.iterator])n=Array.from(e,(a,l)=>t(a,l,void 0,s));else{const a=Object.keys(e);n=new Array(a.length);for(let l=0,d=a.length;l<d;l++){const u=a[l];n[l]=t(e[u],u,l,s)}}else n=[];return n}function Ll(e,t,o={},i,n){if(Nt.ce||Nt.parent&&Bo(Nt.parent)&&Nt.parent.ce){const d=Object.keys(o).length>0;return L(),Dt(vt,null,[G("slot",o,i)],d?-2:64)}let s=e[t];s&&s._c&&(s._d=!1),L();const r=s&&Ol(s(o)),a=o.key||r&&r.key,l=Dt(vt,{key:(a&&!ve(a)?a:`_${t}`)+(!r&&i?"_fb":"")},r||[],r&&e._===1?64:-2);return l.scopeId&&(l.slotScopeIds=[l.scopeId+"-s"]),s&&s._c&&(s._d=!0),l}function Ol(e){return e.some(t=>Di(t)?!(t.type===Ve||t.type===vt&&!Ol(t.children)):!0)?e:null}const Ms=e=>e?tc(e)?qn(e):Ms(e.parent):null,$i=Bt(Object.create(null),{$:e=>e,$el:e=>e.vnode.el,$data:e=>e.data,$props:e=>e.props,$attrs:e=>e.attrs,$slots:e=>e.slots,$refs:e=>e.refs,$parent:e=>Ms(e.parent),$root:e=>Ms(e.root),$host:e=>e.ce,$emit:e=>e.emit,$options:e=>Il(e),$forceUpdate:e=>e.f||(e.f=()=>{sr(e.update)}),$nextTick:e=>e.n||(e.n=mo.bind(e.proxy)),$watch:e=>Op.bind(e)}),ds=(e,t)=>e!==ft&&!e.__isScriptSetup&&pt(e,t),fp={get({_:e},t){if(t==="__v_skip")return!0;const{ctx:o,setupState:i,data:n,props:s,accessCache:r,type:a,appContext:l}=e;let d;if(t[0]!=="$"){const m=r[t];if(m!==void 0)switch(m){case 1:return i[t];case 2:return n[t];case 4:return o[t];case 3:return s[t]}else{if(ds(i,t))return r[t]=1,i[t];if(n!==ft&&pt(n,t))return r[t]=2,n[t];if((d=e.propsOptions[0])&&pt(d,t))return r[t]=3,s[t];if(o!==ft&&pt(o,t))return r[t]=4,o[t];Ls&&(r[t]=0)}}const u=$i[t];let p,c;if(u)return t==="$attrs"&&Ft(e.attrs,"get",""),u(e);if((p=a.__cssModules)&&(p=p[t]))return p;if(o!==ft&&pt(o,t))return r[t]=4,o[t];if(c=l.config.globalProperties,pt(c,t))return c[t]},set({_:e},t,o){const{data:i,setupState:n,ctx:s}=e;return ds(n,t)?(n[t]=o,!0):i!==ft&&pt(i,t)?(i[t]=o,!0):pt(e.props,t)||t[0]==="$"&&t.slice(1)in e?!1:(s[t]=o,!0)},has({_:{data:e,setupState:t,accessCache:o,ctx:i,appContext:n,propsOptions:s,type:r}},a){let l,d;return!!(o[a]||e!==ft&&a[0]!=="$"&&pt(e,a)||ds(t,a)||(l=s[0])&&pt(l,a)||pt(i,a)||pt($i,a)||pt(n.config.globalProperties,a)||(d=r.__cssModules)&&d[a])},defineProperty(e,t,o){return o.get!=null?e._.accessCache[t]=0:pt(o,"value")&&this.set(e,t,o.value,null),Reflect.defineProperty(e,t,o)}};function Yr(e){return J(e)?e.reduce((t,o)=>(t[o]=null,t),{}):e}let Ls=!0;function gp(e){const t=Il(e),o=e.proxy,i=e.ctx;Ls=!1,t.beforeCreate&&Xr(t.beforeCreate,e,"bc");const{data:n,computed:s,methods:r,watch:a,provide:l,inject:d,created:u,beforeMount:p,mounted:c,beforeUpdate:m,updated:v,activated:x,deactivated:A,beforeDestroy:T,beforeUnmount:R,destroyed:B,unmounted:E,render:U,renderTracked:Y,renderTriggered:V,errorCaptured:q,serverPrefetch:nt,expose:st,inheritAttrs:It,components:ae,directives:At,filters:Pt}=t;if(d&&mp(d,i,null),r)for(const lt in r){const et=r[lt];it(et)&&(i[lt]=et.bind(o))}if(n){const lt=n.call(o,o);gt(lt)&&(e.data=Fo(lt))}if(Ls=!0,s)for(const lt in s){const et=s[lt],$t=it(et)?et.bind(o,o):it(et.get)?et.get.bind(o,o):Ae,le=!it(et)&&it(et.set)?et.set.bind(o):Ae,Ht=xe({get:$t,set:le});Object.defineProperty(i,lt,{enumerable:!0,configurable:!0,get:()=>Ht.value,set:Mt=>Ht.value=Mt})}if(a)for(const lt in a)Rl(a[lt],i,o,lt);if(l){const lt=it(l)?l.call(o):l;Reflect.ownKeys(lt).forEach(et=>{Fl(et,lt[et])})}u&&Xr(u,e,"c");function ct(lt,et){J(et)?et.forEach($t=>lt($t.bind(o))):et&&lt(et.bind(o))}if(ct(rp,p),ct(Pl,c),ct(ap,m),ct(lp,v),ct(ip,x),ct(np,A),ct(pp,q),ct(up,Y),ct(dp,V),ct(Wi,R),ct(Ml,E),ct(cp,nt),J(st))if(st.length){const lt=e.exposed||(e.exposed={});st.forEach(et=>{Object.defineProperty(lt,et,{get:()=>o[et],set:$t=>o[et]=$t,enumerable:!0})})}else e.exposed||(e.exposed={});U&&e.render===Ae&&(e.render=U),It!=null&&(e.inheritAttrs=It),ae&&(e.components=ae),At&&(e.directives=At),nt&&$l(e)}function mp(e,t,o=Ae){J(e)&&(e=Os(e));for(const i in e){const n=e[i];let s;gt(n)?"default"in n?s=an(n.from||i,n.default,!0):s=an(n.from||i):s=an(n),jt(s)?Object.defineProperty(t,i,{enumerable:!0,configurable:!0,get:()=>s.value,set:r=>s.value=r}):t[i]=s}}function Xr(e,t,o){$e(J(e)?e.map(i=>i.bind(t.proxy)):e.bind(t.proxy),t,o)}function Rl(e,t,o,i){let n=i.includes(".")?Yl(o,i):()=>o[i];if(Et(e)){const s=t[e];it(s)&&Ho(n,s)}else if(it(e))Ho(n,e.bind(o));else if(gt(e))if(J(e))e.forEach(s=>Rl(s,t,o,i));else{const s=it(e.handler)?e.handler.bind(o):t[e.handler];it(s)&&Ho(n,s,e)}}function Il(e){const t=e.type,{mixins:o,extends:i}=t,{mixins:n,optionsCache:s,config:{optionMergeStrategies:r}}=e.appContext,a=s.get(t);let l;return a?l=a:!n.length&&!o&&!i?l=t:(l={},n.length&&n.forEach(d=>yn(l,d,r,!0)),yn(l,t,r)),gt(t)&&s.set(t,l),l}function yn(e,t,o,i=!1){const{mixins:n,extends:s}=t;s&&yn(e,s,o,!0),n&&n.forEach(r=>yn(e,r,o,!0));for(const r in t)if(!(i&&r==="expose")){const a=vp[r]||o&&o[r];e[r]=a?a(e[r],t[r]):t[r]}return e}const vp={data:Jr,props:Zr,emits:Zr,methods:wi,computed:wi,beforeCreate:Vt,created:Vt,beforeMount:Vt,mounted:Vt,beforeUpdate:Vt,updated:Vt,beforeDestroy:Vt,beforeUnmount:Vt,destroyed:Vt,unmounted:Vt,activated:Vt,deactivated:Vt,errorCaptured:Vt,serverPrefetch:Vt,components:wi,directives:wi,watch:yp,provide:Jr,inject:bp};function Jr(e,t){return t?e?function(){return Bt(it(e)?e.call(this,this):e,it(t)?t.call(this,this):t)}:t:e}function bp(e,t){return wi(Os(e),Os(t))}function Os(e){if(J(e)){const t={};for(let o=0;o<e.length;o++)t[e[o]]=e[o];return t}return e}function Vt(e,t){return e?[...new Set([].concat(e,t))]:t}function wi(e,t){return e?Bt(Object.create(null),e,t):t}function Zr(e,t){return e?J(e)&&J(t)?[...new Set([...e,...t])]:Bt(Object.create(null),Yr(e),Yr(t??{})):t}function yp(e,t){if(!e)return t;if(!t)return e;const o=Bt(Object.create(null),e);for(const i in t)o[i]=Vt(e[i],t[i]);return o}function Dl(){return{app:null,config:{isNativeTag:Ga,performance:!1,globalProperties:{},optionMergeStrategies:{},errorHandler:void 0,warnHandler:void 0,compilerOptions:{}},mixins:[],components:{},directives:{},provides:Object.create(null),optionsCache:new WeakMap,propsCache:new WeakMap,emitsCache:new WeakMap}}let kp=0;function wp(e,t){return function(i,n=null){it(i)||(i=Bt({},i)),n!=null&&!gt(n)&&(n=null);const s=Dl(),r=new WeakSet,a=[];let l=!1;const d=s.app={_uid:kp++,_component:i,_props:n,_container:null,_context:s,_instance:null,version:oh,get config(){return s.config},set config(u){},use(u,...p){return r.has(u)||(u&&it(u.install)?(r.add(u),u.install(d,...p)):it(u)&&(r.add(u),u(d,...p))),d},mixin(u){return s.mixins.includes(u)||s.mixins.push(u),d},component(u,p){return p?(s.components[u]=p,d):s.components[u]},directive(u,p){return p?(s.directives[u]=p,d):s.directives[u]},mount(u,p,c){if(!l){const m=d._ceVNode||G(i,n);return m.appContext=s,c===!0?c="svg":c===!1&&(c=void 0),e(m,u,c),l=!0,d._container=u,u.__vue_app__=d,qn(m.component)}},onUnmount(u){a.push(u)},unmount(){l&&($e(a,d._instance,16),e(null,d._container),delete d._container.__vue_app__)},provide(u,p){return s.provides[u]=p,d},runWithContext(u){const p=Uo;Uo=d;try{return u()}finally{Uo=p}}};return d}}let Uo=null;function Fl(e,t){if(Wt){let o=Wt.provides;const i=Wt.parent&&Wt.parent.provides;i===o&&(o=Wt.provides=Object.create(i)),o[e]=t}}function an(e,t,o=!1){const i=Xp();if(i||Uo){let n=Uo?Uo._context.provides:i?i.parent==null||i.ce?i.vnode.appContext&&i.vnode.appContext.provides:i.parent.provides:void 0;if(n&&e in n)return n[e];if(arguments.length>1)return o&&it(t)?t.call(i&&i.proxy):t}}const Nl={},jl=()=>Object.create(Nl),Bl=e=>Object.getPrototypeOf(e)===Nl;function xp(e,t,o,i=!1){const n={},s=jl();e.propsDefaults=Object.create(null),Ul(e,t,n,s);for(const r in e.propsOptions[0])r in n||(n[r]=void 0);o?e.props=i?n:Uu(n):e.type.props?e.props=n:e.props=s,e.attrs=s}function _p(e,t,o,i){const{props:n,attrs:s,vnode:{patchFlag:r}}=e,a=ut(n),[l]=e.propsOptions;let d=!1;if((i||r>0)&&!(r&16)){if(r&8){const u=e.vnode.dynamicProps;for(let p=0;p<u.length;p++){let c=u[p];if(Hn(e.emitsOptions,c))continue;const m=t[c];if(l)if(pt(s,c))m!==s[c]&&(s[c]=m,d=!0);else{const v=eo(c);n[v]=Rs(l,a,v,m,e,!1)}else m!==s[c]&&(s[c]=m,d=!0)}}}else{Ul(e,t,n,s)&&(d=!0);let u;for(const p in a)(!t||!pt(t,p)&&((u=no(p))===p||!pt(t,u)))&&(l?o&&(o[p]!==void 0||o[u]!==void 0)&&(n[p]=Rs(l,a,p,void 0,e,!0)):delete n[p]);if(s!==a)for(const p in s)(!t||!pt(t,p))&&(delete s[p],d=!0)}d&&De(e.attrs,"set","")}function Ul(e,t,o,i){const[n,s]=e.propsOptions;let r=!1,a;if(t)for(let l in t){if(_i(l))continue;const d=t[l];let u;n&&pt(n,u=eo(l))?!s||!s.includes(u)?o[u]=d:(a||(a={}))[u]=d:Hn(e.emitsOptions,l)||(!(l in i)||d!==i[l])&&(i[l]=d,r=!0)}if(s){const l=ut(o),d=a||ft;for(let u=0;u<s.length;u++){const p=s[u];o[p]=Rs(n,l,p,d[p],e,!pt(d,p))}}return r}function Rs(e,t,o,i,n,s){const r=e[o];if(r!=null){const a=pt(r,"default");if(a&&i===void 0){const l=r.default;if(r.type!==Function&&!r.skipFactory&&it(l)){const{propsDefaults:d}=n;if(o in d)i=d[o];else{const u=Gi(n);i=d[o]=l.call(null,t),u()}}else i=l;n.ce&&n.ce._setProp(o,i)}r[0]&&(s&&!a?i=!1:r[1]&&(i===""||i===no(o))&&(i=!0))}return i}const Sp=new WeakMap;function Hl(e,t,o=!1){const i=o?Sp:t.propsCache,n=i.get(e);if(n)return n;const s=e.props,r={},a=[];let l=!1;if(!it(e)){const u=p=>{l=!0;const[c,m]=Hl(p,t,!0);Bt(r,c),m&&a.push(...m)};!o&&t.mixins.length&&t.mixins.forEach(u),e.extends&&u(e.extends),e.mixins&&e.mixins.forEach(u)}if(!s&&!l)return gt(e)&&i.set(e,Io),Io;if(J(s))for(let u=0;u<s.length;u++){const p=eo(s[u]);Qr(p)&&(r[p]=ft)}else if(s)for(const u in s){const p=eo(u);if(Qr(p)){const c=s[u],m=r[p]=J(c)||it(c)?{type:c}:Bt({},c),v=m.type;let x=!1,A=!0;if(J(v))for(let T=0;T<v.length;++T){const R=v[T],B=it(R)&&R.name;if(B==="Boolean"){x=!0;break}else B==="String"&&(A=!1)}else x=it(v)&&v.name==="Boolean";m[0]=x,m[1]=A,(x||pt(m,"default"))&&a.push(p)}}const d=[r,a];return gt(e)&&i.set(e,d),d}function Qr(e){return e[0]!=="$"&&!_i(e)}const ar=e=>e==="_"||e==="_ctx"||e==="$stable",lr=e=>J(e)?e.map(Se):[Se(e)],Ep=(e,t,o)=>{if(t._n)return t;const i=yt((...n)=>lr(t(...n)),o);return i._c=!1,i},Vl=(e,t,o)=>{const i=e._ctx;for(const n in e){if(ar(n))continue;const s=e[n];if(it(s))t[n]=Ep(n,s,i);else if(s!=null){const r=lr(s);t[n]=()=>r}}},ql=(e,t)=>{const o=lr(t);e.slots.default=()=>o},Kl=(e,t,o)=>{for(const i in t)(o||!ar(i))&&(e[i]=t[i])},Cp=(e,t,o)=>{const i=e.slots=jl();if(e.vnode.shapeFlag&32){const n=t._;n?(Kl(i,t,o),o&&Qa(i,"_",n,!0)):Vl(t,i)}else t&&ql(e,t)},Ap=(e,t,o)=>{const{vnode:i,slots:n}=e;let s=!0,r=ft;if(i.shapeFlag&32){const a=t._;a?o&&a===1?s=!1:Kl(n,t,o):(s=!t.$stable,Vl(t,n)),r=t}else t&&(ql(e,t),r={default:1});if(s)for(const a in n)!ar(a)&&r[a]==null&&delete n[a]},qt=Up;function $p(e){return Tp(e)}function Tp(e,t){const o=Fn();o.__VUE__=!0;const{insert:i,remove:n,patchProp:s,createElement:r,createText:a,createComment:l,setText:d,setElementText:u,parentNode:p,nextSibling:c,setScopeId:m=Ae,insertStaticContent:v}=e,x=(f,b,_,P=null,C=null,$=null,D=void 0,I=null,M=!!b.dynamicChildren)=>{if(f===b)return;f&&!bi(f,b)&&(P=te(f),Mt(f,C,$,!0),f=null),b.patchFlag===-2&&(M=!1,b.dynamicChildren=null);const{type:z,ref:K,shapeFlag:N}=b;switch(z){case Vn:A(f,b,_,P);break;case Ve:T(f,b,_,P);break;case ps:f==null&&R(b,_,P,D);break;case vt:ae(f,b,_,P,C,$,D,I,M);break;default:N&1?U(f,b,_,P,C,$,D,I,M):N&6?At(f,b,_,P,C,$,D,I,M):(N&64||N&128)&&z.process(f,b,_,P,C,$,D,I,M,ro)}K!=null&&C?Ai(K,f&&f.ref,$,b||f,!b):K==null&&f&&f.ref!=null&&Ai(f.ref,null,$,f,!0)},A=(f,b,_,P)=>{if(f==null)i(b.el=a(b.children),_,P);else{const C=b.el=f.el;b.children!==f.children&&d(C,b.children)}},T=(f,b,_,P)=>{f==null?i(b.el=l(b.children||""),_,P):b.el=f.el},R=(f,b,_,P)=>{[f.el,f.anchor]=v(f.children,b,_,P,f.el,f.anchor)},B=({el:f,anchor:b},_,P)=>{let C;for(;f&&f!==b;)C=c(f),i(f,_,P),f=C;i(b,_,P)},E=({el:f,anchor:b})=>{let _;for(;f&&f!==b;)_=c(f),n(f),f=_;n(b)},U=(f,b,_,P,C,$,D,I,M)=>{b.type==="svg"?D="svg":b.type==="math"&&(D="mathml"),f==null?Y(b,_,P,C,$,D,I,M):nt(f,b,C,$,D,I,M)},Y=(f,b,_,P,C,$,D,I)=>{let M,z;const{props:K,shapeFlag:N,transition:H,dirs:Z}=f;if(M=f.el=r(f.type,$,K&&K.is,K),N&8?u(M,f.children):N&16&&q(f.children,M,null,P,C,us(f,$),D,I),Z&&ao(f,null,P,"created"),V(M,f,f.scopeId,D,P),K){for(const ht in K)ht!=="value"&&!_i(ht)&&s(M,ht,null,K[ht],$,P);"value"in K&&s(M,"value",null,K.value,$),(z=K.onVnodeBeforeMount)&&we(z,P,f)}Z&&ao(f,null,P,"beforeMount");const at=zp(C,H);at&&H.beforeEnter(M),i(M,b,_),((z=K&&K.onVnodeMounted)||at||Z)&&qt(()=>{z&&we(z,P,f),at&&H.enter(M),Z&&ao(f,null,P,"mounted")},C)},V=(f,b,_,P,C)=>{if(_&&m(f,_),P)for(let $=0;$<P.length;$++)m(f,P[$]);if(C){let $=C.subTree;if(b===$||Jl($.type)&&($.ssContent===b||$.ssFallback===b)){const D=C.vnode;V(f,D,D.scopeId,D.slotScopeIds,C.parent)}}},q=(f,b,_,P,C,$,D,I,M=0)=>{for(let z=M;z<f.length;z++){const K=f[z]=I?Je(f[z]):Se(f[z]);x(null,K,b,_,P,C,$,D,I)}},nt=(f,b,_,P,C,$,D)=>{const I=b.el=f.el;let{patchFlag:M,dynamicChildren:z,dirs:K}=b;M|=f.patchFlag&16;const N=f.props||ft,H=b.props||ft;let Z;if(_&&lo(_,!1),(Z=H.onVnodeBeforeUpdate)&&we(Z,_,b,f),K&&ao(b,f,_,"beforeUpdate"),_&&lo(_,!0),(N.innerHTML&&H.innerHTML==null||N.textContent&&H.textContent==null)&&u(I,""),z?st(f.dynamicChildren,z,I,_,P,us(b,C),$):D||et(f,b,I,null,_,P,us(b,C),$,!1),M>0){if(M&16)It(I,N,H,_,C);else if(M&2&&N.class!==H.class&&s(I,"class",null,H.class,C),M&4&&s(I,"style",N.style,H.style,C),M&8){const at=b.dynamicProps;for(let ht=0;ht<at.length;ht++){const ot=at[ht],Ct=N[ot],Lt=H[ot];(Lt!==Ct||ot==="value")&&s(I,ot,Ct,Lt,C,_)}}M&1&&f.children!==b.children&&u(I,b.children)}else!D&&z==null&&It(I,N,H,_,C);((Z=H.onVnodeUpdated)||K)&&qt(()=>{Z&&we(Z,_,b,f),K&&ao(b,f,_,"updated")},P)},st=(f,b,_,P,C,$,D)=>{for(let I=0;I<b.length;I++){const M=f[I],z=b[I],K=M.el&&(M.type===vt||!bi(M,z)||M.shapeFlag&198)?p(M.el):_;x(M,z,K,null,P,C,$,D,!0)}},It=(f,b,_,P,C)=>{if(b!==_){if(b!==ft)for(const $ in b)!_i($)&&!($ in _)&&s(f,$,b[$],null,C,P);for(const $ in _){if(_i($))continue;const D=_[$],I=b[$];D!==I&&$!=="value"&&s(f,$,I,D,C,P)}"value"in _&&s(f,"value",b.value,_.value,C)}},ae=(f,b,_,P,C,$,D,I,M)=>{const z=b.el=f?f.el:a(""),K=b.anchor=f?f.anchor:a("");let{patchFlag:N,dynamicChildren:H,slotScopeIds:Z}=b;Z&&(I=I?I.concat(Z):Z),f==null?(i(z,_,P),i(K,_,P),q(b.children||[],_,K,C,$,D,I,M)):N>0&&N&64&&H&&f.dynamicChildren?(st(f.dynamicChildren,H,_,C,$,D,I),(b.key!=null||C&&b===C.subTree)&&cr(f,b,!0)):et(f,b,_,K,C,$,D,I,M)},At=(f,b,_,P,C,$,D,I,M)=>{b.slotScopeIds=I,f==null?b.shapeFlag&512?C.ctx.activate(b,_,P,D,M):Pt(b,_,P,C,$,D,M):zt(f,b,M)},Pt=(f,b,_,P,C,$,D)=>{const I=f.component=Yp(f,P,C);if(Tl(f)&&(I.ctx.renderer=ro),Jp(I,!1,D),I.asyncDep){if(C&&C.registerDep(I,ct,D),!f.el){const M=I.subTree=G(Ve);T(null,M,b,_),f.placeholder=M.el}}else ct(I,f,b,_,C,$,D)},zt=(f,b,_)=>{const P=b.component=f.component;if(jp(f,b,_))if(P.asyncDep&&!P.asyncResolved){lt(P,b,_);return}else P.next=b,P.update();else b.el=f.el,P.vnode=b},ct=(f,b,_,P,C,$,D)=>{const I=()=>{if(f.isMounted){let{next:N,bu:H,u:Z,parent:at,vnode:ht}=f;{const de=Wl(f);if(de){N&&(N.el=ht.el,lt(f,N,D)),de.asyncDep.then(()=>{f.isUnmounted||I()});return}}let ot=N,Ct;lo(f,!1),N?(N.el=ht.el,lt(f,N,D)):N=ht,H&&sn(H),(Ct=N.props&&N.props.onVnodeBeforeUpdate)&&we(Ct,at,N,ht),lo(f,!0);const Lt=ea(f),ce=f.subTree;f.subTree=Lt,x(ce,Lt,p(ce.el),te(ce),f,C,$),N.el=Lt.el,ot===null&&Bp(f,Lt.el),Z&&qt(Z,C),(Ct=N.props&&N.props.onVnodeUpdated)&&qt(()=>we(Ct,at,N,ht),C)}else{let N;const{el:H,props:Z}=b,{bm:at,m:ht,parent:ot,root:Ct,type:Lt}=f,ce=Bo(b);lo(f,!1),at&&sn(at),!ce&&(N=Z&&Z.onVnodeBeforeMount)&&we(N,ot,b),lo(f,!0);{Ct.ce&&Ct.ce._def.shadowRoot!==!1&&Ct.ce._injectChildStyle(Lt);const de=f.subTree=ea(f);x(null,de,_,P,f,C,$),b.el=de.el}if(ht&&qt(ht,C),!ce&&(N=Z&&Z.onVnodeMounted)){const de=b;qt(()=>we(N,ot,de),C)}(b.shapeFlag&256||ot&&Bo(ot.vnode)&&ot.vnode.shapeFlag&256)&&f.a&&qt(f.a,C),f.isMounted=!0,b=_=P=null}};f.scope.on();const M=f.effect=new il(I);f.scope.off();const z=f.update=M.run.bind(M),K=f.job=M.runIfDirty.bind(M);K.i=f,K.id=f.uid,M.scheduler=()=>sr(K),lo(f,!0),z()},lt=(f,b,_)=>{b.component=f;const P=f.vnode.props;f.vnode=b,f.next=null,_p(f,b.props,P,_),Ap(f,b.children,_),Ue(),Vr(f),He()},et=(f,b,_,P,C,$,D,I,M=!1)=>{const z=f&&f.children,K=f?f.shapeFlag:0,N=b.children,{patchFlag:H,shapeFlag:Z}=b;if(H>0){if(H&128){le(z,N,_,P,C,$,D,I,M);return}else if(H&256){$t(z,N,_,P,C,$,D,I,M);return}}Z&8?(K&16&&Ge(z,C,$),N!==z&&u(_,N)):K&16?Z&16?le(z,N,_,P,C,$,D,I,M):Ge(z,C,$,!0):(K&8&&u(_,""),Z&16&&q(N,_,P,C,$,D,I,M))},$t=(f,b,_,P,C,$,D,I,M)=>{f=f||Io,b=b||Io;const z=f.length,K=b.length,N=Math.min(z,K);let H;for(H=0;H<N;H++){const Z=b[H]=M?Je(b[H]):Se(b[H]);x(f[H],Z,_,null,C,$,D,I,M)}z>K?Ge(f,C,$,!0,!1,N):q(b,_,P,C,$,D,I,M,N)},le=(f,b,_,P,C,$,D,I,M)=>{let z=0;const K=b.length;let N=f.length-1,H=K-1;for(;z<=N&&z<=H;){const Z=f[z],at=b[z]=M?Je(b[z]):Se(b[z]);if(bi(Z,at))x(Z,at,_,null,C,$,D,I,M);else break;z++}for(;z<=N&&z<=H;){const Z=f[N],at=b[H]=M?Je(b[H]):Se(b[H]);if(bi(Z,at))x(Z,at,_,null,C,$,D,I,M);else break;N--,H--}if(z>N){if(z<=H){const Z=H+1,at=Z<K?b[Z].el:P;for(;z<=H;)x(null,b[z]=M?Je(b[z]):Se(b[z]),_,at,C,$,D,I,M),z++}}else if(z>H)for(;z<=N;)Mt(f[z],C,$,!0),z++;else{const Z=z,at=z,ht=new Map;for(z=at;z<=H;z++){const wt=b[z]=M?Je(b[z]):Se(b[z]);wt.key!=null&&ht.set(wt.key,z)}let ot,Ct=0;const Lt=H-at+1;let ce=!1,de=0;const Ye=new Array(Lt);for(z=0;z<Lt;z++)Ye[z]=0;for(z=Z;z<=N;z++){const wt=f[z];if(Ct>=Lt){Mt(wt,C,$,!0);continue}let w;if(wt.key!=null)w=ht.get(wt.key);else for(ot=at;ot<=H;ot++)if(Ye[ot-at]===0&&bi(wt,b[ot])){w=ot;break}w===void 0?Mt(wt,C,$,!0):(Ye[w-at]=z+1,w>=de?de=w:ce=!0,x(wt,b[w],_,null,C,$,D,I,M),Ct++)}const mi=ce?Pp(Ye):Io;for(ot=mi.length-1,z=Lt-1;z>=0;z--){const wt=at+z,w=b[wt],h=b[wt+1],g=wt+1<K?h.el||h.placeholder:P;Ye[z]===0?x(null,w,_,g,C,$,D,I,M):ce&&(ot<0||z!==mi[ot]?Ht(w,_,g,2):ot--)}}},Ht=(f,b,_,P,C=null)=>{const{el:$,type:D,transition:I,children:M,shapeFlag:z}=f;if(z&6){Ht(f.component.subTree,b,_,P);return}if(z&128){f.suspense.move(b,_,P);return}if(z&64){D.move(f,b,_,ro);return}if(D===vt){i($,b,_);for(let N=0;N<M.length;N++)Ht(M[N],b,_,P);i(f.anchor,b,_);return}if(D===ps){B(f,b,_);return}if(P!==2&&z&1&&I)if(P===0)I.beforeEnter($),i($,b,_),qt(()=>I.enter($),C);else{const{leave:N,delayLeave:H,afterLeave:Z}=I,at=()=>{f.ctx.isUnmounted?n($):i($,b,_)},ht=()=>{$._isLeaving&&$[op](!0),N($,()=>{at(),Z&&Z()})};H?H($,at,ht):ht()}else i($,b,_)},Mt=(f,b,_,P=!1,C=!1)=>{const{type:$,props:D,ref:I,children:M,dynamicChildren:z,shapeFlag:K,patchFlag:N,dirs:H,cacheIndex:Z}=f;if(N===-2&&(C=!1),I!=null&&(Ue(),Ai(I,null,_,f,!0),He()),Z!=null&&(b.renderCache[Z]=void 0),K&256){b.ctx.deactivate(f);return}const at=K&1&&H,ht=!Bo(f);let ot;if(ht&&(ot=D&&D.onVnodeBeforeUnmount)&&we(ot,b,f),K&6)ke(f.component,_,P);else{if(K&128){f.suspense.unmount(_,P);return}at&&ao(f,null,b,"beforeUnmount"),K&64?f.type.remove(f,b,_,ro,P):z&&!z.hasOnce&&($!==vt||N>0&&N&64)?Ge(z,b,_,!1,!0):($===vt&&N&384||!C&&K&16)&&Ge(M,b,_),P&&hi(f)}(ht&&(ot=D&&D.onVnodeUnmounted)||at)&&qt(()=>{ot&&we(ot,b,f),at&&ao(f,null,b,"unmounted")},_)},hi=f=>{const{type:b,el:_,anchor:P,transition:C}=f;if(b===vt){ye(_,P);return}if(b===ps){E(f);return}const $=()=>{n(_),C&&!C.persisted&&C.afterLeave&&C.afterLeave()};if(f.shapeFlag&1&&C&&!C.persisted){const{leave:D,delayLeave:I}=C,M=()=>D(_,$);I?I(f.el,$,M):M()}else $()},ye=(f,b)=>{let _;for(;f!==b;)_=c(f),n(f),f=_;n(b)},ke=(f,b,_)=>{const{bum:P,scope:C,job:$,subTree:D,um:I,m:M,a:z}=f;ta(M),ta(z),P&&sn(P),C.stop(),$&&($.flags|=8,Mt(D,f,b,_)),I&&qt(I,b),qt(()=>{f.isUnmounted=!0},b)},Ge=(f,b,_,P=!1,C=!1,$=0)=>{for(let D=$;D<f.length;D++)Mt(f[D],b,_,P,C)},te=f=>{if(f.shapeFlag&6)return te(f.component.subTree);if(f.shapeFlag&128)return f.suspense.next();const b=c(f.anchor||f.el),_=b&&b[Sl];return _?c(_):b};let fi=!1;const gi=(f,b,_)=>{f==null?b._vnode&&Mt(b._vnode,null,null,!0):x(b._vnode||null,f,b,null,null,null,_),b._vnode=f,fi||(fi=!0,Vr(),wl(),fi=!1)},ro={p:x,um:Mt,m:Ht,r:hi,mt:Pt,mc:q,pc:et,pbc:st,n:te,o:e};return{render:gi,hydrate:void 0,createApp:wp(gi)}}function us({type:e,props:t},o){return o==="svg"&&e==="foreignObject"||o==="mathml"&&e==="annotation-xml"&&t&&t.encoding&&t.encoding.includes("html")?void 0:o}function lo({effect:e,job:t},o){o?(e.flags|=32,t.flags|=4):(e.flags&=-33,t.flags&=-5)}function zp(e,t){return(!e||e&&!e.pendingBranch)&&t&&!t.persisted}function cr(e,t,o=!1){const i=e.children,n=t.children;if(J(i)&&J(n))for(let s=0;s<i.length;s++){const r=i[s];let a=n[s];a.shapeFlag&1&&!a.dynamicChildren&&((a.patchFlag<=0||a.patchFlag===32)&&(a=n[s]=Je(n[s]),a.el=r.el),!o&&a.patchFlag!==-2&&cr(r,a)),a.type===Vn&&a.patchFlag!==-1&&(a.el=r.el),a.type===Ve&&!a.el&&(a.el=r.el)}}function Pp(e){const t=e.slice(),o=[0];let i,n,s,r,a;const l=e.length;for(i=0;i<l;i++){const d=e[i];if(d!==0){if(n=o[o.length-1],e[n]<d){t[i]=n,o.push(i);continue}for(s=0,r=o.length-1;s<r;)a=s+r>>1,e[o[a]]<d?s=a+1:r=a;d<e[o[s]]&&(s>0&&(t[i]=o[s-1]),o[s]=i)}}for(s=o.length,r=o[s-1];s-- >0;)o[s]=r,r=t[r];return o}function Wl(e){const t=e.subTree.component;if(t)return t.asyncDep&&!t.asyncResolved?t:Wl(t)}function ta(e){if(e)for(let t=0;t<e.length;t++)e[t].flags|=8}const Mp=Symbol.for("v-scx"),Lp=()=>an(Mp);function Ho(e,t,o){return Gl(e,t,o)}function Gl(e,t,o=ft){const{immediate:i,deep:n,flush:s,once:r}=o,a=Bt({},o),l=t&&i||!t&&s!=="post";let d;if(Fi){if(s==="sync"){const m=Lp();d=m.__watcherHandles||(m.__watcherHandles=[])}else if(!l){const m=()=>{};return m.stop=Ae,m.resume=Ae,m.pause=Ae,m}}const u=Wt;a.call=(m,v,x)=>$e(m,u,v,x);let p=!1;s==="post"?a.scheduler=m=>{qt(m,u&&u.suspense)}:s!=="sync"&&(p=!0,a.scheduler=(m,v)=>{v?m():sr(m)}),a.augmentJob=m=>{t&&(m.flags|=4),p&&(m.flags|=2,u&&(m.id=u.uid,m.i=u))};const c=Xu(e,t,a);return Fi&&(d?d.push(c):l&&c()),c}function Op(e,t,o){const i=this.proxy,n=Et(e)?e.includes(".")?Yl(i,e):()=>i[e]:e.bind(i,i);let s;it(t)?s=t:(s=t.handler,o=t);const r=Gi(this),a=Gl(n,s.bind(i),o);return r(),a}function Yl(e,t){const o=t.split(".");return()=>{let i=e;for(let n=0;n<o.length&&i;n++)i=i[o[n]];return i}}const Rp=(e,t)=>t==="modelValue"||t==="model-value"?e.modelModifiers:e[`${t}Modifiers`]||e[`${eo(t)}Modifiers`]||e[`${no(t)}Modifiers`];function Ip(e,t,...o){if(e.isUnmounted)return;const i=e.vnode.props||ft;let n=o;const s=t.startsWith("update:"),r=s&&Rp(i,t.slice(7));r&&(r.trim&&(n=o.map(u=>Et(u)?u.trim():u)),r.number&&(n=o.map(hn)));let a,l=i[a=ss(t)]||i[a=ss(eo(t))];!l&&s&&(l=i[a=ss(no(t))]),l&&$e(l,e,6,n);const d=i[a+"Once"];if(d){if(!e.emitted)e.emitted={};else if(e.emitted[a])return;e.emitted[a]=!0,$e(d,e,6,n)}}const Dp=new WeakMap;function Xl(e,t,o=!1){const i=o?Dp:t.emitsCache,n=i.get(e);if(n!==void 0)return n;const s=e.emits;let r={},a=!1;if(!it(e)){const l=d=>{const u=Xl(d,t,!0);u&&(a=!0,Bt(r,u))};!o&&t.mixins.length&&t.mixins.forEach(l),e.extends&&l(e.extends),e.mixins&&e.mixins.forEach(l)}return!s&&!a?(gt(e)&&i.set(e,null),null):(J(s)?s.forEach(l=>r[l]=null):Bt(r,s),gt(e)&&i.set(e,r),r)}function Hn(e,t){return!e||!Rn(t)?!1:(t=t.slice(2).replace(/Once$/,""),pt(e,t[0].toLowerCase()+t.slice(1))||pt(e,no(t))||pt(e,t))}function ea(e){const{type:t,vnode:o,proxy:i,withProxy:n,propsOptions:[s],slots:r,attrs:a,emit:l,render:d,renderCache:u,props:p,data:c,setupState:m,ctx:v,inheritAttrs:x}=e,A=vn(e);let T,R;try{if(o.shapeFlag&4){const E=n||i,U=E;T=Se(d.call(U,E,u,p,m,c,v)),R=a}else{const E=t;T=Se(E.length>1?E(p,{attrs:a,slots:r,emit:l}):E(p,null)),R=t.props?a:Fp(a)}}catch(E){Ti.length=0,Bn(E,e,1),T=G(Ve)}let B=T;if(R&&x!==!1){const E=Object.keys(R),{shapeFlag:U}=B;E.length&&U&7&&(s&&E.some(Gs)&&(R=Np(R,s)),B=ni(B,R,!1,!0))}return o.dirs&&(B=ni(B,null,!1,!0),B.dirs=B.dirs?B.dirs.concat(o.dirs):o.dirs),o.transition&&rr(B,o.transition),T=B,vn(A),T}const Fp=e=>{let t;for(const o in e)(o==="class"||o==="style"||Rn(o))&&((t||(t={}))[o]=e[o]);return t},Np=(e,t)=>{const o={};for(const i in e)(!Gs(i)||!(i.slice(9)in t))&&(o[i]=e[i]);return o};function jp(e,t,o){const{props:i,children:n,component:s}=e,{props:r,children:a,patchFlag:l}=t,d=s.emitsOptions;if(t.dirs||t.transition)return!0;if(o&&l>=0){if(l&1024)return!0;if(l&16)return i?oa(i,r,d):!!r;if(l&8){const u=t.dynamicProps;for(let p=0;p<u.length;p++){const c=u[p];if(r[c]!==i[c]&&!Hn(d,c))return!0}}}else return(n||a)&&(!a||!a.$stable)?!0:i===r?!1:i?r?oa(i,r,d):!0:!!r;return!1}function oa(e,t,o){const i=Object.keys(t);if(i.length!==Object.keys(e).length)return!0;for(let n=0;n<i.length;n++){const s=i[n];if(t[s]!==e[s]&&!Hn(o,s))return!0}return!1}function Bp({vnode:e,parent:t},o){for(;t;){const i=t.subTree;if(i.suspense&&i.suspense.activeBranch===e&&(i.el=e.el),i===e)(e=t.vnode).el=o,t=t.parent;else break}}const Jl=e=>e.__isSuspense;function Up(e,t){t&&t.pendingBranch?J(e)?t.effects.push(...e):t.effects.push(e):Qu(e)}const vt=Symbol.for("v-fgt"),Vn=Symbol.for("v-txt"),Ve=Symbol.for("v-cmt"),ps=Symbol.for("v-stc"),Ti=[];let ie=null;function L(e=!1){Ti.push(ie=e?null:[])}function Hp(){Ti.pop(),ie=Ti[Ti.length-1]||null}let Ii=1;function kn(e,t=!1){Ii+=e,e<0&&ie&&t&&(ie.hasOnce=!0)}function Zl(e){return e.dynamicChildren=Ii>0?ie||Io:null,Hp(),Ii>0&&ie&&ie.push(e),e}function F(e,t,o,i,n,s){return Zl(k(e,t,o,i,n,s,!0))}function Dt(e,t,o,i,n){return Zl(G(e,t,o,i,n,!0))}function Di(e){return e?e.__v_isVNode===!0:!1}function bi(e,t){return e.type===t.type&&e.key===t.key}const Ql=({key:e})=>e??null,ln=({ref:e,ref_key:t,ref_for:o})=>(typeof e=="number"&&(e=""+e),e!=null?Et(e)||jt(e)||it(e)?{i:Nt,r:e,k:t,f:!!o}:e:null);function k(e,t=null,o=null,i=0,n=null,s=e===vt?0:1,r=!1,a=!1){const l={__v_isVNode:!0,__v_skip:!0,type:e,props:t,key:t&&Ql(t),ref:t&&ln(t),scopeId:_l,slotScopeIds:null,children:o,component:null,suspense:null,ssContent:null,ssFallback:null,dirs:null,transition:null,el:null,anchor:null,target:null,targetStart:null,targetAnchor:null,staticCount:0,shapeFlag:s,patchFlag:i,dynamicProps:n,dynamicChildren:null,appContext:null,ctx:Nt};return a?(dr(l,o),s&128&&e.normalize(l)):o&&(l.shapeFlag|=Et(o)?8:16),Ii>0&&!r&&ie&&(l.patchFlag>0||s&6)&&l.patchFlag!==32&&ie.push(l),l}const G=Vp;function Vp(e,t=null,o=null,i=0,n=null,s=!1){if((!e||e===hp)&&(e=Ve),Di(e)){const a=ni(e,t,!0);return o&&dr(a,o),Ii>0&&!s&&ie&&(a.shapeFlag&6?ie[ie.indexOf(e)]=a:ie.push(a)),a.patchFlag=-2,a}if(eh(e)&&(e=e.__vccOpts),t){t=qp(t);let{class:a,style:l}=t;a&&!Et(a)&&(t.class=ge(a)),gt(l)&&(nr(l)&&!J(l)&&(l=Bt({},l)),t.style=Js(l))}const r=Et(e)?1:Jl(e)?128:tp(e)?64:gt(e)?4:it(e)?2:0;return k(e,t,o,i,n,r,s,!0)}function qp(e){return e?nr(e)||Bl(e)?Bt({},e):e:null}function ni(e,t,o=!1,i=!1){const{props:n,ref:s,patchFlag:r,children:a,transition:l}=e,d=t?Kp(n||{},t):n,u={__v_isVNode:!0,__v_skip:!0,type:e.type,props:d,key:d&&Ql(d),ref:t&&t.ref?o&&s?J(s)?s.concat(ln(t)):[s,ln(t)]:ln(t):s,scopeId:e.scopeId,slotScopeIds:e.slotScopeIds,children:a,target:e.target,targetStart:e.targetStart,targetAnchor:e.targetAnchor,staticCount:e.staticCount,shapeFlag:e.shapeFlag,patchFlag:t&&e.type!==vt?r===-1?16:r|16:r,dynamicProps:e.dynamicProps,dynamicChildren:e.dynamicChildren,appContext:e.appContext,dirs:e.dirs,transition:l,component:e.component,suspense:e.suspense,ssContent:e.ssContent&&ni(e.ssContent),ssFallback:e.ssFallback&&ni(e.ssFallback),placeholder:e.placeholder,el:e.el,anchor:e.anchor,ctx:e.ctx,ce:e.ce};return l&&i&&rr(u,l.clone(u)),u}function bt(e=" ",t=0){return G(Vn,null,e,t)}function Q(e="",t=!1){return t?(L(),Dt(Ve,null,e)):G(Ve,null,e)}function Se(e){return e==null||typeof e=="boolean"?G(Ve):J(e)?G(vt,null,e.slice()):Di(e)?Je(e):G(Vn,null,String(e))}function Je(e){return e.el===null&&e.patchFlag!==-1||e.memo?e:ni(e)}function dr(e,t){let o=0;const{shapeFlag:i}=e;if(t==null)t=null;else if(J(t))o=16;else if(typeof t=="object")if(i&65){const n=t.default;n&&(n._c&&(n._d=!1),dr(e,n()),n._c&&(n._d=!0));return}else{o=32;const n=t._;!n&&!Bl(t)?t._ctx=Nt:n===3&&Nt&&(Nt.slots._===1?t._=1:(t._=2,e.patchFlag|=1024))}else it(t)?(t={default:t,_ctx:Nt},o=32):(t=String(t),i&64?(o=16,t=[bt(t)]):o=8);e.children=t,e.shapeFlag|=o}function Kp(...e){const t={};for(let o=0;o<e.length;o++){const i=e[o];for(const n in i)if(n==="class")t.class!==i.class&&(t.class=ge([t.class,i.class]));else if(n==="style")t.style=Js([t.style,i.style]);else if(Rn(n)){const s=t[n],r=i[n];r&&s!==r&&!(J(s)&&s.includes(r))&&(t[n]=s?[].concat(s,r):r)}else n!==""&&(t[n]=i[n])}return t}function we(e,t,o,i=null){$e(e,t,7,[o,i])}const Wp=Dl();let Gp=0;function Yp(e,t,o){const i=e.type,n=(t?t.appContext:e.appContext)||Wp,s={uid:Gp++,vnode:e,type:i,parent:t,appContext:n,root:null,next:null,subTree:null,effect:null,update:null,job:null,scope:new xu(!0),render:null,proxy:null,exposed:null,exposeProxy:null,withProxy:null,provides:t?t.provides:Object.create(n.provides),ids:t?t.ids:["",0,0],accessCache:null,renderCache:[],components:null,directives:null,propsOptions:Hl(i,n),emitsOptions:Xl(i,n),emit:null,emitted:null,propsDefaults:ft,inheritAttrs:i.inheritAttrs,ctx:ft,data:ft,props:ft,attrs:ft,slots:ft,refs:ft,setupState:ft,setupContext:null,suspense:o,suspenseId:o?o.pendingId:0,asyncDep:null,asyncResolved:!1,isMounted:!1,isUnmounted:!1,isDeactivated:!1,bc:null,c:null,bm:null,m:null,bu:null,u:null,um:null,bum:null,da:null,a:null,rtg:null,rtc:null,ec:null,sp:null};return s.ctx={_:s},s.root=t?t.root:s,s.emit=Ip.bind(null,s),e.ce&&e.ce(s),s}let Wt=null;const Xp=()=>Wt||Nt;let wn,Is;{const e=Fn(),t=(o,i)=>{let n;return(n=e[o])||(n=e[o]=[]),n.push(i),s=>{n.length>1?n.forEach(r=>r(s)):n[0](s)}};wn=t("__VUE_INSTANCE_SETTERS__",o=>Wt=o),Is=t("__VUE_SSR_SETTERS__",o=>Fi=o)}const Gi=e=>{const t=Wt;return wn(e),e.scope.on(),()=>{e.scope.off(),wn(t)}},ia=()=>{Wt&&Wt.scope.off(),wn(null)};function tc(e){return e.vnode.shapeFlag&4}let Fi=!1;function Jp(e,t=!1,o=!1){t&&Is(t);const{props:i,children:n}=e.vnode,s=tc(e);xp(e,i,s,t),Cp(e,n,o||t);const r=s?Zp(e,t):void 0;return t&&Is(!1),r}function Zp(e,t){const o=e.type;e.accessCache=Object.create(null),e.proxy=new Proxy(e.ctx,fp);const{setup:i}=o;if(i){Ue();const n=e.setupContext=i.length>1?th(e):null,s=Gi(e),r=Ki(i,e,0,[e.props,n]),a=Ya(r);if(He(),s(),(a||e.sp)&&!Bo(e)&&$l(e),a){if(r.then(ia,ia),t)return r.then(l=>{na(e,l)}).catch(l=>{Bn(l,e,0)});e.asyncDep=r}else na(e,r)}else ec(e)}function na(e,t,o){it(t)?e.type.__ssrInlineRender?e.ssrRender=t:e.render=t:gt(t)&&(e.setupState=bl(t)),ec(e)}function ec(e,t,o){const i=e.type;e.render||(e.render=i.render||Ae);{const n=Gi(e);Ue();try{gp(e)}finally{He(),n()}}}const Qp={get(e,t){return Ft(e,"get",""),e[t]}};function th(e){const t=o=>{e.exposed=o||{}};return{attrs:new Proxy(e.attrs,Qp),slots:e.slots,emit:e.emit,expose:t}}function qn(e){return e.exposed?e.exposeProxy||(e.exposeProxy=new Proxy(bl(Hu(e.exposed)),{get(t,o){if(o in t)return t[o];if(o in $i)return $i[o](e)},has(t,o){return o in t||o in $i}})):e.proxy}function eh(e){return it(e)&&"__vccOpts"in e}const xe=(e,t)=>Gu(e,t,Fi);function xo(e,t,o){try{kn(-1);const i=arguments.length;return i===2?gt(t)&&!J(t)?Di(t)?G(e,null,[t]):G(e,t):G(e,null,t):(i>3?o=Array.prototype.slice.call(arguments,2):i===3&&Di(o)&&(o=[o]),G(e,t,o))}finally{kn(1)}}const oh="3.5.22";/**
* @vue/runtime-dom v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/let Ds;const sa=typeof window<"u"&&window.trustedTypes;if(sa)try{Ds=sa.createPolicy("vue",{createHTML:e=>e})}catch{}const oc=Ds?e=>Ds.createHTML(e):e=>e,ih="http://www.w3.org/2000/svg",nh="http://www.w3.org/1998/Math/MathML",Re=typeof document<"u"?document:null,ra=Re&&Re.createElement("template"),sh={insert:(e,t,o)=>{t.insertBefore(e,o||null)},remove:e=>{const t=e.parentNode;t&&t.removeChild(e)},createElement:(e,t,o,i)=>{const n=t==="svg"?Re.createElementNS(ih,e):t==="mathml"?Re.createElementNS(nh,e):o?Re.createElement(e,{is:o}):Re.createElement(e);return e==="select"&&i&&i.multiple!=null&&n.setAttribute("multiple",i.multiple),n},createText:e=>Re.createTextNode(e),createComment:e=>Re.createComment(e),setText:(e,t)=>{e.nodeValue=t},setElementText:(e,t)=>{e.textContent=t},parentNode:e=>e.parentNode,nextSibling:e=>e.nextSibling,querySelector:e=>Re.querySelector(e),setScopeId(e,t){e.setAttribute(t,"")},insertStaticContent(e,t,o,i,n,s){const r=o?o.previousSibling:t.lastChild;if(n&&(n===s||n.nextSibling))for(;t.insertBefore(n.cloneNode(!0),o),!(n===s||!(n=n.nextSibling)););else{ra.innerHTML=oc(i==="svg"?`<svg>${e}</svg>`:i==="mathml"?`<math>${e}</math>`:e);const a=ra.content;if(i==="svg"||i==="mathml"){const l=a.firstChild;for(;l.firstChild;)a.appendChild(l.firstChild);a.removeChild(l)}t.insertBefore(a,o)}return[r?r.nextSibling:t.firstChild,o?o.previousSibling:t.lastChild]}},rh=Symbol("_vtc");function ah(e,t,o){const i=e[rh];i&&(t=(t?[t,...i]:[...i]).join(" ")),t==null?e.removeAttribute("class"):o?e.setAttribute("class",t):e.className=t}const xn=Symbol("_vod"),ic=Symbol("_vsh"),lh={name:"show",beforeMount(e,{value:t},{transition:o}){e[xn]=e.style.display==="none"?"":e.style.display,o&&t?o.beforeEnter(e):yi(e,t)},mounted(e,{value:t},{transition:o}){o&&t&&o.enter(e)},updated(e,{value:t,oldValue:o},{transition:i}){!t!=!o&&(i?t?(i.beforeEnter(e),yi(e,!0),i.enter(e)):i.leave(e,()=>{yi(e,!1)}):yi(e,t))},beforeUnmount(e,{value:t}){yi(e,t)}};function yi(e,t){e.style.display=t?e[xn]:"none",e[ic]=!t}const ch=Symbol(""),dh=/(?:^|;)\s*display\s*:/;function uh(e,t,o){const i=e.style,n=Et(o);let s=!1;if(o&&!n){if(t)if(Et(t))for(const r of t.split(";")){const a=r.slice(0,r.indexOf(":")).trim();o[a]==null&&cn(i,a,"")}else for(const r in t)o[r]==null&&cn(i,r,"");for(const r in o)r==="display"&&(s=!0),cn(i,r,o[r])}else if(n){if(t!==o){const r=i[ch];r&&(o+=";"+r),i.cssText=o,s=dh.test(o)}}else t&&e.removeAttribute("style");xn in e&&(e[xn]=s?i.display:"",e[ic]&&(i.display="none"))}const aa=/\s*!important$/;function cn(e,t,o){if(J(o))o.forEach(i=>cn(e,t,i));else if(o==null&&(o=""),t.startsWith("--"))e.setProperty(t,o);else{const i=ph(e,t);aa.test(o)?e.setProperty(no(i),o.replace(aa,""),"important"):e[i]=o}}const la=["Webkit","Moz","ms"],hs={};function ph(e,t){const o=hs[t];if(o)return o;let i=eo(t);if(i!=="filter"&&i in e)return hs[t]=i;i=Za(i);for(let n=0;n<la.length;n++){const s=la[n]+i;if(s in e)return hs[t]=s}return t}const ca="http://www.w3.org/1999/xlink";function da(e,t,o,i,n,s=yu(t)){i&&t.startsWith("xlink:")?o==null?e.removeAttributeNS(ca,t.slice(6,t.length)):e.setAttributeNS(ca,t,o):o==null||s&&!tl(o)?e.removeAttribute(t):e.setAttribute(t,s?"":ve(o)?String(o):o)}function ua(e,t,o,i,n){if(t==="innerHTML"||t==="textContent"){o!=null&&(e[t]=t==="innerHTML"?oc(o):o);return}const s=e.tagName;if(t==="value"&&s!=="PROGRESS"&&!s.includes("-")){const a=s==="OPTION"?e.getAttribute("value")||"":e.value,l=o==null?e.type==="checkbox"?"on":"":String(o);(a!==l||!("_value"in e))&&(e.value=l),o==null&&e.removeAttribute(t),e._value=o;return}let r=!1;if(o===""||o==null){const a=typeof e[t];a==="boolean"?o=tl(o):o==null&&a==="string"?(o="",r=!0):a==="number"&&(o=0,r=!0)}try{e[t]=o}catch{}r&&e.removeAttribute(n||t)}function ho(e,t,o,i){e.addEventListener(t,o,i)}function hh(e,t,o,i){e.removeEventListener(t,o,i)}const pa=Symbol("_vei");function fh(e,t,o,i,n=null){const s=e[pa]||(e[pa]={}),r=s[t];if(i&&r)r.value=i;else{const[a,l]=gh(t);if(i){const d=s[t]=bh(i,n);ho(e,a,d,l)}else r&&(hh(e,a,r,l),s[t]=void 0)}}const ha=/(?:Once|Passive|Capture)$/;function gh(e){let t;if(ha.test(e)){t={};let i;for(;i=e.match(ha);)e=e.slice(0,e.length-i[0].length),t[i[0].toLowerCase()]=!0}return[e[2]===":"?e.slice(3):no(e.slice(2)),t]}let fs=0;const mh=Promise.resolve(),vh=()=>fs||(mh.then(()=>fs=0),fs=Date.now());function bh(e,t){const o=i=>{if(!i._vts)i._vts=Date.now();else if(i._vts<=o.attached)return;$e(yh(i,o.value),t,5,[i])};return o.value=e,o.attached=vh(),o}function yh(e,t){if(J(t)){const o=e.stopImmediatePropagation;return e.stopImmediatePropagation=()=>{o.call(e),e._stopped=!0},t.map(i=>n=>!n._stopped&&i&&i(n))}else return t}const fa=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&e.charCodeAt(2)>96&&e.charCodeAt(2)<123,kh=(e,t,o,i,n,s)=>{const r=n==="svg";t==="class"?ah(e,i,r):t==="style"?uh(e,o,i):Rn(t)?Gs(t)||fh(e,t,o,i,s):(t[0]==="."?(t=t.slice(1),!0):t[0]==="^"?(t=t.slice(1),!1):wh(e,t,i,r))?(ua(e,t,i),!e.tagName.includes("-")&&(t==="value"||t==="checked"||t==="selected")&&da(e,t,i,r,s,t!=="value")):e._isVueCE&&(/[A-Z]/.test(t)||!Et(i))?ua(e,eo(t),i,s,t):(t==="true-value"?e._trueValue=i:t==="false-value"&&(e._falseValue=i),da(e,t,i,r))};function wh(e,t,o,i){if(i)return!!(t==="innerHTML"||t==="textContent"||t in e&&fa(t)&&it(o));if(t==="spellcheck"||t==="draggable"||t==="translate"||t==="autocorrect"||t==="form"||t==="list"&&e.tagName==="INPUT"||t==="type"&&e.tagName==="TEXTAREA")return!1;if(t==="width"||t==="height"){const n=e.tagName;if(n==="IMG"||n==="VIDEO"||n==="CANVAS"||n==="SOURCE")return!1}return fa(t)&&Et(o)?!1:t in e}const _n=e=>{const t=e.props["onUpdate:modelValue"]||!1;return J(t)?o=>sn(t,o):t};function xh(e){e.target.composing=!0}function ga(e){const t=e.target;t.composing&&(t.composing=!1,t.dispatchEvent(new Event("input")))}const Vo=Symbol("_assign"),ma={created(e,{modifiers:{lazy:t,trim:o,number:i}},n){e[Vo]=_n(n);const s=i||n.props&&n.props.type==="number";ho(e,t?"change":"input",r=>{if(r.target.composing)return;let a=e.value;o&&(a=a.trim()),s&&(a=hn(a)),e[Vo](a)}),o&&ho(e,"change",()=>{e.value=e.value.trim()}),t||(ho(e,"compositionstart",xh),ho(e,"compositionend",ga),ho(e,"change",ga))},mounted(e,{value:t}){e.value=t??""},beforeUpdate(e,{value:t,oldValue:o,modifiers:{lazy:i,trim:n,number:s}},r){if(e[Vo]=_n(r),e.composing)return;const a=(s||e.type==="number")&&!/^0\d/.test(e.value)?hn(e.value):e.value,l=t??"";a!==l&&(document.activeElement===e&&e.type!=="range"&&(i&&t===o||n&&e.value.trim()===l)||(e.value=l))}},zo={deep:!0,created(e,{value:t,modifiers:{number:o}},i){const n=In(t);ho(e,"change",()=>{const s=Array.prototype.filter.call(e.options,r=>r.selected).map(r=>o?hn(Sn(r)):Sn(r));e[Vo](e.multiple?n?new Set(s):s:s[0]),e._assigning=!0,mo(()=>{e._assigning=!1})}),e[Vo]=_n(i)},mounted(e,{value:t}){va(e,t)},beforeUpdate(e,t,o){e[Vo]=_n(o)},updated(e,{value:t}){e._assigning||va(e,t)}};function va(e,t){const o=e.multiple,i=J(t);if(!(o&&!i&&!In(t))){for(let n=0,s=e.options.length;n<s;n++){const r=e.options[n],a=Sn(r);if(o)if(i){const l=typeof a;l==="string"||l==="number"?r.selected=t.some(d=>String(d)===String(a)):r.selected=wu(t,a)>-1}else r.selected=t.has(a);else if(Nn(Sn(r),t)){e.selectedIndex!==n&&(e.selectedIndex=n);return}}!o&&e.selectedIndex!==-1&&(e.selectedIndex=-1)}}function Sn(e){return"_value"in e?e._value:e.value}const _h=["ctrl","shift","alt","meta"],Sh={stop:e=>e.stopPropagation(),prevent:e=>e.preventDefault(),self:e=>e.target!==e.currentTarget,ctrl:e=>!e.ctrlKey,shift:e=>!e.shiftKey,alt:e=>!e.altKey,meta:e=>!e.metaKey,left:e=>"button"in e&&e.button!==0,middle:e=>"button"in e&&e.button!==1,right:e=>"button"in e&&e.button!==2,exact:(e,t)=>_h.some(o=>e[`${o}Key`]&&!t.includes(o))},En=(e,t)=>{const o=e._withMods||(e._withMods={}),i=t.join(".");return o[i]||(o[i]=((n,...s)=>{for(let r=0;r<t.length;r++){const a=Sh[t[r]];if(a&&a(n,t))return}return e(n,...s)}))},Eh={esc:"escape",space:" ",up:"arrow-up",left:"arrow-left",right:"arrow-right",down:"arrow-down",delete:"backspace"},ba=(e,t)=>{const o=e._withKeys||(e._withKeys={}),i=t.join(".");return o[i]||(o[i]=(n=>{if(!("key"in n))return;const s=no(n.key);if(t.some(r=>r===s||Eh[r]===s))return e(n)}))},Ch=Bt({patchProp:kh},sh);let ya;function Ah(){return ya||(ya=$p(Ch))}const $h=((...e)=>{const t=Ah().createApp(...e),{mount:o}=t;return t.mount=i=>{const n=zh(i);if(!n)return;const s=t._component;!it(s)&&!s.render&&!s.template&&(s.template=n.innerHTML),n.nodeType===1&&(n.textContent="");const r=o(n,!1,Th(n));return n instanceof Element&&(n.removeAttribute("v-cloak"),n.setAttribute("data-v-app","")),r},t});function Th(e){if(e instanceof SVGElement)return"svg";if(typeof MathMLElement=="function"&&e instanceof MathMLElement)return"mathml"}function zh(e){return Et(e)?document.querySelector(e):e}const Kn=e=>Object.keys(e).filter((t=>t!=="__")).map((t=>{const o=e[t];return(Array.isArray(o)?o:o()).map((i=>t==="default"?i:(n=>typeof n.type=="string")(i)?((n,s)=>((n.props??={}).slot=s,n))(i,t):((n,s)=>xo("span",{style:"display: contents;",slot:s},n))(i,t)))}));function Yi(e){return qe({name:e.name,inheritAttrs:!1,setup(t,{attrs:o,slots:i}){return()=>xo(e.tagName,o,Kn(i))}})}function Ph(e){return`Pk${(e.startsWith("pk-")?e.slice(3):e).split("-").map(t=>t.charAt(0).toUpperCase()+t.slice(1)).join("")}`}function Mh(e){const t={};for(const[o,i]of Object.entries(e))t[o]=Yi({name:Ph(i),tagName:i});return t}/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const dn=globalThis,ur=dn.ShadowRoot&&(dn.ShadyCSS===void 0||dn.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,pr=Symbol(),ka=new WeakMap;let nc=class{constructor(t,o,i){if(this._$cssResult$=!0,i!==pr)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=o}get styleSheet(){let t=this.o;const o=this.t;if(ur&&t===void 0){const i=o!==void 0&&o.length===1;i&&(t=ka.get(o)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&ka.set(o,t))}return t}toString(){return this.cssText}};const Ni=e=>new nc(typeof e=="string"?e:e+"",void 0,pr),dt=(e,...t)=>{const o=e.length===1?e[0]:t.reduce((i,n,s)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+e[s+1],e[0]);return new nc(o,e,pr)},Lh=(e,t)=>{if(ur)e.adoptedStyleSheets=t.map(o=>o instanceof CSSStyleSheet?o:o.styleSheet);else for(const o of t){const i=document.createElement("style"),n=dn.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=o.cssText,e.appendChild(i)}},wa=ur?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let o="";for(const i of t.cssRules)o+=i.cssText;return Ni(o)})(e):e;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const{is:Oh,defineProperty:Rh,getOwnPropertyDescriptor:Ih,getOwnPropertyNames:Dh,getOwnPropertySymbols:Fh,getPrototypeOf:Nh}=Object,Wn=globalThis,xa=Wn.trustedTypes,jh=xa?xa.emptyScript:"",Bh=Wn.reactiveElementPolyfillSupport,zi=(e,t)=>e,Cn={toAttribute(e,t){switch(t){case Boolean:e=e?jh:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let o=e;switch(t){case Boolean:o=e!==null;break;case Number:o=e===null?null:Number(e);break;case Object:case Array:try{o=JSON.parse(e)}catch{o=null}}return o}},hr=(e,t)=>!Oh(e,t),_a={attribute:!0,type:String,converter:Cn,reflect:!1,useDefault:!1,hasChanged:hr};Symbol.metadata??=Symbol("metadata"),Wn.litPropertyMetadata??=new WeakMap;let Oo=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,o=_a){if(o.state&&(o.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((o=Object.create(o)).wrapped=!0),this.elementProperties.set(t,o),!o.noAccessor){const i=Symbol(),n=this.getPropertyDescriptor(t,i,o);n!==void 0&&Rh(this.prototype,t,n)}}static getPropertyDescriptor(t,o,i){const{get:n,set:s}=Ih(this.prototype,t)??{get(){return this[o]},set(r){this[o]=r}};return{get:n,set(r){const a=n?.call(this);s?.call(this,r),this.requestUpdate(t,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??_a}static _$Ei(){if(this.hasOwnProperty(zi("elementProperties")))return;const t=Nh(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(zi("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(zi("properties"))){const o=this.properties,i=[...Dh(o),...Fh(o)];for(const n of i)this.createProperty(n,o[n])}const t=this[Symbol.metadata];if(t!==null){const o=litPropertyMetadata.get(t);if(o!==void 0)for(const[i,n]of o)this.elementProperties.set(i,n)}this._$Eh=new Map;for(const[o,i]of this.elementProperties){const n=this._$Eu(o,i);n!==void 0&&this._$Eh.set(n,o)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const o=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const n of i)o.unshift(wa(n))}else t!==void 0&&o.push(wa(t));return o}static _$Eu(t,o){const i=o.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,o=this.constructor.elementProperties;for(const i of o.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Lh(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,o,i){this._$AK(t,i)}_$ET(t,o){const i=this.constructor.elementProperties.get(t),n=this.constructor._$Eu(t,i);if(n!==void 0&&i.reflect===!0){const s=(i.converter?.toAttribute!==void 0?i.converter:Cn).toAttribute(o,i.type);this._$Em=t,s==null?this.removeAttribute(n):this.setAttribute(n,s),this._$Em=null}}_$AK(t,o){const i=this.constructor,n=i._$Eh.get(t);if(n!==void 0&&this._$Em!==n){const s=i.getPropertyOptions(n),r=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:Cn;this._$Em=n;const a=r.fromAttribute(o,s.type);this[n]=a??this._$Ej?.get(n)??a,this._$Em=null}}requestUpdate(t,o,i,n=!1,s){if(t!==void 0){const r=this.constructor;if(n===!1&&(s=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??hr)(s,o)||i.useDefault&&i.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,o,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,o,{useDefault:i,reflect:n,wrapped:s},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??o??this[t]),s!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(o=void 0),this._$AL.set(t,o)),n===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(o){Promise.reject(o)}const t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[n,s]of this._$Ep)this[n]=s;this._$Ep=void 0}const i=this.constructor.elementProperties;if(i.size>0)for(const[n,s]of i){const{wrapped:r}=s,a=this[n];r!==!0||this._$AL.has(n)||a===void 0||this.C(n,void 0,s,a)}}let t=!1;const o=this._$AL;try{t=this.shouldUpdate(o),t?(this.willUpdate(o),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(o)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(o)}willUpdate(t){}_$AE(t){this._$EO?.forEach(o=>o.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(o=>this._$ET(o,this[o])),this._$EM()}updated(t){}firstUpdated(t){}};Oo.elementStyles=[],Oo.shadowRootOptions={mode:"open"},Oo[zi("elementProperties")]=new Map,Oo[zi("finalized")]=new Map,Bh?.({ReactiveElement:Oo}),(Wn.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const fr=globalThis,Sa=e=>e,An=fr.trustedTypes,Ea=An?An.createPolicy("lit-html",{createHTML:e=>e}):void 0,sc="$lit$",Qe=`lit$${Math.random().toFixed(9).slice(2)}$`,rc="?"+Qe,Uh=`<${rc}>`,_o=document,ji=()=>_o.createComment(""),Bi=e=>e===null||typeof e!="object"&&typeof e!="function",gr=Array.isArray,Hh=e=>gr(e)||typeof e?.[Symbol.iterator]=="function",gs=`[ 	
\f\r]`,ki=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ca=/-->/g,Aa=/>/g,co=RegExp(`>|${gs}(?:([^\\s"'>=/]+)(${gs}*=${gs}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),$a=/'/g,Ta=/"/g,ac=/^(?:script|style|textarea|title)$/i,Vh=e=>(t,...o)=>({_$litType$:e,strings:t,values:o}),X=Vh(1),ue=Symbol.for("lit-noChange"),j=Symbol.for("lit-nothing"),za=new WeakMap,fo=_o.createTreeWalker(_o,129);function lc(e,t){if(!gr(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ea!==void 0?Ea.createHTML(t):t}const qh=(e,t)=>{const o=e.length-1,i=[];let n,s=t===2?"<svg>":t===3?"<math>":"",r=ki;for(let a=0;a<o;a++){const l=e[a];let d,u,p=-1,c=0;for(;c<l.length&&(r.lastIndex=c,u=r.exec(l),u!==null);)c=r.lastIndex,r===ki?u[1]==="!--"?r=Ca:u[1]!==void 0?r=Aa:u[2]!==void 0?(ac.test(u[2])&&(n=RegExp("</"+u[2],"g")),r=co):u[3]!==void 0&&(r=co):r===co?u[0]===">"?(r=n??ki,p=-1):u[1]===void 0?p=-2:(p=r.lastIndex-u[2].length,d=u[1],r=u[3]===void 0?co:u[3]==='"'?Ta:$a):r===Ta||r===$a?r=co:r===Ca||r===Aa?r=ki:(r=co,n=void 0);const m=r===co&&e[a+1].startsWith("/>")?" ":"";s+=r===ki?l+Uh:p>=0?(i.push(d),l.slice(0,p)+sc+l.slice(p)+Qe+m):l+Qe+(p===-2?a:m)}return[lc(e,s+(e[o]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]};class Ui{constructor({strings:t,_$litType$:o},i){let n;this.parts=[];let s=0,r=0;const a=t.length-1,l=this.parts,[d,u]=qh(t,o);if(this.el=Ui.createElement(d,i),fo.currentNode=this.el.content,o===2||o===3){const p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(n=fo.nextNode())!==null&&l.length<a;){if(n.nodeType===1){if(n.hasAttributes())for(const p of n.getAttributeNames())if(p.endsWith(sc)){const c=u[r++],m=n.getAttribute(p).split(Qe),v=/([.?@])?(.*)/.exec(c);l.push({type:1,index:s,name:v[2],strings:m,ctor:v[1]==="."?Wh:v[1]==="?"?Gh:v[1]==="@"?Yh:Gn}),n.removeAttribute(p)}else p.startsWith(Qe)&&(l.push({type:6,index:s}),n.removeAttribute(p));if(ac.test(n.tagName)){const p=n.textContent.split(Qe),c=p.length-1;if(c>0){n.textContent=An?An.emptyScript:"";for(let m=0;m<c;m++)n.append(p[m],ji()),fo.nextNode(),l.push({type:2,index:++s});n.append(p[c],ji())}}}else if(n.nodeType===8)if(n.data===rc)l.push({type:2,index:s});else{let p=-1;for(;(p=n.data.indexOf(Qe,p+1))!==-1;)l.push({type:7,index:s}),p+=Qe.length-1}s++}}static createElement(t,o){const i=_o.createElement("template");return i.innerHTML=t,i}}function si(e,t,o=e,i){if(t===ue)return t;let n=i!==void 0?o._$Co?.[i]:o._$Cl;const s=Bi(t)?void 0:t._$litDirective$;return n?.constructor!==s&&(n?._$AO?.(!1),s===void 0?n=void 0:(n=new s(e),n._$AT(e,o,i)),i!==void 0?(o._$Co??=[])[i]=n:o._$Cl=n),n!==void 0&&(t=si(e,n._$AS(e,t.values),n,i)),t}class Kh{constructor(t,o){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=o}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:o},parts:i}=this._$AD,n=(t?.creationScope??_o).importNode(o,!0);fo.currentNode=n;let s=fo.nextNode(),r=0,a=0,l=i[0];for(;l!==void 0;){if(r===l.index){let d;l.type===2?d=new Xi(s,s.nextSibling,this,t):l.type===1?d=new l.ctor(s,l.name,l.strings,this,t):l.type===6&&(d=new Xh(s,this,t)),this._$AV.push(d),l=i[++a]}r!==l?.index&&(s=fo.nextNode(),r++)}return fo.currentNode=_o,n}p(t){let o=0;for(const i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,o),o+=i.strings.length-2):i._$AI(t[o])),o++}}class Xi{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,o,i,n){this.type=2,this._$AH=j,this._$AN=void 0,this._$AA=t,this._$AB=o,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const o=this._$AM;return o!==void 0&&t?.nodeType===11&&(t=o.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,o=this){t=si(this,t,o),Bi(t)?t===j||t==null||t===""?(this._$AH!==j&&this._$AR(),this._$AH=j):t!==this._$AH&&t!==ue&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Hh(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==j&&Bi(this._$AH)?this._$AA.nextSibling.data=t:this.T(_o.createTextNode(t)),this._$AH=t}$(t){const{values:o,_$litType$:i}=t,n=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=Ui.createElement(lc(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(o);else{const s=new Kh(n,this),r=s.u(this.options);s.p(o),this.T(r),this._$AH=s}}_$AC(t){let o=za.get(t.strings);return o===void 0&&za.set(t.strings,o=new Ui(t)),o}k(t){gr(this._$AH)||(this._$AH=[],this._$AR());const o=this._$AH;let i,n=0;for(const s of t)n===o.length?o.push(i=new Xi(this.O(ji()),this.O(ji()),this,this.options)):i=o[n],i._$AI(s),n++;n<o.length&&(this._$AR(i&&i._$AB.nextSibling,n),o.length=n)}_$AR(t=this._$AA.nextSibling,o){for(this._$AP?.(!1,!0,o);t!==this._$AB;){const i=Sa(t).nextSibling;Sa(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class Gn{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,o,i,n,s){this.type=1,this._$AH=j,this._$AN=void 0,this.element=t,this.name=o,this._$AM=n,this.options=s,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=j}_$AI(t,o=this,i,n){const s=this.strings;let r=!1;if(s===void 0)t=si(this,t,o,0),r=!Bi(t)||t!==this._$AH&&t!==ue,r&&(this._$AH=t);else{const a=t;let l,d;for(t=s[0],l=0;l<s.length-1;l++)d=si(this,a[i+l],o,l),d===ue&&(d=this._$AH[l]),r||=!Bi(d)||d!==this._$AH[l],d===j?t=j:t!==j&&(t+=(d??"")+s[l+1]),this._$AH[l]=d}r&&!n&&this.j(t)}j(t){t===j?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class Wh extends Gn{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===j?void 0:t}}class Gh extends Gn{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==j)}}class Yh extends Gn{constructor(t,o,i,n,s){super(t,o,i,n,s),this.type=5}_$AI(t,o=this){if((t=si(this,t,o,0)??j)===ue)return;const i=this._$AH,n=t===j&&i!==j||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,s=t!==j&&(i===j||n);n&&this.element.removeEventListener(this.name,this,i),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class Xh{constructor(t,o,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=o,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){si(this,t)}}const Jh=fr.litHtmlPolyfillSupport;Jh?.(Ui,Xi),(fr.litHtmlVersions??=[]).push("3.3.3");const Zh=(e,t,o)=>{const i=o?.renderBefore??t;let n=i._$litPart$;if(n===void 0){const s=o?.renderBefore??null;i._$litPart$=n=new Xi(t.insertBefore(ji(),s),s,void 0,o??{})}return n._$AI(e),n};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const mr=globalThis;let Pi=class extends Oo{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const o=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Zh(o,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return ue}};Pi._$litElement$=!0,Pi.finalized=!0,mr.litElementHydrateSupport?.({LitElement:Pi});const Qh=mr.litElementPolyfillSupport;Qh?.({LitElement:Pi});(mr.litElementVersions??=[]).push("4.2.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const tf={attribute:!0,type:String,converter:Cn,reflect:!1,hasChanged:hr},ef=(e=tf,t,o)=>{const{kind:i,metadata:n}=o;let s=globalThis.litPropertyMetadata.get(n);if(s===void 0&&globalThis.litPropertyMetadata.set(n,s=new Map),i==="setter"&&((e=Object.create(e)).wrapped=!0),s.set(o.name,e),i==="accessor"){const{name:r}=o;return{set(a){const l=t.get.call(this);t.set.call(this,a),this.requestUpdate(r,l,e,!0,a)},init(a){return a!==void 0&&this.C(r,void 0,e,a),a}}}if(i==="setter"){const{name:r}=o;return function(a){const l=this[r];t.call(this,a),this.requestUpdate(r,l,e,!0,a)}}throw Error("Unsupported decorator location: "+i)};function S(e){return(t,o)=>typeof o=="object"?ef(e,t,o):((i,n,s)=>{const r=n.hasOwnProperty(s);return n.constructor.createProperty(s,i),r?Object.getOwnPropertyDescriptor(n,s):void 0})(e,t,o)}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function se(e){return S({...e,state:!0,attribute:!1})}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const of=(e,t,o)=>(o.configurable=!0,o.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(e,t,o),o);/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function Qt(e,t){return(o,i,n)=>{const s=r=>r.renderRoot?.querySelector(e)??null;return of(o,i,{get(){return s(this)}})}}var re=e=>(t,o)=>{const i=()=>{customElements.get(e)||customElements.define(e,t)};o!==void 0?o.addInitializer(i):i()},Pa=new Map;function nf(e,t,o){const i=t.flatMap(r=>Array.isArray(r)?r:[r]).map(r=>"cssText"in r&&typeof r.cssText=="string"?r.cssText:Ni(r).cssText).join(`
`);if(!("adoptedStyleSheets"in Document.prototype)||typeof CSSStyleSheet>"u"){const r=o;if(!e.querySelector(`style[data-pk-adopted-styles="${r}"]`)){const a=document.createElement("style");a.dataset.pkAdoptedStyles=r,a.textContent=i,e.prepend(a)}return}const n=o;let s=Pa.get(n);s||(s=new CSSStyleSheet,s.replaceSync(i),Pa.set(n,s)),e.adoptedStyleSheets=[...e.adoptedStyleSheets,s]}var cc=dt`
    @layer pk-component {
        :host {
            display: inline-block;
            vertical-align: middle;
        }
    }
`;dt`
    .pk-focus-ring:focus {
        outline: none;
    }

    .pk-focus-ring:focus-visible {
        box-shadow: var(--pk-shadow-focus);
    }
`;var sf=dt`
    @layer pk-reset {
        :host {
            box-sizing: border-box;
        }

        :host *,
        :host *::before,
        :host *::after {
            box-sizing: border-box;
        }

        :host(:not([hidden])) {
            /* Prevent UA / CP margin on unstyled custom element hosts in light DOM. */
            margin: 0;
        }
    }
`,Wo,Pe=(Wo=class extends Pi{constructor(...t){super(...t),this.pkRenderFailed=!1}connectedCallback(){super.connectedCallback(),this.hasAttribute("data-pk")||this.setAttribute("data-pk","")}createRenderRoot(){const t=super.createRenderRoot();return nf(t,[sf],"pk-shadow-reset"),t}performUpdate(){if(!this.pkRenderFailed)try{const t=super.performUpdate();t instanceof Promise&&t.catch(o=>{this.handleRenderFailure(o)})}catch(t){this.handleRenderFailure(t)}}handleRenderFailure(t){const o=t instanceof Error?t:new Error(String(t));this.pkRenderFailed=!0,this.dispatchEvent(new CustomEvent("pk-error",{detail:{tagName:this.localName||this.tagName.toLowerCase(),message:o.message,stack:o.stack},bubbles:!0,composed:!0}));try{const i=this.renderRoot;if(i){i.textContent="";const n=document.createElement("div");n.setAttribute("part","error"),n.setAttribute("role","alert"),n.textContent="This control failed to load.",i.appendChild(n)}}catch{}}},Wo.shadowRootOptions={mode:"open",delegatesFocus:!0},Wo);function y(e,t,o,i){var n=arguments.length,s=n<3?t:i===null?i=Object.getOwnPropertyDescriptor(t,o):i,r;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")s=Reflect.decorate(e,t,o,i);else for(var a=e.length-1;a>=0;a--)(r=e[a])&&(s=(n<3?r(s):n>3?r(t,o,s):r(t,o))||s);return n>3&&s&&Object.defineProperty(t,o,s),s}function dc(e,t="var(--pk-btn-radius, var(--pk-radius-lg))"){const o=Ni(e),i=Ni(t);return dt`
        ${o} {
            border-top-left-radius: var(--pk-bg-start-start-radius, ${i});
            border-top-right-radius: var(--pk-bg-start-end-radius, ${i});
            border-bottom-left-radius: var(--pk-bg-end-start-radius, ${i});
            border-bottom-right-radius: var(--pk-bg-end-end-radius, ${i});
        }
    `}function vr(){return dt`
        :host([data-pk-group-orientation='horizontal']:not([data-pk-group-item-first]):not([data-pk-group-item-last])) {
            --pk-bg-start-start-radius: 0;
            --pk-bg-start-end-radius: 0;
            --pk-bg-end-start-radius: 0;
            --pk-bg-end-end-radius: 0;
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-item-first]:not([data-pk-group-item-last])) {
            --pk-bg-start-end-radius: 0;
            --pk-bg-end-end-radius: 0;
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-item-last]:not([data-pk-group-item-first])) {
            --pk-bg-start-start-radius: 0;
            --pk-bg-end-start-radius: 0;
        }

        :host([data-pk-group-orientation='vertical']:not([data-pk-group-item-first]):not([data-pk-group-item-last])) {
            --pk-bg-start-start-radius: 0;
            --pk-bg-start-end-radius: 0;
            --pk-bg-end-start-radius: 0;
            --pk-bg-end-end-radius: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-item-first]:not([data-pk-group-item-last])) {
            --pk-bg-end-start-radius: 0;
            --pk-bg-end-end-radius: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-item-last]:not([data-pk-group-item-first])) {
            --pk-bg-start-start-radius: 0;
            --pk-bg-start-end-radius: 0;
        }
    `}function rf(){return dt`
        :host([data-pk-group-orientation='horizontal'][data-pk-group-join][variant='outline']),
        :host([data-pk-group-orientation='horizontal'][data-pk-group-join][variant='dashed']) {
            margin-inline-start: var(--pk-bg-horizontal-indent-outlined, 0);
            margin-block-start: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-join][variant='outline']),
        :host([data-pk-group-orientation='vertical'][data-pk-group-join][variant='dashed']) {
            margin-block-start: var(--pk-bg-vertical-indent-outlined, 0);
            margin-inline-start: 0;
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-join]:not([variant='outline']):not([variant='dashed']):not([variant='link']):not([variant='none'])) {
            margin-inline-start: var(--pk-bg-horizontal-indent, 0);
            margin-block-start: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-join]:not([variant='outline']):not([variant='dashed']):not([variant='link']):not([variant='none'])) {
            margin-block-start: var(--pk-bg-vertical-indent, 0);
            margin-inline-start: 0;
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-divider][data-pk-group-join][variant='primary']),
        :host([data-pk-group-orientation='horizontal'][data-pk-group-divider][data-pk-group-join][variant='secondary']),
        :host([data-pk-group-orientation='horizontal'][data-pk-group-divider][data-pk-group-join][variant='default']) {
            margin-inline-start: 0;
            margin-block-start: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-divider][data-pk-group-join][variant='primary']),
        :host([data-pk-group-orientation='vertical'][data-pk-group-divider][data-pk-group-join][variant='secondary']),
        :host([data-pk-group-orientation='vertical'][data-pk-group-divider][data-pk-group-join][variant='default']) {
            margin-block-start: 0;
            margin-inline-start: 0;
        }

        /* Filled variants — Craft margin gap; parent background shows through.
         * !important: outer preflight/utilities beat non-important :host margin
         * (revert-layer cannot restore shadow host values — it still specifies outer 0).
         */
        :host([data-pk-group-orientation='horizontal'][data-pk-group-internal-trail][variant='primary']),
        :host([data-pk-group-orientation='horizontal'][data-pk-group-internal-trail][variant='secondary']),
        :host([data-pk-group-orientation='horizontal'][data-pk-group-internal-trail][variant='default']) {
            margin-inline-end: var(--pk-btn-group-gap, 1px) !important;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-internal-trail][variant='primary']),
        :host([data-pk-group-orientation='vertical'][data-pk-group-internal-trail][variant='secondary']),
        :host([data-pk-group-orientation='vertical'][data-pk-group-internal-trail][variant='default']) {
            margin-block-end: var(--pk-btn-group-gap, 1px) !important;
        }
    `}function uc(e){const t=Ni(e);return dt`
        :host([data-pk-group-orientation='horizontal'][data-pk-group-join]:not([data-pk-group-divider])) ${t} {
            border-left-width: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-join]:not([data-pk-group-divider])) ${t} {
            border-top-width: 0;
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-divider]:not([variant='outline']):not([variant='dashed'])) ${t} {
            border-left-width: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-divider]:not([variant='outline']):not([variant='dashed'])) ${t} {
            border-top-width: 0;
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-internal-trail][variant='outline']) ${t},
        :host([data-pk-group-orientation='horizontal'][data-pk-group-internal-trail][variant='dashed']) ${t} {
            border-right-width: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-internal-trail][variant='outline']) ${t},
        :host([data-pk-group-orientation='vertical'][data-pk-group-internal-trail][variant='dashed']) ${t} {
            border-bottom-width: 0;
        }
    `}var pc={width:448,height:512,path:"M352 64c0-17.7-14.3-32-32-32L128 32c-17.7 0-32 14.3-32 32s14.3 32 32 32l192 0c17.7 0 32-14.3 32-32zm96 128c0-17.7-14.3-32-32-32L32 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32zM0 448c0 17.7 14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 416c-17.7 0-32 14.3-32 32zM352 320c0-17.7-14.3-32-32-32l-192 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l192 0c17.7 0 32-14.3 32-32z"},hc={width:448,height:512,path:"M448 64c0-17.7-14.3-32-32-32L32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l384 0c17.7 0 32-14.3 32-32zm0 256c0-17.7-14.3-32-32-32L32 288c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32zM0 192c0 17.7 14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 160c-17.7 0-32 14.3-32 32zM448 448c0-17.7-14.3-32-32-32L32 416c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32z"},fc={width:448,height:512,path:"M288 64c0 17.7-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l224 0c17.7 0 32 14.3 32 32zm0 256c0 17.7-14.3 32-32 32L32 352c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zM0 192c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 224c-17.7 0-32-14.3-32-32zM448 448c0 17.7-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"},gc={width:448,height:512,path:"M448 64c0 17.7-14.3 32-32 32L192 96c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zm0 256c0 17.7-14.3 32-32 32l-224 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zM0 192c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 224c-17.7 0-32-14.3-32-32zM448 448c0 17.7-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"},mc={width:384,height:512,path:"M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"},vc={width:512,height:512,path:"M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 288 480 288c17.7 0 32-14.3 32-32s-14.3-32-32-32l-370.7 0 105.4-105.4c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z"},bc={width:512,height:512,path:"M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l370.7 0-105.4 105.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z"},yc={width:512,height:512,path:"M256 64c-56.8 0-107.9 24.7-143.1 64l47.1 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 192c-17.7 0-32-14.3-32-32L0 32C0 14.3 14.3 0 32 0S64 14.3 64 32l0 54.7C110.9 33.6 179.5 0 256 0 397.4 0 512 114.6 512 256S397.4 512 256 512c-87 0-163.9-43.4-210.1-109.7-10.1-14.5-6.6-34.4 7.9-44.6s34.4-6.6 44.6 7.9c34.8 49.8 92.4 82.3 157.6 82.3 106 0 192-86 192-192S362 64 256 64z"},kc={width:512,height:512,path:"M436.7 74.7L448 85.4 448 32c0-17.7 14.3-32 32-32s32 14.3 32 32l0 128c0 17.7-14.3 32-32 32l-128 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l47.9 0-7.6-7.2c-.2-.2-.4-.4-.6-.6-75-75-196.5-75-271.5 0s-75 196.5 0 271.5 196.5 75 271.5 0c8.2-8.2 15.5-16.9 21.9-26.1 10.1-14.5 30.1-18 44.6-7.9s18 30.1 7.9 44.6c-8.5 12.2-18.2 23.8-29.1 34.7-100 100-262.1 100-362 0S-25 175 75 75c99.9-99.9 261.7-100 361.7-.3z"},wc={width:384,height:512,path:"M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"},xc={width:512,height:512,path:"M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l82.7 0-201.4 201.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3 448 192c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160c0-17.7-14.3-32-32-32L320 0zM80 96C35.8 96 0 131.8 0 176L0 432c0 44.2 35.8 80 80 80l256 0c44.2 0 80-35.8 80-80l0-80c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 80c0 8.8-7.2 16-16 16L80 448c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l80 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 96z"},_c={width:448,height:512,path:"M224 0c17.7 0 32 14.3 32 32l0 168.6 144-83.1c15.3-8.8 34.9-3.6 43.7 11.7s3.6 34.9-11.7 43.7L288 256 432 339.1c15.3 8.8 20.6 28.4 11.7 43.7s-28.4 20.6-43.7 11.7L256 311.4 256 480c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-168.6-144 83.1c-15.3 8.8-34.9 3.6-43.7-11.7S.7 348 16 339.1L160 256 16 172.9C.7 164-4.5 144.5 4.3 129.1S32.7 108.6 48 117.4L192 200.6 192 32c0-17.7 14.3-32 32-32z"},Sc={width:384,height:512,path:"M32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l32 0 0 320-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l224 0c70.7 0 128-57.3 128-128 0-46.5-24.8-87.3-62-109.7 18.7-22.3 30-51 30-82.3 0-70.7-57.3-128-128-128L32 32zM288 160c0 35.3-28.7 64-64 64l-96 0 0-128 96 0c35.3 0 64 28.7 64 64zM128 416l0-128 128 0c35.3 0 64 28.7 64 64s-28.7 64-64 64l-128 0z"},Ec={width:576,height:512,path:"M416 32l-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c17.7 0 32 14.3 32 32l0 37.5c0 25.5 10.1 49.9 28.1 67.9l22.6 22.6-22.6 22.6c-18 18-28.1 42.4-28.1 67.9l0 37.5c0 17.7-14.3 32-32 32l-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c53 0 96-43 96-96l0-37.5c0-8.5 3.4-16.6 9.4-22.6l45.3-45.3c12.5-12.5 12.5-32.8 0-45.3l-45.3-45.3c-6-6-9.4-14.1-9.4-22.6l0-37.5c0-53-43-96-96-96zM160 32c-53 0-96 43-96 96l0 37.5c0 8.5-3.4 16.6-9.4 22.6L9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l45.3 45.3c6 6 9.4 14.1 9.4 22.6L64 384c0 53 43 96 96 96l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0c-17.7 0-32-14.3-32-32l0-37.5c0-25.5-10.1-49.9-28.1-67.9L77.3 256 99.9 233.4c18-18 28.1-42.4 28.1-67.9l0-37.5c0-17.7 14.3-32 32-32l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0z"},Cc={width:448,height:512,path:"M128 0C110.3 0 96 14.3 96 32l0 32-32 0C28.7 64 0 92.7 0 128l0 48 448 0 0-48c0-35.3-28.7-64-64-64l-32 0 0-32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 32-128 0 0-32c0-17.7-14.3-32-32-32zM0 224L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-192-448 0z"},Ac={width:320,height:512,path:"M140.3 376.8c12.6 10.2 31.1 9.5 42.8-2.2l128-128c9.2-9.2 11.9-22.9 6.9-34.9S301.4 192 288.5 192l-256 0c-12.9 0-24.6 7.8-29.6 19.8S.7 237.5 9.9 246.6l128 128 2.4 2.2z"},$c={width:320,height:512,path:"M140.3 135.2c12.6-10.3 31.1-9.5 42.8 2.2l128 128c9.2 9.2 11.9 22.9 6.9 34.9S301.4 320 288.5 320l-256 0c-12.9 0-24.6-7.8-29.6-19.8S.7 274.5 9.9 265.4l128-128 2.4-2.2z"},br={width:448,height:512,path:"M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"},yr={width:448,height:512,path:"M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"},Tc={width:320,height:512,path:"M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"},kr={width:320,height:512,path:"M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"},zc={width:448,height:512,path:"M201.4 105.4c12.5-12.5 32.8-12.5 45.3 0l192 192c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L224 173.3 54.6 342.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l192-192z"},Pc={width:512,height:512,path:"M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"},Mc={width:512,height:512,path:"M256 512a256 256 0 1 1 0-512 256 256 0 1 1 0 512zM374 145.7c-10.7-7.8-25.7-5.4-33.5 5.3L221.1 315.2 169 263.1c-9.4-9.4-24.6-9.4-33.9 0s-9.4 24.6 0 33.9l72 72c5 5 11.8 7.5 18.8 7s13.4-4.1 17.5-9.8L379.3 179.2c7.8-10.7 5.4-25.7-5.3-33.5z"},Lc={width:512,height:512,path:"M256 512a256 256 0 1 1 0-512 256 256 0 1 1 0 512zm0-192a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.6 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z"},Oc={width:512,height:512,path:"M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM224 160a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zm-8 64l48 0c13.3 0 24 10.7 24 24l0 88 8 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-80 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l24 0 0-64-24 0c-13.3 0-24-10.7-24-24s10.7-24 24-24z"},Rc={width:384,height:512,path:"M320 32l-8.6 0C300.4 12.9 279.7 0 256 0L128 0C104.3 0 83.6 12.9 72.6 32L64 32C28.7 32 0 60.7 0 96L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-352c0-35.3-28.7-64-64-64zM136 112c-13.3 0-24-10.7-24-24s10.7-24 24-24l112 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-112 0z"},Ic={width:512,height:512,path:"M256 0a256 256 0 1 1 0 512 256 256 0 1 1 0-512zM232 120l0 136c0 8 4 15.5 10.7 20l96 64c11 7.4 25.9 4.4 33.3-6.7s4.4-25.9-6.7-33.3L280 243.2 280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24z"},Dc={width:512,height:512,path:"M288 448l-224 0 0-224 48 0 0-64-48 0c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l224 0c35.3 0 64-28.7 64-64l0-48-64 0 0 48zm-64-96l224 0c35.3 0 64-28.7 64-64l0-224c0-35.3-28.7-64-64-64L224 0c-35.3 0-64 28.7-64 64l0 224c0 35.3 28.7 64 64 64z"},Fc={width:576,height:512,path:"M360.8 1.2c-17-4.9-34.7 5-39.6 22l-128 448c-4.9 17 5 34.7 22 39.6s34.7-5 39.6-22l128-448c4.9-17-5-34.7-22-39.6zm64.6 136.1c-12.5 12.5-12.5 32.8 0 45.3l73.4 73.4-73.4 73.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l96-96c12.5-12.5 12.5-32.8 0-45.3l-96-96c-12.5-12.5-32.8-12.5-45.3 0zm-274.7 0c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-12.5 12.5-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 150.6 182.6c12.5-12.5 12.5-32.8 0-45.3z"},Nc={width:448,height:512,path:"M192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-200.6c0-17.4-7.1-34.1-19.7-46.2L370.6 17.8C358.7 6.4 342.8 0 326.3 0L192 0zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-64 0 0 16-192 0 0-256 16 0 0-64-16 0z"},jc={width:448,height:512,path:"M256 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 210.7-41.4-41.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0l96-96c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 242.7 256 32zM64 320c-35.3 0-64 28.7-64 64l0 32c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-32c0-35.3-28.7-64-64-64l-46.9 0-56.6 56.6c-31.2 31.2-81.9 31.2-113.1 0L110.9 320 64 320zm304 56a24 24 0 1 1 0 48 24 24 0 1 1 0-48z"},Bc={width:448,height:512,path:"M0 256a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm168 0a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm224-56a56 56 0 1 1 0 112 56 56 0 1 1 0-112z"},Uc={width:512,height:512,path:"M502.6 54.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L413 53.8C369.6 20.1 315.2 0 256 0 114.6 0 0 114.6 0 256 0 315.2 20.1 369.6 53.8 413L9.4 457.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L99 458.2c43.3 33.7 97.8 53.8 157 53.8 141.4 0 256-114.6 256-256 0-59.2-20.1-113.6-53.8-157l44.4-44.4zM367.2 99.5L99.5 367.2C77.1 335.9 64 297.5 64 256 64 150 150 64 256 64 297.5 64 335.9 77.1 367.2 99.5zm-222.5 313L412.5 144.8c22.4 31.4 35.5 69.8 35.5 111.2 0 106-86 192-192 192-41.5 0-79.9-13.1-111.2-35.5z"},Hc={width:576,height:512,path:"M288 32c-80.8 0-145.5 36.8-192.6 80.6-46.8 43.5-78.1 95.4-93 131.1-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6s145.5-36.8 192.6-80.6c46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6zM144 256a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm144-64c0 35.3-28.7 64-64 64-11.5 0-22.3-3-31.7-8.4-1 10.9-.1 22.1 2.9 33.2 13.7 51.2 66.4 81.6 117.6 67.9s81.6-66.4 67.9-117.6c-12.2-45.7-55.5-74.8-101.1-70.8 5.3 9.3 8.4 20.1 8.4 31.7z"},Vc={width:576,height:512,path:"M272 48L160 48c-8.8 0-16 7.2-16 16l0 176-48 0 0-176c0-35.3 28.7-64 64-64L293.5 0c17 0 33.3 6.7 45.3 18.7L461.3 141.3c12 12 18.7 28.3 18.7 45.3l0 53.5-48 0 0-32-88 0c-39.8 0-72-32.2-72-72l0-88zM96 384l48 0 0 64c0 8.8 7.2 16 16 16l256 0c8.8 0 16-7.2 16-16l0-64 48 0 0 64c0 35.3-28.7 64-64 64l-256 0c-35.3 0-64-28.7-64-64l0-64zM412.1 160L320 67.9 320 136c0 13.3 10.7 24 24 24l68.1 0zM24 288l112 0c13.3 0 24 10.7 24 24s-10.7 24-24 24L24 336c-13.3 0-24-10.7-24-24s10.7-24 24-24zm208 0l112 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-112 0c-13.3 0-24-10.7-24-24s10.7-24 24-24zm208 0l112 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-112 0c-13.3 0-24-10.7-24-24s10.7-24 24-24z"},qc={width:448,height:512,path:"M32 0C49.7 0 64 14.3 64 32l0 16 69-17.2c38.1-9.5 78.3-5.1 113.5 12.5 46.3 23.2 100.8 23.2 147.1 0l9.6-4.8C423.8 28.1 448 43.1 448 66.1l0 279.7c0 13.3-8.3 25.3-20.8 30l-34.7 13c-46.2 17.3-97.6 14.6-141.7-7.4-37.9-19-81.4-23.7-122.5-13.4L64 384 64 480c0 17.7-14.3 32-32 32S0 497.7 0 480L0 32C0 14.3 14.3 0 32 0zM64 187.1l64-13.9 0 65.5-64 13.9 0 65.5 48.8-12.2c5.1-1.3 10.1-2.4 15.2-3.3l0-63.9 38.9-8.4c8.3-1.8 16.7-2.5 25.1-2.1l0-64c13.6 .4 27.2 2.6 40.4 6.4l23.6 6.9 0 66.7-41.7-12.3c-7.3-2.1-14.8-3.4-22.3-3.8l0 71.4c21.8 1.9 43.3 6.7 64 14.4l0-69.8 22.7 6.7c13.5 4 27.3 6.4 41.3 7.4l0-64.2c-7.8-.8-15.6-2.3-23.2-4.5l-40.8-12 0-62c-13-3.8-25.8-8.8-38.2-15-8.2-4.1-16.9-7-25.8-8.8l0 72.4c-13-.4-26 .8-38.7 3.6l-25.3 5.5 0-75.2-64 16 0 73.1zM320 335.7c16.8 1.5 33.9-.7 50-6.8l14-5.2 0-71.7-7.9 1.8c-18.4 4.3-37.3 5.7-56.1 4.5l0 77.4zm64-149.4l0-70.8c-20.9 6.1-42.4 9.1-64 9.1l0 69.4c13.9 1.4 28 .5 41.7-2.6l22.3-5.2z"},Kc={width:448,height:512,path:"M71.3 295.6c-21.9-21.9-21.9-57.3 0-79.2s57.3-21.9 79.2 0 21.9 57.3 0 79.2s-57.4 21.9-79.2 0zM184.4 182.5c-21.9-21.9-21.9-57.3 0-79.2s57.3-21.9 79.2 0 21.9 57.3 0 79.2-57.3 21.8-79.2 0zm0 147c21.9-21.9 57.3-21.9 79.2 0s21.9 57.3 0 79.2s-57.3 21.9-79.2 0c-21.9-21.8-21.9-57.3 0-79.2zM297.5 216.4c21.9-21.9 57.3-21.9 79.2 0s21.9 57.3 0 79.2s-57.3 21.9-79.2 0c-21.8-21.9-21.8-57.3 0-79.2z"},Wc={width:512,height:512,path:"M64 224a64 64 0 1 1 0-128 64 64 0 1 1 0 128zM256 96a64 64 0 1 1 0 128 64 64 0 1 1 0-128zm192 0a64 64 0 1 1 0 128 64 64 0 1 1 0-128zm0 192a64 64 0 1 1 0 128 64 64 0 1 1 0-128zM256 416a64 64 0 1 1 0-128 64 64 0 1 1 0 128zM64 288a64 64 0 1 1 0 128 64 64 0 1 1 0-128z"},Gc={width:320,height:512,path:"M128 64A64 64 0 1 0 0 64 64 64 0 1 0 128 64zm0 192a64 64 0 1 0 -128 0 64 64 0 1 0 128 0zM0 448c0 35.3 28.7 64 64 64s64-28.7 64-64-28.7-64-64-64-64 28.7-64 64zM320 64a64 64 0 1 0 -128 0 64 64 0 1 0 128 0zM192 256a64 64 0 1 0 128 0 64 64 0 1 0 -128 0zM320 448c0-35.3-28.7-64-64-64s-64 28.7-64 64 28.7 64 64 64 64-28.7 64-64z"},Yc={width:512,height:512,path:"M448 96c0-11.1-5.7-21.4-15.2-27.2s-21.2-6.4-31.1-1.4l-64 32c-15.8 7.9-22.2 27.1-14.3 42.9s27.1 22.2 42.9 14.3l17.7-8.8 0 236.2-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l128 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0 0-288zM64 96c0-17.7-14.3-32-32-32S0 78.3 0 96L0 416c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 128 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-128 0 0-128z"},Xc={width:576,height:512,path:"M96 96c0-17.7-14.3-32-32-32S32 78.3 32 96l0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 96 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-96 0 0-128zM368 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l81.1 0c21.5 0 38.9 17.4 38.9 38.9 0 13.9-7.5 26.8-19.6 33.8l-76.3 43.6C347.5 269.7 320 317.1 320 368.5l0 47.5c0 17.7 14.3 32 32 32l160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-128 0 0-15.5c0-28.4 15.2-54.6 39.9-68.7l76.3-43.6C532.2 237.9 552 203.8 552 166.9 552 110.1 505.9 64 449.1 64L368 64z"},Jc={width:576,height:512,path:"M96 96c0-17.7-14.3-32-32-32S32 78.3 32 96l0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 96 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-96 0 0-128zM352 256c0 17.7 14.3 32 32 32l56 0c26.5 0 48 21.5 48 48s-21.5 48-48 48l-88 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l88 0c61.9 0 112-50.1 112-112 0-31.3-12.9-59.7-33.6-80 20.7-20.3 33.6-48.7 33.6-80 0-61.9-50.1-112-112-112l-88 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l88 0c26.5 0 48 21.5 48 48s-21.5 48-48 48l-56 0c-17.7 0-32 14.3-32 32z"},Zc={width:512,height:512,path:"M64 96c0-17.7-14.3-32-32-32S0 78.3 0 96L0 416c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 96 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-96 0 0-128zm288 0c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 112c0 44.2 35.8 80 80 80l80 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-80 0c-8.8 0-16-7.2-16-16l0-112z"},Qc={width:576,height:512,path:"M96 96c0-17.7-14.3-32-32-32S32 78.3 32 96l0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 96 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-96 0 0-128zM352 64c-17.7 0-32 14.3-32 32l0 144c0 17.7 14.3 32 32 32l80 0c30.9 0 56 25.1 56 56s-25.1 56-56 56l-80 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l80 0c66.3 0 120-53.7 120-120S498.3 208 432 208l-48 0 0-80 120 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L352 64z"},td={width:512,height:512,path:"M32 64c17.7 0 32 14.3 32 32l0 128 96 0 0-128c0-17.7 14.3-32 32-32s32 14.3 32 32l0 320c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-128-96 0 0 128c0 17.7-14.3 32-32 32S0 433.7 0 416L0 96C0 78.3 14.3 64 32 64zm352 64c-17.7 0-32 14.3-32 32l0 53.5c10-3.5 20.8-5.5 32-5.5l32 0c53 0 96 43 96 96l0 48c0 53-43 96-96 96l-32 0c-53 0-96-43-96-96l0-192c0-53 43-96 96-96l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0zM352 304l0 48c0 17.7 14.3 32 32 32l32 0c17.7 0 32-14.3 32-32l0-48c0-17.7-14.3-32-32-32l-32 0c-17.7 0-32 14.3-32 32z"},ed={width:576,height:512,path:"M315 315L473.4 99.9 444.1 70.6 229 229 315 315zm-187 5l0 0 0-71.7c0-15.3 7.2-29.6 19.5-38.6L420.6 8.4C428 2.9 437 0 446.2 0 457.6 0 468.5 4.5 476.6 12.6l54.8 54.8c8.1 8.1 12.6 19 12.6 30.5 0 9.2-2.9 18.2-8.4 25.6L334.4 396.5c-9 12.3-23.4 19.5-38.6 19.5l-71.7 0-25.4 25.4c-12.5 12.5-32.8 12.5-45.3 0l-50.7-50.7c-12.5-12.5-12.5-32.8 0-45.3L128 320zM7 466.3l51.7-51.7 70.6 70.6-19.7 19.7c-4.5 4.5-10.6 7-17 7L24 512c-13.3 0-24-10.7-24-24l0-4.7c0-6.4 2.5-12.5 7-17z"},od={width:512,height:512,path:"M277.8 8.6c-12.3-11.4-31.3-11.4-43.5 0l-224 208c-9.6 9-12.8 22.9-8 35.1S18.8 272 32 272l16 0 0 176c0 35.3 28.7 64 64 64l288 0c35.3 0 64-28.7 64-64l0-176 16 0c13.2 0 25-8.1 29.8-20.3s1.6-26.2-8-35.1l-224-208zM240 320l32 0c26.5 0 48 21.5 48 48l0 96-128 0 0-96c0-26.5 21.5-48 48-48z"},id={width:384,height:512,path:"M128 64c0-17.7 14.3-32 32-32l192 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-58.7 0-133.3 320 64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l58.7 0 133.3-320-64 0c-17.7 0-32-14.3-32-32z"},nd={width:384,height:512,path:"M292.9 384c7.3-22.3 21.9-42.5 38.4-59.9 32.7-34.4 52.7-80.9 52.7-132.1 0-106-86-192-192-192S0 86 0 192c0 51.2 20 97.7 52.7 132.1 16.5 17.4 31.2 37.6 38.4 59.9l201.7 0zM288 432l-192 0 0 16c0 44.2 35.8 80 80 80l32 0c44.2 0 80-35.8 80-80l0-16zM184 112c-39.8 0-72 32.2-72 72 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-66.3 53.7-120 120-120 13.3 0 24 10.7 24 24s-10.7 24-24 24z"},sd={width:576,height:512,path:"M419.5 96c-16.6 0-32.7 4.5-46.8 12.7-15.8-16-34.2-29.4-54.5-39.5 28.2-24 64.1-37.2 101.3-37.2 86.4 0 156.5 70 156.5 156.5 0 41.5-16.5 81.3-45.8 110.6l-71.1 71.1c-29.3 29.3-69.1 45.8-110.6 45.8-86.4 0-156.5-70-156.5-156.5 0-1.5 0-3 .1-4.5 .5-17.7 15.2-31.6 32.9-31.1s31.6 15.2 31.1 32.9c0 .9 0 1.8 0 2.6 0 51.1 41.4 92.5 92.5 92.5 24.5 0 48-9.7 65.4-27.1l71.1-71.1c17.3-17.3 27.1-40.9 27.1-65.4 0-51.1-41.4-92.5-92.5-92.5zM275.2 173.3c-1.9-.8-3.8-1.9-5.5-3.1-12.6-6.5-27-10.2-42.1-10.2-24.5 0-48 9.7-65.4 27.1L91.1 258.2c-17.3 17.3-27.1 40.9-27.1 65.4 0 51.1 41.4 92.5 92.5 92.5 16.5 0 32.6-4.4 46.7-12.6 15.8 16 34.2 29.4 54.6 39.5-28.2 23.9-64 37.2-101.3 37.2-86.4 0-156.5-70-156.5-156.5 0-41.5 16.5-81.3 45.8-110.6l71.1-71.1c29.3-29.3 69.1-45.8 110.6-45.8 86.6 0 156.5 70.6 156.5 156.9 0 1.3 0 2.6 0 3.9-.4 17.7-15.1 31.6-32.8 31.2s-31.6-15.1-31.2-32.8c0-.8 0-1.5 0-2.3 0-33.7-18-63.3-44.8-79.6z"},rd={width:384,height:512,path:"M128 96l0 64 128 0 0-64c0-35.3-28.7-64-64-64s-64 28.7-64 64zM64 160l0-64C64 25.3 121.3-32 192-32S320 25.3 320 96l0 64c35.3 0 64 28.7 64 64l0 224c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 224c0-35.3 28.7-64 64-64z"},ad={width:512,height:512,path:"M40 48C26.7 48 16 58.7 16 72l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24L40 48zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM16 232l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24l-48 0c-13.3 0-24 10.7-24 24zM40 368c-13.3 0-24 10.7-24 24l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24l-48 0z"},ld={width:512,height:512,path:"M0 72C0 58.8 10.7 48 24 48l48 0c13.3 0 24 10.7 24 24l0 104 24 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-96 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l24 0 0-80-24 0C10.7 96 0 85.3 0 72zM30.4 301.2C41.8 292.6 55.7 288 70 288l4.9 0c33.7 0 61.1 27.4 61.1 61.1 0 19.6-9.4 37.9-25.2 49.4l-24 17.5 33.2 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-90.7 0C13.1 464 0 450.9 0 434.7 0 425.3 4.5 416.5 12.1 411l70.5-51.3c3.4-2.5 5.4-6.4 5.4-10.6 0-7.2-5.9-13.1-13.1-13.1L70 336c-3.9 0-7.7 1.3-10.8 3.6L38.4 355.2c-10.6 8-25.6 5.8-33.6-4.8S-1 324.8 9.6 316.8l20.8-15.6zM224 64l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32zm0 160l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32zm0 160l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32z"},cd={width:512,height:512,path:"M48 144a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM48 464a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM96 256a48 48 0 1 0 -96 0 48 48 0 1 0 96 0z"},dd={width:448,height:512,path:"M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"},ud={width:448,height:512,path:"M0 64C0 46.3 14.3 32 32 32l96 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 112 224 0 0-112-16 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l96 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 320 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-96 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-144-224 0 0 144 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-96 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-320-16 0C14.3 96 0 81.7 0 64z"},pd={width:448,height:512,path:"M160 0L416 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-32 0 0 416c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-416-48 0 0 416c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-160-48 0C71.6 320 0 248.4 0 160S71.6 0 160 0z"},hd={width:512,height:512,path:"M352.9 21.2L308 66.1 445.9 204 490.8 159.1C504.4 145.6 512 127.2 512 108s-7.6-37.6-21.2-51.1L455.1 21.2C441.6 7.6 423.2 0 404 0s-37.6 7.6-51.1 21.2zM274.1 100L58.9 315.1c-10.7 10.7-18.5 24.1-22.6 38.7L.9 481.6c-2.3 8.3 0 17.3 6.2 23.4s15.1 8.5 23.4 6.2l127.8-35.5c14.6-4.1 27.9-11.8 38.7-22.6L412 237.9 274.1 100z"},fd={width:448,height:512,path:"M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z"},gd={width:512,height:512,path:"M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM232 344l0-64-64 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l64 0 0-64c0-13.3 10.7-24 24-24s24 10.7 24 24l0 64 64 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-64 0 0 64c0 13.3-10.7 24-24 24s-24-10.7-24-24z"},md={width:448,height:512,path:"M448 296c0 66.3-53.7 120-120 120l-8 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l8 0c30.9 0 56-25.1 56-56l0-8-64 0c-35.3 0-64-28.7-64-64l0-64c0-35.3 28.7-64 64-64l64 0c35.3 0 64 28.7 64 64l0 136zm-256 0c0 66.3-53.7 120-120 120l-8 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l8 0c30.9 0 56-25.1 56-56l0-8-64 0c-35.3 0-64-28.7-64-64l0-64c0-35.3 28.7-64 64-64l64 0c35.3 0 64 28.7 64 64l0 136z"},vd={width:512,height:512,path:"M65.9 228.5c13.3-93 93.4-164.5 190.1-164.5 53 0 101 21.5 135.8 56.2 .2 .2 .4 .4 .6 .6l7.6 7.2-47.9 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l128 0c17.7 0 32-14.3 32-32l0-128c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 53.4-11.3-10.7C390.5 28.6 326.5 0 256 0 127 0 20.3 95.4 2.6 219.5 .1 237 12.2 253.2 29.7 255.7s33.7-9.7 36.2-27.1zm443.5 64c2.5-17.5-9.7-33.7-27.1-36.2s-33.7 9.7-36.2 27.1c-13.3 93-93.4 164.5-190.1 164.5-53 0-101-21.5-135.8-56.2-.2-.2-.4-.4-.6-.6l-7.6-7.2 47.9 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 320c-8.5 0-16.7 3.4-22.7 9.5S-.1 343.7 0 352.3l1 127c.1 17.7 14.6 31.9 32.3 31.7S65.2 496.4 65 478.7l-.4-51.5 10.7 10.1c46.3 46.1 110.2 74.7 180.7 74.7 129 0 235.7-95.4 253.4-219.5z"},bd={width:512,height:512,path:"M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"},yd={width:512,height:512,path:"M307.8 18.4c-12 5-19.8 16.6-19.8 29.6l0 80-112 0c-97.2 0-176 78.8-176 176 0 113.3 81.5 163.9 100.2 174.1 2.5 1.4 5.3 1.9 8.1 1.9 10.9 0 19.7-8.9 19.7-19.7 0-7.5-4.3-14.4-9.8-19.5-9.4-8.8-22.2-26.4-22.2-56.7 0-53 43-96 96-96l96 0 0 80c0 12.9 7.8 24.6 19.8 29.6s25.7 2.2 34.9-6.9l160-160c12.5-12.5 12.5-32.8 0-45.3l-160-160c-9.2-9.2-22.9-11.9-34.9-6.9z"},kd={width:576,height:512,path:"M32 448L160 64h64l128 384h-64l-32-96H128l-32 96H32zm117.3-160h85.3L192 160l-42.7 128zM336 448l80-240h48l80 240h-48l-16-48h-80l-16 48h-48zm80-96h48l-24-72-24 72z"},wd={width:512,height:512,path:"M32 64C14.3 64 0 78.3 0 96s14.3 32 32 32l86.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 128c17.7 0 32-14.3 32-32s-14.3-32-32-32L265.3 64C253 35.7 224.8 16 192 16s-61 19.7-73.3 48L32 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l246.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48l54.7 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-54.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 224zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l54.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 448c17.7 0 32-14.3 32-32s-14.3-32-32-32l-246.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 384z"},xd={width:512,height:512,path:"M0 416c0 8.8 7.2 16 16 16l65.6 0c7.4 36.5 39.7 64 78.4 64s71-27.5 78.4-64L496 432c8.8 0 16-7.2 16-16s-7.2-16-16-16l-257.6 0c-7.4-36.5-39.7-64-78.4-64s-71 27.5-78.4 64L16 400c-8.8 0-16 7.2-16 16zm112 0a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zM304 256a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm48-80c-38.7 0-71 27.5-78.4 64L16 240c-8.8 0-16 7.2-16 16s7.2 16 16 16l257.6 0c7.4 36.5 39.7 64 78.4 64s71-27.5 78.4-64l65.6 0c8.8 0 16-7.2 16-16s-7.2-16-16-16l-65.6 0c-7.4-36.5-39.7-64-78.4-64zM192 144a48 48 0 1 1 0-96 48 48 0 1 1 0 96zm78.4-64C263 43.5 230.7 16 192 16s-71 27.5-78.4 64L16 80C7.2 80 0 87.2 0 96s7.2 16 16 16l97.6 0c7.4 36.5 39.7 64 78.4 64s71-27.5 78.4-64L496 112c8.8 0 16-7.2 16-16s-7.2-16-16-16L270.4 80z"},_d={width:512,height:512,path:"M96 157.5C96 88.2 152.2 32 221.5 32L368 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L221.5 96c-34 0-61.5 27.5-61.5 61.5 0 31 23.1 57.2 53.9 61l44.1 5.5 222 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32s14.3-32 32-32l83.1 0C103 204.6 96 181.8 96 157.5zM349.2 336l65.5 0c.9 6.1 1.4 12.2 1.4 18.5 0 69.3-56.2 125.5-125.5 125.5L144 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l146.5 0c34 0 61.5-27.5 61.5-61.5 0-6.4-1-12.7-2.8-18.5z"},Sd={width:576,height:512,path:"M96 64C78.3 64 64 78.3 64 96s14.3 32 32 32l15.3 0 89.6 128-89.6 128-15.3 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c10.4 0 20.2-5.1 26.2-13.6L240 311.8 325.8 434.4c6 8.6 15.8 13.6 26.2 13.6l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-15.3 0-89.6-128 89.6-128 15.3 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0c-10.4 0-20.2 5.1-26.2 13.6L240 200.2 154.2 77.6C148.2 69.1 138.4 64 128 64L96 64zM544 320c0-11.1-5.7-21.4-15.2-27.2s-21.2-6.4-31.1-1.4l-32 16c-15.8 7.9-22.2 27.1-14.3 42.9 5.6 11.2 16.9 17.7 28.6 17.7l0 80c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-128z"},Ed={width:576,height:512,path:"M544 32c0-11.1-5.7-21.4-15.2-27.2s-21.2-6.4-31.1-1.4l-32 16C449.9 27.3 443.5 46.5 451.4 62.3 457 73.5 468.3 80 480 80l0 80c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-128zM96 64C78.3 64 64 78.3 64 96s14.3 32 32 32l15.3 0 89.6 128-89.6 128-15.3 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c10.4 0 20.2-5.1 26.2-13.6L240 311.8 325.8 434.4c6 8.6 15.8 13.6 26.2 13.6l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-15.3 0-89.6-128 89.6-128 15.3 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0c-10.4 0-20.2 5.1-26.2 13.6L240 200.2 154.2 77.6C148.2 69.1 138.4 64 128 64L96 64z"},Cd={width:448,height:512,path:"M384 32c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64l-320 0-6.5-.3C25.2 476.4 0 449.1 0 416L0 96C0 60.7 28.7 32 64 32l320 0zM64 320l0 96 128 0 0-96-128 0zm192 0l0 96 128 0 0-96-128 0zM64 256l128 0 0-96-128 0 0 96zm192 0l128 0 0-96-128 0 0 96z"},Ad={width:576,height:512,path:"M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9L322.7 256.9 368.2 96 471 96 465 120.2c-4.3 17.1 6.1 34.5 23.3 38.8s34.5-6.1 38.8-23.3l11-44.1C545.6 61.3 522.7 32 491.5 32l-319 0c-19.8 0-37.3 12.1-44.5 30.1l-87-87zM180.4 114.5l4.6-18.5 116.7 0-30.8 109-90.5-90.5zM241 310.8L211.3 416 160 416c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-42.2 0 15.1-53.3-51.9-51.9z"},$d={width:512,height:512,path:"M256 0c14.7 0 28.2 8.1 35.2 21l216 400c6.7 12.4 6.4 27.4-.8 39.5S486.1 480 472 480L40 480c-14.1 0-27.2-7.4-34.4-19.5s-7.5-27.1-.8-39.5l216-400c7-12.9 20.5-21 35.2-21zm0 352a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.5 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z"},Td={width:384,height:512,path:"M0 32C0 14.3 14.3 0 32 0L96 0c17.7 0 32 14.3 32 32S113.7 64 96 64l0 160c0 53 43 96 96 96s96-43 96-96l0-160c-17.7 0-32-14.3-32-32S270.3 0 288 0l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l0 160c0 88.4-71.6 160-160 160S32 312.4 32 224L32 64C14.3 64 0 49.7 0 32zM0 480c0-17.7 14.3-32 32-32l320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 512c-17.7 0-32-14.3-32-32z"},zd={width:384,height:512,path:"M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"},Pd={width:128,height:512,path:"M64 144a56 56 0 1 1 0-112 56 56 0 1 1 0 112zm0 224c30.9 0 56 25.1 56 56s-25.1 56-56 56-56-25.1-56-56 25.1-56 56-56zm56-112c0 30.9-25.1 56-56 56s-56-25.1-56-56 25.1-56 56-56 56 25.1 56 56z"},Md={width:512,height:512,path:"M195.1 9.5C198.1-5.3 211.2-16 226.4-16l59.8 0c15.2 0 28.3 10.7 31.3 25.5L332 79.5c14.1 6 27.3 13.7 39.3 22.8l67.8-22.5c14.4-4.8 30.2 1.2 37.8 14.4l29.9 51.8c7.6 13.2 4.9 29.8-6.5 39.9L447 233.3c.9 7.4 1.3 15 1.3 22.7s-.5 15.3-1.3 22.7l53.4 47.5c11.4 10.1 14 26.8 6.5 39.9l-29.9 51.8c-7.6 13.1-23.4 19.2-37.8 14.4l-67.8-22.5c-12.1 9.1-25.3 16.7-39.3 22.8l-14.4 69.9c-3.1 14.9-16.2 25.5-31.3 25.5l-59.8 0c-15.2 0-28.3-10.7-31.3-25.5l-14.4-69.9c-14.1-6-27.2-13.7-39.3-22.8L73.5 432.3c-14.4 4.8-30.2-1.2-37.8-14.4L5.8 366.1c-7.6-13.2-4.9-29.8 6.5-39.9l53.4-47.5c-.9-7.4-1.3-15-1.3-22.7s.5-15.3 1.3-22.7L12.3 185.8c-11.4-10.1-14-26.8-6.5-39.9L35.7 94.1c7.6-13.2 23.4-19.2 37.8-14.4l67.8 22.5c12.1-9.1 25.3-16.7 39.3-22.8L195.1 9.5zM256.3 336a80 80 0 1 0 -.6-160 80 80 0 1 0 .6 160z"},Ld={width:512,height:512,path:"M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L368 46.1 465.9 144 490.3 119.6c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-13.5 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.6s15.9 8.7 24.6 5.8l88.8-29.6c8.2-2.7 15.7-7.4 21.9-13.5L432 177.9 334.1 80 172.4 241.7zM96 64C43 64 0 107 0 160L0 416c0 53 43 96 96 96l256 0c53 0 96-43 96-96l0-96c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7-14.3 32-32 32L96 448c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 64z"},Od={width:448,height:512,path:"M136.7 5.9L128 32 32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0-8.7-26.1C306.9-7.2 294.7-16 280.9-16L167.1-16c-13.8 0-26 8.8-30.4 21.9zM416 144L32 144 53.1 467.1C54.7 492.4 75.7 512 101 512L347 512c25.3 0 46.3-19.6 47.9-44.9L416 144z"},af={alignCenter:pc,alignJustify:hc,alignLeft:fc,alignRight:gc,arrowDown:mc,arrowLeft:vc,arrowRight:bc,arrowRotateLeft:yc,arrowRotateRight:kc,arrowUp:wc,arrowUpRightFromSquare:xc,asterisk:_c,bold:Sc,bracketsCurly:Ec,calendar:Cc,caretDown:Ac,caretUp:$c,check:br,chevronDown:yr,chevronLeft:Tc,chevronRight:kr,chevronUp:zc,circle:Pc,circleCheck:Mc,circleExclamation:Lc,circleInfo:Oc,clipboard:Rc,clock:Ic,clone:Dc,code:Fc,copy:Nc,download:jc,ellipsis:Bc,ellipsisVertical:Pd,emptySet:Uc,eye:Hc,fileDashedLine:Vc,flagCheckered:qc,gear:Md,gripDots:Wc,gripDotsVertical:Gc,gripMove:Kc,h1:Yc,h2:Xc,h3:Jc,h4:Zc,h5:Qc,h6:td,heading:ud,highlighter:ed,house:od,italic:id,lightbulb:nd,link:sd,lock:rd,list:ad,listOl:ld,listUl:cd,minus:dd,paragraph:pd,pen:hd,penToSquare:Ld,plus:fd,circlePlus:gd,quoteRight:md,arrowsRotate:vd,magnifyingGlass:bd,share:yd,smallCaps:kd,sliders:wd,slidersOutline:xd,strikethrough:_d,subscript:Sd,superscript:Ed,table:Cd,textSlash:Ad,trash:Od,triangleExclamation:$d,underline:Td,xmark:zd},lf=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Yn=e=>{const t=e.trim();return t&&(/[A-Z]/.test(t)?lf(t):t.toLowerCase())},ms="__PK_ICON_REGISTRY__",vs="__PK_ICON_REGISTRY_LISTENERS__",Xn=()=>{const e=globalThis;return e[ms]||(e[ms]={}),e[ms]},Rd=()=>{const e=globalThis;return e[vs]||(e[vs]=new Set),e[vs]},Id=()=>{for(const e of Rd())try{e()}catch{}},cf=e=>{const t=Rd();return t.add(e),()=>{t.delete(e)}},df=()=>Object.keys(Xn()).sort(),uf=e=>{if(!e)return;const t=Xn();return t[Yn(e)]??t[e]},pf=(e,t)=>{const o=Yn(e);if(!o)throw new Error("registerIcon: name must be a non-empty string");if(!t?.path||!t.width||!t.height)throw new Error(`registerIcon: icon "${o}" must include width, height, and path`);Xn()[o]=t,Id()},hf=e=>{let t=!1;for(const[o,i]of Object.entries(e)){const n=Yn(o);if(!n)throw new Error("registerIcon: name must be a non-empty string");if(!i?.path||!i.width||!i.height)throw new Error(`registerIcon: icon "${n}" must include width, height, and path`);Xn()[n]=i,t=!0}t&&Id()},Ma=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),Dd=e=>{const{width:t,height:o}=e;if(t===o)return`0 0 ${t} ${o}`;const i=Math.max(t,o);return`${(t-i)/2} ${(o-i)/2} ${i} ${i}`},wr=(e,t={})=>{const{title:o,className:i,attributes:n={}}=t,s={xmlns:"http://www.w3.org/2000/svg",viewBox:Dd(e),overflow:"visible",...n};return i&&(s.class=i),o?(s.role="img",s["aria-label"]=o):(s["aria-hidden"]="true",s.focusable="false"),`<svg ${Object.entries(s).map(([r,a])=>`${r}="${Ma(a)}"`).join(" ")}><path fill="currentColor" d="${Ma(e.path)}"/></svg>`};const ff=Object.freeze(Object.defineProperty({__proto__:null,alignCenter:pc,alignJustify:hc,alignLeft:fc,alignRight:gc,arrowDown:mc,arrowLeft:vc,arrowRight:bc,arrowRotateLeft:yc,arrowRotateRight:kc,arrowUp:wc,arrowUpRightFromSquare:xc,arrowsRotate:vd,asterisk:_c,bold:Sc,bracketsCurly:Ec,calendar:Cc,caretDown:Ac,caretUp:$c,check:br,chevronDown:yr,chevronLeft:Tc,chevronRight:kr,chevronUp:zc,circle:Pc,circleCheck:Mc,circleExclamation:Lc,circleInfo:Oc,circlePlus:gd,clipboard:Rc,clock:Ic,clone:Dc,code:Fc,copy:Nc,download:jc,ellipsis:Bc,ellipsisVertical:Pd,emptySet:Uc,eye:Hc,fileDashedLine:Vc,flagCheckered:qc,gear:Md,getIcon:uf,getIconNames:df,gripDots:Wc,gripDotsVertical:Gc,gripMove:Kc,h1:Yc,h2:Xc,h3:Jc,h4:Zc,h5:Qc,h6:td,heading:ud,highlighter:ed,house:od,iconToSvg:wr,iconViewBox:Dd,icons:af,italic:id,lightbulb:nd,link:sd,list:ad,listOl:ld,listUl:cd,lock:rd,magnifyingGlass:bd,minus:dd,normalizeIconName:Yn,paragraph:pd,pen:hd,penToSquare:Ld,plus:fd,quoteRight:md,registerIcon:pf,registerIcons:hf,share:yd,sliders:wd,slidersOutline:xd,smallCaps:kd,strikethrough:_d,subscribeIconRegistry:cf,subscript:Sd,superscript:Ed,table:Cd,textSlash:Ad,trash:Od,triangleExclamation:$d,underline:Td,xmark:zd},Symbol.toStringTag,{value:"Module"}));var Ji=(e,t={})=>wr(e,{title:t.title}),gf=(e,t={})=>{const o=document.createElement("template");o.innerHTML=Ji(e,t);const i=o.content.firstElementChild;if(!(i instanceof SVGSVGElement))throw new Error("Icon render did not produce an SVG element.");return i},Fs=Object.defineProperty,mf=Object.getOwnPropertyDescriptor,vf=Object.getOwnPropertyNames,bf=Object.prototype.hasOwnProperty,yf=(e,t)=>{let o={};for(var i in e)Fs(o,i,{get:e[i],enumerable:!0});return Fs(o,Symbol.toStringTag,{value:"Module"}),o},kf=(e,t,o,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(var n=vf(t),s=0,r=n.length,a;s<r;s++)a=n[s],!bf.call(e,a)&&a!==o&&Fs(e,a,{get:(l=>t[l]).bind(null,a),enumerable:!(i=mf(t,a))||i.enumerable});return e},wf=(e,t,o)=>(kf(e,t,"default"),o),xf="M64 64C28.7 64 0 92.7 0 128L0 384c0 35.3 28.7 64 64 64l208 0 32 0 16 0 256 0c35.3 0 64-28.7 64-64l0-256c0-35.3-28.7-64-64-64L320 64l-16 0-32 0L64 64zm512 48c8.8 0 16 7.2 16 16l0 256c0 8.8-7.2 16-16 16l-256 0 0-288 256 0zM178.3 175.9l64 144c4.5 10.1-.1 21.9-10.2 26.4s-21.9-.1-26.4-10.2L196.8 316l-73.6 0-8.9 20.1c-4.5 10.1-16.3 14.6-26.4 10.2s-14.6-16.3-10.2-26.4l64-144c3.2-7.2 10.4-11.9 18.3-11.9s15.1 4.7 18.3 11.9zM179 276l-19-42.8L141 276l38 0zM456 164c-11 0-20 9-20 20l0 4-52 0c-11 0-20 9-20 20s9 20 20 20l72 0 35.1 0c-7.3 16.7-17.4 31.9-29.8 45l-.5-.5-14.6-14.6c-7.8-7.8-20.5-7.8-28.3 0s-7.8 20.5 0 28.3L430 298.3c-5.9 3.6-12.1 6.9-18.5 9.8l-3.6 1.6c-10.1 4.5-14.6 16.3-10.2 26.4s16.3 14.6 26.4 10.2l3.6-1.6c12-5.3 23.4-11.8 34-19.4c4.3 3 8.6 5.8 13.1 8.5l18.9 11.3c9.5 5.7 21.8 2.6 27.4-6.9s2.6-21.8-6.9-27.4l-18.9-11.3c-.9-.5-1.8-1.1-2.7-1.6c17.2-18.8 30.7-40.9 39.6-65.4L534 228l2 0c11 0 20-9 20-20s-9-20-20-20l-16 0-44 0 0-4c0-11-9-20-20-20z",_f=()=>{const e=document.createElementNS("http://www.w3.org/2000/svg","svg");e.setAttribute("aria-hidden","true"),e.setAttribute("xmlns","http://www.w3.org/2000/svg"),e.setAttribute("viewBox","0 0 640 512");const t=document.createElementNS("http://www.w3.org/2000/svg","path");return t.setAttribute("d",xf),e.append(t),e},Fd=yf({createIconElement:()=>gf,createTranslationIconElement:()=>_f,renderIconHtml:()=>Ji});wf(Fd,ff);function Sf(e="default"){return e==="xxs"||e==="xs"?"xxs":e==="lg"||e==="xl"?"sm":"xs"}function Ef(e="default",t){return t||(e==="primary"||e==="secondary"||e==="dashed"||e==="outline"||e==="transparent"?e:"default")}var Cf=[cc,dt`
        @layer pk-component {
            :host {
                display: block;
                box-sizing: border-box;
            }

            :host([centered]) {
                position: absolute;
                top: 50%;
                left: 50%;
                display: block;
                width: fit-content;
                height: fit-content;
                margin: 0;
                transform: translate(-50%, -50%);
            }

            .spinner {
                display: block;
                box-sizing: border-box;
                margin-inline: auto;
                border-style: solid;
                border-bottom-color: transparent;
                border-left-color: transparent;
                border-radius: 50%;
                animation: pk-spinner-spin 0.5s linear infinite;
            }

            /* Sizes */
            :host([size='xxs']) .spinner {
                width: 0.75rem;
                height: 0.75rem;
                border-width: 1px;
            }

            :host([size='xs']) .spinner {
                width: 1rem;
                height: 1rem;
                border-width: 2px;
            }

            :host([size='sm']) .spinner,
            :host(:not([size])) .spinner {
                width: 1.5rem;
                height: 1.5rem;
                border-width: 2px;
            }

            :host([size='md']) .spinner {
                width: 2rem;
                height: 2rem;
                border-width: 2px;
            }

            :host([size='lg']) .spinner {
                width: 3rem;
                height: 3rem;
                border-width: 2px;
            }

            :host([size='xl']) .spinner {
                width: 4rem;
                height: 4rem;
                border-width: 2px;
            }

            /* Variants — matched to button loading contrast */
            :host([variant='default']:not([tone])) .spinner {
                border-top-color: var(--pk-color-red-500);
                border-right-color: var(--pk-color-red-500);
            }

            :host([variant='primary']:not([tone])) .spinner,
            :host([variant='secondary']:not([tone])) .spinner {
                border-top-color: var(--pk-color-white);
                border-right-color: var(--pk-color-white);
            }

            :host([variant='dashed']:not([tone])) .spinner,
            :host([variant='outline']:not([tone])) .spinner,
            :host([variant='transparent']:not([tone])) .spinner {
                border-top-color: var(--pk-color-gray-700);
                border-right-color: var(--pk-color-gray-700);
            }

            /* Standalone tone overrides */
            :host([tone='sky']) .spinner {
                border-top-color: var(--pk-color-sky-600);
                border-right-color: var(--pk-color-sky-600);
            }

            :host([tone='emerald']) .spinner {
                border-top-color: var(--pk-color-emerald-600);
                border-right-color: var(--pk-color-emerald-600);
            }

            :host([tone='violet']) .spinner {
                border-top-color: var(--pk-color-violet-600);
                border-right-color: var(--pk-color-violet-600);
            }

            :host([tone='amber']) .spinner {
                border-top-color: var(--pk-color-amber-500);
                border-right-color: var(--pk-color-amber-500);
            }

            @keyframes pk-spinner-spin {
                to {
                    transform: rotate(360deg);
                }
            }
        }
    `],Go,ri=(Go=class extends Pe{constructor(...t){super(...t),this.variant="default",this.size="sm",this.centered=!1}render(){return X`
            <div part="base" class="spinner" aria-hidden="true"></div>
        `}},Go.styles=Cf,Go);y([S({reflect:!0})],ri.prototype,"variant",void 0);y([S({reflect:!0})],ri.prototype,"size",void 0);y([S({reflect:!0})],ri.prototype,"tone",void 0);y([S({type:Boolean,reflect:!0})],ri.prototype,"centered",void 0);ri=y([re("pk-spinner")],ri);var Af=dt`
    @layer pk-component {
        slot[name='start']::slotted(svg),
        slot[name='end']::slotted(svg) {
            display: block;
            width: 1em;
            height: 1em;
            flex-shrink: 0;
            pointer-events: none;
            vertical-align: middle;
            overflow: visible;
        }
    }
`;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Ze={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4},xr=e=>(...t)=>({_$litDirective$:e,values:t});let _r=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,o,i){this._$Ct=t,this._$AM=o,this._$Ci=i}_$AS(t,o){return this.update(t,o)}update(t,o){return this.render(...o)}};/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Ce=xr(class extends _r{constructor(e){if(super(e),e.type!==Ze.ATTRIBUTE||e.name!=="class"||e.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(e){return" "+Object.keys(e).filter(t=>e[t]).join(" ")+" "}update(e,[t]){if(this.st===void 0){this.st=new Set,e.strings!==void 0&&(this.nt=new Set(e.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(const i in t)t[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(t)}const o=e.element.classList;for(const i of this.st)i in t||(o.remove(i),this.st.delete(i));for(const i in t){const n=!!t[i];n===this.st.has(i)||this.nt?.has(i)||(n?(o.add(i),this.st.add(i)):(o.remove(i),this.st.delete(i)))}return ue}});/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */let Ns=class extends _r{constructor(t){if(super(t),this.it=j,t.type!==Ze.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===j||t==null)return this._t=void 0,this.it=t;if(t===ue)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;const o=[t];return o.raw=o,this._t={_$litType$:this.constructor.resultType,strings:o,values:[]}}};Ns.directiveName="unsafeHTML",Ns.resultType=1;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */class js extends Ns{}js.directiveName="unsafeSVG",js.resultType=2;const $n=xr(js);var $f=[cc,Af,vr(),dc(".button"),rf(),uc(".button"),dt`
        @layer pk-component {
            :host {
                font-family: var(--pk-font-family);
                cursor: pointer;
                --pk-btn-height: var(--pk-btn-height-default);
                --pk-btn-font: var(--pk-btn-font-default);
                --pk-btn-padding-inline: var(--pk-btn-padding-inline-default);
                --pk-btn-icon-size: var(--pk-btn-icon-size-default);
                --pk-btn-icon-gap: var(--pk-btn-icon-gap-default);
                --pk-btn-caret-size: var(--pk-btn-caret-size-default);
                --pk-btn-radius: var(--pk-btn-radius-default);
                /*
                 * Slotted labels inherit from the host — pin the size-token font
                 * (and button line-height) so Craft CP / Tailwind hosts match.
                 */
                font-size: var(--pk-btn-font);
                line-height: 1.2;
            }

            :host([disabled]) {
                cursor: not-allowed;
                pointer-events: none;
            }

            :host([loading]):not([disabled]) {
                pointer-events: none;
            }

            .button {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: var(--pk-btn-icon-gap);
                box-sizing: border-box;
                width: auto;
                margin: 0;
                /* Every button carries a 1px border (transparent for fill/plain variants) so the box
                 * model is identical across variants and states. Prevents width shift when swapping a
                 * button between filled and outline/dashed, or toggling states. Matches Bootstrap
                 * (transparent baseline) and  (border always present, only color changes).
                 */
                border: 1px solid transparent;
                border-radius: var(--pk-btn-radius);
                font: inherit;
                font-size: var(--pk-btn-font);
                font-weight: 400;
                line-height: 1.2;
                text-decoration: none;
                white-space: nowrap;
                /* Inherit host cursor so className/style (e.g. cursor-move) pierce shadow. */
                cursor: inherit;
                user-select: none;
                vertical-align: middle;
                appearance: none;
                background: var(--pk-btn-fill, var(--pk-action-fill));
                color: var(--pk-btn-on, var(--pk-action-on));
                height: var(--pk-btn-height);
                min-height: var(--pk-btn-height);
                /* Block padding defaults to 0 (height tokens center content). Override for nav rows. */
                padding-block: var(--pk-btn-padding-block, 0);
                padding-inline: var(--pk-btn-padding-inline);
                transition: background-color 0.12s ease, box-shadow 0.12s ease, color 0.12s ease;
            }

            .button:disabled {
                opacity: 0.5;
            }

            .icon-slot {
                display: none;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                line-height: 0;
            }

            .icon-slot--has-content {
                display: inline-flex;
            }

            /* Fixed token sizes for all icons (labeled or icon-only) — matches plugin-kit-react Button. */
            .icon-slot slot::slotted(svg),
            slot[name='start']::slotted(svg),
            slot[name='end']::slotted(svg) {
                display: block;
                width: var(--pk-btn-icon-size);
                height: var(--pk-btn-icon-size);
                flex-shrink: 0;
                pointer-events: none;
            }

            .icon-slot slot::slotted(img),
            slot[name='start']::slotted(img),
            slot[name='end']::slotted(img) {
                display: block;
                width: var(--pk-btn-icon-size);
                height: var(--pk-btn-icon-size);
                object-fit: contain;
                flex-shrink: 0;
                pointer-events: none;
            }

            /* pk-icon sizes itself from font-size (1em), so scale it to the
             * icon token. This keeps the idiomatic slotted pk-icon usage in
             * sync with raw slotted svg. Set width/height explicitly — %/size-full
             * collapses when the icon-slot has no definite box.
             */
            .icon-slot slot::slotted(pk-icon),
            slot[name='start']::slotted(pk-icon),
            slot[name='end']::slotted(pk-icon) {
                font-size: var(--pk-btn-icon-size);
                width: var(--pk-btn-icon-size);
                height: var(--pk-btn-icon-size);
                /* Kill pk-icon's text-baseline nudge (-0.125em) — flex slots center optically. */
                vertical-align: 0;
                flex-shrink: 0;
                pointer-events: none;
            }

            .label {
                display: inline-flex;
                align-items: center;
                min-width: 0;
                line-height: 1.2;
            }

            /* Trailing slot (status): grow + clip the label so end sits at the far edge
             * and long titles truncate instead of colliding with the indicator.
             */
            .button:has(.icon-slot--end.icon-slot--has-content) .label:not(.is-empty) {
                flex: 1 1 auto;
                overflow: hidden;
            }

            .label.is-empty {
                display: none;
            }

            /* Icon-only (no label): square hit box = size height. Button owns the target;
             * glyph size comes from --pk-btn-icon-size. Do not Tailwind-size the Icon.
             * Opt out with icon (compact), size=none, or group-trigger (narrow disclosure cap).
             */
            :host(:not([icon]):not([size='none']):not([group-trigger])) .button:not(.has-label) {
                width: var(--pk-btn-height);
                min-width: var(--pk-btn-height);
                padding-inline: 0;
            }

            /* Compact density (icon attr): padless box that hugs the glyph.
             * size still drives --pk-btn-icon-size; height/width tiers do not apply.
             * Use for dense x / ellipsis in cells — not for table action rows (prefer square above).
             * line-height: 0 collapses whitespace flex-struts so the glyph sits dead-center.
             */
            :host([icon]) {
                display: inline-flex;
                line-height: 0;
                vertical-align: middle;
            }

            :host([icon]) .button {
                display: flex;
                width: auto;
                min-width: 0;
                height: auto;
                min-height: 0;
                padding-inline: 0.25rem;
                padding-block: 0;
                line-height: 0;
                align-items: center;
                justify-content: center;
            }

            /* Keep label space while loading even before slotchange runs. */
            .button.loading .label.is-empty {
                display: inline-flex;
                visibility: hidden;
            }

            /* Sizes — token-driven scale (see tokens.css) */
            :host([size='xxs']) {
                --pk-btn-height: var(--pk-btn-height-xxs);
                --pk-btn-font: var(--pk-btn-font-xxs);
                --pk-btn-padding-inline: var(--pk-btn-padding-inline-xxs);
                --pk-btn-icon-size: var(--pk-btn-icon-size-xxs);
                --pk-btn-icon-gap: var(--pk-btn-icon-gap-xxs);
                --pk-btn-caret-size: var(--pk-btn-caret-size-xxs);
                --pk-btn-radius: var(--pk-btn-radius-xxs);
            }

            :host([size='xs']) {
                --pk-btn-height: var(--pk-btn-height-xs);
                --pk-btn-font: var(--pk-btn-font-xs);
                --pk-btn-padding-inline: var(--pk-btn-padding-inline-xs);
                --pk-btn-icon-size: var(--pk-btn-icon-size-xs);
                --pk-btn-icon-gap: var(--pk-btn-icon-gap-xs);
                --pk-btn-caret-size: var(--pk-btn-caret-size-xs);
                --pk-btn-radius: var(--pk-btn-radius-xs);
            }

            :host([size='sm']) {
                --pk-btn-height: var(--pk-btn-height-sm);
                --pk-btn-font: var(--pk-btn-font-sm);
                --pk-btn-padding-inline: var(--pk-btn-padding-inline-sm);
                --pk-btn-icon-size: var(--pk-btn-icon-size-sm);
                --pk-btn-icon-gap: var(--pk-btn-icon-gap-sm);
                --pk-btn-caret-size: var(--pk-btn-caret-size-sm);
                --pk-btn-radius: var(--pk-btn-radius-sm);
            }

            :host([size='default']) {
                --pk-btn-height: var(--pk-btn-height-default);
                --pk-btn-font: var(--pk-btn-font-default);
                --pk-btn-padding-inline: var(--pk-btn-padding-inline-default);
                --pk-btn-icon-size: var(--pk-btn-icon-size-default);
                --pk-btn-icon-gap: var(--pk-btn-icon-gap-default);
                --pk-btn-caret-size: var(--pk-btn-caret-size-default);
                --pk-btn-radius: var(--pk-btn-radius-default);
            }

            :host([size='lg']) {
                --pk-btn-height: var(--pk-btn-height-lg);
                --pk-btn-font: var(--pk-btn-font-lg);
                --pk-btn-padding-inline: var(--pk-btn-padding-inline-lg);
                --pk-btn-icon-size: var(--pk-btn-icon-size-lg);
                --pk-btn-icon-gap: var(--pk-btn-icon-gap-lg);
                --pk-btn-caret-size: var(--pk-btn-caret-size-lg);
                --pk-btn-radius: var(--pk-btn-radius-lg);
            }

            :host([size='xl']) {
                --pk-btn-height: var(--pk-btn-height-xl);
                --pk-btn-font: var(--pk-btn-font-xl);
                --pk-btn-padding-inline: var(--pk-btn-padding-inline-xl);
                --pk-btn-icon-size: var(--pk-btn-icon-size-xl);
                --pk-btn-icon-gap: var(--pk-btn-icon-gap-xl);
                --pk-btn-caret-size: var(--pk-btn-caret-size-xl);
                --pk-btn-radius: var(--pk-btn-radius-xl);
            }

            /* No preset scale — size to content or set --pk-btn-* on the host for one-off dimensions
             * (height, padding, font, icon, radius) without fighting a named size tier.
             * Pair with icon for a padless glyph host, or set --pk-btn-padding-inline / --pk-btn-height yourself.
             */
            :host([size='none']) {
                --pk-btn-height: auto;
                --pk-btn-font: inherit;
                --pk-btn-padding-inline: 0px;
                --pk-btn-padding-block: 0px;
                --pk-btn-icon-size: 1em;
                --pk-btn-icon-gap: 0px;
                --pk-btn-caret-size: 1em;
                --pk-btn-radius: 0px;
            }

            :host([size='none']) .button {
                height: auto;
                min-height: auto;
                width: 100%;
            }

            /* Variants */
            :host([variant='default']) {
                --pk-btn-fill: var(--pk-action-fill);
                --pk-btn-fill-hover: var(--pk-action-fill-hover);
                --pk-btn-fill-active: var(--pk-action-fill-active);
                --pk-btn-on: var(--pk-action-on);
            }

            :host([variant='primary']) {
                --pk-btn-fill: var(--pk-action-primary-fill);
                --pk-btn-fill-hover: var(--pk-action-primary-fill-hover);
                --pk-btn-fill-active: var(--pk-action-primary-fill-active);
                --pk-btn-on: var(--pk-action-primary-on);
            }

            :host([variant='primary']) .button,
            :host([variant='secondary']) .button {
                -moz-osx-font-smoothing: grayscale;
                -webkit-font-smoothing: antialiased;
            }

            :host([variant='secondary']) {
                --pk-btn-fill: var(--pk-color-gray-500);
                --pk-btn-fill-hover: var(--pk-color-gray-550);
                --pk-btn-fill-active: var(--pk-color-gray-600);
                --pk-btn-on: var(--pk-color-white);
            }

            :host([variant='outline']) .button {
                background: transparent;
                border-color: var(--pk-color-slate-400);
                color: var(--pk-color-gray-700);
            }

            :host([variant='transparent']) .button {
                background: transparent;
                color: var(--pk-color-gray-700);
            }

            /* link/none opt out of the shared transparent 1px border: they never render a border, so
             * carrying one only pads the box by 2px inline (and 2px block at size='none', where height
             * is auto). These are the "inline text" / "no chrome" variants — content-sized is the point,
             * and neither participates in button-group border joins. Other variants keep the stable box.
             */
            /*
             * Craft CP sets --link-color on :root (inherits into shadow). Prefer that,
             * then kit --pk-color-link — not sky-700 (reads as a different “CP blue”).
             * Color on :host so consumer utilities (e.g. text-[var(--link-color)]) can override.
             * Height must be content-sized — default --pk-btn-height (34px) bloated table rows.
             */
            :host([variant='link']) {
                color: var(--link-color, var(--pk-color-link));
                --pk-btn-height: auto;
                --pk-btn-padding-inline: 0;
                --pk-btn-padding-block: 0;
            }

            :host([variant='link']) .button {
                background: transparent;
                border-width: 0;
                border-radius: 0;
                color: inherit;
                width: auto;
                height: auto;
                min-height: 0;
                padding: 0;
                text-underline-offset: 2px;
            }

            :host([variant='dashed']) .button {
                background: transparent;
                border-style: dashed;
                border-color: var(--pk-color-slate-500);
                color: var(--pk-color-gray-700);
            }

            :host([variant='none']) .button {
                border-width: 0;
                border-radius: 0;
                background: transparent;
                color: inherit;
            }

            /* Interaction — pseudo-classes only; playground matrices use dev/pk-button-demo-states.css */
            .button:hover:not(:disabled) {
                background: var(--pk-btn-fill-hover, var(--pk-btn-fill));
            }

            :host([variant='outline']) .button:hover:not(:disabled),
            :host([variant='transparent']) .button:hover:not(:disabled),
            :host([variant='dashed']) .button:hover:not(:disabled) {
                background: var(--pk-color-slate-150);
            }

            :host([variant='link']) .button:hover:not(:disabled) {
                background: transparent;
                text-decoration: underline;
            }

            :host([variant='none']) .button:hover:not(:disabled) {
                background: transparent;
            }

            .button:active:not(:disabled) {
                background: var(--pk-btn-fill-active, var(--pk-btn-fill-hover, var(--pk-btn-fill)));
            }

            :host([variant='outline']) .button:active:not(:disabled),
            :host([variant='transparent']) .button:active:not(:disabled),
            :host([variant='dashed']) .button:active:not(:disabled) {
                background: var(--pk-color-slate-200);
            }

            :host([variant='link']) .button:active:not(:disabled),
            :host([variant='none']) .button:active:not(:disabled) {
                background: transparent;
            }

            .button:focus {
                outline: none;
            }

            .button:focus-visible {
                box-shadow: var(--pk-shadow-focus);
            }

            /* Bordered variants: fold the button's own border into the focus ring by recoloring it to
             * the accent (and solidifying dashed) so focus reads as one cohesive ring instead of a
             * doubled border. The ring is thinned to 1px here because the recolored 1px border already
             * supplies the other half — total 2px, matching the filled variants' ring weight.
             */
            :host([variant='outline']) .button:focus-visible,
            :host([variant='dashed']) .button:focus-visible {
                border-color: var(--pk-color-sky-600);
                box-shadow: 0 0 0 1px var(--pk-color-sky-600), 0 0 5px 1px hsl(from var(--pk-color-sky-600) h s l / 0.7);
            }

            :host([variant='dashed']) .button:focus-visible {
                border-style: solid;
            }

            :host(.pk-dialog__close) .button:focus-visible {
                box-shadow: 0 0 0 2px var(--pk-color-gray-600);
            }

            :host-context(pk-button-group) {
                position: relative;
            }

            :host-context(pk-button-group[orientation='vertical']) {
                display: block;
                width: 100%;
                max-width: 100%;
                box-sizing: border-box;
            }

            :host-context(pk-button-group[orientation='vertical']) .button {
                width: 100%;
                box-sizing: border-box;
            }

            :host-context(pk-button-group:focus-visible) {
                z-index: 2;
            }

            /* Bordered variants — matching border divider (filled uses margin gap via buttonGroupIndentStyles) */

            :host([variant='primary']) .button:focus-visible,
            :host([variant='secondary']) .button:focus-visible {
                box-shadow: var(--pk-shadow-focus-inset);
            }

            :host-context(pk-button-group[exclusive]):host([aria-pressed='true']) .button {
                background: var(--pk-color-gray-500);
                color: var(--pk-color-white);
            }

            :host-context(pk-button-group[exclusive]):host([aria-pressed='true']) .button:hover:not(:disabled) {
                background: var(--pk-color-gray-550);
            }

            :host-context(pk-button-group[exclusive]):host([aria-pressed='true']) .button:active:not(:disabled) {
                background: var(--pk-color-gray-600);
            }

            :host-context(pk-button-group[exclusive]):host([aria-pressed='true']) .button:focus-visible {
                box-shadow: var(--pk-shadow-focus);
            }

            :host([variant='link']) .button:focus-visible {
                box-shadow: none;
                text-decoration: underline;
            }

            .button.loading {
                position: relative;
                cursor: default;
                pointer-events: none;
            }

            .label.loading {
                visibility: hidden;
            }

            .button.loading .icon-slot,
            .button.loading slot[name='start']::slotted(*),
            .button.loading slot[name='end']::slotted(*) {
                visibility: hidden;
            }

            .button.caret .icon-slot--end.icon-slot--has-content {
                display: none;
            }

            /* Scope to the caret span — the button host also gets class caret when
               with-caret is set; an unscoped .caret rule was adding 2px margin
               to the whole button and shifting dropdown anchors left. */
            .button > .caret {
                display: inline-flex;
                align-self: center;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                line-height: 0;
                /* Sits slightly further from the label than the flex gap alone. */
                margin-inline-start: 2px;
            }

            /* Caret has its own per-size token (--pk-btn-caret-size), kept deliberately smaller than
             * --pk-btn-icon-size so it reads as a subordinate dropdown affordance next to real icons.
             */
            .button > .caret svg {
                display: block;
                width: var(--pk-btn-caret-size);
                height: var(--pk-btn-caret-size);
            }

            :host([group-trigger]) .button {
                padding-inline: 6px;
            }

            /* Compact disclosure cap — hide content, keep only the shared SVG caret (centered). */
            :host([group-trigger]) .label,
            :host([group-trigger]) .icon-slot {
                display: none;
            }

            :host([group-trigger]) .button > .caret {
                margin-inline-start: 0;
            }

            :host([size='sm'][group-trigger]) .button,
            :host([size='xs'][group-trigger]) .button,
            :host([size='xxs'][group-trigger]) .button {
                padding-inline: 6px;
            }

            :host([size='lg'][group-trigger]) .button {
                padding-inline: 10px;
            }

            :host([size='xl'][group-trigger]) .button {
                padding-inline: 12px;
            }

            :host-context(pk-button-group[orientation='horizontal']):host([data-pk-group-join]:not([data-pk-group-divider])[variant='outline']) .button,
            :host-context(pk-button-group[orientation='horizontal']):host([data-pk-group-join]:not([data-pk-group-divider])[variant='dashed']) .button,
            :host-context(pk-button-group[orientation='horizontal']):host([data-pk-group-join]:not([data-pk-group-divider])[variant='transparent']) .button {
                border-left-width: 0;
            }

            :host-context(pk-button-group[orientation='vertical']):host([data-pk-group-join]:not([data-pk-group-divider])[variant='outline']) .button,
            :host-context(pk-button-group[orientation='vertical']):host([data-pk-group-join]:not([data-pk-group-divider])[variant='dashed']) .button,
            :host-context(pk-button-group[orientation='vertical']):host([data-pk-group-join]:not([data-pk-group-divider])[variant='transparent']) .button {
                border-top-width: 0;
            }

            :host([data-pk-group-orientation='horizontal'][data-pk-group-join]:not([data-pk-group-divider])[variant='outline']) .button,
            :host([data-pk-group-orientation='horizontal'][data-pk-group-join]:not([data-pk-group-divider])[variant='dashed']) .button,
            :host([data-pk-group-orientation='horizontal'][data-pk-group-join]:not([data-pk-group-divider])[variant='transparent']) .button {
                border-left-width: 0;
            }

            :host([data-pk-group-orientation='vertical'][data-pk-group-join]:not([data-pk-group-divider])[variant='outline']) .button,
            :host([data-pk-group-orientation='vertical'][data-pk-group-join]:not([data-pk-group-divider])[variant='dashed']) .button,
            :host([data-pk-group-orientation='vertical'][data-pk-group-join]:not([data-pk-group-divider])[variant='transparent']) .button {
                border-top-width: 0;
            }

            :host([data-pk-group-orientation='horizontal'][data-pk-group-divider][variant='outline']) .button {
                box-shadow: none;
                border-left-width: 1px;
                border-left-style: solid;
                border-left-color: var(--pk-btn-group-divider-color-outline, var(--pk-color-slate-400));
            }

            :host([data-pk-group-orientation='vertical'][data-pk-group-divider][variant='outline']) .button {
                box-shadow: none;
                border-top-width: 1px;
                border-top-style: solid;
                border-top-color: var(--pk-btn-group-divider-color-outline, var(--pk-color-slate-400));
            }

            :host([data-pk-group-orientation='horizontal'][data-pk-group-divider][variant='dashed']) .button {
                box-shadow: none;
                border-left-width: 1px;
                border-left-style: dashed;
                border-left-color: var(--pk-btn-group-divider-color-dashed, var(--pk-color-slate-500));
            }

            :host([data-pk-group-orientation='vertical'][data-pk-group-divider][variant='dashed']) .button {
                box-shadow: none;
                border-top-width: 1px;
                border-top-style: dashed;
                border-top-color: var(--pk-btn-group-divider-color-dashed, var(--pk-color-slate-500));
            }

            :host([data-pk-group-orientation='horizontal'][data-pk-group-divider][variant='outline']) .button:focus-visible,
            :host([data-pk-group-orientation='horizontal'][data-pk-group-divider][variant='dashed']) .button:focus-visible {
                box-shadow: var(--pk-shadow-focus);
            }

            :host([data-pk-group-orientation='vertical'][data-pk-group-divider][variant='outline']) .button:focus-visible,
            :host([data-pk-group-orientation='vertical'][data-pk-group-divider][variant='dashed']) .button:focus-visible {
                box-shadow: var(--pk-shadow-focus);
            }

            :host([data-pk-group-orientation='horizontal'][data-pk-group-internal-trail][variant='outline']) .button,
            :host([data-pk-group-orientation='horizontal'][data-pk-group-internal-trail][variant='dashed']) .button {
                border-right-width: 0;
            }

            :host([data-pk-group-orientation='vertical'][data-pk-group-internal-trail][variant='outline']) .button,
            :host([data-pk-group-orientation='vertical'][data-pk-group-internal-trail][variant='dashed']) .button {
                border-bottom-width: 0;
            }
        }
    `],Tf=wr(yr),bo,xt=(bo=class extends Pe{constructor(...t){super(...t),this.variant="default",this.size="default",this.disabled=!1,this.loading=!1,this.withCaret=!1,this.groupTrigger=!1,this.icon=!1,this.title="",this.type="button",this.hasDefaultSlotContent=!1,this.hasStartSlotContent=!1,this.hasEndSlotContent=!1,this.startSlotChanged=o=>{this.iconSlotChanged(o,"start")},this.endSlotChanged=o=>{this.iconSlotChanged(o,"end")},this.handleHostClick=o=>{if(this.disabled||this.loading||this.href||this.type!=="submit"&&this.type!=="reset")return;const i=this.resolveAssociatedForm();if(i){if(o.preventDefault(),o.stopPropagation(),this.type==="reset"){i.reset();return}if(typeof i.requestSubmit=="function"){i.requestSubmit();return}i.dispatchEvent(new Event("submit",{bubbles:!0,cancelable:!0}))}}}defaultSlotChanged(t){const o=t.target;this.hasDefaultSlotContent=o.assignedNodes({flatten:!0}).some(i=>i.nodeType===Node.TEXT_NODE?i.textContent?.trim():i.nodeType===Node.ELEMENT_NODE)}iconSlotChanged(t,o){const i=t.target.assignedNodes({flatten:!0}).some(n=>n.nodeType===Node.TEXT_NODE?n.textContent?.trim():n.nodeType===Node.ELEMENT_NODE);o==="start"?this.hasStartSlotContent=i:this.hasEndSlotContent=i}buttonClasses(){return Ce({button:!0,"has-label":this.hasDefaultSlotContent,loading:this.loading,caret:this.withCaret,"group-trigger":this.groupTrigger})}connectedCallback(){super.connectedCallback(),this.setAttribute("data-slot","button"),this.addEventListener("click",this.handleHostClick)}disconnectedCallback(){this.removeEventListener("click",this.handleHostClick),super.disconnectedCallback()}resolveAssociatedForm(){const t=(this.form||this.getAttribute("form")||"").trim();if(t){const i=this.ownerDocument?.getElementById(t);if(i instanceof HTMLFormElement&&i.id!=="main")return i}const o=this.closest("form");return o&&o.id!=="main"?o:null}render(){const t=this.spinnerSize||Sf(this.size),o=Ef(this.variant,this.spinnerVariant);return X`
            ${this.href?X`
                    <a
                        part="base"
                        class=${this.buttonClasses()}
                        href=${this.href}
                        target=${this.target??j}
                        rel=${this.rel??j}
                        title=${this.title||j}
                    >
                        ${this.renderInner(t,o)}
                    </a>
                `:X`
                    <button
                        part="base"
                        class=${this.buttonClasses()}
                        type=${this.type}
                        ?disabled=${this.disabled}
                        aria-disabled=${this.disabled?"true":j}
                        aria-busy=${this.loading?"true":j}
                        name=${this.name??j}
                        value=${this.value??j}
                        title=${this.title||j}
                    >
                        ${this.renderInner(t,o)}
                    </button>
                `}
        `}renderInner(t,o){return X`
            <span
                class=${Ce({"icon-slot":!0,"icon-slot--start":!0,"icon-slot--has-content":this.hasStartSlotContent})}
            >
                <slot name="start" @slotchange=${this.startSlotChanged}></slot>
            </span>
            ${this.loading?X`
                    <pk-spinner
                        variant=${o}
                        size=${t}
                        tone=${this.spinnerTone??j}
                        centered
                    ></pk-spinner>
                `:j}
            <span
                class=${Ce({label:!0,"is-empty":!this.hasDefaultSlotContent,loading:this.loading})}
            >
                <slot @slotchange=${this.defaultSlotChanged}></slot>
            </span>
            <span
                class=${Ce({"icon-slot":!0,"icon-slot--end":!0,"icon-slot--has-content":this.hasEndSlotContent})}
            >
                <slot name="end" @slotchange=${this.endSlotChanged}></slot>
            </span>
            ${this.withCaret||this.groupTrigger?X`<span part="caret" class="caret">${$n(Tf)}</span>`:j}
        `}},bo.shadowRootOptions={mode:"open",delegatesFocus:!0},bo.styles=$f,bo);y([S({reflect:!0})],xt.prototype,"variant",void 0);y([S({reflect:!0})],xt.prototype,"size",void 0);y([S({type:Boolean,reflect:!0})],xt.prototype,"disabled",void 0);y([S({type:Boolean,reflect:!0})],xt.prototype,"loading",void 0);y([S({reflect:!0,attribute:"spinner-size"})],xt.prototype,"spinnerSize",void 0);y([S({reflect:!0,attribute:"spinner-variant"})],xt.prototype,"spinnerVariant",void 0);y([S({reflect:!0,attribute:"spinner-tone"})],xt.prototype,"spinnerTone",void 0);y([S({type:Boolean,reflect:!0,attribute:"with-caret"})],xt.prototype,"withCaret",void 0);y([S({type:Boolean,reflect:!0,attribute:"group-trigger"})],xt.prototype,"groupTrigger",void 0);y([S({type:Boolean,reflect:!0})],xt.prototype,"icon",void 0);y([S()],xt.prototype,"href",void 0);y([S()],xt.prototype,"target",void 0);y([S()],xt.prototype,"rel",void 0);y([S()],xt.prototype,"name",void 0);y([S()],xt.prototype,"value",void 0);y([S()],xt.prototype,"title",void 0);y([S()],xt.prototype,"type",void 0);y([S({reflect:!0})],xt.prototype,"form",void 0);y([se()],xt.prototype,"hasDefaultSlotContent",void 0);y([se()],xt.prototype,"hasStartSlotContent",void 0);y([se()],xt.prototype,"hasEndSlotContent",void 0);xt=y([re("pk-button")],xt);var Zi=class{constructor(e,...t){this.host=e,this.boundSlots=new Set,this.lastHasContent=new Map,this.handleSlotChange=()=>{let o=!1;for(const i of this.slotNames){const n=this.test(i);this.lastHasContent.get(i)!==n&&(this.lastHasContent.set(i,n),o=!0)}o&&this.host.requestUpdate()},this.slotNames=t,e.addController(this)}hostConnected(){this.bindSlotListeners()}hostUpdated(){this.bindSlotListeners()}hostDisconnected(){for(const e of this.boundSlots)e.removeEventListener("slotchange",this.handleSlotChange);this.boundSlots.clear()}bindSlotListeners(){for(const e of this.slotNames){const t=this.findSlot(e);!t||this.boundSlots.has(t)||(this.boundSlots.add(t),t.addEventListener("slotchange",this.handleSlotChange),this.lastHasContent.has(e)||this.lastHasContent.set(e,this.test(e)))}}findSlot(e){return this.host.shadowRoot?e?this.host.shadowRoot.querySelector(`slot[name="${e}"]`):this.host.shadowRoot.querySelector("slot:not([name])"):null}test(e,t=!1){if(t||this.hasLightDomSlotContent(e))return!0;const o=this.findSlot(e);return o?o.assignedNodes({flatten:!0}).some(i=>i.nodeType===Node.TEXT_NODE?!!i.textContent?.trim():i.nodeType===Node.ELEMENT_NODE):!1}hasLightDomSlotContent(e){return[...this.host.children].some(t=>t.getAttribute("slot")===e)}},Sr=dt`
    @layer pk-component {
        .form-control {
            display: flex;
            flex-direction: column;
            gap: 0.375rem;
            width: 100%;
        }

        .form-control__header {
            display: flex;
            flex-direction: column;
            gap: 0.125rem;
            min-width: 0;
        }

        .form-control__label {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            margin: 0;
            color: var(--pk-color-gray-700);
            font-family: var(--pk-font-family);
            font-size: var(--pk-font-size-base);
            font-weight: 700;
            line-height: var(--pk-line-height);
        }

        .form-control__instructions,
        .form-control__hint {
            margin: 0;
            color: var(--pk-color-gray-500);
            font-family: var(--pk-font-family);
            font-size: var(--pk-font-size-base);
            line-height: var(--pk-line-height);
        }

        .form-control__instructions:empty,
        .form-control__hint:empty {
            display: none;
        }

        .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        }

        .form-control__input {
            display: flex;
            align-items: stretch;
            position: relative;
            width: 100%;
        }

        .form-control__start,
        .form-control__end {
            display: inline-flex;
            align-items: center;
            flex-shrink: 0;
        }

        .form-control__start {
            margin-inline-end: 6px;
        }

        .form-control__end {
            margin-inline-start: 6px;
        }

        .icon-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin: 0;
            padding: 0;
            border: 0;
            background: transparent;
            color: var(--pk-color-gray-500);
            cursor: pointer;
            line-height: 0;
        }

        .icon-button:focus-visible {
            outline: none;
            box-shadow: var(--pk-shadow-focus);
            border-radius: var(--pk-radius-sm);
        }

        .icon-button:disabled {
            cursor: not-allowed;
            opacity: 0.5;
        }
    }
`;function*Nd(e=document.activeElement){e!=null&&(yield e,"shadowRoot"in e&&e.shadowRoot&&e.shadowRoot.mode!=="closed"&&(yield*Nd(e.shadowRoot.activeElement)))}var La=0;function Tn(e="pk"){return La+=1,`${e}-${La}`}var Oa={},zf=(e={})=>{Oa={...Oa,...e}},jd=["aria-labelledby","aria-describedby","aria-invalid","aria-errormessage","aria-required","aria-label"];function Pf(e){return e.hasAttribute("aria-labelledby")||e.hasAttribute("aria-describedby")||e.hasAttribute("aria-errormessage")}function Mf(e,t){for(const o of jd){const i=e.getAttribute(o);i!==null?t.setAttribute(o,i):t.removeAttribute(o)}}function Bd({control:e,labelId:t,instructionsId:o,hasLabel:i,hasInstructions:n,required:s=!1,invalid:r=!1}){i&&t?e.setAttribute("aria-labelledby",t):e.removeAttribute("aria-labelledby"),n&&o?e.setAttribute("aria-describedby",o):e.removeAttribute("aria-describedby"),s?e.setAttribute("aria-required","true"):e.removeAttribute("aria-required"),r?e.setAttribute("aria-invalid","true"):e.removeAttribute("aria-invalid"),e.removeAttribute("aria-errormessage")}var Lf=class{constructor(e,t,o){this.host=e,this.getTarget=t,this.onSync=o}connect(){this.sync(),this.observer=new MutationObserver(()=>{this.sync()}),this.observer.observe(this.host,{attributes:!0,attributeFilter:[...jd]})}disconnect(){this.observer?.disconnect(),this.observer=void 0}sync(){if(!Pf(this.host)){this.onSync?.();return}const e=this.getTarget();e&&Mf(this.host,e)}};/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Ie=e=>e??j;var vo=[];function Ud(e){vo.push(e)}function xi(e){for(let t=vo.length-1;t>=0;t-=1)if(vo[t]===e){vo.splice(t,1);break}}function un(e){return vo.length>0&&vo[vo.length-1]===e}var Er=class extends Event{constructor(){super("pk-show",{bubbles:!0,cancelable:!1,composed:!0})}},Cr=class extends Event{constructor(){super("pk-after-show",{bubbles:!0,cancelable:!1,composed:!0})}},Ar=class extends Event{constructor(e="unknown"){super("pk-hide",{bubbles:!0,cancelable:!0,composed:!0}),this.detail={source:e}}},$r=class extends Event{constructor(){super("pk-after-hide",{bubbles:!0,cancelable:!1,composed:!0})}};function Tr(e){const t=e.split("-")[0];return t==="inline-start"?"left":t==="inline-end"?"right":t==="top"||t==="bottom"||t==="left"||t==="right"?t:"bottom"}function Of(e,t,o,i,n){const s=Tr(e),r=t.x+t.width/2-o.x,a=t.y+t.height/2-o.y;return Math.abs(n?.y??0)>i&&(s==="top"||s==="bottom")?`${r}px ${t.y+t.height/2-o.y}px`:{top:`${r}px calc(100% + ${i}px)`,bottom:`${r}px ${-i}px`,left:`calc(100% + ${i}px) ${a}px`,right:`${-i}px ${a}px`}[s]}function zn(e,t){if(!t){e.removeAttribute("data-side");return}e.setAttribute("data-side",Tr(t))}function zr(e,t,o=100,i){const n=()=>e.getAttribute("data-current-placement")??t;return!i?.requireEvent&&e.hasAttribute("data-current-placement")?Promise.resolve(n()):new Promise(s=>{let r=!1;const a=()=>{r||(r=!0,s(n()))};e.addEventListener("pk-reposition",a,{once:!0}),i?.requireEvent||requestAnimationFrame(()=>{requestAnimationFrame(()=>{e.hasAttribute("data-current-placement")&&a()})}),window.setTimeout(a,o)})}var Mi=typeof globalThis.HTMLElement<"u"&&Object.prototype.hasOwnProperty.call(globalThis.HTMLElement.prototype,"popover");const io=Math.min,je=Math.max,Pn=Math.round,nn=Math.floor,Be=e=>({x:e,y:e}),Rf={left:"right",right:"left",bottom:"top",top:"bottom"};function Hd(e,t,o){return je(e,io(t,o))}function li(e,t){return typeof e=="function"?e(t):e}function So(e){return e.split("-")[0]}function ci(e){return e.split("-")[1]}function Vd(e){return e==="x"?"y":"x"}function Pr(e){return e==="y"?"height":"width"}function Ne(e){const t=e[0];return t==="t"||t==="b"?"y":"x"}function Mr(e){return Vd(Ne(e))}function If(e,t,o){o===void 0&&(o=!1);const i=ci(e),n=Mr(e),s=Pr(n);let r=n==="x"?i===(o?"end":"start")?"right":"left":i==="start"?"bottom":"top";return t.reference[s]>t.floating[s]&&(r=Mn(r)),[r,Mn(r)]}function Df(e){const t=Mn(e);return[Bs(e),t,Bs(t)]}function Bs(e){return e.includes("start")?e.replace("start","end"):e.replace("end","start")}const Ra=["left","right"],Ia=["right","left"],Ff=["top","bottom"],Nf=["bottom","top"];function jf(e,t,o){switch(e){case"top":case"bottom":return o?t?Ia:Ra:t?Ra:Ia;case"left":case"right":return t?Ff:Nf;default:return[]}}function Bf(e,t,o,i){const n=ci(e);let s=jf(So(e),o==="start",i);return n&&(s=s.map(r=>r+"-"+n),t&&(s=s.concat(s.map(Bs)))),s}function Mn(e){const t=So(e);return Rf[t]+e.slice(t.length)}function Uf(e){var t,o,i,n;return{top:(t=e.top)!=null?t:0,right:(o=e.right)!=null?o:0,bottom:(i=e.bottom)!=null?i:0,left:(n=e.left)!=null?n:0}}function qd(e){return typeof e!="number"?Uf(e):{top:e,right:e,bottom:e,left:e}}function Ln(e){const{x:t,y:o,width:i,height:n}=e;return{width:i,height:n,top:o,left:t,right:t+i,bottom:o+n,x:t,y:o}}function Da(e,t,o){let{reference:i,floating:n}=e;const s=Ne(t),r=Mr(t),a=Pr(r),l=So(t),d=s==="y",u=i.x+i.width/2-n.width/2,p=i.y+i.height/2-n.height/2,c=i[a]/2-n[a]/2;let m;switch(l){case"top":m={x:u,y:i.y-n.height};break;case"bottom":m={x:u,y:i.y+i.height};break;case"right":m={x:i.x+i.width,y:p};break;case"left":m={x:i.x-n.width,y:p};break;default:m={x:i.x,y:i.y}}const v=ci(t);return v&&(m[r]+=c*(v==="end"?1:-1)*(o&&d?-1:1)),m}async function Hf(e,t){var o;t===void 0&&(t={});const{x:i,y:n,platform:s,rects:r,elements:a,strategy:l}=e,{boundary:d="clippingAncestors",rootBoundary:u="viewport",elementContext:p="floating",altBoundary:c=!1,padding:m=0}=li(t,e),v=qd(m),A=a[c?p==="floating"?"reference":"floating":p],T=Ln(await s.getClippingRect({element:(o=await(s.isElement==null?void 0:s.isElement(A)))==null||o?A:A.contextElement||await(s.getDocumentElement==null?void 0:s.getDocumentElement(a.floating)),boundary:d,rootBoundary:u,strategy:l})),R=p==="floating"?{x:i,y:n,width:r.floating.width,height:r.floating.height}:r.reference,B=await(s.getOffsetParent==null?void 0:s.getOffsetParent(a.floating)),E=await(s.isElement==null?void 0:s.isElement(B))&&await(s.getScale==null?void 0:s.getScale(B))||{x:1,y:1},U=Ln(s.convertOffsetParentRelativeRectToViewportRelativeRect?await s.convertOffsetParentRelativeRectToViewportRelativeRect({elements:a,rect:R,offsetParent:B,strategy:l}):R);return{top:(T.top-U.top+v.top)/E.y,bottom:(U.bottom-T.bottom+v.bottom)/E.y,left:(T.left-U.left+v.left)/E.x,right:(U.right-T.right+v.right)/E.x}}const Vf=50,qf=async(e,t,o)=>{const{placement:i="bottom",strategy:n="absolute",middleware:s=[],platform:r}=o,a=r.detectOverflow?r:{...r,detectOverflow:Hf},l=await(r.isRTL==null?void 0:r.isRTL(t));let d=await r.getElementRects({reference:e,floating:t,strategy:n}),{x:u,y:p}=Da(d,i,l),c=i,m=0;const v={};for(let x=0;x<s.length;x++){const A=s[x];if(!A)continue;const{name:T,fn:R}=A,{x:B,y:E,data:U,reset:Y}=await R({x:u,y:p,initialPlacement:i,placement:c,strategy:n,middlewareData:v,rects:d,platform:a,elements:{reference:e,floating:t}});u=B??u,p=E??p,v[T]={...v[T],...U},Y&&m<Vf&&(m++,typeof Y=="object"&&(Y.placement&&(c=Y.placement),Y.rects&&(d=Y.rects===!0?await r.getElementRects({reference:e,floating:t,strategy:n}):Y.rects),{x:u,y:p}=Da(d,c,l)),x=-1)}return{x:u,y:p,placement:c,strategy:n,middlewareData:v}},Kf=e=>({name:"arrow",options:e,async fn(t){const{x:o,y:i,placement:n,rects:s,platform:r,elements:a,middlewareData:l}=t,{element:d,padding:u=0}=li(e,t)||{};if(d==null)return{};const p=qd(u),c={x:o,y:i},m=Mr(n),v=Pr(m),x=await r.getDimensions(d),A=m==="y",T=A?"top":"left",R=A?"bottom":"right",B=A?"clientHeight":"clientWidth",E=s.reference[v]+s.reference[m]-c[m]-s.floating[v],U=c[m]-s.reference[m],Y=await(r.getOffsetParent==null?void 0:r.getOffsetParent(d));let V=Y?Y[B]:0;(!V||!await(r.isElement==null?void 0:r.isElement(Y)))&&(V=a.floating[B]||s.floating[v]);const q=E/2-U/2,nt=V/2-x[v]/2-1,st=io(p[T],nt),It=io(p[R],nt),ae=V-x[v]-It,At=V/2-x[v]/2+q,Pt=Hd(st,At,ae),zt=!l.arrow&&ci(n)!=null&&At!==Pt&&s.reference[v]/2-(At<st?st:It)-x[v]/2<0,ct=zt?At<st?At-st:At-ae:0;return{[m]:c[m]+ct,data:{[m]:Pt,centerOffset:At-Pt-ct,...zt&&{alignmentOffset:ct}},reset:zt}}}),Wf=function(e){return e===void 0&&(e={}),{name:"flip",options:e,async fn(t){var o,i;const{placement:n,middlewareData:s,rects:r,initialPlacement:a,platform:l,elements:d}=t,{mainAxis:u=!0,crossAxis:p=!0,fallbackPlacements:c,fallbackStrategy:m="bestFit",fallbackAxisSideDirection:v="none",flipAlignment:x=!0,...A}=li(e,t);if((o=s.arrow)!=null&&o.alignmentOffset)return{};const T=So(n),R=Ne(a),B=So(a)===a,E=await(l.isRTL==null?void 0:l.isRTL(d.floating)),U=c||(B||!x?[Mn(a)]:Df(a)),Y=v!=="none";!c&&Y&&U.push(...Bf(a,x,v,E));const V=[a,...U],q=await l.detectOverflow(t,A),nt=[];let st=((i=s.flip)==null?void 0:i.overflows)||[];if(u&&nt.push(q[T]),p){const Pt=If(n,r,E);nt.push(q[Pt[0]],q[Pt[1]])}if(st=[...st,{placement:n,overflows:nt}],!nt.every(Pt=>Pt<=0)){var It,ae;const Pt=(((It=s.flip)==null?void 0:It.index)||0)+1,zt=V[Pt];if(zt&&(!(p==="alignment"?R!==Ne(zt):!1)||st.every(et=>Ne(et.placement)===R?et.overflows[0]>0:!0)))return{data:{index:Pt,overflows:st},reset:{placement:zt}};let ct=(ae=st.filter(lt=>lt.overflows[0]<=0).sort((lt,et)=>lt.overflows[1]-et.overflows[1])[0])==null?void 0:ae.placement;if(!ct)switch(m){case"bestFit":{var At;const lt=(At=st.filter(et=>{if(Y){const $t=Ne(et.placement);return $t===R||$t==="y"}return!0}).map(et=>[et.placement,et.overflows.filter($t=>$t>0).reduce(($t,le)=>$t+le,0)]).sort((et,$t)=>et[1]-$t[1])[0])==null?void 0:At[0];lt&&(ct=lt);break}case"initialPlacement":ct=a;break}if(n!==ct)return{reset:{placement:ct}}}return{}}}},Gf=new Set(["left","top"]);async function Yf(e,t){const{placement:o,platform:i,elements:n}=e,s=await(i.isRTL==null?void 0:i.isRTL(n.floating)),r=So(o),a=ci(o),l=Ne(o)==="y",d=Gf.has(r)?-1:1,u=s&&l?-1:1,p=li(t,e);let{mainAxis:c,crossAxis:m,alignmentAxis:v}=typeof p=="number"?{mainAxis:p,crossAxis:0,alignmentAxis:null}:{mainAxis:p.mainAxis||0,crossAxis:p.crossAxis||0,alignmentAxis:p.alignmentAxis};return a&&typeof v=="number"&&(m=a==="end"?v*-1:v),l?{x:m*u,y:c*d}:{x:c*d,y:m*u}}const Xf=function(e){return e===void 0&&(e=0),{name:"offset",options:e,async fn(t){var o,i;const{x:n,y:s,placement:r,middlewareData:a}=t,l=await Yf(t,e);return r===((o=a.offset)==null?void 0:o.placement)&&(i=a.arrow)!=null&&i.alignmentOffset?{}:{x:n+l.x,y:s+l.y,data:{...l,placement:r}}}}},Jf=function(e){return e===void 0&&(e={}),{name:"shift",options:e,async fn(t){const{x:o,y:i,placement:n,platform:s}=t,{mainAxis:r=!0,crossAxis:a=!1,limiter:l={fn:R=>{let{x:B,y:E}=R;return{x:B,y:E}}},...d}=li(e,t),u={x:o,y:i},p=await s.detectOverflow(t,d),c=Ne(n),m=Vd(c);let v=u[m],x=u[c];const A=(R,B)=>Hd(B+p[R==="y"?"top":"left"],B,B-p[R==="y"?"bottom":"right"]);r&&(v=A(m,v)),a&&(x=A(c,x));const T=l.fn({...t,[m]:v,[c]:x});return{...T,data:{x:T.x-o,y:T.y-i,enabled:{[m]:r,[c]:a}}}}}},Zf=function(e){return e===void 0&&(e={}),{name:"size",options:e,async fn(t){const{placement:o,rects:i,platform:n,elements:s}=t,{apply:r=()=>{},...a}=li(e,t),l=await n.detectOverflow(t,a),d=So(o),u=ci(o),p=Ne(o)==="y",{width:c,height:m}=i.floating;let v,x;d==="top"||d==="bottom"?(v=d,x=u===(await(n.isRTL==null?void 0:n.isRTL(s.floating))?"start":"end")?"left":"right"):(x=d,v=u==="end"?"top":"bottom");const A=m-l.top-l.bottom,T=c-l.left-l.right,R=io(m-l[v],A),B=io(c-l[x],T),E=t.middlewareData.shift,U=!E;let Y=R,V=B;E!=null&&E.enabled.x&&(V=T),E!=null&&E.enabled.y&&(Y=A),U&&!u&&(p?V=c-2*je(l.left,l.right):Y=m-2*je(l.top,l.bottom)),await r({...t,availableWidth:V,availableHeight:Y});const q=await n.getDimensions(s.floating);return c!==q.width||m!==q.height?{reset:{rects:!0}}:{}}}};function Jn(){return typeof window<"u"}function di(e){return Kd(e)?(e.nodeName||"").toLowerCase():"#document"}function Zt(e){var t;return(e==null||(t=e.ownerDocument)==null?void 0:t.defaultView)||window}function We(e){var t;return(t=(Kd(e)?e.ownerDocument:e.document)||window.document)==null?void 0:t.documentElement}function Kd(e){return Jn()?e instanceof Node||e instanceof Zt(e).Node:!1}function Te(e){return Jn()?e instanceof Element||e instanceof Zt(e).Element:!1}function so(e){return Jn()?e instanceof HTMLElement||e instanceof Zt(e).HTMLElement:!1}function Fa(e){return!Jn()||typeof ShadowRoot>"u"?!1:e instanceof ShadowRoot||e instanceof Zt(e).ShadowRoot}function Zn(e){const{overflow:t,overflowX:o,overflowY:i,display:n}=ze(e);return/auto|scroll|overlay|hidden|clip/.test(t+i+o)&&n!=="inline"&&n!=="contents"}function Qf(e){return/^(table|td|th)$/.test(di(e))}function Qn(e){try{if(e.matches(":popover-open"))return!0}catch{}try{return e.matches(":modal")}catch{return!1}}const t1=/transform|translate|scale|rotate|perspective|filter/,e1=/paint|layout|strict|content/,uo=e=>!!e&&e!=="none";let bs;function ts(e){const t=Te(e)?ze(e):e;return uo(t.transform)||uo(t.translate)||uo(t.scale)||uo(t.rotate)||uo(t.perspective)||!Lr()&&(uo(t.backdropFilter)||uo(t.filter))||t1.test(t.willChange||"")||e1.test(t.contain||"")}function o1(e){let t=Eo(e);for(;so(t)&&!Hi(t);){if(ts(t))return t;if(Qn(t))return null;t=Eo(t)}return null}function Lr(){return bs==null&&(bs=typeof CSS<"u"&&CSS.supports&&CSS.supports("-webkit-backdrop-filter","none")),bs}function Hi(e){return/^(html|body|#document)$/.test(di(e))}function ze(e){return Zt(e).getComputedStyle(e)}function es(e){return Te(e)?{scrollLeft:e.scrollLeft,scrollTop:e.scrollTop}:{scrollLeft:e.scrollX,scrollTop:e.scrollY}}function Eo(e){if(di(e)==="html")return e;const t=e.assignedSlot||e.parentNode||Fa(e)&&e.host||We(e);return Fa(t)?t.host:t}function Wd(e){const t=Eo(e);return Hi(t)?(e.ownerDocument||e).body:so(t)&&Zn(t)?t:Wd(t)}function ai(e,t,o){var i;t===void 0&&(t=[]),o===void 0&&(o=!0);const n=Wd(e),s=n===((i=e.ownerDocument)==null?void 0:i.body),r=Zt(n);if(s){const a=Us(r);return t.concat(r,r.visualViewport||[],Zn(n)?n:[],a&&o?ai(a):[])}else return t.concat(n,ai(n,[],o))}function Us(e){return e.parent&&Object.getPrototypeOf(e.parent)?e.frameElement:null}function Gd(e){const t=ze(e);let o=parseFloat(t.width)||0,i=parseFloat(t.height)||0;const n=so(e),s=n?e.offsetWidth:o,r=n?e.offsetHeight:i,a=Pn(o)!==s||Pn(i)!==r;return a&&(o=s,i=r),{width:o,height:i,$:a}}function Or(e){return Te(e)?e:e.contextElement}function qo(e){const t=Or(e);if(!so(t))return Be(1);const o=t.getBoundingClientRect(),{width:i,height:n,$:s}=Gd(t);let r=(s?Pn(o.width):o.width)/i,a=(s?Pn(o.height):o.height)/n;return(!r||!Number.isFinite(r))&&(r=1),(!a||!Number.isFinite(a))&&(a=1),{x:r,y:a}}const i1=Be(0);function Yd(e){const t=Zt(e);return!Lr()||!t.visualViewport?i1:{x:t.visualViewport.offsetLeft,y:t.visualViewport.offsetTop}}function n1(e,t,o){return t===void 0&&(t=!1),!!o&&t&&o===Zt(e)}function Co(e,t,o,i){t===void 0&&(t=!1),o===void 0&&(o=!1);const n=e.getBoundingClientRect(),s=Or(e);let r=Be(1);t&&(i?Te(i)&&(r=qo(i)):r=qo(e));const a=n1(s,o,i)?Yd(s):Be(0);let l=(n.left+a.x)/r.x,d=(n.top+a.y)/r.y,u=n.width/r.x,p=n.height/r.y;if(s&&i){const c=Zt(s),m=Te(i)?Zt(i):i;let v=c,x=Us(v);for(;x&&m!==v;){const A=qo(x),T=x.getBoundingClientRect(),R=ze(x),B=T.left+(x.clientLeft+parseFloat(R.paddingLeft))*A.x,E=T.top+(x.clientTop+parseFloat(R.paddingTop))*A.y;l*=A.x,d*=A.y,u*=A.x,p*=A.y,l+=B,d+=E,v=Zt(x),x=Us(v)}}return Ln({width:u,height:p,x:l,y:d})}function os(e,t){const o=es(e).scrollLeft;return t?t.left+o:Co(We(e)).left+o}function Xd(e,t){const o=e.getBoundingClientRect(),i=o.left+t.scrollLeft-os(e,o),n=o.top+t.scrollTop;return{x:i,y:n}}function s1(e){let{elements:t,rect:o,offsetParent:i,strategy:n}=e;const s=n==="fixed",r=We(i),a=t?Qn(t.floating):!1;if(i===r||a&&s)return o;let l={scrollLeft:0,scrollTop:0},d=Be(1);const u=Be(0),p=so(i);if((p||!s)&&((di(i)!=="body"||Zn(r))&&(l=es(i)),p)){const m=Co(i);d=qo(i),u.x=m.x+i.clientLeft,u.y=m.y+i.clientTop}const c=r&&!p&&!s?Xd(r,l):Be(0);return{width:o.width*d.x,height:o.height*d.y,x:o.x*d.x-l.scrollLeft*d.x+u.x+c.x,y:o.y*d.y-l.scrollTop*d.y+u.y+c.y}}function r1(e){return e.getClientRects?Array.from(e.getClientRects()):[]}function a1(e){const t=es(e),o=e.ownerDocument.body,i=je(e.scrollWidth,e.clientWidth,o.scrollWidth,o.clientWidth),n=je(e.scrollHeight,e.clientHeight,o.scrollHeight,o.clientHeight);let s=-t.scrollLeft+os(e);const r=-t.scrollTop;return ze(o).direction==="rtl"&&(s+=je(e.clientWidth,o.clientWidth)-i),{width:i,height:n,x:s,y:r}}const l1=25;function c1(e,t,o){o===void 0&&(o="viewport");const i=o==="layoutViewport",n=Zt(e),s=We(e),r=n.visualViewport;let a=s.clientWidth,l=s.clientHeight,d=0,u=0;if(r){const c=!Lr()||t==="fixed";i?c||(d=-r.offsetLeft,u=-r.offsetTop):(a=r.width,l=r.height,c&&(d=r.offsetLeft,u=r.offsetTop))}if(os(s)<=0){const c=s.ownerDocument,m=c.body,v=getComputedStyle(m),x=c.compatMode==="CSS1Compat"&&parseFloat(v.marginLeft)+parseFloat(v.marginRight)||0,A=Math.abs(s.clientWidth-m.clientWidth-x),T=getComputedStyle(s).scrollbarGutter==="stable both-edges"?A/2:A;T<=l1&&(a-=T)}return{width:a,height:l,x:d,y:u}}function d1(e,t){const o=Co(e,!0,t==="fixed"),i=o.top+e.clientTop,n=o.left+e.clientLeft,s=qo(e),r=e.clientWidth*s.x,a=e.clientHeight*s.y,l=n*s.x,d=i*s.y;return{width:r,height:a,x:l,y:d}}function Na(e,t,o){let i;if(t==="viewport"||t==="layoutViewport")i=c1(e,o,t);else if(t==="document")i=a1(We(e));else if(Te(t))i=d1(t,o);else{const n=Yd(e);i={x:t.x-n.x,y:t.y-n.y,width:t.width,height:t.height}}return Ln(i)}function u1(e,t){const o=t.get(e);if(o)return o;let i=ai(e,[],!1).filter(a=>Te(a)&&di(a)!=="body"),n=null;const s=ze(e).position==="fixed";let r=s?Eo(e):e;for(;Te(r)&&!Hi(r);){const a=ze(r),l=ts(r),d=n?n.position:s?"fixed":"";!l&&(d==="fixed"||d==="absolute"&&a.position==="static")?i=i.filter(p=>p!==r):n=a,r=Eo(r)}return t.set(e,i),i}function p1(e){let{element:t,boundary:o,rootBoundary:i,strategy:n}=e;const r=[...o==="clippingAncestors"?Qn(t)?[]:u1(t,this._c):[].concat(o),i],a=Na(t,r[0],n);let l=a.top,d=a.right,u=a.bottom,p=a.left;for(let c=1;c<r.length;c++){const m=Na(t,r[c],n);l=je(m.top,l),d=io(m.right,d),u=io(m.bottom,u),p=je(m.left,p)}return{width:d-p,height:u-l,x:p,y:l}}function h1(e){const{width:t,height:o}=Gd(e);return{width:t,height:o}}function f1(e,t,o){const i=so(t),n=We(t),s=o==="fixed",r=Co(e,!0,s,t);let a={scrollLeft:0,scrollTop:0};const l=Be(0);if((i||!s)&&((di(t)!=="body"||Zn(n))&&(a=es(t)),i)){const c=Co(t,!0,s,t);l.x=c.x+t.clientLeft,l.y=c.y+t.clientTop}!i&&n&&(l.x=os(n));const d=n&&!i&&!s?Xd(n,a):Be(0),u=r.left+a.scrollLeft-l.x-d.x,p=r.top+a.scrollTop-l.y-d.y;return{x:u,y:p,width:r.width,height:r.height}}function ys(e){return ze(e).position==="static"}function ja(e,t){if(!so(e)||ze(e).position==="fixed")return null;if(t)return t(e);let o=e.offsetParent;return We(e)===o&&(o=o.ownerDocument.body),o}function Jd(e,t){const o=Zt(e);if(Qn(e))return o;if(!so(e)){let n=Eo(e);for(;n&&!Hi(n);){if(Te(n)&&!ys(n))return n;n=Eo(n)}return o}let i=ja(e,t);for(;i&&Qf(i)&&ys(i);)i=ja(i,t);return i&&Hi(i)&&ys(i)&&!ts(i)?o:i||o1(e)||o}const g1=async function(e){const t=this.getOffsetParent||Jd,o=this.getDimensions,i=await o(e.floating);return{reference:f1(e.reference,await t(e.floating),e.strategy),floating:{x:0,y:0,width:i.width,height:i.height}}};function m1(e){return ze(e).direction==="rtl"}const pn={convertOffsetParentRelativeRectToViewportRelativeRect:s1,getDocumentElement:We,getClippingRect:p1,getOffsetParent:Jd,getElementRects:g1,getClientRects:r1,getDimensions:h1,getScale:qo,isElement:Te,isRTL:m1};function Zd(e,t){return e.x===t.x&&e.y===t.y&&e.width===t.width&&e.height===t.height}function v1(e,t,o){let i=null,n;const s=We(e);function r(){var u;clearTimeout(n),(u=i)==null||u.disconnect(),i=null}function a(u,p){u===void 0&&(u=!1),p===void 0&&(p=1),r();const c=e.getBoundingClientRect(),{left:m,top:v,width:x,height:A}=c;if(u||t(),!x||!A)return;const T=nn(v),R=nn(s.clientWidth-(m+x)),B=nn(s.clientHeight-(v+A)),E=nn(m),Y={rootMargin:-T+"px "+-R+"px "+-B+"px "+-E+"px",threshold:je(0,io(1,p))||1};let V=!0;function q(nt){const st=nt[0].intersectionRatio;if(!Zd(c,e.getBoundingClientRect()))return a();if(st!==p){if(!V)return a();st?a(!1,st):n=setTimeout(()=>{a(!1,1e-7)},1e3)}V=!1}try{i=new IntersectionObserver(q,{...Y,root:s.ownerDocument})}catch{i=new IntersectionObserver(q,Y)}i.observe(e)}const l=Zt(e),d=()=>a(o);return l.addEventListener("resize",d),a(!0),()=>{l.removeEventListener("resize",d),r()}}function b1(e,t,o,i){i===void 0&&(i={});const{ancestorScroll:n=!0,ancestorResize:s=!0,elementResize:r=typeof ResizeObserver=="function",layoutShift:a=typeof IntersectionObserver=="function",animationFrame:l=!1}=i,d=Or(e),u=n||s?[...d?ai(d):[],...t?ai(t):[]]:[];u.forEach(T=>{n&&T.addEventListener("scroll",o),s&&T.addEventListener("resize",o)});const p=d&&a?v1(d,o,s):null;let c=-1,m=null;r&&(m=new ResizeObserver(T=>{let[R]=T;R&&R.target===d&&m&&t&&(m.unobserve(t),cancelAnimationFrame(c),c=requestAnimationFrame(()=>{var B;(B=m)==null||B.observe(t)})),o()}),d&&!l&&m.observe(d),t&&m.observe(t));let v,x=l?Co(e):null;l&&A();function A(){const T=Co(e);x&&!Zd(x,T)&&o(),x=T,v=requestAnimationFrame(A)}return o(),()=>{var T;u.forEach(R=>{n&&R.removeEventListener("scroll",o),s&&R.removeEventListener("resize",o)}),p?.(),(T=m)==null||T.disconnect(),m=null,l&&cancelAnimationFrame(v)}}const y1=Xf,k1=Jf,w1=Wf,x1=Zf,_1=Kf,S1=(e,t,o)=>{const i=new Map,n=o??{},s={...pn,...n.platform,_c:i};return qf(e,t,{...n,platform:s})};function E1(e){return C1(e)}function ks(e){return e.assignedSlot?e.assignedSlot:e.parentNode instanceof ShadowRoot?e.parentNode.host:e.parentNode}function C1(e){for(let t=e;t;t=ks(t))if(t instanceof Element&&getComputedStyle(t).display==="none")return null;for(let t=ks(e);t;t=ks(t)){if(!(t instanceof Element))continue;const o=getComputedStyle(t);if(o.display!=="contents"&&(o.position!=="static"||ts(o)||t.tagName==="BODY"))return t}return null}function Ko(e,t){if(!t)return null;const o=e.getRootNode();if(o instanceof Document||o instanceof ShadowRoot){const i=o.getElementById(t);if(i)return i}return e.ownerDocument.getElementById(t)}var Ba=class extends Event{constructor(){super("pk-reposition",{bubbles:!0,cancelable:!1,composed:!0})}},A1=dt`
    @layer pk-component {
        :host {
            display: contents;
        }

        .popup {
            position: absolute;
            isolation: isolate;
            width: max-content;
            z-index: var(--pk-popup-z-index, 1000);
            /* Never transition coordinates — flip would animate the jump. */
            transition: none;

            /* Reset UA styles for [popover] — see  pk-popup. */
            inset: unset;
            padding: unset;
            margin: unset;
            height: unset;
            color: unset;
            background: unset;
            border: unset;
            overflow: unset;
        }

        .popup-fixed {
            position: fixed;
        }

        .popup:not(.active) {
            display: none;
        }

        /* Prefer visibility over opacity so enter animations are not fighting a
         * 0→1 fade. Matches base-ui isPositioned / hide-until-placed.
         */
        .popup.active:not(.positioned) {
            visibility: hidden;
            pointer-events: none;
        }

        .popup.show {
            animation: pk-popup-surface-in 100ms ease-out;
        }

        .popup.hide {
            animation: pk-popup-surface-out 100ms ease-in forwards;
        }

        @keyframes pk-popup-surface-in {
            from {
                opacity: 0;
                transform: scale(0.95);
            }

            to {
                opacity: 1;
                transform: scale(1);
            }
        }

        @keyframes pk-popup-surface-out {
            from {
                opacity: 1;
                transform: scale(1);
            }

            to {
                opacity: 0;
                transform: scale(0.95);
            }
        }

        .arrow {
            position: absolute;
            width: var(--pk-popup-arrow-size, 6px);
            height: var(--pk-popup-arrow-size, 6px);
            rotate: 45deg;
            background: var(--pk-popup-arrow-color, var(--pk-color-white));
            z-index: 1;
        }

        .hover-bridge {
            position: fixed;
            z-index: calc(var(--pk-popup-z-index, 1000) - 1);
            inset: 0;
            clip-path: polygon(
                var(--pk-hover-bridge-top-left-x, 0) var(--pk-hover-bridge-top-left-y, 0),
                var(--pk-hover-bridge-top-right-x, 0) var(--pk-hover-bridge-top-right-y, 0),
                var(--pk-hover-bridge-bottom-right-x, 0) var(--pk-hover-bridge-bottom-right-y, 0),
                var(--pk-hover-bridge-bottom-left-x, 0) var(--pk-hover-bridge-bottom-left-y, 0)
            );
            pointer-events: auto;
        }

        .hover-bridge:not(.hover-bridge-visible) {
            display: none;
        }
    }
`;function Qd(e){return e!==null&&typeof e=="object"&&"getBoundingClientRect"in e}function $1(e){return e||(Mi?"absolute":"fixed")}function T1(e,t){if(!(!Mi||Qd(e)||t!=="scroll"))return ai(e).filter(o=>o instanceof Element)}var Yo,_t=(Yo=class extends Pe{constructor(...t){super(...t),this.anchor="",this.active=!1,this.boundary="viewport",this.placement="bottom-start",this.distance=4,this.skidding=0,this.flip=!0,this.flipFallbackPlacements="",this.flipFallbackStrategy="best-fit",this.flipPadding=8,this.shift=!0,this.shiftPadding=8,this.arrow=!1,this.arrowPlacement="anchor",this.arrowPadding=10,this.anchorTracking=!0,this.hoverBridge=!1,this.anchorElement=null,this.settlingInitialPosition=!1,this.settleGeneration=0}disconnectedCallback(){this.stop(),super.disconnectedCallback()}updated(t){super.updated(t),t.has("active")&&(this.active?(this.resolveAnchor(),this.start()):this.stop()),t.has("anchor")&&this.handleAnchorChange(),this.active&&!t.has("active")&&this.reposition()}reposition(){this.settlingInitialPosition||this.repositionAsync()}async repositionAsync(t=!0){const o=this.popupElement,i=this.arrow?this.arrowElement:null;if(!this.active||!this.anchorElement||!o)return!1;const n=T1(this.anchorElement,this.boundary),s=[y1({mainAxis:this.distance,crossAxis:this.skidding})];this.sync?s.push(x1({apply:({rects:v})=>{const x=this.sync==="width"||this.sync==="both",A=this.sync==="height"||this.sync==="both";o.style.width=x?`${v.reference.width}px`:"",o.style.height=A?`${v.reference.height}px`:""}})):(o.style.width="",o.style.height=""),this.flip&&s.push(w1({boundary:n,fallbackPlacements:this.flipFallbackPlacements?this.flipFallbackPlacements.split(" ").map(v=>v.trim()).filter(Boolean):void 0,fallbackStrategy:this.flipFallbackStrategy==="best-fit"?"bestFit":"initialPlacement",padding:this.flipPadding})),this.shift&&s.push(k1({boundary:n,padding:this.shiftPadding})),this.arrow&&i&&s.push(_1({element:i,padding:this.arrowPadding}));const r=$1(this.positionMethod),a=r==="fixed";o.classList.toggle("popup-fixed",a);const l=Mi?v=>pn.getOffsetParent(v,E1):pn.getOffsetParent,{x:d,y:u,middlewareData:p,placement:c}=await S1(this.anchorElement,o,{placement:this.placement,middleware:s,strategy:r,platform:{...pn,getOffsetParent:l}});if(!this.active||!o.isConnected)return!1;const m={top:"bottom",right:"left",bottom:"top",left:"right"}[c.split("-")[0]];if(this.setAttribute("data-current-placement",c),Object.assign(o.style,{left:`${d}px`,top:`${u}px`,...a?{position:"fixed"}:{position:""}}),this.anchorElement){const v=this.anchorElement.getBoundingClientRect(),x=o.getBoundingClientRect();o.style.setProperty("--pk-anchor-width",`${v.width}px`),o.style.setProperty("--pk-anchor-height",`${v.height}px`);const A=Of(c,v,x,this.distance,p.shift);o.style.setProperty("--pk-transform-origin",A)}if(this.arrow&&i){const v=p.arrow?.x,x=p.arrow?.y;let A="",T="",R="",B="";if(this.arrowPlacement==="start"){const E=typeof v=="number"?`${this.arrowPadding}px`:"";A=typeof x=="number"?`${this.arrowPadding}px`:"",B=E}else this.arrowPlacement==="end"?(T=typeof v=="number"?`${this.arrowPadding}px`:"",R=typeof x=="number"?`${this.arrowPadding}px`:""):this.arrowPlacement==="center"?(B=typeof v=="number"?"50%":"",A=typeof x=="number"?"50%":""):(B=typeof v=="number"?`${v}px`:"",A=typeof x=="number"?`${x}px`:"");Object.assign(i.style,{top:A,right:T,bottom:R,left:B,transform:"",[m]:"calc(-1 * var(--pk-popup-arrow-size, 6px) / 2)"})}return requestAnimationFrame(()=>this.updateHoverBridge()),t&&this.dispatchEvent(new Ba),!0}frames(t){return new Promise(o=>{const i=n=>{if(n<=0){o();return}requestAnimationFrame(()=>i(n-1))};i(t)})}async settleInitialPosition(){const t=++this.settleGeneration,o=this.popupElement;if(!o){this.settlingInitialPosition=!1;return}await this.frames(2),!(!this.active||t!==this.settleGeneration)&&(await this.repositionAsync(!1),o.offsetHeight,await this.frames(1),!(!this.active||t!==this.settleGeneration)&&(await this.repositionAsync(!1),!(!this.active||t!==this.settleGeneration)&&(o.classList.add("positioned"),this.settlingInitialPosition=!1,requestAnimationFrame(()=>this.updateHoverBridge()),this.dispatchEvent(new Ba))))}resolveAnchor(){if(typeof this.anchor=="string"&&this.anchor){this.anchorElement=Ko(this,this.anchor);return}if(this.anchor instanceof Element||Qd(this.anchor)){this.anchorElement=this.anchor;return}let t=this.querySelector('[slot="anchor"]');t instanceof HTMLSlotElement&&(t=t.assignedElements({flatten:!0})[0]??null),this.anchorElement=t}async handleAnchorChange(){await this.stop(),this.resolveAnchor(),this.anchorElement&&this.active&&this.start()}usesPopoverTopLayer(){return Mi&&this.positionMethod!=="fixed"}stop(){return new Promise(t=>{const o=this.popupElement;this.settleGeneration+=1,this.settlingInitialPosition=!1,o?.classList.remove("positioned"),this.usesPopoverTopLayer()&&o?.hidePopover?.(),this.cleanup?(this.cleanup(),this.cleanup=void 0,o?.style.removeProperty("--pk-transform-origin"),requestAnimationFrame(()=>t())):t(),this.removeAttribute("data-current-placement")})}releasePositioning(){this.cleanup&&(this.cleanup(),this.cleanup=void 0)}async awaitHidden(){await this.stop()}start(){!this.anchorElement||!this.active||!this.isConnected||!this.popupElement||(this.popupElement.classList.remove("positioned"),this.settlingInitialPosition=!0,this.usesPopoverTopLayer()&&this.popupElement.showPopover?.(),this.anchorTracking&&(this.cleanup=b1(this.anchorElement,this.popupElement,()=>{this.settlingInitialPosition||this.reposition()})),this.settleInitialPosition())}getContentElement(){const t=(this.shadowRoot?.querySelector("slot:not([name])")?.assignedElements({flatten:!0})??[]).find(o=>o instanceof HTMLElement);if(t)return t;for(const o of this.childNodes)if(o instanceof HTMLElement&&o.getAttribute("slot")!=="anchor")return o;return null}updateHoverBridge(){const t=this.popupElement;if(!this.hoverBridge||!this.anchorElement||!t)return;const o=this.anchorElement.getBoundingClientRect(),i=t.getBoundingClientRect(),n=this.placement.includes("top")||this.placement.includes("bottom");let s=0,r=0,a=0,l=0,d=0,u=0,p=0,c=0;n?o.top<i.top?(s=o.left,r=o.bottom,a=o.right,l=o.bottom,d=i.left,u=i.top,p=i.right,c=i.top):(s=i.left,r=i.bottom,a=i.right,l=i.bottom,d=o.left,u=o.top,p=o.right,c=o.top):o.left<i.left?(s=o.right,r=o.top,a=i.left,l=i.top,d=o.right,u=o.bottom,p=i.left,c=i.bottom):(s=i.right,r=i.top,a=o.left,l=o.top,d=i.right,u=i.bottom,p=o.left,c=o.bottom),this.style.setProperty("--pk-hover-bridge-top-left-x",`${s}px`),this.style.setProperty("--pk-hover-bridge-top-left-y",`${r}px`),this.style.setProperty("--pk-hover-bridge-top-right-x",`${a}px`),this.style.setProperty("--pk-hover-bridge-top-right-y",`${l}px`),this.style.setProperty("--pk-hover-bridge-bottom-left-x",`${d}px`),this.style.setProperty("--pk-hover-bridge-bottom-left-y",`${u}px`),this.style.setProperty("--pk-hover-bridge-bottom-right-x",`${p}px`),this.style.setProperty("--pk-hover-bridge-bottom-right-y",`${c}px`)}render(){const t=!Mi||this.positionMethod==="fixed",o=this.usesPopoverTopLayer();return X`
            <slot name="anchor" @slotchange=${()=>{this.handleAnchorChange()}}></slot>
            ${this.hoverBridge?X`
                <div
                    part="hover-bridge"
                    class=${Ce({"hover-bridge":!0,"hover-bridge-visible":this.active})}
                    aria-hidden="true"
                ></div>
            `:j}
            <div
                popover=${o?"manual":j}
                part="popup"
                class=${Ce({popup:!0,active:this.active,"popup-fixed":t})}
            >
                ${this.arrow?X`<div part="arrow" class="arrow"></div>`:j}
                <slot></slot>
            </div>
        `}},Yo.styles=A1,Yo);y([S()],_t.prototype,"anchor",void 0);y([S({type:Boolean,reflect:!0})],_t.prototype,"active",void 0);y([S({attribute:"position-method"})],_t.prototype,"positionMethod",void 0);y([S({reflect:!0})],_t.prototype,"boundary",void 0);y([S({reflect:!0})],_t.prototype,"placement",void 0);y([S({type:Number})],_t.prototype,"distance",void 0);y([S({type:Number})],_t.prototype,"skidding",void 0);y([S({type:Boolean})],_t.prototype,"flip",void 0);y([S({attribute:"flip-fallback-placements"})],_t.prototype,"flipFallbackPlacements",void 0);y([S({attribute:"flip-fallback-strategy"})],_t.prototype,"flipFallbackStrategy",void 0);y([S({attribute:"flip-padding",type:Number})],_t.prototype,"flipPadding",void 0);y([S({type:Boolean})],_t.prototype,"shift",void 0);y([S({attribute:"shift-padding",type:Number})],_t.prototype,"shiftPadding",void 0);y([S({type:Boolean})],_t.prototype,"arrow",void 0);y([S({attribute:"arrow-placement"})],_t.prototype,"arrowPlacement",void 0);y([S({attribute:"arrow-padding",type:Number})],_t.prototype,"arrowPadding",void 0);y([S()],_t.prototype,"sync",void 0);y([S({attribute:"anchor-tracking",type:Boolean})],_t.prototype,"anchorTracking",void 0);y([S({attribute:"hover-bridge",type:Boolean})],_t.prototype,"hoverBridge",void 0);y([Qt(".popup")],_t.prototype,"popupElement",void 0);y([Qt(".arrow")],_t.prototype,"arrowElement",void 0);_t=y([re("pk-popup")],_t);var z1=dt`
    @layer pk-component {
        .pk-popup-content {
            transform-origin: var(--pk-transform-origin, top);
        }

        .pk-popup-content[data-open] {
            animation: pk-popup-content-in 100ms ease-out;
        }

        .pk-popup-content[data-open][data-side='bottom'] {
            animation-name: pk-popup-content-in-bottom;
        }

        .pk-popup-content[data-open][data-side='top'] {
            animation-name: pk-popup-content-in-top;
        }

        .pk-popup-content[data-open][data-side='left'] {
            animation-name: pk-popup-content-in-left;
        }

        .pk-popup-content[data-open][data-side='right'] {
            animation-name: pk-popup-content-in-right;
        }

        /* Exit: fade + zoom only — matches tw-animate animate-out / tooltip motion. */
        .pk-popup-content.closing {
            animation: pk-popup-content-out 100ms ease-in forwards;
        }
    }

    @keyframes pk-popup-content-in {
        from {
            opacity: 0;
            transform: scale(0.95);
        }

        to {
            opacity: 1;
            transform: scale(1);
        }
    }

    @keyframes pk-popup-content-out {
        from {
            opacity: 1;
            transform: scale(1);
        }

        to {
            opacity: 0;
            transform: scale(0.95);
        }
    }

    @keyframes pk-popup-content-in-bottom {
        from {
            opacity: 0;
            transform: scale(0.95) translateY(-0.5rem);
        }

        to {
            opacity: 1;
            transform: scale(1) translateY(0);
        }
    }

    @keyframes pk-popup-content-in-top {
        from {
            opacity: 0;
            transform: scale(0.95) translateY(0.5rem);
        }

        to {
            opacity: 1;
            transform: scale(1) translateY(0);
        }
    }

    @keyframes pk-popup-content-in-left {
        from {
            opacity: 0;
            transform: scale(0.95) translateX(0.5rem);
        }

        to {
            opacity: 1;
            transform: scale(1) translateX(0);
        }
    }

    @keyframes pk-popup-content-in-right {
        from {
            opacity: 0;
            transform: scale(0.95) translateX(-0.5rem);
        }

        to {
            opacity: 1;
            transform: scale(1) translateX(0);
        }
    }
`,P1=[dt`
    @layer pk-component {
        .content.pk-popup-content {
            transform-origin: var(--pk-transform-origin, top);
        }

        .content.pk-popup-content[data-open] {
            animation: pk-tooltip-in 150ms ease forwards;
        }

        .content.pk-popup-content[data-open][data-side='top'] {
            animation-name: pk-tooltip-in-top;
        }

        .content.pk-popup-content[data-open][data-side='bottom'] {
            animation-name: pk-tooltip-in-bottom;
        }

        .content.pk-popup-content[data-open][data-side='left'] {
            animation-name: pk-tooltip-in-left;
        }

        .content.pk-popup-content[data-open][data-side='right'] {
            animation-name: pk-tooltip-in-right;
        }

        .content.pk-popup-content.closing {
            animation: pk-tooltip-out 150ms ease;
        }

        @keyframes pk-tooltip-in {
            from {
                opacity: 0;
                transform: scale(0.95);
            }

            to {
                opacity: 1;
                transform: scale(1);
            }
        }

        @keyframes pk-tooltip-out {
            from {
                opacity: 1;
                transform: scale(1);
            }

            to {
                opacity: 0;
                transform: scale(0.95);
            }
        }

        @keyframes pk-tooltip-in-top {
            from {
                opacity: 0;
                transform: scale(0.95) translateY(0.5rem);
            }

            to {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
        }

        @keyframes pk-tooltip-in-bottom {
            from {
                opacity: 0;
                transform: scale(0.95) translateY(-0.5rem);
            }

            to {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
        }

        @keyframes pk-tooltip-in-left {
            from {
                opacity: 0;
                transform: scale(0.95) translateX(0.5rem);
            }

            to {
                opacity: 1;
                transform: scale(1) translateX(0);
            }
        }

        @keyframes pk-tooltip-in-right {
            from {
                opacity: 0;
                transform: scale(0.95) translateX(-0.5rem);
            }

            to {
                opacity: 1;
                transform: scale(1) translateX(0);
            }
        }
    }
`,dt`
    @layer pk-component {
        :host {
            display: inline-block;
            max-width: 100%;
            align-self: flex-start;
            flex: none;
            vertical-align: middle;
            --pk-popup-z-index: 250;
            --pk-tooltip-arrow-size: 9px;
            --pk-tooltip-arrow-inset: 1px;
        }

        .content:not([data-open]):not(.closing) {
            opacity: 0;
            pointer-events: none;
        }

        .content[data-open]:not(.closing) {
            opacity: 1;
        }

        .content {
            position: relative;
            isolation: isolate;
            overflow: visible;
            width: fit-content;
            max-width: 20rem;
            padding: 4px 8px;
            border-radius: var(--pk-radius-sm);
            background: #1c2e36;
            color: var(--pk-color-white);
            font-family: var(--pk-font-family);
            font-size: 12px;
            line-height: 1.4;
            pointer-events: none;
        }

        .content::after {
            content: '';
            position: absolute;
            z-index: -1;
            width: var(--pk-tooltip-arrow-size);
            height: var(--pk-tooltip-arrow-size);
            background: #1c2e36;
            border-radius: 2px;
            rotate: 45deg;
            pointer-events: none;
        }

        .content[data-side='top']::after {
            left: calc(50% - var(--pk-tooltip-arrow-size) / 2);
            bottom: calc(var(--pk-tooltip-arrow-size) * -0.5 + var(--pk-tooltip-arrow-inset));
        }

        .content[data-side='bottom']::after {
            left: calc(50% - var(--pk-tooltip-arrow-size) / 2);
            top: calc(var(--pk-tooltip-arrow-size) * -0.5 + var(--pk-tooltip-arrow-inset));
        }

        .content[data-side='left']::after {
            top: calc(50% - var(--pk-tooltip-arrow-size) / 2);
            right: calc(var(--pk-tooltip-arrow-size) * -0.5 + var(--pk-tooltip-arrow-inset));
        }

        .content[data-side='right']::after {
            top: calc(50% - var(--pk-tooltip-arrow-size) / 2);
            left: calc(var(--pk-tooltip-arrow-size) * -0.5 + var(--pk-tooltip-arrow-inset));
        }

        .content[hidden] {
            display: none !important;
        }
    }
    `],Xo,Gt=(Xo=class extends Pe{constructor(...t){super(...t),this.placement="top",this.trigger="hover focus",this.disabled=!1,this.openDelay=0,this.closeDelay=0,this.content="",this.for="",this.open=!1,this.triggerElement=null,this.contentAnimated=!1,this.closing=!1,this.contentSide=null,this.hasSlottedBody=!1,this.triggerId=Tn("pk-tooltip-trigger"),this.tooltipId=Tn("pk-tooltip"),this.showGeneration=0,this.exitGeneration=0,this.syncPlacementAnimation=()=>{const o=this.popupElement?.getAttribute("data-current-placement")??this.placement,i=this.popupElement?.getContentElement();this.contentSide=o?Tr(o):null,zn(this.popupElement,o),i&&zn(i,o)},this.onBodySlotChange=o=>{const i=o.target;this.hasSlottedBody=i.assignedNodes({flatten:!0}).some(n=>n.nodeType===Node.ELEMENT_NODE?!0:n.nodeType===Node.TEXT_NODE&&!!n.textContent?.trim())},this.scheduleShow=()=>{this.usesPointerTrigger()&&(window.clearTimeout(this.closeTimer),window.clearTimeout(this.openTimer),this.openTimer=window.setTimeout(()=>this.showTooltip(),this.openDelay))},this.scheduleHide=()=>{this.usesPointerTrigger()&&(window.clearTimeout(this.openTimer),window.clearTimeout(this.closeTimer),this.closeTimer=window.setTimeout(()=>this.hideTooltip(),this.closeDelay))}}disconnectedCallback(){this.popupElement?.removeEventListener("pk-reposition",this.syncPlacementAnimation),this.clearTimers(),this.hideTooltip(!0),super.disconnectedCallback()}updated(t){super.updated(t),(t.has("trigger")||t.has("disabled")||t.has("for"))&&this.rebindTrigger(),this.disabled&&this.open&&this.hideTooltip(!0)}firstUpdated(){this.popupElement.addEventListener("pk-reposition",this.syncPlacementAnimation),this.for&&queueMicrotask(()=>{this.resolveExternalTrigger()})}async show(){this.disabled||(this.clearTimers(),this.showTooltip(!0),await this.updateComplete)}async hide(){this.clearTimers(),this.hideTooltip(!0),await this.updateComplete}clearTimers(){window.clearTimeout(this.openTimer),window.clearTimeout(this.closeTimer)}resolveExternalTrigger(){this.triggerElement=Ko(this,this.for),this.rebindTrigger()}onTriggerSlotChange(t){const[o]=t.target.assignedElements({flatten:!0});this.unbindTrigger(this.triggerElement),this.triggerElement=o??null,this.rebindTrigger(),this.requestUpdate()}rebindTrigger(){this.unbindTrigger(this.triggerElement),this.for&&(this.triggerElement=Ko(this,this.for)),this.bindTrigger(this.triggerElement)}usesPointerTrigger(){return!this.disabled&&this.trigger!=="manual"}bindTrigger(t){!t||!this.usesPointerTrigger()||(t.id||(t.id=this.triggerId),t.setAttribute("aria-describedby",this.tooltipId),t.addEventListener("mouseenter",this.scheduleShow),t.addEventListener("mouseleave",this.scheduleHide),t.addEventListener("focus",this.scheduleShow),t.addEventListener("blur",this.scheduleHide))}unbindTrigger(t){t&&(t.removeAttribute("aria-describedby"),t.removeEventListener("mouseenter",this.scheduleShow),t.removeEventListener("mouseleave",this.scheduleHide),t.removeEventListener("focus",this.scheduleShow),t.removeEventListener("blur",this.scheduleHide))}getAnchor(){return this.for?Ko(this,this.for):this.triggerElement?this.triggerElement:null}prepareContentForEnter(t){t&&(t.classList.remove("closing"),t.style.animation="none",t.getBoundingClientRect(),t.style.removeProperty("animation"),t.style.removeProperty("opacity"),t.style.removeProperty("transform"))}showTooltip(t=!1){if(!this.getAnchor()||this.open&&this.contentAnimated&&!this.closing&&!t)return;this.open||this.dispatchEvent(new Er);const o=++this.showGeneration;this.exitGeneration+=1,this.closing=!1,this.open=!0,this.contentAnimated=!1,this.prepareContentForEnter(this.popupElement?.getContentElement()),this.updateComplete.then(async()=>{o===this.showGeneration&&(await zr(this.popupElement,this.placement),o===this.showGeneration&&(this.syncPlacementAnimation(),this.prepareContentForEnter(this.popupElement?.getContentElement()),this.contentAnimated=!0,this.dispatchEvent(new Cr),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!0},bubbles:!0,composed:!0}))))})}hideTooltip(t=!1,o=!1){if(!(!this.open&&!this.closing&&!t)&&!(this.closing&&!t)){if(o){const i=new Ar("api");if(!this.dispatchEvent(i))return}if(this.showGeneration+=1,t){this.finishHide();return}if(!this.contentAnimated){this.finishHide();return}this.playExitAnimation()}}async playExitAnimation(){if(!this.open)return;const t=this.exitGeneration+1;this.exitGeneration=t;const o=this.popupElement?.getContentElement();this.closing=!0,this.contentAnimated=!1,o&&await this.waitForExitAnimation(o),t===this.exitGeneration&&this.finishHide()}waitForExitAnimation(t){return new Promise(o=>{let i=!1;const n=()=>{i||(i=!0,t.removeEventListener("animationend",s),window.clearTimeout(r),t.classList.remove("closing"),o())},s=a=>{a.target===t&&a.animationName.startsWith("pk-tooltip-out")&&n()};t.classList.add("closing"),t.addEventListener("animationend",s);const r=window.setTimeout(n,200)})}finishHide(){const t=this.popupElement?.getContentElement();this.closing=!1,this.contentAnimated=!1,this.contentSide=null,this.open=!1,this.popupElement?.removeAttribute("data-side"),this.prepareContentForEnter(t),this.dispatchEvent(new $r),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!1},bubbles:!0,composed:!0}))}render(){const t=this.getAnchor();return X`
            <slot name="trigger" @slotchange=${this.onTriggerSlotChange}></slot>
            <pk-popup
                .active=${this.open||this.closing}
                .anchor=${t??""}
                .placement=${this.placement}
                .distance=${4}
                hover-bridge
                flip
                shift
            >
                <div
                    part="content"
                    class=${Ce({content:!0,"pk-popup-content":!0,closing:this.closing})}
                    id=${this.tooltipId}
                    role="tooltip"
                    ?hidden=${!this.open&&!this.closing}
                    data-open=${this.contentAnimated&&!this.closing?"":j}
                    data-side=${this.contentSide??j}
                >
                    <slot @slotchange=${this.onBodySlotChange}></slot>
                    ${this.hasSlottedBody?j:this.content||j}
                </div>
            </pk-popup>
        `}},Xo.styles=P1,Xo);y([S({reflect:!0})],Gt.prototype,"placement",void 0);y([S({reflect:!0})],Gt.prototype,"trigger",void 0);y([S({type:Boolean,reflect:!0})],Gt.prototype,"disabled",void 0);y([S({type:Number,attribute:"open-delay"})],Gt.prototype,"openDelay",void 0);y([S({type:Number,attribute:"close-delay"})],Gt.prototype,"closeDelay",void 0);y([S()],Gt.prototype,"content",void 0);y([S({reflect:!0})],Gt.prototype,"for",void 0);y([Qt("pk-popup")],Gt.prototype,"popupElement",void 0);y([se()],Gt.prototype,"open",void 0);y([se()],Gt.prototype,"contentAnimated",void 0);y([se()],Gt.prototype,"closing",void 0);y([se()],Gt.prototype,"contentSide",void 0);y([se()],Gt.prototype,"hasSlottedBody",void 0);Gt=y([re("pk-tooltip")],Gt);var M1=Yi({name:"PkTooltip",tagName:"pk-tooltip"}),L1=class extends Event{constructor(){super("pk-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};function O1(){return{observedAttributes:["custom-error"],checkValidity(e){const t={message:"",isValid:!0,invalidKeys:[]};return e.customError&&(t.message=e.customError,t.isValid=!1,t.invalidKeys.push("customError")),t}}}var Jo,Me=(Jo=class extends Pe{static get validators(){return[O1()]}static get observedAttributes(){const t=new Set(super.observedAttributes??[]);for(const o of this.validators)for(const i of o.observedAttributes??[])t.add(i);return[...t]}constructor(){super(),this.internals=this.attachInternals(),this.assumeInteractionOn=["input"],this.validators=[],this.name=null,this.disabled=!1,this.required=!1,this.customError=null,this.valueHasChanged=!1,this.hasInteracted=!1,this.emittedEvents=[],this.emitInvalid=t=>{t.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new L1))},this.handleInteraction=t=>{this.emittedEvents.includes(t.type)||this.emittedEvents.push(t.type),this.emittedEvents.length>=this.assumeInteractionOn.length&&(this.hasInteracted=!0,this.updateValidity())},this.addEventListener("invalid",this.emitInvalid)}connectedCallback(){super.connectedCallback();for(const t of this.assumeInteractionOn)this.addEventListener(t,this.handleInteraction);this.updateValidity()}disconnectedCallback(){this.hostAriaMirror?.disconnect(),this.hostAriaMirror=void 0;for(const t of this.assumeInteractionOn)this.removeEventListener(t,this.handleInteraction);this.removeEventListener("invalid",this.emitInvalid),super.disconnectedCallback()}updated(t){t.has("customError")&&this.setCustomValidity(this.customError??""),t.has("disabled")&&this.setState("disabled",!!this.disabled),(t.has("value")||t.has("disabled")||t.has("required")||t.has("name"))&&this.syncFormValue(),this.updateValidity(),super.updated(t),this.syncHostAriaMirror()}firstUpdated(t){super.firstUpdated(t),this.connectHostAriaMirror()}getAriaMirrorTarget(){return this.input??null}syncStandaloneAria(){}connectHostAriaMirror(){this.hostAriaMirror?.disconnect(),this.hostAriaMirror=new Lf(this,()=>this.getAriaMirrorTarget(),()=>this.syncStandaloneAria()),this.hostAriaMirror.connect()}syncHostAriaMirror(){this.hostAriaMirror?.sync()}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.resetToDefaultValue(),this.syncFormValue(),this.updateValidity()}formDisabledCallback(t){this.disabled=t,this.updateValidity()}formStateRestoreCallback(t,o){this.restoreFormState(t),this.syncFormValue(),this.updateValidity()}set form(t){t?this.setAttribute("form",t):this.removeAttribute("form")}get form(){return this.internals.form}get labels(){return this.internals.labels}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}getForm(){return this.internals.form}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}resetValidity(){this.setCustomValidity(""),this.internals.setValidity({}),this.syncCustomStates()}setCustomValidity(t){if(!t){this.customError=null,this.internals.setValidity({}),this.syncCustomStates();return}this.customError=t;const o=this.validationTarget;o instanceof HTMLElement?this.internals.setValidity({customError:!0},t,o):this.internals.setValidity({customError:!0},t),this.syncCustomStates()}get validationTarget(){return this.input}get allValidators(){return[...this.constructor.validators??[],...this.validators??[]]}setFormValue(t,o){this.internals.setFormValue(t,o??t)}setValue(t,o){this.setFormValue(t,o??t)}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.internals.setValidity({}),this.syncCustomStates();return}const t=this.allValidators;if(!t.length)return;const o={customError:!!this.customError};let i="";const n=this.validationTarget;for(const s of t){const{isValid:r,message:a,invalidKeys:l}=s.checkValidity(this);if(!r){i||(i=a);for(const d of l)o[d]=!0}}i||(i=this.validationMessage),n instanceof HTMLElement?this.internals.setValidity(o,i,n):this.internals.setValidity(o,i),this.syncCustomStates()}syncCustomStates(){const t=this.internals.validity.valid;this.setState("required",this.required),this.setState("optional",!this.required),this.setState("invalid",!t),this.setState("valid",t),this.setState("user-invalid",!t&&this.hasInteracted),this.setState("user-valid",t&&this.hasInteracted)}setState(t,o){const i=this.internals.states;i&&(o?i.add(t):i.delete(t))}syncFormValue(){}resetToDefaultValue(){}restoreFormState(t){}},Jo.formAssociated=!0,Jo);y([S({reflect:!0})],Me.prototype,"name",void 0);y([S({type:Boolean,reflect:!0})],Me.prototype,"disabled",void 0);y([S({type:Boolean,reflect:!0})],Me.prototype,"required",void 0);y([S({attribute:"custom-error",reflect:!0})],Me.prototype,"customError",void 0);y([S({attribute:!1,state:!0})],Me.prototype,"valueHasChanged",void 0);y([S({attribute:!1,state:!0})],Me.prototype,"hasInteracted",void 0);function Rr(){return{checkValidity(e){const t=e.input,o={message:"",isValid:!0,invalidKeys:[]};if(!t)return o;let i=!0;if("checkValidity"in t&&typeof t.checkValidity=="function"&&(i=t.checkValidity()),i)return o;if(o.isValid=!1,"validationMessage"in t&&typeof t.validationMessage=="string"&&(o.message=t.validationMessage),!("validity"in t)||!t.validity)return o.invalidKeys.push("customError"),o;for(const n of Object.keys(t.validity)){if(n==="valid")continue;const s=n;t.validity[s]&&o.invalidKeys.push(s)}return o}}}function is(e={}){let{validationElement:t,validationProperty:o}=e;!t&&typeof document<"u"&&(t=Object.assign(document.createElement("input"),{required:!0})),o||(o="value");const i={observedAttributes:["required"],message:t?.validationMessage??"Please fill out this field.",checkValidity(n){const s={message:"",isValid:!0,invalidKeys:[]};if(!n.required)return s;const r=n[o];return(r==null||r===!1||r==="")&&(s.isValid=!1,s.message=typeof i.message=="function"?i.message(n):i.message??"",s.invalidKeys.push("valueMissing")),s}};return i}function R1(){return X`
        <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" viewBox="0 0 640 640">
            <path
                fill="currentColor"
                d="M557.5 192L534.9 214.6L278.9 470.6C266.4 483.1 246.1 483.1 233.6 470.6L105.6 342.6L83 320L128.3 274.7C129.6 276 172.3 318.7 256.3 402.7L489.7 169.3L512.3 146.7L557.6 192z"
            />
        </svg>
    `}function I1(){return X`
        <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" viewBox="0 0 640 640">
            <path fill="currentColor" d="M96 352V288H544V352H96z" />
        </svg>
    `}var D1=[dt`
    @layer pk-component {
        .control {
            display: inline-flex;
            flex-shrink: 0;
            align-items: center;
            justify-content: center;
            position: relative;
            box-sizing: border-box;
            width: var(--pk-checkbox-size);
            height: var(--pk-checkbox-size);
            border: 1px solid var(--pk-checkbox-border-color, #c0cbd9);
            border-radius: var(--pk-radius-sm);
            background: var(--pk-color-white);
            cursor: pointer;
            transition: border-color 0.12s ease, box-shadow 0.12s ease;
        }

        :host([disabled]) .control {
            cursor: not-allowed;
        }

        .input:focus-visible + .control {
            border-color: var(--pk-color-sky-600);
            box-shadow: 0 0 0 1px var(--pk-color-sky-600), 0 0 4px 0 hsl(from var(--pk-color-sky-600) h s l / 0.7);
        }

        :host([invalid]) .control,
        .input[aria-invalid='true'] + .control {
            border-color: var(--pk-color-rose-600);
        }

        :host([invalid]) .input:focus-visible + .control,
        .input[aria-invalid='true']:focus-visible + .control {
            border-color: var(--pk-color-rose-600);
            box-shadow: 0 0 0 1px var(--pk-color-rose-600), 0 0 4px 0 hsl(from var(--pk-color-rose-600) h s l / 0.7);
        }

        .indicator {
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--pk-color-gray-900);
        }

        .icon-check,
        .icon-indeterminate {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            pointer-events: none;
        }

        .icon-check svg {
            width: 14px;
            height: 14px;
            transform: translateY(1px) scale(1.2);
        }

        .icon-indeterminate svg {
            width: 12px;
            height: 12px;
        }

        :host([checked]) .icon-check,
        .input:checked + .control .icon-check {
            opacity: 1;
        }

        :host([indeterminate]) .icon-check,
        .input:indeterminate + .control .icon-check {
            opacity: 0;
        }

        :host([indeterminate]) .icon-indeterminate,
        .input:indeterminate + .control .icon-indeterminate {
            opacity: 1;
        }
    }
`,dt`
    @layer pk-component {
        :host {
            display: inline-flex;
            vertical-align: middle;
            /* Hit target is the content-sized .root label (Craft checkbox-select), not the host. */
            cursor: default;
            font-family: var(--pk-font-family);
            font-size: var(--pk-font-size-base);
            line-height: var(--pk-line-height);
        }

        :host([disabled]) {
            cursor: not-allowed;
            opacity: 0.5;
        }

        .root {
            display: inline-flex;
            flex-shrink: 0;
            align-items: center;
            justify-content: flex-start;
            gap: var(--pk-control-label-gap);
            /* Content-sized like Craft's <label> beside the checkbox — not full-row. */
            width: fit-content;
            max-width: 100%;
            margin: 0;
            min-height: 0;
            cursor: pointer;
            user-select: none;
            position: relative;
        }

        :host([disabled]) .root {
            cursor: not-allowed;
        }

        .root--with-hint {
            align-items: flex-start;
        }

        .input {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
            opacity: 0;
            appearance: none;
        }

        .text {
            display: flex;
            flex-direction: column;
            gap: 0.125rem;
            min-width: 0;
        }

        .label {
            line-height: max(1rem, var(--pk-checkbox-size));
            /* Match form-control / Craft body labels (gray-700), not gray-900. */
            color: var(--pk-color-gray-700);
            cursor: pointer;
        }

        :host([disabled]) .label {
            cursor: not-allowed;
        }

        :host(.all-option) .label {
            font-weight: 700;
        }

        .hint {
            margin: 0;
            color: var(--pk-color-gray-500);
            font-size: var(--pk-font-size-sm);
            line-height: var(--pk-line-height);
        }

        .hint:empty {
            display: none;
        }
    }
`],yo,ne=(yo=class extends Me{constructor(...t){super(...t),this.assumeInteractionOn=["change"],this.hasSlotController=new Zi(this,"hint"),this.checked=!1,this.indeterminate=!1,this.disabled=!1,this.invalid=!1,this.checkboxValue="on",this.defaultChecked=!1,this.ariaLabel=null,this.hint="",this.withHint=!1,this.hasDefaultSlotContent=!1}static get validators(){return[...super.validators,is({validationProperty:"checked"})]}get validationTarget(){return this.input}syncFormValue(){this.setFormValue(this.checked?this.checkboxValue:null,this.checked?"on":"off")}resetToDefaultValue(){this.checked=this.defaultChecked,this.indeterminate=!1}restoreFormState(t){t==="on"||t===this.checkboxValue?this.checked=!0:this.checked=!1}updated(t){if(!this.input){super.updated(t);return}(t.has("indeterminate")||t.has("checked"))&&(this.input.indeterminate=this.indeterminate,this.input.checked=this.checked),super.updated(t)}defaultSlotChanged(t){const o=t.target;this.hasDefaultSlotContent=o.assignedNodes({flatten:!0}).some(i=>i.nodeType===Node.TEXT_NODE?i.textContent?.trim():i.nodeType===Node.ELEMENT_NODE)}handleChange(t){const o=t.target;this.checked=o.checked,this.indeterminate=!1,this.dispatchEvent(new CustomEvent("pk-change",{detail:{checked:this.checked},bubbles:!0,composed:!0})),this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}render(){const t=this.hasDefaultSlotContent,o=!!this.hint||this.hasSlotController.test("hint",this.withHint);return X`
            <label
                part="base"
                class=${Ce({root:!0,"root--with-hint":o})}
            >
                <input
                    part="input"
                    class="input"
                    type="checkbox"
                    .checked=${this.checked}
                    ?disabled=${this.disabled}
                    ?required=${this.required}
                    name=${this.name??j}
                    value=${this.checkboxValue}
                    aria-labelledby=${t?"label":j}
                    aria-describedby=${o?"hint":j}
                    aria-label=${t?j:this.ariaLabel??j}
                    aria-invalid=${this.invalid?"true":j}
                    @change=${this.handleChange}
                />
                <span part="control" class="control">
                    <span part="checked-icon" class="icon-check">${R1()}</span>
                    <span part="indeterminate-icon" class="icon-indeterminate">${I1()}</span>
                </span>
                ${t||o?X`
                        <span class="text">
                            ${t?X`
                                    <span part="label" class="label" id="label">
                                        <slot @slotchange=${this.defaultSlotChanged}></slot>
                                    </span>
                                `:X`<slot @slotchange=${this.defaultSlotChanged} hidden></slot>`}
                            ${o?X`
                                    <span part="hint" class="hint" id="hint">
                                        <slot name="hint">${this.hint}</slot>
                                    </span>
                                `:j}
                        </span>
                    `:X`<slot @slotchange=${this.defaultSlotChanged} hidden></slot>`}
            </label>
        `}},yo.shadowRootOptions={mode:"open",delegatesFocus:!0},yo.styles=D1,yo);y([S({type:Boolean,reflect:!0})],ne.prototype,"checked",void 0);y([S({type:Boolean,reflect:!0})],ne.prototype,"indeterminate",void 0);y([S({type:Boolean,reflect:!0})],ne.prototype,"disabled",void 0);y([S({type:Boolean,reflect:!0})],ne.prototype,"invalid",void 0);y([S()],ne.prototype,"checkboxValue",void 0);y([S({attribute:"default-checked",type:Boolean})],ne.prototype,"defaultChecked",void 0);y([S({attribute:"aria-label"})],ne.prototype,"ariaLabel",void 0);y([S()],ne.prototype,"hint",void 0);y([S({type:Boolean,attribute:"with-hint"})],ne.prototype,"withHint",void 0);y([Qt(".input")],ne.prototype,"input",void 0);y([se()],ne.prototype,"hasDefaultSlotContent",void 0);ne=y([re("pk-checkbox")],ne);var F1=class extends Event{constructor(){super("pk-clear",{bubbles:!0,cancelable:!1,composed:!0})}};function Ir(e,t){return t||(e.getAttribute("hint")??"")}function On(e,t,o=!1){return!!t||e("instructions",o)||e("hint")}/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const N1=e=>e.strings===void 0,j1={},B1=(e,t=j1)=>e._$AH=t;/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const tu=xr(class extends _r{constructor(e){if(super(e),e.type!==Ze.PROPERTY&&e.type!==Ze.ATTRIBUTE&&e.type!==Ze.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!N1(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===ue||t===j)return t;const o=e.element,i=e.name;if(e.type===Ze.PROPERTY){if(t===o[i])return ue}else if(e.type===Ze.BOOLEAN_ATTRIBUTE){if(!!t===o.hasAttribute(i))return ue}else if(e.type===Ze.ATTRIBUTE&&o.getAttribute(i)===t+"")return ue;return B1(e),t}});var U1=new Set(["button","submit","reset","checkbox","radio","file","image","hidden"]),H1="pk-implicit-submit",V1=(e,t)=>{if(e.key!=="Enter"||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return!1;const o=(t||"text").toLowerCase();return!U1.has(o)},q1=e=>{const t=e.closest?.("pk-dialog");if(t){const i=t.querySelector("form");if(i)return i}const o=e.form;return o&&o.id==="main"?e.closest?.("form")!==o?e.closest("form"):null:o},K1=(e,t,o)=>{if(e.disabled||e.readonly||!V1(t,o))return!1;const i=q1(e);return!i||i.id==="main"?!1:(t.preventDefault(),t.stopPropagation(),i.dispatchEvent(new CustomEvent(H1,{bubbles:!1,cancelable:!0})),!0)},W1=dt`
    @layer pk-component {
        :host {
            display: block;
            width: 100%;
            font-family: var(--pk-font-family);
            font-size: var(--pk-font-size-base);
            line-height: var(--pk-line-height);
        }

        :host([data-pk-group-orientation]) {
            display: flex;
            flex-direction: column;
            width: auto;
            flex: 0 1 auto;
            align-self: stretch;
        }

        :host([data-pk-group-orientation]) .form-control {
            gap: 0;
            height: 100%;
        }

        :host([data-pk-group-orientation]) .form-control__input {
            min-height: var(--pk-btn-height-default);
            height: 100%;
        }

        :host([data-pk-group-orientation]) .form-control__start,
        :host([data-pk-group-orientation]) .form-control__end {
            display: none;
        }

        :host([data-pk-group-orientation]) .form-control__input {
            width: 100%;
        }

        :host([data-pk-group-orientation]) .input {
            width: 100%;
        }

        :host([data-pk-group-orientation]) .input {
            min-height: var(--pk-btn-height-default);
            height: 100%;
        }

        :host([data-pk-group-orientation='vertical']) {
            width: 100%;
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-join]:not([data-pk-group-divider])) {
            margin-inline-start: var(--pk-bg-horizontal-indent-outlined, 0);
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-join]:not([data-pk-group-divider])) {
            margin-block-start: var(--pk-bg-vertical-indent-outlined, 0);
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-divider][data-pk-group-join]) {
            margin-inline-start: var(--pk-bg-horizontal-indent-outlined, 0);
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-divider][data-pk-group-join]) {
            margin-block-start: var(--pk-bg-vertical-indent-outlined, 0);
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-divider]) .form-control__input {
            border-left-width: 1px;
            border-left-style: solid;
            border-left-color: var(--pk-btn-group-divider-color-outline, var(--pk-input-border-color));
            box-shadow: none;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-divider]) .form-control__input {
            border-top-width: 1px;
            border-top-style: solid;
            border-top-color: var(--pk-btn-group-divider-color-outline, var(--pk-input-border-color));
            box-shadow: none;
        }

        :host([data-pk-group-divider]) .form-control__input:focus-within,
        :host([data-pk-group-divider][data-state='focus-visible']) .form-control__input {
            box-shadow: var(--pk-input-focus-shadow);
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-divider]) .form-control__input:focus-within,
        :host([data-pk-group-orientation='vertical'][data-pk-group-divider][data-state='focus-visible']) .form-control__input {
            box-shadow: var(--pk-input-focus-shadow);
        }

        /* Chrome lives on the flex shell (part=base) so slot=start/end adornments sit
         * inside the border — same visual contract as pk-input-group / v1 InputGroup.
         * Height is content-sized (v1): padding-block + --pk-input-control-line-height + border.
         */
        .form-control__input {
            align-items: center;
            gap: 6px;
            padding-inline: 8px;
            border: var(--pk-input-border);
            border-radius: var(--pk-input-border-radius, var(--pk-radius-sm));
            background: var(--pk-input-bg);
            background-clip: padding-box;
            box-sizing: border-box;
            transition: border-color 0.12s ease, box-shadow 0.12s ease;
        }

        .form-control__start,
        .form-control__end {
            margin: 0;
            color: var(--pk-color-gray-400);
            line-height: 0;
        }

        .form-control__start ::slotted(*),
        .form-control__end ::slotted(*) {
            display: block;
            max-width: 1.25rem;
            max-height: 1.25rem;
        }

        .input {
            display: block;
            width: 100%;
            margin: 0;
            /* v1 Input default: py-1.5 + text-sm (14px / 1.25rem lh) → 34px with border. */
            padding-block: 6px;
            padding-inline: 0;
            border: 0;
            border-radius: 0;
            background: transparent;
            /* Craft CP body / field value text. */
            color: var(--pk-color-gray-700);
            font: inherit;
            line-height: var(--pk-input-control-line-height, 1.25rem);
            appearance: none;
            box-sizing: border-box;
            outline: none;
        }

        .form-control__input .input {
            flex: 1 1 auto;
            min-width: 0;
        }

        .input::placeholder {
            color: var(--pk-input-placeholder-color, var(--pk-color-gray-400));
        }

        /*
         * Craft text:focus-visible only sets box-shadow (--focus-ring); resting border stays.
         * Do not also set border-color — --pk-input-focus-shadow already includes 0 0 0 1px,
         * so border-color + that ring reads as a double focus treatment.
         */
        :host(:not([invalid]):not(:state(user-invalid))) .form-control__input:focus-within,
        :host([data-state='focus-visible']:not([invalid]):not(:state(user-invalid))) .form-control__input {
            box-shadow: var(--pk-input-focus-shadow);
        }

        .form-control__input:has(.input:disabled) {
            cursor: not-allowed;
            opacity: 0.5;
        }

        .input:disabled {
            cursor: not-allowed;
        }

        :host([invalid]) .form-control__input,
        :host(:state(user-invalid)) .form-control__input {
            border-color: var(--pk-color-rose-600);
        }

        /* Invalid + focus: rose ring (same token as select/combobox), not sky over rose border. */
        :host([invalid]) .form-control__input:focus-within,
        :host([invalid][data-state='focus-visible']) .form-control__input,
        :host(:state(user-invalid)) .form-control__input:focus-within {
            box-shadow: var(--pk-input-invalid-focus-shadow);
        }

        :host([size='xs']) .form-control__input {
            gap: 4px;
            padding-inline: 6px;
        }

        :host([size='xs']) .input {
            padding-block: 4px;
            font-size: 11px;
        }

        :host([size='sm']) .form-control__input {
            gap: 4px;
            padding-inline: 8px;
        }

        :host([size='sm']) .input {
            padding-block: 4px;
            font-size: 12px;
        }

        :host([size='lg']) .form-control__input {
            gap: 8px;
            padding-inline: 12px;
        }

        :host([size='lg']) .input {
            padding-block: 8px;
            font-size: var(--pk-font-size-base);
        }

        :host([size='xl']) .form-control__input {
            gap: 8px;
            padding-inline: 16px;
        }

        :host([size='xl']) .input {
            padding-block: 10px;
            font-size: 16px;
        }

        /*
         * Mono face + 0.9× optical size + line-height 1.5. The taller line-height
         * offsets the smaller face so padding + content height stays aligned with
         * stock inputs (1.25rem ≈ 1.5 × 12.6px). Scale the size's face, not
         * the parent em, so xs/sm/xl mono stay proportional.
         */
        :host([mono]) .input {
            font-family: var(--pk-input-mono-font-family);
            font-size: calc(var(--pk-font-size-base) * 0.9);
            line-height: var(--pk-input-mono-line-height, 1.5);
        }

        :host([mono][size='xs']) .input {
            font-size: calc(11px * 0.9);
        }

        :host([mono][size='sm']) .input {
            font-size: calc(12px * 0.9);
        }

        :host([mono][size='lg']) .input {
            font-size: calc(var(--pk-font-size-base) * 0.9);
        }

        :host([mono][size='xl']) .input {
            font-size: calc(16px * 0.9);
        }

        /* Editable-table cells (v1): flush into the row — no chrome border/radius.
         * Prefer reflected fit-cell (Lit property); data-editable-table-input is a legacy alias.
         * Fill host → form-control → input so the control spans the full td.
         */
        :host([fit-cell]),
        :host([data-editable-table-input]) {
            display: block;
            height: 100%;
            min-height: 100%;
            box-sizing: border-box;
        }

        :host([fit-cell]) .form-control,
        :host([data-editable-table-input]) .form-control {
            height: 100%;
            min-height: 100%;
            gap: 0;
        }

        :host([fit-cell]) .form-control__input,
        :host([data-editable-table-input]) .form-control__input {
            height: 100%;
            min-height: 100%;
            flex: 1 1 auto;
            padding-inline: 0;
            border: none;
            border-radius: 0;
            background: transparent;
            box-shadow: none;
        }

        :host([fit-cell]) .input,
        :host([data-editable-table-input]) .input {
            height: 100%;
            min-height: 100%;
        }

        :host([fit-cell]:not([invalid]):not(:state(user-invalid))) .form-control__input:focus-within,
        :host([fit-cell][data-state='focus-visible']:not([invalid]):not(:state(user-invalid))) .form-control__input,
        :host([data-editable-table-input]:not([invalid]):not(:state(user-invalid))) .form-control__input:focus-within,
        :host([data-editable-table-input][data-state='focus-visible']:not([invalid]):not(:state(user-invalid))) .form-control__input {
            border: none;
            box-shadow: inset 0 0 0 1px var(--pk-color-gray-200);
        }

        :host([fit-cell][invalid]) .form-control__input,
        :host([fit-cell]:state(user-invalid)) .form-control__input,
        :host([data-editable-table-input][invalid]) .form-control__input,
        :host([data-editable-table-input]:state(user-invalid)) .form-control__input {
            border: none;
            box-shadow: inset 0 0 0 1px var(--pk-color-rose-600);
        }

        :host([fit-cell][invalid]) .form-control__input:focus-within,
        :host([fit-cell][invalid][data-state='focus-visible']) .form-control__input,
        :host([fit-cell]:state(user-invalid)) .form-control__input:focus-within,
        :host([data-editable-table-input][invalid]) .form-control__input:focus-within,
        :host([data-editable-table-input][invalid][data-state='focus-visible']) .form-control__input,
        :host([data-editable-table-input]:state(user-invalid)) .form-control__input:focus-within {
            border: none;
            box-shadow: inset 0 0 0 1px var(--pk-color-rose-600);
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-join]:not([data-pk-group-divider])) .form-control__input {
            border-left-width: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-join]:not([data-pk-group-divider])) .form-control__input {
            border-top-width: 0;
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-divider]) .form-control__input {
            border-left-width: 1px;
            border-left-style: solid;
            border-left-color: var(--pk-btn-group-divider-color-outline, var(--pk-input-border-color));
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-divider]) .form-control__input {
            border-top-width: 1px;
            border-top-style: solid;
            border-top-color: var(--pk-btn-group-divider-color-outline, var(--pk-input-border-color));
        }

        :host([data-pk-group-orientation='horizontal'][data-pk-group-internal-trail]) .form-control__input {
            border-right-width: 0;
        }

        :host([data-pk-group-orientation='vertical'][data-pk-group-internal-trail]) .form-control__input {
            border-bottom-width: 0;
        }

        .clear-button {
            position: absolute;
            inset-inline-end: 6px;
            inset-block-start: 50%;
            translate: 0 -50%;
        }

        .form-control__input:has(.clear-button) .input {
            padding-inline-end: 20px;
        }
    }
`,Zo,kt=(Zo=class extends Me{constructor(...t){super(...t),this.assumeInteractionOn=["blur","input"],this.hasSlotController=new Zi(this,"instructions","hint","label","start","end"),this.inputId=Tn("pk-input"),this.type="text",this._value=null,this.defaultValue=null,this.size="default",this.label="",this.instructions="",this.withClear=!1,this.placeholder="",this.readonly=!1,this.invalid=!1,this.fitCell=!1,this.mono=!1,this.autofocus=!1,this.withLabel=!1,this.withInstructions=!1}static get validators(){return[...super.validators,Rr(),is()]}get value(){return this.valueHasChanged?this._value??"":this._value??this.defaultValue??""}set value(t){const o=t??"";this._value!==o&&(this.valueHasChanged=!0,this._value=o)}connectedCallback(){this.instructions=Ir(this,this.instructions),this.hasAttribute("with-hint")&&(this.withInstructions=!0),super.connectedCallback()}syncFormValue(){this.setValue(this.value||"")}resetToDefaultValue(){this.valueHasChanged=!1,this._value=null}restoreFormState(t){typeof t=="string"&&(this.value=t)}formResetCallback(){this.valueHasChanged=!1,this._value=null,this.input&&(this.input.value=this.defaultValue??""),super.formResetCallback()}updated(t){(t.has("value")||t.has("defaultValue"))&&this.setState("blank",!this.value),super.updated(t)}syncStandaloneAria(){if(!this.input)return;const t=!!this.label||this.hasSlotController.test("label",this.withLabel),o=On((i,n)=>this.hasSlotController.test(i,n),this.instructions,this.withInstructions);Bd({control:this.input,labelId:`${this.inputId}-label`,instructionsId:`${this.inputId}-instructions`,hasLabel:t,hasInstructions:o,required:this.required,invalid:this.invalid||!this.internals.validity.valid})}hasLabelContent(){return!!this.label||this.hasSlotController.test("label",this.withLabel)}hasInstructionsContent(){return On((t,o)=>this.hasSlotController.test(t,o),this.instructions,this.withInstructions)}focus(t){this.input?.focus(t)}blur(){this.input?.blur()}select(){this.input?.select()}handleInput(){this.value=this.input.value,this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0}))}handleChange(t){this.value=this.input.value,t.stopPropagation(),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}handleKeyDown(t){K1(this,t,this.type)}handleClearClick(t){t.preventDefault(),this.value!==""&&(this.value="",this.dispatchEvent(new F1),this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0})),this.input.focus())}render(){const t=this.hasLabelContent(),o=this.hasInstructionsContent(),i=this.withClear&&!this.disabled&&!this.readonly&&this.value.length>0,n=this.hasSlotController.test("start"),s=this.hasSlotController.test("end");return X`
            <div part="form-control" class="form-control">
                ${t||o?X`
                        <div part="header" class="form-control__header">
                            ${t?X`
                                    <label
                                        part="label"
                                        class="form-control__label"
                                        id=${`${this.inputId}-label`}
                                        for=${`${this.inputId}-control`}
                                    >
                                        <slot name="label">${this.label}</slot>
                                    </label>
                                `:j}

                            ${o?X`
                                    <p
                                        part="instructions"
                                        class="form-control__instructions"
                                        id=${`${this.inputId}-instructions`}
                                    >
                                        <slot name="instructions">${this.instructions}</slot>
                                        <slot name="hint"></slot>
                                    </p>
                                `:j}
                        </div>
                    `:j}

                <div part="base" class="form-control__input">
                    ${n?X`
                            <span part="start" class="form-control__start">
                                <slot name="start"></slot>
                            </span>
                        `:X`<slot name="start" hidden></slot>`}

                    <input
                        part="input"
                        class="input"
                        id=${t?`${this.inputId}-control`:j}
                        type=${this.type}
                        .value=${tu(this.value)}
                        placeholder=${this.placeholder||j}
                        pattern=${Ie(this.pattern)}
                        minlength=${Ie(this.minlength)}
                        maxlength=${Ie(this.maxlength)}
                        min=${Ie(this.min)}
                        max=${Ie(this.max)}
                        step=${Ie(this.step)}
                        autocomplete=${Ie(this.autocomplete)}
                        ?disabled=${this.disabled}
                        ?readonly=${this.readonly}
                        ?required=${this.required}
                        ?autofocus=${this.autofocus}
                        @input=${this.handleInput}
                        @change=${this.handleChange}
                        @keydown=${this.handleKeyDown}
                        @focus=${()=>this.dispatchEvent(new Event("focus",{bubbles:!0,composed:!0}))}
                        @blur=${()=>this.dispatchEvent(new Event("blur",{bubbles:!0,composed:!0}))}
                    />

                    ${i?X`
                            <button
                                part="clear-button"
                                class="icon-button clear-button"
                                type="button"
                                tabindex="-1"
                                aria-label="Clear"
                                @click=${this.handleClearClick}
                            >
                                <slot name="clear-icon">×</slot>
                            </button>
                        `:j}

                    ${s?X`
                            <span part="end" class="form-control__end">
                                <slot name="end"></slot>
                            </span>
                        `:X`<slot name="end" hidden></slot>`}
                </div>
            </div>
        `}},Zo.styles=[Sr,vr(),dc(".input","var(--pk-input-border-radius, var(--pk-radius-sm))"),uc(".input"),W1],Zo);y([Qt("input")],kt.prototype,"input",void 0);y([S({reflect:!0})],kt.prototype,"type",void 0);y([se()],kt.prototype,"value",null);y([S({attribute:"value",reflect:!0})],kt.prototype,"defaultValue",void 0);y([S({reflect:!0})],kt.prototype,"size",void 0);y([S()],kt.prototype,"label",void 0);y([S()],kt.prototype,"instructions",void 0);y([S({attribute:"with-clear",type:Boolean})],kt.prototype,"withClear",void 0);y([S()],kt.prototype,"placeholder",void 0);y([S({type:Boolean,reflect:!0})],kt.prototype,"readonly",void 0);y([S({type:Boolean,reflect:!0})],kt.prototype,"invalid",void 0);y([S({type:Boolean,reflect:!0,attribute:"fit-cell"})],kt.prototype,"fitCell",void 0);y([S({type:Boolean,reflect:!0})],kt.prototype,"mono",void 0);y([S()],kt.prototype,"pattern",void 0);y([S({type:Number})],kt.prototype,"minlength",void 0);y([S({type:Number})],kt.prototype,"maxlength",void 0);y([S()],kt.prototype,"min",void 0);y([S()],kt.prototype,"max",void 0);y([S()],kt.prototype,"step",void 0);y([S()],kt.prototype,"autocomplete",void 0);y([S({type:Boolean,reflect:!0})],kt.prototype,"autofocus",void 0);y([S({attribute:"with-label",type:Boolean})],kt.prototype,"withLabel",void 0);y([S({attribute:"with-instructions",type:Boolean})],kt.prototype,"withInstructions",void 0);kt=y([re("pk-input")],kt);var Po=Yi({name:"PkInput",tagName:"pk-input"});function eu(e){return!!e.detail?.checked}var G1=dt`
    @layer pk-component {
        :host {
            display: inline-flex;
            vertical-align: middle;
            font-family: var(--pk-font-family);
            font-size: var(--pk-font-size-sm);
            line-height: var(--pk-line-height);
            --pk-lightswitch-border-color: var(--pk-color-slate-800);
            --pk-lightswitch-track-off: var(--pk-color-gray-200);
            --pk-lightswitch-track-on: var(--pk-color-teal-550);
            --pk-lightswitch-track-on-border: var(--pk-color-teal-550-border);
            --pk-lightswitch-focus-shadow: 0 0 0 1px #fff, 0 0 0 3px var(--pk-color-sky-600),
                0 0 6px 1px hsl(from var(--pk-color-sky-600) h s l / 0.8);
            --pk-lightswitch-invalid-shadow: 0 0 0 1px #fff, 0 0 0 2.5px var(--pk-color-rose-600);
            --pk-lightswitch-invalid-focus-shadow: 0 0 0 1px #fff, 0 0 0 3px var(--pk-color-rose-600),
                0 0 6px 1px hsl(from var(--pk-color-rose-600) h s l / 0.8);
        }

        :host([disabled]) {
            cursor: not-allowed;
        }

        .base {
            display: inline-flex;
            align-items: flex-start;
            gap: 0.5rem;
        }

        :host([disabled]) .base {
            opacity: 0.5;
        }

        .content {
            min-width: 0;
            cursor: pointer;
            user-select: none;
        }

        :host([disabled]) .content {
            cursor: not-allowed;
        }

        .label {
            display: block;
            /* Match checkbox / radio option labels (gray-700), not gray-900. */
            color: var(--pk-color-gray-700);
            line-height: 1rem;
        }

        .label:empty {
            display: none;
        }

        .instructions:empty,
        .hint:empty {
            display: none;
        }

        .switch {
            display: inline-flex;
            flex-shrink: 0;
            align-items: center;
            margin: 0;
            padding: 0;
            border: 0;
            border-radius: 11px;
            background: var(--pk-lightswitch-track-off, #d8dee7);
            box-shadow: inset 0 0 0 1px var(--pk-lightswitch-border-color, #667c92);
            cursor: pointer;
            user-select: none;
            appearance: none;
            transition: background-color 0.15s ease, box-shadow 0.15s ease;
        }

        .switch:focus {
            outline: none;
        }

        .switch:focus-visible {
            box-shadow: var(--pk-lightswitch-focus-shadow);
        }

        .switch[aria-checked='true'] {
            background: var(--pk-lightswitch-track-on, #0f9d8a);
            box-shadow: inset 0 0 0 1px var(--pk-lightswitch-track-on-border, #007d6f);
        }

        .switch[aria-checked='true']:focus-visible {
            box-shadow: var(--pk-lightswitch-focus-shadow);
        }

        :host([invalid]) .switch,
        :host(:state(user-invalid)) .switch,
        .switch[aria-invalid='true'] {
            box-shadow: var(--pk-lightswitch-invalid-shadow);
        }

        :host([invalid]) .switch[aria-checked='true'],
        :host(:state(user-invalid)) .switch[aria-checked='true'],
        .switch[aria-invalid='true'][aria-checked='true'] {
            background: var(--pk-lightswitch-track-on);
        }

        :host([invalid]) .switch:focus-visible,
        :host(:state(user-invalid)) .switch:focus-visible,
        .switch[aria-invalid='true']:focus-visible {
            box-shadow: var(--pk-lightswitch-invalid-focus-shadow);
        }

        .switch:disabled {
            cursor: not-allowed;
        }

        :host([size='default']) .switch {
            width: 34px;
            height: 22px;
        }

        :host([size='sm']) .switch {
            width: 28px;
            height: 18px;
            border-radius: 9px;
        }

        :host([size='xs']) .switch {
            width: 24px;
            height: 16px;
            border-radius: 8px;
        }

        :host([size='xxs']) .switch {
            width: 24px;
            height: 14px;
            border-radius: 7px;
        }

        .thumb {
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: var(--pk-color-white, #fff);
            box-shadow: inset 0 0 0 1px var(--pk-lightswitch-border-color, #667c92);
            pointer-events: none;
            transition: transform 0.15s ease, box-shadow 0.15s ease;
        }

        :host([size='default']) .thumb {
            width: 18px;
            height: 18px;
            transform: translateX(2px);
        }

        :host([size='default']) .switch[aria-checked='true'] .thumb {
            transform: translateX(calc(100% - 4px));
            box-shadow: inset 0 0 0 1px var(--pk-lightswitch-track-on-border);
        }

        :host([size='sm']) .thumb {
            width: 14px;
            height: 14px;
            transform: translateX(2px);
        }

        :host([size='sm']) .switch[aria-checked='true'] .thumb {
            transform: translateX(calc(100% - 2px));
            box-shadow: inset 0 0 0 1px var(--pk-lightswitch-track-on-border);
        }

        :host([size='xs']) .thumb {
            width: 12px;
            height: 12px;
            transform: translateX(2px);
        }

        :host([size='xs']) .switch[aria-checked='true'] .thumb {
            transform: translateX(calc(100% - 2px));
            box-shadow: inset 0 0 0 1px var(--pk-lightswitch-track-on-border);
        }

        :host([size='xxs']) .thumb {
            width: 10px;
            height: 10px;
            transform: translateX(2px);
        }

        :host([size='xxs']) .switch[aria-checked='true'] .thumb {
            transform: translateX(12px);
            box-shadow: inset 0 0 0 1px var(--pk-lightswitch-track-on-border, #007d6f);
        }

        .thumb svg {
            width: 14px;
            height: 14px;
            color: var(--pk-lightswitch-track-on);
            opacity: 0;
            transform: translateY(1px);
            transition: opacity 0.15s ease;
        }

        .switch[aria-checked='true'] .thumb svg {
            opacity: 1;
        }

        :host([size='sm']) .thumb svg {
            width: 10px;
            height: 10px;
        }

        :host([size='xs']) .thumb svg,
        :host([size='xxs']) .thumb svg {
            display: none;
        }

        .input {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
            opacity: 0;
        }
    }
`,Y1=X`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
        <path fill="currentColor" d="M557.5 192L534.9 214.6L278.9 470.6C266.4 483.1 246.1 483.1 233.6 470.6L105.6 342.6L83 320L128.3 274.7C129.6 276 172.3 318.7 256.3 402.7L489.7 169.3L512.3 146.7L557.6 192z" />
    </svg>
`,ko,be=(ko=class extends Me{constructor(...t){super(...t),this.assumeInteractionOn=["change"],this.hasSlotController=new Zi(this,"instructions","hint"),this.checked=!1,this.defaultChecked=!1,this.invalid=!1,this.size="default",this.value="on",this.label="",this.instructions=""}static get validators(){return[...super.validators,Rr(),is({validationProperty:"checked"})]}connectedCallback(){this.instructions=Ir(this,this.instructions),super.connectedCallback()}get validationTarget(){return this.input}syncFormValue(){this.setFormValue(this.checked?this.value:null,this.checked?"on":"off")}resetToDefaultValue(){this.checked=this.defaultChecked}restoreFormState(t){t==="on"||t===this.value?this.checked=!0:this.checked=!1}updated(t){this.input&&t.has("checked")&&(this.input.checked=this.checked),super.updated(t)}click(){this.switchElement?.click()}focus(t){this.switchElement?.focus(t)}blur(){this.switchElement?.blur()}toggle(){this.disabled||(this.checked=!this.checked,this.emitCheckedChange())}handleKeyDown(t){const o=this.matches(":dir(rtl)");if(t.key===" "||t.key==="Enter"){t.preventDefault(),this.toggle();return}if(t.key==="ArrowLeft"){t.preventDefault(),this.checked=o,this.emitCheckedChange();return}t.key==="ArrowRight"&&(t.preventDefault(),this.checked=!o,this.emitCheckedChange())}emitCheckedChange(){this.hasInteracted=!0,this.dispatchEvent(new CustomEvent("pk-change",{detail:{checked:this.checked},bubbles:!0,composed:!0})),this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}handleLabelClick(t){this.disabled||t.target===this.switchElement||this.toggle()}hasLabelContent(){if(this.label)return!0;const t=this.shadowRoot?.querySelector("slot:not([name])");return t?t.assignedNodes({flatten:!0}).some(o=>o.nodeType===Node.TEXT_NODE?!!o.textContent?.trim():o.nodeType===Node.ELEMENT_NODE):!1}render(){const t=On((i,n)=>this.hasSlotController.test(i,n),this.instructions),o=this.hasLabelContent();return X`
            <div part="base" class="base">
                <button
                    part="switch"
                    class="switch"
                    type="button"
                    role="switch"
                    ?disabled=${this.disabled}
                    aria-checked=${this.checked?"true":"false"}
                    aria-invalid=${this.invalid?"true":j}
                    aria-describedby=${t?"instructions":j}
                    aria-labelledby=${o?"label":j}
                    @click=${this.toggle}
                    @keydown=${this.handleKeyDown}
                >
                    <span part="thumb" class="thumb">${Y1}</span>
                </button>
                <input
                    part="input"
                    class="input"
                    type="checkbox"
                    tabindex="-1"
                    .checked=${this.checked}
                    ?disabled=${this.disabled}
                    ?required=${this.required}
                    value=${this.value}
                    aria-invalid=${this.invalid?"true":j}
                    @change=${i=>i.stopPropagation()}
                />
                ${o||t?X`
                        <div class="content" @click=${this.handleLabelClick}>
                            ${o?X`
                                    <span part="label" class="label" id="label">
                                        <slot></slot>${this.label}
                                    </span>
                                `:j}
                            ${t?X`
                                    <span part="instructions" class="instructions form-control__instructions" id="instructions">
                                        <slot name="instructions">${this.instructions}</slot>
                                        <slot name="hint"></slot>
                                    </span>
                                `:j}
                        </div>
                    `:j}
            </div>
        `}},ko.shadowRootOptions={mode:"open",delegatesFocus:!0},ko.styles=[Sr,G1],ko);y([S({type:Boolean,reflect:!0})],be.prototype,"checked",void 0);y([S({attribute:"default-checked",type:Boolean})],be.prototype,"defaultChecked",void 0);y([S({type:Boolean,reflect:!0})],be.prototype,"invalid",void 0);y([S({reflect:!0})],be.prototype,"size",void 0);y([S()],be.prototype,"value",void 0);y([S()],be.prototype,"label",void 0);y([S()],be.prototype,"instructions",void 0);y([Qt(".input")],be.prototype,"input",void 0);y([Qt('[part="switch"]')],be.prototype,"switchElement",void 0);be=y([re("pk-lightswitch")],be);var X1=qe({name:"PkLightswitch",inheritAttrs:!1,props:{checked:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},required:{type:Boolean,default:!1},name:{type:String,default:void 0},value:{type:String,default:"on"},label:{type:String,default:void 0},instructions:{type:String,default:void 0},size:{type:String,default:void 0}},emits:{"update:checked":e=>typeof e=="boolean"},setup(e,{attrs:t,slots:o,emit:i}){const n=s=>{const r=t.onPkChange;r?.(s),i("update:checked",eu(s))};return()=>xo("pk-lightswitch",{...t,checked:e.checked,disabled:e.disabled||void 0,invalid:e.invalid||void 0,required:e.required||void 0,...e.name?{name:e.name}:{},value:e.value,...e.label?{label:e.label}:{},...e.instructions?{instructions:e.instructions}:{},...e.size?{size:e.size}:{},onPkChange:n},Kn(o))}}),J1=dt`
    @layer pk-component {
        :host {
            display: block;
            width: 100%;
            font-family: var(--pk-font-family);
            font-size: var(--pk-font-size-base);
            line-height: var(--pk-line-height);
        }

        .textarea {
            display: block;
            width: 100%;
            min-height: 5rem;
            margin: 0;
            padding: 7px 10px;
            border: var(--pk-input-border);
            border-radius: var(--pk-textarea-border-radius, var(--pk-radius-md));
            background: var(--pk-input-bg);
            background-clip: padding-box;
            /* Craft CP body / field value text. */
            color: var(--pk-color-gray-700);
            font: inherit;
            line-height: 1.4;
            resize: vertical;
            appearance: none;
            box-sizing: border-box;
            outline: none;
            transition: border-color 0.12s ease, box-shadow 0.12s ease;
        }

        .textarea::placeholder {
            color: var(--pk-input-placeholder-color, var(--pk-color-gray-400));
        }

        /* Craft: focus is box-shadow only — do not also flip border-color (double ring). */
        :host(:not([invalid]):not(:state(user-invalid))) .textarea:focus,
        :host(:not([invalid]):not(:state(user-invalid))) .textarea:focus-visible,
        :host([data-state='focus-visible']:not([invalid]):not(:state(user-invalid))) .textarea {
            box-shadow: var(--pk-input-focus-shadow);
        }

        .textarea:disabled {
            cursor: not-allowed;
            opacity: 0.5;
            background: var(--pk-color-gray-50);
        }

        :host([invalid]) .textarea,
        :host(:state(user-invalid)) .textarea {
            border-color: var(--pk-color-rose-600);
        }

        :host([invalid]) .textarea:focus,
        :host([invalid]) .textarea:focus-visible,
        :host([invalid][data-state='focus-visible']) .textarea,
        :host(:state(user-invalid)) .textarea:focus,
        :host(:state(user-invalid)) .textarea:focus-visible {
            box-shadow: var(--pk-input-invalid-focus-shadow);
        }

        /* Editable-table cells (v1): flush into the row and fill cell height.
         * Chain height through form-control — percentage on .textarea alone
         * doesn't resolve when the wrapper sizes to content (rows / min-height). */
        :host([fit-cell]),
        :host([data-editable-table-input]) {
            display: block;
            height: 100%;
            min-height: 100%;
            box-sizing: border-box;
            overflow: hidden;
        }

        :host([fit-cell]) .form-control,
        :host([data-editable-table-input]) .form-control {
            display: flex;
            flex-direction: column;
            height: 100%;
            min-height: 100%;
        }

        :host([fit-cell]) .textarea,
        :host([data-editable-table-input]) .textarea {
            flex: 1 1 auto;
            border: none;
            border-radius: 0;
            background: transparent;
            box-shadow: none;
            height: 100%;
            min-height: 0;
            max-height: 100%;
            /* Match text-cell inset (v1 py-1.5 / px-2). 0.5rem block padding +
             * line-height 1.4 overflows the 34px et cell and shows a scrollbar
             * even for empty / single-line notes. */
            padding: 0.375rem 0.5rem;
            line-height: 1.25;
            overflow-x: hidden;
            overflow-y: auto;
            resize: none;
        }

        :host([fit-cell]:not([invalid]):not(:state(user-invalid))) .textarea:focus,
        :host([fit-cell]:not([invalid]):not(:state(user-invalid))) .textarea:focus-visible,
        :host([fit-cell][data-state='focus-visible']:not([invalid]):not(:state(user-invalid))) .textarea,
        :host([data-editable-table-input]:not([invalid]):not(:state(user-invalid))) .textarea:focus,
        :host([data-editable-table-input]:not([invalid]):not(:state(user-invalid))) .textarea:focus-visible,
        :host([data-editable-table-input][data-state='focus-visible']:not([invalid]):not(:state(user-invalid))) .textarea {
            border: none;
            box-shadow: inset 0 0 0 1px var(--pk-color-gray-200);
        }

        :host([fit-cell][invalid]) .textarea,
        :host([fit-cell]:state(user-invalid)) .textarea,
        :host([fit-cell][invalid]) .textarea:focus,
        :host([fit-cell][invalid]) .textarea:focus-visible,
        :host([fit-cell]:state(user-invalid)) .textarea:focus,
        :host([fit-cell]:state(user-invalid)) .textarea:focus-visible,
        :host([data-editable-table-input][invalid]) .textarea,
        :host([data-editable-table-input]:state(user-invalid)) .textarea,
        :host([data-editable-table-input][invalid]) .textarea:focus,
        :host([data-editable-table-input][invalid]) .textarea:focus-visible,
        :host([data-editable-table-input]:state(user-invalid)) .textarea:focus,
        :host([data-editable-table-input]:state(user-invalid)) .textarea:focus-visible {
            border: none;
            box-shadow: inset 0 0 0 1px var(--pk-color-rose-600);
        }
    }
`,Qo,Ut=(Qo=class extends Me{constructor(...t){super(...t),this.assumeInteractionOn=["blur","input"],this.hasSlotController=new Zi(this,"instructions","hint","label"),this.controlId=Tn("pk-textarea"),this.placeholder="",this._value=null,this.defaultValue=null,this.size="default",this.label="",this.instructions="",this.readonly=!1,this.invalid=!1,this.fitCell=!1,this.withLabel=!1,this.withInstructions=!1}static get validators(){return[...super.validators,Rr(),is()]}get value(){return this.valueHasChanged?this._value??"":this._value??this.defaultValue??""}set value(t){const o=t??"";this._value!==o&&(this.valueHasChanged=!0,this._value=o)}connectedCallback(){this.instructions=Ir(this,this.instructions),this.hasAttribute("with-hint")&&(this.withInstructions=!0),super.connectedCallback()}syncFormValue(){this.setValue(this.value||"")}resetToDefaultValue(){this.valueHasChanged=!1,this._value=null}restoreFormState(t){typeof t=="string"&&(this.value=t)}formResetCallback(){this.valueHasChanged=!1,this._value=null,this.input&&(this.input.value=this.defaultValue??""),super.formResetCallback()}updated(t){(t.has("value")||t.has("defaultValue"))&&this.setState("blank",!this.value),super.updated(t)}syncStandaloneAria(){if(!this.input)return;const t=this.hasLabelContent(),o=this.hasInstructionsContent();Bd({control:this.input,labelId:`${this.controlId}-label`,instructionsId:`${this.controlId}-instructions`,hasLabel:t,hasInstructions:o,required:this.required,invalid:this.invalid||!this.internals.validity.valid})}hasLabelContent(){return!!this.label||this.hasSlotController.test("label",this.withLabel)}hasInstructionsContent(){return On((t,o)=>this.hasSlotController.test(t,o),this.instructions,this.withInstructions)}focus(t){this.input?.focus(t)}blur(){this.input?.blur()}handleInput(){this.value=this.input.value,this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0}))}handleChange(t){this.value=this.input.value,t.stopPropagation(),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}render(){const t=this.hasLabelContent(),o=this.hasInstructionsContent();return X`
            <div part="form-control" class="form-control">
                ${t?X`
                        <label
                            part="label"
                            class="form-control__label"
                            id=${`${this.controlId}-label`}
                            for=${`${this.controlId}-control`}
                        >
                            <slot name="label">${this.label}</slot>
                        </label>
                    `:j}

                ${o?X`
                        <p
                            part="instructions"
                            class="form-control__instructions"
                            id=${`${this.controlId}-instructions`}
                        >
                            <slot name="instructions">${this.instructions}</slot>
                            <slot name="hint"></slot>
                        </p>
                    `:j}

                <textarea
                    part="textarea"
                    class="textarea"
                    id=${t?`${this.controlId}-control`:j}
                    rows=${Ie(this.fitCell?this.rows??1:this.rows)}
                    .value=${tu(this.value)}
                    placeholder=${this.placeholder||j}
                    maxlength=${Ie(this.maxlength)}
                    ?disabled=${this.disabled}
                    ?readonly=${this.readonly}
                    ?required=${this.required}
                    @input=${this.handleInput}
                    @change=${this.handleChange}
                    @focus=${()=>this.dispatchEvent(new Event("focus",{bubbles:!0,composed:!0}))}
                    @blur=${()=>this.dispatchEvent(new Event("blur",{bubbles:!0,composed:!0}))}
                ></textarea>
            </div>
        `}},Qo.styles=[Sr,J1],Qo);y([Qt("textarea")],Ut.prototype,"input",void 0);y([S()],Ut.prototype,"placeholder",void 0);y([se()],Ut.prototype,"value",null);y([S({attribute:"value",reflect:!0})],Ut.prototype,"defaultValue",void 0);y([S({reflect:!0})],Ut.prototype,"size",void 0);y([S()],Ut.prototype,"label",void 0);y([S()],Ut.prototype,"instructions",void 0);y([S({type:Boolean,reflect:!0})],Ut.prototype,"readonly",void 0);y([S({type:Boolean,reflect:!0})],Ut.prototype,"invalid",void 0);y([S({type:Boolean,reflect:!0,attribute:"fit-cell"})],Ut.prototype,"fitCell",void 0);y([S({type:Number})],Ut.prototype,"rows",void 0);y([S({type:Number,attribute:"max-length"})],Ut.prototype,"maxlength",void 0);y([S({attribute:"with-label",type:Boolean})],Ut.prototype,"withLabel",void 0);y([S({attribute:"with-instructions",type:Boolean})],Ut.prototype,"withInstructions",void 0);Ut=y([re("pk-textarea")],Ut);var ws=Yi({name:"PkTextarea",tagName:"pk-textarea"}),Vi=new Set,Hs=null,Z1=new Set([" ","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","PageUp","PageDown","Home","End"]);function xs(e){for(const t of e.composedPath())if(t instanceof HTMLElement&&Vi.has(t))return!0;return!1}function Q1(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;const t=e.tagName;return t==="INPUT"||t==="TEXTAREA"||t==="SELECT"}function tg(){const e=document.body,t=e.style.overflow;e.style.setProperty("overflow","hidden","important");const o=s=>{xs(s)||s.preventDefault()},i=s=>{xs(s)||s.preventDefault()},n=s=>{Z1.has(s.key)&&(xs(s)||Q1(s.target)||s.preventDefault())};return window.addEventListener("wheel",o,{passive:!1,capture:!0}),window.addEventListener("touchmove",i,{passive:!1,capture:!0}),window.addEventListener("keydown",n,{capture:!0}),()=>{window.removeEventListener("wheel",o,{capture:!0}),window.removeEventListener("touchmove",i,{capture:!0}),window.removeEventListener("keydown",n,{capture:!0}),e.style.removeProperty("overflow"),t&&(e.style.overflow=t)}}function eg(e){Vi.add(e),Vi.size===1&&(document.documentElement.classList.add("pk-scroll-lock"),document.documentElement.style.setProperty("--pk-scroll-lock-size","0px"),Hs=tg())}function _s(e){Vi.delete(e),Vi.size===0&&(Hs?.(),Hs=null,document.documentElement.classList.remove("pk-scroll-lock"),document.documentElement.style.removeProperty("--pk-scroll-lock-size"),document.documentElement.style.removeProperty("--pk-scroll-lock-gutter"))}function Ro(e,t,o=500){return new Promise(i=>{const n=new AbortController,{signal:s}=n;if(e.classList.contains(t)){i();return}e.classList.add(t);let r=!1;const a=()=>{r||(r=!0,e.classList.remove(t),window.clearTimeout(l),i(),n.abort())};e.addEventListener("animationend",a,{once:!0,signal:s}),e.addEventListener("animationcancel",a,{once:!0,signal:s});const l=window.setTimeout(a,o);requestAnimationFrame(()=>{!r&&e.getAnimations().length===0&&a()})})}var og=".modal-shade, .modal",ig=e=>{const t=getComputedStyle(e);return t.display!=="none"&&t.visibility!=="hidden"&&Number.parseFloat(t.opacity||"1")>0};function Vs(e=document){const t=e.querySelectorAll(og);for(const o of t)if(o instanceof HTMLElement&&!o.closest("pk-dialog")&&ig(o))return!0;return!1}function ng(e,t={}){const o=t.getDocument?.()??document,i=t.root??o.body;let n=Vs(o);const s=()=>{const l=Vs(o);l!==n&&(n=l,e(l))},r=new MutationObserver(()=>{s()});r.observe(i,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class","style","hidden"]});const a=window.setInterval(s,250);return{disconnect:()=>{r.disconnect(),window.clearInterval(a)}}}var sg=dt`
    @layer pk-component {
        :host {
            /* Not display:contents — that flattens the trigger slot into flex parents
               (e.g. playground cards) and stretches pk-button full width, same class of
               bug as the dropdown host. Dialog host is display none/block, not contents. */
            display: inline-block;
            width: fit-content;
            max-width: 100%;
            align-self: flex-start;
            flex: none;
            vertical-align: middle;
        }

        /*
         * Controlled dialogs (no slot="trigger") — panel is top-layer / fixed while
         * yielding. An inline-block host still sizes to the open <dialog> box in some
         * engines and expands parents (Formie nested field cards grow a blank gap).
         *
         * Zero box ≠ gone from the tree: Tailwind space-y-* uses :not(:last-child) on
         * DOM siblings, so an in-tree host still steals last-child and margins the
         * previous sibling. Prefer flex/grid gap-* (skips out-of-flow children), or
         * mount overlays outside the spaced stack. True light-DOM portal would also fix it.
         */
        :host(:not([data-has-trigger])) {
            position: absolute;
            width: 0;
            height: 0;
            max-width: none;
            margin: 0;
            padding: 0;
            overflow: visible;
            vertical-align: unset;
        }

        .dialog {
            display: flex;
            flex-direction: column;
            width: min(100%, var(--pk-dialog-width, var(--pk-dialog-max-width, 32rem)));
            min-width: var(--pk-dialog-min-width, 0);
            /* Keep UA :modal inset (0) — that + margin:auto centers the panel. Do not
             * unset inset; it breaks centering (field edit landed top-left). */
            height: var(--pk-dialog-height, fit-content);
            min-height: var(--pk-dialog-min-height, 0);
            max-height: var(--pk-dialog-max-height, calc(100vh - 2rem));
            margin: auto;
            padding: 0;
            /* v1 DialogContent: no CSS border — edge is the 1px ring inside --pk-shadow-modal. */
            border: 0;
            border-radius: var(--pk-radius-lg);
            background: var(--pk-color-white);
            box-shadow: var(--pk-shadow-modal);
            color: var(--pk-color-gray-900);
            overflow: hidden;
            opacity: 1;
            transform: scale(1);
        }

        .dialog:focus,
        .dialog:focus-visible {
            outline: none;
        }

        .dialog:not([open]) {
            display: none;
        }

        .dialog--wide {
            --pk-dialog-max-width: 42rem;
        }

        /* motion only via animateWithClass — never auto-animate on [open] alone. */
        .dialog.show {
            animation: pk-dialog-in 0.15s ease;
        }

        .dialog.hide {
            animation: pk-dialog-out 0.15s ease forwards;
        }

        .dialog.pulse {
            animation: pk-dialog-pulse 0.25s ease;
        }

        @keyframes pk-dialog-in {
            from {
                opacity: 0;
                transform: scale(0.95);
            }

            to {
                opacity: 1;
                transform: scale(1);
            }
        }

        @keyframes pk-dialog-out {
            from {
                opacity: 1;
                transform: scale(1);
            }

            to {
                opacity: 0;
                transform: scale(0.95);
            }
        }

        @keyframes pk-dialog-pulse {
            0%, 100% {
                transform: scale(1);
            }

            50% {
                transform: scale(0.98);
            }
        }

        .dialog.show::backdrop {
            animation: pk-dialog-backdrop-in 0.15s ease;
        }

        .dialog.hide::backdrop {
            animation: pk-dialog-backdrop-in 0.15s ease reverse;
        }

        .dialog::backdrop {
            background: hsl(from var(--pk-color-gray-900) h s l / 0.2);
            opacity: 1;
        }

        @keyframes pk-dialog-backdrop-in {
            from {
                opacity: 0;
            }

            to {
                opacity: 1;
            }
        }

        .header {
            position: relative;
            display: flex;
            flex-shrink: 0;
            flex-direction: column;
            gap: 0.2rem;
            padding: 1rem;
            border-bottom: 1px solid var(--pk-color-gray-150);
            border-radius: var(--pk-radius-lg) var(--pk-radius-lg) 0 0;
            background: #f3f7fb;
            text-align: left;
        }

        .title {
            margin: 0;
            padding-inline-end: 2rem;
            font-size: 0.9375rem;
            font-weight: 600;
            line-height: 1.2;
            color: var(--pk-color-gray-900);
        }

        .description {
            margin: 0;
            padding-inline-end: 2rem;
            font-size: 0.75rem;
            font-weight: 400;
            line-height: 1.4;
            color: var(--pk-color-gray-500);
        }

        .close {
            --pk-dialog-close-focus-padding: 0.25rem;
            position: absolute;
            top: calc(1rem - var(--pk-dialog-close-focus-padding));
            right: calc(1rem - var(--pk-dialog-close-focus-padding));
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: calc(1.125rem + 2 * var(--pk-dialog-close-focus-padding));
            height: calc(1.125rem + 2 * var(--pk-dialog-close-focus-padding));
            margin: 0;
            padding: var(--pk-dialog-close-focus-padding);
            border: 0;
            border-radius: var(--pk-radius-sm);
            background: transparent;
            color: var(--pk-color-gray-600);
            cursor: pointer;
            line-height: 0;
            opacity: 0.7;
            transition: opacity 0.12s ease;
            box-sizing: border-box;
        }

        .close-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            line-height: 0;
        }

        .close-icon svg {
            display: block;
            width: 1.125rem;
            height: 1.125rem;
        }

        .close:hover {
            opacity: 1;
            background: transparent;
        }

        .close:focus-visible {
            opacity: 1;
            box-shadow: 0 0 0 2px var(--pk-color-gray-600);
        }

        .body {
            flex: 1 1 auto;
            min-height: 0;
            overflow: auto;
            padding: 0;
            /* v1 DialogContent inherited CP text defaults (14px / gray-700) — do not
             * downshift body copy to sm/gray-600 or slotted content reads smaller than v1. */
            font-size: var(--pk-font-size-base);
            line-height: 1.5;
            color: var(--pk-color-gray-700);
        }

        .body--padded {
            padding: 1rem;
        }

        .footer {
            display: flex;
            flex-shrink: 0;
            flex-direction: row;
            justify-content: flex-end;
            gap: 0.5rem;
            padding: 0.625rem 1rem;
            border-top: 1px solid var(--pk-color-gray-150);
            border-radius: 0 0 var(--pk-radius-lg) var(--pk-radius-lg);
            background: #e4edf6;
        }
    }
`,rg=Ji(Fd.xmark),ti,he=(ti=class extends Pe{constructor(...t){super(...t),this.open=!1,this.label="",this.description="",this.disablePointerDismissal=!1,this.withoutHeader=!1,this.withoutBodyPadding=!1,this.disableScrollLock=!1,this.size="default",this.triggerElement=null,this.previouslyFocused=null,this.yieldingToHostModal=!1,this.hostModalObserver=null,this.yieldBox=null,this.handleDocumentKeyDown=o=>{this.yieldingToHostModal||o.key==="Escape"&&this.open&&un(this)&&(o.preventDefault(),o.stopPropagation(),this.requestClose("escape"))},this.onHostModalPresenceChange=o=>{o?this.yieldToHostModal():this.restoreFromHostModal()},this.showing=!1,this.handleDialogCancel=o=>{o.preventDefault(),!this.dialogElement.classList.contains("hide")&&un(this)&&this.requestClose("escape")},this.handleDialogClick=o=>{o.composedPath().some(i=>i instanceof Element&&i.matches('[data-dialog="close"], [data-dialog-close]'))&&(o.stopPropagation(),this.requestClose("close-button"))},this.handleDialogPointerDown=async o=>{if(o.target===this.dialogElement&&un(this)){if(!this.disablePointerDismissal){this.requestClose("pointer-dismiss");return}await Ro(this.dialogElement,"pulse")}},this.onTriggerClick=o=>{o.preventDefault(),this.open=!0},this.onFooterSlotChange=()=>{this.requestUpdate()}}hasCustomHeaderSlot(){return this.querySelector(':scope > [slot="header"]')!==null}applyYieldPosition(t){const o=this.dialogElement;o.style.position="fixed",o.style.top=`${t.top}px`,o.style.left=`${t.left}px`,o.style.width=`${t.width}px`,o.style.height=`${t.height}px`,o.style.margin="0",o.style.maxHeight="none",o.style.zIndex="99",o.toggleAttribute("data-yielding",!0)}clearYieldPosition(){const t=this.dialogElement;t&&(t.style.position="",t.style.top="",t.style.left="",t.style.width="",t.style.height="",t.style.margin="",t.style.maxHeight="",t.style.zIndex="",t.removeAttribute("data-yielding"),this.yieldBox=null)}yieldToHostModal(){if(this.yieldingToHostModal||!this.open||!this.dialogElement?.open)return;const t=this.dialogElement.getBoundingClientRect();this.yieldBox={top:t.top,left:t.left,width:t.width,height:t.height},this.yieldingToHostModal=!0;try{this.dialogElement.close(),this.dialogElement.show(),this.applyYieldPosition(this.yieldBox)}catch{this.yieldingToHostModal=!1,this.clearYieldPosition()}}restoreFromHostModal(){if(this.yieldingToHostModal&&(this.yieldingToHostModal=!1,this.clearYieldPosition(),!(!this.open||!this.dialogElement)))try{this.dialogElement.open&&this.dialogElement.close(),this.dialogElement.showModal()}catch{}}firstUpdated(){this.open&&this.show()}disconnectedCallback(){this.disableScrollLock||_s(this),this.removeOpenListeners(),super.disconnectedCallback()}updated(t){super.updated(t),!(!t.has("open")||!this.hasUpdated)&&this.handleOpenChange()}handleOpenChange(){this.open&&!this.dialogElement.open?this.show():!this.open&&this.dialogElement.open&&(this.open=!0,this.requestClose("api"))}async show(t="api"){if(!(this.showing||this.dialogElement?.open)){this.showing=!0;try{const o=new Er;if(!this.dispatchEvent(o)){this.open=!1;return}this.addOpenListeners(),this.previouslyFocused=document.activeElement,this.open=!0,this.dialogElement.showModal(),this.disableScrollLock||eg(this),requestAnimationFrame(()=>{const i=this.querySelector("[autofocus]");if(i){(i.shadowRoot?.querySelector("input, textarea, select, button")??i).focus({preventScroll:!0});return}this.dialogElement.focus({preventScroll:!0})}),await Ro(this.dialogElement,"show"),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!0},bubbles:!0,composed:!0})),this.dispatchEvent(new Cr)}finally{this.showing=!1}}}async hide(t="unknown"){await this.requestClose(t)}closeDialog(){this.requestClose("close-button")}async requestClose(t="unknown"){const o=new Ar(typeof t=="string"?t:"close-button");if(!this.dispatchEvent(o)){this.open=!0,await Ro(this.dialogElement,"pulse");return}this.removeOpenListeners(),await Ro(this.dialogElement,"hide"),this.open=!1,this.dialogElement.close(),this.disableScrollLock||_s(this);const i=this.previouslyFocused;this.previouslyFocused=null,i?.isConnected&&window.setTimeout(()=>{i.focus({preventScroll:!0})},0),this.dispatchEvent(new $r),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!1},bubbles:!0,composed:!0}))}forceOverlayReset(){if(this.open=!1,this.yieldingToHostModal=!1,this.clearYieldPosition(),this.removeOpenListeners(),this.dialogElement?.open)try{this.dialogElement.close()}catch{}this.dialogElement?.classList.remove("hide","show","pulse"),this.disableScrollLock||_s(this)}addOpenListeners(){document.addEventListener("keydown",this.handleDocumentKeyDown),Ud(this),this.hostModalObserver?.disconnect(),this.hostModalObserver=ng(this.onHostModalPresenceChange),this.onHostModalPresenceChange(Vs())}removeOpenListeners(){document.removeEventListener("keydown",this.handleDocumentKeyDown),xi(this),this.hostModalObserver?.disconnect(),this.hostModalObserver=null,this.yieldingToHostModal=!1,this.clearYieldPosition()}syncHasTriggerAttribute(){this.toggleAttribute("data-has-trigger",!!this.triggerElement)}onTriggerSlotChange(t){const[o]=t.target.assignedElements({flatten:!0});this.triggerElement&&this.triggerElement.removeEventListener("click",this.onTriggerClick),this.triggerElement=o??null,this.syncHasTriggerAttribute(),this.triggerElement&&this.triggerElement.addEventListener("click",this.onTriggerClick)}render(){const t=!this.hasCustomHeaderSlot()&&!this.withoutHeader&&!!this.label,o=t&&!this.withoutBodyPadding,i=this.querySelector(':scope > [slot="footer"]')!==null;return X`
            <slot name="trigger" @slotchange=${this.onTriggerSlotChange}></slot>
            <dialog
                part="panel"
                class=${Ce({dialog:!0,open:this.open,"dialog--wide":this.size==="wide"})}
                tabindex="-1"
                @cancel=${this.handleDialogCancel}
                @click=${this.handleDialogClick}
                @pointerdown=${this.handleDialogPointerDown}
            >
                <slot name="header">
                    ${t?X`
                            <header part="header" class="header">
                                <h2 part="title" class="title">
                                    <slot name="label">${this.label}</slot>
                                </h2>
                                ${this.description?X`
                                        <p part="description" class="description">
                                            <slot name="description">${this.description}</slot>
                                        </p>
                                    `:X`<slot name="description" hidden></slot>`}
                                <button type="button" class="close" data-dialog="close" aria-label="Close">
                                    <span class="close-icon" aria-hidden="true">${$n(rg)}</span>
                                </button>
                            </header>
                        `:j}
                </slot>
                <div
                    part="body"
                    class=${Ce({body:!0,"body--padded":o})}
                >
                    <slot></slot>
                </div>
                ${i?X`
                        <footer part="footer" class="footer">
                            <slot name="footer" @slotchange=${this.onFooterSlotChange}></slot>
                        </footer>
                    `:X`<slot name="footer" @slotchange=${this.onFooterSlotChange} hidden></slot>`}
            </dialog>
        `}},ti.styles=sg,ti);y([S({type:Boolean,reflect:!0})],he.prototype,"open",void 0);y([S()],he.prototype,"label",void 0);y([S()],he.prototype,"description",void 0);y([S({attribute:"disable-pointer-dismissal",type:Boolean,reflect:!0})],he.prototype,"disablePointerDismissal",void 0);y([S({attribute:"without-header",type:Boolean,reflect:!0})],he.prototype,"withoutHeader",void 0);y([S({attribute:"without-body-padding",type:Boolean,reflect:!0})],he.prototype,"withoutBodyPadding",void 0);y([S({attribute:"disable-scroll-lock",type:Boolean,reflect:!0})],he.prototype,"disableScrollLock",void 0);y([S({reflect:!0})],he.prototype,"size",void 0);y([Qt("dialog")],he.prototype,"dialogElement",void 0);y([se()],he.prototype,"triggerElement",void 0);he=y([re("pk-dialog")],he);var Ee={default:dt`
        --pk-dropdown-item-padding-block: 8px;
        --pk-dropdown-item-padding-inline: 12px;
        --pk-dropdown-item-gap: 0.625rem;
        --pk-dropdown-item-font-size: var(--pk-font-size-base);
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 12px;
        --pk-dropdown-label-padding-inline: 12px;
        --pk-dropdown-label-font-size: 13px;
        --pk-dropdown-details-font-size: var(--pk-font-size-sm);
    `,xs:dt`
        --pk-dropdown-item-padding-block: 3px;
        --pk-dropdown-item-padding-inline: 8px;
        --pk-dropdown-item-gap: 0.375rem;
        --pk-dropdown-item-font-size: 12px;
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 10px;
        --pk-dropdown-label-padding-inline: 8px;
        --pk-dropdown-label-font-size: 11px;
        --pk-dropdown-details-font-size: 11px;
    `,sm:dt`
        --pk-dropdown-item-padding-block: 4px;
        --pk-dropdown-item-padding-inline: 10px;
        --pk-dropdown-item-gap: 0.4375rem;
        --pk-dropdown-item-font-size: 13px;
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 12px;
        --pk-dropdown-label-padding-inline: 10px;
        --pk-dropdown-label-font-size: 11px;
        --pk-dropdown-details-font-size: 12px;
    `,lg:dt`
        --pk-dropdown-item-padding-block: 10px;
        --pk-dropdown-item-padding-inline: 14px;
        --pk-dropdown-item-gap: 0.75rem;
        --pk-dropdown-item-font-size: 16px;
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 14px;
        --pk-dropdown-label-padding-inline: 14px;
        --pk-dropdown-label-font-size: 14px;
        --pk-dropdown-details-font-size: var(--pk-font-size-sm);
    `,xl:dt`
        --pk-dropdown-item-padding-block: 12px;
        --pk-dropdown-item-padding-inline: 16px;
        --pk-dropdown-item-gap: 0.75rem;
        --pk-dropdown-item-font-size: 18px;
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 16px;
        --pk-dropdown-label-padding-inline: 16px;
        --pk-dropdown-label-font-size: 15px;
        --pk-dropdown-details-font-size: var(--pk-font-size-base);
    `},ou=dt`
    @layer pk-component {
        :host {
            ${Ee.default}
        }

        :host([size='xs']) {
            ${Ee.xs}
        }

        :host([size='sm']) {
            ${Ee.sm}
        }

        :host([size='lg']) {
            ${Ee.lg}
        }

        :host([size='xl']) {
            ${Ee.xl}
        }
    }
`,Dr=dt`
    @layer pk-component {
        .panel[data-size='default'],
        .submenu-panel[data-size='default'] {
            ${Ee.default}
        }

        .panel[data-size='xs'],
        .submenu-panel[data-size='xs'] {
            ${Ee.xs}
        }

        .panel[data-size='sm'],
        .submenu-panel[data-size='sm'] {
            ${Ee.sm}
        }

        .panel[data-size='lg'],
        .submenu-panel[data-size='lg'] {
            ${Ee.lg}
        }

        .panel[data-size='xl'],
        .submenu-panel[data-size='xl'] {
            ${Ee.xl}
        }
    }
`;dt`
    ${ou}
    ${Dr}
`;var ag=[z1,Dr,dt`
    @layer pk-component {
        :host {
            display: block;
            position: relative;
            /*
             * Slotted label text inherits from this host (light DOM), not from
             * shadow .item — pin size-token metrics so Craft CP / Tailwind /
             * bare hosts all get the same item rhythm.
             */
            font-size: var(--pk-dropdown-item-font-size, var(--pk-font-size-base));
            line-height: var(--pk-dropdown-item-line-height, 1.5);
            color: var(--text-color, var(--pk-color-gray-700));
        }

        .item {
            display: flex;
            align-items: center;
            gap: var(--pk-dropdown-item-gap, 0.625rem);
            width: 100%;
            margin: 0;
            padding: var(--pk-dropdown-item-padding-block, 8px) var(--pk-dropdown-item-padding-inline, 12px);
            border: 0;
            background: transparent;
            color: inherit;
            font: inherit;
            font-size: var(--pk-dropdown-item-font-size, var(--pk-font-size-base));
            /* Explicit — do not let font:inherit re-leak page line-height. */
            line-height: var(--pk-dropdown-item-line-height, 1.5);
            font-weight: normal;
            text-align: left;
            white-space: nowrap;
            cursor: default;
            user-select: none;
            outline: none;
            box-sizing: border-box;
        }

        .item:hover:not([disabled]):not([aria-disabled='true']),
        :host([data-highlighted]) .item,
        :host([submenu-open]) .item {
            background: var(--pk-color-slate-100);
        }

        .item:focus-visible {
            background: var(--pk-color-slate-100);
        }

        .item[aria-disabled='true'] {
            pointer-events: none;
            opacity: 0.5;
        }

        .label {
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .prefix {
            display: inline-flex;
            flex: 0 0 auto;
            align-items: center;
            justify-content: center;
            width: var(--pk-dropdown-item-icon-size, 12px);
            height: var(--pk-dropdown-item-icon-size, 12px);
            line-height: 0;
        }

        .prefix--empty {
            display: none;
        }

        .prefix ::slotted(*) {
            display: inline-flex;
            flex: 0 0 auto;
            align-items: center;
            justify-content: center;
            width: var(--pk-dropdown-item-icon-size, 12px);
            height: var(--pk-dropdown-item-icon-size, 12px);
            /* Kill pk-icon text-baseline nudge inside the padded flex row. */
            vertical-align: 0;
        }

        .prefix ::slotted(svg),
        .prefix ::slotted(*) svg,
        .prefix ::slotted(.pk-dropdown-item__prefix-icon) {
            display: block;
            width: var(--pk-dropdown-item-icon-size, 12px) !important;
            height: var(--pk-dropdown-item-icon-size, 12px) !important;
            max-width: var(--pk-dropdown-item-icon-size, 12px);
            max-height: var(--pk-dropdown-item-icon-size, 12px);
            flex-shrink: 0;
            pointer-events: none;
        }

        .details {
            margin-left: auto;
            color: var(--pk-color-gray-500);
            font-size: var(--pk-dropdown-details-font-size, var(--pk-font-size-sm));
            letter-spacing: 0.04em;
        }

        .details:empty {
            display: none;
        }

        .check {
            display: inline-flex;
            flex: 0 0 auto;
            align-items: center;
            justify-content: center;
            width: 12px;
            height: 12px;
            color: var(--pk-color-gray-700);
        }

        .check svg {
            display: block;
            width: 12px;
            height: 12px;
            flex-shrink: 0;
            pointer-events: none;
        }

        .submenu-icon {
            display: inline-flex;
            flex: 0 0 auto;
            align-items: center;
            justify-content: center;
            width: 1rem;
            color: var(--pk-color-gray-700);
        }

        .submenu-icon svg {
            display: block;
            width: 1em;
            height: 1em;
            flex-shrink: 0;
            pointer-events: none;
        }

        .check {
            opacity: 0;
        }

        :host([checked]) .check {
            opacity: 1;
        }

        :host([type='checkbox']) .check,
        :host([type='radio']) .check {
            margin-left: auto;
        }

        :host([type='checkbox'][checked]) .check,
        :host([type='radio'][checked]) .check {
            opacity: 1;
        }

        .submenu-icon:empty {
            display: none;
        }

        :host([destructive]) .item {
            color: var(--pk-color-error);
        }

        :host([destructive]) .item:hover:not([disabled]):not([aria-disabled='true']),
        :host([destructive]) .item:focus-visible {
            color: var(--pk-color-error);
        }

        .submenu-panel {
            width: max-content;
            min-width: 8rem;
            overflow: hidden;
            padding: 4px 0;
            border-radius: var(--pk-radius-md);
            background: var(--pk-color-white);
            box-shadow: var(--pk-shadow-popup);
            /* Match root menu panel — Craft body text, not gray-900. */
            color: var(--text-color, var(--pk-color-gray-700));
        }

        .submenu-panel ::slotted(pk-dropdown-item),
        .submenu-panel ::slotted(pk-dropdown-separator),
        .submenu-panel ::slotted(pk-dropdown-label) {
            display: block;
        }

        .submenu-panel[hidden] {
            display: none !important;
        }
    }
`],qs,lg=Ji(br),cg=Ji(kr),wo,Tt=(wo=class extends Pe{constructor(...t){super(...t),this.value="",this.type="normal",this.radioGroup="",this.disabled=!1,this.destructive=!1,this.checked=!1,this.submenuOpen=!1,this.active=!1,this.submenuAnimated=!1,this.hasSlotController=new Zi(this,"submenu","details","start","prefix"),this.handleMouseEnter=()=>{!this.hasSubmenu()||this.disabled||(this.notifyParentOfOpening(),this.submenuOpen=!0)},this.handleHostClick=o=>{this.disabled&&(o.preventDefault(),o.stopImmediatePropagation())}}connectedCallback(){super.connectedCallback(),this.syncRole(),this.syncSubmenuAria(),this.addEventListener("click",this.handleHostClick),this.addEventListener("mouseenter",this.handleMouseEnter)}disconnectedCallback(){this.removeEventListener("click",this.handleHostClick),this.removeEventListener("mouseenter",this.handleMouseEnter),this.closeSubmenu(),super.disconnectedCallback()}updated(t){(t.has("type")||t.has("checked"))&&this.syncRole(),(t.has("submenuOpen")||t.size===0)&&this.syncSubmenuAria(),t.has("submenuOpen")&&(this.submenuOpen?this.ensureSubmenuSurface():this.submenuAnimated=!1)}hasSubmenu(){return this.hasSlotController.test("submenu")}syncSubmenuAria(){const t=this.hasSubmenu();t?this.setAttribute("aria-haspopup","menu"):this.removeAttribute("aria-haspopup"),this.setAttribute("aria-expanded",t&&this.submenuOpen?"true":"false")}focusControl(){this.shadowRoot?.querySelector(".item")?.focus({preventScroll:!0})}focus(t){const o=this.shadowRoot?.querySelector(".item");if(o){o.focus(t);return}super.focus(t)}get submenuElement(){return this.submenuPanelElement??null}closeSubmenu(){this.submenuAnimated=!1,this.submenuOpen=!1}openSubmenu(){!this.hasSubmenu()||this.disabled||!this.isConnected||(this.notifyParentOfOpening(),this.submenuOpen=!0)}notifyParentOfOpening(){this.dispatchEvent(new CustomEvent("pk-submenu-open",{bubbles:!0,composed:!0,detail:{item:this}}));const t=this.parentElement;if(t)for(const o of t.children)o!==this&&o instanceof qs&&o.getAttribute("slot")===this.getAttribute("slot")&&o.submenuOpen&&(o.submenuOpen=!1)}ensureSubmenuSurface(){!this.hasSubmenu()||this.disabled||(this.submenuAnimated=!0,this.updateComplete.then(()=>{!this.submenuOpen||!this.submenuPanelElement||(this.submenuPanelElement.hidden=!1,zn(this.submenuPanelElement,"right-start"),zr(this.submenuPopupElement,"right-start").then(t=>{zn(this.submenuPanelElement,t)}))}))}syncRole(){if(this.type==="checkbox"){this.setAttribute("role","menuitemcheckbox"),this.setAttribute("aria-checked",this.checked?"true":"false");return}if(this.type==="radio"){this.setAttribute("role","menuitemradio"),this.setAttribute("aria-checked",this.checked?"true":"false");return}this.setAttribute("role","menuitem"),this.removeAttribute("aria-checked")}handleClick(t){if(this.disabled){t.preventDefault(),t.stopImmediatePropagation();return}this.hasSubmenu()&&(t.preventDefault(),this.openSubmenu())}render(){const t=this.hasSubmenu(),o=this.type==="checkbox"||this.type==="radio",i=this.hasSlotController.test("start")||this.hasSlotController.test("prefix");return X`
            <button
                part="item"
                type="button"
                class="item"
                ?disabled=${this.disabled}
                aria-disabled=${this.disabled?"true":j}
                @click=${this.handleClick}
            >
                <span
                    part="prefix"
                    class=${i?"prefix":"prefix prefix--empty"}
                >
                    <slot name="start"></slot>
                    <slot name="prefix"></slot>
                </span>
                <span class="label"><slot></slot></span>
                <span class="details"><slot name="details"></slot></span>
                ${o?X`<span class="check" aria-hidden="true">${$n(lg)}</span>`:j}
                ${t?X`<span class="submenu-icon" aria-hidden="true">${$n(cg)}</span>`:j}
            </button>
            ${t?X`
                <pk-popup
                    .active=${this.submenuOpen}
                    .anchor=${this}
                    placement="right-start"
                    .distance=${0}
                    .skidding=${-4}
                    flip
                    shift
                    hover-bridge
                    style="--pk-popup-z-index: 1001"
                >
                    <div
                        part="submenu"
                        class="submenu-panel pk-popup-content"
                        role="menu"
                        data-size=${dg(this)}
                        ?hidden=${!this.submenuOpen}
                        data-open=${this.submenuAnimated?"":j}
                        aria-orientation="vertical"
                    >
                        <slot name="submenu"></slot>
                    </div>
                </pk-popup>
            `:j}
        `}},qs=wo,wo.styles=ag,wo);y([S()],Tt.prototype,"value",void 0);y([S({reflect:!0})],Tt.prototype,"type",void 0);y([S({attribute:"radio-group"})],Tt.prototype,"radioGroup",void 0);y([S({type:Boolean,reflect:!0})],Tt.prototype,"disabled",void 0);y([S({type:Boolean,reflect:!0})],Tt.prototype,"destructive",void 0);y([S({type:Boolean,reflect:!0})],Tt.prototype,"checked",void 0);y([S({attribute:"submenu-open",type:Boolean,reflect:!0})],Tt.prototype,"submenuOpen",void 0);y([S({type:Boolean})],Tt.prototype,"active",void 0);y([se()],Tt.prototype,"submenuAnimated",void 0);y([Qt(".submenu-panel")],Tt.prototype,"submenuPanelElement",void 0);y([Qt("pk-popup")],Tt.prototype,"submenuPopupElement",void 0);Tt=qs=y([re("pk-dropdown-item")],Tt);function dg(e){const t=e.parentElement?.getAttribute("data-size");if(t==="xs"||t==="sm"||t==="default"||t==="lg"||t==="xl")return t;const o=e.closest("pk-dropdown-menu")?.getAttribute("size");return o==="xs"||o==="sm"||o==="lg"||o==="xl"?o:"default"}var ug=[vr(),ou,Dr,dt`
        @layer pk-component {
            /* Standalone: keep a real box so the trigger is not a flex-stretched
               child of the page (display:contents flattened pk-button to full card width).
               Button groups override below — same as legacy + React MenuButton inline-flex wrap. */
            :host {
                display: inline-block;
                position: relative;
                width: fit-content;
                max-width: 100%;
                align-self: flex-start;
                vertical-align: middle;
            }

            :host([data-pk-group-orientation]) {
                display: inline-flex;
                vertical-align: middle;
                flex: 0 0 auto;
                width: auto;
                max-width: none;
                align-self: auto;
            }

            /* Belt-and-suspenders if a parent still flattens layout onto the trigger. */
            ::slotted([slot='trigger']) {
                width: fit-content;
                max-width: 100%;
                flex: 0 0 auto;
                align-self: flex-start;
            }

            :host([data-pk-group-orientation]) ::slotted([slot='trigger']) {
                --pk-bg-start-start-radius: inherit;
                --pk-bg-start-end-radius: inherit;
                --pk-bg-end-start-radius: inherit;
                --pk-bg-end-end-radius: inherit;
                align-self: auto;
                max-width: none;
            }

            :host([data-pk-group-orientation='horizontal'][data-pk-group-join]) {
                margin-inline-start: var(--pk-bg-horizontal-indent, 0);
            }

            :host([data-pk-group-orientation='vertical'][data-pk-group-join]) {
                margin-block-start: var(--pk-bg-vertical-indent, 0);
            }

            :host([data-pk-group-orientation='horizontal'][data-pk-group-join]:has([slot='trigger'][variant='outline'], [slot='trigger'][variant='dashed'])) {
                margin-inline-start: var(--pk-bg-horizontal-indent-outlined, 0);
            }

            :host([data-pk-group-orientation='vertical'][data-pk-group-join]:has([slot='trigger'][variant='outline'], [slot='trigger'][variant='dashed'])) {
                margin-block-start: var(--pk-bg-vertical-indent-outlined, 0);
            }

            /* Menu panel — hug content; do not stretch to trigger/anchor width. */
            .panel {
                display: flex;
                flex-direction: column;
                width: max-content;
                min-width: 8rem;
                margin: 0;
                overflow: auto;
                padding: 4px 0;
                border: 0;
                border-radius: var(--pk-radius-md);
                background: var(--pk-color-white);
                box-shadow: var(--pk-shadow-popup);
                /* v1 DropdownMenuItem had no face color — inherited Craft body
                 * (--text-color ≈ gray-700). Do not force gray-900 (too dark). */
                color: var(--text-color, var(--pk-color-gray-700));
                outline: none;
                text-align: start;
                user-select: none;
                /* Match v1 Base UI: popup writes --pk-transform-origin from the
                 * anchor center on the connecting edge (e.g. top-right for
                 * bottom-end). Keyword edge centers made end-aligned menus
                 * scale from the middle of the panel. */
                transform-origin: var(--pk-transform-origin, top);
            }

            .panel.show {
                animation: pk-dropdown-menu-show 100ms ease;
            }

            .panel.hide {
                animation: pk-dropdown-menu-show 100ms ease reverse;
            }

            .panel[hidden] {
                display: none !important;
            }

            ::slotted(pk-dropdown-item),
            ::slotted(pk-dropdown-separator),
            ::slotted(pk-dropdown-label),
            .panel > pk-dropdown-item,
            .panel > pk-dropdown-separator,
            .panel > pk-dropdown-label {
                display: block;
            }

            ::slotted([data-menu-item]) {
                display: flex;
                align-items: center;
                gap: 0.625rem;
                width: 100%;
                margin: 0;
                padding: 8px 12px;
                border: 0;
                background: transparent;
                color: inherit;
                font: inherit;
                font-size: var(--pk-font-size-base);
                text-align: left;
                white-space: nowrap;
                cursor: default;
                user-select: none;
                outline: none;
                box-sizing: border-box;
            }

            ::slotted([data-menu-item]:hover:not([disabled])) {
                background: var(--pk-color-slate-100);
            }

            ::slotted([data-menu-item]:focus-visible) {
                background: var(--pk-color-slate-100);
            }

            ::slotted([data-menu-item][disabled]) {
                pointer-events: none;
                opacity: 0.5;
            }

            ::slotted(pk-dropdown-item[destructive]),
            ::slotted([data-destructive]) {
                color: var(--pk-color-error);
            }

            ::slotted([data-menu-separator]) {
                display: block;
                height: 1px;
                margin: 4px 0;
                background: var(--pk-color-slate-200);
                border: 0;
                padding: 0;
            }
        }

        /* Outside @layer so constructed stylesheets resolve the name reliably. */
        @keyframes pk-dropdown-menu-show {
            from {
                scale: 0.9;
                opacity: 0;
            }

            to {
                scale: 1;
                opacity: 1;
            }
        }
    `],Mo=new Set,ei,fe=(ei=class extends Pe{constructor(...t){super(...t),this.open=!1,this.size="default",this.placement="bottom-start",this.sideOffset=4,this.distance=4,this.skidding=0,this.for="",this.userTypedQuery="",this.userTypedTimeout=0,this.openSubmenuStack=[],this.openedByKeyboard=!1,this.triggerElement=null,this.handleMenuClick=o=>{const i=this.resolveMenuItem(o);if(!(!i||i.disabled)){if(i.hasSubmenu()){i.submenuOpen||(this.closeSiblingSubmenus(i),this.addToSubmenuStack(i),i.openSubmenu()),o.stopPropagation();return}this.makeSelection(i)}},this.handleSubmenuOpening=o=>{const i=o.detail?.item;i instanceof Tt&&(this.closeSiblingSubmenus(i),this.addToSubmenuStack(i))},this.handleGlobalMouseMove=o=>{const i=this.getCurrentSubmenuItem();if(!i?.submenuOpen||!i.submenuElement)return;const n=i.submenuElement,s=o.composedPath(),r=i.matches(":hover"),a=!!n.matches(":hover"),l=r||s.some(u=>u===i),d=a||s.some(u=>u instanceof HTMLElement&&u.closest('[part="submenu"]')===n);!l&&!d&&window.setTimeout(()=>{!r&&!a&&(i.submenuOpen=!1)},100)},this.handleTriggerClick=o=>{const i=this.getTrigger();!i||!o.composedPath().includes(i)||(o.preventDefault(),o.stopPropagation(),this.openedByKeyboard=!1,this.open=!this.open)},this.handleExternalTriggerClick=o=>{o.preventDefault(),o.stopPropagation(),this.openedByKeyboard=!1,this.open=!this.open},this.handleTriggerKeyDown=o=>{const i=this.getTrigger();!i||!o.composedPath().includes(i)||this.open||(o.key==="ArrowDown"||o.key==="ArrowUp")&&(o.preventDefault(),o.stopPropagation(),this.openedByKeyboard=!0,this.open=!0)},this.handleDocumentKeyDown=o=>{const i=this.isRtl();if(o.key==="Escape"&&this.open&&un(this)){o.preventDefault(),o.stopPropagation(),this.open=!1,this.getTrigger()?.focus({preventScroll:!0});return}if(!this.open)return;const n=[...Nd()].find(c=>c.localName==="pk-dropdown-item"),s=n?.localName==="pk-dropdown-item",r=this.getCurrentSubmenuItem(),a=!!r;let l,d,u;a&&r?(l=this.getSubmenuItems(r),d=l.find(c=>c.active||c===n),u=d?l.indexOf(d):-1):(l=this.getItems(),d=l.find(c=>c.active||c===n),u=d?l.indexOf(d):-1);let p;if(o.key==="ArrowUp"&&(o.preventDefault(),o.stopPropagation(),p=u>0?l[u-1]:l[l.length-1]),o.key==="ArrowDown"&&(o.preventDefault(),o.stopPropagation(),p=u!==-1&&u<l.length-1?l[u+1]:l[0]),o.key===(i?"ArrowLeft":"ArrowRight")&&s&&d&&d.hasSubmenu()){o.preventDefault(),o.stopPropagation(),this.closeSiblingSubmenus(d),d.openSubmenu(),this.addToSubmenuStack(d),window.setTimeout(()=>{const c=this.getSubmenuItems(d);c.length>0&&this.setActiveItem(c,c[0])},0);return}if(o.key===(i?"ArrowRight":"ArrowLeft")&&a){o.preventDefault(),o.stopPropagation();const c=this.removeFromSubmenuStack();c&&(c.submenuOpen=!1,window.setTimeout(()=>{c.focus({preventScroll:!0}),c.active=!0,(c.slot==="submenu"&&c.parentElement instanceof Tt?this.getSubmenuItems(c.parentElement):this.getItems()).forEach(m=>{m!==c&&(m.active=!1)})},0));return}if((o.key==="Home"||o.key==="End")&&(o.preventDefault(),o.stopPropagation(),p=o.key==="Home"?l[0]:l[l.length-1]),o.key==="Tab"){this.open=!1;return}if(o.key.length===1&&!(o.metaKey||o.ctrlKey||o.altKey)&&!(o.key===" "&&this.userTypedQuery==="")){window.clearTimeout(this.userTypedTimeout),this.userTypedTimeout=window.setTimeout(()=>{this.userTypedQuery=""},1e3),this.userTypedQuery+=o.key;const c=this.userTypedQuery.trim().toLowerCase();p=l.find(m=>(m.textContent||"").trim().toLowerCase().startsWith(c))}if(p){o.preventDefault(),o.stopPropagation(),this.setActiveItem(l,p);return}(o.key==="Enter"||o.key===" "&&this.userTypedQuery==="")&&s&&d&&(o.preventDefault(),o.stopPropagation(),d.hasSubmenu()?(this.closeSiblingSubmenus(d),d.openSubmenu(),this.addToSubmenuStack(d),window.setTimeout(()=>{const c=this.getSubmenuItems(d);c.length>0&&this.setActiveItem(c,c[0])},0)):this.makeSelection(d))},this.handleDocumentPointerDown=o=>{const i=o.composedPath(),n=this.getTrigger();i.some(s=>s===this||s===n)||(this.open=!1)}}get panelElement(){return this.menuElement??null}get popup(){return this.popupElement??null}connectedCallback(){super.connectedCallback(),this.addEventListener("click",this.handleTriggerClick,!0),this.addEventListener("keydown",this.handleTriggerKeyDown)}firstUpdated(){const t=()=>{if(this.for){this.resolveExternalTrigger();return}this.syncSlottedTrigger()};queueMicrotask(t),requestAnimationFrame(t)}disconnectedCallback(){window.clearTimeout(this.userTypedTimeout),this.removeEventListener("click",this.handleTriggerClick,!0),this.removeEventListener("keydown",this.handleTriggerKeyDown),this.unbindTrigger(this.triggerElement),this.triggerElement=null,this.closeAllSubmenus(),this.popupElement&&(this.popupElement.active=!1),this.menuElement?.classList.remove("show","hide"),document.removeEventListener("keydown",this.handleDocumentKeyDown),document.removeEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.removeEventListener("mousemove",this.handleGlobalMouseMove),xi(this),Mo.delete(this),super.disconnectedCallback()}async updated(t){if(super.updated(t),t.has("for")&&this.resolveExternalTrigger(),t.has("open")&&this.syncTriggerExpanded(),!t.has("open"))return;const o=t.get("open");o!==this.open&&(o===void 0&&this.open===!1||(this.open?await this.showMenu():(this.closeAllSubmenus(),await this.hideMenu("unknown"))))}getItems(t=!1){const o=(this.defaultSlot?.assignedElements({flatten:!0})??[]).filter(i=>i.localName==="pk-dropdown-item");return t?o:o.filter(i=>!i.disabled)}getSubmenuItems(t,o=!1){const i=(t.shadowRoot?.querySelector('slot[name="submenu"]')?.assignedElements({flatten:!0})??[...t.children].filter(n=>n.getAttribute("slot")==="submenu")).filter(n=>n.localName==="pk-dropdown-item");return o?i:i.filter(n=>!n.disabled)}getTrigger(){return this.for?Ko(this,this.for)??this.triggerElement:this.querySelector('[slot="trigger"]')??this.triggerElement}getAnchor(){return this.getTrigger()??""}resolveExternalTrigger(){this.unbindTrigger(this.triggerElement),this.triggerElement=this.for?Ko(this,this.for):null,this.bindTrigger(this.triggerElement),this.requestUpdate()}onTriggerSlotChange(t){if(this.for)return;const[o]=t.target.assignedElements({flatten:!0});this.unbindTrigger(this.triggerElement),this.triggerElement=o??null,this.bindTrigger(this.triggerElement),this.requestUpdate()}syncSlottedTrigger(){const t=this.renderRoot.querySelector('slot[name="trigger"]');t&&this.onTriggerSlotChange({target:t})}bindTrigger(t){t&&(t.setAttribute("aria-haspopup","menu"),this.for&&(t.addEventListener("click",this.handleExternalTriggerClick),t.addEventListener("keydown",this.handleTriggerKeyDown)),this.syncTriggerExpanded())}unbindTrigger(t){t?.removeEventListener("click",this.handleExternalTriggerClick),t?.removeEventListener("keydown",this.handleTriggerKeyDown)}syncTriggerExpanded(){this.getTrigger()?.setAttribute("aria-expanded",this.open?"true":"false")}closeAfterSelect(t="api"){this.open=!1}makeSelection(t){const o=this.getTrigger();if(t.disabled)return;t.type==="checkbox"&&(t.checked=!t.checked),t.type==="radio"&&!t.checked&&(t.checked=!0);const i={value:t.value,type:t.type,checked:t.checked,radioGroup:t.radioGroup};t.dispatchEvent(new CustomEvent("pk-select",{detail:i,bubbles:!1,composed:!1,cancelable:!0}));const n=new CustomEvent("pk-select",{detail:i,bubbles:!0,composed:!0,cancelable:!0});this.dispatchEvent(n),n.defaultPrevented||(this.open=!1,o?.focus({preventScroll:!0}))}resolveMenuItem(t){const o=t.target;if(o instanceof Tt)return o;if(o instanceof Element){const i=o.closest("pk-dropdown-item");if(i instanceof Tt)return i}return t.composedPath().find(i=>i instanceof Tt)??null}whenClosed(){return this.open?new Promise(t=>{this.addEventListener("pk-after-hide",()=>{this.popupElement.stop().then(()=>t())},{once:!0})}):this.popupElement?.active?this.popupElement.stop():Promise.resolve()}forceDismissCleanup(){this.open=!1,this.popupElement.active=!1,this.menuElement?.classList.remove("show","hide"),this.closeAllSubmenus(),document.removeEventListener("keydown",this.handleDocumentKeyDown),document.removeEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.removeEventListener("mousemove",this.handleGlobalMouseMove),xi(this),Mo.delete(this)}isRtl(){return getComputedStyle(this).direction==="rtl"}addToSubmenuStack(t){const o=this.openSubmenuStack.indexOf(t);o!==-1?this.openSubmenuStack=this.openSubmenuStack.slice(0,o+1):this.openSubmenuStack.push(t)}removeFromSubmenuStack(){return this.openSubmenuStack.pop()}getCurrentSubmenuItem(){return this.openSubmenuStack.length>0?this.openSubmenuStack[this.openSubmenuStack.length-1]:void 0}closeAllSubmenus(){this.getItems(!0).forEach(t=>{t.submenuOpen=!1,t.active=!1}),this.openSubmenuStack=[]}closeSiblingSubmenus(t){const o=t.closest('pk-dropdown-item:not([slot="submenu"])');(o instanceof Tt?this.getSubmenuItems(o,!0):this.getItems(!0)).forEach(i=>{i!==t&&i.submenuOpen&&(i.submenuOpen=!1)}),this.openSubmenuStack.includes(t)||this.openSubmenuStack.push(t)}setActiveItem(t,o){t.forEach(i=>{i.active=i===o,i===o?i.setAttribute("data-highlighted",""):i.removeAttribute("data-highlighted")}),o.focus({preventScroll:!0}),o.scrollIntoView({block:"nearest"})}async showMenu(){if(!this.popupElement||!this.menuElement)return;this.for&&!this.triggerElement?.isConnected&&this.resolveExternalTrigger();const t=new Er;if(!this.dispatchEvent(t)){this.open=!1;return}if(this.popupElement.active&&(this.popupElement.active=!1,this.menuElement.classList.remove("show","hide"),await this.updateComplete),Mo.forEach(i=>{i!==this&&(i.open=!1)}),this.popupElement.active=!0,this.open=!0,Mo.add(this),Ud(this),document.addEventListener("keydown",this.handleDocumentKeyDown),document.addEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.addEventListener("mousemove",this.handleGlobalMouseMove),await this.updateComplete,await zr(this.popupElement,this.placement,100,{requireEvent:!0}),!this.open){this.popupElement.active=!1,Mo.delete(this),xi(this),document.removeEventListener("keydown",this.handleDocumentKeyDown),document.removeEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.removeEventListener("mousemove",this.handleGlobalMouseMove);return}this.menuElement.classList.remove("hide"),await Ro(this.menuElement,"show");const o=this.getItems();o.length>0&&(this.openedByKeyboard?this.setActiveItem(o,o[0]):(o.forEach(i=>{i.active=!1,i.removeAttribute("data-highlighted")}),this.menuElement.focus({preventScroll:!0}))),this.openedByKeyboard=!1,this.dispatchEvent(new Cr),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!0},bubbles:!0,composed:!0}))}async hideMenu(t){if(!this.popupElement||!this.menuElement)return;const o=new Ar(t);if(!this.dispatchEvent(o)){this.open=!0;return}this.open=!1,Mo.delete(this),xi(this),document.removeEventListener("keydown",this.handleDocumentKeyDown),document.removeEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.removeEventListener("mousemove",this.handleGlobalMouseMove),this.userTypedQuery="",window.clearTimeout(this.userTypedTimeout),this.getItems(!0).forEach(i=>{i.active=!1,i.removeAttribute("data-highlighted")}),this.menuElement.classList.remove("show"),await Ro(this.menuElement,"hide"),this.popupElement.active=!1,this.dispatchEvent(new $r),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!1},bubbles:!0,composed:!0}))}render(){const t=this.hasUpdated?this.popupElement?.active:this.open;return X`
            <pk-popup
                .anchor=${this.for?this.getAnchor():""}
                placement=${this.placement}
                .distance=${this.distance||this.sideOffset}
                .skidding=${this.skidding}
                ?active=${t}
                flip
                shift
                .shiftPadding=${10}
                auto-size="vertical"
                .autoSizePadding=${10}
            >
                <slot
                    name="trigger"
                    slot="anchor"
                    @slotchange=${this.onTriggerSlotChange}
                ></slot>

                <div
                    id="menu"
                    part="panel"
                    class="panel"
                    role="menu"
                    tabindex="-1"
                    aria-orientation="vertical"
                    data-size=${this.size}
                    @click=${this.handleMenuClick}
                    @pk-submenu-open=${this.handleSubmenuOpening}
                >
                    <slot></slot>
                </div>
            </pk-popup>
        `}},ei.styles=ug,ei);y([S({type:Boolean,reflect:!0})],fe.prototype,"open",void 0);y([S({reflect:!0})],fe.prototype,"size",void 0);y([S({reflect:!0})],fe.prototype,"placement",void 0);y([S({attribute:"side-offset",type:Number})],fe.prototype,"sideOffset",void 0);y([S({type:Number})],fe.prototype,"distance",void 0);y([S({type:Number})],fe.prototype,"skidding",void 0);y([S({reflect:!0})],fe.prototype,"for",void 0);y([Qt("slot:not([name])")],fe.prototype,"defaultSlot",void 0);y([Qt("#menu")],fe.prototype,"menuElement",void 0);y([Qt("pk-popup")],fe.prototype,"popupElement",void 0);fe=y([re("pk-dropdown-menu")],fe);var oi,Ua=(oi=class extends Pe{connectedCallback(){super.connectedCallback(),this.setAttribute("role","separator")}render(){return X`<hr part="base" />`}},oi.styles=dt`
        @layer pk-component {
            :host {
                display: block;
            }

            hr {
                display: block;
                height: 1px;
                margin: 4px 0;
                border: 0;
                padding: 0;
                background: var(--pk-color-slate-200);
            }
        }
    `,oi);Ua=y([re("pk-dropdown-separator")],Ua);var pg=Yi({name:"PkDialog",tagName:"pk-dialog"}),hg=dt`
    @layer pk-component {
        :host {
            display: block;
            /*
             * Slotted label copy inherits through the flat tree from this host
             * when page metrics would otherwise leak via font:inherit chains.
             */
            font-size: var(--pk-dropdown-label-font-size, 13px);
            line-height: 1.3;
            color: var(--pk-color-slate-700, rgba(96, 125, 159, 0.7));
        }

        /* Match v1 DropdownMenuLabel — text-slate-700, regular weight (not medium). */
        .label {
            margin: 0;
            padding-block-start: 6px;
            padding-block-end: 4px;
            padding-inline: var(--pk-dropdown-label-padding-inline, 12px);
            color: inherit;
            font: inherit;
            font-weight: 400;
            user-select: none;
            pointer-events: none;
        }
    }
`,ii,Ha=(ii=class extends Pe{connectedCallback(){super.connectedCallback(),this.setAttribute("role","presentation")}render(){return X`
            <div part="label" class="label">
                <slot></slot>
            </div>
        `}},ii.styles=hg,ii);Ha=y([re("pk-dropdown-label")],Ha);var ns=Mh({DropdownMenu:"pk-dropdown-menu",DropdownItem:"pk-dropdown-item",DropdownLabel:"pk-dropdown-label",DropdownSeparator:"pk-dropdown-separator"}),fg=ns.DropdownMenu,Va=ns.DropdownItem;ns.DropdownLabel;ns.DropdownSeparator;var Yt=qe({name:"PkCheckbox",inheritAttrs:!1,props:{checked:{type:Boolean,default:!1},indeterminate:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},required:{type:Boolean,default:!1},name:{type:String,default:void 0},value:{type:String,default:"on"},dataState:{type:String,default:void 0}},emits:{"update:checked":e=>typeof e=="boolean"},setup(e,{attrs:t,slots:o,emit:i}){const n=s=>{const r=t.onPkChange;r?.(s),i("update:checked",eu(s))};return()=>xo("pk-checkbox",{...t,checked:e.checked,indeterminate:e.indeterminate||void 0,disabled:e.disabled||void 0,invalid:e.invalid||void 0,required:e.required||void 0,...e.name?{name:e.name}:{},checkboxValue:e.value,...e.dataState?{"data-state":e.dataState}:{},onPkChange:n},Kn(o))}}),qa=qe({name:"PkButton",inheritAttrs:!1,props:{variant:{type:String,default:"default"},size:{type:String,default:"default"},loading:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},type:{type:String,default:"button"},spinnerVariant:{type:String,default:void 0},spinnerTone:{type:String,default:void 0},dataState:{type:String,default:void 0},withCaret:{type:Boolean,default:!1},groupTrigger:{type:Boolean,default:!1}},setup(e,{attrs:t,slots:o}){return()=>xo("pk-button",{...t,variant:e.variant,size:e.size,loading:e.loading||void 0,disabled:e.disabled||void 0,type:e.type,...e.spinnerVariant?{"spinner-variant":e.spinnerVariant}:{},...e.spinnerTone?{"spinner-tone":e.spinnerTone}:{},...e.dataState?{"data-state":e.dataState}:{},...e.withCaret?{"with-caret":""}:{},...e.groupTrigger?{"group-trigger":""}:{}},Kn(o))}}),gg={"pk-spinner":"components/spinner/spinner.js","pk-icon":"components/icon/icon.js","pk-button":"components/button/button.js","pk-checkbox":"components/checkbox/checkbox.js","pk-checkbox-select":"components/checkbox-select/checkbox-select.js","pk-color-input":"components/color-input/color-input.js","pk-code-editor":"components/code-editor/code-editor.js","pk-input":"components/input/input.js","pk-input-group":"components/input-group/input-group.js","pk-input-group-addon":"components/input-group/input-group-addon.js","pk-input-group-button":"components/input-group/input-group-button.js","pk-input-group-input":"components/input-group/input-group-input.js","pk-input-group-text":"components/input-group/input-group-text.js","pk-input-group-textarea":"components/input-group/input-group-textarea.js","pk-textarea":"components/textarea/textarea.js","pk-tiptap-editor":"components/tiptap/tiptap-editor.js","pk-tiptap-input":"components/tiptap/tiptap-input.js","pk-tiptap-content":"components/tiptap/tiptap-content.js","pk-field":"components/field/field.js","pk-separator":"components/separator/separator.js","pk-status":"components/status/status.js","pk-toggle":"components/toggle/toggle.js","pk-toggle-group":"components/toggle-group/toggle-group.js","pk-lightswitch":"components/lightswitch/lightswitch.js","pk-button-group":"components/button-group/button-group.js","pk-button-group-separator":"components/button-group/button-group-separator.js","pk-button-group-text":"components/button-group/button-group-text.js","pk-dialog":"components/dialog/dialog.js","pk-popup":"components/popup/popup.js","pk-dropdown-label":"components/dropdown-menu/dropdown-label.js","pk-dropdown-item":"components/dropdown-menu/dropdown-item.js","pk-dropdown-separator":"components/dropdown-menu/dropdown-separator.js","pk-dropdown-menu":"components/dropdown-menu/dropdown-menu.js","pk-popover":"components/popover/popover.js","pk-tooltip":"components/tooltip/tooltip.js","pk-radio":"components/radio-group/radio.js","pk-radio-group":"components/radio-group/radio-group.js","pk-tab":"components/tabs/tab.js","pk-tab-heading":"components/tabs/tab-heading.js","pk-tab-panel":"components/tabs/tab-panel.js","pk-tabs":"components/tabs/tabs.js","pk-scroll-area":"components/scroll-area/scroll-area.js","pk-option":"components/select/option.js","pk-option-group":"components/select/option-group.js","pk-select":"components/select/select.js","pk-calendar":"components/calendar/calendar.js","pk-date-picker":"components/date-picker/date-picker.js","pk-combobox":"components/combobox/combobox.js","pk-time-picker":"components/time-picker/time-picker.js","pk-copy-button":"components/copy-button/copy-button.js","pk-connect":"components/connect/connect.js","pk-connect-oauth":"components/connect/connect-oauth.js","pk-editable-table":"components/editable-table/editable-table.js"},mg={"components/spinner/spinner":"src/components/spinner/pk-spinner.ts","components/icon/icon":"src/components/icon/pk-icon-loader.ts","components/button/button":"src/components/button/pk-button.ts","components/checkbox/checkbox":"src/components/checkbox/pk-checkbox.ts","components/checkbox-select/checkbox-select":"src/components/checkbox-select/pk-checkbox-select.ts","components/color-input/color-input":"src/components/color-input/pk-color-input.ts","components/code-editor/code-editor":"src/components/code-editor/pk-code-editor.ts","components/input/input":"src/components/input/pk-input.ts","components/input-group/input-group":"src/components/input-group/pk-input-group.ts","components/input-group/input-group-addon":"src/components/input-group/pk-input-group-addon.ts","components/input-group/input-group-button":"src/components/input-group/pk-input-group-button.ts","components/input-group/input-group-input":"src/components/input-group/pk-input-group-input.ts","components/input-group/input-group-text":"src/components/input-group/pk-input-group-text.ts","components/input-group/input-group-textarea":"src/components/input-group/pk-input-group-textarea.ts","components/textarea/textarea":"src/components/textarea/pk-textarea.ts","components/tiptap/tiptap-editor":"src/components/tiptap/pk-tiptap-editor.ts","components/tiptap/tiptap-input":"src/components/tiptap/pk-tiptap-input.ts","components/tiptap/tiptap-content":"src/components/tiptap/pk-tiptap-content.ts","components/field/field":"src/components/field/pk-field.ts","components/separator/separator":"src/components/separator/pk-separator.ts","components/status/status":"src/components/status/pk-status.ts","components/toggle/toggle":"src/components/toggle/pk-toggle.ts","components/toggle-group/toggle-group":"src/components/toggle-group/pk-toggle-group.ts","components/lightswitch/lightswitch":"src/components/lightswitch/pk-lightswitch.ts","components/button-group/button-group":"src/components/button-group/pk-button-group.ts","components/button-group/button-group-separator":"src/components/button-group/pk-button-group-separator.ts","components/button-group/button-group-text":"src/components/button-group/pk-button-group-text.ts","components/dialog/dialog":"src/components/dialog/pk-dialog.ts","components/popup/popup":"src/components/popup/pk-popup.ts","components/dropdown-menu/dropdown-label":"src/components/dropdown-menu/pk-dropdown-label.ts","components/dropdown-menu/dropdown-item":"src/components/dropdown-menu/pk-dropdown-item.ts","components/dropdown-menu/dropdown-separator":"src/components/dropdown-menu/pk-dropdown-separator.ts","components/dropdown-menu/dropdown-menu":"src/components/dropdown-menu/pk-dropdown-menu.ts","components/popover/popover":"src/components/popover/pk-popover.ts","components/tooltip/tooltip":"src/components/tooltip/pk-tooltip.ts","components/radio-group/radio":"src/components/radio-group/pk-radio.ts","components/radio-group/radio-group":"src/components/radio-group/pk-radio-group.ts","components/tabs/tab":"src/components/tabs/pk-tab.ts","components/tabs/tab-heading":"src/components/tabs/pk-tab-heading.ts","components/tabs/tab-panel":"src/components/tabs/pk-tab-panel.ts","components/tabs/tabs":"src/components/tabs/pk-tabs.ts","components/scroll-area/scroll-area":"src/components/scroll-area/pk-scroll-area.ts","components/select/option":"src/components/select/pk-option.ts","components/select/option-group":"src/components/select/pk-option-group.ts","components/select/select":"src/components/select/pk-select.ts","components/calendar/calendar":"src/components/calendar/pk-calendar.ts","components/date-picker/date-picker":"src/components/date-picker/pk-date-picker.ts","components/combobox/combobox":"src/components/combobox/pk-combobox.ts","components/time-picker/time-picker":"src/components/time-picker/pk-time-picker.ts","components/copy-button/copy-button":"src/components/copy-button/pk-copy-button.ts","components/connect/connect":"src/components/connect/pk-connect.ts","components/connect/connect-oauth":"src/components/connect/pk-connect-oauth.ts","components/editable-table/editable-table":"src/components/editable-table/pk-editable-table.ts"},vg={"src/components/icon/pk-icon-loader.ts":"src/components/icon/pk-icon.ts"},bg=Object.fromEntries(Object.values(mg).map(e=>{const t=vg[e]??e;return[t.replace(/^src\//,"").replace(/\.ts$/,""),t]}));Object.fromEntries(Object.keys(bg).map(e=>[e.split("/").pop(),`${e}.js`]));var yg=e=>{e.trim()},kg=e=>{const t=(e||[]).map(o=>o.trim()).filter(Boolean);t.length>0},wg=e=>{e.shadowRootSelectors&&kg(e.shadowRootSelectors)},Ks="";function Ka(e){Ks=e}function xg(e=""){if(!Ks){const t=document.querySelector("[data-plugin-kit]");if(t?.hasAttribute("data-plugin-kit")){const o=new URL(t.getAttribute("data-plugin-kit")??"",window.location.href).pathname;Ka(o)}else{const o=[...document.getElementsByTagName("script")].find(i=>i.src.endsWith("plugin-kit.js")||i.src.endsWith("plugin-kit.loader.js"));o&&Ka(String(o.getAttribute("src")).split("/").slice(0,-1).join("/"))}}return Ks.replace(/\/$/,"")+(e?`/${e.replace(/^\//,"")}`:"")}var Ss="pk-",_g="pk-discovery-complete";new MutationObserver(e=>{for(const{addedNodes:t}of e)for(const o of t)o.nodeType===Node.ELEMENT_NODE&&Sg(o)});async function Sg(e=document){const t=e instanceof Element?e.tagName.toLowerCase():"",o=t.startsWith(Ss),i=[...e.querySelectorAll(":not(:defined)")].map(l=>l.tagName.toLowerCase()).filter(l=>l.startsWith(Ss));o&&!customElements.get(t)&&i.push(t);const n=e.querySelectorAll("[data-pk-preload]"),s=e instanceof Element&&e.hasAttribute("data-pk-preload")?[e,...n]:n;for(const l of s)i.push(...l.getAttribute("data-pk-preload").split(/\s+/).filter(d=>d.startsWith(Ss)));const r=[...new Set(i)],a=await Promise.allSettled(r.map(l=>Eg(l)));for(const l of a)l.status==="rejected"&&console.warn(l.reason);await new Promise(requestAnimationFrame),e.dispatchEvent(new CustomEvent(_g,{bubbles:!1,cancelable:!1,composed:!0}))}function Eg(e){if(customElements.get(e))return Promise.resolve();const t=gg[e];return t?import(xg(t)).then(()=>{}):Promise.reject(new Error(`Unable to autoload <${e}> — no module path registered`))}var Cg=Object.create,iu=Object.defineProperty,Ag=Object.getOwnPropertyDescriptor,$g=Object.getOwnPropertyNames,Tg=Object.getPrototypeOf,zg=Object.prototype.hasOwnProperty,St=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t),e=null),t.exports),Pg=(e,t,o,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(var n=$g(t),s=0,r=n.length,a;s<r;s++)a=n[s],!zg.call(e,a)&&a!==o&&iu(e,a,{get:(l=>t[l]).bind(null,a),enumerable:!(i=Ag(t,a))||i.enumerable});return e},Mg=(e,t,o)=>(o=e!=null?Cg(Tg(e)):{},Pg(iu(o,"default",{value:e,enumerable:!0}),e)),Ao=St(((e,t)=>{function o(i){return i&&i.__esModule?i:{default:i}}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),nu=St(((e,t)=>{function o(i){"@babel/helpers - typeof";return t.exports=o=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(n){return typeof n}:function(n){return n&&typeof Symbol=="function"&&n.constructor===Symbol&&n!==Symbol.prototype?"symbol":typeof n},t.exports.__esModule=!0,t.exports.default=t.exports,o(i)}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),Lg=St(((e,t)=>{var o=nu().default;function i(n,s){if(o(n)!="object"||!n)return n;var r=n[Symbol.toPrimitive];if(r!==void 0){var a=r.call(n,s||"default");if(o(a)!="object")return a;throw new TypeError("@@toPrimitive must return a primitive value.")}return(s==="string"?String:Number)(n)}t.exports=i,t.exports.__esModule=!0,t.exports.default=t.exports})),su=St(((e,t)=>{var o=nu().default,i=Lg();function n(s){var r=i(s,"string");return o(r)=="symbol"?r:r+""}t.exports=n,t.exports.__esModule=!0,t.exports.default=t.exports})),Og=St(((e,t)=>{var o=su();function i(n,s,r){return(s=o(s))in n?Object.defineProperty(n,s,{value:r,enumerable:!0,configurable:!0,writable:!0}):n[s]=r,n}t.exports=i,t.exports.__esModule=!0,t.exports.default=t.exports})),ui=St(((e,t)=>{function o(i,n){if(!(i instanceof n))throw new TypeError("Cannot call a class as a function")}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),pi=St(((e,t)=>{var o=su();function i(s,r){for(var a=0;a<r.length;a++){var l=r[a];l.enumerable=l.enumerable||!1,l.configurable=!0,"value"in l&&(l.writable=!0),Object.defineProperty(s,o(l.key),l)}}function n(s,r,a){return r&&i(s.prototype,r),a&&i(s,a),Object.defineProperty(s,"prototype",{writable:!1}),s}t.exports=n,t.exports.__esModule=!0,t.exports.default=t.exports})),ru=St(((e,t)=>{function o(i,n){(n==null||n>i.length)&&(n=i.length);for(var s=0,r=Array(n);s<n;s++)r[s]=i[s];return r}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),Rg=St(((e,t)=>{var o=ru();function i(n){if(Array.isArray(n))return o(n)}t.exports=i,t.exports.__esModule=!0,t.exports.default=t.exports})),Ig=St(((e,t)=>{function o(i){if(typeof Symbol<"u"&&i[Symbol.iterator]!=null||i["@@iterator"]!=null)return Array.from(i)}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),Dg=St(((e,t)=>{var o=ru();function i(n,s){if(n){if(typeof n=="string")return o(n,s);var r={}.toString.call(n).slice(8,-1);return r==="Object"&&n.constructor&&(r=n.constructor.name),r==="Map"||r==="Set"?Array.from(n):r==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?o(n,s):void 0}}t.exports=i,t.exports.__esModule=!0,t.exports.default=t.exports})),Fg=St(((e,t)=>{function o(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),Ng=St(((e,t)=>{var o=Rg(),i=Ig(),n=Dg(),s=Fg();function r(a){return o(a)||i(a)||n(a)||s()}t.exports=r,t.exports.__esModule=!0,t.exports.default=t.exports})),jg=St((e=>{var t=Ao()(Ng()),o={functions:"Jexl Function",transforms:"Transform"};e.ArrayLiteral=function(i){return this.evalArray(i.value)},e.BinaryExpression=function(i){var n=this,s=this._grammar.elements[i.operator];if(s.evalOnDemand){var r=function(l){return{eval:function(){return n.eval(l)}}};return s.evalOnDemand(r(i.left),r(i.right))}return this.Promise.all([this.eval(i.left),this.eval(i.right)]).then(function(a){return s.eval(a[0],a[1])})},e.ConditionalExpression=function(i){var n=this;return this.eval(i.test).then(function(s){return s?i.consequent?n.eval(i.consequent):s:n.eval(i.alternate)})},e.FilterExpression=function(i){var n=this;return this.eval(i.subject).then(function(s){return i.relative?n._filterRelative(s,i.expr):n._filterStatic(s,i.expr)})},e.Identifier=function(i){return i.from?this.eval(i.from).then(function(n){if(n!=null)return Array.isArray(n)&&(n=n[0]),n[i.value]}):i.relative?this._relContext[i.value]:this._context[i.value]},e.Literal=function(i){return i.value},e.ObjectLiteral=function(i){return this.evalMap(i.value)},e.FunctionCall=function(i){var n=o[i.pool];if(!n)throw new Error("Corrupt AST: Pool '".concat(i.pool,"' not found"));var s=this._grammar[i.pool][i.name];if(!s)throw new Error("".concat(n," ").concat(i.name," is not defined."));return this.evalArray(i.args||[]).then(function(r){return s.apply(void 0,(0,t.default)(r))})},e.UnaryExpression=function(i){var n=this;return this.eval(i.right).then(function(s){return n._grammar.elements[i.operator].eval(s)})}})),Bg=St(((e,t)=>{var o=Ao(),i=o(ui()),n=o(pi()),s=jg();t.exports=(function(){function r(a,l,d){var u=arguments.length>3&&arguments[3]!==void 0?arguments[3]:Promise;(0,i.default)(this,r),this._grammar=a,this._context=l||{},this._relContext=d||this._context,this.Promise=u}return(0,n.default)(r,[{key:"eval",value:function(l){var d=this;return this.Promise.resolve().then(function(){return s[l.type].call(d,l)})}},{key:"evalArray",value:function(l){var d=this;return this.Promise.all(l.map(function(u){return d.eval(u)}))}},{key:"evalMap",value:function(l){var d=this,u=Object.keys(l),p={},c=u.map(function(m){return d.eval(l[m])});return this.Promise.all(c).then(function(m){return m.forEach(function(v,x){p[u[x]]=v}),p})}},{key:"_filterRelative",value:function(l,d){var u=this,p=[];return Array.isArray(l)||(l=l===void 0?[]:[l]),l.forEach(function(c){var m=new r(u._grammar,u._context,c,u.Promise);p.push(m.eval(d))}),this.Promise.all(p).then(function(c){var m=[];return c.forEach(function(v,x){v&&m.push(l[x])}),m})}},{key:"_filterStatic",value:function(l,d){return this.eval(d).then(function(u){return typeof u=="boolean"?u?l:void 0:l[u]})}}]),r})()})),Ug=St(((e,t)=>{var o=Ao(),i=o(ui()),n=o(pi()),s=/^-?(?:(?:[0-9]*\.[0-9]+)|[0-9]+)$/,r=/^[a-zA-Zа-яА-Я_\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF$][a-zA-Zа-яА-Я0-9_\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF$]*$/,a=/\\\\/,l=/^\s*$/,d=["'(?:(?:\\\\')|[^'])*'",'"(?:(?:\\\\")|[^"])*"',"\\s+","\\btrue\\b","\\bfalse\\b"],u=["[a-zA-Zа-яА-Я_À-ÖØ-öø-ÿ\\$][a-zA-Z0-9а-яА-Я_À-ÖØ-öø-ÿ\\$]*","(?:(?:[0-9]*\\.[0-9]+)|[0-9]+)"],p=["binaryOp","unaryOp","openParen","openBracket","question","colon"];t.exports=(function(){function c(m){(0,i.default)(this,c),this._grammar=m}return(0,n.default)(c,[{key:"getElements",value:function(v){var x=this._getSplitRegex();return v.split(x).filter(function(A){return A})}},{key:"getTokens",value:function(v){for(var x=[],A=!1,T=0;T<v.length;T++)this._isWhitespace(v[T])?x.length&&(x[x.length-1].raw+=v[T]):v[T]==="-"&&this._isNegative(x)?A=!0:(A&&(v[T]="-"+v[T],A=!1),x.push(this._createToken(v[T])));return A&&x.push(this._createToken("-")),x}},{key:"tokenize",value:function(v){var x=this.getElements(v);return this.getTokens(x)}},{key:"_createToken",value:function(v){var x={type:"literal",value:v,raw:v};if(v[0]==='"'||v[0]==="'")x.value=this._unquote(v);else if(v.match(s))x.value=parseFloat(v);else if(v==="true"||v==="false")x.value=v==="true";else if(this._grammar.elements[v])x.type=this._grammar.elements[v].type;else if(v.match(r))x.type="identifier";else throw new Error("Invalid expression token: ".concat(v));return x}},{key:"_escapeRegExp",value:function(v){return v=v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),v.match(r)&&(v="\\b"+v+"\\b"),v}},{key:"_getSplitRegex",value:function(){var v=this;if(!this._splitRegex){var x=Object.keys(this._grammar.elements).sort(function(A,T){return T.length-A.length}).map(function(A){return v._escapeRegExp(A)},this);this._splitRegex=new RegExp("("+[d.join("|"),x.join("|"),u.join("|")].join("|")+")")}return this._splitRegex}},{key:"_isNegative",value:function(v){return v.length?p.some(function(x){return x===v[v.length-1].type}):!0}},{key:"_isWhitespace",value:function(v){return!!v.match(l)}},{key:"_unquote",value:function(v){var x=v[0],A=new RegExp("\\\\"+x,"g");return v.substr(1,v.length-2).replace(A,x).replace(a,"\\")}}]),c})()})),au=St((e=>{e.argVal=function(t){t&&this._cursor.args.push(t)},e.arrayStart=function(){this._placeAtCursor({type:"ArrayLiteral",value:[]})},e.arrayVal=function(t){t&&this._cursor.value.push(t)},e.binaryOp=function(t){for(var o=this._grammar.elements[t.value].precedence||0,i=this._cursor._parent;i&&i.operator&&this._grammar.elements[i.operator].precedence>=o;)this._cursor=i,i=i._parent;var n={type:"BinaryExpression",operator:t.value,left:this._cursor};this._setParent(this._cursor,n),this._cursor=i,this._placeAtCursor(n)},e.dot=function(){this._nextIdentEncapsulate=this._cursor&&this._cursor.type!=="UnaryExpression"&&(this._cursor.type!=="BinaryExpression"||this._cursor.type==="BinaryExpression"&&this._cursor.right),this._nextIdentRelative=!this._cursor||this._cursor&&!this._nextIdentEncapsulate,this._nextIdentRelative&&(this._relative=!0)},e.filter=function(t){this._placeBeforeCursor({type:"FilterExpression",expr:t,relative:this._subParser.isRelative(),subject:this._cursor})},e.functionCall=function(){this._placeBeforeCursor({type:"FunctionCall",name:this._cursor.value,args:[],pool:"functions"})},e.identifier=function(t){var o={type:"Identifier",value:t.value};this._nextIdentEncapsulate?(o.from=this._cursor,this._placeBeforeCursor(o),this._nextIdentEncapsulate=!1):(this._nextIdentRelative&&(o.relative=!0,this._nextIdentRelative=!1),this._placeAtCursor(o))},e.literal=function(t){this._placeAtCursor({type:"Literal",value:t.value})},e.objKey=function(t){this._curObjKey=t.value},e.objStart=function(){this._placeAtCursor({type:"ObjectLiteral",value:{}})},e.objVal=function(t){this._cursor.value[this._curObjKey]=t},e.subExpression=function(t){this._placeAtCursor(t)},e.ternaryEnd=function(t){this._cursor.alternate=t},e.ternaryMid=function(t){this._cursor.consequent=t},e.ternaryStart=function(){this._tree={type:"ConditionalExpression",test:this._tree},this._cursor=this._tree},e.transform=function(t){this._placeBeforeCursor({type:"FunctionCall",name:t.value,args:[this._cursor],pool:"transforms"})},e.unaryOp=function(t){this._placeAtCursor({type:"UnaryExpression",operator:t.value})}})),Hg=St((e=>{var t=au();e.states={expectOperand:{tokenTypes:{literal:{toState:"expectBinOp"},identifier:{toState:"identifier"},unaryOp:{},openParen:{toState:"subExpression"},openCurl:{toState:"expectObjKey",handler:t.objStart},dot:{toState:"traverse"},openBracket:{toState:"arrayVal",handler:t.arrayStart}}},expectBinOp:{tokenTypes:{binaryOp:{toState:"expectOperand"},pipe:{toState:"expectTransform"},dot:{toState:"traverse"},question:{toState:"ternaryMid",handler:t.ternaryStart}},completable:!0},expectTransform:{tokenTypes:{identifier:{toState:"postTransform",handler:t.transform}}},expectObjKey:{tokenTypes:{identifier:{toState:"expectKeyValSep",handler:t.objKey},closeCurl:{toState:"expectBinOp"}}},expectKeyValSep:{tokenTypes:{colon:{toState:"objVal"}}},postTransform:{tokenTypes:{openParen:{toState:"argVal"},binaryOp:{toState:"expectOperand"},dot:{toState:"traverse"},openBracket:{toState:"filter"},pipe:{toState:"expectTransform"}},completable:!0},postArgs:{tokenTypes:{binaryOp:{toState:"expectOperand"},dot:{toState:"traverse"},openBracket:{toState:"filter"},pipe:{toState:"expectTransform"}},completable:!0},identifier:{tokenTypes:{binaryOp:{toState:"expectOperand"},dot:{toState:"traverse"},openBracket:{toState:"filter"},openParen:{toState:"argVal",handler:t.functionCall},pipe:{toState:"expectTransform"},question:{toState:"ternaryMid",handler:t.ternaryStart}},completable:!0},traverse:{tokenTypes:{identifier:{toState:"identifier"}}},filter:{subHandler:t.filter,endStates:{closeBracket:"identifier"}},subExpression:{subHandler:t.subExpression,endStates:{closeParen:"expectBinOp"}},argVal:{subHandler:t.argVal,endStates:{comma:"argVal",closeParen:"postArgs"}},objVal:{subHandler:t.objVal,endStates:{comma:"expectObjKey",closeCurl:"expectBinOp"}},arrayVal:{subHandler:t.arrayVal,endStates:{comma:"arrayVal",closeBracket:"expectBinOp"}},ternaryMid:{subHandler:t.ternaryMid,endStates:{colon:"ternaryEnd"}},ternaryEnd:{subHandler:t.ternaryEnd,completable:!0}}})),Vg=St(((e,t)=>{var o=Ao(),i=o(ui()),n=o(pi()),s=au(),r=Hg().states;t.exports=(function(){function a(l,d,u){(0,i.default)(this,a),this._grammar=l,this._state="expectOperand",this._tree=null,this._exprStr=d||"",this._relative=!1,this._stopMap=u||{}}return(0,n.default)(a,[{key:"addToken",value:function(d){if(this._state==="complete")throw new Error("Cannot add a new token to a completed Parser");var u=r[this._state],p=this._exprStr;if(this._exprStr+=d.raw,u.subHandler){this._subParser||this._startSubExpression(p);var c=this._subParser.addToken(d);if(c){if(this._endSubExpression(),this._parentStop)return c;this._state=c}}else if(u.tokenTypes[d.type]){var m=u.tokenTypes[d.type],v=s[d.type];m.handler&&(v=m.handler),v&&v.call(this,d),m.toState&&(this._state=m.toState)}else{if(this._stopMap[d.type])return this._stopMap[d.type];throw new Error("Token ".concat(d.raw," (").concat(d.type,") unexpected in expression: ").concat(this._exprStr))}return!1}},{key:"addTokens",value:function(d){d.forEach(this.addToken,this)}},{key:"complete",value:function(){if(this._cursor&&!r[this._state].completable)throw new Error("Unexpected end of expression: ".concat(this._exprStr));return this._subParser&&this._endSubExpression(),this._state="complete",this._cursor?this._tree:null}},{key:"isRelative",value:function(){return this._relative}},{key:"_endSubExpression",value:function(){r[this._state].subHandler.call(this,this._subParser.complete()),this._subParser=null}},{key:"_placeAtCursor",value:function(d){this._cursor?(this._cursor.right=d,this._setParent(d,this._cursor)):this._tree=d,this._cursor=d}},{key:"_placeBeforeCursor",value:function(d){this._cursor=this._cursor._parent,this._placeAtCursor(d)}},{key:"_setParent",value:function(d,u){Object.defineProperty(d,"_parent",{value:u,writable:!0})}},{key:"_startSubExpression",value:function(d){var u=r[this._state].endStates;u||(this._parentStop=!0,u=this._stopMap),this._subParser=new a(this._grammar,d,u)}}]),a})()})),qg=St(((e,t)=>{var o=Ao(),i=o(ui()),n=o(pi()),s=(function(){function r(a){(0,i.default)(this,r),a(this._resolve.bind(this),this._reject.bind(this))}return(0,n.default)(r,[{key:"catch",value:function(l){if(this.error)try{this._resolve(l(this.error))}catch(d){this._reject(d)}return this}},{key:"then",value:function(l,d){if(!this.error)try{this._resolve(l(this.value))}catch(u){this._reject(u)}return d&&this.catch(d),this}},{key:"_reject",value:function(l){this.value=void 0,this.error=l}},{key:"_resolve",value:function(l){l instanceof r?l.error?this._reject(l.error):this._resolve(l.value):(this.value=l,this.error=void 0)}}]),r})();s.all=function(r){return new s(function(a){a(r.map(function(l){for(;l instanceof s;){if(l.error)throw Error(l.error);l=l.value}return l}))})},s.resolve=function(r){return new s(function(a){return a(r)})},s.reject=function(r){return new s(function(a,l){return l(r)})},t.exports=s})),Kg=St(((e,t)=>{var o=Ao(),i=o(ui()),n=o(pi()),s=Bg(),r=Ug(),a=Vg(),l=qg();t.exports=(function(){function d(u,p){(0,i.default)(this,d),this._grammar=u,this._exprStr=p,this._ast=null}return(0,n.default)(d,[{key:"compile",value:function(){var p=new r(this._grammar),c=new a(this._grammar),m=p.tokenize(this._exprStr);return c.addTokens(m),this._ast=c.complete(),this}},{key:"eval",value:function(){var p=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};return this._eval(p,Promise)}},{key:"evalSync",value:function(){var p=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},c=this._eval(p,l);if(c.error)throw c.error;return c.value}},{key:"_eval",value:function(p,c){var m=this;return c.resolve().then(function(){var v=m._getAst();return new s(m._grammar,p,void 0,c).eval(v)})}},{key:"_getAst",value:function(){return this._ast||this.compile(),this._ast}}]),d})()})),Wg=St((e=>{e.getGrammar=function(){return{elements:{".":{type:"dot"},"[":{type:"openBracket"},"]":{type:"closeBracket"},"|":{type:"pipe"},"{":{type:"openCurl"},"}":{type:"closeCurl"},":":{type:"colon"},",":{type:"comma"},"(":{type:"openParen"},")":{type:"closeParen"},"?":{type:"question"},"+":{type:"binaryOp",precedence:30,eval:function(o,i){return o+i}},"-":{type:"binaryOp",precedence:30,eval:function(o,i){return o-i}},"*":{type:"binaryOp",precedence:40,eval:function(o,i){return o*i}},"/":{type:"binaryOp",precedence:40,eval:function(o,i){return o/i}},"//":{type:"binaryOp",precedence:40,eval:function(o,i){return Math.floor(o/i)}},"%":{type:"binaryOp",precedence:50,eval:function(o,i){return o%i}},"^":{type:"binaryOp",precedence:50,eval:function(o,i){return Math.pow(o,i)}},"==":{type:"binaryOp",precedence:20,eval:function(o,i){return o==i}},"!=":{type:"binaryOp",precedence:20,eval:function(o,i){return o!=i}},">":{type:"binaryOp",precedence:20,eval:function(o,i){return o>i}},">=":{type:"binaryOp",precedence:20,eval:function(o,i){return o>=i}},"<":{type:"binaryOp",precedence:20,eval:function(o,i){return o<i}},"<=":{type:"binaryOp",precedence:20,eval:function(o,i){return o<=i}},"&&":{type:"binaryOp",precedence:10,evalOnDemand:function(o,i){return o.eval().then(function(n){return n&&i.eval()})}},"||":{type:"binaryOp",precedence:10,evalOnDemand:function(o,i){return o.eval().then(function(n){return n||i.eval()})}},in:{type:"binaryOp",precedence:20,eval:function(o,i){return typeof i=="string"?i.indexOf(o)!==-1:Array.isArray(i)?i.some(function(n){return n===o}):!1}},"!":{type:"unaryOp",precedence:1/0,eval:function(o){return!o}}},functions:{},transforms:{}}}})),Es=Mg(St(((e,t)=>{var o=Ao(),i=o(Og()),n=o(ui()),s=o(pi()),r=Kg(),a=Wg().getGrammar,l=(function(){function d(){(0,n.default)(this,d),this.expr=this.expr.bind(this),this._grammar=a()}return(0,s.default)(d,[{key:"addBinaryOp",value:function(p,c,m,v){this._addGrammarElement(p,(0,i.default)({type:"binaryOp",precedence:c},v?"evalOnDemand":"eval",m))}},{key:"addFunction",value:function(p,c){this._grammar.functions[p]=c}},{key:"addFunctions",value:function(p){for(var c in p)this._grammar.functions[c]=p[c]}},{key:"addUnaryOp",value:function(p,c){this._addGrammarElement(p,{type:"unaryOp",weight:1/0,eval:c})}},{key:"addTransform",value:function(p,c){this._grammar.transforms[p]=c}},{key:"addTransforms",value:function(p){for(var c in p)this._grammar.transforms[c]=p[c]}},{key:"compile",value:function(p){return this.createExpression(p).compile()}},{key:"createExpression",value:function(p){return new r(this._grammar,p)}},{key:"getFunction",value:function(p){return this._grammar.functions[p]}},{key:"getTransform",value:function(p){return this._grammar.transforms[p]}},{key:"eval",value:function(p){var c=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{};return this.createExpression(p).eval(c)}},{key:"evalSync",value:function(p){var c=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{};return this.createExpression(p).evalSync(c)}},{key:"expr",value:function(p){for(var c=arguments.length,m=new Array(c>1?c-1:0),v=1;v<c;v++)m[v-1]=arguments[v];var x=p.reduce(function(A,T,R){var B=R<m.length?m[R]:"";return A+=T+B,A},"");return this.createExpression(x)}},{key:"removeOp",value:function(p){this._grammar.elements[p]&&(this._grammar.elements[p].type==="binaryOp"||this._grammar.elements[p].type==="unaryOp")&&delete this._grammar.elements[p]}},{key:"_addGrammarElement",value:function(p,c){this._grammar.elements[p]=c}}]),d})();t.exports=new l,t.exports.Jexl=l}))());"default"in Es&&Es.default;var Gg=e=>{e.trim()},Yg=()=>{const e=globalThis.Craft;if(typeof e?.t=="function")return(t,o,i)=>e.t(t,o,i)},Xg=e=>{const{translationCategory:t,translate:o,hostBridge:i,portalClassName:n,portalContainer:s,shadowRootSelectors:r}=e;t&&Gg(t),o??Yg(),i&&zf(i),n&&yg(n);const a={...s!==void 0?{portalContainer:s}:{},...r!==void 0?{shadowRootSelectors:r}:{}};(a.portalContainer!==void 0||a.shadowRootSelectors!==void 0)&&wg(a)},Jg=Symbol("pluginKitConfig"),Zg=qe({name:"PluginKitProvider",props:{translationCategory:{type:String,default:void 0},translate:{type:Function,default:void 0},hostBridge:{type:Object,default:void 0},portalClassName:{type:String,default:void 0},portalContainer:{type:Object,default:void 0},shadowRootSelectors:{type:Array,default:void 0}},setup(e,{slots:t}){const o={...e.translationCategory?{translationCategory:e.translationCategory}:{},...e.translate?{translate:e.translate}:{},...e.hostBridge?{hostBridge:e.hostBridge}:{},...e.portalClassName?{portalClassName:e.portalClassName}:{},...e.portalContainer!==void 0?{portalContainer:e.portalContainer}:{},...e.shadowRootSelectors?{shadowRootSelectors:e.shadowRootSelectors}:{}};return Xg(o),Fl(Jg,o),()=>t.default?.()}});const Qg=["aria-label"],Xt=qe({__name:"HelpTip",props:{text:{},label:{}},setup(e){let t;function o(a){a.key==="Escape"&&(a.stopPropagation(),t?.hide())}function i(a){t=a.currentTarget,document.removeEventListener("keydown",o,!0),a.detail.open&&document.addEventListener("keydown",o,!0)}function n(a){a.target===a.currentTarget&&a.currentTarget.clearTimers()}function s(a){const l=a.currentTarget;l.matches(":focus-within")?l.clearTimers():l.hide()}function r(a){const l=a.currentTarget;l.matches(":hover")&&l.clearTimers()}return Wi(()=>document.removeEventListener("keydown",o,!0)),(a,l)=>(L(),Dt(tt(M1),{class:"af-tooltip",content:e.text,placement:"top","close-delay":150,onPkOpenChange:i,onMouseover:n,onMouseleave:s,onFocusout:r},{default:yt(()=>[k("button",{slot:"trigger",type:"button",class:"af-help","aria-label":e.label},"?",8,Qg)]),_:1},8,["content"]))}}),t0={class:"visually-hidden","aria-live":"polite"},e0=["disabled","aria-label","onPointerdown","onKeydown"],o0={width:"12",height:"18",viewBox:"0 0 12 18","aria-hidden":"true"},i0=["cx","cy"],n0=["disabled","aria-label","onClick"],Wa=qe({__name:"SortableFields",props:{items:{},label:{},locked:{},readonly:{type:Boolean}},emits:["reorder","remove"],setup(e,{emit:t}){const o=e,i=t,n=Ot(),s=Ot(-1),r=Ot(-1),a=Ot(""),l=new WeakMap;let d=0;function u(E){return l.has(E)||l.set(E,++d),l.get(E)}let p=0,c=!1;function m(E,U){o.readonly||o.locked?.includes(o.items[U])||E.button!==0||o.items.length<2||(E.preventDefault(),p=E.clientY,c=!1,s.value=U,r.value=U,E.currentTarget.setPointerCapture(E.pointerId))}function v(E){if(s.value<0||Math.abs(E.clientY-p)<5&&!c)return;c=!0;const Y=[...n.value?.querySelectorAll(":scope > .af-sort-item")||[]].filter((V,q)=>q!==s.value);r.value=Y.filter(V=>{const q=V.getBoundingClientRect();return E.clientY>q.top+q.height/2}).length,E.clientY<100&&window.scrollBy(0,-12),E.clientY>window.innerHeight-70&&window.scrollBy(0,12)}function x(E,U){o.readonly||o.locked?.includes(o.items[E])||E===U||U<0||U>=o.items.length||(i("reorder",E,U),a.value=`Field moved to position ${U+1} of ${o.items.length}.`)}async function A(E){i("remove",E),await mo(),a.value=`Field removed. ${o.items.length} left.`;const U=[...n.value?.querySelectorAll(":scope > .af-sort-item > .af-remove-field")||[]];(U.slice(E).find(V=>!V.disabled)??U.slice(0,E).reverse().find(V=>!V.disabled)??n.value?.closest(".af-builder-panel")?.querySelector(".af-panel-header > :last-child"))?.focus()}function T(){c&&s.value>=0&&x(s.value,r.value),R()}function R(){s.value=-1,r.value=-1,c=!1}function B(E){return s.value<0||r.value===s.value?!1:r.value<s.value?E===r.value:E===r.value+1}return Wi(R),(E,U)=>(L(),F("div",{ref_key:"root",ref:n,class:ge(["af-sortable",{"af-sorting":s.value>=0}])},[k("p",t0,rt(a.value),1),(L(!0),F(vt,null,oe(e.items,(Y,V)=>(L(),F("div",{key:u(Y),class:ge(["af-sort-item",{"af-sort-item--dragging":s.value===V,"af-drop-before":B(V),"af-drop-after":s.value>=0&&r.value===e.items.length-1&&r.value!==s.value&&V===e.items.length-1}])},[k("button",{type:"button",class:"af-drag-handle",disabled:e.readonly||e.locked?.includes(Y),"aria-label":`Reorder ${e.label} field ${V+1}`,title:"Drag to reorder. Use Up or Down arrows to move with the keyboard.",onPointerdown:q=>m(q,V),onPointermove:v,onPointerup:T,onPointercancel:R,onLostpointercapture:R,onKeydown:[ba(En(q=>x(V,V-1),["prevent"]),["up"]),ba(En(q=>x(V,V+1),["prevent"]),["down"])]},[(L(),F("svg",o0,[(L(),F(vt,null,oe([[3,4],[9,4],[3,9],[9,9],[3,14],[9,14]],(q,nt)=>k("circle",{key:nt,cx:q[0],cy:q[1],r:"1.4",fill:"currentColor"},null,8,i0)),64))]))],40,e0),Ll(E.$slots,"default",{row:Y,index:V}),k("button",{type:"button",class:"af-remove-field",disabled:e.readonly||e.locked?.includes(Y),"aria-label":`Remove ${e.label} field ${V+1}`,title:"Remove field",onClick:q=>A(V)},"×",8,n0)],2))),128))],2))}}),s0=qe({__name:"NativeFieldPicker",props:{open:{type:Boolean},anchor:{},label:{}},emits:["close","show","hidden"],setup(e,{emit:t}){const o=e,i=t,n=Vu();let s;return Ho(()=>o.open,async r=>{if(r&&o.anchor){if(await mo(),!o.open||(s=new window.Garnish.HUD(o.anchor,{hudClass:"hud fld-library-hud af-native-field-picker-hud",orientations:["right","bottom","left"],showOnInit:!1,listenToMainResize:!0,onHide:()=>i("close")}),n.value=s.$main[0],s.$hud.attr({role:"dialog","aria-label":o.label}),await mo(),!o.open||!s))return;s.show(),i("show")}else if(s){const a=s;s=void 0,a.hide(),n.value=void 0,await mo(),a.destroy(),i("hidden")}}),Wi(()=>{s?.hide(),s?.destroy()}),(r,a)=>n.value?(L(),Dt(Cl,{key:0,to:n.value},[Ll(r.$slots,"default")],8,["to"])):Q("",!0)}}),r0=["disabled"],a0=["disabled"],l0={key:0,class:"af-banner af-banner--error",role:"alert"},c0={key:1,class:"af-banner af-banner--error",role:"alert"},d0={style:{margin:"0","padding-left":"18px"}},u0={key:2,class:"notice af-label-line"},p0={key:3,class:"notice"},h0={key:4,class:"notice"},f0=["disabled"],g0={id:"workflow-basics"},m0={class:"af-basics-heading"},v0={class:"af-label-line"},b0={class:"af-label-line"},y0={class:"af-basics-name"},k0={key:0,class:"af-error"},w0={class:"af-basics-description"},x0={key:0,class:"af-error"},_0={class:"af-setup-grid"},S0={class:"select fullwidth"},E0={key:0},C0={class:"select fullwidth"},A0=["value"],$0={key:0,class:"af-error"},T0={key:1},z0={class:"select fullwidth"},P0=["value"],M0={key:0,class:"af-error"},L0={class:"af-panel-header"},O0=["aria-expanded"],R0={class:"af-field-count"},I0={key:0,class:"af-shared-preview"},D0={class:"af-shared-instructions"},F0={key:0,class:"af-error"},N0={class:"af-context-options"},j0={key:1,class:"af-muted"},B0=["open"],U0=["onClick"],H0=["innerHTML"],V0={class:"af-field-heading"},q0={key:0,class:"af-field-status af-field-status--error"},K0={key:1,class:"af-instruction-preview"},W0={class:"af-row-body"},G0={key:0,class:"af-error"},Y0={class:"af-grid"},X0={class:"af-advanced"},J0={class:"af-toggle-list",style:{"margin-top":"12px"}},Z0={key:0,class:"af-card",style:{"margin-top":"14px"}},Q0={class:"af-grid"},t2={key:0,style:{"margin-top":"10px"}},e2=["for"],o2={class:"select fullwidth"},i2=["id","value","onChange"],n2=["value"],s2={class:"af-toggle-list",style:{"margin-top":"10px"}},r2={class:"af-panel-header"},a2=["aria-expanded"],l2={class:"af-field-count"},c2={key:0,class:"af-inline-note"},d2=["open"],u2=["onClick"],p2=["innerHTML"],h2={class:"af-field-heading"},f2={key:0,class:"af-field-status af-field-status--error"},g2={key:1,class:"af-field-status"},m2={key:2,class:"af-field-status af-field-status--attention"},v2={key:3,class:"af-instruction-preview"},b2=["disabled"],y2={key:0,class:"light"},k2={key:1,class:"af-error"},w2={class:"af-prompt"},x2={key:2,class:"af-attention-note"},_2={class:"af-advanced"},S2={class:"af-behavior-grid"},E2={class:"af-label-line"},C2=["for"],A2={class:"select fullwidth"},$2=["id","value","onChange"],T2=["disabled"],z2={class:"af-label-line"},P2=["for"],M2={class:"select fullwidth"},L2=["id","value","onChange"],O2={class:"af-row-options"},R2={class:"af-label-line"},I2={key:0,class:"af-format-help"},D2={key:0,class:"af-toggle-list"},F2={key:4},N2={key:1,class:"af-grid",style:{"margin-top":"14px"}},j2={class:"af-label-line"},B2=["for"],U2={class:"select fullwidth"},H2=["id","onUpdate:modelValue"],V2={key:0},q2={class:"af-label-line"},K2=["for"],W2=["id","max","value","onInput"],G2={key:0,class:"af-error",role:"alert"},Y2={key:1,class:"af-related-max"},X2={key:1},J2={class:"af-label-line"},Z2=["for"],Q2=["id","value"],tm={key:2,class:"af-error",role:"alert"},em={key:3,class:"af-related-warning",role:"status"},om={key:2,class:"af-card"},im={class:"af-label"},nm={class:"select fullwidth"},sm=["onUpdate:modelValue"],rm={key:0},am={key:3,class:"af-card"},lm={class:"af-grid"},cm={key:0,style:{"margin-top":"10px"}},dm=["for"],um={class:"select fullwidth"},pm=["id","value","onChange"],hm=["value"],fm={class:"af-toggle-list",style:{"margin-top":"10px"}},gm={key:1,class:"af-inline-note"},mm=["open"],vm={class:"af-disclosure-body af-advanced-fields"},bm={class:"af-label-line"},ym={class:"af-label-line"},km={class:"select fullwidth"},wm=["value"],xm={class:"af-label-line af-handle-label"},_m={key:0,class:"af-error"},Sm={class:"fld-library af-native-field-picker"},Em={class:"texticon search icon"},Cm={class:"fld-field-library",tabindex:"0",role:"group","aria-label":"Fields"},Am=["disabled","onClick"],$m=["innerHTML"],Tm={class:"field-name"},zm={class:"fld-element-label"},Pm={key:0,class:"fld-attribute"},Mm={class:"light",role:"status"},Lm=qe({__name:"WorkflowApp",props:{options:{}},setup(e){const t=Ot(),o=Ot(null),i=Ot(null),n=Ot(),s=Ot(""),r=Ot();let a=null,l;function d(w){i.value||(!(w.target instanceof Element)||!w.target.closest(".af-builder-panel"))&&te(null)}Pl(()=>{document.addEventListener("pointerdown",d);const w=t.value?.querySelector(".af-share-switch");w?.updateComplete?.then(()=>w.shadowRoot?.querySelector("input")?.setAttribute("aria-hidden","true"));const h=document.querySelector("#header");h&&(l=new ResizeObserver(()=>t.value?.style.setProperty("--af-header-offset",`${h.getBoundingClientRect().height}px`)),l.observe(h))}),Wi(()=>{l?.disconnect(),document.removeEventListener("pointerdown",d)});const p=e.options||{},c=Fo(p.workflow||{id:null,handle:"",name:"",description:"",scope:"entry",entryTypeUid:"",volumeUid:"",modelConfigUid:"",globalPrompt:"",actionButtonLabel:"",showUserPromptInput:!0,showOnSidebar:!1,visibility:"private",rows:[],contextRows:[]}),m=Ot(),v=xe({get:()=>c.id?c.showOnSidebar:m.value??c.scope==="asset",set:w=>{c.id?c.showOnSidebar=w:m.value=w}}),x=new Map((p.workflow?.rows||[]).filter(w=>p.workflow?.canConfigureAutomatic===!1&&w.requiresApproval===!1).map(w=>[w.targetFieldUid,JSON.parse(JSON.stringify(w))])),A=xe(()=>c.canEdit===!1||c.processing===!0),T=xe(()=>c.canConfigureAutomatic===!1?c.rows.filter(w=>w.requiresApproval===!1):[]),R=Ot([]),B=Ot(!1),E=Ot(p.metadataFields||[]),U=Array.isArray(p.imageTransforms)?p.imageTransforms:[];function Y(w){const h=typeof w.transform=="string"?w.transform:"";return h&&!U.some(g=>g.handle===h)?[...U,{handle:h,name:`${h} (missing)`}]:U}function V(w,h){h?w.transform=h:delete w.transform}const q=Ot(!1),nt=Ot(""),st=Ot({}),It=xe(()=>R.value.filter(w=>!w.contextOnly)),ae=xe(()=>R.value),At=xe(()=>(i.value==="context"?ae.value:It.value).filter(w=>`${w.name} ${w.handle||""}`.toLowerCase().includes(s.value.trim().toLowerCase()))),Pt=xe(()=>[{label:"Built-in fields",fields:At.value.filter(w=>w.uid.startsWith("__"))},{label:"Custom fields",fields:At.value.filter(w=>!w.uid.startsWith("__"))}].filter(w=>w.fields.length)),zt=xe(()=>c.scope==="entry"?c.entryTypeUid:c.volumeUid);function ct(w){return!!zt.value&&B.value&&!R.value.some(h=>h.uid===w)}function lt(w){return w.enabled!==!1&&!w.prompt?.trim()}function et(w){return R.value.find(h=>h.uid===w)?.iconSvg||""}function $t(w,h){return R.value.find(g=>g.uid===w)?.name||(w?"Unavailable field":h)}function le(w){return c.contextRows.some(h=>h.fieldUid===w)?"Already in context":c.rows.some(h=>h.targetFieldUid===w)?"Already in outputs":""}function Ht(w,h=!0){return w==null?h:w===!0||w===1||w==="1"}function Mt(){return{targetFieldUid:"",prompt:"",requiresApproval:!0,includeCurrentFieldValue:!0,overrideCurrentValue:!0,enabled:!0,seomatic:{includeSeoTitle:!0,includeSiteNamePosition:!0,includeSeoDescription:!0,includeSeoKeywords:!0},related:{mode:"topN",topN:25,forceUseCurrentValues:!1},link:{entry:{mode:"topN",count:10},category:{mode:"topN",count:10},asset:{mode:"topN",count:10}},assets:{metadata:["title","filename"],includeFile:!1,maxFiles:3}}}function hi(){c.rows=(c.rows||[]).map(w=>({...Mt(),...w,seomatic:{...Mt().seomatic,...w.seomatic||{}},related:{...Mt().related,...w.related||{}},link:{...Mt().link,...w.link||{}},assets:{...Mt().assets,...w.assets||{}}})),c.contextRows=(c.contextRows||[]).map(w=>({fieldUid:"",prompt:"",enabled:!0,...w,assets:{metadata:["title","filename"],includeFile:!1,maxFiles:1,...w.assets||{}}}))}hi();const ye=Fo(new Set),ke=Fo(new Set);c.rows.forEach((w,h)=>{(!c.id||h===0)&&ye.add(w)}),c.contextRows.forEach(w=>{c.id||ke.add(w)});function Ge(w,h){const g=w==="context"?ke:ye,W=o.value===w&&g.has(h);te(w),W?g.delete(h):g.add(h)}function te(w){o.value=w,w!=="output"&&ye.clear(),w!=="context"&&ke.clear()}async function fi(w){await mo();const g=t.value?.querySelector(w==="context"?"#workflow-source":"#workflow-outputs")?.querySelector(".af-sort-item:last-child");g?.scrollIntoView({behavior:"instant",block:"nearest"}),g?.querySelector("pk-textarea, textarea")?.focus({preventScroll:!0})}function gi(w,h){n.value=h.currentTarget,te(w),s.value="",i.value=w}function ro(w){gi("output",w)}function Fr(w){gi("context",w)}function f(w){const h=i.value;!h||le(w.uid)||(te(h),h==="output"?(c.rows.push({...Mt(),targetFieldUid:w.uid}),ye.add(c.rows[c.rows.length-1])):(c.contextRows.push({fieldUid:w.uid,prompt:"",enabled:!0,assets:{metadata:["title","filename"],includeFile:w.adapter==="assets",maxFiles:1}}),ke.add(c.contextRows[c.contextRows.length-1])),a=h,i.value=null)}function b(){if(!a)return;const w=a;a=null,fi(w)}function _(w){const h=w.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");return h&&!/^[a-z]/.test(h)?`workflow-${h}`:h}Ho(()=>c.name,(w,h)=>{!c.id&&(!c.handle||c.handle===_(h))&&(c.handle=_(w))});function P(w){return["seomatic","entries","categories","tags","link","assets"].includes(C(w.targetFieldUid))}function C(w){return R.value.find(h=>h.uid===w)?.adapter||""}function $(w){return R.value.find(h=>h.uid===w)?.seomaticSections||{}}function D(w){return["entries","categories","tags"].includes(C(w.targetFieldUid))}function I(w){return C(w.fieldUid)==="assets"||w.fieldUid==="__asset__:file"}function M(w){return st.value[w]?.[0]||""}async function z(w,h){const g=await fetch(w,{method:h===void 0?"GET":"POST",headers:h===void 0?{Accept:"application/json"}:{"Content-Type":"application/json",Accept:"application/json","X-CSRF-Token":window.Craft?.csrfTokenValue||""},body:h===void 0?void 0:JSON.stringify(h),credentials:"same-origin"}),W=await g.json();if(!g.ok||W.success===!1)throw Object.assign(new Error(W.error||`Request failed (${g.status})`),{payload:W});return W}async function K(){if(R.value=[],B.value=!1,!(!zt.value||!p.fieldsUrl))try{const w=await z(p.fieldsUrl,{scope:c.scope,entryTypeUid:c.entryTypeUid,volumeUid:c.volumeUid});R.value=Array.isArray(w.fields)?w.fields:[],B.value=!0,E.value=Array.isArray(w.metadataFields)?w.metadataFields:[]}catch(w){nt.value=w.message||"Could not load fields for this scope."}}Ho(zt,K,{immediate:!0});async function N(){q.value=!0,st.value={},nt.value="";try{const w=JSON.parse(JSON.stringify(c));w.showOnSidebar=v.value,w.rows=w.rows.map(g=>({...g,requiresApproval:Ht(g.requiresApproval),includeCurrentFieldValue:Ht(g.includeCurrentFieldValue),overrideCurrentValue:Ht(g.overrideCurrentValue),enabled:Ht(g.enabled),seomatic:Object.fromEntries(Object.entries(g.seomatic||{}).map(([W,O])=>[W,Ht(O)])),related:{...g.related,forceUseCurrentValues:Ht(g.related?.forceUseCurrentValues,!1)}})),w.contextRows=w.contextRows.map(g=>({...g,enabled:Ht(g.enabled)})),w.rows=w.rows.map(g=>x.get(g.targetFieldUid)||g);const h=await z(p.saveUrl,{workflow:w});if(window.Craft?.cp?.displayNotice("Workflow saved."),h.workflow){const g=c.rows.map((O,ee)=>ye.has(O)?ee:-1),W=c.contextRows.map((O,ee)=>ke.has(O)?ee:-1);Object.assign(c,h.workflow),hi(),ye.clear(),ke.clear(),g.forEach(O=>{c.rows[O]&&ye.add(c.rows[O])}),W.forEach(O=>{c.contextRows[O]&&ke.add(c.contextRows[O])})}window.history.replaceState({},"",h.editUrl||p.editUrl||window.location.href)}catch(w){const h=w.payload?.errors;h&&typeof h=="object"&&(st.value=h),nt.value=w.message||"Could not save this workflow."}finally{q.value=!1}}const H=xe(()=>p.isAdmin&&!!c.id&&!c.configManaged&&(!c.archived||p.canRestore!==!1));function Z(w){w.detail?.value==="save-to-config"?at():ht()}async function at(){if(q.value||A.value||!c.canSaveToConfig||!c.id)return;const w=`config/autofill/workflows/${c.handle}.yaml`;if(window.confirm(`Save this workflow to ${w}?

It becomes read-only here. Deploy the file and run “php craft up” to apply it on other environments. Delete the file and run “php craft up” to edit it here again.`)&&(await N(),!(nt.value||Object.keys(st.value).length))){q.value=!0;try{const h=await z(p.saveToConfigUrl,{id:c.id});Object.assign(c,h.workflow),window.Craft?.cp?.displayNotice(`Saved to ${w}.`)}catch(h){nt.value=h.message||"Could not save this workflow to config."}finally{q.value=!1}}}async function ht(){if(!(q.value||A.value||!p.isAdmin||!c.id)){q.value=!0,nt.value="";try{const w=await z(p.archiveUrl,{id:c.id,archived:!c.archived});c.archived=w.archived,window.Craft?.cp?.displayNotice(c.archived?"Workflow archived.":"Workflow restored.")}catch(w){nt.value=w.message||"Could not change the workflow archive status."}finally{q.value=!1}}}const ot=typeof p.relatedCandidateLimit=="number"?p.relatedCandidateLimit:0,Ct=new Intl.NumberFormat;function Lt(w){const h=Number(w.related?.topN);return Number.isInteger(h)&&h>=1&&(!ot||h<=ot)?"":ot?`Enter a whole number from 1 to ${Ct.format(ot)}.`:"Enter a whole number of 1 or more."}function ce(w){return R.value.find(h=>h.uid===w.targetFieldUid)?.candidateStats}function de(w){return w.related.mode==="all"?"All sends eligible titles alphabetically, up to the site’s limit. Best for small lists.":"Most popular sends the titles used most often in this field, then others alphabetically. Best for large lists."}function Ye(){return ot?`No more than ${Ct.format(ot)} titles are sent. Change this with relatedCandidateLimit in config/autofill.php (0 = no limit).`:"relatedCandidateLimit in config/autofill.php is 0, so every eligible title is sent."}function mi(w){const h=ce(w),g=c.modelConfigUid||p.defaultModelConfigUid||"",W=(p.modelConfigs||[]).find(cu=>cu.uid===g),O=Number(W?.contextWindow)||0;if(!h||!h.count||!O)return"";const ee=w.related.mode==="all"?ot||h.count:Number(w.related.topN)||0,$o=Math.min(h.count,ee),Nr=$o*(h.titleChars/h.count+3)/4/O;if(Nr<.25)return"";const lu=Math.min(100,Math.round(Nr*10)*10);return`These ${Ct.format($o)} candidate titles could use about ${lu}% of ${W.label||W.modelId}’s context window.`}function wt(w,h,g,W=!1){const O=g.target.value;w[h]=W?Number(O):String(O??"")}return(w,h)=>(L(),F("main",{ref_key:"page",ref:t,class:"af-page af-editor"},[(L(),Dt(Cl,{to:"#autofill-workflow-actions"},[k("button",{type:"button",class:"btn submit",disabled:q.value||A.value,onClick:N},rt(q.value?"Saving…":"Save workflow"),9,r0),H.value||c.canSaveToConfig?(L(),Dt(tt(fg),{key:0,placement:"bottom-end",onPkSelect:Z},{trigger:yt(()=>[k("button",{type:"button",class:"btn action-btn","aria-label":"Workflow actions",disabled:q.value||A.value},null,8,a0)]),default:yt(()=>[c.canSaveToConfig?(L(),Dt(tt(Va),{key:0,value:"save-to-config"},{default:yt(()=>[...h[23]||(h[23]=[bt("Save to config",-1)])]),_:1})):Q("",!0),H.value?(L(),Dt(tt(Va),{key:1,value:"toggle-archive"},{default:yt(()=>[bt(rt(c.archived?"Restore workflow":"Archive workflow"),1)]),_:1})):Q("",!0)]),_:1})):Q("",!0)])),nt.value?(L(),F("div",l0,rt(nt.value),1)):Q("",!0),Object.keys(st.value).length?(L(),F("div",c0,[k("ul",d0,[(L(!0),F(vt,null,oe(st.value,(g,W)=>(L(),F("li",{key:W},rt(g.join(" ")),1))),128))])])):Q("",!0),c.configManaged?(L(),F("p",u0,[h[24]||(h[24]=bt("Managed by a config file.",-1)),G(Xt,{label:"About config-managed workflows",text:`This workflow comes from ${c.configPath}. To change it, delete that file on your local site and run “php craft up”, make your changes here, then use Save to config again and deploy the file.`},null,8,["text"])])):A.value?(L(),F("p",p0,rt(c.processing?"This workflow is processing. Editing is available when generation finishes.":"You can view this workflow, but cannot edit it."),1)):Q("",!0),c.archived?(L(),F("p",h0,[h[25]||(h[25]=bt("This workflow is archived.",-1)),tt(p).canRestore===!1?(L(),F(vt,{key:0},[bt(" Autofill Lite can’t restore archived workflows.")],64)):Q("",!0)])):Q("",!0),k("fieldset",{disabled:A.value,style:{border:"0",padding:"0",margin:"0","min-width":"0"}},[k("section",g0,[k("div",m0,[k("div",v0,[h[26]||(h[26]=k("h2",null,"Workflow setup",-1)),G(Xt,{label:"About workflow setup",text:"Choose the content this workflow belongs to. Add the source information and fields to fill below."})]),k("div",b0,[G(tt(X1),{class:"af-share-switch",size:"sm",label:"Share",checked:c.visibility==="public",disabled:A.value,"onUpdate:checked":h[0]||(h[0]=g=>c.visibility=g?"public":"private")},null,8,["checked","disabled"]),G(Xt,{label:"About sharing",text:"When shared, users with the appropriate Craft permissions can find and run this workflow. Otherwise, it’s private to its creator and administrators."})])]),k("div",y0,[G(tt(Po),{class:"af-control",label:"Name",value:c.name,placeholder:"For example, Product descriptions",autocomplete:"off",onInput:h[1]||(h[1]=g=>wt(c,"name",g))},null,8,["value"]),M("name")?(L(),F("span",k0,rt(M("name")),1)):Q("",!0)]),k("div",w0,[G(tt(Po),{class:"af-control",label:"Description (optional)",value:c.description,placeholder:"Describe what this workflow does and when to use it",onInput:h[2]||(h[2]=g=>wt(c,"description",g))},null,8,["value"]),M("description")?(L(),F("span",x0,rt(M("description")),1)):Q("",!0)]),k("div",_0,[k("label",null,[h[28]||(h[28]=k("span",{class:"af-label"},"Content",-1)),k("div",S0,[Oe(k("select",{"onUpdate:modelValue":h[3]||(h[3]=g=>c.scope=g)},[...h[27]||(h[27]=[k("option",{value:"entry"},"Entries",-1),k("option",{value:"asset"},"Assets",-1)])],512),[[zo,c.scope]])])]),c.scope==="entry"?(L(),F("label",E0,[h[30]||(h[30]=k("span",{class:"af-label"},"Entry type",-1)),k("div",C0,[Oe(k("select",{"onUpdate:modelValue":h[4]||(h[4]=g=>c.entryTypeUid=g)},[h[29]||(h[29]=k("option",{value:""},"Select an entry type",-1)),(L(!0),F(vt,null,oe(tt(p).entryTypes,g=>(L(),F("option",{key:g.uid,value:g.uid},rt(g.name),9,A0))),128))],512),[[zo,c.entryTypeUid]])]),M("entryTypeUid")?(L(),F("span",$0,rt(M("entryTypeUid")),1)):Q("",!0)])):(L(),F("label",T0,[h[32]||(h[32]=k("span",{class:"af-label"},"Asset volume",-1)),k("div",z0,[Oe(k("select",{"onUpdate:modelValue":h[5]||(h[5]=g=>c.volumeUid=g)},[h[31]||(h[31]=k("option",{value:""},"Select an asset volume",-1)),(L(!0),F(vt,null,oe(tt(p).volumes,g=>(L(),F("option",{key:g.uid,value:g.uid},rt(g.name),9,P0))),128))],512),[[zo,c.volumeUid]])]),M("volumeUid")?(L(),F("span",M0,rt(M("volumeUid")),1)):Q("",!0)]))])]),k("div",{class:ge(["af-builder",`af-builder--${o.value}`])},[k("section",{class:ge(["af-card af-builder-panel",{"af-panel--active":o.value==="context"}]),id:"workflow-source",onClick:h[11]||(h[11]=g=>te("context"))},[k("div",L0,[k("h2",null,[k("button",{type:"button",class:"af-panel-tab","aria-expanded":o.value==="context",onClick:h[6]||(h[6]=g=>te("context"))},[h[33]||(h[33]=k("svg",{class:"af-role-icon",viewBox:"0 0 20 20",fill:"none",stroke:"currentColor","stroke-width":"1.5","aria-hidden":"true"},[k("path",{d:"M10 5C7 3 4 3 2 4v12c2-1 5-1 8 1 3-2 6-2 8-1V4c-2-1-5-1-8 1Zm0 0v12"})],-1)),h[34]||(h[34]=bt("Context ",-1)),k("span",R0,rt(c.contextRows.length),1)],8,O0),G(Xt,{label:"About context fields",text:"These fields supply information to the model. Autofill does not change their values. Select a field to edit its instructions."})]),G(tt(qa),{variant:"secondary",disabled:A.value||!zt.value,onClick:Fr},{default:yt(()=>[...h[35]||(h[35]=[bt("Add",-1)])]),_:1},8,["disabled"])]),o.value!=="context"&&c.globalPrompt?.trim()?(L(),F("p",I0,[h[36]||(h[36]=k("span",null,"Shared instructions",-1)),bt(rt(c.globalPrompt),1)])):Q("",!0),Oe(k("div",D0,[G(tt(ws),{class:"af-control",label:"Shared instructions (optional)",rows:"2",value:c.globalPrompt,placeholder:"Shared tone, quality, or compliance instructions",onInput:h[7]||(h[7]=g=>wt(c,"globalPrompt",g))},null,8,["value"]),M("globalPrompt")?(L(),F("span",F0,rt(M("globalPrompt")),1)):Q("",!0)],512),[[lh,o.value==="context"]]),k("div",N0,[G(tt(Yt),{class:"af-toggle",checked:c.showUserPromptInput,"onUpdate:checked":h[8]||(h[8]=g=>c.showUserPromptInput=g)},{default:yt(()=>[...h[37]||(h[37]=[bt("Allow additional instructions",-1)])]),_:1},8,["checked"])]),zt.value?Q("",!0):(L(),F("p",j0,"Choose a scope above to load context fields.")),G(Wa,{items:c.contextRows,label:"context",onReorder:h[9]||(h[9]=(g,W)=>c.contextRows.splice(W,0,c.contextRows.splice(g,1)[0])),onRemove:h[10]||(h[10]=g=>c.contextRows.splice(g,1))},{default:yt(({row:g,index:W})=>[k("details",{class:ge(["af-row",{"af-field--error":ct(g.fieldUid)}]),open:o.value==="context"&&ke.has(g)},[k("summary",{class:"af-row-head af-context-summary",onClick:En(O=>Ge("context",g),["prevent","stop"])},[et(g.fieldUid)?(L(),F("span",{key:0,class:"cp-icon medium af-field-type-icon","aria-hidden":"true",innerHTML:et(g.fieldUid)},null,8,H0)):Q("",!0),k("div",V0,[k("strong",null,rt($t(g.fieldUid,"Unassigned context field")),1),ct(g.fieldUid)?(L(),F("span",q0,"Unavailable")):g.prompt?.trim()?(L(),F("span",K0,rt(g.prompt),1)):Q("",!0)])],8,U0),k("div",W0,[ct(g.fieldUid)?(L(),F("p",G0,"This field is unavailable in the selected layout. Remove this card and add a replacement field.")):Q("",!0),k("div",Y0,[k("div",null,[G(tt(ws),{class:"af-control",label:"Instructions (optional)",rows:"2",value:g.prompt,placeholder:"How should the model interpret this field?",onInput:O=>wt(g,"prompt",O)},null,8,["value","onInput"])])]),k("details",X0,[h[45]||(h[45]=k("summary",null,"Advanced",-1)),k("div",J0,[G(tt(Yt),{class:"af-toggle",checked:g.enabled,"onUpdate:checked":O=>g.enabled=O},{default:yt(()=>[...h[38]||(h[38]=[bt("Row enabled",-1)])]),_:1},8,["checked","onUpdate:checked"])]),I(g)?(L(),F("div",Z0,[h[43]||(h[43]=k("strong",null,"Asset content",-1)),h[44]||(h[44]=k("details",{class:"af-format-help"},[k("summary",null,"Supported formats and file limits"),k("p",null,"Reads the first N selected assets in field order, up to the per-field limit below (1–20). Content support depends on the provider and model: JPEG, PNG, GIF, WebP, text/*, JSON, XML, and RTF are supported; PDFs are supported except with DeepSeek. Unsupported content stops the whole run. Each file is limited to 10 MiB, with a 20 MiB combined limit.")],-1)),k("div",Q0,[G(tt(Yt),{class:"af-toggle",checked:g.assets.includeFile,"onUpdate:checked":O=>g.assets.includeFile=O},{default:yt(()=>[...h[39]||(h[39]=[bt("Include file content",-1)])]),_:1},8,["checked","onUpdate:checked"]),k("div",null,[G(tt(Po),{class:"af-control",label:"Maximum assets",type:"number",min:"1",max:"20",value:g.assets.maxFiles,onInput:O=>wt(g.assets,"maxFiles",O,!0)},null,8,["value","onInput"])])]),g.assets.includeFile?(L(),F("div",t2,[k("label",{class:"af-label",for:`af-context-transform-${W}`},"Image version",8,e2),k("div",o2,[k("select",{id:`af-context-transform-${W}`,value:g.assets.transform||"",onChange:O=>V(g.assets,O.target.value)},[h[40]||(h[40]=k("option",{value:""},"Original file",-1)),(L(!0),F(vt,null,oe(Y(g.assets),O=>(L(),F("option",{key:O.handle,value:O.handle},rt(O.name),9,n2))),128))],40,i2)]),h[41]||(h[41]=k("p",{class:"af-muted"},"Sends this named image transform instead of the original image, within the same size limits. Files the transform can’t apply to, such as PDFs and text files, are sent unchanged; SVG and GIF images follow Craft’s transformSvgs and transformGifs settings. Transforms that haven’t been generated yet are created during the run.",-1))])):Q("",!0),k("div",s2,[h[42]||(h[42]=k("span",{class:"af-label"},"Metadata",-1)),(L(!0),F(vt,null,oe(E.value,O=>(L(),Dt(tt(Yt),{key:O.key,class:"af-toggle",checked:g.assets.metadata.includes(O.key),"onUpdate:checked":ee=>g.assets.metadata=ee?[...new Set([...g.assets.metadata,O.key])]:g.assets.metadata.filter($o=>$o!==O.key)},{default:yt(()=>[bt(rt(O.label),1)]),_:2},1032,["checked","onUpdate:checked"]))),128))])])):Q("",!0)])])],10,B0)]),_:1},8,["items"])],2),k("section",{class:ge(["af-card af-builder-panel",{"af-panel--active":o.value==="output"}]),id:"workflow-outputs",onClick:h[15]||(h[15]=g=>te("output"))},[k("div",r2,[k("h2",null,[k("button",{type:"button",class:"af-panel-tab","aria-expanded":o.value==="output",onClick:h[12]||(h[12]=g=>te("output"))},[h[46]||(h[46]=k("svg",{class:"af-role-icon",viewBox:"0 0 20 20",fill:"none",stroke:"currentColor","stroke-width":"1.5","aria-hidden":"true"},[k("path",{d:"m4 12 9-9 4 4-9 9-5 1 1-5Zm7-7 4 4M4 12l4 4"})],-1)),h[47]||(h[47]=bt("Output fields ",-1)),k("span",l2,rt(c.rows.length),1)],8,a2),G(Xt,{label:"About output fields",text:"Choose the fields Autofill will write, then give each one instructions. Drag the handles to reorder fields. Review and replacement rules are under Advanced."})]),G(tt(qa),{variant:"secondary",disabled:A.value||!zt.value,onClick:ro},{default:yt(()=>[...h[48]||(h[48]=[bt("Add",-1)])]),_:1},8,["disabled"])]),zt.value?Q("",!0):(L(),F("p",c2,"Choose an entry type or asset volume in Basics to see its fields.")),G(Wa,{items:c.rows,locked:T.value,readonly:A.value,label:"output",onReorder:h[13]||(h[13]=(g,W)=>c.rows.splice(W,0,c.rows.splice(g,1)[0])),onRemove:h[14]||(h[14]=g=>c.rows.splice(g,1))},{default:yt(({row:g,index:W})=>[k("details",{class:ge(["af-output",{"af-output--disabled":!g.enabled,"af-field--error":ct(g.targetFieldUid),"af-field--attention":!ct(g.targetFieldUid)&&lt(g)}]),open:o.value==="output"&&ye.has(g)},[k("summary",{class:"af-output-summary",onClick:En(O=>Ge("output",g),["prevent","stop"])},[et(g.targetFieldUid)?(L(),F("span",{key:0,class:"cp-icon medium af-field-type-icon","aria-hidden":"true",innerHTML:et(g.targetFieldUid)},null,8,p2)):Q("",!0),k("span",h2,[k("strong",null,rt($t(g.targetFieldUid,"Unassigned output field")),1),ct(g.targetFieldUid)?(L(),F("span",f2,"Unavailable")):g.enabled?lt(g)?(L(),F("span",m2,"Needs instructions")):g.prompt?.trim()?(L(),F("span",v2,rt(g.prompt),1)):Q("",!0):(L(),F("span",g2,"Disabled"))])],8,u2),k("fieldset",{class:"af-row-body",style:{border:"0",margin:"0","min-width":"0"},disabled:T.value.includes(g)},[T.value.includes(g)?(L(),F("p",y2,"Automatic output. You do not have permission to change this field.")):Q("",!0),ct(g.targetFieldUid)?(L(),F("p",k2,"This field is unavailable in the selected layout. Remove this card and add a replacement field.")):Q("",!0),k("div",w2,[G(tt(ws),{class:"af-control",label:"Instructions",value:g.prompt,rows:"2",placeholder:"For example, Write a concise product summary using only facts from the source information.",onInput:O=>wt(g,"prompt",O)},null,8,["value","onInput"])]),!ct(g.targetFieldUid)&&lt(g)?(L(),F("p",x2,"Add instructions so Autofill knows what to write.")):Q("",!0),k("details",_2,[h[69]||(h[69]=k("summary",null,"Advanced",-1)),k("div",S2,[k("div",null,[k("span",E2,[k("label",{class:"af-label",for:`af-review-${W}`},"Apply suggestions",8,C2),G(Xt,{label:"About review requirements",text:"Review before applying lets an editor inspect and edit the suggestion. Automatic application saves eligible suggestions without opening the review dialog."})]),k("div",A2,[k("select",{id:`af-review-${W}`,value:g.requiresApproval?"review":"automatic",onChange:O=>g.requiresApproval=O.target.value==="review"},[h[49]||(h[49]=k("option",{value:"review"},"Review before applying",-1)),k("option",{value:"automatic",disabled:c.canConfigureAutomatic===!1},"Apply automatically",8,T2)],40,$2)])]),k("div",null,[k("span",z2,[k("label",{class:"af-label",for:`af-existing-${W}`},"Existing content",8,P2),G(Xt,{label:"About replacing existing content",text:"Only fill empty fields preserves existing content. Replace existing content allows an accepted or automatically applied suggestion to change it."})]),k("div",M2,[k("select",{id:`af-existing-${W}`,value:g.overrideCurrentValue?"replace":"empty",onChange:O=>g.overrideCurrentValue=O.target.value==="replace"},[...h[50]||(h[50]=[k("option",{value:"empty"},"Only fill empty fields",-1),k("option",{value:"replace"},"Replace existing content",-1)])],40,L2)])])]),k("div",O2,[k("div",R2,[G(tt(Yt),{class:"af-toggle",checked:g.includeCurrentFieldValue,"onUpdate:checked":O=>g.includeCurrentFieldValue=O},{default:yt(()=>[...h[51]||(h[51]=[bt("Use the current value as context",-1)])]),_:1},8,["checked","onUpdate:checked"]),G(Xt,{label:"About current values as context",text:"Includes this field's current content in the AI instructions. This is separate from whether Autofill may replace the value."})]),G(tt(Yt),{class:"af-toggle",checked:g.enabled,"onUpdate:checked":O=>g.enabled=O},{default:yt(()=>[...h[52]||(h[52]=[bt("Output enabled",-1)])]),_:1},8,["checked","onUpdate:checked"])]),P(g)?(L(),F("details",I2,[h[68]||(h[68]=k("summary",null,"Field-specific options",-1)),C(g.targetFieldUid)==="seomatic"?(L(),F("div",D2,[h[57]||(h[57]=k("strong",null,"SEO prompt includes",-1)),$(g.targetFieldUid).seoTitle?(L(),Dt(tt(Yt),{key:0,class:"af-toggle",checked:g.seomatic.includeSeoTitle,"onUpdate:checked":O=>g.seomatic.includeSeoTitle=O},{default:yt(()=>[...h[53]||(h[53]=[bt("SEO title and source",-1)])]),_:1},8,["checked","onUpdate:checked"])):Q("",!0),$(g.targetFieldUid).siteNamePosition?(L(),Dt(tt(Yt),{key:1,class:"af-toggle",checked:g.seomatic.includeSiteNamePosition,"onUpdate:checked":O=>g.seomatic.includeSiteNamePosition=O},{default:yt(()=>[...h[54]||(h[54]=[bt("Site name position and source",-1)])]),_:1},8,["checked","onUpdate:checked"])):Q("",!0),$(g.targetFieldUid).seoDescription?(L(),Dt(tt(Yt),{key:2,class:"af-toggle",checked:g.seomatic.includeSeoDescription,"onUpdate:checked":O=>g.seomatic.includeSeoDescription=O},{default:yt(()=>[...h[55]||(h[55]=[bt("SEO description and source",-1)])]),_:1},8,["checked","onUpdate:checked"])):Q("",!0),$(g.targetFieldUid).seoKeywords?(L(),Dt(tt(Yt),{key:3,class:"af-toggle",checked:g.seomatic.includeSeoKeywords,"onUpdate:checked":O=>g.seomatic.includeSeoKeywords=O},{default:yt(()=>[...h[56]||(h[56]=[bt("SEO keywords and source",-1)])]),_:1},8,["checked","onUpdate:checked"])):Q("",!0),Object.values($(g.targetFieldUid)).some(Boolean)?Q("",!0):(L(),F("p",F2,"Enable supported SEO sections in the SEOmatic field settings."))])):Q("",!0),D(g)?(L(),F("div",N2,[k("div",null,[k("span",j2,[k("label",{class:"af-label",for:`af-related-mode-${W}`},"Related selection",8,B2),G(Xt,{label:"About related selection",text:de(g)},null,8,["text"])]),k("div",U2,[Oe(k("select",{id:`af-related-mode-${W}`,"onUpdate:modelValue":O=>g.related.mode=O},[...h[58]||(h[58]=[k("option",{value:"topN"},"Most popular",-1),k("option",{value:"all"},"All",-1)])],8,H2),[[zo,g.related.mode]])])]),g.related.mode==="topN"?(L(),F("div",V2,[k("span",q2,[k("label",{class:"af-label",for:`af-related-count-${W}`},"Number of titles",8,K2),tt(ot)?(L(),Dt(Xt,{key:0,label:"About the title limit",text:Ye()},null,8,["text"])):Q("",!0)]),k("input",{id:`af-related-count-${W}`,class:"text fullwidth",type:"number",min:"1",max:tt(ot)||void 0,value:g.related.topN,onInput:O=>wt(g.related,"topN",O,!0)},null,40,W2),Lt(g)?(L(),F("span",G2,rt(Lt(g)),1)):tt(ot)?(L(),F("span",Y2,"Max "+rt(tt(Ct).format(tt(ot))),1)):Q("",!0)])):(L(),F("div",X2,[k("span",J2,[k("label",{class:"af-label",for:`af-related-count-${W}`},"Number of titles",8,Z2),G(Xt,{label:"About the title limit",text:Ye()},null,8,["text"])]),k("input",{id:`af-related-count-${W}`,class:"text fullwidth",type:"text",readonly:"",tabindex:"-1",value:tt(ot)?`Up to ${tt(Ct).format(tt(ot))}`:"Every title"},null,8,Q2)])),G(tt(Yt),{class:"af-toggle af-related-keep",checked:g.related.forceUseCurrentValues,"onUpdate:checked":O=>g.related.forceUseCurrentValues=O},{default:yt(()=>[...h[59]||(h[59]=[bt("Keep selected related items first",-1)])]),_:1},8,["checked","onUpdate:checked"]),tt(p).relatedCandidateLimitError?(L(),F("p",tm,rt(tt(p).relatedCandidateLimitError),1)):mi(g)?(L(),F("p",em,rt(mi(g)),1)):Q("",!0)])):Q("",!0),C(g.targetFieldUid)==="link"?(L(),F("div",om,[h[61]||(h[61]=k("strong",null,"Link candidate scope",-1)),(L(),F(vt,null,oe(["entry","category","asset"],O=>k("div",{key:O,class:"af-grid",style:{"margin-top":"12px"}},[k("label",null,[k("span",im,rt(O)+" links",1),k("div",nm,[Oe(k("select",{"onUpdate:modelValue":ee=>g.link[O].mode=ee},[...h[60]||(h[60]=[k("option",{value:"topN"},"Top N",-1),k("option",{value:"mostRecent"},"Most recent",-1),k("option",{value:"all"},"All",-1),k("option",{value:"none"},"None",-1)])],8,sm),[[zo,g.link[O].mode]])])]),["all","none"].includes(g.link[O].mode)?Q("",!0):(L(),F("div",rm,[G(tt(Po),{class:"af-control",label:"Candidate count",type:"number",min:"1",max:"250",value:g.link[O].count,onInput:ee=>wt(g.link[O],"count",ee,!0)},null,8,["value","onInput"])]))])),64))])):Q("",!0),C(g.targetFieldUid)==="assets"?(L(),F("div",am,[h[66]||(h[66]=k("strong",null,"Asset context",-1)),h[67]||(h[67]=k("details",{class:"af-format-help"},[k("summary",null,"Supported formats and file limits"),k("p",null,"Reads the first N selected assets in field order, up to the per-field limit below (1–20). Content support depends on the provider and model: JPEG, PNG, GIF, WebP, text/*, JSON, XML, and RTF are supported; PDFs are supported except with DeepSeek. Unsupported content stops the whole run. Each file is limited to 10 MiB, with a 20 MiB combined limit.")],-1)),k("div",lm,[G(tt(Yt),{class:"af-toggle",checked:g.assets.includeFile,"onUpdate:checked":O=>g.assets.includeFile=O},{default:yt(()=>[...h[62]||(h[62]=[bt("Include file content",-1)])]),_:1},8,["checked","onUpdate:checked"]),k("div",null,[G(tt(Po),{class:"af-control",label:"Maximum assets",type:"number",min:"1",max:"20",value:g.assets.maxFiles,onInput:O=>wt(g.assets,"maxFiles",O,!0)},null,8,["value","onInput"])])]),g.assets.includeFile?(L(),F("div",cm,[k("label",{class:"af-label",for:`af-output-transform-${W}`},"Image version",8,dm),k("div",um,[k("select",{id:`af-output-transform-${W}`,value:g.assets.transform||"",onChange:O=>V(g.assets,O.target.value)},[h[63]||(h[63]=k("option",{value:""},"Original file",-1)),(L(!0),F(vt,null,oe(Y(g.assets),O=>(L(),F("option",{key:O.handle,value:O.handle},rt(O.name),9,hm))),128))],40,pm)]),h[64]||(h[64]=k("p",{class:"af-muted"},"Sends this named image transform instead of the original image, within the same size limits. Files the transform can’t apply to, such as PDFs and text files, are sent unchanged; SVG and GIF images follow Craft’s transformSvgs and transformGifs settings. Transforms that haven’t been generated yet are created during the run.",-1))])):Q("",!0),k("div",fm,[h[65]||(h[65]=k("span",{class:"af-label"},"Metadata",-1)),(L(!0),F(vt,null,oe(E.value,O=>(L(),Dt(tt(Yt),{key:O.key,class:"af-toggle",checked:g.assets.metadata.includes(O.key),"onUpdate:checked":ee=>g.assets.metadata=ee?[...new Set([...g.assets.metadata,O.key])]:g.assets.metadata.filter($o=>$o!==O.key)},{default:yt(()=>[bt(rt(O.label),1)]),_:2},1032,["checked","onUpdate:checked"]))),128))])])):Q("",!0)])):Q("",!0)])],8,b2)],10,d2)]),_:1},8,["items","locked","readonly"]),c.rows.length?Q("",!0):(L(),F("p",gm,"Add an output field to tell Autofill what to write."))],2)],2),k("details",{class:"af-setup-details af-settings-disclosure af-advanced",open:!!st.value.handle},[h[73]||(h[73]=k("summary",null,"Advanced",-1)),k("div",vm,[k("div",bm,[G(tt(Yt),{class:"af-toggle",checked:v.value,"onUpdate:checked":h[16]||(h[16]=g=>v.value=g)},{default:yt(()=>[bt(rt(c.scope==="entry"?"Show this workflow in the entry sidebar":"Show this workflow in the asset sidebar"),1)]),_:1},8,["checked"]),G(Xt,{label:"About sidebar placement",text:"Shows the workflow on matching content editors. It can also be attached to an inline Autofill field."})]),k("label",null,[k("span",ym,[h[70]||(h[70]=k("span",{class:"af-label"},"Model",-1)),G(Xt,{label:"About workflow models",text:"Use the site’s default model or choose an enabled configuration from Autofill settings."})]),k("div",km,[Oe(k("select",{"onUpdate:modelValue":h[17]||(h[17]=g=>c.modelConfigUid=g)},[h[71]||(h[71]=k("option",{value:""},"Default model",-1)),(L(!0),F(vt,null,oe(tt(p).modelConfigs,g=>(L(),F("option",{key:g.uid,value:g.uid},rt(g.label||g.modelId||g.provider),9,wm))),128))],512),[[zo,c.modelConfigUid]])])]),G(tt(Po),{class:"af-control",label:"Action button label",value:c.actionButtonLabel,placeholder:"Autofill",onInput:h[18]||(h[18]=g=>wt(c,"actionButtonLabel",g))},null,8,["value"]),k("div",null,[k("div",xm,[h[72]||(h[72]=k("label",{class:"af-label",for:"af-workflow-handle"},"Handle",-1)),G(Xt,{label:"About workflow handles",text:"Autofill fields connect to this handle. Changing it can disconnect existing field references."})]),Oe(k("input",{id:"af-workflow-handle","onUpdate:modelValue":h[19]||(h[19]=g=>c.handle=g),class:"text fullwidth code",placeholder:"product-descriptions",autocomplete:"off"},null,512),[[ma,c.handle]]),M("handle")?(L(),F("span",_m,rt(M("handle")),1)):Q("",!0)])])],8,mm),G(s0,{open:i.value!==null,anchor:n.value,label:i.value==="context"?"Add context field":"Add output field",onClose:h[21]||(h[21]=g=>i.value=null),onShow:h[22]||(h[22]=g=>r.value?.focus()),onHidden:b},{default:yt(()=>[k("div",Sm,[k("div",Em,[Oe(k("input",{ref_key:"fieldSearchInput",ref:r,"onUpdate:modelValue":h[20]||(h[20]=g=>s.value=g),class:"text fullwidth",type:"search","aria-label":"Search fields",placeholder:"Search",autocomplete:"off"},null,512),[[ma,s.value]])]),k("div",Cm,[(L(!0),F(vt,null,oe(Pt.value,g=>(L(),F("div",{key:g.label,class:"fld-field-group"},[k("h6",null,rt(g.label),1),(L(!0),F(vt,null,oe(g.fields,W=>(L(),F("button",{key:W.uid,type:"button",class:"fld-element fld-field af-native-field-choice",disabled:!!le(W.uid),onClick:O=>f(W)},[W.iconSvg?(L(),F("span",{key:0,class:"cp-icon medium","aria-hidden":"true",innerHTML:W.iconSvg},null,8,$m)):Q("",!0),k("span",Tm,[k("span",zm,[k("h4",null,rt(W.name)+rt(i.value==="output"&&W.availableInLiteVersion===!1?" · Pro":""),1)]),le(W.uid)||W.handle?(L(),F("span",Pm,[k("span",{class:ge(["smalltext light fld-attribute-label",{code:!le(W.uid)}])},rt(le(W.uid)||W.handle),3)])):Q("",!0)])],8,Am))),128))]))),128)),k("p",Mm,rt(At.value.length?"":s.value?"No matching fields.":"No fields available for this content type."),1)])])]),_:1},8,["open","anchor","label"])],8,f0)],512))}});window.AutofillPluginKitDialog=pg;for(const e of document.querySelectorAll("[data-autofill-vue-root]")){const t=JSON.parse(e.dataset.options||"{}");$h({setup:()=>()=>xo(Zg,{translationCategory:"autofill"},{default:()=>xo(Lm,{options:t})})}).mount(e)}
