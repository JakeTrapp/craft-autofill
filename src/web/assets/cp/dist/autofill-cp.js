/**
* @vue/shared v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/function Bs(e){const t=Object.create(null);for(const o of e.split(","))t[o]=1;return o=>o in t}const ut={},$o=[],we=()=>{},Ua=()=>!1,An=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&(e.charCodeAt(2)>122||e.charCodeAt(2)<97),Us=e=>e.startsWith("onUpdate:"),Rt=Object.assign,Hs=(e,t)=>{const o=e.indexOf(t);o>-1&&e.splice(o,1)},ou=Object.prototype.hasOwnProperty,dt=(e,t)=>ou.call(e,t),X=Array.isArray,To=e=>Ni(e)==="[object Map]",$n=e=>Ni(e)==="[object Set]",Ir=e=>Ni(e)==="[object Date]",tt=e=>typeof e=="function",xt=e=>typeof e=="string",de=e=>typeof e=="symbol",pt=e=>e!==null&&typeof e=="object",Ha=e=>(pt(e)||tt(e))&&tt(e.then)&&tt(e.catch),Va=Object.prototype.toString,Ni=e=>Va.call(e),iu=e=>Ni(e).slice(8,-1),qa=e=>Ni(e)==="[object Object]",Vs=e=>xt(e)&&e!=="NaN"&&e[0]!=="-"&&""+parseInt(e,10)===e,mi=Bs(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"),Tn=e=>{const t=Object.create(null);return(o=>t[o]||(t[o]=e(o)))},nu=/-\w/g,Ye=Tn(e=>e.replace(nu,t=>t.slice(1).toUpperCase())),su=/\B([A-Z])/g,Ze=Tn(e=>e.replace(su,"-$1").toLowerCase()),Ka=Tn(e=>e.charAt(0).toUpperCase()+e.slice(1)),Zn=Tn(e=>e?`on${Ka(e)}`:""),Ge=(e,t)=>!Object.is(e,t),Ji=(e,...t)=>{for(let o=0;o<e.length;o++)e[o](...t)},Wa=(e,t,o,i=!1)=>{Object.defineProperty(e,t,{configurable:!0,enumerable:!1,writable:i,value:o})},rn=e=>{const t=parseFloat(e);return isNaN(t)?e:t};let Dr;const zn=()=>Dr||(Dr=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});function qs(e){if(X(e)){const t={};for(let o=0;o<e.length;o++){const i=e[o],n=xt(i)?cu(i):qs(i);if(n)for(const s in n)t[s]=n[s]}return t}else if(xt(e)||pt(e))return e}const ru=/;(?![^(]*\))/g,au=/:([^]+)/,lu=/\/\*[^]*?\*\//g;function cu(e){const t={};return e.replace(lu,"").split(ru).forEach(o=>{if(o){const i=o.split(au);i.length>1&&(t[i[0].trim()]=i[1].trim())}}),t}function le(e){let t="";if(xt(e))t=e;else if(X(e))for(let o=0;o<e.length;o++){const i=le(e[o]);i&&(t+=i+" ")}else if(pt(e))for(const o in e)e[o]&&(t+=o+" ");return t.trim()}const du="itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,readonly",uu=Bs(du);function Ga(e){return!!e||e===""}function pu(e,t){if(e.length!==t.length)return!1;let o=!0;for(let i=0;o&&i<e.length;i++)o=Pn(e[i],t[i]);return o}function Pn(e,t){if(e===t)return!0;let o=Ir(e),i=Ir(t);if(o||i)return o&&i?e.getTime()===t.getTime():!1;if(o=de(e),i=de(t),o||i)return e===t;if(o=X(e),i=X(t),o||i)return o&&i?pu(e,t):!1;if(o=pt(e),i=pt(t),o||i){if(!o||!i)return!1;const n=Object.keys(e).length,s=Object.keys(t).length;if(n!==s)return!1;for(const r in e){const a=e.hasOwnProperty(r),l=t.hasOwnProperty(r);if(a&&!l||!a&&l||!Pn(e[r],t[r]))return!1}}return String(e)===String(t)}function hu(e,t){return e.findIndex(o=>Pn(o,t))}const Ya=e=>!!(e&&e.__v_isRef===!0),at=e=>xt(e)?e:e==null?"":X(e)||pt(e)&&(e.toString===Va||!tt(e.toString))?Ya(e)?at(e.value):JSON.stringify(e,Xa,2):String(e),Xa=(e,t)=>Ya(t)?Xa(e,t.value):To(t)?{[`Map(${t.size})`]:[...t.entries()].reduce((o,[i,n],s)=>(o[Qn(i,s)+" =>"]=n,o),{})}:$n(t)?{[`Set(${t.size})`]:[...t.values()].map(o=>Qn(o))}:de(t)?Qn(t):pt(t)&&!X(t)&&!qa(t)?String(t):t,Qn=(e,t="")=>{var o;return de(e)?`Symbol(${(o=e.description)!=null?o:t})`:e};/**
* @vue/reactivity v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/let qt;class fu{constructor(t=!1){this.detached=t,this._active=!0,this._on=0,this.effects=[],this.cleanups=[],this._isPaused=!1,this.parent=qt,!t&&qt&&(this.index=(qt.scopes||(qt.scopes=[])).push(this)-1)}get active(){return this._active}pause(){if(this._active){this._isPaused=!0;let t,o;if(this.scopes)for(t=0,o=this.scopes.length;t<o;t++)this.scopes[t].pause();for(t=0,o=this.effects.length;t<o;t++)this.effects[t].pause()}}resume(){if(this._active&&this._isPaused){this._isPaused=!1;let t,o;if(this.scopes)for(t=0,o=this.scopes.length;t<o;t++)this.scopes[t].resume();for(t=0,o=this.effects.length;t<o;t++)this.effects[t].resume()}}run(t){if(this._active){const o=qt;try{return qt=this,t()}finally{qt=o}}}on(){++this._on===1&&(this.prevScope=qt,qt=this)}off(){this._on>0&&--this._on===0&&(qt=this.prevScope,this.prevScope=void 0)}stop(t){if(this._active){this._active=!1;let o,i;for(o=0,i=this.effects.length;o<i;o++)this.effects[o].stop();for(this.effects.length=0,o=0,i=this.cleanups.length;o<i;o++)this.cleanups[o]();if(this.cleanups.length=0,this.scopes){for(o=0,i=this.scopes.length;o<i;o++)this.scopes[o].stop(!0);this.scopes.length=0}if(!this.detached&&this.parent&&!t){const n=this.parent.scopes.pop();n&&n!==this&&(this.parent.scopes[this.index]=n,n.index=this.index)}this.parent=void 0}}}function gu(){return qt}let ht;const ts=new WeakSet;class Ja{constructor(t){this.fn=t,this.deps=void 0,this.depsTail=void 0,this.flags=5,this.next=void 0,this.cleanup=void 0,this.scheduler=void 0,qt&&qt.active&&qt.effects.push(this)}pause(){this.flags|=64}resume(){this.flags&64&&(this.flags&=-65,ts.has(this)&&(ts.delete(this),this.trigger()))}notify(){this.flags&2&&!(this.flags&32)||this.flags&8||Qa(this)}run(){if(!(this.flags&1))return this.fn();this.flags|=2,Fr(this),tl(this);const t=ht,o=ce;ht=this,ce=!0;try{return this.fn()}finally{el(this),ht=t,ce=o,this.flags&=-3}}stop(){if(this.flags&1){for(let t=this.deps;t;t=t.nextDep)Gs(t);this.deps=this.depsTail=void 0,Fr(this),this.onStop&&this.onStop(),this.flags&=-2}}trigger(){this.flags&64?ts.add(this):this.scheduler?this.scheduler():this.runIfDirty()}runIfDirty(){ys(this)&&this.run()}get dirty(){return ys(this)}}let Za=0,vi,bi;function Qa(e,t=!1){if(e.flags|=8,t){e.next=bi,bi=e;return}e.next=vi,vi=e}function Ks(){Za++}function Ws(){if(--Za>0)return;if(bi){let t=bi;for(bi=void 0;t;){const o=t.next;t.next=void 0,t.flags&=-9,t=o}}let e;for(;vi;){let t=vi;for(vi=void 0;t;){const o=t.next;if(t.next=void 0,t.flags&=-9,t.flags&1)try{t.trigger()}catch(i){e||(e=i)}t=o}}if(e)throw e}function tl(e){for(let t=e.deps;t;t=t.nextDep)t.version=-1,t.prevActiveLink=t.dep.activeLink,t.dep.activeLink=t}function el(e){let t,o=e.depsTail,i=o;for(;i;){const n=i.prevDep;i.version===-1?(i===o&&(o=n),Gs(i),mu(i)):t=i,i.dep.activeLink=i.prevActiveLink,i.prevActiveLink=void 0,i=n}e.deps=t,e.depsTail=o}function ys(e){for(let t=e.deps;t;t=t.nextDep)if(t.dep.version!==t.version||t.dep.computed&&(ol(t.dep.computed)||t.dep.version!==t.version))return!0;return!!e._dirty}function ol(e){if(e.flags&4&&!(e.flags&16)||(e.flags&=-17,e.globalVersion===Ci)||(e.globalVersion=Ci,!e.isSSR&&e.flags&128&&(!e.deps&&!e._dirty||!ys(e))))return;e.flags|=2;const t=e.dep,o=ht,i=ce;ht=e,ce=!0;try{tl(e);const n=e.fn(e._value);(t.version===0||Ge(n,e._value))&&(e.flags|=128,e._value=n,t.version++)}catch(n){throw t.version++,n}finally{ht=o,ce=i,el(e),e.flags&=-3}}function Gs(e,t=!1){const{dep:o,prevSub:i,nextSub:n}=e;if(i&&(i.nextSub=n,e.prevSub=void 0),n&&(n.prevSub=i,e.nextSub=void 0),o.subs===e&&(o.subs=i,!i&&o.computed)){o.computed.flags&=-5;for(let s=o.computed.deps;s;s=s.nextDep)Gs(s,!0)}!t&&!--o.sc&&o.map&&o.map.delete(o.key)}function mu(e){const{prevDep:t,nextDep:o}=e;t&&(t.nextDep=o,e.prevDep=void 0),o&&(o.prevDep=t,e.nextDep=void 0)}let ce=!0;const il=[];function De(){il.push(ce),ce=!1}function Fe(){const e=il.pop();ce=e===void 0?!0:e}function Fr(e){const{cleanup:t}=e;if(e.cleanup=void 0,t){const o=ht;ht=void 0;try{t()}finally{ht=o}}}let Ci=0;class vu{constructor(t,o){this.sub=t,this.dep=o,this.version=o.version,this.nextDep=this.prevDep=this.nextSub=this.prevSub=this.prevActiveLink=void 0}}class Ys{constructor(t){this.computed=t,this.version=0,this.activeLink=void 0,this.subs=void 0,this.map=void 0,this.key=void 0,this.sc=0,this.__v_skip=!0}track(t){if(!ht||!ce||ht===this.computed)return;let o=this.activeLink;if(o===void 0||o.sub!==ht)o=this.activeLink=new vu(ht,this),ht.deps?(o.prevDep=ht.depsTail,ht.depsTail.nextDep=o,ht.depsTail=o):ht.deps=ht.depsTail=o,nl(o);else if(o.version===-1&&(o.version=this.version,o.nextDep)){const i=o.nextDep;i.prevDep=o.prevDep,o.prevDep&&(o.prevDep.nextDep=i),o.prevDep=ht.depsTail,o.nextDep=void 0,ht.depsTail.nextDep=o,ht.depsTail=o,ht.deps===o&&(ht.deps=i)}return o}trigger(t){this.version++,Ci++,this.notify(t)}notify(t){Ks();try{for(let o=this.subs;o;o=o.prevSub)o.sub.notify()&&o.sub.dep.notify()}finally{Ws()}}}function nl(e){if(e.dep.sc++,e.sub.flags&4){const t=e.dep.computed;if(t&&!e.dep.subs){t.flags|=20;for(let i=t.deps;i;i=i.nextDep)nl(i)}const o=e.dep.subs;o!==e&&(e.prevSub=o,o&&(o.nextSub=e)),e.dep.subs=e}}const ks=new WeakMap,co=Symbol(""),ws=Symbol(""),Ai=Symbol("");function Mt(e,t,o){if(ce&&ht){let i=ks.get(e);i||ks.set(e,i=new Map);let n=i.get(o);n||(i.set(o,n=new Ys),n.map=i,n.key=o),n.track()}}function Me(e,t,o,i,n,s){const r=ks.get(e);if(!r){Ci++;return}const a=l=>{l&&l.trigger()};if(Ks(),t==="clear")r.forEach(a);else{const l=X(e),d=l&&Vs(o);if(l&&o==="length"){const u=Number(i);r.forEach((p,c)=>{(c==="length"||c===Ai||!de(c)&&c>=u)&&a(p)})}else switch((o!==void 0||r.has(void 0))&&a(r.get(o)),d&&a(r.get(Ai)),t){case"add":l?d&&a(r.get("length")):(a(r.get(co)),To(e)&&a(r.get(ws)));break;case"delete":l||(a(r.get(co)),To(e)&&a(r.get(ws)));break;case"set":To(e)&&a(r.get(co));break}}Ws()}function xo(e){const t=ct(e);return t===e?t:(Mt(t,"iterate",Ai),se(e)?t:t.map(zt))}function Mn(e){return Mt(e=ct(e),"iterate",Ai),e}const bu={__proto__:null,[Symbol.iterator](){return es(this,Symbol.iterator,zt)},concat(...e){return xo(this).concat(...e.map(t=>X(t)?xo(t):t))},entries(){return es(this,"entries",e=>(e[1]=zt(e[1]),e))},every(e,t){return Ae(this,"every",e,t,void 0,arguments)},filter(e,t){return Ae(this,"filter",e,t,o=>o.map(zt),arguments)},find(e,t){return Ae(this,"find",e,t,zt,arguments)},findIndex(e,t){return Ae(this,"findIndex",e,t,void 0,arguments)},findLast(e,t){return Ae(this,"findLast",e,t,zt,arguments)},findLastIndex(e,t){return Ae(this,"findLastIndex",e,t,void 0,arguments)},forEach(e,t){return Ae(this,"forEach",e,t,void 0,arguments)},includes(...e){return os(this,"includes",e)},indexOf(...e){return os(this,"indexOf",e)},join(e){return xo(this).join(e)},lastIndexOf(...e){return os(this,"lastIndexOf",e)},map(e,t){return Ae(this,"map",e,t,void 0,arguments)},pop(){return di(this,"pop")},push(...e){return di(this,"push",e)},reduce(e,...t){return Nr(this,"reduce",e,t)},reduceRight(e,...t){return Nr(this,"reduceRight",e,t)},shift(){return di(this,"shift")},some(e,t){return Ae(this,"some",e,t,void 0,arguments)},splice(...e){return di(this,"splice",e)},toReversed(){return xo(this).toReversed()},toSorted(e){return xo(this).toSorted(e)},toSpliced(...e){return xo(this).toSpliced(...e)},unshift(...e){return di(this,"unshift",e)},values(){return es(this,"values",zt)}};function es(e,t,o){const i=Mn(e),n=i[t]();return i!==e&&!se(e)&&(n._next=n.next,n.next=()=>{const s=n._next();return s.done||(s.value=o(s.value)),s}),n}const yu=Array.prototype;function Ae(e,t,o,i,n,s){const r=Mn(e),a=r!==e&&!se(e),l=r[t];if(l!==yu[t]){const p=l.apply(e,s);return a?zt(p):p}let d=o;r!==e&&(a?d=function(p,c){return o.call(this,zt(p),c,e)}:o.length>2&&(d=function(p,c){return o.call(this,p,c,e)}));const u=l.call(r,d,i);return a&&n?n(u):u}function Nr(e,t,o,i){const n=Mn(e);let s=o;return n!==e&&(se(e)?o.length>3&&(s=function(r,a,l){return o.call(this,r,a,l,e)}):s=function(r,a,l){return o.call(this,r,zt(a),l,e)}),n[t](s,...i)}function os(e,t,o){const i=ct(e);Mt(i,"iterate",Ai);const n=i[t](...o);return(n===-1||n===!1)&&Zs(o[0])?(o[0]=ct(o[0]),i[t](...o)):n}function di(e,t,o=[]){De(),Ks();const i=ct(e)[t].apply(e,o);return Ws(),Fe(),i}const ku=Bs("__proto__,__v_isRef,__isVue"),sl=new Set(Object.getOwnPropertyNames(Symbol).filter(e=>e!=="arguments"&&e!=="caller").map(e=>Symbol[e]).filter(de));function wu(e){de(e)||(e=String(e));const t=ct(this);return Mt(t,"has",e),t.hasOwnProperty(e)}class rl{constructor(t=!1,o=!1){this._isReadonly=t,this._isShallow=o}get(t,o,i){if(o==="__v_skip")return t.__v_skip;const n=this._isReadonly,s=this._isShallow;if(o==="__v_isReactive")return!n;if(o==="__v_isReadonly")return n;if(o==="__v_isShallow")return s;if(o==="__v_raw")return i===(n?s?Pu:dl:s?cl:ll).get(t)||Object.getPrototypeOf(t)===Object.getPrototypeOf(i)?t:void 0;const r=X(t);if(!n){let l;if(r&&(l=bu[o]))return l;if(o==="hasOwnProperty")return wu}const a=Reflect.get(t,o,Ot(t)?t:i);if((de(o)?sl.has(o):ku(o))||(n||Mt(t,"get",o),s))return a;if(Ot(a)){const l=r&&Vs(o)?a:a.value;return n&&pt(l)?_s(l):l}return pt(a)?n?_s(a):zo(a):a}}class al extends rl{constructor(t=!1){super(!1,t)}set(t,o,i,n){let s=t[o];if(!this._isShallow){const l=Xe(s);if(!se(i)&&!Xe(i)&&(s=ct(s),i=ct(i)),!X(t)&&Ot(s)&&!Ot(i))return l||(s.value=i),!0}const r=X(t)&&Vs(o)?Number(o)<t.length:dt(t,o),a=Reflect.set(t,o,i,Ot(t)?t:n);return t===ct(n)&&(r?Ge(i,s)&&Me(t,"set",o,i):Me(t,"add",o,i)),a}deleteProperty(t,o){const i=dt(t,o);t[o];const n=Reflect.deleteProperty(t,o);return n&&i&&Me(t,"delete",o,void 0),n}has(t,o){const i=Reflect.has(t,o);return(!de(o)||!sl.has(o))&&Mt(t,"has",o),i}ownKeys(t){return Mt(t,"iterate",X(t)?"length":co),Reflect.ownKeys(t)}}class xu extends rl{constructor(t=!1){super(!0,t)}set(t,o){return!0}deleteProperty(t,o){return!0}}const _u=new al,Su=new xu,Eu=new al(!0);const xs=e=>e,Ki=e=>Reflect.getPrototypeOf(e);function Cu(e,t,o){return function(...i){const n=this.__v_raw,s=ct(n),r=To(s),a=e==="entries"||e===Symbol.iterator&&r,l=e==="keys"&&r,d=n[e](...i),u=o?xs:t?an:zt;return!t&&Mt(s,"iterate",l?ws:co),{next(){const{value:p,done:c}=d.next();return c?{value:p,done:c}:{value:a?[u(p[0]),u(p[1])]:u(p),done:c}},[Symbol.iterator](){return this}}}}function Wi(e){return function(...t){return e==="delete"?!1:e==="clear"?void 0:this}}function Au(e,t){const o={get(n){const s=this.__v_raw,r=ct(s),a=ct(n);e||(Ge(n,a)&&Mt(r,"get",n),Mt(r,"get",a));const{has:l}=Ki(r),d=t?xs:e?an:zt;if(l.call(r,n))return d(s.get(n));if(l.call(r,a))return d(s.get(a));s!==r&&s.get(n)},get size(){const n=this.__v_raw;return!e&&Mt(ct(n),"iterate",co),n.size},has(n){const s=this.__v_raw,r=ct(s),a=ct(n);return e||(Ge(n,a)&&Mt(r,"has",n),Mt(r,"has",a)),n===a?s.has(n):s.has(n)||s.has(a)},forEach(n,s){const r=this,a=r.__v_raw,l=ct(a),d=t?xs:e?an:zt;return!e&&Mt(l,"iterate",co),a.forEach((u,p)=>n.call(s,d(u),d(p),r))}};return Rt(o,e?{add:Wi("add"),set:Wi("set"),delete:Wi("delete"),clear:Wi("clear")}:{add(n){!t&&!se(n)&&!Xe(n)&&(n=ct(n));const s=ct(this);return Ki(s).has.call(s,n)||(s.add(n),Me(s,"add",n,n)),this},set(n,s){!t&&!se(s)&&!Xe(s)&&(s=ct(s));const r=ct(this),{has:a,get:l}=Ki(r);let d=a.call(r,n);d||(n=ct(n),d=a.call(r,n));const u=l.call(r,n);return r.set(n,s),d?Ge(s,u)&&Me(r,"set",n,s):Me(r,"add",n,s),this},delete(n){const s=ct(this),{has:r,get:a}=Ki(s);let l=r.call(s,n);l||(n=ct(n),l=r.call(s,n)),a&&a.call(s,n);const d=s.delete(n);return l&&Me(s,"delete",n,void 0),d},clear(){const n=ct(this),s=n.size!==0,r=n.clear();return s&&Me(n,"clear",void 0,void 0),r}}),["keys","values","entries",Symbol.iterator].forEach(n=>{o[n]=Cu(n,e,t)}),o}function Xs(e,t){const o=Au(e,t);return(i,n,s)=>n==="__v_isReactive"?!e:n==="__v_isReadonly"?e:n==="__v_raw"?i:Reflect.get(dt(o,n)&&n in i?o:i,n,s)}const $u={get:Xs(!1,!1)},Tu={get:Xs(!1,!0)},zu={get:Xs(!0,!1)};const ll=new WeakMap,cl=new WeakMap,dl=new WeakMap,Pu=new WeakMap;function Mu(e){switch(e){case"Object":case"Array":return 1;case"Map":case"Set":case"WeakMap":case"WeakSet":return 2;default:return 0}}function Lu(e){return e.__v_skip||!Object.isExtensible(e)?0:Mu(iu(e))}function zo(e){return Xe(e)?e:Js(e,!1,_u,$u,ll)}function Ou(e){return Js(e,!1,Eu,Tu,cl)}function _s(e){return Js(e,!0,Su,zu,dl)}function Js(e,t,o,i,n){if(!pt(e)||e.__v_raw&&!(t&&e.__v_isReactive))return e;const s=Lu(e);if(s===0)return e;const r=n.get(e);if(r)return r;const a=new Proxy(e,s===2?i:o);return n.set(e,a),a}function Po(e){return Xe(e)?Po(e.__v_raw):!!(e&&e.__v_isReactive)}function Xe(e){return!!(e&&e.__v_isReadonly)}function se(e){return!!(e&&e.__v_isShallow)}function Zs(e){return e?!!e.__v_raw:!1}function ct(e){const t=e&&e.__v_raw;return t?ct(t):e}function Ru(e){return!dt(e,"__v_skip")&&Object.isExtensible(e)&&Wa(e,"__v_skip",!0),e}const zt=e=>pt(e)?zo(e):e,an=e=>pt(e)?_s(e):e;function Ot(e){return e?e.__v_isRef===!0:!1}function Tt(e){return ul(e,!1)}function Iu(e){return ul(e,!0)}function ul(e,t){return Ot(e)?e:new Du(e,t)}class Du{constructor(t,o){this.dep=new Ys,this.__v_isRef=!0,this.__v_isShallow=!1,this._rawValue=o?t:ct(t),this._value=o?t:zt(t),this.__v_isShallow=o}get value(){return this.dep.track(),this._value}set value(t){const o=this._rawValue,i=this.__v_isShallow||se(t)||Xe(t);t=i?t:ct(t),Ge(t,o)&&(this._rawValue=t,this._value=i?t:zt(t),this.dep.trigger())}}function it(e){return Ot(e)?e.value:e}const Fu={get:(e,t,o)=>t==="__v_raw"?e:it(Reflect.get(e,t,o)),set:(e,t,o,i)=>{const n=e[t];return Ot(n)&&!Ot(o)?(n.value=o,!0):Reflect.set(e,t,o,i)}};function pl(e){return Po(e)?e:new Proxy(e,Fu)}class Nu{constructor(t,o,i){this.fn=t,this.setter=o,this._value=void 0,this.dep=new Ys(this),this.__v_isRef=!0,this.deps=void 0,this.depsTail=void 0,this.flags=16,this.globalVersion=Ci-1,this.next=void 0,this.effect=this,this.__v_isReadonly=!o,this.isSSR=i}notify(){if(this.flags|=16,!(this.flags&8)&&ht!==this)return Qa(this,!0),!0}get value(){const t=this.dep.track();return ol(this),t&&(t.version=this.dep.version),this._value}set value(t){this.setter&&this.setter(t)}}function ju(e,t,o=!1){let i,n;return tt(e)?i=e:(i=e.get,n=e.set),new Nu(i,n,o)}const Gi={},ln=new WeakMap;let ro;function Bu(e,t=!1,o=ro){if(o){let i=ln.get(o);i||ln.set(o,i=[]),i.push(e)}}function Uu(e,t,o=ut){const{immediate:i,deep:n,once:s,scheduler:r,augmentJob:a,call:l}=o,d=L=>n?L:se(L)||n===!1||n===0?Le(L,1):Le(L);let u,p,c,m,v=!1,x=!1;if(Ot(e)?(p=()=>e.value,v=se(e)):Po(e)?(p=()=>d(e),v=!0):X(e)?(x=!0,v=e.some(L=>Po(L)||se(L)),p=()=>e.map(L=>{if(Ot(L))return L.value;if(Po(L))return d(L);if(tt(L))return l?l(L,2):L()})):tt(e)?t?p=l?()=>l(e,2):e:p=()=>{if(c){De();try{c()}finally{Fe()}}const L=ro;ro=u;try{return l?l(e,3,[m]):e(m)}finally{ro=L}}:p=we,t&&n){const L=p,W=n===!0?1/0:n;p=()=>Le(L(),W)}const A=gu(),$=()=>{u.stop(),A&&A.active&&Hs(A.effects,u)};if(s&&t){const L=t;t=(...W)=>{L(...W),$()}}let D=x?new Array(e.length).fill(Gi):Gi;const O=L=>{if(!(!(u.flags&1)||!u.dirty&&!L))if(t){const W=u.run();if(n||v||(x?W.some((U,J)=>Ge(U,D[J])):Ge(W,D))){c&&c();const U=ro;ro=u;try{const J=[W,D===Gi?void 0:x&&D[0]===Gi?[]:D,m];D=W,l?l(t,3,J):t(...J)}finally{ro=U}}}else u.run()};return a&&a(O),u=new Ja(p),u.scheduler=r?()=>r(O,!1):O,m=L=>Bu(L,!1,u),c=u.onStop=()=>{const L=ln.get(u);if(L){if(l)l(L,4);else for(const W of L)W();ln.delete(u)}},t?i?O(!0):D=u.run():r?r(O.bind(null,!0),!0):u.run(),$.pause=u.pause.bind(u),$.resume=u.resume.bind(u),$.stop=$,$}function Le(e,t=1/0,o){if(t<=0||!pt(e)||e.__v_skip||(o=o||new Map,(o.get(e)||0)>=t))return e;if(o.set(e,t),t--,Ot(e))Le(e.value,t,o);else if(X(e))for(let i=0;i<e.length;i++)Le(e[i],t,o);else if($n(e)||To(e))e.forEach(i=>{Le(i,t,o)});else if(qa(e)){for(const i in e)Le(e[i],t,o);for(const i of Object.getOwnPropertySymbols(e))Object.prototype.propertyIsEnumerable.call(e,i)&&Le(e[i],t,o)}return e}/**
* @vue/runtime-core v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/function ji(e,t,o,i){try{return i?e(...i):e()}catch(n){Ln(n,t,o)}}function xe(e,t,o,i){if(tt(e)){const n=ji(e,t,o,i);return n&&Ha(n)&&n.catch(s=>{Ln(s,t,o)}),n}if(X(e)){const n=[];for(let s=0;s<e.length;s++)n.push(xe(e[s],t,o,i));return n}}function Ln(e,t,o,i=!0){const n=t?t.vnode:null,{errorHandler:s,throwUnhandledErrorInProduction:r}=t&&t.appContext.config||ut;if(t){let a=t.parent;const l=t.proxy,d=`https://vuejs.org/error-reference/#runtime-${o}`;for(;a;){const u=a.ec;if(u){for(let p=0;p<u.length;p++)if(u[p](e,l,d)===!1)return}a=a.parent}if(s){De(),ji(s,null,10,[e,l,d]),Fe();return}}Hu(e,o,n,i,r)}function Hu(e,t,o,i=!0,n=!1){if(n)throw e;console.error(e)}const jt=[];let ve=-1;const Mo=[];let Ve=null,Eo=0;const hl=Promise.resolve();let cn=null;function Lo(e){const t=cn||hl;return e?t.then(this?e.bind(this):e):t}function Vu(e){let t=ve+1,o=jt.length;for(;t<o;){const i=t+o>>>1,n=jt[i],s=$i(n);s<e||s===e&&n.flags&2?t=i+1:o=i}return t}function Qs(e){if(!(e.flags&1)){const t=$i(e),o=jt[jt.length-1];!o||!(e.flags&2)&&t>=$i(o)?jt.push(e):jt.splice(Vu(t),0,e),e.flags|=1,fl()}}function fl(){cn||(cn=hl.then(ml))}function qu(e){X(e)?Mo.push(...e):Ve&&e.id===-1?Ve.splice(Eo+1,0,e):e.flags&1||(Mo.push(e),e.flags|=1),fl()}function jr(e,t,o=ve+1){for(;o<jt.length;o++){const i=jt[o];if(i&&i.flags&2){if(e&&i.id!==e.uid)continue;jt.splice(o,1),o--,i.flags&4&&(i.flags&=-2),i(),i.flags&4||(i.flags&=-2)}}}function gl(e){if(Mo.length){const t=[...new Set(Mo)].sort((o,i)=>$i(o)-$i(i));if(Mo.length=0,Ve){Ve.push(...t);return}for(Ve=t,Eo=0;Eo<Ve.length;Eo++){const o=Ve[Eo];o.flags&4&&(o.flags&=-2),o.flags&8||o(),o.flags&=-2}Ve=null,Eo=0}}const $i=e=>e.id==null?e.flags&2?-1:1/0:e.id;function ml(e){try{for(ve=0;ve<jt.length;ve++){const t=jt[ve];t&&!(t.flags&8)&&(t.flags&4&&(t.flags&=-2),ji(t,t.i,t.i?15:14),t.flags&4||(t.flags&=-2))}}finally{for(;ve<jt.length;ve++){const t=jt[ve];t&&(t.flags&=-2)}ve=-1,jt.length=0,gl(),cn=null,(jt.length||Mo.length)&&ml()}}let Lt=null,vl=null;function dn(e){const t=Lt;return Lt=e,vl=e&&e.type.__scopeId||null,t}function mt(e,t=Lt,o){if(!t||e._n)return e;const i=(...n)=>{i._d&&hn(-1);const s=dn(t);let r;try{r=e(...n)}finally{dn(s),i._d&&hn(1)}return r};return i._n=!0,i._c=!0,i._d=!0,i}function $e(e,t){if(Lt===null)return e;const o=Fn(Lt),i=e.dirs||(e.dirs=[]);for(let n=0;n<t.length;n++){let[s,r,a,l=ut]=t[n];s&&(tt(s)&&(s={mounted:s,updated:s}),s.deep&&Le(r),i.push({dir:s,instance:o,value:r,oldValue:void 0,arg:a,modifiers:l}))}return e}function eo(e,t,o,i){const n=e.dirs,s=t&&t.dirs;for(let r=0;r<n.length;r++){const a=n[r];s&&(a.oldValue=s[r].value);let l=a.dir[i];l&&(De(),xe(l,o,8,[e.el,a,e,t]),Fe())}}const bl=Symbol("_vte"),Ku=e=>e.__isTeleport,yi=e=>e&&(e.disabled||e.disabled===""),Br=e=>e&&(e.defer||e.defer===""),Ur=e=>typeof SVGElement<"u"&&e instanceof SVGElement,Hr=e=>typeof MathMLElement=="function"&&e instanceof MathMLElement,Ss=(e,t)=>{const o=e&&e.to;return xt(o)?t?t(o):null:o},yl={name:"Teleport",__isTeleport:!0,process(e,t,o,i,n,s,r,a,l,d){const{mc:u,pc:p,pbc:c,o:{insert:m,querySelector:v,createText:x,createComment:A}}=d,$=yi(t.props);let{shapeFlag:D,children:O,dynamicChildren:L}=t;if(e==null){const W=t.el=x(""),U=t.anchor=x("");m(W,o,i),m(U,o,i);const J=(nt,ot)=>{D&16&&u(O,nt,ot,n,s,r,a,l)},et=()=>{const nt=t.target=Ss(t.props,v),ot=wl(nt,t,x,m);nt&&(r!=="svg"&&Ur(nt)?r="svg":r!=="mathml"&&Hr(nt)&&(r="mathml"),n&&n.isCE&&(n.ce._teleportTargets||(n.ce._teleportTargets=new Set)).add(nt),$||(J(nt,ot),Zi(t,!1)))};$&&(J(o,U),Zi(t,!0)),Br(t.props)?(t.el.__isMounted=!1,Nt(()=>{et(),delete t.el.__isMounted},s)):et()}else{if(Br(t.props)&&e.el.__isMounted===!1){Nt(()=>{yl.process(e,t,o,i,n,s,r,a,l,d)},s);return}t.el=e.el,t.targetStart=e.targetStart;const W=t.anchor=e.anchor,U=t.target=e.target,J=t.targetAnchor=e.targetAnchor,et=yi(e.props),nt=et?o:U,ot=et?W:J;if(r==="svg"||Ur(U)?r="svg":(r==="mathml"||Hr(U))&&(r="mathml"),L?(c(e.dynamicChildren,L,nt,n,s,r,a),ir(e,t,!0)):l||p(e,t,nt,ot,n,s,r,a,!1),$)et?t.props&&e.props&&t.props.to!==e.props.to&&(t.props.to=e.props.to):Yi(t,o,W,d,1);else if((t.props&&t.props.to)!==(e.props&&e.props.to)){const Pt=t.target=Ss(t.props,v);Pt&&Yi(t,Pt,null,d,0)}else et&&Yi(t,U,J,d,1);Zi(t,$)}},remove(e,t,o,{um:i,o:{remove:n}},s){const{shapeFlag:r,children:a,anchor:l,targetStart:d,targetAnchor:u,target:p,props:c}=e;if(p&&(n(d),n(u)),s&&n(l),r&16){const m=s||!yi(c);for(let v=0;v<a.length;v++){const x=a[v];i(x,t,o,m,!!x.dynamicChildren)}}},move:Yi,hydrate:Wu};function Yi(e,t,o,{o:{insert:i},m:n},s=2){s===0&&i(e.targetAnchor,t,o);const{el:r,anchor:a,shapeFlag:l,children:d,props:u}=e,p=s===2;if(p&&i(r,t,o),(!p||yi(u))&&l&16)for(let c=0;c<d.length;c++)n(d[c],t,o,2);p&&i(a,t,o)}function Wu(e,t,o,i,n,s,{o:{nextSibling:r,parentNode:a,querySelector:l,insert:d,createText:u}},p){function c(x,A,$,D){A.anchor=p(r(x),A,a(x),o,i,n,s),A.targetStart=$,A.targetAnchor=D}const m=t.target=Ss(t.props,l),v=yi(t.props);if(m){const x=m._lpa||m.firstChild;if(t.shapeFlag&16)if(v)c(e,t,x,x&&r(x));else{t.anchor=r(e);let A=x;for(;A;){if(A&&A.nodeType===8){if(A.data==="teleport start anchor")t.targetStart=A;else if(A.data==="teleport anchor"){t.targetAnchor=A,m._lpa=t.targetAnchor&&r(t.targetAnchor);break}}A=r(A)}t.targetAnchor||wl(m,t,u,d),p(x&&r(x),t,m,o,i,n,s)}Zi(t,v)}else v&&t.shapeFlag&16&&c(e,t,e,r(e));return t.anchor&&r(t.anchor)}const kl=yl;function Zi(e,t){const o=e.ctx;if(o&&o.ut){let i,n;for(t?(i=e.el,n=e.anchor):(i=e.targetStart,n=e.targetAnchor);i&&i!==n;)i.nodeType===1&&i.setAttribute("data-v-owner",o.uid),i=i.nextSibling;o.ut()}}function wl(e,t,o,i){const n=t.targetStart=o(""),s=t.targetAnchor=o("");return n[bl]=s,e&&(i(n,e),i(s,e)),s}const Gu=Symbol("_leaveCb");function tr(e,t){e.shapeFlag&6&&e.component?(e.transition=t,tr(e.component.subTree,t)):e.shapeFlag&128?(e.ssContent.transition=t.clone(e.ssContent),e.ssFallback.transition=t.clone(e.ssFallback)):e.transition=t}function je(e,t){return tt(e)?Rt({name:e.name},t,{setup:e}):e}function xl(e){e.ids=[e.ids[0]+e.ids[2]+++"-",0,0]}const un=new WeakMap;function ki(e,t,o,i,n=!1){if(X(e)){e.forEach((v,x)=>ki(v,t&&(X(t)?t[x]:t),o,i,n));return}if(Oo(i)&&!n){i.shapeFlag&512&&i.type.__asyncResolved&&i.component.subTree.component&&ki(e,t,o,i.component.subTree);return}const s=i.shapeFlag&4?Fn(i.component):i.el,r=n?null:s,{i:a,r:l}=e,d=t&&t.r,u=a.refs===ut?a.refs={}:a.refs,p=a.setupState,c=ct(p),m=p===ut?Ua:v=>dt(c,v);if(d!=null&&d!==l){if(Vr(t),xt(d))u[d]=null,m(d)&&(p[d]=null);else if(Ot(d)){d.value=null;const v=t;v.k&&(u[v.k]=null)}}if(tt(l))ji(l,a,12,[r,u]);else{const v=xt(l),x=Ot(l);if(v||x){const A=()=>{if(e.f){const $=v?m(l)?p[l]:u[l]:l.value;if(n)X($)&&Hs($,s);else if(X($))$.includes(s)||$.push(s);else if(v)u[l]=[s],m(l)&&(p[l]=u[l]);else{const D=[s];l.value=D,e.k&&(u[e.k]=D)}}else v?(u[l]=r,m(l)&&(p[l]=r)):x&&(l.value=r,e.k&&(u[e.k]=r))};if(r){const $=()=>{A(),un.delete(e)};$.id=-1,un.set(e,$),Nt($,o)}else Vr(e),A()}}}function Vr(e){const t=un.get(e);t&&(t.flags|=8,un.delete(e))}zn().requestIdleCallback;zn().cancelIdleCallback;const Oo=e=>!!e.type.__asyncLoader,_l=e=>e.type.__isKeepAlive;function Yu(e,t){Sl(e,"a",t)}function Xu(e,t){Sl(e,"da",t)}function Sl(e,t,o=Bt){const i=e.__wdc||(e.__wdc=()=>{let n=o;for(;n;){if(n.isDeactivated)return;n=n.parent}return e()});if(On(t,i,o),o){let n=o.parent;for(;n&&n.parent;)_l(n.parent.vnode)&&Ju(i,t,o,n),n=n.parent}}function Ju(e,t,o,i){const n=On(t,e,i,!0);Cl(()=>{Hs(i[t],n)},o)}function On(e,t,o=Bt,i=!1){if(o){const n=o[e]||(o[e]=[]),s=t.__weh||(t.__weh=(...r)=>{De();const a=Bi(o),l=xe(t,o,e,r);return a(),Fe(),l});return i?n.unshift(s):n.push(s),s}}const Be=e=>(t,o=Bt)=>{(!Pi||e==="sp")&&On(e,(...i)=>t(...i),o)},Zu=Be("bm"),El=Be("m"),Qu=Be("bu"),tp=Be("u"),Rn=Be("bum"),Cl=Be("um"),ep=Be("sp"),op=Be("rtg"),ip=Be("rtc");function np(e,t=Bt){On("ec",e,t)}const sp=Symbol.for("v-ndc");function Xt(e,t,o,i){let n;const s=o,r=X(e);if(r||xt(e)){const a=r&&Po(e);let l=!1,d=!1;a&&(l=!se(e),d=Xe(e),e=Mn(e)),n=new Array(e.length);for(let u=0,p=e.length;u<p;u++)n[u]=t(l?d?an(zt(e[u])):zt(e[u]):e[u],u,void 0,s)}else if(typeof e=="number"){n=new Array(e);for(let a=0;a<e;a++)n[a]=t(a+1,a,void 0,s)}else if(pt(e))if(e[Symbol.iterator])n=Array.from(e,(a,l)=>t(a,l,void 0,s));else{const a=Object.keys(e);n=new Array(a.length);for(let l=0,d=a.length;l<d;l++){const u=a[l];n[l]=t(e[u],u,l,s)}}else n=[];return n}function Al(e,t,o={},i,n){if(Lt.ce||Lt.parent&&Oo(Lt.parent)&&Lt.parent.ce){const d=Object.keys(o).length>0;return I(),Jt(ft,null,[G("slot",o,i)],d?-2:64)}let s=e[t];s&&s._c&&(s._d=!1),I();const r=s&&$l(s(o)),a=o.key||r&&r.key,l=Jt(ft,{key:(a&&!de(a)?a:`_${t}`)+(!r&&i?"_fb":"")},r||[],r&&e._===1?64:-2);return l.scopeId&&(l.slotScopeIds=[l.scopeId+"-s"]),s&&s._c&&(s._d=!0),l}function $l(e){return e.some(t=>zi(t)?!(t.type===Ne||t.type===ft&&!$l(t.children)):!0)?e:null}const Es=e=>e?Gl(e)?Fn(e):Es(e.parent):null,wi=Rt(Object.create(null),{$:e=>e,$el:e=>e.vnode.el,$data:e=>e.data,$props:e=>e.props,$attrs:e=>e.attrs,$slots:e=>e.slots,$refs:e=>e.refs,$parent:e=>Es(e.parent),$root:e=>Es(e.root),$host:e=>e.ce,$emit:e=>e.emit,$options:e=>zl(e),$forceUpdate:e=>e.f||(e.f=()=>{Qs(e.update)}),$nextTick:e=>e.n||(e.n=Lo.bind(e.proxy)),$watch:e=>Cp.bind(e)}),is=(e,t)=>e!==ut&&!e.__isScriptSetup&&dt(e,t),rp={get({_:e},t){if(t==="__v_skip")return!0;const{ctx:o,setupState:i,data:n,props:s,accessCache:r,type:a,appContext:l}=e;let d;if(t[0]!=="$"){const m=r[t];if(m!==void 0)switch(m){case 1:return i[t];case 2:return n[t];case 4:return o[t];case 3:return s[t]}else{if(is(i,t))return r[t]=1,i[t];if(n!==ut&&dt(n,t))return r[t]=2,n[t];if((d=e.propsOptions[0])&&dt(d,t))return r[t]=3,s[t];if(o!==ut&&dt(o,t))return r[t]=4,o[t];Cs&&(r[t]=0)}}const u=wi[t];let p,c;if(u)return t==="$attrs"&&Mt(e.attrs,"get",""),u(e);if((p=a.__cssModules)&&(p=p[t]))return p;if(o!==ut&&dt(o,t))return r[t]=4,o[t];if(c=l.config.globalProperties,dt(c,t))return c[t]},set({_:e},t,o){const{data:i,setupState:n,ctx:s}=e;return is(n,t)?(n[t]=o,!0):i!==ut&&dt(i,t)?(i[t]=o,!0):dt(e.props,t)||t[0]==="$"&&t.slice(1)in e?!1:(s[t]=o,!0)},has({_:{data:e,setupState:t,accessCache:o,ctx:i,appContext:n,propsOptions:s,type:r}},a){let l,d;return!!(o[a]||e!==ut&&a[0]!=="$"&&dt(e,a)||is(t,a)||(l=s[0])&&dt(l,a)||dt(i,a)||dt(wi,a)||dt(n.config.globalProperties,a)||(d=r.__cssModules)&&d[a])},defineProperty(e,t,o){return o.get!=null?e._.accessCache[t]=0:dt(o,"value")&&this.set(e,t,o.value,null),Reflect.defineProperty(e,t,o)}};function qr(e){return X(e)?e.reduce((t,o)=>(t[o]=null,t),{}):e}let Cs=!0;function ap(e){const t=zl(e),o=e.proxy,i=e.ctx;Cs=!1,t.beforeCreate&&Kr(t.beforeCreate,e,"bc");const{data:n,computed:s,methods:r,watch:a,provide:l,inject:d,created:u,beforeMount:p,mounted:c,beforeUpdate:m,updated:v,activated:x,deactivated:A,beforeDestroy:$,beforeUnmount:D,destroyed:O,unmounted:L,render:W,renderTracked:U,renderTriggered:J,errorCaptured:et,serverPrefetch:nt,expose:ot,inheritAttrs:Pt,components:oe,directives:_t,filters:At}=t;if(d&&lp(d,i,null),r)for(const st in r){const Z=r[st];tt(Z)&&(i[st]=Z.bind(o))}if(n){const st=n.call(o,o);pt(st)&&(e.data=zo(st))}if(Cs=!0,s)for(const st in s){const Z=s[st],St=tt(Z)?Z.bind(o,o):tt(Z.get)?Z.get.bind(o,o):we,ie=!tt(Z)&&tt(Z.set)?Z.set.bind(o):we,Dt=Te({get:St,set:ie});Object.defineProperty(i,st,{enumerable:!0,configurable:!0,get:()=>Dt.value,set:$t=>Dt.value=$t})}if(a)for(const st in a)Tl(a[st],i,o,st);if(l){const st=tt(l)?l.call(o):l;Reflect.ownKeys(st).forEach(Z=>{Ml(Z,st[Z])})}u&&Kr(u,e,"c");function rt(st,Z){X(Z)?Z.forEach(St=>st(St.bind(o))):Z&&st(Z.bind(o))}if(rt(Zu,p),rt(El,c),rt(Qu,m),rt(tp,v),rt(Yu,x),rt(Xu,A),rt(np,et),rt(ip,U),rt(op,J),rt(Rn,D),rt(Cl,L),rt(ep,nt),X(ot))if(ot.length){const st=e.exposed||(e.exposed={});ot.forEach(Z=>{Object.defineProperty(st,Z,{get:()=>o[Z],set:St=>o[Z]=St,enumerable:!0})})}else e.exposed||(e.exposed={});W&&e.render===we&&(e.render=W),Pt!=null&&(e.inheritAttrs=Pt),oe&&(e.components=oe),_t&&(e.directives=_t),nt&&xl(e)}function lp(e,t,o=we){X(e)&&(e=As(e));for(const i in e){const n=e[i];let s;pt(n)?"default"in n?s=Qi(n.from||i,n.default,!0):s=Qi(n.from||i):s=Qi(n),Ot(s)?Object.defineProperty(t,i,{enumerable:!0,configurable:!0,get:()=>s.value,set:r=>s.value=r}):t[i]=s}}function Kr(e,t,o){xe(X(e)?e.map(i=>i.bind(t.proxy)):e.bind(t.proxy),t,o)}function Tl(e,t,o,i){let n=i.includes(".")?Hl(o,i):()=>o[i];if(xt(e)){const s=t[e];tt(s)&&Io(n,s)}else if(tt(e))Io(n,e.bind(o));else if(pt(e))if(X(e))e.forEach(s=>Tl(s,t,o,i));else{const s=tt(e.handler)?e.handler.bind(o):t[e.handler];tt(s)&&Io(n,s,e)}}function zl(e){const t=e.type,{mixins:o,extends:i}=t,{mixins:n,optionsCache:s,config:{optionMergeStrategies:r}}=e.appContext,a=s.get(t);let l;return a?l=a:!n.length&&!o&&!i?l=t:(l={},n.length&&n.forEach(d=>pn(l,d,r,!0)),pn(l,t,r)),pt(t)&&s.set(t,l),l}function pn(e,t,o,i=!1){const{mixins:n,extends:s}=t;s&&pn(e,s,o,!0),n&&n.forEach(r=>pn(e,r,o,!0));for(const r in t)if(!(i&&r==="expose")){const a=cp[r]||o&&o[r];e[r]=a?a(e[r],t[r]):t[r]}return e}const cp={data:Wr,props:Gr,emits:Gr,methods:fi,computed:fi,beforeCreate:Ft,created:Ft,beforeMount:Ft,mounted:Ft,beforeUpdate:Ft,updated:Ft,beforeDestroy:Ft,beforeUnmount:Ft,destroyed:Ft,unmounted:Ft,activated:Ft,deactivated:Ft,errorCaptured:Ft,serverPrefetch:Ft,components:fi,directives:fi,watch:up,provide:Wr,inject:dp};function Wr(e,t){return t?e?function(){return Rt(tt(e)?e.call(this,this):e,tt(t)?t.call(this,this):t)}:t:e}function dp(e,t){return fi(As(e),As(t))}function As(e){if(X(e)){const t={};for(let o=0;o<e.length;o++)t[e[o]]=e[o];return t}return e}function Ft(e,t){return e?[...new Set([].concat(e,t))]:t}function fi(e,t){return e?Rt(Object.create(null),e,t):t}function Gr(e,t){return e?X(e)&&X(t)?[...new Set([...e,...t])]:Rt(Object.create(null),qr(e),qr(t??{})):t}function up(e,t){if(!e)return t;if(!t)return e;const o=Rt(Object.create(null),e);for(const i in t)o[i]=Ft(e[i],t[i]);return o}function Pl(){return{app:null,config:{isNativeTag:Ua,performance:!1,globalProperties:{},optionMergeStrategies:{},errorHandler:void 0,warnHandler:void 0,compilerOptions:{}},mixins:[],components:{},directives:{},provides:Object.create(null),optionsCache:new WeakMap,propsCache:new WeakMap,emitsCache:new WeakMap}}let pp=0;function hp(e,t){return function(i,n=null){tt(i)||(i=Rt({},i)),n!=null&&!pt(n)&&(n=null);const s=Pl(),r=new WeakSet,a=[];let l=!1;const d=s.app={_uid:pp++,_component:i,_props:n,_container:null,_context:s,_instance:null,version:Gp,get config(){return s.config},set config(u){},use(u,...p){return r.has(u)||(u&&tt(u.install)?(r.add(u),u.install(d,...p)):tt(u)&&(r.add(u),u(d,...p))),d},mixin(u){return s.mixins.includes(u)||s.mixins.push(u),d},component(u,p){return p?(s.components[u]=p,d):s.components[u]},directive(u,p){return p?(s.directives[u]=p,d):s.directives[u]},mount(u,p,c){if(!l){const m=d._ceVNode||G(i,n);return m.appContext=s,c===!0?c="svg":c===!1&&(c=void 0),e(m,u,c),l=!0,d._container=u,u.__vue_app__=d,Fn(m.component)}},onUnmount(u){a.push(u)},unmount(){l&&(xe(a,d._instance,16),e(null,d._container),delete d._container.__vue_app__)},provide(u,p){return s.provides[u]=p,d},runWithContext(u){const p=Ro;Ro=d;try{return u()}finally{Ro=p}}};return d}}let Ro=null;function Ml(e,t){if(Bt){let o=Bt.provides;const i=Bt.parent&&Bt.parent.provides;i===o&&(o=Bt.provides=Object.create(i)),o[e]=t}}function Qi(e,t,o=!1){const i=Up();if(i||Ro){let n=Ro?Ro._context.provides:i?i.parent==null||i.ce?i.vnode.appContext&&i.vnode.appContext.provides:i.parent.provides:void 0;if(n&&e in n)return n[e];if(arguments.length>1)return o&&tt(t)?t.call(i&&i.proxy):t}}const Ll={},Ol=()=>Object.create(Ll),Rl=e=>Object.getPrototypeOf(e)===Ll;function fp(e,t,o,i=!1){const n={},s=Ol();e.propsDefaults=Object.create(null),Il(e,t,n,s);for(const r in e.propsOptions[0])r in n||(n[r]=void 0);o?e.props=i?n:Ou(n):e.type.props?e.props=n:e.props=s,e.attrs=s}function gp(e,t,o,i){const{props:n,attrs:s,vnode:{patchFlag:r}}=e,a=ct(n),[l]=e.propsOptions;let d=!1;if((i||r>0)&&!(r&16)){if(r&8){const u=e.vnode.dynamicProps;for(let p=0;p<u.length;p++){let c=u[p];if(In(e.emitsOptions,c))continue;const m=t[c];if(l)if(dt(s,c))m!==s[c]&&(s[c]=m,d=!0);else{const v=Ye(c);n[v]=$s(l,a,v,m,e,!1)}else m!==s[c]&&(s[c]=m,d=!0)}}}else{Il(e,t,n,s)&&(d=!0);let u;for(const p in a)(!t||!dt(t,p)&&((u=Ze(p))===p||!dt(t,u)))&&(l?o&&(o[p]!==void 0||o[u]!==void 0)&&(n[p]=$s(l,a,p,void 0,e,!0)):delete n[p]);if(s!==a)for(const p in s)(!t||!dt(t,p))&&(delete s[p],d=!0)}d&&Me(e.attrs,"set","")}function Il(e,t,o,i){const[n,s]=e.propsOptions;let r=!1,a;if(t)for(let l in t){if(mi(l))continue;const d=t[l];let u;n&&dt(n,u=Ye(l))?!s||!s.includes(u)?o[u]=d:(a||(a={}))[u]=d:In(e.emitsOptions,l)||(!(l in i)||d!==i[l])&&(i[l]=d,r=!0)}if(s){const l=ct(o),d=a||ut;for(let u=0;u<s.length;u++){const p=s[u];o[p]=$s(n,l,p,d[p],e,!dt(d,p))}}return r}function $s(e,t,o,i,n,s){const r=e[o];if(r!=null){const a=dt(r,"default");if(a&&i===void 0){const l=r.default;if(r.type!==Function&&!r.skipFactory&&tt(l)){const{propsDefaults:d}=n;if(o in d)i=d[o];else{const u=Bi(n);i=d[o]=l.call(null,t),u()}}else i=l;n.ce&&n.ce._setProp(o,i)}r[0]&&(s&&!a?i=!1:r[1]&&(i===""||i===Ze(o))&&(i=!0))}return i}const mp=new WeakMap;function Dl(e,t,o=!1){const i=o?mp:t.propsCache,n=i.get(e);if(n)return n;const s=e.props,r={},a=[];let l=!1;if(!tt(e)){const u=p=>{l=!0;const[c,m]=Dl(p,t,!0);Rt(r,c),m&&a.push(...m)};!o&&t.mixins.length&&t.mixins.forEach(u),e.extends&&u(e.extends),e.mixins&&e.mixins.forEach(u)}if(!s&&!l)return pt(e)&&i.set(e,$o),$o;if(X(s))for(let u=0;u<s.length;u++){const p=Ye(s[u]);Yr(p)&&(r[p]=ut)}else if(s)for(const u in s){const p=Ye(u);if(Yr(p)){const c=s[u],m=r[p]=X(c)||tt(c)?{type:c}:Rt({},c),v=m.type;let x=!1,A=!0;if(X(v))for(let $=0;$<v.length;++$){const D=v[$],O=tt(D)&&D.name;if(O==="Boolean"){x=!0;break}else O==="String"&&(A=!1)}else x=tt(v)&&v.name==="Boolean";m[0]=x,m[1]=A,(x||dt(m,"default"))&&a.push(p)}}const d=[r,a];return pt(e)&&i.set(e,d),d}function Yr(e){return e[0]!=="$"&&!mi(e)}const er=e=>e==="_"||e==="_ctx"||e==="$stable",or=e=>X(e)?e.map(be):[be(e)],vp=(e,t,o)=>{if(t._n)return t;const i=mt((...n)=>or(t(...n)),o);return i._c=!1,i},Fl=(e,t,o)=>{const i=e._ctx;for(const n in e){if(er(n))continue;const s=e[n];if(tt(s))t[n]=vp(n,s,i);else if(s!=null){const r=or(s);t[n]=()=>r}}},Nl=(e,t)=>{const o=or(t);e.slots.default=()=>o},jl=(e,t,o)=>{for(const i in t)(o||!er(i))&&(e[i]=t[i])},bp=(e,t,o)=>{const i=e.slots=Ol();if(e.vnode.shapeFlag&32){const n=t._;n?(jl(i,t,o),o&&Wa(i,"_",n,!0)):Fl(t,i)}else t&&Nl(e,t)},yp=(e,t,o)=>{const{vnode:i,slots:n}=e;let s=!0,r=ut;if(i.shapeFlag&32){const a=t._;a?o&&a===1?s=!1:jl(n,t,o):(s=!t.$stable,Fl(t,n)),r=t}else t&&(Nl(e,t),r={default:1});if(s)for(const a in n)!er(a)&&r[a]==null&&delete n[a]},Nt=Op;function kp(e){return wp(e)}function wp(e,t){const o=zn();o.__VUE__=!0;const{insert:i,remove:n,patchProp:s,createElement:r,createText:a,createComment:l,setText:d,setElementText:u,parentNode:p,nextSibling:c,setScopeId:m=we,insertStaticContent:v}=e,x=(g,b,_,P=null,E=null,C=null,F=void 0,R=null,M=!!b.dynamicChildren)=>{if(g===b)return;g&&!ui(g,b)&&(P=Gt(g),$t(g,E,C,!0),g=null),b.patchFlag===-2&&(M=!1,b.dynamicChildren=null);const{type:z,ref:K,shapeFlag:N}=b;switch(z){case Dn:A(g,b,_,P);break;case Ne:$(g,b,_,P);break;case ss:g==null&&D(b,_,P,F);break;case ft:oe(g,b,_,P,E,C,F,R,M);break;default:N&1?W(g,b,_,P,E,C,F,R,M):N&6?_t(g,b,_,P,E,C,F,R,M):(N&64||N&128)&&z.process(g,b,_,P,E,C,F,R,M,to)}K!=null&&E?ki(K,g&&g.ref,C,b||g,!b):K==null&&g&&g.ref!=null&&ki(g.ref,null,C,g,!0)},A=(g,b,_,P)=>{if(g==null)i(b.el=a(b.children),_,P);else{const E=b.el=g.el;b.children!==g.children&&d(E,b.children)}},$=(g,b,_,P)=>{g==null?i(b.el=l(b.children||""),_,P):b.el=g.el},D=(g,b,_,P)=>{[g.el,g.anchor]=v(g.children,b,_,P,g.el,g.anchor)},O=({el:g,anchor:b},_,P)=>{let E;for(;g&&g!==b;)E=c(g),i(g,_,P),g=E;i(b,_,P)},L=({el:g,anchor:b})=>{let _;for(;g&&g!==b;)_=c(g),n(g),g=_;n(b)},W=(g,b,_,P,E,C,F,R,M)=>{b.type==="svg"?F="svg":b.type==="math"&&(F="mathml"),g==null?U(b,_,P,E,C,F,R,M):nt(g,b,E,C,F,R,M)},U=(g,b,_,P,E,C,F,R)=>{let M,z;const{props:K,shapeFlag:N,transition:q,dirs:H}=g;if(M=g.el=r(g.type,C,K&&K.is,K),N&8?u(M,g.children):N&16&&et(g.children,M,null,P,E,ns(g,C),F,R),H&&eo(g,null,P,"created"),J(M,g,g.scopeId,F,P),K){for(const h in K)h!=="value"&&!mi(h)&&s(M,h,null,K[h],C,P);"value"in K&&s(M,"value",null,K.value,C),(z=K.onVnodeBeforeMount)&&ge(z,P,g)}H&&eo(g,null,P,"beforeMount");const y=xp(E,q);y&&q.beforeEnter(M),i(M,b,_),((z=K&&K.onVnodeMounted)||y||H)&&Nt(()=>{z&&ge(z,P,g),y&&q.enter(M),H&&eo(g,null,P,"mounted")},E)},J=(g,b,_,P,E)=>{if(_&&m(g,_),P)for(let C=0;C<P.length;C++)m(g,P[C]);if(E){let C=E.subTree;if(b===C||ql(C.type)&&(C.ssContent===b||C.ssFallback===b)){const F=E.vnode;J(g,F,F.scopeId,F.slotScopeIds,E.parent)}}},et=(g,b,_,P,E,C,F,R,M=0)=>{for(let z=M;z<g.length;z++){const K=g[z]=R?qe(g[z]):be(g[z]);x(null,K,b,_,P,E,C,F,R)}},nt=(g,b,_,P,E,C,F)=>{const R=b.el=g.el;let{patchFlag:M,dynamicChildren:z,dirs:K}=b;M|=g.patchFlag&16;const N=g.props||ut,q=b.props||ut;let H;if(_&&oo(_,!1),(H=q.onVnodeBeforeUpdate)&&ge(H,_,b,g),K&&eo(b,g,_,"beforeUpdate"),_&&oo(_,!0),(N.innerHTML&&q.innerHTML==null||N.textContent&&q.textContent==null)&&u(R,""),z?ot(g.dynamicChildren,z,R,_,P,ns(b,E),C):F||Z(g,b,R,null,_,P,ns(b,E),C,!1),M>0){if(M&16)Pt(R,N,q,_,E);else if(M&2&&N.class!==q.class&&s(R,"class",null,q.class,E),M&4&&s(R,"style",N.style,q.style,E),M&8){const y=b.dynamicProps;for(let h=0;h<y.length;h++){const f=y[h],V=N[f],T=q[f];(T!==V||f==="value")&&s(R,f,V,T,E,_)}}M&1&&g.children!==b.children&&u(R,b.children)}else!F&&z==null&&Pt(R,N,q,_,E);((H=q.onVnodeUpdated)||K)&&Nt(()=>{H&&ge(H,_,b,g),K&&eo(b,g,_,"updated")},P)},ot=(g,b,_,P,E,C,F)=>{for(let R=0;R<b.length;R++){const M=g[R],z=b[R],K=M.el&&(M.type===ft||!ui(M,z)||M.shapeFlag&198)?p(M.el):_;x(M,z,K,null,P,E,C,F,!0)}},Pt=(g,b,_,P,E)=>{if(b!==_){if(b!==ut)for(const C in b)!mi(C)&&!(C in _)&&s(g,C,b[C],null,E,P);for(const C in _){if(mi(C))continue;const F=_[C],R=b[C];F!==R&&C!=="value"&&s(g,C,R,F,E,P)}"value"in _&&s(g,"value",b.value,_.value,E)}},oe=(g,b,_,P,E,C,F,R,M)=>{const z=b.el=g?g.el:a(""),K=b.anchor=g?g.anchor:a("");let{patchFlag:N,dynamicChildren:q,slotScopeIds:H}=b;H&&(R=R?R.concat(H):H),g==null?(i(z,_,P),i(K,_,P),et(b.children||[],_,K,E,C,F,R,M)):N>0&&N&64&&q&&g.dynamicChildren?(ot(g.dynamicChildren,q,_,E,C,F,R),(b.key!=null||E&&b===E.subTree)&&ir(g,b,!0)):Z(g,b,_,K,E,C,F,R,M)},_t=(g,b,_,P,E,C,F,R,M)=>{b.slotScopeIds=R,g==null?b.shapeFlag&512?E.ctx.activate(b,_,P,F,M):At(b,_,P,E,C,F,M):Ct(g,b,M)},At=(g,b,_,P,E,C,F)=>{const R=g.component=Bp(g,P,E);if(_l(g)&&(R.ctx.renderer=to),Hp(R,!1,F),R.asyncDep){if(E&&E.registerDep(R,rt,F),!g.el){const M=R.subTree=G(Ne);$(null,M,b,_),g.placeholder=M.el}}else rt(R,g,b,_,E,C,F)},Ct=(g,b,_)=>{const P=b.component=g.component;if(Mp(g,b,_))if(P.asyncDep&&!P.asyncResolved){st(P,b,_);return}else P.next=b,P.update();else b.el=g.el,P.vnode=b},rt=(g,b,_,P,E,C,F)=>{const R=()=>{if(g.isMounted){let{next:N,bu:q,u:H,parent:y,vnode:h}=g;{const Ht=Bl(g);if(Ht){N&&(N.el=h.el,st(g,N,F)),Ht.asyncDep.then(()=>{g.isUnmounted||R()});return}}let f=N,V;oo(g,!1),N?(N.el=h.el,st(g,N,F)):N=h,q&&Ji(q),(V=N.props&&N.props.onVnodeBeforeUpdate)&&ge(V,y,N,h),oo(g,!0);const T=Jr(g),wt=g.subTree;g.subTree=T,x(wt,T,p(wt.el),Gt(wt),g,E,C),N.el=T.el,f===null&&Lp(g,T.el),H&&Nt(H,E),(V=N.props&&N.props.onVnodeUpdated)&&Nt(()=>ge(V,y,N,h),E)}else{let N;const{el:q,props:H}=b,{bm:y,m:h,parent:f,root:V,type:T}=g,wt=Oo(b);oo(g,!1),y&&Ji(y),!wt&&(N=H&&H.onVnodeBeforeMount)&&ge(N,f,b),oo(g,!0);{V.ce&&V.ce._def.shadowRoot!==!1&&V.ce._injectChildStyle(T);const Ht=g.subTree=Jr(g);x(null,Ht,_,P,g,E,C),b.el=Ht.el}if(h&&Nt(h,E),!wt&&(N=H&&H.onVnodeMounted)){const Ht=b;Nt(()=>ge(N,f,Ht),E)}(b.shapeFlag&256||f&&Oo(f.vnode)&&f.vnode.shapeFlag&256)&&g.a&&Nt(g.a,E),g.isMounted=!0,b=_=P=null}};g.scope.on();const M=g.effect=new Ja(R);g.scope.off();const z=g.update=M.run.bind(M),K=g.job=M.runIfDirty.bind(M);K.i=g,K.id=g.uid,M.scheduler=()=>Qs(K),oo(g,!0),z()},st=(g,b,_)=>{b.component=g;const P=g.vnode.props;g.vnode=b,g.next=null,gp(g,b.props,P,_),yp(g,b.children,_),De(),jr(g),Fe()},Z=(g,b,_,P,E,C,F,R,M=!1)=>{const z=g&&g.children,K=g?g.shapeFlag:0,N=b.children,{patchFlag:q,shapeFlag:H}=b;if(q>0){if(q&128){ie(z,N,_,P,E,C,F,R,M);return}else if(q&256){St(z,N,_,P,E,C,F,R,M);return}}H&8?(K&16&&He(z,E,C),N!==z&&u(_,N)):K&16?H&16?ie(z,N,_,P,E,C,F,R,M):He(z,E,C,!0):(K&8&&u(_,""),H&16&&et(N,_,P,E,C,F,R,M))},St=(g,b,_,P,E,C,F,R,M)=>{g=g||$o,b=b||$o;const z=g.length,K=b.length,N=Math.min(z,K);let q;for(q=0;q<N;q++){const H=b[q]=M?qe(b[q]):be(b[q]);x(g[q],H,_,null,E,C,F,R,M)}z>K?He(g,E,C,!0,!1,N):et(b,_,P,E,C,F,R,M,N)},ie=(g,b,_,P,E,C,F,R,M)=>{let z=0;const K=b.length;let N=g.length-1,q=K-1;for(;z<=N&&z<=q;){const H=g[z],y=b[z]=M?qe(b[z]):be(b[z]);if(ui(H,y))x(H,y,_,null,E,C,F,R,M);else break;z++}for(;z<=N&&z<=q;){const H=g[N],y=b[q]=M?qe(b[q]):be(b[q]);if(ui(H,y))x(H,y,_,null,E,C,F,R,M);else break;N--,q--}if(z>N){if(z<=q){const H=q+1,y=H<K?b[H].el:P;for(;z<=q;)x(null,b[z]=M?qe(b[z]):be(b[z]),_,y,E,C,F,R,M),z++}}else if(z>q)for(;z<=N;)$t(g[z],E,C,!0),z++;else{const H=z,y=z,h=new Map;for(z=y;z<=q;z++){const Yt=b[z]=M?qe(b[z]):be(b[z]);Yt.key!=null&&h.set(Yt.key,z)}let f,V=0;const T=q-y+1;let wt=!1,Ht=0;const ci=new Array(T);for(z=0;z<T;z++)ci[z]=0;for(z=H;z<=N;z++){const Yt=g[z];if(V>=T){$t(Yt,E,C,!0);continue}let fe;if(Yt.key!=null)fe=h.get(Yt.key);else for(f=y;f<=q;f++)if(ci[f-y]===0&&ui(Yt,b[f])){fe=f;break}fe===void 0?$t(Yt,E,C,!0):(ci[fe-y]=z+1,fe>=Ht?Ht=fe:wt=!0,x(Yt,b[fe],_,null,E,C,F,R,M),V++)}const Lr=wt?_p(ci):$o;for(f=Lr.length-1,z=T-1;z>=0;z--){const Yt=y+z,fe=b[Yt],Or=b[Yt+1],Rr=Yt+1<K?Or.el||Or.placeholder:P;ci[z]===0?x(null,fe,_,Rr,E,C,F,R,M):wt&&(f<0||z!==Lr[f]?Dt(fe,_,Rr,2):f--)}}},Dt=(g,b,_,P,E=null)=>{const{el:C,type:F,transition:R,children:M,shapeFlag:z}=g;if(z&6){Dt(g.component.subTree,b,_,P);return}if(z&128){g.suspense.move(b,_,P);return}if(z&64){F.move(g,b,_,to);return}if(F===ft){i(C,b,_);for(let N=0;N<M.length;N++)Dt(M[N],b,_,P);i(g.anchor,b,_);return}if(F===ss){O(g,b,_);return}if(P!==2&&z&1&&R)if(P===0)R.beforeEnter(C),i(C,b,_),Nt(()=>R.enter(C),E);else{const{leave:N,delayLeave:q,afterLeave:H}=R,y=()=>{g.ctx.isUnmounted?n(C):i(C,b,_)},h=()=>{C._isLeaving&&C[Gu](!0),N(C,()=>{y(),H&&H()})};q?q(C,y,h):h()}else i(C,b,_)},$t=(g,b,_,P=!1,E=!1)=>{const{type:C,props:F,ref:R,children:M,dynamicChildren:z,shapeFlag:K,patchFlag:N,dirs:q,cacheIndex:H}=g;if(N===-2&&(E=!1),R!=null&&(De(),ki(R,null,_,g,!0),Fe()),H!=null&&(b.renderCache[H]=void 0),K&256){b.ctx.deactivate(g);return}const y=K&1&&q,h=!Oo(g);let f;if(h&&(f=F&&F.onVnodeBeforeUnmount)&&ge(f,b,g),K&6)he(g.component,_,P);else{if(K&128){g.suspense.unmount(_,P);return}y&&eo(g,null,b,"beforeUnmount"),K&64?g.type.remove(g,b,_,to,P):z&&!z.hasOnce&&(C!==ft||N>0&&N&64)?He(z,b,_,!1,!0):(C===ft&&N&384||!E&&K&16)&&He(M,b,_),P&&ri(g)}(h&&(f=F&&F.onVnodeUnmounted)||y)&&Nt(()=>{f&&ge(f,b,g),y&&eo(g,null,b,"unmounted")},_)},ri=g=>{const{type:b,el:_,anchor:P,transition:E}=g;if(b===ft){pe(_,P);return}if(b===ss){L(g);return}const C=()=>{n(_),E&&!E.persisted&&E.afterLeave&&E.afterLeave()};if(g.shapeFlag&1&&E&&!E.persisted){const{leave:F,delayLeave:R}=E,M=()=>F(_,C);R?R(g.el,C,M):M()}else C()},pe=(g,b)=>{let _;for(;g!==b;)_=c(g),n(g),g=_;n(b)},he=(g,b,_)=>{const{bum:P,scope:E,job:C,subTree:F,um:R,m:M,a:z}=g;Xr(M),Xr(z),P&&Ji(P),E.stop(),C&&(C.flags|=8,$t(F,g,b,_)),R&&Nt(R,b),Nt(()=>{g.isUnmounted=!0},b)},He=(g,b,_,P=!1,E=!1,C=0)=>{for(let F=C;F<g.length;F++)$t(g[F],b,_,P,E)},Gt=g=>{if(g.shapeFlag&6)return Gt(g.component.subTree);if(g.shapeFlag&128)return g.suspense.next();const b=c(g.anchor||g.el),_=b&&b[bl];return _?c(_):b};let ai=!1;const li=(g,b,_)=>{g==null?b._vnode&&$t(b._vnode,null,null,!0):x(b._vnode||null,g,b,null,null,null,_),b._vnode=g,ai||(ai=!0,jr(),gl(),ai=!1)},to={p:x,um:$t,m:Dt,r:ri,mt:At,mc:et,pc:Z,pbc:ot,n:Gt,o:e};return{render:li,hydrate:void 0,createApp:hp(li)}}function ns({type:e,props:t},o){return o==="svg"&&e==="foreignObject"||o==="mathml"&&e==="annotation-xml"&&t&&t.encoding&&t.encoding.includes("html")?void 0:o}function oo({effect:e,job:t},o){o?(e.flags|=32,t.flags|=4):(e.flags&=-33,t.flags&=-5)}function xp(e,t){return(!e||e&&!e.pendingBranch)&&t&&!t.persisted}function ir(e,t,o=!1){const i=e.children,n=t.children;if(X(i)&&X(n))for(let s=0;s<i.length;s++){const r=i[s];let a=n[s];a.shapeFlag&1&&!a.dynamicChildren&&((a.patchFlag<=0||a.patchFlag===32)&&(a=n[s]=qe(n[s]),a.el=r.el),!o&&a.patchFlag!==-2&&ir(r,a)),a.type===Dn&&a.patchFlag!==-1&&(a.el=r.el),a.type===Ne&&!a.el&&(a.el=r.el)}}function _p(e){const t=e.slice(),o=[0];let i,n,s,r,a;const l=e.length;for(i=0;i<l;i++){const d=e[i];if(d!==0){if(n=o[o.length-1],e[n]<d){t[i]=n,o.push(i);continue}for(s=0,r=o.length-1;s<r;)a=s+r>>1,e[o[a]]<d?s=a+1:r=a;d<e[o[s]]&&(s>0&&(t[i]=o[s-1]),o[s]=i)}}for(s=o.length,r=o[s-1];s-- >0;)o[s]=r,r=t[r];return o}function Bl(e){const t=e.subTree.component;if(t)return t.asyncDep&&!t.asyncResolved?t:Bl(t)}function Xr(e){if(e)for(let t=0;t<e.length;t++)e[t].flags|=8}const Sp=Symbol.for("v-scx"),Ep=()=>Qi(Sp);function Io(e,t,o){return Ul(e,t,o)}function Ul(e,t,o=ut){const{immediate:i,deep:n,flush:s,once:r}=o,a=Rt({},o),l=t&&i||!t&&s!=="post";let d;if(Pi){if(s==="sync"){const m=Ep();d=m.__watcherHandles||(m.__watcherHandles=[])}else if(!l){const m=()=>{};return m.stop=we,m.resume=we,m.pause=we,m}}const u=Bt;a.call=(m,v,x)=>xe(m,u,v,x);let p=!1;s==="post"?a.scheduler=m=>{Nt(m,u&&u.suspense)}:s!=="sync"&&(p=!0,a.scheduler=(m,v)=>{v?m():Qs(m)}),a.augmentJob=m=>{t&&(m.flags|=4),p&&(m.flags|=2,u&&(m.id=u.uid,m.i=u))};const c=Uu(e,t,a);return Pi&&(d?d.push(c):l&&c()),c}function Cp(e,t,o){const i=this.proxy,n=xt(e)?e.includes(".")?Hl(i,e):()=>i[e]:e.bind(i,i);let s;tt(t)?s=t:(s=t.handler,o=t);const r=Bi(this),a=Ul(n,s.bind(i),o);return r(),a}function Hl(e,t){const o=t.split(".");return()=>{let i=e;for(let n=0;n<o.length&&i;n++)i=i[o[n]];return i}}const Ap=(e,t)=>t==="modelValue"||t==="model-value"?e.modelModifiers:e[`${t}Modifiers`]||e[`${Ye(t)}Modifiers`]||e[`${Ze(t)}Modifiers`];function $p(e,t,...o){if(e.isUnmounted)return;const i=e.vnode.props||ut;let n=o;const s=t.startsWith("update:"),r=s&&Ap(i,t.slice(7));r&&(r.trim&&(n=o.map(u=>xt(u)?u.trim():u)),r.number&&(n=o.map(rn)));let a,l=i[a=Zn(t)]||i[a=Zn(Ye(t))];!l&&s&&(l=i[a=Zn(Ze(t))]),l&&xe(l,e,6,n);const d=i[a+"Once"];if(d){if(!e.emitted)e.emitted={};else if(e.emitted[a])return;e.emitted[a]=!0,xe(d,e,6,n)}}const Tp=new WeakMap;function Vl(e,t,o=!1){const i=o?Tp:t.emitsCache,n=i.get(e);if(n!==void 0)return n;const s=e.emits;let r={},a=!1;if(!tt(e)){const l=d=>{const u=Vl(d,t,!0);u&&(a=!0,Rt(r,u))};!o&&t.mixins.length&&t.mixins.forEach(l),e.extends&&l(e.extends),e.mixins&&e.mixins.forEach(l)}return!s&&!a?(pt(e)&&i.set(e,null),null):(X(s)?s.forEach(l=>r[l]=null):Rt(r,s),pt(e)&&i.set(e,r),r)}function In(e,t){return!e||!An(t)?!1:(t=t.slice(2).replace(/Once$/,""),dt(e,t[0].toLowerCase()+t.slice(1))||dt(e,Ze(t))||dt(e,t))}function Jr(e){const{type:t,vnode:o,proxy:i,withProxy:n,propsOptions:[s],slots:r,attrs:a,emit:l,render:d,renderCache:u,props:p,data:c,setupState:m,ctx:v,inheritAttrs:x}=e,A=dn(e);let $,D;try{if(o.shapeFlag&4){const L=n||i,W=L;$=be(d.call(W,L,u,p,m,c,v)),D=a}else{const L=t;$=be(L.length>1?L(p,{attrs:a,slots:r,emit:l}):L(p,null)),D=t.props?a:zp(a)}}catch(L){xi.length=0,Ln(L,e,1),$=G(Ne)}let O=$;if(D&&x!==!1){const L=Object.keys(D),{shapeFlag:W}=O;L.length&&W&7&&(s&&L.some(Us)&&(D=Pp(D,s)),O=Jo(O,D,!1,!0))}return o.dirs&&(O=Jo(O,null,!1,!0),O.dirs=O.dirs?O.dirs.concat(o.dirs):o.dirs),o.transition&&tr(O,o.transition),$=O,dn(A),$}const zp=e=>{let t;for(const o in e)(o==="class"||o==="style"||An(o))&&((t||(t={}))[o]=e[o]);return t},Pp=(e,t)=>{const o={};for(const i in e)(!Us(i)||!(i.slice(9)in t))&&(o[i]=e[i]);return o};function Mp(e,t,o){const{props:i,children:n,component:s}=e,{props:r,children:a,patchFlag:l}=t,d=s.emitsOptions;if(t.dirs||t.transition)return!0;if(o&&l>=0){if(l&1024)return!0;if(l&16)return i?Zr(i,r,d):!!r;if(l&8){const u=t.dynamicProps;for(let p=0;p<u.length;p++){const c=u[p];if(r[c]!==i[c]&&!In(d,c))return!0}}}else return(n||a)&&(!a||!a.$stable)?!0:i===r?!1:i?r?Zr(i,r,d):!0:!!r;return!1}function Zr(e,t,o){const i=Object.keys(t);if(i.length!==Object.keys(e).length)return!0;for(let n=0;n<i.length;n++){const s=i[n];if(t[s]!==e[s]&&!In(o,s))return!0}return!1}function Lp({vnode:e,parent:t},o){for(;t;){const i=t.subTree;if(i.suspense&&i.suspense.activeBranch===e&&(i.el=e.el),i===e)(e=t.vnode).el=o,t=t.parent;else break}}const ql=e=>e.__isSuspense;function Op(e,t){t&&t.pendingBranch?X(e)?t.effects.push(...e):t.effects.push(e):qu(e)}const ft=Symbol.for("v-fgt"),Dn=Symbol.for("v-txt"),Ne=Symbol.for("v-cmt"),ss=Symbol.for("v-stc"),xi=[];let Zt=null;function I(e=!1){xi.push(Zt=e?null:[])}function Rp(){xi.pop(),Zt=xi[xi.length-1]||null}let Ti=1;function hn(e,t=!1){Ti+=e,e<0&&Zt&&t&&(Zt.hasOnce=!0)}function Kl(e){return e.dynamicChildren=Ti>0?Zt||$o:null,Rp(),Ti>0&&Zt&&Zt.push(e),e}function B(e,t,o,i,n,s){return Kl(w(e,t,o,i,n,s,!0))}function Jt(e,t,o,i,n){return Kl(G(e,t,o,i,n,!0))}function zi(e){return e?e.__v_isVNode===!0:!1}function ui(e,t){return e.type===t.type&&e.key===t.key}const Wl=({key:e})=>e??null,tn=({ref:e,ref_key:t,ref_for:o})=>(typeof e=="number"&&(e=""+e),e!=null?xt(e)||Ot(e)||tt(e)?{i:Lt,r:e,k:t,f:!!o}:e:null);function w(e,t=null,o=null,i=0,n=null,s=e===ft?0:1,r=!1,a=!1){const l={__v_isVNode:!0,__v_skip:!0,type:e,props:t,key:t&&Wl(t),ref:t&&tn(t),scopeId:vl,slotScopeIds:null,children:o,component:null,suspense:null,ssContent:null,ssFallback:null,dirs:null,transition:null,el:null,anchor:null,target:null,targetStart:null,targetAnchor:null,staticCount:0,shapeFlag:s,patchFlag:i,dynamicProps:n,dynamicChildren:null,appContext:null,ctx:Lt};return a?(nr(l,o),s&128&&e.normalize(l)):o&&(l.shapeFlag|=xt(o)?8:16),Ti>0&&!r&&Zt&&(l.patchFlag>0||s&6)&&l.patchFlag!==32&&Zt.push(l),l}const G=Ip;function Ip(e,t=null,o=null,i=0,n=null,s=!1){if((!e||e===sp)&&(e=Ne),zi(e)){const a=Jo(e,t,!0);return o&&nr(a,o),Ti>0&&!s&&Zt&&(a.shapeFlag&6?Zt[Zt.indexOf(e)]=a:Zt.push(a)),a.patchFlag=-2,a}if(Wp(e)&&(e=e.__vccOpts),t){t=Dp(t);let{class:a,style:l}=t;a&&!xt(a)&&(t.class=le(a)),pt(l)&&(Zs(l)&&!X(l)&&(l=Rt({},l)),t.style=qs(l))}const r=xt(e)?1:ql(e)?128:Ku(e)?64:pt(e)?4:tt(e)?2:0;return w(e,t,o,i,n,r,s,!0)}function Dp(e){return e?Zs(e)||Rl(e)?Rt({},e):e:null}function Jo(e,t,o=!1,i=!1){const{props:n,ref:s,patchFlag:r,children:a,transition:l}=e,d=t?Fp(n||{},t):n,u={__v_isVNode:!0,__v_skip:!0,type:e.type,props:d,key:d&&Wl(d),ref:t&&t.ref?o&&s?X(s)?s.concat(tn(t)):[s,tn(t)]:tn(t):s,scopeId:e.scopeId,slotScopeIds:e.slotScopeIds,children:a,target:e.target,targetStart:e.targetStart,targetAnchor:e.targetAnchor,staticCount:e.staticCount,shapeFlag:e.shapeFlag,patchFlag:t&&e.type!==ft?r===-1?16:r|16:r,dynamicProps:e.dynamicProps,dynamicChildren:e.dynamicChildren,appContext:e.appContext,dirs:e.dirs,transition:l,component:e.component,suspense:e.suspense,ssContent:e.ssContent&&Jo(e.ssContent),ssFallback:e.ssFallback&&Jo(e.ssFallback),placeholder:e.placeholder,el:e.el,anchor:e.anchor,ctx:e.ctx,ce:e.ce};return l&&i&&tr(u,l.clone(u)),u}function vt(e=" ",t=0){return G(Dn,null,e,t)}function Q(e="",t=!1){return t?(I(),Jt(Ne,null,e)):G(Ne,null,e)}function be(e){return e==null||typeof e=="boolean"?G(Ne):X(e)?G(ft,null,e.slice()):zi(e)?qe(e):G(Dn,null,String(e))}function qe(e){return e.el===null&&e.patchFlag!==-1||e.memo?e:Jo(e)}function nr(e,t){let o=0;const{shapeFlag:i}=e;if(t==null)t=null;else if(X(t))o=16;else if(typeof t=="object")if(i&65){const n=t.default;n&&(n._c&&(n._d=!1),nr(e,n()),n._c&&(n._d=!0));return}else{o=32;const n=t._;!n&&!Rl(t)?t._ctx=Lt:n===3&&Lt&&(Lt.slots._===1?t._=1:(t._=2,e.patchFlag|=1024))}else tt(t)?(t={default:t,_ctx:Lt},o=32):(t=String(t),i&64?(o=16,t=[vt(t)]):o=8);e.children=t,e.shapeFlag|=o}function Fp(...e){const t={};for(let o=0;o<e.length;o++){const i=e[o];for(const n in i)if(n==="class")t.class!==i.class&&(t.class=le([t.class,i.class]));else if(n==="style")t.style=qs([t.style,i.style]);else if(An(n)){const s=t[n],r=i[n];r&&s!==r&&!(X(s)&&s.includes(r))&&(t[n]=s?[].concat(s,r):r)}else n!==""&&(t[n]=i[n])}return t}function ge(e,t,o,i=null){xe(e,t,7,[o,i])}const Np=Pl();let jp=0;function Bp(e,t,o){const i=e.type,n=(t?t.appContext:e.appContext)||Np,s={uid:jp++,vnode:e,type:i,parent:t,appContext:n,root:null,next:null,subTree:null,effect:null,update:null,job:null,scope:new fu(!0),render:null,proxy:null,exposed:null,exposeProxy:null,withProxy:null,provides:t?t.provides:Object.create(n.provides),ids:t?t.ids:["",0,0],accessCache:null,renderCache:[],components:null,directives:null,propsOptions:Dl(i,n),emitsOptions:Vl(i,n),emit:null,emitted:null,propsDefaults:ut,inheritAttrs:i.inheritAttrs,ctx:ut,data:ut,props:ut,attrs:ut,slots:ut,refs:ut,setupState:ut,setupContext:null,suspense:o,suspenseId:o?o.pendingId:0,asyncDep:null,asyncResolved:!1,isMounted:!1,isUnmounted:!1,isDeactivated:!1,bc:null,c:null,bm:null,m:null,bu:null,u:null,um:null,bum:null,da:null,a:null,rtg:null,rtc:null,ec:null,sp:null};return s.ctx={_:s},s.root=t?t.root:s,s.emit=$p.bind(null,s),e.ce&&e.ce(s),s}let Bt=null;const Up=()=>Bt||Lt;let fn,Ts;{const e=zn(),t=(o,i)=>{let n;return(n=e[o])||(n=e[o]=[]),n.push(i),s=>{n.length>1?n.forEach(r=>r(s)):n[0](s)}};fn=t("__VUE_INSTANCE_SETTERS__",o=>Bt=o),Ts=t("__VUE_SSR_SETTERS__",o=>Pi=o)}const Bi=e=>{const t=Bt;return fn(e),e.scope.on(),()=>{e.scope.off(),fn(t)}},Qr=()=>{Bt&&Bt.scope.off(),fn(null)};function Gl(e){return e.vnode.shapeFlag&4}let Pi=!1;function Hp(e,t=!1,o=!1){t&&Ts(t);const{props:i,children:n}=e.vnode,s=Gl(e);fp(e,i,s,t),bp(e,n,o||t);const r=s?Vp(e,t):void 0;return t&&Ts(!1),r}function Vp(e,t){const o=e.type;e.accessCache=Object.create(null),e.proxy=new Proxy(e.ctx,rp);const{setup:i}=o;if(i){De();const n=e.setupContext=i.length>1?Kp(e):null,s=Bi(e),r=ji(i,e,0,[e.props,n]),a=Ha(r);if(Fe(),s(),(a||e.sp)&&!Oo(e)&&xl(e),a){if(r.then(Qr,Qr),t)return r.then(l=>{ta(e,l)}).catch(l=>{Ln(l,e,0)});e.asyncDep=r}else ta(e,r)}else Yl(e)}function ta(e,t,o){tt(t)?e.type.__ssrInlineRender?e.ssrRender=t:e.render=t:pt(t)&&(e.setupState=pl(t)),Yl(e)}function Yl(e,t,o){const i=e.type;e.render||(e.render=i.render||we);{const n=Bi(e);De();try{ap(e)}finally{Fe(),n()}}}const qp={get(e,t){return Mt(e,"get",""),e[t]}};function Kp(e){const t=o=>{e.exposed=o||{}};return{attrs:new Proxy(e.attrs,qp),slots:e.slots,emit:e.emit,expose:t}}function Fn(e){return e.exposed?e.exposeProxy||(e.exposeProxy=new Proxy(pl(Ru(e.exposed)),{get(t,o){if(o in t)return t[o];if(o in wi)return wi[o](e)},has(t,o){return o in t||o in wi}})):e.proxy}function Wp(e){return tt(e)&&"__vccOpts"in e}const Te=(e,t)=>ju(e,t,Pi);function mo(e,t,o){try{hn(-1);const i=arguments.length;return i===2?pt(t)&&!X(t)?zi(t)?G(e,null,[t]):G(e,t):G(e,null,t):(i>3?o=Array.prototype.slice.call(arguments,2):i===3&&zi(o)&&(o=[o]),G(e,t,o))}finally{hn(1)}}const Gp="3.5.22";/**
* @vue/runtime-dom v3.5.22
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/let zs;const ea=typeof window<"u"&&window.trustedTypes;if(ea)try{zs=ea.createPolicy("vue",{createHTML:e=>e})}catch{}const Xl=zs?e=>zs.createHTML(e):e=>e,Yp="http://www.w3.org/2000/svg",Xp="http://www.w3.org/1998/Math/MathML",ze=typeof document<"u"?document:null,oa=ze&&ze.createElement("template"),Jp={insert:(e,t,o)=>{t.insertBefore(e,o||null)},remove:e=>{const t=e.parentNode;t&&t.removeChild(e)},createElement:(e,t,o,i)=>{const n=t==="svg"?ze.createElementNS(Yp,e):t==="mathml"?ze.createElementNS(Xp,e):o?ze.createElement(e,{is:o}):ze.createElement(e);return e==="select"&&i&&i.multiple!=null&&n.setAttribute("multiple",i.multiple),n},createText:e=>ze.createTextNode(e),createComment:e=>ze.createComment(e),setText:(e,t)=>{e.nodeValue=t},setElementText:(e,t)=>{e.textContent=t},parentNode:e=>e.parentNode,nextSibling:e=>e.nextSibling,querySelector:e=>ze.querySelector(e),setScopeId(e,t){e.setAttribute(t,"")},insertStaticContent(e,t,o,i,n,s){const r=o?o.previousSibling:t.lastChild;if(n&&(n===s||n.nextSibling))for(;t.insertBefore(n.cloneNode(!0),o),!(n===s||!(n=n.nextSibling)););else{oa.innerHTML=Xl(i==="svg"?`<svg>${e}</svg>`:i==="mathml"?`<math>${e}</math>`:e);const a=oa.content;if(i==="svg"||i==="mathml"){const l=a.firstChild;for(;l.firstChild;)a.appendChild(l.firstChild);a.removeChild(l)}t.insertBefore(a,o)}return[r?r.nextSibling:t.firstChild,o?o.previousSibling:t.lastChild]}},Zp=Symbol("_vtc");function Qp(e,t,o){const i=e[Zp];i&&(t=(t?[t,...i]:[...i]).join(" ")),t==null?e.removeAttribute("class"):o?e.setAttribute("class",t):e.className=t}const gn=Symbol("_vod"),Jl=Symbol("_vsh"),th={name:"show",beforeMount(e,{value:t},{transition:o}){e[gn]=e.style.display==="none"?"":e.style.display,o&&t?o.beforeEnter(e):pi(e,t)},mounted(e,{value:t},{transition:o}){o&&t&&o.enter(e)},updated(e,{value:t,oldValue:o},{transition:i}){!t!=!o&&(i?t?(i.beforeEnter(e),pi(e,!0),i.enter(e)):i.leave(e,()=>{pi(e,!1)}):pi(e,t))},beforeUnmount(e,{value:t}){pi(e,t)}};function pi(e,t){e.style.display=t?e[gn]:"none",e[Jl]=!t}const eh=Symbol(""),oh=/(?:^|;)\s*display\s*:/;function ih(e,t,o){const i=e.style,n=xt(o);let s=!1;if(o&&!n){if(t)if(xt(t))for(const r of t.split(";")){const a=r.slice(0,r.indexOf(":")).trim();o[a]==null&&en(i,a,"")}else for(const r in t)o[r]==null&&en(i,r,"");for(const r in o)r==="display"&&(s=!0),en(i,r,o[r])}else if(n){if(t!==o){const r=i[eh];r&&(o+=";"+r),i.cssText=o,s=oh.test(o)}}else t&&e.removeAttribute("style");gn in e&&(e[gn]=s?i.display:"",e[Jl]&&(i.display="none"))}const ia=/\s*!important$/;function en(e,t,o){if(X(o))o.forEach(i=>en(e,t,i));else if(o==null&&(o=""),t.startsWith("--"))e.setProperty(t,o);else{const i=nh(e,t);ia.test(o)?e.setProperty(Ze(i),o.replace(ia,""),"important"):e[i]=o}}const na=["Webkit","Moz","ms"],rs={};function nh(e,t){const o=rs[t];if(o)return o;let i=Ye(t);if(i!=="filter"&&i in e)return rs[t]=i;i=Ka(i);for(let n=0;n<na.length;n++){const s=na[n]+i;if(s in e)return rs[t]=s}return t}const sa="http://www.w3.org/1999/xlink";function ra(e,t,o,i,n,s=uu(t)){i&&t.startsWith("xlink:")?o==null?e.removeAttributeNS(sa,t.slice(6,t.length)):e.setAttributeNS(sa,t,o):o==null||s&&!Ga(o)?e.removeAttribute(t):e.setAttribute(t,s?"":de(o)?String(o):o)}function aa(e,t,o,i,n){if(t==="innerHTML"||t==="textContent"){o!=null&&(e[t]=t==="innerHTML"?Xl(o):o);return}const s=e.tagName;if(t==="value"&&s!=="PROGRESS"&&!s.includes("-")){const a=s==="OPTION"?e.getAttribute("value")||"":e.value,l=o==null?e.type==="checkbox"?"on":"":String(o);(a!==l||!("_value"in e))&&(e.value=l),o==null&&e.removeAttribute(t),e._value=o;return}let r=!1;if(o===""||o==null){const a=typeof e[t];a==="boolean"?o=Ga(o):o==null&&a==="string"?(o="",r=!0):a==="number"&&(o=0,r=!0)}try{e[t]=o}catch{}r&&e.removeAttribute(n||t)}function ao(e,t,o,i){e.addEventListener(t,o,i)}function sh(e,t,o,i){e.removeEventListener(t,o,i)}const la=Symbol("_vei");function rh(e,t,o,i,n=null){const s=e[la]||(e[la]={}),r=s[t];if(i&&r)r.value=i;else{const[a,l]=ah(t);if(i){const d=s[t]=dh(i,n);ao(e,a,d,l)}else r&&(sh(e,a,r,l),s[t]=void 0)}}const ca=/(?:Once|Passive|Capture)$/;function ah(e){let t;if(ca.test(e)){t={};let i;for(;i=e.match(ca);)e=e.slice(0,e.length-i[0].length),t[i[0].toLowerCase()]=!0}return[e[2]===":"?e.slice(3):Ze(e.slice(2)),t]}let as=0;const lh=Promise.resolve(),ch=()=>as||(lh.then(()=>as=0),as=Date.now());function dh(e,t){const o=i=>{if(!i._vts)i._vts=Date.now();else if(i._vts<=o.attached)return;xe(uh(i,o.value),t,5,[i])};return o.value=e,o.attached=ch(),o}function uh(e,t){if(X(t)){const o=e.stopImmediatePropagation;return e.stopImmediatePropagation=()=>{o.call(e),e._stopped=!0},t.map(i=>n=>!n._stopped&&i&&i(n))}else return t}const da=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&e.charCodeAt(2)>96&&e.charCodeAt(2)<123,ph=(e,t,o,i,n,s)=>{const r=n==="svg";t==="class"?Qp(e,i,r):t==="style"?ih(e,o,i):An(t)?Us(t)||rh(e,t,o,i,s):(t[0]==="."?(t=t.slice(1),!0):t[0]==="^"?(t=t.slice(1),!1):hh(e,t,i,r))?(aa(e,t,i),!e.tagName.includes("-")&&(t==="value"||t==="checked"||t==="selected")&&ra(e,t,i,r,s,t!=="value")):e._isVueCE&&(/[A-Z]/.test(t)||!xt(i))?aa(e,Ye(t),i,s,t):(t==="true-value"?e._trueValue=i:t==="false-value"&&(e._falseValue=i),ra(e,t,i,r))};function hh(e,t,o,i){if(i)return!!(t==="innerHTML"||t==="textContent"||t in e&&da(t)&&tt(o));if(t==="spellcheck"||t==="draggable"||t==="translate"||t==="autocorrect"||t==="form"||t==="list"&&e.tagName==="INPUT"||t==="type"&&e.tagName==="TEXTAREA")return!1;if(t==="width"||t==="height"){const n=e.tagName;if(n==="IMG"||n==="VIDEO"||n==="CANVAS"||n==="SOURCE")return!1}return da(t)&&xt(o)?!1:t in e}const mn=e=>{const t=e.props["onUpdate:modelValue"]||!1;return X(t)?o=>Ji(t,o):t};function fh(e){e.target.composing=!0}function ua(e){const t=e.target;t.composing&&(t.composing=!1,t.dispatchEvent(new Event("input")))}const Do=Symbol("_assign"),pa={created(e,{modifiers:{lazy:t,trim:o,number:i}},n){e[Do]=mn(n);const s=i||n.props&&n.props.type==="number";ao(e,t?"change":"input",r=>{if(r.target.composing)return;let a=e.value;o&&(a=a.trim()),s&&(a=rn(a)),e[Do](a)}),o&&ao(e,"change",()=>{e.value=e.value.trim()}),t||(ao(e,"compositionstart",fh),ao(e,"compositionend",ua),ao(e,"change",ua))},mounted(e,{value:t}){e.value=t??""},beforeUpdate(e,{value:t,oldValue:o,modifiers:{lazy:i,trim:n,number:s}},r){if(e[Do]=mn(r),e.composing)return;const a=(s||e.type==="number")&&!/^0\d/.test(e.value)?rn(e.value):e.value,l=t??"";a!==l&&(document.activeElement===e&&e.type!=="range"&&(i&&t===o||n&&e.value.trim()===l)||(e.value=l))}},_o={deep:!0,created(e,{value:t,modifiers:{number:o}},i){const n=$n(t);ao(e,"change",()=>{const s=Array.prototype.filter.call(e.options,r=>r.selected).map(r=>o?rn(vn(r)):vn(r));e[Do](e.multiple?n?new Set(s):s:s[0]),e._assigning=!0,Lo(()=>{e._assigning=!1})}),e[Do]=mn(i)},mounted(e,{value:t}){ha(e,t)},beforeUpdate(e,t,o){e[Do]=mn(o)},updated(e,{value:t}){e._assigning||ha(e,t)}};function ha(e,t){const o=e.multiple,i=X(t);if(!(o&&!i&&!$n(t))){for(let n=0,s=e.options.length;n<s;n++){const r=e.options[n],a=vn(r);if(o)if(i){const l=typeof a;l==="string"||l==="number"?r.selected=t.some(d=>String(d)===String(a)):r.selected=hu(t,a)>-1}else r.selected=t.has(a);else if(Pn(vn(r),t)){e.selectedIndex!==n&&(e.selectedIndex=n);return}}!o&&e.selectedIndex!==-1&&(e.selectedIndex=-1)}}function vn(e){return"_value"in e?e._value:e.value}const gh=["ctrl","shift","alt","meta"],mh={stop:e=>e.stopPropagation(),prevent:e=>e.preventDefault(),self:e=>e.target!==e.currentTarget,ctrl:e=>!e.ctrlKey,shift:e=>!e.shiftKey,alt:e=>!e.altKey,meta:e=>!e.metaKey,left:e=>"button"in e&&e.button!==0,middle:e=>"button"in e&&e.button!==1,right:e=>"button"in e&&e.button!==2,exact:(e,t)=>gh.some(o=>e[`${o}Key`]&&!t.includes(o))},Mi=(e,t)=>{const o=e._withMods||(e._withMods={}),i=t.join(".");return o[i]||(o[i]=((n,...s)=>{for(let r=0;r<t.length;r++){const a=mh[t[r]];if(a&&a(n,t))return}return e(n,...s)}))},vh={esc:"escape",space:" ",up:"arrow-up",left:"arrow-left",right:"arrow-right",down:"arrow-down",delete:"backspace"},Ps=(e,t)=>{const o=e._withKeys||(e._withKeys={}),i=t.join(".");return o[i]||(o[i]=(n=>{if(!("key"in n))return;const s=Ze(n.key);if(t.some(r=>r===s||vh[r]===s))return e(n)}))},bh=Rt({patchProp:ph},Jp);let fa;function yh(){return fa||(fa=kp(bh))}const kh=((...e)=>{const t=yh().createApp(...e),{mount:o}=t;return t.mount=i=>{const n=xh(i);if(!n)return;const s=t._component;!tt(s)&&!s.render&&!s.template&&(s.template=n.innerHTML),n.nodeType===1&&(n.textContent="");const r=o(n,!1,wh(n));return n instanceof Element&&(n.removeAttribute("v-cloak"),n.setAttribute("data-v-app","")),r},t});function wh(e){if(e instanceof SVGElement)return"svg";if(typeof MathMLElement=="function"&&e instanceof MathMLElement)return"mathml"}function xh(e){return xt(e)?document.querySelector(e):e}const Nn=e=>Object.keys(e).filter((t=>t!=="__")).map((t=>{const o=e[t];return(Array.isArray(o)?o:o()).map((i=>t==="default"?i:(n=>typeof n.type=="string")(i)?((n,s)=>((n.props??={}).slot=s,n))(i,t):((n,s)=>mo("span",{style:"display: contents;",slot:s},n))(i,t)))}));function Ui(e){return je({name:e.name,inheritAttrs:!1,setup(t,{attrs:o,slots:i}){return()=>mo(e.tagName,o,Nn(i))}})}function _h(e){return`Pk${(e.startsWith("pk-")?e.slice(3):e).split("-").map(t=>t.charAt(0).toUpperCase()+t.slice(1)).join("")}`}function Sh(e){const t={};for(const[o,i]of Object.entries(e))t[o]=Ui({name:_h(i),tagName:i});return t}/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const on=globalThis,sr=on.ShadowRoot&&(on.ShadyCSS===void 0||on.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,rr=Symbol(),ga=new WeakMap;let Zl=class{constructor(t,o,i){if(this._$cssResult$=!0,i!==rr)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=o}get styleSheet(){let t=this.o;const o=this.t;if(sr&&t===void 0){const i=o!==void 0&&o.length===1;i&&(t=ga.get(o)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&ga.set(o,t))}return t}toString(){return this.cssText}};const Li=e=>new Zl(typeof e=="string"?e:e+"",void 0,rr),lt=(e,...t)=>{const o=e.length===1?e[0]:t.reduce((i,n,s)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+e[s+1],e[0]);return new Zl(o,e,rr)},Eh=(e,t)=>{if(sr)e.adoptedStyleSheets=t.map(o=>o instanceof CSSStyleSheet?o:o.styleSheet);else for(const o of t){const i=document.createElement("style"),n=on.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=o.cssText,e.appendChild(i)}},ma=sr?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let o="";for(const i of t.cssRules)o+=i.cssText;return Li(o)})(e):e;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const{is:Ch,defineProperty:Ah,getOwnPropertyDescriptor:$h,getOwnPropertyNames:Th,getOwnPropertySymbols:zh,getPrototypeOf:Ph}=Object,jn=globalThis,va=jn.trustedTypes,Mh=va?va.emptyScript:"",Lh=jn.reactiveElementPolyfillSupport,_i=(e,t)=>e,bn={toAttribute(e,t){switch(t){case Boolean:e=e?Mh:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let o=e;switch(t){case Boolean:o=e!==null;break;case Number:o=e===null?null:Number(e);break;case Object:case Array:try{o=JSON.parse(e)}catch{o=null}}return o}},ar=(e,t)=>!Ch(e,t),ba={attribute:!0,type:String,converter:bn,reflect:!1,useDefault:!1,hasChanged:ar};Symbol.metadata??=Symbol("metadata"),jn.litPropertyMetadata??=new WeakMap;let Co=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,o=ba){if(o.state&&(o.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((o=Object.create(o)).wrapped=!0),this.elementProperties.set(t,o),!o.noAccessor){const i=Symbol(),n=this.getPropertyDescriptor(t,i,o);n!==void 0&&Ah(this.prototype,t,n)}}static getPropertyDescriptor(t,o,i){const{get:n,set:s}=$h(this.prototype,t)??{get(){return this[o]},set(r){this[o]=r}};return{get:n,set(r){const a=n?.call(this);s?.call(this,r),this.requestUpdate(t,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??ba}static _$Ei(){if(this.hasOwnProperty(_i("elementProperties")))return;const t=Ph(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(_i("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(_i("properties"))){const o=this.properties,i=[...Th(o),...zh(o)];for(const n of i)this.createProperty(n,o[n])}const t=this[Symbol.metadata];if(t!==null){const o=litPropertyMetadata.get(t);if(o!==void 0)for(const[i,n]of o)this.elementProperties.set(i,n)}this._$Eh=new Map;for(const[o,i]of this.elementProperties){const n=this._$Eu(o,i);n!==void 0&&this._$Eh.set(n,o)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const o=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const n of i)o.unshift(ma(n))}else t!==void 0&&o.push(ma(t));return o}static _$Eu(t,o){const i=o.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,o=this.constructor.elementProperties;for(const i of o.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Eh(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,o,i){this._$AK(t,i)}_$ET(t,o){const i=this.constructor.elementProperties.get(t),n=this.constructor._$Eu(t,i);if(n!==void 0&&i.reflect===!0){const s=(i.converter?.toAttribute!==void 0?i.converter:bn).toAttribute(o,i.type);this._$Em=t,s==null?this.removeAttribute(n):this.setAttribute(n,s),this._$Em=null}}_$AK(t,o){const i=this.constructor,n=i._$Eh.get(t);if(n!==void 0&&this._$Em!==n){const s=i.getPropertyOptions(n),r=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:bn;this._$Em=n;const a=r.fromAttribute(o,s.type);this[n]=a??this._$Ej?.get(n)??a,this._$Em=null}}requestUpdate(t,o,i,n=!1,s){if(t!==void 0){const r=this.constructor;if(n===!1&&(s=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??ar)(s,o)||i.useDefault&&i.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,o,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,o,{useDefault:i,reflect:n,wrapped:s},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??o??this[t]),s!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(o=void 0),this._$AL.set(t,o)),n===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(o){Promise.reject(o)}const t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[n,s]of this._$Ep)this[n]=s;this._$Ep=void 0}const i=this.constructor.elementProperties;if(i.size>0)for(const[n,s]of i){const{wrapped:r}=s,a=this[n];r!==!0||this._$AL.has(n)||a===void 0||this.C(n,void 0,s,a)}}let t=!1;const o=this._$AL;try{t=this.shouldUpdate(o),t?(this.willUpdate(o),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(o)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(o)}willUpdate(t){}_$AE(t){this._$EO?.forEach(o=>o.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(o=>this._$ET(o,this[o])),this._$EM()}updated(t){}firstUpdated(t){}};Co.elementStyles=[],Co.shadowRootOptions={mode:"open"},Co[_i("elementProperties")]=new Map,Co[_i("finalized")]=new Map,Lh?.({ReactiveElement:Co}),(jn.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const lr=globalThis,ya=e=>e,yn=lr.trustedTypes,ka=yn?yn.createPolicy("lit-html",{createHTML:e=>e}):void 0,Ql="$lit$",We=`lit$${Math.random().toFixed(9).slice(2)}$`,tc="?"+We,Oh=`<${tc}>`,vo=document,Oi=()=>vo.createComment(""),Ri=e=>e===null||typeof e!="object"&&typeof e!="function",cr=Array.isArray,Rh=e=>cr(e)||typeof e?.[Symbol.iterator]=="function",ls=`[ 	
\f\r]`,hi=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,wa=/-->/g,xa=/>/g,io=RegExp(`>|${ls}(?:([^\\s"'>=/]+)(${ls}*=${ls}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),_a=/'/g,Sa=/"/g,ec=/^(?:script|style|textarea|title)$/i,Ih=e=>(t,...o)=>({_$litType$:e,strings:t,values:o}),Y=Ih(1),ne=Symbol.for("lit-noChange"),j=Symbol.for("lit-nothing"),Ea=new WeakMap,lo=vo.createTreeWalker(vo,129);function oc(e,t){if(!cr(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return ka!==void 0?ka.createHTML(t):t}const Dh=(e,t)=>{const o=e.length-1,i=[];let n,s=t===2?"<svg>":t===3?"<math>":"",r=hi;for(let a=0;a<o;a++){const l=e[a];let d,u,p=-1,c=0;for(;c<l.length&&(r.lastIndex=c,u=r.exec(l),u!==null);)c=r.lastIndex,r===hi?u[1]==="!--"?r=wa:u[1]!==void 0?r=xa:u[2]!==void 0?(ec.test(u[2])&&(n=RegExp("</"+u[2],"g")),r=io):u[3]!==void 0&&(r=io):r===io?u[0]===">"?(r=n??hi,p=-1):u[1]===void 0?p=-2:(p=r.lastIndex-u[2].length,d=u[1],r=u[3]===void 0?io:u[3]==='"'?Sa:_a):r===Sa||r===_a?r=io:r===wa||r===xa?r=hi:(r=io,n=void 0);const m=r===io&&e[a+1].startsWith("/>")?" ":"";s+=r===hi?l+Oh:p>=0?(i.push(d),l.slice(0,p)+Ql+l.slice(p)+We+m):l+We+(p===-2?a:m)}return[oc(e,s+(e[o]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]};class Ii{constructor({strings:t,_$litType$:o},i){let n;this.parts=[];let s=0,r=0;const a=t.length-1,l=this.parts,[d,u]=Dh(t,o);if(this.el=Ii.createElement(d,i),lo.currentNode=this.el.content,o===2||o===3){const p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(n=lo.nextNode())!==null&&l.length<a;){if(n.nodeType===1){if(n.hasAttributes())for(const p of n.getAttributeNames())if(p.endsWith(Ql)){const c=u[r++],m=n.getAttribute(p).split(We),v=/([.?@])?(.*)/.exec(c);l.push({type:1,index:s,name:v[2],strings:m,ctor:v[1]==="."?Nh:v[1]==="?"?jh:v[1]==="@"?Bh:Bn}),n.removeAttribute(p)}else p.startsWith(We)&&(l.push({type:6,index:s}),n.removeAttribute(p));if(ec.test(n.tagName)){const p=n.textContent.split(We),c=p.length-1;if(c>0){n.textContent=yn?yn.emptyScript:"";for(let m=0;m<c;m++)n.append(p[m],Oi()),lo.nextNode(),l.push({type:2,index:++s});n.append(p[c],Oi())}}}else if(n.nodeType===8)if(n.data===tc)l.push({type:2,index:s});else{let p=-1;for(;(p=n.data.indexOf(We,p+1))!==-1;)l.push({type:7,index:s}),p+=We.length-1}s++}}static createElement(t,o){const i=vo.createElement("template");return i.innerHTML=t,i}}function Zo(e,t,o=e,i){if(t===ne)return t;let n=i!==void 0?o._$Co?.[i]:o._$Cl;const s=Ri(t)?void 0:t._$litDirective$;return n?.constructor!==s&&(n?._$AO?.(!1),s===void 0?n=void 0:(n=new s(e),n._$AT(e,o,i)),i!==void 0?(o._$Co??=[])[i]=n:o._$Cl=n),n!==void 0&&(t=Zo(e,n._$AS(e,t.values),n,i)),t}class Fh{constructor(t,o){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=o}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:o},parts:i}=this._$AD,n=(t?.creationScope??vo).importNode(o,!0);lo.currentNode=n;let s=lo.nextNode(),r=0,a=0,l=i[0];for(;l!==void 0;){if(r===l.index){let d;l.type===2?d=new Hi(s,s.nextSibling,this,t):l.type===1?d=new l.ctor(s,l.name,l.strings,this,t):l.type===6&&(d=new Uh(s,this,t)),this._$AV.push(d),l=i[++a]}r!==l?.index&&(s=lo.nextNode(),r++)}return lo.currentNode=vo,n}p(t){let o=0;for(const i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,o),o+=i.strings.length-2):i._$AI(t[o])),o++}}class Hi{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,o,i,n){this.type=2,this._$AH=j,this._$AN=void 0,this._$AA=t,this._$AB=o,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const o=this._$AM;return o!==void 0&&t?.nodeType===11&&(t=o.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,o=this){t=Zo(this,t,o),Ri(t)?t===j||t==null||t===""?(this._$AH!==j&&this._$AR(),this._$AH=j):t!==this._$AH&&t!==ne&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Rh(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==j&&Ri(this._$AH)?this._$AA.nextSibling.data=t:this.T(vo.createTextNode(t)),this._$AH=t}$(t){const{values:o,_$litType$:i}=t,n=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=Ii.createElement(oc(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(o);else{const s=new Fh(n,this),r=s.u(this.options);s.p(o),this.T(r),this._$AH=s}}_$AC(t){let o=Ea.get(t.strings);return o===void 0&&Ea.set(t.strings,o=new Ii(t)),o}k(t){cr(this._$AH)||(this._$AH=[],this._$AR());const o=this._$AH;let i,n=0;for(const s of t)n===o.length?o.push(i=new Hi(this.O(Oi()),this.O(Oi()),this,this.options)):i=o[n],i._$AI(s),n++;n<o.length&&(this._$AR(i&&i._$AB.nextSibling,n),o.length=n)}_$AR(t=this._$AA.nextSibling,o){for(this._$AP?.(!1,!0,o);t!==this._$AB;){const i=ya(t).nextSibling;ya(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class Bn{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,o,i,n,s){this.type=1,this._$AH=j,this._$AN=void 0,this.element=t,this.name=o,this._$AM=n,this.options=s,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=j}_$AI(t,o=this,i,n){const s=this.strings;let r=!1;if(s===void 0)t=Zo(this,t,o,0),r=!Ri(t)||t!==this._$AH&&t!==ne,r&&(this._$AH=t);else{const a=t;let l,d;for(t=s[0],l=0;l<s.length-1;l++)d=Zo(this,a[i+l],o,l),d===ne&&(d=this._$AH[l]),r||=!Ri(d)||d!==this._$AH[l],d===j?t=j:t!==j&&(t+=(d??"")+s[l+1]),this._$AH[l]=d}r&&!n&&this.j(t)}j(t){t===j?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class Nh extends Bn{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===j?void 0:t}}class jh extends Bn{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==j)}}class Bh extends Bn{constructor(t,o,i,n,s){super(t,o,i,n,s),this.type=5}_$AI(t,o=this){if((t=Zo(this,t,o,0)??j)===ne)return;const i=this._$AH,n=t===j&&i!==j||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,s=t!==j&&(i===j||n);n&&this.element.removeEventListener(this.name,this,i),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class Uh{constructor(t,o,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=o,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){Zo(this,t)}}const Hh=lr.litHtmlPolyfillSupport;Hh?.(Ii,Hi),(lr.litHtmlVersions??=[]).push("3.3.3");const Vh=(e,t,o)=>{const i=o?.renderBefore??t;let n=i._$litPart$;if(n===void 0){const s=o?.renderBefore??null;i._$litPart$=n=new Hi(t.insertBefore(Oi(),s),s,void 0,o??{})}return n._$AI(e),n};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const dr=globalThis;let Si=class extends Co{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const o=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Vh(o,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return ne}};Si._$litElement$=!0,Si.finalized=!0,dr.litElementHydrateSupport?.({LitElement:Si});const qh=dr.litElementPolyfillSupport;qh?.({LitElement:Si});(dr.litElementVersions??=[]).push("4.2.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Kh={attribute:!0,type:String,converter:bn,reflect:!1,hasChanged:ar},Wh=(e=Kh,t,o)=>{const{kind:i,metadata:n}=o;let s=globalThis.litPropertyMetadata.get(n);if(s===void 0&&globalThis.litPropertyMetadata.set(n,s=new Map),i==="setter"&&((e=Object.create(e)).wrapped=!0),s.set(o.name,e),i==="accessor"){const{name:r}=o;return{set(a){const l=t.get.call(this);t.set.call(this,a),this.requestUpdate(r,l,e,!0,a)},init(a){return a!==void 0&&this.C(r,void 0,e,a),a}}}if(i==="setter"){const{name:r}=o;return function(a){const l=this[r];t.call(this,a),this.requestUpdate(r,l,e,!0,a)}}throw Error("Unsupported decorator location: "+i)};function S(e){return(t,o)=>typeof o=="object"?Wh(e,t,o):((i,n,s)=>{const r=n.hasOwnProperty(s);return n.constructor.createProperty(s,i),r?Object.getOwnPropertyDescriptor(n,s):void 0})(e,t,o)}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function te(e){return S({...e,state:!0,attribute:!1})}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Gh=(e,t,o)=>(o.configurable=!0,o.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(e,t,o),o);/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function Wt(e,t){return(o,i,n)=>{const s=r=>r.renderRoot?.querySelector(e)??null;return Gh(o,i,{get(){return s(this)}})}}var ee=e=>(t,o)=>{const i=()=>{customElements.get(e)||customElements.define(e,t)};o!==void 0?o.addInitializer(i):i()},Ca=new Map;function Yh(e,t,o){const i=t.flatMap(r=>Array.isArray(r)?r:[r]).map(r=>"cssText"in r&&typeof r.cssText=="string"?r.cssText:Li(r).cssText).join(`
`);if(!("adoptedStyleSheets"in Document.prototype)||typeof CSSStyleSheet>"u"){const r=o;if(!e.querySelector(`style[data-pk-adopted-styles="${r}"]`)){const a=document.createElement("style");a.dataset.pkAdoptedStyles=r,a.textContent=i,e.prepend(a)}return}const n=o;let s=Ca.get(n);s||(s=new CSSStyleSheet,s.replaceSync(i),Ca.set(n,s)),e.adoptedStyleSheets=[...e.adoptedStyleSheets,s]}var ic=lt`
    @layer pk-component {
        :host {
            display: inline-block;
            vertical-align: middle;
        }
    }
`;lt`
    .pk-focus-ring:focus {
        outline: none;
    }

    .pk-focus-ring:focus-visible {
        box-shadow: var(--pk-shadow-focus);
    }
`;var Xh=lt`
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
`,jo,Ee=(jo=class extends Si{constructor(...t){super(...t),this.pkRenderFailed=!1}connectedCallback(){super.connectedCallback(),this.hasAttribute("data-pk")||this.setAttribute("data-pk","")}createRenderRoot(){const t=super.createRenderRoot();return Yh(t,[Xh],"pk-shadow-reset"),t}performUpdate(){if(!this.pkRenderFailed)try{const t=super.performUpdate();t instanceof Promise&&t.catch(o=>{this.handleRenderFailure(o)})}catch(t){this.handleRenderFailure(t)}}handleRenderFailure(t){const o=t instanceof Error?t:new Error(String(t));this.pkRenderFailed=!0,this.dispatchEvent(new CustomEvent("pk-error",{detail:{tagName:this.localName||this.tagName.toLowerCase(),message:o.message,stack:o.stack},bubbles:!0,composed:!0}));try{const i=this.renderRoot;if(i){i.textContent="";const n=document.createElement("div");n.setAttribute("part","error"),n.setAttribute("role","alert"),n.textContent="This control failed to load.",i.appendChild(n)}}catch{}}},jo.shadowRootOptions={mode:"open",delegatesFocus:!0},jo);function k(e,t,o,i){var n=arguments.length,s=n<3?t:i===null?i=Object.getOwnPropertyDescriptor(t,o):i,r;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")s=Reflect.decorate(e,t,o,i);else for(var a=e.length-1;a>=0;a--)(r=e[a])&&(s=(n<3?r(s):n>3?r(t,o,s):r(t,o))||s);return n>3&&s&&Object.defineProperty(t,o,s),s}function nc(e,t="var(--pk-btn-radius, var(--pk-radius-lg))"){const o=Li(e),i=Li(t);return lt`
        ${o} {
            border-top-left-radius: var(--pk-bg-start-start-radius, ${i});
            border-top-right-radius: var(--pk-bg-start-end-radius, ${i});
            border-bottom-left-radius: var(--pk-bg-end-start-radius, ${i});
            border-bottom-right-radius: var(--pk-bg-end-end-radius, ${i});
        }
    `}function ur(){return lt`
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
    `}function Jh(){return lt`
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
    `}function sc(e){const t=Li(e);return lt`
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
    `}var rc={width:448,height:512,path:"M352 64c0-17.7-14.3-32-32-32L128 32c-17.7 0-32 14.3-32 32s14.3 32 32 32l192 0c17.7 0 32-14.3 32-32zm96 128c0-17.7-14.3-32-32-32L32 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32zM0 448c0 17.7 14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 416c-17.7 0-32 14.3-32 32zM352 320c0-17.7-14.3-32-32-32l-192 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l192 0c17.7 0 32-14.3 32-32z"},ac={width:448,height:512,path:"M448 64c0-17.7-14.3-32-32-32L32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l384 0c17.7 0 32-14.3 32-32zm0 256c0-17.7-14.3-32-32-32L32 288c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32zM0 192c0 17.7 14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 160c-17.7 0-32 14.3-32 32zM448 448c0-17.7-14.3-32-32-32L32 416c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32z"},lc={width:448,height:512,path:"M288 64c0 17.7-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l224 0c17.7 0 32 14.3 32 32zm0 256c0 17.7-14.3 32-32 32L32 352c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zM0 192c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 224c-17.7 0-32-14.3-32-32zM448 448c0 17.7-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"},cc={width:448,height:512,path:"M448 64c0 17.7-14.3 32-32 32L192 96c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zm0 256c0 17.7-14.3 32-32 32l-224 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zM0 192c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 224c-17.7 0-32-14.3-32-32zM448 448c0 17.7-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"},dc={width:384,height:512,path:"M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"},uc={width:512,height:512,path:"M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 288 480 288c17.7 0 32-14.3 32-32s-14.3-32-32-32l-370.7 0 105.4-105.4c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z"},pc={width:512,height:512,path:"M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l370.7 0-105.4 105.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z"},hc={width:512,height:512,path:"M256 64c-56.8 0-107.9 24.7-143.1 64l47.1 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 192c-17.7 0-32-14.3-32-32L0 32C0 14.3 14.3 0 32 0S64 14.3 64 32l0 54.7C110.9 33.6 179.5 0 256 0 397.4 0 512 114.6 512 256S397.4 512 256 512c-87 0-163.9-43.4-210.1-109.7-10.1-14.5-6.6-34.4 7.9-44.6s34.4-6.6 44.6 7.9c34.8 49.8 92.4 82.3 157.6 82.3 106 0 192-86 192-192S362 64 256 64z"},fc={width:512,height:512,path:"M436.7 74.7L448 85.4 448 32c0-17.7 14.3-32 32-32s32 14.3 32 32l0 128c0 17.7-14.3 32-32 32l-128 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l47.9 0-7.6-7.2c-.2-.2-.4-.4-.6-.6-75-75-196.5-75-271.5 0s-75 196.5 0 271.5 196.5 75 271.5 0c8.2-8.2 15.5-16.9 21.9-26.1 10.1-14.5 30.1-18 44.6-7.9s18 30.1 7.9 44.6c-8.5 12.2-18.2 23.8-29.1 34.7-100 100-262.1 100-362 0S-25 175 75 75c99.9-99.9 261.7-100 361.7-.3z"},gc={width:384,height:512,path:"M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"},mc={width:512,height:512,path:"M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l82.7 0-201.4 201.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3 448 192c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160c0-17.7-14.3-32-32-32L320 0zM80 96C35.8 96 0 131.8 0 176L0 432c0 44.2 35.8 80 80 80l256 0c44.2 0 80-35.8 80-80l0-80c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 80c0 8.8-7.2 16-16 16L80 448c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l80 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 96z"},vc={width:448,height:512,path:"M224 0c17.7 0 32 14.3 32 32l0 168.6 144-83.1c15.3-8.8 34.9-3.6 43.7 11.7s3.6 34.9-11.7 43.7L288 256 432 339.1c15.3 8.8 20.6 28.4 11.7 43.7s-28.4 20.6-43.7 11.7L256 311.4 256 480c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-168.6-144 83.1c-15.3 8.8-34.9 3.6-43.7-11.7S.7 348 16 339.1L160 256 16 172.9C.7 164-4.5 144.5 4.3 129.1S32.7 108.6 48 117.4L192 200.6 192 32c0-17.7 14.3-32 32-32z"},bc={width:384,height:512,path:"M32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l32 0 0 320-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l224 0c70.7 0 128-57.3 128-128 0-46.5-24.8-87.3-62-109.7 18.7-22.3 30-51 30-82.3 0-70.7-57.3-128-128-128L32 32zM288 160c0 35.3-28.7 64-64 64l-96 0 0-128 96 0c35.3 0 64 28.7 64 64zM128 416l0-128 128 0c35.3 0 64 28.7 64 64s-28.7 64-64 64l-128 0z"},yc={width:576,height:512,path:"M416 32l-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c17.7 0 32 14.3 32 32l0 37.5c0 25.5 10.1 49.9 28.1 67.9l22.6 22.6-22.6 22.6c-18 18-28.1 42.4-28.1 67.9l0 37.5c0 17.7-14.3 32-32 32l-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c53 0 96-43 96-96l0-37.5c0-8.5 3.4-16.6 9.4-22.6l45.3-45.3c12.5-12.5 12.5-32.8 0-45.3l-45.3-45.3c-6-6-9.4-14.1-9.4-22.6l0-37.5c0-53-43-96-96-96zM160 32c-53 0-96 43-96 96l0 37.5c0 8.5-3.4 16.6-9.4 22.6L9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l45.3 45.3c6 6 9.4 14.1 9.4 22.6L64 384c0 53 43 96 96 96l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0c-17.7 0-32-14.3-32-32l0-37.5c0-25.5-10.1-49.9-28.1-67.9L77.3 256 99.9 233.4c18-18 28.1-42.4 28.1-67.9l0-37.5c0-17.7 14.3-32 32-32l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0z"},kc={width:448,height:512,path:"M128 0C110.3 0 96 14.3 96 32l0 32-32 0C28.7 64 0 92.7 0 128l0 48 448 0 0-48c0-35.3-28.7-64-64-64l-32 0 0-32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 32-128 0 0-32c0-17.7-14.3-32-32-32zM0 224L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-192-448 0z"},wc={width:320,height:512,path:"M140.3 376.8c12.6 10.2 31.1 9.5 42.8-2.2l128-128c9.2-9.2 11.9-22.9 6.9-34.9S301.4 192 288.5 192l-256 0c-12.9 0-24.6 7.8-29.6 19.8S.7 237.5 9.9 246.6l128 128 2.4 2.2z"},xc={width:320,height:512,path:"M140.3 135.2c12.6-10.3 31.1-9.5 42.8 2.2l128 128c9.2 9.2 11.9 22.9 6.9 34.9S301.4 320 288.5 320l-256 0c-12.9 0-24.6-7.8-29.6-19.8S.7 274.5 9.9 265.4l128-128 2.4-2.2z"},pr={width:448,height:512,path:"M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"},hr={width:448,height:512,path:"M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"},_c={width:320,height:512,path:"M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"},fr={width:320,height:512,path:"M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"},Sc={width:448,height:512,path:"M201.4 105.4c12.5-12.5 32.8-12.5 45.3 0l192 192c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L224 173.3 54.6 342.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l192-192z"},Ec={width:512,height:512,path:"M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"},Cc={width:512,height:512,path:"M256 512a256 256 0 1 1 0-512 256 256 0 1 1 0 512zM374 145.7c-10.7-7.8-25.7-5.4-33.5 5.3L221.1 315.2 169 263.1c-9.4-9.4-24.6-9.4-33.9 0s-9.4 24.6 0 33.9l72 72c5 5 11.8 7.5 18.8 7s13.4-4.1 17.5-9.8L379.3 179.2c7.8-10.7 5.4-25.7-5.3-33.5z"},Ac={width:512,height:512,path:"M256 512a256 256 0 1 1 0-512 256 256 0 1 1 0 512zm0-192a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.6 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z"},$c={width:512,height:512,path:"M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM224 160a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zm-8 64l48 0c13.3 0 24 10.7 24 24l0 88 8 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-80 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l24 0 0-64-24 0c-13.3 0-24-10.7-24-24s10.7-24 24-24z"},Tc={width:384,height:512,path:"M320 32l-8.6 0C300.4 12.9 279.7 0 256 0L128 0C104.3 0 83.6 12.9 72.6 32L64 32C28.7 32 0 60.7 0 96L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-352c0-35.3-28.7-64-64-64zM136 112c-13.3 0-24-10.7-24-24s10.7-24 24-24l112 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-112 0z"},zc={width:512,height:512,path:"M256 0a256 256 0 1 1 0 512 256 256 0 1 1 0-512zM232 120l0 136c0 8 4 15.5 10.7 20l96 64c11 7.4 25.9 4.4 33.3-6.7s4.4-25.9-6.7-33.3L280 243.2 280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24z"},Pc={width:512,height:512,path:"M288 448l-224 0 0-224 48 0 0-64-48 0c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l224 0c35.3 0 64-28.7 64-64l0-48-64 0 0 48zm-64-96l224 0c35.3 0 64-28.7 64-64l0-224c0-35.3-28.7-64-64-64L224 0c-35.3 0-64 28.7-64 64l0 224c0 35.3 28.7 64 64 64z"},Mc={width:576,height:512,path:"M360.8 1.2c-17-4.9-34.7 5-39.6 22l-128 448c-4.9 17 5 34.7 22 39.6s34.7-5 39.6-22l128-448c4.9-17-5-34.7-22-39.6zm64.6 136.1c-12.5 12.5-12.5 32.8 0 45.3l73.4 73.4-73.4 73.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l96-96c12.5-12.5 12.5-32.8 0-45.3l-96-96c-12.5-12.5-32.8-12.5-45.3 0zm-274.7 0c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-12.5 12.5-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 150.6 182.6c12.5-12.5 12.5-32.8 0-45.3z"},Lc={width:448,height:512,path:"M192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-200.6c0-17.4-7.1-34.1-19.7-46.2L370.6 17.8C358.7 6.4 342.8 0 326.3 0L192 0zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-64 0 0 16-192 0 0-256 16 0 0-64-16 0z"},Oc={width:448,height:512,path:"M256 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 210.7-41.4-41.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0l96-96c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 242.7 256 32zM64 320c-35.3 0-64 28.7-64 64l0 32c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-32c0-35.3-28.7-64-64-64l-46.9 0-56.6 56.6c-31.2 31.2-81.9 31.2-113.1 0L110.9 320 64 320zm304 56a24 24 0 1 1 0 48 24 24 0 1 1 0-48z"},Rc={width:448,height:512,path:"M0 256a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm168 0a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm224-56a56 56 0 1 1 0 112 56 56 0 1 1 0-112z"},Ic={width:512,height:512,path:"M502.6 54.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L413 53.8C369.6 20.1 315.2 0 256 0 114.6 0 0 114.6 0 256 0 315.2 20.1 369.6 53.8 413L9.4 457.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L99 458.2c43.3 33.7 97.8 53.8 157 53.8 141.4 0 256-114.6 256-256 0-59.2-20.1-113.6-53.8-157l44.4-44.4zM367.2 99.5L99.5 367.2C77.1 335.9 64 297.5 64 256 64 150 150 64 256 64 297.5 64 335.9 77.1 367.2 99.5zm-222.5 313L412.5 144.8c22.4 31.4 35.5 69.8 35.5 111.2 0 106-86 192-192 192-41.5 0-79.9-13.1-111.2-35.5z"},Dc={width:576,height:512,path:"M288 32c-80.8 0-145.5 36.8-192.6 80.6-46.8 43.5-78.1 95.4-93 131.1-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6s145.5-36.8 192.6-80.6c46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6zM144 256a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm144-64c0 35.3-28.7 64-64 64-11.5 0-22.3-3-31.7-8.4-1 10.9-.1 22.1 2.9 33.2 13.7 51.2 66.4 81.6 117.6 67.9s81.6-66.4 67.9-117.6c-12.2-45.7-55.5-74.8-101.1-70.8 5.3 9.3 8.4 20.1 8.4 31.7z"},Fc={width:576,height:512,path:"M272 48L160 48c-8.8 0-16 7.2-16 16l0 176-48 0 0-176c0-35.3 28.7-64 64-64L293.5 0c17 0 33.3 6.7 45.3 18.7L461.3 141.3c12 12 18.7 28.3 18.7 45.3l0 53.5-48 0 0-32-88 0c-39.8 0-72-32.2-72-72l0-88zM96 384l48 0 0 64c0 8.8 7.2 16 16 16l256 0c8.8 0 16-7.2 16-16l0-64 48 0 0 64c0 35.3-28.7 64-64 64l-256 0c-35.3 0-64-28.7-64-64l0-64zM412.1 160L320 67.9 320 136c0 13.3 10.7 24 24 24l68.1 0zM24 288l112 0c13.3 0 24 10.7 24 24s-10.7 24-24 24L24 336c-13.3 0-24-10.7-24-24s10.7-24 24-24zm208 0l112 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-112 0c-13.3 0-24-10.7-24-24s10.7-24 24-24zm208 0l112 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-112 0c-13.3 0-24-10.7-24-24s10.7-24 24-24z"},Nc={width:448,height:512,path:"M32 0C49.7 0 64 14.3 64 32l0 16 69-17.2c38.1-9.5 78.3-5.1 113.5 12.5 46.3 23.2 100.8 23.2 147.1 0l9.6-4.8C423.8 28.1 448 43.1 448 66.1l0 279.7c0 13.3-8.3 25.3-20.8 30l-34.7 13c-46.2 17.3-97.6 14.6-141.7-7.4-37.9-19-81.4-23.7-122.5-13.4L64 384 64 480c0 17.7-14.3 32-32 32S0 497.7 0 480L0 32C0 14.3 14.3 0 32 0zM64 187.1l64-13.9 0 65.5-64 13.9 0 65.5 48.8-12.2c5.1-1.3 10.1-2.4 15.2-3.3l0-63.9 38.9-8.4c8.3-1.8 16.7-2.5 25.1-2.1l0-64c13.6 .4 27.2 2.6 40.4 6.4l23.6 6.9 0 66.7-41.7-12.3c-7.3-2.1-14.8-3.4-22.3-3.8l0 71.4c21.8 1.9 43.3 6.7 64 14.4l0-69.8 22.7 6.7c13.5 4 27.3 6.4 41.3 7.4l0-64.2c-7.8-.8-15.6-2.3-23.2-4.5l-40.8-12 0-62c-13-3.8-25.8-8.8-38.2-15-8.2-4.1-16.9-7-25.8-8.8l0 72.4c-13-.4-26 .8-38.7 3.6l-25.3 5.5 0-75.2-64 16 0 73.1zM320 335.7c16.8 1.5 33.9-.7 50-6.8l14-5.2 0-71.7-7.9 1.8c-18.4 4.3-37.3 5.7-56.1 4.5l0 77.4zm64-149.4l0-70.8c-20.9 6.1-42.4 9.1-64 9.1l0 69.4c13.9 1.4 28 .5 41.7-2.6l22.3-5.2z"},jc={width:448,height:512,path:"M71.3 295.6c-21.9-21.9-21.9-57.3 0-79.2s57.3-21.9 79.2 0 21.9 57.3 0 79.2s-57.4 21.9-79.2 0zM184.4 182.5c-21.9-21.9-21.9-57.3 0-79.2s57.3-21.9 79.2 0 21.9 57.3 0 79.2-57.3 21.8-79.2 0zm0 147c21.9-21.9 57.3-21.9 79.2 0s21.9 57.3 0 79.2s-57.3 21.9-79.2 0c-21.9-21.8-21.9-57.3 0-79.2zM297.5 216.4c21.9-21.9 57.3-21.9 79.2 0s21.9 57.3 0 79.2s-57.3 21.9-79.2 0c-21.8-21.9-21.8-57.3 0-79.2z"},Bc={width:512,height:512,path:"M64 224a64 64 0 1 1 0-128 64 64 0 1 1 0 128zM256 96a64 64 0 1 1 0 128 64 64 0 1 1 0-128zm192 0a64 64 0 1 1 0 128 64 64 0 1 1 0-128zm0 192a64 64 0 1 1 0 128 64 64 0 1 1 0-128zM256 416a64 64 0 1 1 0-128 64 64 0 1 1 0 128zM64 288a64 64 0 1 1 0 128 64 64 0 1 1 0-128z"},Uc={width:320,height:512,path:"M128 64A64 64 0 1 0 0 64 64 64 0 1 0 128 64zm0 192a64 64 0 1 0 -128 0 64 64 0 1 0 128 0zM0 448c0 35.3 28.7 64 64 64s64-28.7 64-64-28.7-64-64-64-64 28.7-64 64zM320 64a64 64 0 1 0 -128 0 64 64 0 1 0 128 0zM192 256a64 64 0 1 0 128 0 64 64 0 1 0 -128 0zM320 448c0-35.3-28.7-64-64-64s-64 28.7-64 64 28.7 64 64 64 64-28.7 64-64z"},Hc={width:512,height:512,path:"M448 96c0-11.1-5.7-21.4-15.2-27.2s-21.2-6.4-31.1-1.4l-64 32c-15.8 7.9-22.2 27.1-14.3 42.9s27.1 22.2 42.9 14.3l17.7-8.8 0 236.2-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l128 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0 0-288zM64 96c0-17.7-14.3-32-32-32S0 78.3 0 96L0 416c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 128 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-128 0 0-128z"},Vc={width:576,height:512,path:"M96 96c0-17.7-14.3-32-32-32S32 78.3 32 96l0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 96 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-96 0 0-128zM368 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l81.1 0c21.5 0 38.9 17.4 38.9 38.9 0 13.9-7.5 26.8-19.6 33.8l-76.3 43.6C347.5 269.7 320 317.1 320 368.5l0 47.5c0 17.7 14.3 32 32 32l160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-128 0 0-15.5c0-28.4 15.2-54.6 39.9-68.7l76.3-43.6C532.2 237.9 552 203.8 552 166.9 552 110.1 505.9 64 449.1 64L368 64z"},qc={width:576,height:512,path:"M96 96c0-17.7-14.3-32-32-32S32 78.3 32 96l0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 96 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-96 0 0-128zM352 256c0 17.7 14.3 32 32 32l56 0c26.5 0 48 21.5 48 48s-21.5 48-48 48l-88 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l88 0c61.9 0 112-50.1 112-112 0-31.3-12.9-59.7-33.6-80 20.7-20.3 33.6-48.7 33.6-80 0-61.9-50.1-112-112-112l-88 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l88 0c26.5 0 48 21.5 48 48s-21.5 48-48 48l-56 0c-17.7 0-32 14.3-32 32z"},Kc={width:512,height:512,path:"M64 96c0-17.7-14.3-32-32-32S0 78.3 0 96L0 416c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 96 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-96 0 0-128zm288 0c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 112c0 44.2 35.8 80 80 80l80 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-80 0c-8.8 0-16-7.2-16-16l0-112z"},Wc={width:576,height:512,path:"M96 96c0-17.7-14.3-32-32-32S32 78.3 32 96l0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 96 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 128-96 0 0-128zM352 64c-17.7 0-32 14.3-32 32l0 144c0 17.7 14.3 32 32 32l80 0c30.9 0 56 25.1 56 56s-25.1 56-56 56l-80 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l80 0c66.3 0 120-53.7 120-120S498.3 208 432 208l-48 0 0-80 120 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L352 64z"},Gc={width:512,height:512,path:"M32 64c17.7 0 32 14.3 32 32l0 128 96 0 0-128c0-17.7 14.3-32 32-32s32 14.3 32 32l0 320c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-128-96 0 0 128c0 17.7-14.3 32-32 32S0 433.7 0 416L0 96C0 78.3 14.3 64 32 64zm352 64c-17.7 0-32 14.3-32 32l0 53.5c10-3.5 20.8-5.5 32-5.5l32 0c53 0 96 43 96 96l0 48c0 53-43 96-96 96l-32 0c-53 0-96-43-96-96l0-192c0-53 43-96 96-96l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0zM352 304l0 48c0 17.7 14.3 32 32 32l32 0c17.7 0 32-14.3 32-32l0-48c0-17.7-14.3-32-32-32l-32 0c-17.7 0-32 14.3-32 32z"},Yc={width:576,height:512,path:"M315 315L473.4 99.9 444.1 70.6 229 229 315 315zm-187 5l0 0 0-71.7c0-15.3 7.2-29.6 19.5-38.6L420.6 8.4C428 2.9 437 0 446.2 0 457.6 0 468.5 4.5 476.6 12.6l54.8 54.8c8.1 8.1 12.6 19 12.6 30.5 0 9.2-2.9 18.2-8.4 25.6L334.4 396.5c-9 12.3-23.4 19.5-38.6 19.5l-71.7 0-25.4 25.4c-12.5 12.5-32.8 12.5-45.3 0l-50.7-50.7c-12.5-12.5-12.5-32.8 0-45.3L128 320zM7 466.3l51.7-51.7 70.6 70.6-19.7 19.7c-4.5 4.5-10.6 7-17 7L24 512c-13.3 0-24-10.7-24-24l0-4.7c0-6.4 2.5-12.5 7-17z"},Xc={width:512,height:512,path:"M277.8 8.6c-12.3-11.4-31.3-11.4-43.5 0l-224 208c-9.6 9-12.8 22.9-8 35.1S18.8 272 32 272l16 0 0 176c0 35.3 28.7 64 64 64l288 0c35.3 0 64-28.7 64-64l0-176 16 0c13.2 0 25-8.1 29.8-20.3s1.6-26.2-8-35.1l-224-208zM240 320l32 0c26.5 0 48 21.5 48 48l0 96-128 0 0-96c0-26.5 21.5-48 48-48z"},Jc={width:384,height:512,path:"M128 64c0-17.7 14.3-32 32-32l192 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-58.7 0-133.3 320 64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l58.7 0 133.3-320-64 0c-17.7 0-32-14.3-32-32z"},Zc={width:384,height:512,path:"M292.9 384c7.3-22.3 21.9-42.5 38.4-59.9 32.7-34.4 52.7-80.9 52.7-132.1 0-106-86-192-192-192S0 86 0 192c0 51.2 20 97.7 52.7 132.1 16.5 17.4 31.2 37.6 38.4 59.9l201.7 0zM288 432l-192 0 0 16c0 44.2 35.8 80 80 80l32 0c44.2 0 80-35.8 80-80l0-16zM184 112c-39.8 0-72 32.2-72 72 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-66.3 53.7-120 120-120 13.3 0 24 10.7 24 24s-10.7 24-24 24z"},Qc={width:576,height:512,path:"M419.5 96c-16.6 0-32.7 4.5-46.8 12.7-15.8-16-34.2-29.4-54.5-39.5 28.2-24 64.1-37.2 101.3-37.2 86.4 0 156.5 70 156.5 156.5 0 41.5-16.5 81.3-45.8 110.6l-71.1 71.1c-29.3 29.3-69.1 45.8-110.6 45.8-86.4 0-156.5-70-156.5-156.5 0-1.5 0-3 .1-4.5 .5-17.7 15.2-31.6 32.9-31.1s31.6 15.2 31.1 32.9c0 .9 0 1.8 0 2.6 0 51.1 41.4 92.5 92.5 92.5 24.5 0 48-9.7 65.4-27.1l71.1-71.1c17.3-17.3 27.1-40.9 27.1-65.4 0-51.1-41.4-92.5-92.5-92.5zM275.2 173.3c-1.9-.8-3.8-1.9-5.5-3.1-12.6-6.5-27-10.2-42.1-10.2-24.5 0-48 9.7-65.4 27.1L91.1 258.2c-17.3 17.3-27.1 40.9-27.1 65.4 0 51.1 41.4 92.5 92.5 92.5 16.5 0 32.6-4.4 46.7-12.6 15.8 16 34.2 29.4 54.6 39.5-28.2 23.9-64 37.2-101.3 37.2-86.4 0-156.5-70-156.5-156.5 0-41.5 16.5-81.3 45.8-110.6l71.1-71.1c29.3-29.3 69.1-45.8 110.6-45.8 86.6 0 156.5 70.6 156.5 156.9 0 1.3 0 2.6 0 3.9-.4 17.7-15.1 31.6-32.8 31.2s-31.6-15.1-31.2-32.8c0-.8 0-1.5 0-2.3 0-33.7-18-63.3-44.8-79.6z"},td={width:384,height:512,path:"M128 96l0 64 128 0 0-64c0-35.3-28.7-64-64-64s-64 28.7-64 64zM64 160l0-64C64 25.3 121.3-32 192-32S320 25.3 320 96l0 64c35.3 0 64 28.7 64 64l0 224c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 224c0-35.3 28.7-64 64-64z"},ed={width:512,height:512,path:"M40 48C26.7 48 16 58.7 16 72l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24L40 48zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM16 232l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24l-48 0c-13.3 0-24 10.7-24 24zM40 368c-13.3 0-24 10.7-24 24l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24l-48 0z"},od={width:512,height:512,path:"M0 72C0 58.8 10.7 48 24 48l48 0c13.3 0 24 10.7 24 24l0 104 24 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-96 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l24 0 0-80-24 0C10.7 96 0 85.3 0 72zM30.4 301.2C41.8 292.6 55.7 288 70 288l4.9 0c33.7 0 61.1 27.4 61.1 61.1 0 19.6-9.4 37.9-25.2 49.4l-24 17.5 33.2 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-90.7 0C13.1 464 0 450.9 0 434.7 0 425.3 4.5 416.5 12.1 411l70.5-51.3c3.4-2.5 5.4-6.4 5.4-10.6 0-7.2-5.9-13.1-13.1-13.1L70 336c-3.9 0-7.7 1.3-10.8 3.6L38.4 355.2c-10.6 8-25.6 5.8-33.6-4.8S-1 324.8 9.6 316.8l20.8-15.6zM224 64l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32zm0 160l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32zm0 160l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32z"},id={width:512,height:512,path:"M48 144a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM48 464a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM96 256a48 48 0 1 0 -96 0 48 48 0 1 0 96 0z"},nd={width:448,height:512,path:"M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"},sd={width:448,height:512,path:"M0 64C0 46.3 14.3 32 32 32l96 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 112 224 0 0-112-16 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l96 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 320 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-96 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-144-224 0 0 144 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-96 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-320-16 0C14.3 96 0 81.7 0 64z"},rd={width:448,height:512,path:"M160 0L416 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-32 0 0 416c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-416-48 0 0 416c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-160-48 0C71.6 320 0 248.4 0 160S71.6 0 160 0z"},ad={width:512,height:512,path:"M352.9 21.2L308 66.1 445.9 204 490.8 159.1C504.4 145.6 512 127.2 512 108s-7.6-37.6-21.2-51.1L455.1 21.2C441.6 7.6 423.2 0 404 0s-37.6 7.6-51.1 21.2zM274.1 100L58.9 315.1c-10.7 10.7-18.5 24.1-22.6 38.7L.9 481.6c-2.3 8.3 0 17.3 6.2 23.4s15.1 8.5 23.4 6.2l127.8-35.5c14.6-4.1 27.9-11.8 38.7-22.6L412 237.9 274.1 100z"},ld={width:448,height:512,path:"M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z"},cd={width:512,height:512,path:"M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM232 344l0-64-64 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l64 0 0-64c0-13.3 10.7-24 24-24s24 10.7 24 24l0 64 64 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-64 0 0 64c0 13.3-10.7 24-24 24s-24-10.7-24-24z"},dd={width:448,height:512,path:"M448 296c0 66.3-53.7 120-120 120l-8 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l8 0c30.9 0 56-25.1 56-56l0-8-64 0c-35.3 0-64-28.7-64-64l0-64c0-35.3 28.7-64 64-64l64 0c35.3 0 64 28.7 64 64l0 136zm-256 0c0 66.3-53.7 120-120 120l-8 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l8 0c30.9 0 56-25.1 56-56l0-8-64 0c-35.3 0-64-28.7-64-64l0-64c0-35.3 28.7-64 64-64l64 0c35.3 0 64 28.7 64 64l0 136z"},ud={width:512,height:512,path:"M65.9 228.5c13.3-93 93.4-164.5 190.1-164.5 53 0 101 21.5 135.8 56.2 .2 .2 .4 .4 .6 .6l7.6 7.2-47.9 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l128 0c17.7 0 32-14.3 32-32l0-128c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 53.4-11.3-10.7C390.5 28.6 326.5 0 256 0 127 0 20.3 95.4 2.6 219.5 .1 237 12.2 253.2 29.7 255.7s33.7-9.7 36.2-27.1zm443.5 64c2.5-17.5-9.7-33.7-27.1-36.2s-33.7 9.7-36.2 27.1c-13.3 93-93.4 164.5-190.1 164.5-53 0-101-21.5-135.8-56.2-.2-.2-.4-.4-.6-.6l-7.6-7.2 47.9 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 320c-8.5 0-16.7 3.4-22.7 9.5S-.1 343.7 0 352.3l1 127c.1 17.7 14.6 31.9 32.3 31.7S65.2 496.4 65 478.7l-.4-51.5 10.7 10.1c46.3 46.1 110.2 74.7 180.7 74.7 129 0 235.7-95.4 253.4-219.5z"},pd={width:512,height:512,path:"M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"},hd={width:512,height:512,path:"M307.8 18.4c-12 5-19.8 16.6-19.8 29.6l0 80-112 0c-97.2 0-176 78.8-176 176 0 113.3 81.5 163.9 100.2 174.1 2.5 1.4 5.3 1.9 8.1 1.9 10.9 0 19.7-8.9 19.7-19.7 0-7.5-4.3-14.4-9.8-19.5-9.4-8.8-22.2-26.4-22.2-56.7 0-53 43-96 96-96l96 0 0 80c0 12.9 7.8 24.6 19.8 29.6s25.7 2.2 34.9-6.9l160-160c12.5-12.5 12.5-32.8 0-45.3l-160-160c-9.2-9.2-22.9-11.9-34.9-6.9z"},fd={width:576,height:512,path:"M32 448L160 64h64l128 384h-64l-32-96H128l-32 96H32zm117.3-160h85.3L192 160l-42.7 128zM336 448l80-240h48l80 240h-48l-16-48h-80l-16 48h-48zm80-96h48l-24-72-24 72z"},gd={width:512,height:512,path:"M32 64C14.3 64 0 78.3 0 96s14.3 32 32 32l86.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 128c17.7 0 32-14.3 32-32s-14.3-32-32-32L265.3 64C253 35.7 224.8 16 192 16s-61 19.7-73.3 48L32 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l246.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48l54.7 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-54.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 224zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l54.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 448c17.7 0 32-14.3 32-32s-14.3-32-32-32l-246.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 384z"},md={width:512,height:512,path:"M0 416c0 8.8 7.2 16 16 16l65.6 0c7.4 36.5 39.7 64 78.4 64s71-27.5 78.4-64L496 432c8.8 0 16-7.2 16-16s-7.2-16-16-16l-257.6 0c-7.4-36.5-39.7-64-78.4-64s-71 27.5-78.4 64L16 400c-8.8 0-16 7.2-16 16zm112 0a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zM304 256a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm48-80c-38.7 0-71 27.5-78.4 64L16 240c-8.8 0-16 7.2-16 16s7.2 16 16 16l257.6 0c7.4 36.5 39.7 64 78.4 64s71-27.5 78.4-64l65.6 0c8.8 0 16-7.2 16-16s-7.2-16-16-16l-65.6 0c-7.4-36.5-39.7-64-78.4-64zM192 144a48 48 0 1 1 0-96 48 48 0 1 1 0 96zm78.4-64C263 43.5 230.7 16 192 16s-71 27.5-78.4 64L16 80C7.2 80 0 87.2 0 96s7.2 16 16 16l97.6 0c7.4 36.5 39.7 64 78.4 64s71-27.5 78.4-64L496 112c8.8 0 16-7.2 16-16s-7.2-16-16-16L270.4 80z"},vd={width:512,height:512,path:"M96 157.5C96 88.2 152.2 32 221.5 32L368 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L221.5 96c-34 0-61.5 27.5-61.5 61.5 0 31 23.1 57.2 53.9 61l44.1 5.5 222 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32s14.3-32 32-32l83.1 0C103 204.6 96 181.8 96 157.5zM349.2 336l65.5 0c.9 6.1 1.4 12.2 1.4 18.5 0 69.3-56.2 125.5-125.5 125.5L144 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l146.5 0c34 0 61.5-27.5 61.5-61.5 0-6.4-1-12.7-2.8-18.5z"},bd={width:576,height:512,path:"M96 64C78.3 64 64 78.3 64 96s14.3 32 32 32l15.3 0 89.6 128-89.6 128-15.3 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c10.4 0 20.2-5.1 26.2-13.6L240 311.8 325.8 434.4c6 8.6 15.8 13.6 26.2 13.6l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-15.3 0-89.6-128 89.6-128 15.3 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0c-10.4 0-20.2 5.1-26.2 13.6L240 200.2 154.2 77.6C148.2 69.1 138.4 64 128 64L96 64zM544 320c0-11.1-5.7-21.4-15.2-27.2s-21.2-6.4-31.1-1.4l-32 16c-15.8 7.9-22.2 27.1-14.3 42.9 5.6 11.2 16.9 17.7 28.6 17.7l0 80c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-128z"},yd={width:576,height:512,path:"M544 32c0-11.1-5.7-21.4-15.2-27.2s-21.2-6.4-31.1-1.4l-32 16C449.9 27.3 443.5 46.5 451.4 62.3 457 73.5 468.3 80 480 80l0 80c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-128zM96 64C78.3 64 64 78.3 64 96s14.3 32 32 32l15.3 0 89.6 128-89.6 128-15.3 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c10.4 0 20.2-5.1 26.2-13.6L240 311.8 325.8 434.4c6 8.6 15.8 13.6 26.2 13.6l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-15.3 0-89.6-128 89.6-128 15.3 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0c-10.4 0-20.2 5.1-26.2 13.6L240 200.2 154.2 77.6C148.2 69.1 138.4 64 128 64L96 64z"},kd={width:448,height:512,path:"M384 32c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64l-320 0-6.5-.3C25.2 476.4 0 449.1 0 416L0 96C0 60.7 28.7 32 64 32l320 0zM64 320l0 96 128 0 0-96-128 0zm192 0l0 96 128 0 0-96-128 0zM64 256l128 0 0-96-128 0 0 96zm192 0l128 0 0-96-128 0 0 96z"},wd={width:576,height:512,path:"M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9L322.7 256.9 368.2 96 471 96 465 120.2c-4.3 17.1 6.1 34.5 23.3 38.8s34.5-6.1 38.8-23.3l11-44.1C545.6 61.3 522.7 32 491.5 32l-319 0c-19.8 0-37.3 12.1-44.5 30.1l-87-87zM180.4 114.5l4.6-18.5 116.7 0-30.8 109-90.5-90.5zM241 310.8L211.3 416 160 416c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-42.2 0 15.1-53.3-51.9-51.9z"},xd={width:512,height:512,path:"M256 0c14.7 0 28.2 8.1 35.2 21l216 400c6.7 12.4 6.4 27.4-.8 39.5S486.1 480 472 480L40 480c-14.1 0-27.2-7.4-34.4-19.5s-7.5-27.1-.8-39.5l216-400c7-12.9 20.5-21 35.2-21zm0 352a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.5 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z"},_d={width:384,height:512,path:"M0 32C0 14.3 14.3 0 32 0L96 0c17.7 0 32 14.3 32 32S113.7 64 96 64l0 160c0 53 43 96 96 96s96-43 96-96l0-160c-17.7 0-32-14.3-32-32S270.3 0 288 0l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l0 160c0 88.4-71.6 160-160 160S32 312.4 32 224L32 64C14.3 64 0 49.7 0 32zM0 480c0-17.7 14.3-32 32-32l320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 512c-17.7 0-32-14.3-32-32z"},Sd={width:384,height:512,path:"M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"},Ed={width:128,height:512,path:"M64 144a56 56 0 1 1 0-112 56 56 0 1 1 0 112zm0 224c30.9 0 56 25.1 56 56s-25.1 56-56 56-56-25.1-56-56 25.1-56 56-56zm56-112c0 30.9-25.1 56-56 56s-56-25.1-56-56 25.1-56 56-56 56 25.1 56 56z"},Cd={width:512,height:512,path:"M195.1 9.5C198.1-5.3 211.2-16 226.4-16l59.8 0c15.2 0 28.3 10.7 31.3 25.5L332 79.5c14.1 6 27.3 13.7 39.3 22.8l67.8-22.5c14.4-4.8 30.2 1.2 37.8 14.4l29.9 51.8c7.6 13.2 4.9 29.8-6.5 39.9L447 233.3c.9 7.4 1.3 15 1.3 22.7s-.5 15.3-1.3 22.7l53.4 47.5c11.4 10.1 14 26.8 6.5 39.9l-29.9 51.8c-7.6 13.1-23.4 19.2-37.8 14.4l-67.8-22.5c-12.1 9.1-25.3 16.7-39.3 22.8l-14.4 69.9c-3.1 14.9-16.2 25.5-31.3 25.5l-59.8 0c-15.2 0-28.3-10.7-31.3-25.5l-14.4-69.9c-14.1-6-27.2-13.7-39.3-22.8L73.5 432.3c-14.4 4.8-30.2-1.2-37.8-14.4L5.8 366.1c-7.6-13.2-4.9-29.8 6.5-39.9l53.4-47.5c-.9-7.4-1.3-15-1.3-22.7s.5-15.3 1.3-22.7L12.3 185.8c-11.4-10.1-14-26.8-6.5-39.9L35.7 94.1c7.6-13.2 23.4-19.2 37.8-14.4l67.8 22.5c12.1-9.1 25.3-16.7 39.3-22.8L195.1 9.5zM256.3 336a80 80 0 1 0 -.6-160 80 80 0 1 0 .6 160z"},Ad={width:512,height:512,path:"M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L368 46.1 465.9 144 490.3 119.6c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-13.5 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.6s15.9 8.7 24.6 5.8l88.8-29.6c8.2-2.7 15.7-7.4 21.9-13.5L432 177.9 334.1 80 172.4 241.7zM96 64C43 64 0 107 0 160L0 416c0 53 43 96 96 96l256 0c53 0 96-43 96-96l0-96c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7-14.3 32-32 32L96 448c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 64z"},$d={width:448,height:512,path:"M136.7 5.9L128 32 32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0-8.7-26.1C306.9-7.2 294.7-16 280.9-16L167.1-16c-13.8 0-26 8.8-30.4 21.9zM416 144L32 144 53.1 467.1C54.7 492.4 75.7 512 101 512L347 512c25.3 0 46.3-19.6 47.9-44.9L416 144z"},Zh={alignCenter:rc,alignJustify:ac,alignLeft:lc,alignRight:cc,arrowDown:dc,arrowLeft:uc,arrowRight:pc,arrowRotateLeft:hc,arrowRotateRight:fc,arrowUp:gc,arrowUpRightFromSquare:mc,asterisk:vc,bold:bc,bracketsCurly:yc,calendar:kc,caretDown:wc,caretUp:xc,check:pr,chevronDown:hr,chevronLeft:_c,chevronRight:fr,chevronUp:Sc,circle:Ec,circleCheck:Cc,circleExclamation:Ac,circleInfo:$c,clipboard:Tc,clock:zc,clone:Pc,code:Mc,copy:Lc,download:Oc,ellipsis:Rc,ellipsisVertical:Ed,emptySet:Ic,eye:Dc,fileDashedLine:Fc,flagCheckered:Nc,gear:Cd,gripDots:Bc,gripDotsVertical:Uc,gripMove:jc,h1:Hc,h2:Vc,h3:qc,h4:Kc,h5:Wc,h6:Gc,heading:sd,highlighter:Yc,house:Xc,italic:Jc,lightbulb:Zc,link:Qc,lock:td,list:ed,listOl:od,listUl:id,minus:nd,paragraph:rd,pen:ad,penToSquare:Ad,plus:ld,circlePlus:cd,quoteRight:dd,arrowsRotate:ud,magnifyingGlass:pd,share:hd,smallCaps:fd,sliders:gd,slidersOutline:md,strikethrough:vd,subscript:bd,superscript:yd,table:kd,textSlash:wd,trash:$d,triangleExclamation:xd,underline:_d,xmark:Sd},Qh=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Un=e=>{const t=e.trim();return t&&(/[A-Z]/.test(t)?Qh(t):t.toLowerCase())},cs="__PK_ICON_REGISTRY__",ds="__PK_ICON_REGISTRY_LISTENERS__",Hn=()=>{const e=globalThis;return e[cs]||(e[cs]={}),e[cs]},Td=()=>{const e=globalThis;return e[ds]||(e[ds]=new Set),e[ds]},zd=()=>{for(const e of Td())try{e()}catch{}},tf=e=>{const t=Td();return t.add(e),()=>{t.delete(e)}},ef=()=>Object.keys(Hn()).sort(),of=e=>{if(!e)return;const t=Hn();return t[Un(e)]??t[e]},nf=(e,t)=>{const o=Un(e);if(!o)throw new Error("registerIcon: name must be a non-empty string");if(!t?.path||!t.width||!t.height)throw new Error(`registerIcon: icon "${o}" must include width, height, and path`);Hn()[o]=t,zd()},sf=e=>{let t=!1;for(const[o,i]of Object.entries(e)){const n=Un(o);if(!n)throw new Error("registerIcon: name must be a non-empty string");if(!i?.path||!i.width||!i.height)throw new Error(`registerIcon: icon "${n}" must include width, height, and path`);Hn()[n]=i,t=!0}t&&zd()},Aa=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),Pd=e=>{const{width:t,height:o}=e;if(t===o)return`0 0 ${t} ${o}`;const i=Math.max(t,o);return`${(t-i)/2} ${(o-i)/2} ${i} ${i}`},gr=(e,t={})=>{const{title:o,className:i,attributes:n={}}=t,s={xmlns:"http://www.w3.org/2000/svg",viewBox:Pd(e),overflow:"visible",...n};return i&&(s.class=i),o?(s.role="img",s["aria-label"]=o):(s["aria-hidden"]="true",s.focusable="false"),`<svg ${Object.entries(s).map(([r,a])=>`${r}="${Aa(a)}"`).join(" ")}><path fill="currentColor" d="${Aa(e.path)}"/></svg>`};const rf=Object.freeze(Object.defineProperty({__proto__:null,alignCenter:rc,alignJustify:ac,alignLeft:lc,alignRight:cc,arrowDown:dc,arrowLeft:uc,arrowRight:pc,arrowRotateLeft:hc,arrowRotateRight:fc,arrowUp:gc,arrowUpRightFromSquare:mc,arrowsRotate:ud,asterisk:vc,bold:bc,bracketsCurly:yc,calendar:kc,caretDown:wc,caretUp:xc,check:pr,chevronDown:hr,chevronLeft:_c,chevronRight:fr,chevronUp:Sc,circle:Ec,circleCheck:Cc,circleExclamation:Ac,circleInfo:$c,circlePlus:cd,clipboard:Tc,clock:zc,clone:Pc,code:Mc,copy:Lc,download:Oc,ellipsis:Rc,ellipsisVertical:Ed,emptySet:Ic,eye:Dc,fileDashedLine:Fc,flagCheckered:Nc,gear:Cd,getIcon:of,getIconNames:ef,gripDots:Bc,gripDotsVertical:Uc,gripMove:jc,h1:Hc,h2:Vc,h3:qc,h4:Kc,h5:Wc,h6:Gc,heading:sd,highlighter:Yc,house:Xc,iconToSvg:gr,iconViewBox:Pd,icons:Zh,italic:Jc,lightbulb:Zc,link:Qc,list:ed,listOl:od,listUl:id,lock:td,magnifyingGlass:pd,minus:nd,normalizeIconName:Un,paragraph:rd,pen:ad,penToSquare:Ad,plus:ld,quoteRight:dd,registerIcon:nf,registerIcons:sf,share:hd,sliders:gd,slidersOutline:md,smallCaps:fd,strikethrough:vd,subscribeIconRegistry:tf,subscript:bd,superscript:yd,table:kd,textSlash:wd,trash:$d,triangleExclamation:xd,underline:_d,xmark:Sd},Symbol.toStringTag,{value:"Module"}));var Vi=(e,t={})=>gr(e,{title:t.title}),af=(e,t={})=>{const o=document.createElement("template");o.innerHTML=Vi(e,t);const i=o.content.firstElementChild;if(!(i instanceof SVGSVGElement))throw new Error("Icon render did not produce an SVG element.");return i},Ms=Object.defineProperty,lf=Object.getOwnPropertyDescriptor,cf=Object.getOwnPropertyNames,df=Object.prototype.hasOwnProperty,uf=(e,t)=>{let o={};for(var i in e)Ms(o,i,{get:e[i],enumerable:!0});return Ms(o,Symbol.toStringTag,{value:"Module"}),o},pf=(e,t,o,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(var n=cf(t),s=0,r=n.length,a;s<r;s++)a=n[s],!df.call(e,a)&&a!==o&&Ms(e,a,{get:(l=>t[l]).bind(null,a),enumerable:!(i=lf(t,a))||i.enumerable});return e},hf=(e,t,o)=>(pf(e,t,"default"),o),ff="M64 64C28.7 64 0 92.7 0 128L0 384c0 35.3 28.7 64 64 64l208 0 32 0 16 0 256 0c35.3 0 64-28.7 64-64l0-256c0-35.3-28.7-64-64-64L320 64l-16 0-32 0L64 64zm512 48c8.8 0 16 7.2 16 16l0 256c0 8.8-7.2 16-16 16l-256 0 0-288 256 0zM178.3 175.9l64 144c4.5 10.1-.1 21.9-10.2 26.4s-21.9-.1-26.4-10.2L196.8 316l-73.6 0-8.9 20.1c-4.5 10.1-16.3 14.6-26.4 10.2s-14.6-16.3-10.2-26.4l64-144c3.2-7.2 10.4-11.9 18.3-11.9s15.1 4.7 18.3 11.9zM179 276l-19-42.8L141 276l38 0zM456 164c-11 0-20 9-20 20l0 4-52 0c-11 0-20 9-20 20s9 20 20 20l72 0 35.1 0c-7.3 16.7-17.4 31.9-29.8 45l-.5-.5-14.6-14.6c-7.8-7.8-20.5-7.8-28.3 0s-7.8 20.5 0 28.3L430 298.3c-5.9 3.6-12.1 6.9-18.5 9.8l-3.6 1.6c-10.1 4.5-14.6 16.3-10.2 26.4s16.3 14.6 26.4 10.2l3.6-1.6c12-5.3 23.4-11.8 34-19.4c4.3 3 8.6 5.8 13.1 8.5l18.9 11.3c9.5 5.7 21.8 2.6 27.4-6.9s2.6-21.8-6.9-27.4l-18.9-11.3c-.9-.5-1.8-1.1-2.7-1.6c17.2-18.8 30.7-40.9 39.6-65.4L534 228l2 0c11 0 20-9 20-20s-9-20-20-20l-16 0-44 0 0-4c0-11-9-20-20-20z",gf=()=>{const e=document.createElementNS("http://www.w3.org/2000/svg","svg");e.setAttribute("aria-hidden","true"),e.setAttribute("xmlns","http://www.w3.org/2000/svg"),e.setAttribute("viewBox","0 0 640 512");const t=document.createElementNS("http://www.w3.org/2000/svg","path");return t.setAttribute("d",ff),e.append(t),e},Md=uf({createIconElement:()=>af,createTranslationIconElement:()=>gf,renderIconHtml:()=>Vi});hf(Md,rf);function mf(e="default"){return e==="xxs"||e==="xs"?"xxs":e==="lg"||e==="xl"?"sm":"xs"}function vf(e="default",t){return t||(e==="primary"||e==="secondary"||e==="dashed"||e==="outline"||e==="transparent"?e:"default")}var bf=[ic,lt`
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
    `],Bo,Qo=(Bo=class extends Ee{constructor(...t){super(...t),this.variant="default",this.size="sm",this.centered=!1}render(){return Y`
            <div part="base" class="spinner" aria-hidden="true"></div>
        `}},Bo.styles=bf,Bo);k([S({reflect:!0})],Qo.prototype,"variant",void 0);k([S({reflect:!0})],Qo.prototype,"size",void 0);k([S({reflect:!0})],Qo.prototype,"tone",void 0);k([S({type:Boolean,reflect:!0})],Qo.prototype,"centered",void 0);Qo=k([ee("pk-spinner")],Qo);var yf=lt`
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
 */const Ke={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4},mr=e=>(...t)=>({_$litDirective$:e,values:t});let vr=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,o,i){this._$Ct=t,this._$AM=o,this._$Ci=i}_$AS(t,o){return this.update(t,o)}update(t,o){return this.render(...o)}};/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const ke=mr(class extends vr{constructor(e){if(super(e),e.type!==Ke.ATTRIBUTE||e.name!=="class"||e.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(e){return" "+Object.keys(e).filter(t=>e[t]).join(" ")+" "}update(e,[t]){if(this.st===void 0){this.st=new Set,e.strings!==void 0&&(this.nt=new Set(e.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(const i in t)t[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(t)}const o=e.element.classList;for(const i of this.st)i in t||(o.remove(i),this.st.delete(i));for(const i in t){const n=!!t[i];n===this.st.has(i)||this.nt?.has(i)||(n?(o.add(i),this.st.add(i)):(o.remove(i),this.st.delete(i)))}return ne}});/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */let Ls=class extends vr{constructor(t){if(super(t),this.it=j,t.type!==Ke.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===j||t==null)return this._t=void 0,this.it=t;if(t===ne)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;const o=[t];return o.raw=o,this._t={_$litType$:this.constructor.resultType,strings:o,values:[]}}};Ls.directiveName="unsafeHTML",Ls.resultType=1;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */class Os extends Ls{}Os.directiveName="unsafeSVG",Os.resultType=2;const kn=mr(Os);var kf=[ic,yf,ur(),nc(".button"),Jh(),sc(".button"),lt`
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
    `],wf=gr(hr),po,bt=(po=class extends Ee{constructor(...t){super(...t),this.variant="default",this.size="default",this.disabled=!1,this.loading=!1,this.withCaret=!1,this.groupTrigger=!1,this.icon=!1,this.title="",this.type="button",this.hasDefaultSlotContent=!1,this.hasStartSlotContent=!1,this.hasEndSlotContent=!1,this.startSlotChanged=o=>{this.iconSlotChanged(o,"start")},this.endSlotChanged=o=>{this.iconSlotChanged(o,"end")},this.handleHostClick=o=>{if(this.disabled||this.loading||this.href||this.type!=="submit"&&this.type!=="reset")return;const i=this.resolveAssociatedForm();if(i){if(o.preventDefault(),o.stopPropagation(),this.type==="reset"){i.reset();return}if(typeof i.requestSubmit=="function"){i.requestSubmit();return}i.dispatchEvent(new Event("submit",{bubbles:!0,cancelable:!0}))}}}defaultSlotChanged(t){const o=t.target;this.hasDefaultSlotContent=o.assignedNodes({flatten:!0}).some(i=>i.nodeType===Node.TEXT_NODE?i.textContent?.trim():i.nodeType===Node.ELEMENT_NODE)}iconSlotChanged(t,o){const i=t.target.assignedNodes({flatten:!0}).some(n=>n.nodeType===Node.TEXT_NODE?n.textContent?.trim():n.nodeType===Node.ELEMENT_NODE);o==="start"?this.hasStartSlotContent=i:this.hasEndSlotContent=i}buttonClasses(){return ke({button:!0,"has-label":this.hasDefaultSlotContent,loading:this.loading,caret:this.withCaret,"group-trigger":this.groupTrigger})}connectedCallback(){super.connectedCallback(),this.setAttribute("data-slot","button"),this.addEventListener("click",this.handleHostClick)}disconnectedCallback(){this.removeEventListener("click",this.handleHostClick),super.disconnectedCallback()}resolveAssociatedForm(){const t=(this.form||this.getAttribute("form")||"").trim();if(t){const i=this.ownerDocument?.getElementById(t);if(i instanceof HTMLFormElement&&i.id!=="main")return i}const o=this.closest("form");return o&&o.id!=="main"?o:null}render(){const t=this.spinnerSize||mf(this.size),o=vf(this.variant,this.spinnerVariant);return Y`
            ${this.href?Y`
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
                `:Y`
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
        `}renderInner(t,o){return Y`
            <span
                class=${ke({"icon-slot":!0,"icon-slot--start":!0,"icon-slot--has-content":this.hasStartSlotContent})}
            >
                <slot name="start" @slotchange=${this.startSlotChanged}></slot>
            </span>
            ${this.loading?Y`
                    <pk-spinner
                        variant=${o}
                        size=${t}
                        tone=${this.spinnerTone??j}
                        centered
                    ></pk-spinner>
                `:j}
            <span
                class=${ke({label:!0,"is-empty":!this.hasDefaultSlotContent,loading:this.loading})}
            >
                <slot @slotchange=${this.defaultSlotChanged}></slot>
            </span>
            <span
                class=${ke({"icon-slot":!0,"icon-slot--end":!0,"icon-slot--has-content":this.hasEndSlotContent})}
            >
                <slot name="end" @slotchange=${this.endSlotChanged}></slot>
            </span>
            ${this.withCaret||this.groupTrigger?Y`<span part="caret" class="caret">${kn(wf)}</span>`:j}
        `}},po.shadowRootOptions={mode:"open",delegatesFocus:!0},po.styles=kf,po);k([S({reflect:!0})],bt.prototype,"variant",void 0);k([S({reflect:!0})],bt.prototype,"size",void 0);k([S({type:Boolean,reflect:!0})],bt.prototype,"disabled",void 0);k([S({type:Boolean,reflect:!0})],bt.prototype,"loading",void 0);k([S({reflect:!0,attribute:"spinner-size"})],bt.prototype,"spinnerSize",void 0);k([S({reflect:!0,attribute:"spinner-variant"})],bt.prototype,"spinnerVariant",void 0);k([S({reflect:!0,attribute:"spinner-tone"})],bt.prototype,"spinnerTone",void 0);k([S({type:Boolean,reflect:!0,attribute:"with-caret"})],bt.prototype,"withCaret",void 0);k([S({type:Boolean,reflect:!0,attribute:"group-trigger"})],bt.prototype,"groupTrigger",void 0);k([S({type:Boolean,reflect:!0})],bt.prototype,"icon",void 0);k([S()],bt.prototype,"href",void 0);k([S()],bt.prototype,"target",void 0);k([S()],bt.prototype,"rel",void 0);k([S()],bt.prototype,"name",void 0);k([S()],bt.prototype,"value",void 0);k([S()],bt.prototype,"title",void 0);k([S()],bt.prototype,"type",void 0);k([S({reflect:!0})],bt.prototype,"form",void 0);k([te()],bt.prototype,"hasDefaultSlotContent",void 0);k([te()],bt.prototype,"hasStartSlotContent",void 0);k([te()],bt.prototype,"hasEndSlotContent",void 0);bt=k([ee("pk-button")],bt);var qi=class{constructor(e,...t){this.host=e,this.boundSlots=new Set,this.lastHasContent=new Map,this.handleSlotChange=()=>{let o=!1;for(const i of this.slotNames){const n=this.test(i);this.lastHasContent.get(i)!==n&&(this.lastHasContent.set(i,n),o=!0)}o&&this.host.requestUpdate()},this.slotNames=t,e.addController(this)}hostConnected(){this.bindSlotListeners()}hostUpdated(){this.bindSlotListeners()}hostDisconnected(){for(const e of this.boundSlots)e.removeEventListener("slotchange",this.handleSlotChange);this.boundSlots.clear()}bindSlotListeners(){for(const e of this.slotNames){const t=this.findSlot(e);!t||this.boundSlots.has(t)||(this.boundSlots.add(t),t.addEventListener("slotchange",this.handleSlotChange),this.lastHasContent.has(e)||this.lastHasContent.set(e,this.test(e)))}}findSlot(e){return this.host.shadowRoot?e?this.host.shadowRoot.querySelector(`slot[name="${e}"]`):this.host.shadowRoot.querySelector("slot:not([name])"):null}test(e,t=!1){if(t||this.hasLightDomSlotContent(e))return!0;const o=this.findSlot(e);return o?o.assignedNodes({flatten:!0}).some(i=>i.nodeType===Node.TEXT_NODE?!!i.textContent?.trim():i.nodeType===Node.ELEMENT_NODE):!1}hasLightDomSlotContent(e){return[...this.host.children].some(t=>t.getAttribute("slot")===e)}},br=lt`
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
`;function*Ld(e=document.activeElement){e!=null&&(yield e,"shadowRoot"in e&&e.shadowRoot&&e.shadowRoot.mode!=="closed"&&(yield*Ld(e.shadowRoot.activeElement)))}var $a=0;function wn(e="pk"){return $a+=1,`${e}-${$a}`}var Ta={},xf=(e={})=>{Ta={...Ta,...e}},Od=["aria-labelledby","aria-describedby","aria-invalid","aria-errormessage","aria-required","aria-label"];function _f(e){return e.hasAttribute("aria-labelledby")||e.hasAttribute("aria-describedby")||e.hasAttribute("aria-errormessage")}function Sf(e,t){for(const o of Od){const i=e.getAttribute(o);i!==null?t.setAttribute(o,i):t.removeAttribute(o)}}function Rd({control:e,labelId:t,instructionsId:o,hasLabel:i,hasInstructions:n,required:s=!1,invalid:r=!1}){i&&t?e.setAttribute("aria-labelledby",t):e.removeAttribute("aria-labelledby"),n&&o?e.setAttribute("aria-describedby",o):e.removeAttribute("aria-describedby"),s?e.setAttribute("aria-required","true"):e.removeAttribute("aria-required"),r?e.setAttribute("aria-invalid","true"):e.removeAttribute("aria-invalid"),e.removeAttribute("aria-errormessage")}var Ef=class{constructor(e,t,o){this.host=e,this.getTarget=t,this.onSync=o}connect(){this.sync(),this.observer=new MutationObserver(()=>{this.sync()}),this.observer.observe(this.host,{attributes:!0,attributeFilter:[...Od]})}disconnect(){this.observer?.disconnect(),this.observer=void 0}sync(){if(!_f(this.host)){this.onSync?.();return}const e=this.getTarget();e&&Sf(this.host,e)}};/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Pe=e=>e??j;var uo=[];function Id(e){uo.push(e)}function gi(e){for(let t=uo.length-1;t>=0;t-=1)if(uo[t]===e){uo.splice(t,1);break}}function nn(e){return uo.length>0&&uo[uo.length-1]===e}var yr=class extends Event{constructor(){super("pk-show",{bubbles:!0,cancelable:!1,composed:!0})}},kr=class extends Event{constructor(){super("pk-after-show",{bubbles:!0,cancelable:!1,composed:!0})}},wr=class extends Event{constructor(e="unknown"){super("pk-hide",{bubbles:!0,cancelable:!0,composed:!0}),this.detail={source:e}}},xr=class extends Event{constructor(){super("pk-after-hide",{bubbles:!0,cancelable:!1,composed:!0})}};function _r(e){const t=e.split("-")[0];return t==="inline-start"?"left":t==="inline-end"?"right":t==="top"||t==="bottom"||t==="left"||t==="right"?t:"bottom"}function Cf(e,t,o,i,n){const s=_r(e),r=t.x+t.width/2-o.x,a=t.y+t.height/2-o.y;return Math.abs(n?.y??0)>i&&(s==="top"||s==="bottom")?`${r}px ${t.y+t.height/2-o.y}px`:{top:`${r}px calc(100% + ${i}px)`,bottom:`${r}px ${-i}px`,left:`calc(100% + ${i}px) ${a}px`,right:`${-i}px ${a}px`}[s]}function xn(e,t){if(!t){e.removeAttribute("data-side");return}e.setAttribute("data-side",_r(t))}function Sr(e,t,o=100,i){const n=()=>e.getAttribute("data-current-placement")??t;return!i?.requireEvent&&e.hasAttribute("data-current-placement")?Promise.resolve(n()):new Promise(s=>{let r=!1;const a=()=>{r||(r=!0,s(n()))};e.addEventListener("pk-reposition",a,{once:!0}),i?.requireEvent||requestAnimationFrame(()=>{requestAnimationFrame(()=>{e.hasAttribute("data-current-placement")&&a()})}),window.setTimeout(a,o)})}var Ei=typeof globalThis.HTMLElement<"u"&&Object.prototype.hasOwnProperty.call(globalThis.HTMLElement.prototype,"popover");const Je=Math.min,Re=Math.max,_n=Math.round,Xi=Math.floor,Ie=e=>({x:e,y:e}),Af={left:"right",right:"left",bottom:"top",top:"bottom"};function Dd(e,t,o){return Re(e,Je(t,o))}function ei(e,t){return typeof e=="function"?e(t):e}function bo(e){return e.split("-")[0]}function oi(e){return e.split("-")[1]}function Fd(e){return e==="x"?"y":"x"}function Er(e){return e==="y"?"height":"width"}function Oe(e){const t=e[0];return t==="t"||t==="b"?"y":"x"}function Cr(e){return Fd(Oe(e))}function $f(e,t,o){o===void 0&&(o=!1);const i=oi(e),n=Cr(e),s=Er(n);let r=n==="x"?i===(o?"end":"start")?"right":"left":i==="start"?"bottom":"top";return t.reference[s]>t.floating[s]&&(r=Sn(r)),[r,Sn(r)]}function Tf(e){const t=Sn(e);return[Rs(e),t,Rs(t)]}function Rs(e){return e.includes("start")?e.replace("start","end"):e.replace("end","start")}const za=["left","right"],Pa=["right","left"],zf=["top","bottom"],Pf=["bottom","top"];function Mf(e,t,o){switch(e){case"top":case"bottom":return o?t?Pa:za:t?za:Pa;case"left":case"right":return t?zf:Pf;default:return[]}}function Lf(e,t,o,i){const n=oi(e);let s=Mf(bo(e),o==="start",i);return n&&(s=s.map(r=>r+"-"+n),t&&(s=s.concat(s.map(Rs)))),s}function Sn(e){const t=bo(e);return Af[t]+e.slice(t.length)}function Of(e){var t,o,i,n;return{top:(t=e.top)!=null?t:0,right:(o=e.right)!=null?o:0,bottom:(i=e.bottom)!=null?i:0,left:(n=e.left)!=null?n:0}}function Nd(e){return typeof e!="number"?Of(e):{top:e,right:e,bottom:e,left:e}}function En(e){const{x:t,y:o,width:i,height:n}=e;return{width:i,height:n,top:o,left:t,right:t+i,bottom:o+n,x:t,y:o}}function Ma(e,t,o){let{reference:i,floating:n}=e;const s=Oe(t),r=Cr(t),a=Er(r),l=bo(t),d=s==="y",u=i.x+i.width/2-n.width/2,p=i.y+i.height/2-n.height/2,c=i[a]/2-n[a]/2;let m;switch(l){case"top":m={x:u,y:i.y-n.height};break;case"bottom":m={x:u,y:i.y+i.height};break;case"right":m={x:i.x+i.width,y:p};break;case"left":m={x:i.x-n.width,y:p};break;default:m={x:i.x,y:i.y}}const v=oi(t);return v&&(m[r]+=c*(v==="end"?1:-1)*(o&&d?-1:1)),m}async function Rf(e,t){var o;t===void 0&&(t={});const{x:i,y:n,platform:s,rects:r,elements:a,strategy:l}=e,{boundary:d="clippingAncestors",rootBoundary:u="viewport",elementContext:p="floating",altBoundary:c=!1,padding:m=0}=ei(t,e),v=Nd(m),A=a[c?p==="floating"?"reference":"floating":p],$=En(await s.getClippingRect({element:(o=await(s.isElement==null?void 0:s.isElement(A)))==null||o?A:A.contextElement||await(s.getDocumentElement==null?void 0:s.getDocumentElement(a.floating)),boundary:d,rootBoundary:u,strategy:l})),D=p==="floating"?{x:i,y:n,width:r.floating.width,height:r.floating.height}:r.reference,O=await(s.getOffsetParent==null?void 0:s.getOffsetParent(a.floating)),L=await(s.isElement==null?void 0:s.isElement(O))&&await(s.getScale==null?void 0:s.getScale(O))||{x:1,y:1},W=En(s.convertOffsetParentRelativeRectToViewportRelativeRect?await s.convertOffsetParentRelativeRectToViewportRelativeRect({elements:a,rect:D,offsetParent:O,strategy:l}):D);return{top:($.top-W.top+v.top)/L.y,bottom:(W.bottom-$.bottom+v.bottom)/L.y,left:($.left-W.left+v.left)/L.x,right:(W.right-$.right+v.right)/L.x}}const If=50,Df=async(e,t,o)=>{const{placement:i="bottom",strategy:n="absolute",middleware:s=[],platform:r}=o,a=r.detectOverflow?r:{...r,detectOverflow:Rf},l=await(r.isRTL==null?void 0:r.isRTL(t));let d=await r.getElementRects({reference:e,floating:t,strategy:n}),{x:u,y:p}=Ma(d,i,l),c=i,m=0;const v={};for(let x=0;x<s.length;x++){const A=s[x];if(!A)continue;const{name:$,fn:D}=A,{x:O,y:L,data:W,reset:U}=await D({x:u,y:p,initialPlacement:i,placement:c,strategy:n,middlewareData:v,rects:d,platform:a,elements:{reference:e,floating:t}});u=O??u,p=L??p,v[$]={...v[$],...W},U&&m<If&&(m++,typeof U=="object"&&(U.placement&&(c=U.placement),U.rects&&(d=U.rects===!0?await r.getElementRects({reference:e,floating:t,strategy:n}):U.rects),{x:u,y:p}=Ma(d,c,l)),x=-1)}return{x:u,y:p,placement:c,strategy:n,middlewareData:v}},Ff=e=>({name:"arrow",options:e,async fn(t){const{x:o,y:i,placement:n,rects:s,platform:r,elements:a,middlewareData:l}=t,{element:d,padding:u=0}=ei(e,t)||{};if(d==null)return{};const p=Nd(u),c={x:o,y:i},m=Cr(n),v=Er(m),x=await r.getDimensions(d),A=m==="y",$=A?"top":"left",D=A?"bottom":"right",O=A?"clientHeight":"clientWidth",L=s.reference[v]+s.reference[m]-c[m]-s.floating[v],W=c[m]-s.reference[m],U=await(r.getOffsetParent==null?void 0:r.getOffsetParent(d));let J=U?U[O]:0;(!J||!await(r.isElement==null?void 0:r.isElement(U)))&&(J=a.floating[O]||s.floating[v]);const et=L/2-W/2,nt=J/2-x[v]/2-1,ot=Je(p[$],nt),Pt=Je(p[D],nt),oe=J-x[v]-Pt,_t=J/2-x[v]/2+et,At=Dd(ot,_t,oe),Ct=!l.arrow&&oi(n)!=null&&_t!==At&&s.reference[v]/2-(_t<ot?ot:Pt)-x[v]/2<0,rt=Ct?_t<ot?_t-ot:_t-oe:0;return{[m]:c[m]+rt,data:{[m]:At,centerOffset:_t-At-rt,...Ct&&{alignmentOffset:rt}},reset:Ct}}}),Nf=function(e){return e===void 0&&(e={}),{name:"flip",options:e,async fn(t){var o,i;const{placement:n,middlewareData:s,rects:r,initialPlacement:a,platform:l,elements:d}=t,{mainAxis:u=!0,crossAxis:p=!0,fallbackPlacements:c,fallbackStrategy:m="bestFit",fallbackAxisSideDirection:v="none",flipAlignment:x=!0,...A}=ei(e,t);if((o=s.arrow)!=null&&o.alignmentOffset)return{};const $=bo(n),D=Oe(a),O=bo(a)===a,L=await(l.isRTL==null?void 0:l.isRTL(d.floating)),W=c||(O||!x?[Sn(a)]:Tf(a)),U=v!=="none";!c&&U&&W.push(...Lf(a,x,v,L));const J=[a,...W],et=await l.detectOverflow(t,A),nt=[];let ot=((i=s.flip)==null?void 0:i.overflows)||[];if(u&&nt.push(et[$]),p){const At=$f(n,r,L);nt.push(et[At[0]],et[At[1]])}if(ot=[...ot,{placement:n,overflows:nt}],!nt.every(At=>At<=0)){var Pt,oe;const At=(((Pt=s.flip)==null?void 0:Pt.index)||0)+1,Ct=J[At];if(Ct&&(!(p==="alignment"?D!==Oe(Ct):!1)||ot.every(Z=>Oe(Z.placement)===D?Z.overflows[0]>0:!0)))return{data:{index:At,overflows:ot},reset:{placement:Ct}};let rt=(oe=ot.filter(st=>st.overflows[0]<=0).sort((st,Z)=>st.overflows[1]-Z.overflows[1])[0])==null?void 0:oe.placement;if(!rt)switch(m){case"bestFit":{var _t;const st=(_t=ot.filter(Z=>{if(U){const St=Oe(Z.placement);return St===D||St==="y"}return!0}).map(Z=>[Z.placement,Z.overflows.filter(St=>St>0).reduce((St,ie)=>St+ie,0)]).sort((Z,St)=>Z[1]-St[1])[0])==null?void 0:_t[0];st&&(rt=st);break}case"initialPlacement":rt=a;break}if(n!==rt)return{reset:{placement:rt}}}return{}}}},jf=new Set(["left","top"]);async function Bf(e,t){const{placement:o,platform:i,elements:n}=e,s=await(i.isRTL==null?void 0:i.isRTL(n.floating)),r=bo(o),a=oi(o),l=Oe(o)==="y",d=jf.has(r)?-1:1,u=s&&l?-1:1,p=ei(t,e);let{mainAxis:c,crossAxis:m,alignmentAxis:v}=typeof p=="number"?{mainAxis:p,crossAxis:0,alignmentAxis:null}:{mainAxis:p.mainAxis||0,crossAxis:p.crossAxis||0,alignmentAxis:p.alignmentAxis};return a&&typeof v=="number"&&(m=a==="end"?v*-1:v),l?{x:m*u,y:c*d}:{x:c*d,y:m*u}}const Uf=function(e){return e===void 0&&(e=0),{name:"offset",options:e,async fn(t){var o,i;const{x:n,y:s,placement:r,middlewareData:a}=t,l=await Bf(t,e);return r===((o=a.offset)==null?void 0:o.placement)&&(i=a.arrow)!=null&&i.alignmentOffset?{}:{x:n+l.x,y:s+l.y,data:{...l,placement:r}}}}},Hf=function(e){return e===void 0&&(e={}),{name:"shift",options:e,async fn(t){const{x:o,y:i,placement:n,platform:s}=t,{mainAxis:r=!0,crossAxis:a=!1,limiter:l={fn:D=>{let{x:O,y:L}=D;return{x:O,y:L}}},...d}=ei(e,t),u={x:o,y:i},p=await s.detectOverflow(t,d),c=Oe(n),m=Fd(c);let v=u[m],x=u[c];const A=(D,O)=>Dd(O+p[D==="y"?"top":"left"],O,O-p[D==="y"?"bottom":"right"]);r&&(v=A(m,v)),a&&(x=A(c,x));const $=l.fn({...t,[m]:v,[c]:x});return{...$,data:{x:$.x-o,y:$.y-i,enabled:{[m]:r,[c]:a}}}}}},Vf=function(e){return e===void 0&&(e={}),{name:"size",options:e,async fn(t){const{placement:o,rects:i,platform:n,elements:s}=t,{apply:r=()=>{},...a}=ei(e,t),l=await n.detectOverflow(t,a),d=bo(o),u=oi(o),p=Oe(o)==="y",{width:c,height:m}=i.floating;let v,x;d==="top"||d==="bottom"?(v=d,x=u===(await(n.isRTL==null?void 0:n.isRTL(s.floating))?"start":"end")?"left":"right"):(x=d,v=u==="end"?"top":"bottom");const A=m-l.top-l.bottom,$=c-l.left-l.right,D=Je(m-l[v],A),O=Je(c-l[x],$),L=t.middlewareData.shift,W=!L;let U=D,J=O;L!=null&&L.enabled.x&&(J=$),L!=null&&L.enabled.y&&(U=A),W&&!u&&(p?J=c-2*Re(l.left,l.right):U=m-2*Re(l.top,l.bottom)),await r({...t,availableWidth:J,availableHeight:U});const et=await n.getDimensions(s.floating);return c!==et.width||m!==et.height?{reset:{rects:!0}}:{}}}};function Vn(){return typeof window<"u"}function ii(e){return jd(e)?(e.nodeName||"").toLowerCase():"#document"}function Kt(e){var t;return(e==null||(t=e.ownerDocument)==null?void 0:t.defaultView)||window}function Ue(e){var t;return(t=(jd(e)?e.ownerDocument:e.document)||window.document)==null?void 0:t.documentElement}function jd(e){return Vn()?e instanceof Node||e instanceof Kt(e).Node:!1}function _e(e){return Vn()?e instanceof Element||e instanceof Kt(e).Element:!1}function Qe(e){return Vn()?e instanceof HTMLElement||e instanceof Kt(e).HTMLElement:!1}function La(e){return!Vn()||typeof ShadowRoot>"u"?!1:e instanceof ShadowRoot||e instanceof Kt(e).ShadowRoot}function qn(e){const{overflow:t,overflowX:o,overflowY:i,display:n}=Se(e);return/auto|scroll|overlay|hidden|clip/.test(t+i+o)&&n!=="inline"&&n!=="contents"}function qf(e){return/^(table|td|th)$/.test(ii(e))}function Kn(e){try{if(e.matches(":popover-open"))return!0}catch{}try{return e.matches(":modal")}catch{return!1}}const Kf=/transform|translate|scale|rotate|perspective|filter/,Wf=/paint|layout|strict|content/,no=e=>!!e&&e!=="none";let us;function Wn(e){const t=_e(e)?Se(e):e;return no(t.transform)||no(t.translate)||no(t.scale)||no(t.rotate)||no(t.perspective)||!Ar()&&(no(t.backdropFilter)||no(t.filter))||Kf.test(t.willChange||"")||Wf.test(t.contain||"")}function Gf(e){let t=yo(e);for(;Qe(t)&&!Di(t);){if(Wn(t))return t;if(Kn(t))return null;t=yo(t)}return null}function Ar(){return us==null&&(us=typeof CSS<"u"&&CSS.supports&&CSS.supports("-webkit-backdrop-filter","none")),us}function Di(e){return/^(html|body|#document)$/.test(ii(e))}function Se(e){return Kt(e).getComputedStyle(e)}function Gn(e){return _e(e)?{scrollLeft:e.scrollLeft,scrollTop:e.scrollTop}:{scrollLeft:e.scrollX,scrollTop:e.scrollY}}function yo(e){if(ii(e)==="html")return e;const t=e.assignedSlot||e.parentNode||La(e)&&e.host||Ue(e);return La(t)?t.host:t}function Bd(e){const t=yo(e);return Di(t)?(e.ownerDocument||e).body:Qe(t)&&qn(t)?t:Bd(t)}function ti(e,t,o){var i;t===void 0&&(t=[]),o===void 0&&(o=!0);const n=Bd(e),s=n===((i=e.ownerDocument)==null?void 0:i.body),r=Kt(n);if(s){const a=Is(r);return t.concat(r,r.visualViewport||[],qn(n)?n:[],a&&o?ti(a):[])}else return t.concat(n,ti(n,[],o))}function Is(e){return e.parent&&Object.getPrototypeOf(e.parent)?e.frameElement:null}function Ud(e){const t=Se(e);let o=parseFloat(t.width)||0,i=parseFloat(t.height)||0;const n=Qe(e),s=n?e.offsetWidth:o,r=n?e.offsetHeight:i,a=_n(o)!==s||_n(i)!==r;return a&&(o=s,i=r),{width:o,height:i,$:a}}function $r(e){return _e(e)?e:e.contextElement}function Fo(e){const t=$r(e);if(!Qe(t))return Ie(1);const o=t.getBoundingClientRect(),{width:i,height:n,$:s}=Ud(t);let r=(s?_n(o.width):o.width)/i,a=(s?_n(o.height):o.height)/n;return(!r||!Number.isFinite(r))&&(r=1),(!a||!Number.isFinite(a))&&(a=1),{x:r,y:a}}const Yf=Ie(0);function Hd(e){const t=Kt(e);return!Ar()||!t.visualViewport?Yf:{x:t.visualViewport.offsetLeft,y:t.visualViewport.offsetTop}}function Xf(e,t,o){return t===void 0&&(t=!1),!!o&&t&&o===Kt(e)}function ko(e,t,o,i){t===void 0&&(t=!1),o===void 0&&(o=!1);const n=e.getBoundingClientRect(),s=$r(e);let r=Ie(1);t&&(i?_e(i)&&(r=Fo(i)):r=Fo(e));const a=Xf(s,o,i)?Hd(s):Ie(0);let l=(n.left+a.x)/r.x,d=(n.top+a.y)/r.y,u=n.width/r.x,p=n.height/r.y;if(s&&i){const c=Kt(s),m=_e(i)?Kt(i):i;let v=c,x=Is(v);for(;x&&m!==v;){const A=Fo(x),$=x.getBoundingClientRect(),D=Se(x),O=$.left+(x.clientLeft+parseFloat(D.paddingLeft))*A.x,L=$.top+(x.clientTop+parseFloat(D.paddingTop))*A.y;l*=A.x,d*=A.y,u*=A.x,p*=A.y,l+=O,d+=L,v=Kt(x),x=Is(v)}}return En({width:u,height:p,x:l,y:d})}function Yn(e,t){const o=Gn(e).scrollLeft;return t?t.left+o:ko(Ue(e)).left+o}function Vd(e,t){const o=e.getBoundingClientRect(),i=o.left+t.scrollLeft-Yn(e,o),n=o.top+t.scrollTop;return{x:i,y:n}}function Jf(e){let{elements:t,rect:o,offsetParent:i,strategy:n}=e;const s=n==="fixed",r=Ue(i),a=t?Kn(t.floating):!1;if(i===r||a&&s)return o;let l={scrollLeft:0,scrollTop:0},d=Ie(1);const u=Ie(0),p=Qe(i);if((p||!s)&&((ii(i)!=="body"||qn(r))&&(l=Gn(i)),p)){const m=ko(i);d=Fo(i),u.x=m.x+i.clientLeft,u.y=m.y+i.clientTop}const c=r&&!p&&!s?Vd(r,l):Ie(0);return{width:o.width*d.x,height:o.height*d.y,x:o.x*d.x-l.scrollLeft*d.x+u.x+c.x,y:o.y*d.y-l.scrollTop*d.y+u.y+c.y}}function Zf(e){return e.getClientRects?Array.from(e.getClientRects()):[]}function Qf(e){const t=Gn(e),o=e.ownerDocument.body,i=Re(e.scrollWidth,e.clientWidth,o.scrollWidth,o.clientWidth),n=Re(e.scrollHeight,e.clientHeight,o.scrollHeight,o.clientHeight);let s=-t.scrollLeft+Yn(e);const r=-t.scrollTop;return Se(o).direction==="rtl"&&(s+=Re(e.clientWidth,o.clientWidth)-i),{width:i,height:n,x:s,y:r}}const t1=25;function e1(e,t,o){o===void 0&&(o="viewport");const i=o==="layoutViewport",n=Kt(e),s=Ue(e),r=n.visualViewport;let a=s.clientWidth,l=s.clientHeight,d=0,u=0;if(r){const c=!Ar()||t==="fixed";i?c||(d=-r.offsetLeft,u=-r.offsetTop):(a=r.width,l=r.height,c&&(d=r.offsetLeft,u=r.offsetTop))}if(Yn(s)<=0){const c=s.ownerDocument,m=c.body,v=getComputedStyle(m),x=c.compatMode==="CSS1Compat"&&parseFloat(v.marginLeft)+parseFloat(v.marginRight)||0,A=Math.abs(s.clientWidth-m.clientWidth-x),$=getComputedStyle(s).scrollbarGutter==="stable both-edges"?A/2:A;$<=t1&&(a-=$)}return{width:a,height:l,x:d,y:u}}function o1(e,t){const o=ko(e,!0,t==="fixed"),i=o.top+e.clientTop,n=o.left+e.clientLeft,s=Fo(e),r=e.clientWidth*s.x,a=e.clientHeight*s.y,l=n*s.x,d=i*s.y;return{width:r,height:a,x:l,y:d}}function Oa(e,t,o){let i;if(t==="viewport"||t==="layoutViewport")i=e1(e,o,t);else if(t==="document")i=Qf(Ue(e));else if(_e(t))i=o1(t,o);else{const n=Hd(e);i={x:t.x-n.x,y:t.y-n.y,width:t.width,height:t.height}}return En(i)}function i1(e,t){const o=t.get(e);if(o)return o;let i=ti(e,[],!1).filter(a=>_e(a)&&ii(a)!=="body"),n=null;const s=Se(e).position==="fixed";let r=s?yo(e):e;for(;_e(r)&&!Di(r);){const a=Se(r),l=Wn(r),d=n?n.position:s?"fixed":"";!l&&(d==="fixed"||d==="absolute"&&a.position==="static")?i=i.filter(p=>p!==r):n=a,r=yo(r)}return t.set(e,i),i}function n1(e){let{element:t,boundary:o,rootBoundary:i,strategy:n}=e;const r=[...o==="clippingAncestors"?Kn(t)?[]:i1(t,this._c):[].concat(o),i],a=Oa(t,r[0],n);let l=a.top,d=a.right,u=a.bottom,p=a.left;for(let c=1;c<r.length;c++){const m=Oa(t,r[c],n);l=Re(m.top,l),d=Je(m.right,d),u=Je(m.bottom,u),p=Re(m.left,p)}return{width:d-p,height:u-l,x:p,y:l}}function s1(e){const{width:t,height:o}=Ud(e);return{width:t,height:o}}function r1(e,t,o){const i=Qe(t),n=Ue(t),s=o==="fixed",r=ko(e,!0,s,t);let a={scrollLeft:0,scrollTop:0};const l=Ie(0);if((i||!s)&&((ii(t)!=="body"||qn(n))&&(a=Gn(t)),i)){const c=ko(t,!0,s,t);l.x=c.x+t.clientLeft,l.y=c.y+t.clientTop}!i&&n&&(l.x=Yn(n));const d=n&&!i&&!s?Vd(n,a):Ie(0),u=r.left+a.scrollLeft-l.x-d.x,p=r.top+a.scrollTop-l.y-d.y;return{x:u,y:p,width:r.width,height:r.height}}function ps(e){return Se(e).position==="static"}function Ra(e,t){if(!Qe(e)||Se(e).position==="fixed")return null;if(t)return t(e);let o=e.offsetParent;return Ue(e)===o&&(o=o.ownerDocument.body),o}function qd(e,t){const o=Kt(e);if(Kn(e))return o;if(!Qe(e)){let n=yo(e);for(;n&&!Di(n);){if(_e(n)&&!ps(n))return n;n=yo(n)}return o}let i=Ra(e,t);for(;i&&qf(i)&&ps(i);)i=Ra(i,t);return i&&Di(i)&&ps(i)&&!Wn(i)?o:i||Gf(e)||o}const a1=async function(e){const t=this.getOffsetParent||qd,o=this.getDimensions,i=await o(e.floating);return{reference:r1(e.reference,await t(e.floating),e.strategy),floating:{x:0,y:0,width:i.width,height:i.height}}};function l1(e){return Se(e).direction==="rtl"}const sn={convertOffsetParentRelativeRectToViewportRelativeRect:Jf,getDocumentElement:Ue,getClippingRect:n1,getOffsetParent:qd,getElementRects:a1,getClientRects:Zf,getDimensions:s1,getScale:Fo,isElement:_e,isRTL:l1};function Kd(e,t){return e.x===t.x&&e.y===t.y&&e.width===t.width&&e.height===t.height}function c1(e,t,o){let i=null,n;const s=Ue(e);function r(){var u;clearTimeout(n),(u=i)==null||u.disconnect(),i=null}function a(u,p){u===void 0&&(u=!1),p===void 0&&(p=1),r();const c=e.getBoundingClientRect(),{left:m,top:v,width:x,height:A}=c;if(u||t(),!x||!A)return;const $=Xi(v),D=Xi(s.clientWidth-(m+x)),O=Xi(s.clientHeight-(v+A)),L=Xi(m),U={rootMargin:-$+"px "+-D+"px "+-O+"px "+-L+"px",threshold:Re(0,Je(1,p))||1};let J=!0;function et(nt){const ot=nt[0].intersectionRatio;if(!Kd(c,e.getBoundingClientRect()))return a();if(ot!==p){if(!J)return a();ot?a(!1,ot):n=setTimeout(()=>{a(!1,1e-7)},1e3)}J=!1}try{i=new IntersectionObserver(et,{...U,root:s.ownerDocument})}catch{i=new IntersectionObserver(et,U)}i.observe(e)}const l=Kt(e),d=()=>a(o);return l.addEventListener("resize",d),a(!0),()=>{l.removeEventListener("resize",d),r()}}function d1(e,t,o,i){i===void 0&&(i={});const{ancestorScroll:n=!0,ancestorResize:s=!0,elementResize:r=typeof ResizeObserver=="function",layoutShift:a=typeof IntersectionObserver=="function",animationFrame:l=!1}=i,d=$r(e),u=n||s?[...d?ti(d):[],...t?ti(t):[]]:[];u.forEach($=>{n&&$.addEventListener("scroll",o),s&&$.addEventListener("resize",o)});const p=d&&a?c1(d,o,s):null;let c=-1,m=null;r&&(m=new ResizeObserver($=>{let[D]=$;D&&D.target===d&&m&&t&&(m.unobserve(t),cancelAnimationFrame(c),c=requestAnimationFrame(()=>{var O;(O=m)==null||O.observe(t)})),o()}),d&&!l&&m.observe(d),t&&m.observe(t));let v,x=l?ko(e):null;l&&A();function A(){const $=ko(e);x&&!Kd(x,$)&&o(),x=$,v=requestAnimationFrame(A)}return o(),()=>{var $;u.forEach(D=>{n&&D.removeEventListener("scroll",o),s&&D.removeEventListener("resize",o)}),p?.(),($=m)==null||$.disconnect(),m=null,l&&cancelAnimationFrame(v)}}const u1=Uf,p1=Hf,h1=Nf,f1=Vf,g1=Ff,m1=(e,t,o)=>{const i=new Map,n=o??{},s={...sn,...n.platform,_c:i};return Df(e,t,{...n,platform:s})};function v1(e){return b1(e)}function hs(e){return e.assignedSlot?e.assignedSlot:e.parentNode instanceof ShadowRoot?e.parentNode.host:e.parentNode}function b1(e){for(let t=e;t;t=hs(t))if(t instanceof Element&&getComputedStyle(t).display==="none")return null;for(let t=hs(e);t;t=hs(t)){if(!(t instanceof Element))continue;const o=getComputedStyle(t);if(o.display!=="contents"&&(o.position!=="static"||Wn(o)||t.tagName==="BODY"))return t}return null}function No(e,t){if(!t)return null;const o=e.getRootNode();if(o instanceof Document||o instanceof ShadowRoot){const i=o.getElementById(t);if(i)return i}return e.ownerDocument.getElementById(t)}var Ia=class extends Event{constructor(){super("pk-reposition",{bubbles:!0,cancelable:!1,composed:!0})}},y1=lt`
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
`;function Wd(e){return e!==null&&typeof e=="object"&&"getBoundingClientRect"in e}function k1(e){return e||(Ei?"absolute":"fixed")}function w1(e,t){if(!(!Ei||Wd(e)||t!=="scroll"))return ti(e).filter(o=>o instanceof Element)}var Uo,yt=(Uo=class extends Ee{constructor(...t){super(...t),this.anchor="",this.active=!1,this.boundary="viewport",this.placement="bottom-start",this.distance=4,this.skidding=0,this.flip=!0,this.flipFallbackPlacements="",this.flipFallbackStrategy="best-fit",this.flipPadding=8,this.shift=!0,this.shiftPadding=8,this.arrow=!1,this.arrowPlacement="anchor",this.arrowPadding=10,this.anchorTracking=!0,this.hoverBridge=!1,this.anchorElement=null,this.settlingInitialPosition=!1,this.settleGeneration=0}disconnectedCallback(){this.stop(),super.disconnectedCallback()}updated(t){super.updated(t),t.has("active")&&(this.active?(this.resolveAnchor(),this.start()):this.stop()),t.has("anchor")&&this.handleAnchorChange(),this.active&&!t.has("active")&&this.reposition()}reposition(){this.settlingInitialPosition||this.repositionAsync()}async repositionAsync(t=!0){const o=this.popupElement,i=this.arrow?this.arrowElement:null;if(!this.active||!this.anchorElement||!o)return!1;const n=w1(this.anchorElement,this.boundary),s=[u1({mainAxis:this.distance,crossAxis:this.skidding})];this.sync?s.push(f1({apply:({rects:v})=>{const x=this.sync==="width"||this.sync==="both",A=this.sync==="height"||this.sync==="both";o.style.width=x?`${v.reference.width}px`:"",o.style.height=A?`${v.reference.height}px`:""}})):(o.style.width="",o.style.height=""),this.flip&&s.push(h1({boundary:n,fallbackPlacements:this.flipFallbackPlacements?this.flipFallbackPlacements.split(" ").map(v=>v.trim()).filter(Boolean):void 0,fallbackStrategy:this.flipFallbackStrategy==="best-fit"?"bestFit":"initialPlacement",padding:this.flipPadding})),this.shift&&s.push(p1({boundary:n,padding:this.shiftPadding})),this.arrow&&i&&s.push(g1({element:i,padding:this.arrowPadding}));const r=k1(this.positionMethod),a=r==="fixed";o.classList.toggle("popup-fixed",a);const l=Ei?v=>sn.getOffsetParent(v,v1):sn.getOffsetParent,{x:d,y:u,middlewareData:p,placement:c}=await m1(this.anchorElement,o,{placement:this.placement,middleware:s,strategy:r,platform:{...sn,getOffsetParent:l}});if(!this.active||!o.isConnected)return!1;const m={top:"bottom",right:"left",bottom:"top",left:"right"}[c.split("-")[0]];if(this.setAttribute("data-current-placement",c),Object.assign(o.style,{left:`${d}px`,top:`${u}px`,...a?{position:"fixed"}:{position:""}}),this.anchorElement){const v=this.anchorElement.getBoundingClientRect(),x=o.getBoundingClientRect();o.style.setProperty("--pk-anchor-width",`${v.width}px`),o.style.setProperty("--pk-anchor-height",`${v.height}px`);const A=Cf(c,v,x,this.distance,p.shift);o.style.setProperty("--pk-transform-origin",A)}if(this.arrow&&i){const v=p.arrow?.x,x=p.arrow?.y;let A="",$="",D="",O="";if(this.arrowPlacement==="start"){const L=typeof v=="number"?`${this.arrowPadding}px`:"";A=typeof x=="number"?`${this.arrowPadding}px`:"",O=L}else this.arrowPlacement==="end"?($=typeof v=="number"?`${this.arrowPadding}px`:"",D=typeof x=="number"?`${this.arrowPadding}px`:""):this.arrowPlacement==="center"?(O=typeof v=="number"?"50%":"",A=typeof x=="number"?"50%":""):(O=typeof v=="number"?`${v}px`:"",A=typeof x=="number"?`${x}px`:"");Object.assign(i.style,{top:A,right:$,bottom:D,left:O,transform:"",[m]:"calc(-1 * var(--pk-popup-arrow-size, 6px) / 2)"})}return requestAnimationFrame(()=>this.updateHoverBridge()),t&&this.dispatchEvent(new Ia),!0}frames(t){return new Promise(o=>{const i=n=>{if(n<=0){o();return}requestAnimationFrame(()=>i(n-1))};i(t)})}async settleInitialPosition(){const t=++this.settleGeneration,o=this.popupElement;if(!o){this.settlingInitialPosition=!1;return}await this.frames(2),!(!this.active||t!==this.settleGeneration)&&(await this.repositionAsync(!1),o.offsetHeight,await this.frames(1),!(!this.active||t!==this.settleGeneration)&&(await this.repositionAsync(!1),!(!this.active||t!==this.settleGeneration)&&(o.classList.add("positioned"),this.settlingInitialPosition=!1,requestAnimationFrame(()=>this.updateHoverBridge()),this.dispatchEvent(new Ia))))}resolveAnchor(){if(typeof this.anchor=="string"&&this.anchor){this.anchorElement=No(this,this.anchor);return}if(this.anchor instanceof Element||Wd(this.anchor)){this.anchorElement=this.anchor;return}let t=this.querySelector('[slot="anchor"]');t instanceof HTMLSlotElement&&(t=t.assignedElements({flatten:!0})[0]??null),this.anchorElement=t}async handleAnchorChange(){await this.stop(),this.resolveAnchor(),this.anchorElement&&this.active&&this.start()}usesPopoverTopLayer(){return Ei&&this.positionMethod!=="fixed"}stop(){return new Promise(t=>{const o=this.popupElement;this.settleGeneration+=1,this.settlingInitialPosition=!1,o?.classList.remove("positioned"),this.usesPopoverTopLayer()&&o?.hidePopover?.(),this.cleanup?(this.cleanup(),this.cleanup=void 0,o?.style.removeProperty("--pk-transform-origin"),requestAnimationFrame(()=>t())):t(),this.removeAttribute("data-current-placement")})}releasePositioning(){this.cleanup&&(this.cleanup(),this.cleanup=void 0)}async awaitHidden(){await this.stop()}start(){!this.anchorElement||!this.active||!this.isConnected||!this.popupElement||(this.popupElement.classList.remove("positioned"),this.settlingInitialPosition=!0,this.usesPopoverTopLayer()&&this.popupElement.showPopover?.(),this.anchorTracking&&(this.cleanup=d1(this.anchorElement,this.popupElement,()=>{this.settlingInitialPosition||this.reposition()})),this.settleInitialPosition())}getContentElement(){const t=(this.shadowRoot?.querySelector("slot:not([name])")?.assignedElements({flatten:!0})??[]).find(o=>o instanceof HTMLElement);if(t)return t;for(const o of this.childNodes)if(o instanceof HTMLElement&&o.getAttribute("slot")!=="anchor")return o;return null}updateHoverBridge(){const t=this.popupElement;if(!this.hoverBridge||!this.anchorElement||!t)return;const o=this.anchorElement.getBoundingClientRect(),i=t.getBoundingClientRect(),n=this.placement.includes("top")||this.placement.includes("bottom");let s=0,r=0,a=0,l=0,d=0,u=0,p=0,c=0;n?o.top<i.top?(s=o.left,r=o.bottom,a=o.right,l=o.bottom,d=i.left,u=i.top,p=i.right,c=i.top):(s=i.left,r=i.bottom,a=i.right,l=i.bottom,d=o.left,u=o.top,p=o.right,c=o.top):o.left<i.left?(s=o.right,r=o.top,a=i.left,l=i.top,d=o.right,u=o.bottom,p=i.left,c=i.bottom):(s=i.right,r=i.top,a=o.left,l=o.top,d=i.right,u=i.bottom,p=o.left,c=o.bottom),this.style.setProperty("--pk-hover-bridge-top-left-x",`${s}px`),this.style.setProperty("--pk-hover-bridge-top-left-y",`${r}px`),this.style.setProperty("--pk-hover-bridge-top-right-x",`${a}px`),this.style.setProperty("--pk-hover-bridge-top-right-y",`${l}px`),this.style.setProperty("--pk-hover-bridge-bottom-left-x",`${d}px`),this.style.setProperty("--pk-hover-bridge-bottom-left-y",`${u}px`),this.style.setProperty("--pk-hover-bridge-bottom-right-x",`${p}px`),this.style.setProperty("--pk-hover-bridge-bottom-right-y",`${c}px`)}render(){const t=!Ei||this.positionMethod==="fixed",o=this.usesPopoverTopLayer();return Y`
            <slot name="anchor" @slotchange=${()=>{this.handleAnchorChange()}}></slot>
            ${this.hoverBridge?Y`
                <div
                    part="hover-bridge"
                    class=${ke({"hover-bridge":!0,"hover-bridge-visible":this.active})}
                    aria-hidden="true"
                ></div>
            `:j}
            <div
                popover=${o?"manual":j}
                part="popup"
                class=${ke({popup:!0,active:this.active,"popup-fixed":t})}
            >
                ${this.arrow?Y`<div part="arrow" class="arrow"></div>`:j}
                <slot></slot>
            </div>
        `}},Uo.styles=y1,Uo);k([S()],yt.prototype,"anchor",void 0);k([S({type:Boolean,reflect:!0})],yt.prototype,"active",void 0);k([S({attribute:"position-method"})],yt.prototype,"positionMethod",void 0);k([S({reflect:!0})],yt.prototype,"boundary",void 0);k([S({reflect:!0})],yt.prototype,"placement",void 0);k([S({type:Number})],yt.prototype,"distance",void 0);k([S({type:Number})],yt.prototype,"skidding",void 0);k([S({type:Boolean})],yt.prototype,"flip",void 0);k([S({attribute:"flip-fallback-placements"})],yt.prototype,"flipFallbackPlacements",void 0);k([S({attribute:"flip-fallback-strategy"})],yt.prototype,"flipFallbackStrategy",void 0);k([S({attribute:"flip-padding",type:Number})],yt.prototype,"flipPadding",void 0);k([S({type:Boolean})],yt.prototype,"shift",void 0);k([S({attribute:"shift-padding",type:Number})],yt.prototype,"shiftPadding",void 0);k([S({type:Boolean})],yt.prototype,"arrow",void 0);k([S({attribute:"arrow-placement"})],yt.prototype,"arrowPlacement",void 0);k([S({attribute:"arrow-padding",type:Number})],yt.prototype,"arrowPadding",void 0);k([S()],yt.prototype,"sync",void 0);k([S({attribute:"anchor-tracking",type:Boolean})],yt.prototype,"anchorTracking",void 0);k([S({attribute:"hover-bridge",type:Boolean})],yt.prototype,"hoverBridge",void 0);k([Wt(".popup")],yt.prototype,"popupElement",void 0);k([Wt(".arrow")],yt.prototype,"arrowElement",void 0);yt=k([ee("pk-popup")],yt);var x1=lt`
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
`,_1=[lt`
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
`,lt`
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
    `],Ho,Ut=(Ho=class extends Ee{constructor(...t){super(...t),this.placement="top",this.trigger="hover focus",this.disabled=!1,this.openDelay=0,this.closeDelay=0,this.content="",this.for="",this.open=!1,this.triggerElement=null,this.contentAnimated=!1,this.closing=!1,this.contentSide=null,this.hasSlottedBody=!1,this.triggerId=wn("pk-tooltip-trigger"),this.tooltipId=wn("pk-tooltip"),this.showGeneration=0,this.exitGeneration=0,this.syncPlacementAnimation=()=>{const o=this.popupElement?.getAttribute("data-current-placement")??this.placement,i=this.popupElement?.getContentElement();this.contentSide=o?_r(o):null,xn(this.popupElement,o),i&&xn(i,o)},this.onBodySlotChange=o=>{const i=o.target;this.hasSlottedBody=i.assignedNodes({flatten:!0}).some(n=>n.nodeType===Node.ELEMENT_NODE?!0:n.nodeType===Node.TEXT_NODE&&!!n.textContent?.trim())},this.scheduleShow=()=>{this.usesPointerTrigger()&&(window.clearTimeout(this.closeTimer),window.clearTimeout(this.openTimer),this.openTimer=window.setTimeout(()=>this.showTooltip(),this.openDelay))},this.scheduleHide=()=>{this.usesPointerTrigger()&&(window.clearTimeout(this.openTimer),window.clearTimeout(this.closeTimer),this.closeTimer=window.setTimeout(()=>this.hideTooltip(),this.closeDelay))}}disconnectedCallback(){this.popupElement?.removeEventListener("pk-reposition",this.syncPlacementAnimation),this.clearTimers(),this.hideTooltip(!0),super.disconnectedCallback()}updated(t){super.updated(t),(t.has("trigger")||t.has("disabled")||t.has("for"))&&this.rebindTrigger(),this.disabled&&this.open&&this.hideTooltip(!0)}firstUpdated(){this.popupElement.addEventListener("pk-reposition",this.syncPlacementAnimation),this.for&&queueMicrotask(()=>{this.resolveExternalTrigger()})}async show(){this.disabled||(this.clearTimers(),this.showTooltip(!0),await this.updateComplete)}async hide(){this.clearTimers(),this.hideTooltip(!0),await this.updateComplete}clearTimers(){window.clearTimeout(this.openTimer),window.clearTimeout(this.closeTimer)}resolveExternalTrigger(){this.triggerElement=No(this,this.for),this.rebindTrigger()}onTriggerSlotChange(t){const[o]=t.target.assignedElements({flatten:!0});this.unbindTrigger(this.triggerElement),this.triggerElement=o??null,this.rebindTrigger(),this.requestUpdate()}rebindTrigger(){this.unbindTrigger(this.triggerElement),this.for&&(this.triggerElement=No(this,this.for)),this.bindTrigger(this.triggerElement)}usesPointerTrigger(){return!this.disabled&&this.trigger!=="manual"}bindTrigger(t){!t||!this.usesPointerTrigger()||(t.id||(t.id=this.triggerId),t.setAttribute("aria-describedby",this.tooltipId),t.addEventListener("mouseenter",this.scheduleShow),t.addEventListener("mouseleave",this.scheduleHide),t.addEventListener("focus",this.scheduleShow),t.addEventListener("blur",this.scheduleHide))}unbindTrigger(t){t&&(t.removeAttribute("aria-describedby"),t.removeEventListener("mouseenter",this.scheduleShow),t.removeEventListener("mouseleave",this.scheduleHide),t.removeEventListener("focus",this.scheduleShow),t.removeEventListener("blur",this.scheduleHide))}getAnchor(){return this.for?No(this,this.for):this.triggerElement?this.triggerElement:null}prepareContentForEnter(t){t&&(t.classList.remove("closing"),t.style.animation="none",t.getBoundingClientRect(),t.style.removeProperty("animation"),t.style.removeProperty("opacity"),t.style.removeProperty("transform"))}showTooltip(t=!1){if(!this.getAnchor()||this.open&&this.contentAnimated&&!this.closing&&!t)return;this.open||this.dispatchEvent(new yr);const o=++this.showGeneration;this.exitGeneration+=1,this.closing=!1,this.open=!0,this.contentAnimated=!1,this.prepareContentForEnter(this.popupElement?.getContentElement()),this.updateComplete.then(async()=>{o===this.showGeneration&&(await Sr(this.popupElement,this.placement),o===this.showGeneration&&(this.syncPlacementAnimation(),this.prepareContentForEnter(this.popupElement?.getContentElement()),this.contentAnimated=!0,this.dispatchEvent(new kr),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!0},bubbles:!0,composed:!0}))))})}hideTooltip(t=!1,o=!1){if(!(!this.open&&!this.closing&&!t)&&!(this.closing&&!t)){if(o){const i=new wr("api");if(!this.dispatchEvent(i))return}if(this.showGeneration+=1,t){this.finishHide();return}if(!this.contentAnimated){this.finishHide();return}this.playExitAnimation()}}async playExitAnimation(){if(!this.open)return;const t=this.exitGeneration+1;this.exitGeneration=t;const o=this.popupElement?.getContentElement();this.closing=!0,this.contentAnimated=!1,o&&await this.waitForExitAnimation(o),t===this.exitGeneration&&this.finishHide()}waitForExitAnimation(t){return new Promise(o=>{let i=!1;const n=()=>{i||(i=!0,t.removeEventListener("animationend",s),window.clearTimeout(r),t.classList.remove("closing"),o())},s=a=>{a.target===t&&a.animationName.startsWith("pk-tooltip-out")&&n()};t.classList.add("closing"),t.addEventListener("animationend",s);const r=window.setTimeout(n,200)})}finishHide(){const t=this.popupElement?.getContentElement();this.closing=!1,this.contentAnimated=!1,this.contentSide=null,this.open=!1,this.popupElement?.removeAttribute("data-side"),this.prepareContentForEnter(t),this.dispatchEvent(new xr),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!1},bubbles:!0,composed:!0}))}render(){const t=this.getAnchor();return Y`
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
                    class=${ke({content:!0,"pk-popup-content":!0,closing:this.closing})}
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
        `}},Ho.styles=_1,Ho);k([S({reflect:!0})],Ut.prototype,"placement",void 0);k([S({reflect:!0})],Ut.prototype,"trigger",void 0);k([S({type:Boolean,reflect:!0})],Ut.prototype,"disabled",void 0);k([S({type:Number,attribute:"open-delay"})],Ut.prototype,"openDelay",void 0);k([S({type:Number,attribute:"close-delay"})],Ut.prototype,"closeDelay",void 0);k([S()],Ut.prototype,"content",void 0);k([S({reflect:!0})],Ut.prototype,"for",void 0);k([Wt("pk-popup")],Ut.prototype,"popupElement",void 0);k([te()],Ut.prototype,"open",void 0);k([te()],Ut.prototype,"contentAnimated",void 0);k([te()],Ut.prototype,"closing",void 0);k([te()],Ut.prototype,"contentSide",void 0);k([te()],Ut.prototype,"hasSlottedBody",void 0);Ut=k([ee("pk-tooltip")],Ut);var S1=Ui({name:"PkTooltip",tagName:"pk-tooltip"}),E1=class extends Event{constructor(){super("pk-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};function C1(){return{observedAttributes:["custom-error"],checkValidity(e){const t={message:"",isValid:!0,invalidKeys:[]};return e.customError&&(t.message=e.customError,t.isValid=!1,t.invalidKeys.push("customError")),t}}}var Vo,Ce=(Vo=class extends Ee{static get validators(){return[C1()]}static get observedAttributes(){const t=new Set(super.observedAttributes??[]);for(const o of this.validators)for(const i of o.observedAttributes??[])t.add(i);return[...t]}constructor(){super(),this.internals=this.attachInternals(),this.assumeInteractionOn=["input"],this.validators=[],this.name=null,this.disabled=!1,this.required=!1,this.customError=null,this.valueHasChanged=!1,this.hasInteracted=!1,this.emittedEvents=[],this.emitInvalid=t=>{t.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new E1))},this.handleInteraction=t=>{this.emittedEvents.includes(t.type)||this.emittedEvents.push(t.type),this.emittedEvents.length>=this.assumeInteractionOn.length&&(this.hasInteracted=!0,this.updateValidity())},this.addEventListener("invalid",this.emitInvalid)}connectedCallback(){super.connectedCallback();for(const t of this.assumeInteractionOn)this.addEventListener(t,this.handleInteraction);this.updateValidity()}disconnectedCallback(){this.hostAriaMirror?.disconnect(),this.hostAriaMirror=void 0;for(const t of this.assumeInteractionOn)this.removeEventListener(t,this.handleInteraction);this.removeEventListener("invalid",this.emitInvalid),super.disconnectedCallback()}updated(t){t.has("customError")&&this.setCustomValidity(this.customError??""),t.has("disabled")&&this.setState("disabled",!!this.disabled),(t.has("value")||t.has("disabled")||t.has("required")||t.has("name"))&&this.syncFormValue(),this.updateValidity(),super.updated(t),this.syncHostAriaMirror()}firstUpdated(t){super.firstUpdated(t),this.connectHostAriaMirror()}getAriaMirrorTarget(){return this.input??null}syncStandaloneAria(){}connectHostAriaMirror(){this.hostAriaMirror?.disconnect(),this.hostAriaMirror=new Ef(this,()=>this.getAriaMirrorTarget(),()=>this.syncStandaloneAria()),this.hostAriaMirror.connect()}syncHostAriaMirror(){this.hostAriaMirror?.sync()}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.resetToDefaultValue(),this.syncFormValue(),this.updateValidity()}formDisabledCallback(t){this.disabled=t,this.updateValidity()}formStateRestoreCallback(t,o){this.restoreFormState(t),this.syncFormValue(),this.updateValidity()}set form(t){t?this.setAttribute("form",t):this.removeAttribute("form")}get form(){return this.internals.form}get labels(){return this.internals.labels}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}getForm(){return this.internals.form}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}resetValidity(){this.setCustomValidity(""),this.internals.setValidity({}),this.syncCustomStates()}setCustomValidity(t){if(!t){this.customError=null,this.internals.setValidity({}),this.syncCustomStates();return}this.customError=t;const o=this.validationTarget;o instanceof HTMLElement?this.internals.setValidity({customError:!0},t,o):this.internals.setValidity({customError:!0},t),this.syncCustomStates()}get validationTarget(){return this.input}get allValidators(){return[...this.constructor.validators??[],...this.validators??[]]}setFormValue(t,o){this.internals.setFormValue(t,o??t)}setValue(t,o){this.setFormValue(t,o??t)}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.internals.setValidity({}),this.syncCustomStates();return}const t=this.allValidators;if(!t.length)return;const o={customError:!!this.customError};let i="";const n=this.validationTarget;for(const s of t){const{isValid:r,message:a,invalidKeys:l}=s.checkValidity(this);if(!r){i||(i=a);for(const d of l)o[d]=!0}}i||(i=this.validationMessage),n instanceof HTMLElement?this.internals.setValidity(o,i,n):this.internals.setValidity(o,i),this.syncCustomStates()}syncCustomStates(){const t=this.internals.validity.valid;this.setState("required",this.required),this.setState("optional",!this.required),this.setState("invalid",!t),this.setState("valid",t),this.setState("user-invalid",!t&&this.hasInteracted),this.setState("user-valid",t&&this.hasInteracted)}setState(t,o){const i=this.internals.states;i&&(o?i.add(t):i.delete(t))}syncFormValue(){}resetToDefaultValue(){}restoreFormState(t){}},Vo.formAssociated=!0,Vo);k([S({reflect:!0})],Ce.prototype,"name",void 0);k([S({type:Boolean,reflect:!0})],Ce.prototype,"disabled",void 0);k([S({type:Boolean,reflect:!0})],Ce.prototype,"required",void 0);k([S({attribute:"custom-error",reflect:!0})],Ce.prototype,"customError",void 0);k([S({attribute:!1,state:!0})],Ce.prototype,"valueHasChanged",void 0);k([S({attribute:!1,state:!0})],Ce.prototype,"hasInteracted",void 0);function Tr(){return{checkValidity(e){const t=e.input,o={message:"",isValid:!0,invalidKeys:[]};if(!t)return o;let i=!0;if("checkValidity"in t&&typeof t.checkValidity=="function"&&(i=t.checkValidity()),i)return o;if(o.isValid=!1,"validationMessage"in t&&typeof t.validationMessage=="string"&&(o.message=t.validationMessage),!("validity"in t)||!t.validity)return o.invalidKeys.push("customError"),o;for(const n of Object.keys(t.validity)){if(n==="valid")continue;const s=n;t.validity[s]&&o.invalidKeys.push(s)}return o}}}function Xn(e={}){let{validationElement:t,validationProperty:o}=e;!t&&typeof document<"u"&&(t=Object.assign(document.createElement("input"),{required:!0})),o||(o="value");const i={observedAttributes:["required"],message:t?.validationMessage??"Please fill out this field.",checkValidity(n){const s={message:"",isValid:!0,invalidKeys:[]};if(!n.required)return s;const r=n[o];return(r==null||r===!1||r==="")&&(s.isValid=!1,s.message=typeof i.message=="function"?i.message(n):i.message??"",s.invalidKeys.push("valueMissing")),s}};return i}function A1(){return Y`
        <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" viewBox="0 0 640 640">
            <path
                fill="currentColor"
                d="M557.5 192L534.9 214.6L278.9 470.6C266.4 483.1 246.1 483.1 233.6 470.6L105.6 342.6L83 320L128.3 274.7C129.6 276 172.3 318.7 256.3 402.7L489.7 169.3L512.3 146.7L557.6 192z"
            />
        </svg>
    `}function $1(){return Y`
        <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" viewBox="0 0 640 640">
            <path fill="currentColor" d="M96 352V288H544V352H96z" />
        </svg>
    `}var T1=[lt`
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
`,lt`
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
`],ho,Qt=(ho=class extends Ce{constructor(...t){super(...t),this.assumeInteractionOn=["change"],this.hasSlotController=new qi(this,"hint"),this.checked=!1,this.indeterminate=!1,this.disabled=!1,this.invalid=!1,this.checkboxValue="on",this.defaultChecked=!1,this.ariaLabel=null,this.hint="",this.withHint=!1,this.hasDefaultSlotContent=!1}static get validators(){return[...super.validators,Xn({validationProperty:"checked"})]}get validationTarget(){return this.input}syncFormValue(){this.setFormValue(this.checked?this.checkboxValue:null,this.checked?"on":"off")}resetToDefaultValue(){this.checked=this.defaultChecked,this.indeterminate=!1}restoreFormState(t){t==="on"||t===this.checkboxValue?this.checked=!0:this.checked=!1}updated(t){if(!this.input){super.updated(t);return}(t.has("indeterminate")||t.has("checked"))&&(this.input.indeterminate=this.indeterminate,this.input.checked=this.checked),super.updated(t)}defaultSlotChanged(t){const o=t.target;this.hasDefaultSlotContent=o.assignedNodes({flatten:!0}).some(i=>i.nodeType===Node.TEXT_NODE?i.textContent?.trim():i.nodeType===Node.ELEMENT_NODE)}handleChange(t){const o=t.target;this.checked=o.checked,this.indeterminate=!1,this.dispatchEvent(new CustomEvent("pk-change",{detail:{checked:this.checked},bubbles:!0,composed:!0})),this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}render(){const t=this.hasDefaultSlotContent,o=!!this.hint||this.hasSlotController.test("hint",this.withHint);return Y`
            <label
                part="base"
                class=${ke({root:!0,"root--with-hint":o})}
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
                    <span part="checked-icon" class="icon-check">${A1()}</span>
                    <span part="indeterminate-icon" class="icon-indeterminate">${$1()}</span>
                </span>
                ${t||o?Y`
                        <span class="text">
                            ${t?Y`
                                    <span part="label" class="label" id="label">
                                        <slot @slotchange=${this.defaultSlotChanged}></slot>
                                    </span>
                                `:Y`<slot @slotchange=${this.defaultSlotChanged} hidden></slot>`}
                            ${o?Y`
                                    <span part="hint" class="hint" id="hint">
                                        <slot name="hint">${this.hint}</slot>
                                    </span>
                                `:j}
                        </span>
                    `:Y`<slot @slotchange=${this.defaultSlotChanged} hidden></slot>`}
            </label>
        `}},ho.shadowRootOptions={mode:"open",delegatesFocus:!0},ho.styles=T1,ho);k([S({type:Boolean,reflect:!0})],Qt.prototype,"checked",void 0);k([S({type:Boolean,reflect:!0})],Qt.prototype,"indeterminate",void 0);k([S({type:Boolean,reflect:!0})],Qt.prototype,"disabled",void 0);k([S({type:Boolean,reflect:!0})],Qt.prototype,"invalid",void 0);k([S()],Qt.prototype,"checkboxValue",void 0);k([S({attribute:"default-checked",type:Boolean})],Qt.prototype,"defaultChecked",void 0);k([S({attribute:"aria-label"})],Qt.prototype,"ariaLabel",void 0);k([S()],Qt.prototype,"hint",void 0);k([S({type:Boolean,attribute:"with-hint"})],Qt.prototype,"withHint",void 0);k([Wt(".input")],Qt.prototype,"input",void 0);k([te()],Qt.prototype,"hasDefaultSlotContent",void 0);Qt=k([ee("pk-checkbox")],Qt);var z1=class extends Event{constructor(){super("pk-clear",{bubbles:!0,cancelable:!1,composed:!0})}};function zr(e,t){return t||(e.getAttribute("hint")??"")}function Cn(e,t,o=!1){return!!t||e("instructions",o)||e("hint")}/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const P1=e=>e.strings===void 0,M1={},L1=(e,t=M1)=>e._$AH=t;/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Gd=mr(class extends vr{constructor(e){if(super(e),e.type!==Ke.PROPERTY&&e.type!==Ke.ATTRIBUTE&&e.type!==Ke.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!P1(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===ne||t===j)return t;const o=e.element,i=e.name;if(e.type===Ke.PROPERTY){if(t===o[i])return ne}else if(e.type===Ke.BOOLEAN_ATTRIBUTE){if(!!t===o.hasAttribute(i))return ne}else if(e.type===Ke.ATTRIBUTE&&o.getAttribute(i)===t+"")return ne;return L1(e),t}});var O1=new Set(["button","submit","reset","checkbox","radio","file","image","hidden"]),R1="pk-implicit-submit",I1=(e,t)=>{if(e.key!=="Enter"||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return!1;const o=(t||"text").toLowerCase();return!O1.has(o)},D1=e=>{const t=e.closest?.("pk-dialog");if(t){const i=t.querySelector("form");if(i)return i}const o=e.form;return o&&o.id==="main"?e.closest?.("form")!==o?e.closest("form"):null:o},F1=(e,t,o)=>{if(e.disabled||e.readonly||!I1(t,o))return!1;const i=D1(e);return!i||i.id==="main"?!1:(t.preventDefault(),t.stopPropagation(),i.dispatchEvent(new CustomEvent(R1,{bubbles:!1,cancelable:!0})),!0)},N1=lt`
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
`,qo,gt=(qo=class extends Ce{constructor(...t){super(...t),this.assumeInteractionOn=["blur","input"],this.hasSlotController=new qi(this,"instructions","hint","label","start","end"),this.inputId=wn("pk-input"),this.type="text",this._value=null,this.defaultValue=null,this.size="default",this.label="",this.instructions="",this.withClear=!1,this.placeholder="",this.readonly=!1,this.invalid=!1,this.fitCell=!1,this.mono=!1,this.autofocus=!1,this.withLabel=!1,this.withInstructions=!1}static get validators(){return[...super.validators,Tr(),Xn()]}get value(){return this.valueHasChanged?this._value??"":this._value??this.defaultValue??""}set value(t){const o=t??"";this._value!==o&&(this.valueHasChanged=!0,this._value=o)}connectedCallback(){this.instructions=zr(this,this.instructions),this.hasAttribute("with-hint")&&(this.withInstructions=!0),super.connectedCallback()}syncFormValue(){this.setValue(this.value||"")}resetToDefaultValue(){this.valueHasChanged=!1,this._value=null}restoreFormState(t){typeof t=="string"&&(this.value=t)}formResetCallback(){this.valueHasChanged=!1,this._value=null,this.input&&(this.input.value=this.defaultValue??""),super.formResetCallback()}updated(t){(t.has("value")||t.has("defaultValue"))&&this.setState("blank",!this.value),super.updated(t)}syncStandaloneAria(){if(!this.input)return;const t=!!this.label||this.hasSlotController.test("label",this.withLabel),o=Cn((i,n)=>this.hasSlotController.test(i,n),this.instructions,this.withInstructions);Rd({control:this.input,labelId:`${this.inputId}-label`,instructionsId:`${this.inputId}-instructions`,hasLabel:t,hasInstructions:o,required:this.required,invalid:this.invalid||!this.internals.validity.valid})}hasLabelContent(){return!!this.label||this.hasSlotController.test("label",this.withLabel)}hasInstructionsContent(){return Cn((t,o)=>this.hasSlotController.test(t,o),this.instructions,this.withInstructions)}focus(t){this.input?.focus(t)}blur(){this.input?.blur()}select(){this.input?.select()}handleInput(){this.value=this.input.value,this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0}))}handleChange(t){this.value=this.input.value,t.stopPropagation(),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}handleKeyDown(t){F1(this,t,this.type)}handleClearClick(t){t.preventDefault(),this.value!==""&&(this.value="",this.dispatchEvent(new z1),this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0})),this.input.focus())}render(){const t=this.hasLabelContent(),o=this.hasInstructionsContent(),i=this.withClear&&!this.disabled&&!this.readonly&&this.value.length>0,n=this.hasSlotController.test("start"),s=this.hasSlotController.test("end");return Y`
            <div part="form-control" class="form-control">
                ${t||o?Y`
                        <div part="header" class="form-control__header">
                            ${t?Y`
                                    <label
                                        part="label"
                                        class="form-control__label"
                                        id=${`${this.inputId}-label`}
                                        for=${`${this.inputId}-control`}
                                    >
                                        <slot name="label">${this.label}</slot>
                                    </label>
                                `:j}

                            ${o?Y`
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
                    ${n?Y`
                            <span part="start" class="form-control__start">
                                <slot name="start"></slot>
                            </span>
                        `:Y`<slot name="start" hidden></slot>`}

                    <input
                        part="input"
                        class="input"
                        id=${t?`${this.inputId}-control`:j}
                        type=${this.type}
                        .value=${Gd(this.value)}
                        placeholder=${this.placeholder||j}
                        pattern=${Pe(this.pattern)}
                        minlength=${Pe(this.minlength)}
                        maxlength=${Pe(this.maxlength)}
                        min=${Pe(this.min)}
                        max=${Pe(this.max)}
                        step=${Pe(this.step)}
                        autocomplete=${Pe(this.autocomplete)}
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

                    ${i?Y`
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

                    ${s?Y`
                            <span part="end" class="form-control__end">
                                <slot name="end"></slot>
                            </span>
                        `:Y`<slot name="end" hidden></slot>`}
                </div>
            </div>
        `}},qo.styles=[br,ur(),nc(".input","var(--pk-input-border-radius, var(--pk-radius-sm))"),sc(".input"),N1],qo);k([Wt("input")],gt.prototype,"input",void 0);k([S({reflect:!0})],gt.prototype,"type",void 0);k([te()],gt.prototype,"value",null);k([S({attribute:"value",reflect:!0})],gt.prototype,"defaultValue",void 0);k([S({reflect:!0})],gt.prototype,"size",void 0);k([S()],gt.prototype,"label",void 0);k([S()],gt.prototype,"instructions",void 0);k([S({attribute:"with-clear",type:Boolean})],gt.prototype,"withClear",void 0);k([S()],gt.prototype,"placeholder",void 0);k([S({type:Boolean,reflect:!0})],gt.prototype,"readonly",void 0);k([S({type:Boolean,reflect:!0})],gt.prototype,"invalid",void 0);k([S({type:Boolean,reflect:!0,attribute:"fit-cell"})],gt.prototype,"fitCell",void 0);k([S({type:Boolean,reflect:!0})],gt.prototype,"mono",void 0);k([S()],gt.prototype,"pattern",void 0);k([S({type:Number})],gt.prototype,"minlength",void 0);k([S({type:Number})],gt.prototype,"maxlength",void 0);k([S()],gt.prototype,"min",void 0);k([S()],gt.prototype,"max",void 0);k([S()],gt.prototype,"step",void 0);k([S()],gt.prototype,"autocomplete",void 0);k([S({type:Boolean,reflect:!0})],gt.prototype,"autofocus",void 0);k([S({attribute:"with-label",type:Boolean})],gt.prototype,"withLabel",void 0);k([S({attribute:"with-instructions",type:Boolean})],gt.prototype,"withInstructions",void 0);gt=k([ee("pk-input")],gt);var so=Ui({name:"PkInput",tagName:"pk-input"});function Yd(e){return!!e.detail?.checked}var j1=lt`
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
`,B1=Y`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
        <path fill="currentColor" d="M557.5 192L534.9 214.6L278.9 470.6C266.4 483.1 246.1 483.1 233.6 470.6L105.6 342.6L83 320L128.3 274.7C129.6 276 172.3 318.7 256.3 402.7L489.7 169.3L512.3 146.7L557.6 192z" />
    </svg>
`,fo,ue=(fo=class extends Ce{constructor(...t){super(...t),this.assumeInteractionOn=["change"],this.hasSlotController=new qi(this,"instructions","hint"),this.checked=!1,this.defaultChecked=!1,this.invalid=!1,this.size="default",this.value="on",this.label="",this.instructions=""}static get validators(){return[...super.validators,Tr(),Xn({validationProperty:"checked"})]}connectedCallback(){this.instructions=zr(this,this.instructions),super.connectedCallback()}get validationTarget(){return this.input}syncFormValue(){this.setFormValue(this.checked?this.value:null,this.checked?"on":"off")}resetToDefaultValue(){this.checked=this.defaultChecked}restoreFormState(t){t==="on"||t===this.value?this.checked=!0:this.checked=!1}updated(t){this.input&&t.has("checked")&&(this.input.checked=this.checked),super.updated(t)}click(){this.switchElement?.click()}focus(t){this.switchElement?.focus(t)}blur(){this.switchElement?.blur()}toggle(){this.disabled||(this.checked=!this.checked,this.emitCheckedChange())}handleKeyDown(t){const o=this.matches(":dir(rtl)");if(t.key===" "||t.key==="Enter"){t.preventDefault(),this.toggle();return}if(t.key==="ArrowLeft"){t.preventDefault(),this.checked=o,this.emitCheckedChange();return}t.key==="ArrowRight"&&(t.preventDefault(),this.checked=!o,this.emitCheckedChange())}emitCheckedChange(){this.hasInteracted=!0,this.dispatchEvent(new CustomEvent("pk-change",{detail:{checked:this.checked},bubbles:!0,composed:!0})),this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}handleLabelClick(t){this.disabled||t.target===this.switchElement||this.toggle()}hasLabelContent(){if(this.label)return!0;const t=this.shadowRoot?.querySelector("slot:not([name])");return t?t.assignedNodes({flatten:!0}).some(o=>o.nodeType===Node.TEXT_NODE?!!o.textContent?.trim():o.nodeType===Node.ELEMENT_NODE):!1}render(){const t=Cn((i,n)=>this.hasSlotController.test(i,n),this.instructions),o=this.hasLabelContent();return Y`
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
                    <span part="thumb" class="thumb">${B1}</span>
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
                ${o||t?Y`
                        <div class="content" @click=${this.handleLabelClick}>
                            ${o?Y`
                                    <span part="label" class="label" id="label">
                                        <slot></slot>${this.label}
                                    </span>
                                `:j}
                            ${t?Y`
                                    <span part="instructions" class="instructions form-control__instructions" id="instructions">
                                        <slot name="instructions">${this.instructions}</slot>
                                        <slot name="hint"></slot>
                                    </span>
                                `:j}
                        </div>
                    `:j}
            </div>
        `}},fo.shadowRootOptions={mode:"open",delegatesFocus:!0},fo.styles=[br,j1],fo);k([S({type:Boolean,reflect:!0})],ue.prototype,"checked",void 0);k([S({attribute:"default-checked",type:Boolean})],ue.prototype,"defaultChecked",void 0);k([S({type:Boolean,reflect:!0})],ue.prototype,"invalid",void 0);k([S({reflect:!0})],ue.prototype,"size",void 0);k([S()],ue.prototype,"value",void 0);k([S()],ue.prototype,"label",void 0);k([S()],ue.prototype,"instructions",void 0);k([Wt(".input")],ue.prototype,"input",void 0);k([Wt('[part="switch"]')],ue.prototype,"switchElement",void 0);ue=k([ee("pk-lightswitch")],ue);var U1=je({name:"PkLightswitch",inheritAttrs:!1,props:{checked:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},required:{type:Boolean,default:!1},name:{type:String,default:void 0},value:{type:String,default:"on"},label:{type:String,default:void 0},instructions:{type:String,default:void 0},size:{type:String,default:void 0}},emits:{"update:checked":e=>typeof e=="boolean"},setup(e,{attrs:t,slots:o,emit:i}){const n=s=>{const r=t.onPkChange;r?.(s),i("update:checked",Yd(s))};return()=>mo("pk-lightswitch",{...t,checked:e.checked,disabled:e.disabled||void 0,invalid:e.invalid||void 0,required:e.required||void 0,...e.name?{name:e.name}:{},value:e.value,...e.label?{label:e.label}:{},...e.instructions?{instructions:e.instructions}:{},...e.size?{size:e.size}:{},onPkChange:n},Nn(o))}}),H1=lt`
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
`,Ko,It=(Ko=class extends Ce{constructor(...t){super(...t),this.assumeInteractionOn=["blur","input"],this.hasSlotController=new qi(this,"instructions","hint","label"),this.controlId=wn("pk-textarea"),this.placeholder="",this._value=null,this.defaultValue=null,this.size="default",this.label="",this.instructions="",this.readonly=!1,this.invalid=!1,this.fitCell=!1,this.withLabel=!1,this.withInstructions=!1}static get validators(){return[...super.validators,Tr(),Xn()]}get value(){return this.valueHasChanged?this._value??"":this._value??this.defaultValue??""}set value(t){const o=t??"";this._value!==o&&(this.valueHasChanged=!0,this._value=o)}connectedCallback(){this.instructions=zr(this,this.instructions),this.hasAttribute("with-hint")&&(this.withInstructions=!0),super.connectedCallback()}syncFormValue(){this.setValue(this.value||"")}resetToDefaultValue(){this.valueHasChanged=!1,this._value=null}restoreFormState(t){typeof t=="string"&&(this.value=t)}formResetCallback(){this.valueHasChanged=!1,this._value=null,this.input&&(this.input.value=this.defaultValue??""),super.formResetCallback()}updated(t){(t.has("value")||t.has("defaultValue"))&&this.setState("blank",!this.value),super.updated(t)}syncStandaloneAria(){if(!this.input)return;const t=this.hasLabelContent(),o=this.hasInstructionsContent();Rd({control:this.input,labelId:`${this.controlId}-label`,instructionsId:`${this.controlId}-instructions`,hasLabel:t,hasInstructions:o,required:this.required,invalid:this.invalid||!this.internals.validity.valid})}hasLabelContent(){return!!this.label||this.hasSlotController.test("label",this.withLabel)}hasInstructionsContent(){return Cn((t,o)=>this.hasSlotController.test(t,o),this.instructions,this.withInstructions)}focus(t){this.input?.focus(t)}blur(){this.input?.blur()}handleInput(){this.value=this.input.value,this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0}))}handleChange(t){this.value=this.input.value,t.stopPropagation(),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}render(){const t=this.hasLabelContent(),o=this.hasInstructionsContent();return Y`
            <div part="form-control" class="form-control">
                ${t?Y`
                        <label
                            part="label"
                            class="form-control__label"
                            id=${`${this.controlId}-label`}
                            for=${`${this.controlId}-control`}
                        >
                            <slot name="label">${this.label}</slot>
                        </label>
                    `:j}

                ${o?Y`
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
                    rows=${Pe(this.fitCell?this.rows??1:this.rows)}
                    .value=${Gd(this.value)}
                    placeholder=${this.placeholder||j}
                    maxlength=${Pe(this.maxlength)}
                    ?disabled=${this.disabled}
                    ?readonly=${this.readonly}
                    ?required=${this.required}
                    @input=${this.handleInput}
                    @change=${this.handleChange}
                    @focus=${()=>this.dispatchEvent(new Event("focus",{bubbles:!0,composed:!0}))}
                    @blur=${()=>this.dispatchEvent(new Event("blur",{bubbles:!0,composed:!0}))}
                ></textarea>
            </div>
        `}},Ko.styles=[br,H1],Ko);k([Wt("textarea")],It.prototype,"input",void 0);k([S()],It.prototype,"placeholder",void 0);k([te()],It.prototype,"value",null);k([S({attribute:"value",reflect:!0})],It.prototype,"defaultValue",void 0);k([S({reflect:!0})],It.prototype,"size",void 0);k([S()],It.prototype,"label",void 0);k([S()],It.prototype,"instructions",void 0);k([S({type:Boolean,reflect:!0})],It.prototype,"readonly",void 0);k([S({type:Boolean,reflect:!0})],It.prototype,"invalid",void 0);k([S({type:Boolean,reflect:!0,attribute:"fit-cell"})],It.prototype,"fitCell",void 0);k([S({type:Number})],It.prototype,"rows",void 0);k([S({type:Number,attribute:"max-length"})],It.prototype,"maxlength",void 0);k([S({attribute:"with-label",type:Boolean})],It.prototype,"withLabel",void 0);k([S({attribute:"with-instructions",type:Boolean})],It.prototype,"withInstructions",void 0);It=k([ee("pk-textarea")],It);var fs=Ui({name:"PkTextarea",tagName:"pk-textarea"}),Fi=new Set,Ds=null,V1=new Set([" ","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","PageUp","PageDown","Home","End"]);function gs(e){for(const t of e.composedPath())if(t instanceof HTMLElement&&Fi.has(t))return!0;return!1}function q1(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;const t=e.tagName;return t==="INPUT"||t==="TEXTAREA"||t==="SELECT"}function K1(){const e=document.body,t=e.style.overflow;e.style.setProperty("overflow","hidden","important");const o=s=>{gs(s)||s.preventDefault()},i=s=>{gs(s)||s.preventDefault()},n=s=>{V1.has(s.key)&&(gs(s)||q1(s.target)||s.preventDefault())};return window.addEventListener("wheel",o,{passive:!1,capture:!0}),window.addEventListener("touchmove",i,{passive:!1,capture:!0}),window.addEventListener("keydown",n,{capture:!0}),()=>{window.removeEventListener("wheel",o,{capture:!0}),window.removeEventListener("touchmove",i,{capture:!0}),window.removeEventListener("keydown",n,{capture:!0}),e.style.removeProperty("overflow"),t&&(e.style.overflow=t)}}function W1(e){Fi.add(e),Fi.size===1&&(document.documentElement.classList.add("pk-scroll-lock"),document.documentElement.style.setProperty("--pk-scroll-lock-size","0px"),Ds=K1())}function ms(e){Fi.delete(e),Fi.size===0&&(Ds?.(),Ds=null,document.documentElement.classList.remove("pk-scroll-lock"),document.documentElement.style.removeProperty("--pk-scroll-lock-size"),document.documentElement.style.removeProperty("--pk-scroll-lock-gutter"))}function Ao(e,t,o=500){return new Promise(i=>{const n=new AbortController,{signal:s}=n;if(e.classList.contains(t)){i();return}e.classList.add(t);let r=!1;const a=()=>{r||(r=!0,e.classList.remove(t),window.clearTimeout(l),i(),n.abort())};e.addEventListener("animationend",a,{once:!0,signal:s}),e.addEventListener("animationcancel",a,{once:!0,signal:s});const l=window.setTimeout(a,o);requestAnimationFrame(()=>{!r&&e.getAnimations().length===0&&a()})})}var G1=".modal-shade, .modal",Y1=e=>{const t=getComputedStyle(e);return t.display!=="none"&&t.visibility!=="hidden"&&Number.parseFloat(t.opacity||"1")>0};function Fs(e=document){const t=e.querySelectorAll(G1);for(const o of t)if(o instanceof HTMLElement&&!o.closest("pk-dialog")&&Y1(o))return!0;return!1}function X1(e,t={}){const o=t.getDocument?.()??document,i=t.root??o.body;let n=Fs(o);const s=()=>{const l=Fs(o);l!==n&&(n=l,e(l))},r=new MutationObserver(()=>{s()});r.observe(i,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class","style","hidden"]});const a=window.setInterval(s,250);return{disconnect:()=>{r.disconnect(),window.clearInterval(a)}}}var J1=lt`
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
`,Z1=Vi(Md.xmark),Wo,re=(Wo=class extends Ee{constructor(...t){super(...t),this.open=!1,this.label="",this.description="",this.disablePointerDismissal=!1,this.withoutHeader=!1,this.withoutBodyPadding=!1,this.disableScrollLock=!1,this.size="default",this.triggerElement=null,this.previouslyFocused=null,this.yieldingToHostModal=!1,this.hostModalObserver=null,this.yieldBox=null,this.handleDocumentKeyDown=o=>{this.yieldingToHostModal||o.key==="Escape"&&this.open&&nn(this)&&(o.preventDefault(),o.stopPropagation(),this.requestClose("escape"))},this.onHostModalPresenceChange=o=>{o?this.yieldToHostModal():this.restoreFromHostModal()},this.showing=!1,this.handleDialogCancel=o=>{o.preventDefault(),!this.dialogElement.classList.contains("hide")&&nn(this)&&this.requestClose("escape")},this.handleDialogClick=o=>{o.composedPath().some(i=>i instanceof Element&&i.matches('[data-dialog="close"], [data-dialog-close]'))&&(o.stopPropagation(),this.requestClose("close-button"))},this.handleDialogPointerDown=async o=>{if(o.target===this.dialogElement&&nn(this)){if(!this.disablePointerDismissal){this.requestClose("pointer-dismiss");return}await Ao(this.dialogElement,"pulse")}},this.onTriggerClick=o=>{o.preventDefault(),this.open=!0},this.onFooterSlotChange=()=>{this.requestUpdate()}}hasCustomHeaderSlot(){return this.querySelector(':scope > [slot="header"]')!==null}applyYieldPosition(t){const o=this.dialogElement;o.style.position="fixed",o.style.top=`${t.top}px`,o.style.left=`${t.left}px`,o.style.width=`${t.width}px`,o.style.height=`${t.height}px`,o.style.margin="0",o.style.maxHeight="none",o.style.zIndex="99",o.toggleAttribute("data-yielding",!0)}clearYieldPosition(){const t=this.dialogElement;t&&(t.style.position="",t.style.top="",t.style.left="",t.style.width="",t.style.height="",t.style.margin="",t.style.maxHeight="",t.style.zIndex="",t.removeAttribute("data-yielding"),this.yieldBox=null)}yieldToHostModal(){if(this.yieldingToHostModal||!this.open||!this.dialogElement?.open)return;const t=this.dialogElement.getBoundingClientRect();this.yieldBox={top:t.top,left:t.left,width:t.width,height:t.height},this.yieldingToHostModal=!0;try{this.dialogElement.close(),this.dialogElement.show(),this.applyYieldPosition(this.yieldBox)}catch{this.yieldingToHostModal=!1,this.clearYieldPosition()}}restoreFromHostModal(){if(this.yieldingToHostModal&&(this.yieldingToHostModal=!1,this.clearYieldPosition(),!(!this.open||!this.dialogElement)))try{this.dialogElement.open&&this.dialogElement.close(),this.dialogElement.showModal()}catch{}}firstUpdated(){this.open&&this.show()}disconnectedCallback(){this.disableScrollLock||ms(this),this.removeOpenListeners(),super.disconnectedCallback()}updated(t){super.updated(t),!(!t.has("open")||!this.hasUpdated)&&this.handleOpenChange()}handleOpenChange(){this.open&&!this.dialogElement.open?this.show():!this.open&&this.dialogElement.open&&(this.open=!0,this.requestClose("api"))}async show(t="api"){if(!(this.showing||this.dialogElement?.open)){this.showing=!0;try{const o=new yr;if(!this.dispatchEvent(o)){this.open=!1;return}this.addOpenListeners(),this.previouslyFocused=document.activeElement,this.open=!0,this.dialogElement.showModal(),this.disableScrollLock||W1(this),requestAnimationFrame(()=>{const i=this.querySelector("[autofocus]");if(i){(i.shadowRoot?.querySelector("input, textarea, select, button")??i).focus({preventScroll:!0});return}this.dialogElement.focus({preventScroll:!0})}),await Ao(this.dialogElement,"show"),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!0},bubbles:!0,composed:!0})),this.dispatchEvent(new kr)}finally{this.showing=!1}}}async hide(t="unknown"){await this.requestClose(t)}closeDialog(){this.requestClose("close-button")}async requestClose(t="unknown"){const o=new wr(typeof t=="string"?t:"close-button");if(!this.dispatchEvent(o)){this.open=!0,await Ao(this.dialogElement,"pulse");return}this.removeOpenListeners(),await Ao(this.dialogElement,"hide"),this.open=!1,this.dialogElement.close(),this.disableScrollLock||ms(this);const i=this.previouslyFocused;this.previouslyFocused=null,i?.isConnected&&window.setTimeout(()=>{i.focus({preventScroll:!0})},0),this.dispatchEvent(new xr),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!1},bubbles:!0,composed:!0}))}forceOverlayReset(){if(this.open=!1,this.yieldingToHostModal=!1,this.clearYieldPosition(),this.removeOpenListeners(),this.dialogElement?.open)try{this.dialogElement.close()}catch{}this.dialogElement?.classList.remove("hide","show","pulse"),this.disableScrollLock||ms(this)}addOpenListeners(){document.addEventListener("keydown",this.handleDocumentKeyDown),Id(this),this.hostModalObserver?.disconnect(),this.hostModalObserver=X1(this.onHostModalPresenceChange),this.onHostModalPresenceChange(Fs())}removeOpenListeners(){document.removeEventListener("keydown",this.handleDocumentKeyDown),gi(this),this.hostModalObserver?.disconnect(),this.hostModalObserver=null,this.yieldingToHostModal=!1,this.clearYieldPosition()}syncHasTriggerAttribute(){this.toggleAttribute("data-has-trigger",!!this.triggerElement)}onTriggerSlotChange(t){const[o]=t.target.assignedElements({flatten:!0});this.triggerElement&&this.triggerElement.removeEventListener("click",this.onTriggerClick),this.triggerElement=o??null,this.syncHasTriggerAttribute(),this.triggerElement&&this.triggerElement.addEventListener("click",this.onTriggerClick)}render(){const t=!this.hasCustomHeaderSlot()&&!this.withoutHeader&&!!this.label,o=t&&!this.withoutBodyPadding,i=this.querySelector(':scope > [slot="footer"]')!==null;return Y`
            <slot name="trigger" @slotchange=${this.onTriggerSlotChange}></slot>
            <dialog
                part="panel"
                class=${ke({dialog:!0,open:this.open,"dialog--wide":this.size==="wide"})}
                tabindex="-1"
                @cancel=${this.handleDialogCancel}
                @click=${this.handleDialogClick}
                @pointerdown=${this.handleDialogPointerDown}
            >
                <slot name="header">
                    ${t?Y`
                            <header part="header" class="header">
                                <h2 part="title" class="title">
                                    <slot name="label">${this.label}</slot>
                                </h2>
                                ${this.description?Y`
                                        <p part="description" class="description">
                                            <slot name="description">${this.description}</slot>
                                        </p>
                                    `:Y`<slot name="description" hidden></slot>`}
                                <button type="button" class="close" data-dialog="close" aria-label="Close">
                                    <span class="close-icon" aria-hidden="true">${kn(Z1)}</span>
                                </button>
                            </header>
                        `:j}
                </slot>
                <div
                    part="body"
                    class=${ke({body:!0,"body--padded":o})}
                >
                    <slot></slot>
                </div>
                ${i?Y`
                        <footer part="footer" class="footer">
                            <slot name="footer" @slotchange=${this.onFooterSlotChange}></slot>
                        </footer>
                    `:Y`<slot name="footer" @slotchange=${this.onFooterSlotChange} hidden></slot>`}
            </dialog>
        `}},Wo.styles=J1,Wo);k([S({type:Boolean,reflect:!0})],re.prototype,"open",void 0);k([S()],re.prototype,"label",void 0);k([S()],re.prototype,"description",void 0);k([S({attribute:"disable-pointer-dismissal",type:Boolean,reflect:!0})],re.prototype,"disablePointerDismissal",void 0);k([S({attribute:"without-header",type:Boolean,reflect:!0})],re.prototype,"withoutHeader",void 0);k([S({attribute:"without-body-padding",type:Boolean,reflect:!0})],re.prototype,"withoutBodyPadding",void 0);k([S({attribute:"disable-scroll-lock",type:Boolean,reflect:!0})],re.prototype,"disableScrollLock",void 0);k([S({reflect:!0})],re.prototype,"size",void 0);k([Wt("dialog")],re.prototype,"dialogElement",void 0);k([te()],re.prototype,"triggerElement",void 0);re=k([ee("pk-dialog")],re);var ye={default:lt`
        --pk-dropdown-item-padding-block: 8px;
        --pk-dropdown-item-padding-inline: 12px;
        --pk-dropdown-item-gap: 0.625rem;
        --pk-dropdown-item-font-size: var(--pk-font-size-base);
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 12px;
        --pk-dropdown-label-padding-inline: 12px;
        --pk-dropdown-label-font-size: 13px;
        --pk-dropdown-details-font-size: var(--pk-font-size-sm);
    `,xs:lt`
        --pk-dropdown-item-padding-block: 3px;
        --pk-dropdown-item-padding-inline: 8px;
        --pk-dropdown-item-gap: 0.375rem;
        --pk-dropdown-item-font-size: 12px;
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 10px;
        --pk-dropdown-label-padding-inline: 8px;
        --pk-dropdown-label-font-size: 11px;
        --pk-dropdown-details-font-size: 11px;
    `,sm:lt`
        --pk-dropdown-item-padding-block: 4px;
        --pk-dropdown-item-padding-inline: 10px;
        --pk-dropdown-item-gap: 0.4375rem;
        --pk-dropdown-item-font-size: 13px;
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 12px;
        --pk-dropdown-label-padding-inline: 10px;
        --pk-dropdown-label-font-size: 11px;
        --pk-dropdown-details-font-size: 12px;
    `,lg:lt`
        --pk-dropdown-item-padding-block: 10px;
        --pk-dropdown-item-padding-inline: 14px;
        --pk-dropdown-item-gap: 0.75rem;
        --pk-dropdown-item-font-size: 16px;
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 14px;
        --pk-dropdown-label-padding-inline: 14px;
        --pk-dropdown-label-font-size: 14px;
        --pk-dropdown-details-font-size: var(--pk-font-size-sm);
    `,xl:lt`
        --pk-dropdown-item-padding-block: 12px;
        --pk-dropdown-item-padding-inline: 16px;
        --pk-dropdown-item-gap: 0.75rem;
        --pk-dropdown-item-font-size: 18px;
        --pk-dropdown-item-line-height: 1.5;
        --pk-dropdown-item-icon-size: 16px;
        --pk-dropdown-label-padding-inline: 16px;
        --pk-dropdown-label-font-size: 15px;
        --pk-dropdown-details-font-size: var(--pk-font-size-base);
    `},Xd=lt`
    @layer pk-component {
        :host {
            ${ye.default}
        }

        :host([size='xs']) {
            ${ye.xs}
        }

        :host([size='sm']) {
            ${ye.sm}
        }

        :host([size='lg']) {
            ${ye.lg}
        }

        :host([size='xl']) {
            ${ye.xl}
        }
    }
`,Pr=lt`
    @layer pk-component {
        .panel[data-size='default'],
        .submenu-panel[data-size='default'] {
            ${ye.default}
        }

        .panel[data-size='xs'],
        .submenu-panel[data-size='xs'] {
            ${ye.xs}
        }

        .panel[data-size='sm'],
        .submenu-panel[data-size='sm'] {
            ${ye.sm}
        }

        .panel[data-size='lg'],
        .submenu-panel[data-size='lg'] {
            ${ye.lg}
        }

        .panel[data-size='xl'],
        .submenu-panel[data-size='xl'] {
            ${ye.xl}
        }
    }
`;lt`
    ${Xd}
    ${Pr}
`;var Q1=[x1,Pr,lt`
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
`],Ns,tg=Vi(pr),eg=Vi(fr),go,Et=(go=class extends Ee{constructor(...t){super(...t),this.value="",this.type="normal",this.radioGroup="",this.disabled=!1,this.destructive=!1,this.checked=!1,this.submenuOpen=!1,this.active=!1,this.submenuAnimated=!1,this.hasSlotController=new qi(this,"submenu","details","start","prefix"),this.handleMouseEnter=()=>{!this.hasSubmenu()||this.disabled||(this.notifyParentOfOpening(),this.submenuOpen=!0)},this.handleHostClick=o=>{this.disabled&&(o.preventDefault(),o.stopImmediatePropagation())}}connectedCallback(){super.connectedCallback(),this.syncRole(),this.syncSubmenuAria(),this.addEventListener("click",this.handleHostClick),this.addEventListener("mouseenter",this.handleMouseEnter)}disconnectedCallback(){this.removeEventListener("click",this.handleHostClick),this.removeEventListener("mouseenter",this.handleMouseEnter),this.closeSubmenu(),super.disconnectedCallback()}updated(t){(t.has("type")||t.has("checked"))&&this.syncRole(),(t.has("submenuOpen")||t.size===0)&&this.syncSubmenuAria(),t.has("submenuOpen")&&(this.submenuOpen?this.ensureSubmenuSurface():this.submenuAnimated=!1)}hasSubmenu(){return this.hasSlotController.test("submenu")}syncSubmenuAria(){const t=this.hasSubmenu();t?this.setAttribute("aria-haspopup","menu"):this.removeAttribute("aria-haspopup"),this.setAttribute("aria-expanded",t&&this.submenuOpen?"true":"false")}focusControl(){this.shadowRoot?.querySelector(".item")?.focus({preventScroll:!0})}focus(t){const o=this.shadowRoot?.querySelector(".item");if(o){o.focus(t);return}super.focus(t)}get submenuElement(){return this.submenuPanelElement??null}closeSubmenu(){this.submenuAnimated=!1,this.submenuOpen=!1}openSubmenu(){!this.hasSubmenu()||this.disabled||!this.isConnected||(this.notifyParentOfOpening(),this.submenuOpen=!0)}notifyParentOfOpening(){this.dispatchEvent(new CustomEvent("pk-submenu-open",{bubbles:!0,composed:!0,detail:{item:this}}));const t=this.parentElement;if(t)for(const o of t.children)o!==this&&o instanceof Ns&&o.getAttribute("slot")===this.getAttribute("slot")&&o.submenuOpen&&(o.submenuOpen=!1)}ensureSubmenuSurface(){!this.hasSubmenu()||this.disabled||(this.submenuAnimated=!0,this.updateComplete.then(()=>{!this.submenuOpen||!this.submenuPanelElement||(this.submenuPanelElement.hidden=!1,xn(this.submenuPanelElement,"right-start"),Sr(this.submenuPopupElement,"right-start").then(t=>{xn(this.submenuPanelElement,t)}))}))}syncRole(){if(this.type==="checkbox"){this.setAttribute("role","menuitemcheckbox"),this.setAttribute("aria-checked",this.checked?"true":"false");return}if(this.type==="radio"){this.setAttribute("role","menuitemradio"),this.setAttribute("aria-checked",this.checked?"true":"false");return}this.setAttribute("role","menuitem"),this.removeAttribute("aria-checked")}handleClick(t){if(this.disabled){t.preventDefault(),t.stopImmediatePropagation();return}this.hasSubmenu()&&(t.preventDefault(),this.openSubmenu())}render(){const t=this.hasSubmenu(),o=this.type==="checkbox"||this.type==="radio",i=this.hasSlotController.test("start")||this.hasSlotController.test("prefix");return Y`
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
                ${o?Y`<span class="check" aria-hidden="true">${kn(tg)}</span>`:j}
                ${t?Y`<span class="submenu-icon" aria-hidden="true">${kn(eg)}</span>`:j}
            </button>
            ${t?Y`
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
                        data-size=${og(this)}
                        ?hidden=${!this.submenuOpen}
                        data-open=${this.submenuAnimated?"":j}
                        aria-orientation="vertical"
                    >
                        <slot name="submenu"></slot>
                    </div>
                </pk-popup>
            `:j}
        `}},Ns=go,go.styles=Q1,go);k([S()],Et.prototype,"value",void 0);k([S({reflect:!0})],Et.prototype,"type",void 0);k([S({attribute:"radio-group"})],Et.prototype,"radioGroup",void 0);k([S({type:Boolean,reflect:!0})],Et.prototype,"disabled",void 0);k([S({type:Boolean,reflect:!0})],Et.prototype,"destructive",void 0);k([S({type:Boolean,reflect:!0})],Et.prototype,"checked",void 0);k([S({attribute:"submenu-open",type:Boolean,reflect:!0})],Et.prototype,"submenuOpen",void 0);k([S({type:Boolean})],Et.prototype,"active",void 0);k([te()],Et.prototype,"submenuAnimated",void 0);k([Wt(".submenu-panel")],Et.prototype,"submenuPanelElement",void 0);k([Wt("pk-popup")],Et.prototype,"submenuPopupElement",void 0);Et=Ns=k([ee("pk-dropdown-item")],Et);function og(e){const t=e.parentElement?.getAttribute("data-size");if(t==="xs"||t==="sm"||t==="default"||t==="lg"||t==="xl")return t;const o=e.closest("pk-dropdown-menu")?.getAttribute("size");return o==="xs"||o==="sm"||o==="lg"||o==="xl"?o:"default"}var ig=[ur(),Xd,Pr,lt`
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
    `],So=new Set,Go,ae=(Go=class extends Ee{constructor(...t){super(...t),this.open=!1,this.size="default",this.placement="bottom-start",this.sideOffset=4,this.distance=4,this.skidding=0,this.for="",this.userTypedQuery="",this.userTypedTimeout=0,this.openSubmenuStack=[],this.openedByKeyboard=!1,this.triggerElement=null,this.handleMenuClick=o=>{const i=this.resolveMenuItem(o);if(!(!i||i.disabled)){if(i.hasSubmenu()){i.submenuOpen||(this.closeSiblingSubmenus(i),this.addToSubmenuStack(i),i.openSubmenu()),o.stopPropagation();return}this.makeSelection(i)}},this.handleSubmenuOpening=o=>{const i=o.detail?.item;i instanceof Et&&(this.closeSiblingSubmenus(i),this.addToSubmenuStack(i))},this.handleGlobalMouseMove=o=>{const i=this.getCurrentSubmenuItem();if(!i?.submenuOpen||!i.submenuElement)return;const n=i.submenuElement,s=o.composedPath(),r=i.matches(":hover"),a=!!n.matches(":hover"),l=r||s.some(u=>u===i),d=a||s.some(u=>u instanceof HTMLElement&&u.closest('[part="submenu"]')===n);!l&&!d&&window.setTimeout(()=>{!r&&!a&&(i.submenuOpen=!1)},100)},this.handleTriggerClick=o=>{const i=this.getTrigger();!i||!o.composedPath().includes(i)||(o.preventDefault(),o.stopPropagation(),this.openedByKeyboard=!1,this.open=!this.open)},this.handleExternalTriggerClick=o=>{o.preventDefault(),o.stopPropagation(),this.openedByKeyboard=!1,this.open=!this.open},this.handleTriggerKeyDown=o=>{const i=this.getTrigger();!i||!o.composedPath().includes(i)||this.open||(o.key==="ArrowDown"||o.key==="ArrowUp")&&(o.preventDefault(),o.stopPropagation(),this.openedByKeyboard=!0,this.open=!0)},this.handleDocumentKeyDown=o=>{const i=this.isRtl();if(o.key==="Escape"&&this.open&&nn(this)){o.preventDefault(),o.stopPropagation(),this.open=!1,this.getTrigger()?.focus({preventScroll:!0});return}if(!this.open)return;const n=[...Ld()].find(c=>c.localName==="pk-dropdown-item"),s=n?.localName==="pk-dropdown-item",r=this.getCurrentSubmenuItem(),a=!!r;let l,d,u;a&&r?(l=this.getSubmenuItems(r),d=l.find(c=>c.active||c===n),u=d?l.indexOf(d):-1):(l=this.getItems(),d=l.find(c=>c.active||c===n),u=d?l.indexOf(d):-1);let p;if(o.key==="ArrowUp"&&(o.preventDefault(),o.stopPropagation(),p=u>0?l[u-1]:l[l.length-1]),o.key==="ArrowDown"&&(o.preventDefault(),o.stopPropagation(),p=u!==-1&&u<l.length-1?l[u+1]:l[0]),o.key===(i?"ArrowLeft":"ArrowRight")&&s&&d&&d.hasSubmenu()){o.preventDefault(),o.stopPropagation(),this.closeSiblingSubmenus(d),d.openSubmenu(),this.addToSubmenuStack(d),window.setTimeout(()=>{const c=this.getSubmenuItems(d);c.length>0&&this.setActiveItem(c,c[0])},0);return}if(o.key===(i?"ArrowRight":"ArrowLeft")&&a){o.preventDefault(),o.stopPropagation();const c=this.removeFromSubmenuStack();c&&(c.submenuOpen=!1,window.setTimeout(()=>{c.focus({preventScroll:!0}),c.active=!0,(c.slot==="submenu"&&c.parentElement instanceof Et?this.getSubmenuItems(c.parentElement):this.getItems()).forEach(m=>{m!==c&&(m.active=!1)})},0));return}if((o.key==="Home"||o.key==="End")&&(o.preventDefault(),o.stopPropagation(),p=o.key==="Home"?l[0]:l[l.length-1]),o.key==="Tab"){this.open=!1;return}if(o.key.length===1&&!(o.metaKey||o.ctrlKey||o.altKey)&&!(o.key===" "&&this.userTypedQuery==="")){window.clearTimeout(this.userTypedTimeout),this.userTypedTimeout=window.setTimeout(()=>{this.userTypedQuery=""},1e3),this.userTypedQuery+=o.key;const c=this.userTypedQuery.trim().toLowerCase();p=l.find(m=>(m.textContent||"").trim().toLowerCase().startsWith(c))}if(p){o.preventDefault(),o.stopPropagation(),this.setActiveItem(l,p);return}(o.key==="Enter"||o.key===" "&&this.userTypedQuery==="")&&s&&d&&(o.preventDefault(),o.stopPropagation(),d.hasSubmenu()?(this.closeSiblingSubmenus(d),d.openSubmenu(),this.addToSubmenuStack(d),window.setTimeout(()=>{const c=this.getSubmenuItems(d);c.length>0&&this.setActiveItem(c,c[0])},0)):this.makeSelection(d))},this.handleDocumentPointerDown=o=>{const i=o.composedPath(),n=this.getTrigger();i.some(s=>s===this||s===n)||(this.open=!1)}}get panelElement(){return this.menuElement??null}get popup(){return this.popupElement??null}connectedCallback(){super.connectedCallback(),this.addEventListener("click",this.handleTriggerClick,!0),this.addEventListener("keydown",this.handleTriggerKeyDown)}firstUpdated(){const t=()=>{if(this.for){this.resolveExternalTrigger();return}this.syncSlottedTrigger()};queueMicrotask(t),requestAnimationFrame(t)}disconnectedCallback(){window.clearTimeout(this.userTypedTimeout),this.removeEventListener("click",this.handleTriggerClick,!0),this.removeEventListener("keydown",this.handleTriggerKeyDown),this.unbindTrigger(this.triggerElement),this.triggerElement=null,this.closeAllSubmenus(),this.popupElement&&(this.popupElement.active=!1),this.menuElement?.classList.remove("show","hide"),document.removeEventListener("keydown",this.handleDocumentKeyDown),document.removeEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.removeEventListener("mousemove",this.handleGlobalMouseMove),gi(this),So.delete(this),super.disconnectedCallback()}async updated(t){if(super.updated(t),t.has("for")&&this.resolveExternalTrigger(),t.has("open")&&this.syncTriggerExpanded(),!t.has("open"))return;const o=t.get("open");o!==this.open&&(o===void 0&&this.open===!1||(this.open?await this.showMenu():(this.closeAllSubmenus(),await this.hideMenu("unknown"))))}getItems(t=!1){const o=(this.defaultSlot?.assignedElements({flatten:!0})??[]).filter(i=>i.localName==="pk-dropdown-item");return t?o:o.filter(i=>!i.disabled)}getSubmenuItems(t,o=!1){const i=(t.shadowRoot?.querySelector('slot[name="submenu"]')?.assignedElements({flatten:!0})??[...t.children].filter(n=>n.getAttribute("slot")==="submenu")).filter(n=>n.localName==="pk-dropdown-item");return o?i:i.filter(n=>!n.disabled)}getTrigger(){return this.for?No(this,this.for)??this.triggerElement:this.querySelector('[slot="trigger"]')??this.triggerElement}getAnchor(){return this.getTrigger()??""}resolveExternalTrigger(){this.unbindTrigger(this.triggerElement),this.triggerElement=this.for?No(this,this.for):null,this.bindTrigger(this.triggerElement),this.requestUpdate()}onTriggerSlotChange(t){if(this.for)return;const[o]=t.target.assignedElements({flatten:!0});this.unbindTrigger(this.triggerElement),this.triggerElement=o??null,this.bindTrigger(this.triggerElement),this.requestUpdate()}syncSlottedTrigger(){const t=this.renderRoot.querySelector('slot[name="trigger"]');t&&this.onTriggerSlotChange({target:t})}bindTrigger(t){t&&(t.setAttribute("aria-haspopup","menu"),this.for&&(t.addEventListener("click",this.handleExternalTriggerClick),t.addEventListener("keydown",this.handleTriggerKeyDown)),this.syncTriggerExpanded())}unbindTrigger(t){t?.removeEventListener("click",this.handleExternalTriggerClick),t?.removeEventListener("keydown",this.handleTriggerKeyDown)}syncTriggerExpanded(){this.getTrigger()?.setAttribute("aria-expanded",this.open?"true":"false")}closeAfterSelect(t="api"){this.open=!1}makeSelection(t){const o=this.getTrigger();if(t.disabled)return;t.type==="checkbox"&&(t.checked=!t.checked),t.type==="radio"&&!t.checked&&(t.checked=!0);const i={value:t.value,type:t.type,checked:t.checked,radioGroup:t.radioGroup};t.dispatchEvent(new CustomEvent("pk-select",{detail:i,bubbles:!1,composed:!1,cancelable:!0}));const n=new CustomEvent("pk-select",{detail:i,bubbles:!0,composed:!0,cancelable:!0});this.dispatchEvent(n),n.defaultPrevented||(this.open=!1,o?.focus({preventScroll:!0}))}resolveMenuItem(t){const o=t.target;if(o instanceof Et)return o;if(o instanceof Element){const i=o.closest("pk-dropdown-item");if(i instanceof Et)return i}return t.composedPath().find(i=>i instanceof Et)??null}whenClosed(){return this.open?new Promise(t=>{this.addEventListener("pk-after-hide",()=>{this.popupElement.stop().then(()=>t())},{once:!0})}):this.popupElement?.active?this.popupElement.stop():Promise.resolve()}forceDismissCleanup(){this.open=!1,this.popupElement.active=!1,this.menuElement?.classList.remove("show","hide"),this.closeAllSubmenus(),document.removeEventListener("keydown",this.handleDocumentKeyDown),document.removeEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.removeEventListener("mousemove",this.handleGlobalMouseMove),gi(this),So.delete(this)}isRtl(){return getComputedStyle(this).direction==="rtl"}addToSubmenuStack(t){const o=this.openSubmenuStack.indexOf(t);o!==-1?this.openSubmenuStack=this.openSubmenuStack.slice(0,o+1):this.openSubmenuStack.push(t)}removeFromSubmenuStack(){return this.openSubmenuStack.pop()}getCurrentSubmenuItem(){return this.openSubmenuStack.length>0?this.openSubmenuStack[this.openSubmenuStack.length-1]:void 0}closeAllSubmenus(){this.getItems(!0).forEach(t=>{t.submenuOpen=!1,t.active=!1}),this.openSubmenuStack=[]}closeSiblingSubmenus(t){const o=t.closest('pk-dropdown-item:not([slot="submenu"])');(o instanceof Et?this.getSubmenuItems(o,!0):this.getItems(!0)).forEach(i=>{i!==t&&i.submenuOpen&&(i.submenuOpen=!1)}),this.openSubmenuStack.includes(t)||this.openSubmenuStack.push(t)}setActiveItem(t,o){t.forEach(i=>{i.active=i===o,i===o?i.setAttribute("data-highlighted",""):i.removeAttribute("data-highlighted")}),o.focus({preventScroll:!0}),o.scrollIntoView({block:"nearest"})}async showMenu(){if(!this.popupElement||!this.menuElement)return;this.for&&!this.triggerElement?.isConnected&&this.resolveExternalTrigger();const t=new yr;if(!this.dispatchEvent(t)){this.open=!1;return}if(this.popupElement.active&&(this.popupElement.active=!1,this.menuElement.classList.remove("show","hide"),await this.updateComplete),So.forEach(i=>{i!==this&&(i.open=!1)}),this.popupElement.active=!0,this.open=!0,So.add(this),Id(this),document.addEventListener("keydown",this.handleDocumentKeyDown),document.addEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.addEventListener("mousemove",this.handleGlobalMouseMove),await this.updateComplete,await Sr(this.popupElement,this.placement,100,{requireEvent:!0}),!this.open){this.popupElement.active=!1,So.delete(this),gi(this),document.removeEventListener("keydown",this.handleDocumentKeyDown),document.removeEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.removeEventListener("mousemove",this.handleGlobalMouseMove);return}this.menuElement.classList.remove("hide"),await Ao(this.menuElement,"show");const o=this.getItems();o.length>0&&(this.openedByKeyboard?this.setActiveItem(o,o[0]):(o.forEach(i=>{i.active=!1,i.removeAttribute("data-highlighted")}),this.menuElement.focus({preventScroll:!0}))),this.openedByKeyboard=!1,this.dispatchEvent(new kr),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!0},bubbles:!0,composed:!0}))}async hideMenu(t){if(!this.popupElement||!this.menuElement)return;const o=new wr(t);if(!this.dispatchEvent(o)){this.open=!0;return}this.open=!1,So.delete(this),gi(this),document.removeEventListener("keydown",this.handleDocumentKeyDown),document.removeEventListener("pointerdown",this.handleDocumentPointerDown,!0),document.removeEventListener("mousemove",this.handleGlobalMouseMove),this.userTypedQuery="",window.clearTimeout(this.userTypedTimeout),this.getItems(!0).forEach(i=>{i.active=!1,i.removeAttribute("data-highlighted")}),this.menuElement.classList.remove("show"),await Ao(this.menuElement,"hide"),this.popupElement.active=!1,this.dispatchEvent(new xr),this.dispatchEvent(new CustomEvent("pk-open-change",{detail:{open:!1},bubbles:!0,composed:!0}))}render(){const t=this.hasUpdated?this.popupElement?.active:this.open;return Y`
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
        `}},Go.styles=ig,Go);k([S({type:Boolean,reflect:!0})],ae.prototype,"open",void 0);k([S({reflect:!0})],ae.prototype,"size",void 0);k([S({reflect:!0})],ae.prototype,"placement",void 0);k([S({attribute:"side-offset",type:Number})],ae.prototype,"sideOffset",void 0);k([S({type:Number})],ae.prototype,"distance",void 0);k([S({type:Number})],ae.prototype,"skidding",void 0);k([S({reflect:!0})],ae.prototype,"for",void 0);k([Wt("slot:not([name])")],ae.prototype,"defaultSlot",void 0);k([Wt("#menu")],ae.prototype,"menuElement",void 0);k([Wt("pk-popup")],ae.prototype,"popupElement",void 0);ae=k([ee("pk-dropdown-menu")],ae);var Yo,Da=(Yo=class extends Ee{connectedCallback(){super.connectedCallback(),this.setAttribute("role","separator")}render(){return Y`<hr part="base" />`}},Yo.styles=lt`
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
    `,Yo);Da=k([ee("pk-dropdown-separator")],Da);var ng=Ui({name:"PkDialog",tagName:"pk-dialog"}),sg=lt`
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
`,Xo,Fa=(Xo=class extends Ee{connectedCallback(){super.connectedCallback(),this.setAttribute("role","presentation")}render(){return Y`
            <div part="label" class="label">
                <slot></slot>
            </div>
        `}},Xo.styles=sg,Xo);Fa=k([ee("pk-dropdown-label")],Fa);var Jn=Sh({DropdownMenu:"pk-dropdown-menu",DropdownItem:"pk-dropdown-item",DropdownLabel:"pk-dropdown-label",DropdownSeparator:"pk-dropdown-separator"}),rg=Jn.DropdownMenu,ag=Jn.DropdownItem;Jn.DropdownLabel;Jn.DropdownSeparator;var Vt=je({name:"PkCheckbox",inheritAttrs:!1,props:{checked:{type:Boolean,default:!1},indeterminate:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},required:{type:Boolean,default:!1},name:{type:String,default:void 0},value:{type:String,default:"on"},dataState:{type:String,default:void 0}},emits:{"update:checked":e=>typeof e=="boolean"},setup(e,{attrs:t,slots:o,emit:i}){const n=s=>{const r=t.onPkChange;r?.(s),i("update:checked",Yd(s))};return()=>mo("pk-checkbox",{...t,checked:e.checked,indeterminate:e.indeterminate||void 0,disabled:e.disabled||void 0,invalid:e.invalid||void 0,required:e.required||void 0,...e.name?{name:e.name}:{},checkboxValue:e.value,...e.dataState?{"data-state":e.dataState}:{},onPkChange:n},Nn(o))}}),Na=je({name:"PkButton",inheritAttrs:!1,props:{variant:{type:String,default:"default"},size:{type:String,default:"default"},loading:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},type:{type:String,default:"button"},spinnerVariant:{type:String,default:void 0},spinnerTone:{type:String,default:void 0},dataState:{type:String,default:void 0},withCaret:{type:Boolean,default:!1},groupTrigger:{type:Boolean,default:!1}},setup(e,{attrs:t,slots:o}){return()=>mo("pk-button",{...t,variant:e.variant,size:e.size,loading:e.loading||void 0,disabled:e.disabled||void 0,type:e.type,...e.spinnerVariant?{"spinner-variant":e.spinnerVariant}:{},...e.spinnerTone?{"spinner-tone":e.spinnerTone}:{},...e.dataState?{"data-state":e.dataState}:{},...e.withCaret?{"with-caret":""}:{},...e.groupTrigger?{"group-trigger":""}:{}},Nn(o))}}),lg={"pk-spinner":"components/spinner/spinner.js","pk-icon":"components/icon/icon.js","pk-button":"components/button/button.js","pk-checkbox":"components/checkbox/checkbox.js","pk-checkbox-select":"components/checkbox-select/checkbox-select.js","pk-color-input":"components/color-input/color-input.js","pk-code-editor":"components/code-editor/code-editor.js","pk-input":"components/input/input.js","pk-input-group":"components/input-group/input-group.js","pk-input-group-addon":"components/input-group/input-group-addon.js","pk-input-group-button":"components/input-group/input-group-button.js","pk-input-group-input":"components/input-group/input-group-input.js","pk-input-group-text":"components/input-group/input-group-text.js","pk-input-group-textarea":"components/input-group/input-group-textarea.js","pk-textarea":"components/textarea/textarea.js","pk-tiptap-editor":"components/tiptap/tiptap-editor.js","pk-tiptap-input":"components/tiptap/tiptap-input.js","pk-tiptap-content":"components/tiptap/tiptap-content.js","pk-field":"components/field/field.js","pk-separator":"components/separator/separator.js","pk-status":"components/status/status.js","pk-toggle":"components/toggle/toggle.js","pk-toggle-group":"components/toggle-group/toggle-group.js","pk-lightswitch":"components/lightswitch/lightswitch.js","pk-button-group":"components/button-group/button-group.js","pk-button-group-separator":"components/button-group/button-group-separator.js","pk-button-group-text":"components/button-group/button-group-text.js","pk-dialog":"components/dialog/dialog.js","pk-popup":"components/popup/popup.js","pk-dropdown-label":"components/dropdown-menu/dropdown-label.js","pk-dropdown-item":"components/dropdown-menu/dropdown-item.js","pk-dropdown-separator":"components/dropdown-menu/dropdown-separator.js","pk-dropdown-menu":"components/dropdown-menu/dropdown-menu.js","pk-popover":"components/popover/popover.js","pk-tooltip":"components/tooltip/tooltip.js","pk-radio":"components/radio-group/radio.js","pk-radio-group":"components/radio-group/radio-group.js","pk-tab":"components/tabs/tab.js","pk-tab-heading":"components/tabs/tab-heading.js","pk-tab-panel":"components/tabs/tab-panel.js","pk-tabs":"components/tabs/tabs.js","pk-scroll-area":"components/scroll-area/scroll-area.js","pk-option":"components/select/option.js","pk-option-group":"components/select/option-group.js","pk-select":"components/select/select.js","pk-calendar":"components/calendar/calendar.js","pk-date-picker":"components/date-picker/date-picker.js","pk-combobox":"components/combobox/combobox.js","pk-time-picker":"components/time-picker/time-picker.js","pk-copy-button":"components/copy-button/copy-button.js","pk-connect":"components/connect/connect.js","pk-connect-oauth":"components/connect/connect-oauth.js","pk-editable-table":"components/editable-table/editable-table.js"},cg={"components/spinner/spinner":"src/components/spinner/pk-spinner.ts","components/icon/icon":"src/components/icon/pk-icon-loader.ts","components/button/button":"src/components/button/pk-button.ts","components/checkbox/checkbox":"src/components/checkbox/pk-checkbox.ts","components/checkbox-select/checkbox-select":"src/components/checkbox-select/pk-checkbox-select.ts","components/color-input/color-input":"src/components/color-input/pk-color-input.ts","components/code-editor/code-editor":"src/components/code-editor/pk-code-editor.ts","components/input/input":"src/components/input/pk-input.ts","components/input-group/input-group":"src/components/input-group/pk-input-group.ts","components/input-group/input-group-addon":"src/components/input-group/pk-input-group-addon.ts","components/input-group/input-group-button":"src/components/input-group/pk-input-group-button.ts","components/input-group/input-group-input":"src/components/input-group/pk-input-group-input.ts","components/input-group/input-group-text":"src/components/input-group/pk-input-group-text.ts","components/input-group/input-group-textarea":"src/components/input-group/pk-input-group-textarea.ts","components/textarea/textarea":"src/components/textarea/pk-textarea.ts","components/tiptap/tiptap-editor":"src/components/tiptap/pk-tiptap-editor.ts","components/tiptap/tiptap-input":"src/components/tiptap/pk-tiptap-input.ts","components/tiptap/tiptap-content":"src/components/tiptap/pk-tiptap-content.ts","components/field/field":"src/components/field/pk-field.ts","components/separator/separator":"src/components/separator/pk-separator.ts","components/status/status":"src/components/status/pk-status.ts","components/toggle/toggle":"src/components/toggle/pk-toggle.ts","components/toggle-group/toggle-group":"src/components/toggle-group/pk-toggle-group.ts","components/lightswitch/lightswitch":"src/components/lightswitch/pk-lightswitch.ts","components/button-group/button-group":"src/components/button-group/pk-button-group.ts","components/button-group/button-group-separator":"src/components/button-group/pk-button-group-separator.ts","components/button-group/button-group-text":"src/components/button-group/pk-button-group-text.ts","components/dialog/dialog":"src/components/dialog/pk-dialog.ts","components/popup/popup":"src/components/popup/pk-popup.ts","components/dropdown-menu/dropdown-label":"src/components/dropdown-menu/pk-dropdown-label.ts","components/dropdown-menu/dropdown-item":"src/components/dropdown-menu/pk-dropdown-item.ts","components/dropdown-menu/dropdown-separator":"src/components/dropdown-menu/pk-dropdown-separator.ts","components/dropdown-menu/dropdown-menu":"src/components/dropdown-menu/pk-dropdown-menu.ts","components/popover/popover":"src/components/popover/pk-popover.ts","components/tooltip/tooltip":"src/components/tooltip/pk-tooltip.ts","components/radio-group/radio":"src/components/radio-group/pk-radio.ts","components/radio-group/radio-group":"src/components/radio-group/pk-radio-group.ts","components/tabs/tab":"src/components/tabs/pk-tab.ts","components/tabs/tab-heading":"src/components/tabs/pk-tab-heading.ts","components/tabs/tab-panel":"src/components/tabs/pk-tab-panel.ts","components/tabs/tabs":"src/components/tabs/pk-tabs.ts","components/scroll-area/scroll-area":"src/components/scroll-area/pk-scroll-area.ts","components/select/option":"src/components/select/pk-option.ts","components/select/option-group":"src/components/select/pk-option-group.ts","components/select/select":"src/components/select/pk-select.ts","components/calendar/calendar":"src/components/calendar/pk-calendar.ts","components/date-picker/date-picker":"src/components/date-picker/pk-date-picker.ts","components/combobox/combobox":"src/components/combobox/pk-combobox.ts","components/time-picker/time-picker":"src/components/time-picker/pk-time-picker.ts","components/copy-button/copy-button":"src/components/copy-button/pk-copy-button.ts","components/connect/connect":"src/components/connect/pk-connect.ts","components/connect/connect-oauth":"src/components/connect/pk-connect-oauth.ts","components/editable-table/editable-table":"src/components/editable-table/pk-editable-table.ts"},dg={"src/components/icon/pk-icon-loader.ts":"src/components/icon/pk-icon.ts"},ug=Object.fromEntries(Object.values(cg).map(e=>{const t=dg[e]??e;return[t.replace(/^src\//,"").replace(/\.ts$/,""),t]}));Object.fromEntries(Object.keys(ug).map(e=>[e.split("/").pop(),`${e}.js`]));var pg=e=>{e.trim()},hg=e=>{const t=(e||[]).map(o=>o.trim()).filter(Boolean);t.length>0},fg=e=>{e.shadowRootSelectors&&hg(e.shadowRootSelectors)},js="";function ja(e){js=e}function gg(e=""){if(!js){const t=document.querySelector("[data-plugin-kit]");if(t?.hasAttribute("data-plugin-kit")){const o=new URL(t.getAttribute("data-plugin-kit")??"",window.location.href).pathname;ja(o)}else{const o=[...document.getElementsByTagName("script")].find(i=>i.src.endsWith("plugin-kit.js")||i.src.endsWith("plugin-kit.loader.js"));o&&ja(String(o.getAttribute("src")).split("/").slice(0,-1).join("/"))}}return js.replace(/\/$/,"")+(e?`/${e.replace(/^\//,"")}`:"")}var vs="pk-",mg="pk-discovery-complete";new MutationObserver(e=>{for(const{addedNodes:t}of e)for(const o of t)o.nodeType===Node.ELEMENT_NODE&&vg(o)});async function vg(e=document){const t=e instanceof Element?e.tagName.toLowerCase():"",o=t.startsWith(vs),i=[...e.querySelectorAll(":not(:defined)")].map(l=>l.tagName.toLowerCase()).filter(l=>l.startsWith(vs));o&&!customElements.get(t)&&i.push(t);const n=e.querySelectorAll("[data-pk-preload]"),s=e instanceof Element&&e.hasAttribute("data-pk-preload")?[e,...n]:n;for(const l of s)i.push(...l.getAttribute("data-pk-preload").split(/\s+/).filter(d=>d.startsWith(vs)));const r=[...new Set(i)],a=await Promise.allSettled(r.map(l=>bg(l)));for(const l of a)l.status==="rejected"&&console.warn(l.reason);await new Promise(requestAnimationFrame),e.dispatchEvent(new CustomEvent(mg,{bubbles:!1,cancelable:!1,composed:!0}))}function bg(e){if(customElements.get(e))return Promise.resolve();const t=lg[e];return t?import(gg(t)).then(()=>{}):Promise.reject(new Error(`Unable to autoload <${e}> — no module path registered`))}var yg=Object.create,Jd=Object.defineProperty,kg=Object.getOwnPropertyDescriptor,wg=Object.getOwnPropertyNames,xg=Object.getPrototypeOf,_g=Object.prototype.hasOwnProperty,kt=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t),e=null),t.exports),Sg=(e,t,o,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(var n=wg(t),s=0,r=n.length,a;s<r;s++)a=n[s],!_g.call(e,a)&&a!==o&&Jd(e,a,{get:(l=>t[l]).bind(null,a),enumerable:!(i=kg(t,a))||i.enumerable});return e},Eg=(e,t,o)=>(o=e!=null?yg(xg(e)):{},Sg(Jd(o,"default",{value:e,enumerable:!0}),e)),wo=kt(((e,t)=>{function o(i){return i&&i.__esModule?i:{default:i}}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),Zd=kt(((e,t)=>{function o(i){"@babel/helpers - typeof";return t.exports=o=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(n){return typeof n}:function(n){return n&&typeof Symbol=="function"&&n.constructor===Symbol&&n!==Symbol.prototype?"symbol":typeof n},t.exports.__esModule=!0,t.exports.default=t.exports,o(i)}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),Cg=kt(((e,t)=>{var o=Zd().default;function i(n,s){if(o(n)!="object"||!n)return n;var r=n[Symbol.toPrimitive];if(r!==void 0){var a=r.call(n,s||"default");if(o(a)!="object")return a;throw new TypeError("@@toPrimitive must return a primitive value.")}return(s==="string"?String:Number)(n)}t.exports=i,t.exports.__esModule=!0,t.exports.default=t.exports})),Qd=kt(((e,t)=>{var o=Zd().default,i=Cg();function n(s){var r=i(s,"string");return o(r)=="symbol"?r:r+""}t.exports=n,t.exports.__esModule=!0,t.exports.default=t.exports})),Ag=kt(((e,t)=>{var o=Qd();function i(n,s,r){return(s=o(s))in n?Object.defineProperty(n,s,{value:r,enumerable:!0,configurable:!0,writable:!0}):n[s]=r,n}t.exports=i,t.exports.__esModule=!0,t.exports.default=t.exports})),ni=kt(((e,t)=>{function o(i,n){if(!(i instanceof n))throw new TypeError("Cannot call a class as a function")}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),si=kt(((e,t)=>{var o=Qd();function i(s,r){for(var a=0;a<r.length;a++){var l=r[a];l.enumerable=l.enumerable||!1,l.configurable=!0,"value"in l&&(l.writable=!0),Object.defineProperty(s,o(l.key),l)}}function n(s,r,a){return r&&i(s.prototype,r),a&&i(s,a),Object.defineProperty(s,"prototype",{writable:!1}),s}t.exports=n,t.exports.__esModule=!0,t.exports.default=t.exports})),tu=kt(((e,t)=>{function o(i,n){(n==null||n>i.length)&&(n=i.length);for(var s=0,r=Array(n);s<n;s++)r[s]=i[s];return r}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),$g=kt(((e,t)=>{var o=tu();function i(n){if(Array.isArray(n))return o(n)}t.exports=i,t.exports.__esModule=!0,t.exports.default=t.exports})),Tg=kt(((e,t)=>{function o(i){if(typeof Symbol<"u"&&i[Symbol.iterator]!=null||i["@@iterator"]!=null)return Array.from(i)}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),zg=kt(((e,t)=>{var o=tu();function i(n,s){if(n){if(typeof n=="string")return o(n,s);var r={}.toString.call(n).slice(8,-1);return r==="Object"&&n.constructor&&(r=n.constructor.name),r==="Map"||r==="Set"?Array.from(n):r==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?o(n,s):void 0}}t.exports=i,t.exports.__esModule=!0,t.exports.default=t.exports})),Pg=kt(((e,t)=>{function o(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}t.exports=o,t.exports.__esModule=!0,t.exports.default=t.exports})),Mg=kt(((e,t)=>{var o=$g(),i=Tg(),n=zg(),s=Pg();function r(a){return o(a)||i(a)||n(a)||s()}t.exports=r,t.exports.__esModule=!0,t.exports.default=t.exports})),Lg=kt((e=>{var t=wo()(Mg()),o={functions:"Jexl Function",transforms:"Transform"};e.ArrayLiteral=function(i){return this.evalArray(i.value)},e.BinaryExpression=function(i){var n=this,s=this._grammar.elements[i.operator];if(s.evalOnDemand){var r=function(l){return{eval:function(){return n.eval(l)}}};return s.evalOnDemand(r(i.left),r(i.right))}return this.Promise.all([this.eval(i.left),this.eval(i.right)]).then(function(a){return s.eval(a[0],a[1])})},e.ConditionalExpression=function(i){var n=this;return this.eval(i.test).then(function(s){return s?i.consequent?n.eval(i.consequent):s:n.eval(i.alternate)})},e.FilterExpression=function(i){var n=this;return this.eval(i.subject).then(function(s){return i.relative?n._filterRelative(s,i.expr):n._filterStatic(s,i.expr)})},e.Identifier=function(i){return i.from?this.eval(i.from).then(function(n){if(n!=null)return Array.isArray(n)&&(n=n[0]),n[i.value]}):i.relative?this._relContext[i.value]:this._context[i.value]},e.Literal=function(i){return i.value},e.ObjectLiteral=function(i){return this.evalMap(i.value)},e.FunctionCall=function(i){var n=o[i.pool];if(!n)throw new Error("Corrupt AST: Pool '".concat(i.pool,"' not found"));var s=this._grammar[i.pool][i.name];if(!s)throw new Error("".concat(n," ").concat(i.name," is not defined."));return this.evalArray(i.args||[]).then(function(r){return s.apply(void 0,(0,t.default)(r))})},e.UnaryExpression=function(i){var n=this;return this.eval(i.right).then(function(s){return n._grammar.elements[i.operator].eval(s)})}})),Og=kt(((e,t)=>{var o=wo(),i=o(ni()),n=o(si()),s=Lg();t.exports=(function(){function r(a,l,d){var u=arguments.length>3&&arguments[3]!==void 0?arguments[3]:Promise;(0,i.default)(this,r),this._grammar=a,this._context=l||{},this._relContext=d||this._context,this.Promise=u}return(0,n.default)(r,[{key:"eval",value:function(l){var d=this;return this.Promise.resolve().then(function(){return s[l.type].call(d,l)})}},{key:"evalArray",value:function(l){var d=this;return this.Promise.all(l.map(function(u){return d.eval(u)}))}},{key:"evalMap",value:function(l){var d=this,u=Object.keys(l),p={},c=u.map(function(m){return d.eval(l[m])});return this.Promise.all(c).then(function(m){return m.forEach(function(v,x){p[u[x]]=v}),p})}},{key:"_filterRelative",value:function(l,d){var u=this,p=[];return Array.isArray(l)||(l=l===void 0?[]:[l]),l.forEach(function(c){var m=new r(u._grammar,u._context,c,u.Promise);p.push(m.eval(d))}),this.Promise.all(p).then(function(c){var m=[];return c.forEach(function(v,x){v&&m.push(l[x])}),m})}},{key:"_filterStatic",value:function(l,d){return this.eval(d).then(function(u){return typeof u=="boolean"?u?l:void 0:l[u]})}}]),r})()})),Rg=kt(((e,t)=>{var o=wo(),i=o(ni()),n=o(si()),s=/^-?(?:(?:[0-9]*\.[0-9]+)|[0-9]+)$/,r=/^[a-zA-Zа-яА-Я_\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF$][a-zA-Zа-яА-Я0-9_\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF$]*$/,a=/\\\\/,l=/^\s*$/,d=["'(?:(?:\\\\')|[^'])*'",'"(?:(?:\\\\")|[^"])*"',"\\s+","\\btrue\\b","\\bfalse\\b"],u=["[a-zA-Zа-яА-Я_À-ÖØ-öø-ÿ\\$][a-zA-Z0-9а-яА-Я_À-ÖØ-öø-ÿ\\$]*","(?:(?:[0-9]*\\.[0-9]+)|[0-9]+)"],p=["binaryOp","unaryOp","openParen","openBracket","question","colon"];t.exports=(function(){function c(m){(0,i.default)(this,c),this._grammar=m}return(0,n.default)(c,[{key:"getElements",value:function(v){var x=this._getSplitRegex();return v.split(x).filter(function(A){return A})}},{key:"getTokens",value:function(v){for(var x=[],A=!1,$=0;$<v.length;$++)this._isWhitespace(v[$])?x.length&&(x[x.length-1].raw+=v[$]):v[$]==="-"&&this._isNegative(x)?A=!0:(A&&(v[$]="-"+v[$],A=!1),x.push(this._createToken(v[$])));return A&&x.push(this._createToken("-")),x}},{key:"tokenize",value:function(v){var x=this.getElements(v);return this.getTokens(x)}},{key:"_createToken",value:function(v){var x={type:"literal",value:v,raw:v};if(v[0]==='"'||v[0]==="'")x.value=this._unquote(v);else if(v.match(s))x.value=parseFloat(v);else if(v==="true"||v==="false")x.value=v==="true";else if(this._grammar.elements[v])x.type=this._grammar.elements[v].type;else if(v.match(r))x.type="identifier";else throw new Error("Invalid expression token: ".concat(v));return x}},{key:"_escapeRegExp",value:function(v){return v=v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),v.match(r)&&(v="\\b"+v+"\\b"),v}},{key:"_getSplitRegex",value:function(){var v=this;if(!this._splitRegex){var x=Object.keys(this._grammar.elements).sort(function(A,$){return $.length-A.length}).map(function(A){return v._escapeRegExp(A)},this);this._splitRegex=new RegExp("("+[d.join("|"),x.join("|"),u.join("|")].join("|")+")")}return this._splitRegex}},{key:"_isNegative",value:function(v){return v.length?p.some(function(x){return x===v[v.length-1].type}):!0}},{key:"_isWhitespace",value:function(v){return!!v.match(l)}},{key:"_unquote",value:function(v){var x=v[0],A=new RegExp("\\\\"+x,"g");return v.substr(1,v.length-2).replace(A,x).replace(a,"\\")}}]),c})()})),eu=kt((e=>{e.argVal=function(t){t&&this._cursor.args.push(t)},e.arrayStart=function(){this._placeAtCursor({type:"ArrayLiteral",value:[]})},e.arrayVal=function(t){t&&this._cursor.value.push(t)},e.binaryOp=function(t){for(var o=this._grammar.elements[t.value].precedence||0,i=this._cursor._parent;i&&i.operator&&this._grammar.elements[i.operator].precedence>=o;)this._cursor=i,i=i._parent;var n={type:"BinaryExpression",operator:t.value,left:this._cursor};this._setParent(this._cursor,n),this._cursor=i,this._placeAtCursor(n)},e.dot=function(){this._nextIdentEncapsulate=this._cursor&&this._cursor.type!=="UnaryExpression"&&(this._cursor.type!=="BinaryExpression"||this._cursor.type==="BinaryExpression"&&this._cursor.right),this._nextIdentRelative=!this._cursor||this._cursor&&!this._nextIdentEncapsulate,this._nextIdentRelative&&(this._relative=!0)},e.filter=function(t){this._placeBeforeCursor({type:"FilterExpression",expr:t,relative:this._subParser.isRelative(),subject:this._cursor})},e.functionCall=function(){this._placeBeforeCursor({type:"FunctionCall",name:this._cursor.value,args:[],pool:"functions"})},e.identifier=function(t){var o={type:"Identifier",value:t.value};this._nextIdentEncapsulate?(o.from=this._cursor,this._placeBeforeCursor(o),this._nextIdentEncapsulate=!1):(this._nextIdentRelative&&(o.relative=!0,this._nextIdentRelative=!1),this._placeAtCursor(o))},e.literal=function(t){this._placeAtCursor({type:"Literal",value:t.value})},e.objKey=function(t){this._curObjKey=t.value},e.objStart=function(){this._placeAtCursor({type:"ObjectLiteral",value:{}})},e.objVal=function(t){this._cursor.value[this._curObjKey]=t},e.subExpression=function(t){this._placeAtCursor(t)},e.ternaryEnd=function(t){this._cursor.alternate=t},e.ternaryMid=function(t){this._cursor.consequent=t},e.ternaryStart=function(){this._tree={type:"ConditionalExpression",test:this._tree},this._cursor=this._tree},e.transform=function(t){this._placeBeforeCursor({type:"FunctionCall",name:t.value,args:[this._cursor],pool:"transforms"})},e.unaryOp=function(t){this._placeAtCursor({type:"UnaryExpression",operator:t.value})}})),Ig=kt((e=>{var t=eu();e.states={expectOperand:{tokenTypes:{literal:{toState:"expectBinOp"},identifier:{toState:"identifier"},unaryOp:{},openParen:{toState:"subExpression"},openCurl:{toState:"expectObjKey",handler:t.objStart},dot:{toState:"traverse"},openBracket:{toState:"arrayVal",handler:t.arrayStart}}},expectBinOp:{tokenTypes:{binaryOp:{toState:"expectOperand"},pipe:{toState:"expectTransform"},dot:{toState:"traverse"},question:{toState:"ternaryMid",handler:t.ternaryStart}},completable:!0},expectTransform:{tokenTypes:{identifier:{toState:"postTransform",handler:t.transform}}},expectObjKey:{tokenTypes:{identifier:{toState:"expectKeyValSep",handler:t.objKey},closeCurl:{toState:"expectBinOp"}}},expectKeyValSep:{tokenTypes:{colon:{toState:"objVal"}}},postTransform:{tokenTypes:{openParen:{toState:"argVal"},binaryOp:{toState:"expectOperand"},dot:{toState:"traverse"},openBracket:{toState:"filter"},pipe:{toState:"expectTransform"}},completable:!0},postArgs:{tokenTypes:{binaryOp:{toState:"expectOperand"},dot:{toState:"traverse"},openBracket:{toState:"filter"},pipe:{toState:"expectTransform"}},completable:!0},identifier:{tokenTypes:{binaryOp:{toState:"expectOperand"},dot:{toState:"traverse"},openBracket:{toState:"filter"},openParen:{toState:"argVal",handler:t.functionCall},pipe:{toState:"expectTransform"},question:{toState:"ternaryMid",handler:t.ternaryStart}},completable:!0},traverse:{tokenTypes:{identifier:{toState:"identifier"}}},filter:{subHandler:t.filter,endStates:{closeBracket:"identifier"}},subExpression:{subHandler:t.subExpression,endStates:{closeParen:"expectBinOp"}},argVal:{subHandler:t.argVal,endStates:{comma:"argVal",closeParen:"postArgs"}},objVal:{subHandler:t.objVal,endStates:{comma:"expectObjKey",closeCurl:"expectBinOp"}},arrayVal:{subHandler:t.arrayVal,endStates:{comma:"arrayVal",closeBracket:"expectBinOp"}},ternaryMid:{subHandler:t.ternaryMid,endStates:{colon:"ternaryEnd"}},ternaryEnd:{subHandler:t.ternaryEnd,completable:!0}}})),Dg=kt(((e,t)=>{var o=wo(),i=o(ni()),n=o(si()),s=eu(),r=Ig().states;t.exports=(function(){function a(l,d,u){(0,i.default)(this,a),this._grammar=l,this._state="expectOperand",this._tree=null,this._exprStr=d||"",this._relative=!1,this._stopMap=u||{}}return(0,n.default)(a,[{key:"addToken",value:function(d){if(this._state==="complete")throw new Error("Cannot add a new token to a completed Parser");var u=r[this._state],p=this._exprStr;if(this._exprStr+=d.raw,u.subHandler){this._subParser||this._startSubExpression(p);var c=this._subParser.addToken(d);if(c){if(this._endSubExpression(),this._parentStop)return c;this._state=c}}else if(u.tokenTypes[d.type]){var m=u.tokenTypes[d.type],v=s[d.type];m.handler&&(v=m.handler),v&&v.call(this,d),m.toState&&(this._state=m.toState)}else{if(this._stopMap[d.type])return this._stopMap[d.type];throw new Error("Token ".concat(d.raw," (").concat(d.type,") unexpected in expression: ").concat(this._exprStr))}return!1}},{key:"addTokens",value:function(d){d.forEach(this.addToken,this)}},{key:"complete",value:function(){if(this._cursor&&!r[this._state].completable)throw new Error("Unexpected end of expression: ".concat(this._exprStr));return this._subParser&&this._endSubExpression(),this._state="complete",this._cursor?this._tree:null}},{key:"isRelative",value:function(){return this._relative}},{key:"_endSubExpression",value:function(){r[this._state].subHandler.call(this,this._subParser.complete()),this._subParser=null}},{key:"_placeAtCursor",value:function(d){this._cursor?(this._cursor.right=d,this._setParent(d,this._cursor)):this._tree=d,this._cursor=d}},{key:"_placeBeforeCursor",value:function(d){this._cursor=this._cursor._parent,this._placeAtCursor(d)}},{key:"_setParent",value:function(d,u){Object.defineProperty(d,"_parent",{value:u,writable:!0})}},{key:"_startSubExpression",value:function(d){var u=r[this._state].endStates;u||(this._parentStop=!0,u=this._stopMap),this._subParser=new a(this._grammar,d,u)}}]),a})()})),Fg=kt(((e,t)=>{var o=wo(),i=o(ni()),n=o(si()),s=(function(){function r(a){(0,i.default)(this,r),a(this._resolve.bind(this),this._reject.bind(this))}return(0,n.default)(r,[{key:"catch",value:function(l){if(this.error)try{this._resolve(l(this.error))}catch(d){this._reject(d)}return this}},{key:"then",value:function(l,d){if(!this.error)try{this._resolve(l(this.value))}catch(u){this._reject(u)}return d&&this.catch(d),this}},{key:"_reject",value:function(l){this.value=void 0,this.error=l}},{key:"_resolve",value:function(l){l instanceof r?l.error?this._reject(l.error):this._resolve(l.value):(this.value=l,this.error=void 0)}}]),r})();s.all=function(r){return new s(function(a){a(r.map(function(l){for(;l instanceof s;){if(l.error)throw Error(l.error);l=l.value}return l}))})},s.resolve=function(r){return new s(function(a){return a(r)})},s.reject=function(r){return new s(function(a,l){return l(r)})},t.exports=s})),Ng=kt(((e,t)=>{var o=wo(),i=o(ni()),n=o(si()),s=Og(),r=Rg(),a=Dg(),l=Fg();t.exports=(function(){function d(u,p){(0,i.default)(this,d),this._grammar=u,this._exprStr=p,this._ast=null}return(0,n.default)(d,[{key:"compile",value:function(){var p=new r(this._grammar),c=new a(this._grammar),m=p.tokenize(this._exprStr);return c.addTokens(m),this._ast=c.complete(),this}},{key:"eval",value:function(){var p=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};return this._eval(p,Promise)}},{key:"evalSync",value:function(){var p=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},c=this._eval(p,l);if(c.error)throw c.error;return c.value}},{key:"_eval",value:function(p,c){var m=this;return c.resolve().then(function(){var v=m._getAst();return new s(m._grammar,p,void 0,c).eval(v)})}},{key:"_getAst",value:function(){return this._ast||this.compile(),this._ast}}]),d})()})),jg=kt((e=>{e.getGrammar=function(){return{elements:{".":{type:"dot"},"[":{type:"openBracket"},"]":{type:"closeBracket"},"|":{type:"pipe"},"{":{type:"openCurl"},"}":{type:"closeCurl"},":":{type:"colon"},",":{type:"comma"},"(":{type:"openParen"},")":{type:"closeParen"},"?":{type:"question"},"+":{type:"binaryOp",precedence:30,eval:function(o,i){return o+i}},"-":{type:"binaryOp",precedence:30,eval:function(o,i){return o-i}},"*":{type:"binaryOp",precedence:40,eval:function(o,i){return o*i}},"/":{type:"binaryOp",precedence:40,eval:function(o,i){return o/i}},"//":{type:"binaryOp",precedence:40,eval:function(o,i){return Math.floor(o/i)}},"%":{type:"binaryOp",precedence:50,eval:function(o,i){return o%i}},"^":{type:"binaryOp",precedence:50,eval:function(o,i){return Math.pow(o,i)}},"==":{type:"binaryOp",precedence:20,eval:function(o,i){return o==i}},"!=":{type:"binaryOp",precedence:20,eval:function(o,i){return o!=i}},">":{type:"binaryOp",precedence:20,eval:function(o,i){return o>i}},">=":{type:"binaryOp",precedence:20,eval:function(o,i){return o>=i}},"<":{type:"binaryOp",precedence:20,eval:function(o,i){return o<i}},"<=":{type:"binaryOp",precedence:20,eval:function(o,i){return o<=i}},"&&":{type:"binaryOp",precedence:10,evalOnDemand:function(o,i){return o.eval().then(function(n){return n&&i.eval()})}},"||":{type:"binaryOp",precedence:10,evalOnDemand:function(o,i){return o.eval().then(function(n){return n||i.eval()})}},in:{type:"binaryOp",precedence:20,eval:function(o,i){return typeof i=="string"?i.indexOf(o)!==-1:Array.isArray(i)?i.some(function(n){return n===o}):!1}},"!":{type:"unaryOp",precedence:1/0,eval:function(o){return!o}}},functions:{},transforms:{}}}})),bs=Eg(kt(((e,t)=>{var o=wo(),i=o(Ag()),n=o(ni()),s=o(si()),r=Ng(),a=jg().getGrammar,l=(function(){function d(){(0,n.default)(this,d),this.expr=this.expr.bind(this),this._grammar=a()}return(0,s.default)(d,[{key:"addBinaryOp",value:function(p,c,m,v){this._addGrammarElement(p,(0,i.default)({type:"binaryOp",precedence:c},v?"evalOnDemand":"eval",m))}},{key:"addFunction",value:function(p,c){this._grammar.functions[p]=c}},{key:"addFunctions",value:function(p){for(var c in p)this._grammar.functions[c]=p[c]}},{key:"addUnaryOp",value:function(p,c){this._addGrammarElement(p,{type:"unaryOp",weight:1/0,eval:c})}},{key:"addTransform",value:function(p,c){this._grammar.transforms[p]=c}},{key:"addTransforms",value:function(p){for(var c in p)this._grammar.transforms[c]=p[c]}},{key:"compile",value:function(p){return this.createExpression(p).compile()}},{key:"createExpression",value:function(p){return new r(this._grammar,p)}},{key:"getFunction",value:function(p){return this._grammar.functions[p]}},{key:"getTransform",value:function(p){return this._grammar.transforms[p]}},{key:"eval",value:function(p){var c=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{};return this.createExpression(p).eval(c)}},{key:"evalSync",value:function(p){var c=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{};return this.createExpression(p).evalSync(c)}},{key:"expr",value:function(p){for(var c=arguments.length,m=new Array(c>1?c-1:0),v=1;v<c;v++)m[v-1]=arguments[v];var x=p.reduce(function(A,$,D){var O=D<m.length?m[D]:"";return A+=$+O,A},"");return this.createExpression(x)}},{key:"removeOp",value:function(p){this._grammar.elements[p]&&(this._grammar.elements[p].type==="binaryOp"||this._grammar.elements[p].type==="unaryOp")&&delete this._grammar.elements[p]}},{key:"_addGrammarElement",value:function(p,c){this._grammar.elements[p]=c}}]),d})();t.exports=new l,t.exports.Jexl=l}))());"default"in bs&&bs.default;var Bg=e=>{e.trim()},Ug=()=>{const e=globalThis.Craft;if(typeof e?.t=="function")return(t,o,i)=>e.t(t,o,i)},Hg=e=>{const{translationCategory:t,translate:o,hostBridge:i,portalClassName:n,portalContainer:s,shadowRootSelectors:r}=e;t&&Bg(t),o??Ug(),i&&xf(i),n&&pg(n);const a={...s!==void 0?{portalContainer:s}:{},...r!==void 0?{shadowRootSelectors:r}:{}};(a.portalContainer!==void 0||a.shadowRootSelectors!==void 0)&&fg(a)},Vg=Symbol("pluginKitConfig"),qg=je({name:"PluginKitProvider",props:{translationCategory:{type:String,default:void 0},translate:{type:Function,default:void 0},hostBridge:{type:Object,default:void 0},portalClassName:{type:String,default:void 0},portalContainer:{type:Object,default:void 0},shadowRootSelectors:{type:Array,default:void 0}},setup(e,{slots:t}){const o={...e.translationCategory?{translationCategory:e.translationCategory}:{},...e.translate?{translate:e.translate}:{},...e.hostBridge?{hostBridge:e.hostBridge}:{},...e.portalClassName?{portalClassName:e.portalClassName}:{},...e.portalContainer!==void 0?{portalContainer:e.portalContainer}:{},...e.shadowRootSelectors?{shadowRootSelectors:e.shadowRootSelectors}:{}};return Hg(o),Ml(Vg,o),()=>t.default?.()}});const Kg=["aria-label","onKeydown"],me=je({__name:"HelpTip",props:{text:{},label:{}},setup(e){function t(o){o.currentTarget.closest("pk-tooltip")?.hide()}return(o,i)=>(I(),Jt(it(S1),{class:"af-tooltip",content:e.text,placement:"top"},{default:mt(()=>[w("button",{slot:"trigger",type:"button",class:"af-help","aria-label":e.label,onKeydown:Ps(Mi(t,["stop"]),["esc"])},"?",40,Kg)]),_:1},8,["content"]))}}),Wg={class:"visually-hidden","aria-live":"polite"},Gg=["disabled","aria-label","onPointerdown","onKeydown"],Yg={width:"12",height:"18",viewBox:"0 0 12 18","aria-hidden":"true"},Xg=["cx","cy"],Jg=["disabled","aria-label","onClick"],Ba=je({__name:"SortableFields",props:{items:{},label:{},locked:{},readonly:{type:Boolean}},emits:["reorder","remove"],setup(e,{emit:t}){const o=e,i=t,n=Tt(),s=Tt(-1),r=Tt(-1),a=Tt(""),l=new WeakMap;let d=0;function u(O){return l.has(O)||l.set(O,++d),l.get(O)}let p=0,c=!1;function m(O,L){o.readonly||o.locked?.includes(o.items[L])||O.button!==0||o.items.length<2||(O.preventDefault(),p=O.clientY,c=!1,s.value=L,r.value=L,O.currentTarget.setPointerCapture(O.pointerId))}function v(O){if(s.value<0||Math.abs(O.clientY-p)<5&&!c)return;c=!0;const W=[...n.value?.querySelectorAll(":scope > .af-sort-item")||[]].filter((U,J)=>J!==s.value);r.value=W.filter(U=>{const J=U.getBoundingClientRect();return O.clientY>J.top+J.height/2}).length,O.clientY<100&&window.scrollBy(0,-12),O.clientY>window.innerHeight-70&&window.scrollBy(0,12)}function x(O,L){o.readonly||o.locked?.includes(o.items[O])||O===L||L<0||L>=o.items.length||(i("reorder",O,L),a.value=`Field moved to position ${L+1} of ${o.items.length}.`)}function A(){c&&s.value>=0&&x(s.value,r.value),$()}function $(){s.value=-1,r.value=-1,c=!1}function D(O){return s.value<0||r.value===s.value?!1:r.value<s.value?O===r.value:O===r.value+1}return Rn($),(O,L)=>(I(),B("div",{ref_key:"root",ref:n,class:le(["af-sortable",{"af-sorting":s.value>=0}])},[w("p",Wg,at(a.value),1),(I(!0),B(ft,null,Xt(e.items,(W,U)=>(I(),B("div",{key:u(W),class:le(["af-sort-item",{"af-sort-item--dragging":s.value===U,"af-drop-before":D(U),"af-drop-after":s.value>=0&&r.value===e.items.length-1&&r.value!==s.value&&U===e.items.length-1}])},[w("button",{type:"button",class:"af-drag-handle",disabled:e.readonly||e.locked?.includes(W),"aria-label":`Reorder ${e.label} field ${U+1}`,title:"Drag to reorder. Use Up or Down arrows to move with the keyboard.",onPointerdown:J=>m(J,U),onPointermove:v,onPointerup:A,onPointercancel:$,onLostpointercapture:$,onKeydown:[Ps(Mi(J=>x(U,U-1),["prevent"]),["up"]),Ps(Mi(J=>x(U,U+1),["prevent"]),["down"])]},[(I(),B("svg",Yg,[(I(),B(ft,null,Xt([[3,4],[9,4],[3,9],[9,9],[3,14],[9,14]],(J,et)=>w("circle",{key:et,cx:J[0],cy:J[1],r:"1.4",fill:"currentColor"},null,8,Xg)),64))]))],40,Gg),Al(O.$slots,"default",{row:W,index:U}),w("button",{type:"button",class:"af-remove-field",disabled:e.readonly||e.locked?.includes(W),"aria-label":`Remove ${e.label} field ${U+1}`,title:"Remove field",onClick:J=>i("remove",U)},"×",8,Jg)],2))),128))],2))}}),Zg=je({__name:"NativeFieldPicker",props:{open:{type:Boolean},anchor:{},label:{}},emits:["close","show","hidden"],setup(e,{emit:t}){const o=e,i=t,n=Iu();let s;return Io(()=>o.open,async r=>{if(r&&o.anchor){if(await Lo(),!o.open||(s=new window.Garnish.HUD(o.anchor,{hudClass:"hud fld-library-hud af-native-field-picker-hud",orientations:["right","bottom","left"],showOnInit:!1,listenToMainResize:!0,onHide:()=>i("close")}),n.value=s.$main[0],s.$hud.attr({role:"dialog","aria-label":o.label}),await Lo(),!o.open||!s))return;s.show(),i("show")}else if(s){const a=s;s=void 0,a.hide(),n.value=void 0,await Lo(),a.destroy(),i("hidden")}}),Rn(()=>{s?.hide(),s?.destroy()}),(r,a)=>n.value?(I(),Jt(kl,{key:0,to:n.value},[Al(r.$slots,"default")],8,["to"])):Q("",!0)}}),Qg=["disabled"],t0=["disabled"],e0={key:0,class:"af-banner af-banner--error",role:"alert"},o0={key:1,class:"af-banner af-banner--error",role:"alert"},i0={style:{margin:"0","padding-left":"18px"}},n0={key:2,class:"notice"},s0={key:3,class:"notice"},r0=["disabled"],a0={id:"workflow-basics"},l0={class:"af-basics-heading"},c0={class:"af-label-line"},d0={class:"af-label-line"},u0={class:"af-basics-name"},p0={key:0,class:"af-error"},h0={class:"af-basics-description"},f0={key:0,class:"af-error"},g0={class:"af-setup-grid"},m0={class:"select fullwidth"},v0={key:0},b0={class:"select fullwidth"},y0=["value"],k0={key:0,class:"af-error"},w0={key:1},x0={class:"select fullwidth"},_0=["value"],S0={key:0,class:"af-error"},E0={class:"af-panel-header"},C0=["aria-expanded"],A0={class:"af-field-count"},$0={key:0,class:"af-shared-preview"},T0={class:"af-shared-instructions"},z0={key:0,class:"af-error"},P0={class:"af-context-options"},M0={key:1,class:"af-muted"},L0=["open"],O0=["onClick"],R0=["innerHTML"],I0={class:"af-field-heading"},D0={key:0,class:"af-field-status af-field-status--error"},F0={key:1,class:"af-instruction-preview"},N0={class:"af-row-body"},j0={key:0,class:"af-error"},B0={class:"af-grid"},U0={class:"af-advanced"},H0={class:"af-toggle-list",style:{"margin-top":"12px"}},V0={key:0,class:"af-card",style:{"margin-top":"14px"}},q0={class:"af-grid"},K0={key:0,style:{"margin-top":"10px"}},W0=["for"],G0={class:"select fullwidth"},Y0=["id","value","onChange"],X0=["value"],J0={class:"af-toggle-list",style:{"margin-top":"10px"}},Z0={class:"af-panel-header"},Q0=["aria-expanded"],t2={class:"af-field-count"},e2={key:0,class:"af-inline-note"},o2=["open"],i2=["onClick"],n2=["innerHTML"],s2={class:"af-field-heading"},r2={key:0,class:"af-field-status af-field-status--error"},a2={key:1,class:"af-field-status af-field-status--attention"},l2={key:2,class:"af-instruction-preview"},c2=["disabled"],d2={key:0,class:"light"},u2={key:1,class:"af-error"},p2={class:"af-prompt"},h2={key:2,class:"af-attention-note"},f2={class:"af-advanced"},g2={class:"af-behavior-grid"},m2={class:"af-label-line"},v2=["for"],b2={class:"select fullwidth"},y2=["id","value","onChange"],k2=["disabled"],w2={class:"af-label-line"},x2=["for"],_2={class:"select fullwidth"},S2=["id","value","onChange"],E2={class:"af-row-options"},C2={class:"af-label-line"},A2={key:0,class:"af-format-help"},$2={key:0,class:"af-toggle-list"},T2={key:4},z2={key:1,class:"af-grid",style:{"margin-top":"14px"}},P2={class:"select fullwidth"},M2=["onUpdate:modelValue"],L2={key:0},O2={key:2,class:"af-card"},R2={class:"af-label"},I2={class:"select fullwidth"},D2=["onUpdate:modelValue"],F2={key:0},N2={key:3,class:"af-card"},j2={class:"af-grid"},B2={key:0,style:{"margin-top":"10px"}},U2=["for"],H2={class:"select fullwidth"},V2=["id","value","onChange"],q2=["value"],K2={class:"af-toggle-list",style:{"margin-top":"10px"}},W2={key:1,class:"af-inline-note"},G2=["open"],Y2={class:"af-disclosure-body af-advanced-fields"},X2={class:"af-label-line"},J2={class:"af-label-line"},Z2={class:"select fullwidth"},Q2=["value"],tm={class:"af-label-line af-handle-label"},em={key:0,class:"af-error"},om={class:"fld-library af-native-field-picker"},im={class:"texticon search icon"},nm={class:"fld-field-library"},sm=["disabled","onClick"],rm=["innerHTML"],am={class:"field-name"},lm={class:"fld-element-label"},cm={key:0,class:"fld-attribute"},dm={key:0,class:"light"},um=je({__name:"WorkflowApp",props:{options:{}},setup(e){const t=Tt(),o=Tt(null),i=Tt(null),n=Tt(),s=Tt(""),r=Tt();let a=null,l;function d(y){i.value||(!(y.target instanceof Element)||!y.target.closest(".af-builder-panel"))&&Gt(null)}El(()=>{document.addEventListener("pointerdown",d);const y=document.querySelector("#header");y&&(l=new ResizeObserver(()=>t.value?.style.setProperty("--af-header-offset",`${y.getBoundingClientRect().height}px`)),l.observe(y))}),Rn(()=>{l?.disconnect(),document.removeEventListener("pointerdown",d)});const p=e.options||{},c=zo(p.workflow||{id:null,handle:"",name:"",description:"",scope:"entry",entryTypeUid:"",volumeUid:"",modelConfigUid:"",globalPrompt:"",actionButtonLabel:"",showUserPromptInput:!0,showOnSidebar:!1,visibility:"private",rows:[],contextRows:[]}),m=Tt(),v=Te({get:()=>c.id?c.showOnSidebar:m.value??c.scope==="asset",set:y=>{c.id?c.showOnSidebar=y:m.value=y}}),x=new Map((p.workflow?.rows||[]).filter(y=>p.workflow?.canConfigureAutomatic===!1&&y.requiresApproval===!1).map(y=>[y.targetFieldUid,JSON.parse(JSON.stringify(y))])),A=Te(()=>c.canEdit===!1||c.processing===!0),$=Te(()=>c.canConfigureAutomatic===!1?c.rows.filter(y=>y.requiresApproval===!1):[]),D=Tt([]),O=Tt(!1),L=Tt(p.metadataFields||[]),W=Array.isArray(p.imageTransforms)?p.imageTransforms:[];function U(y){const h=typeof y.transform=="string"?y.transform:"";return h&&!W.some(f=>f.handle===h)?[...W,{handle:h,name:`${h} (missing)`}]:W}function J(y,h){h?y.transform=h:delete y.transform}const et=Tt(!1),nt=Tt(""),ot=Tt({}),Pt=Te(()=>D.value.filter(y=>!y.contextOnly)),oe=Te(()=>D.value),_t=Te(()=>(i.value==="context"?oe.value:Pt.value).filter(y=>`${y.name} ${y.handle||""}`.toLowerCase().includes(s.value.trim().toLowerCase()))),At=Te(()=>[{label:"Built-in fields",fields:_t.value.filter(y=>y.uid.startsWith("__"))},{label:"Custom fields",fields:_t.value.filter(y=>!y.uid.startsWith("__"))}].filter(y=>y.fields.length)),Ct=Te(()=>c.scope==="entry"?c.entryTypeUid:c.volumeUid);function rt(y){return!!Ct.value&&O.value&&!D.value.some(h=>h.uid===y)}function st(y){return y.enabled!==!1&&!y.prompt?.trim()}function Z(y){return D.value.find(h=>h.uid===y)?.iconSvg||""}function St(y,h){return D.value.find(f=>f.uid===y)?.name||(y?"Unavailable field":h)}function ie(y){return c.contextRows.some(h=>h.fieldUid===y)?"Already in context":c.rows.some(h=>h.targetFieldUid===y)?"Already in outputs":""}function Dt(y,h=!0){return y==null?h:y===!0||y===1||y==="1"}function $t(){return{targetFieldUid:"",prompt:"",requiresApproval:!0,includeCurrentFieldValue:!0,overrideCurrentValue:!0,enabled:!0,seomatic:{includeSeoTitle:!0,includeSiteNamePosition:!0,includeSeoDescription:!0,includeSeoKeywords:!0},related:{mode:"topN",topN:25,forceUseCurrentValues:!1},link:{entry:{mode:"topN",count:10},category:{mode:"topN",count:10},asset:{mode:"topN",count:10}},assets:{metadata:["title","filename"],includeFile:!1,maxFiles:3}}}function ri(){c.rows=(c.rows||[]).map(y=>({...$t(),...y,seomatic:{...$t().seomatic,...y.seomatic||{}},related:{...$t().related,...y.related||{}},link:{...$t().link,...y.link||{}},assets:{...$t().assets,...y.assets||{}}})),c.contextRows=(c.contextRows||[]).map(y=>({fieldUid:"",prompt:"",enabled:!0,...y,assets:{metadata:["title","filename"],includeFile:!1,maxFiles:1,...y.assets||{}}}))}ri();const pe=zo(new Set),he=zo(new Set);c.rows.forEach((y,h)=>{(!c.id||h===0)&&pe.add(y)}),c.contextRows.forEach(y=>{c.id||he.add(y)});function He(y,h){const f=y==="context"?he:pe,V=o.value===y&&f.has(h);Gt(y),V?f.delete(h):f.add(h)}function Gt(y){o.value=y,y!=="output"&&pe.clear(),y!=="context"&&he.clear()}async function ai(y){await Lo();const f=t.value?.querySelector(y==="context"?"#workflow-source":"#workflow-outputs")?.querySelector(".af-sort-item:last-child");f?.scrollIntoView({behavior:"instant",block:"nearest"}),f?.querySelector("pk-textarea, textarea")?.focus({preventScroll:!0})}function li(y,h){n.value=h.currentTarget,Gt(y),s.value="",i.value=y}function to(y){li("output",y)}function Mr(y){li("context",y)}function g(y){const h=i.value;!h||ie(y.uid)||(Gt(h),h==="output"?(c.rows.push({...$t(),targetFieldUid:y.uid}),pe.add(c.rows[c.rows.length-1])):(c.contextRows.push({fieldUid:y.uid,prompt:"",enabled:!0,assets:{metadata:["title","filename"],includeFile:y.adapter==="assets",maxFiles:1}}),he.add(c.contextRows[c.contextRows.length-1])),a=h,i.value=null)}function b(){if(!a)return;const y=a;a=null,ai(y)}function _(y){const h=y.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");return h&&!/^[a-z]/.test(h)?`workflow-${h}`:h}Io(()=>c.name,(y,h)=>{!c.id&&(!c.handle||c.handle===_(h))&&(c.handle=_(y))});function P(y){return["seomatic","entries","categories","tags","link","assets"].includes(E(y.targetFieldUid))}function E(y){return D.value.find(h=>h.uid===y)?.adapter||""}function C(y){return D.value.find(h=>h.uid===y)?.seomaticSections||{}}function F(y){return["entries","categories","tags"].includes(E(y.targetFieldUid))}function R(y){return E(y.fieldUid)==="assets"||y.fieldUid==="__asset__:file"}function M(y){return ot.value[y]?.[0]||""}async function z(y,h){const f=await fetch(y,{method:h===void 0?"GET":"POST",headers:h===void 0?{Accept:"application/json"}:{"Content-Type":"application/json",Accept:"application/json","X-CSRF-Token":window.Craft?.csrfTokenValue||""},body:h===void 0?void 0:JSON.stringify(h),credentials:"same-origin"}),V=await f.json();if(!f.ok||V.success===!1)throw Object.assign(new Error(V.error||`Request failed (${f.status})`),{payload:V});return V}async function K(){if(D.value=[],O.value=!1,!(!Ct.value||!p.fieldsUrl))try{const y=await z(p.fieldsUrl,{scope:c.scope,entryTypeUid:c.entryTypeUid,volumeUid:c.volumeUid});D.value=Array.isArray(y.fields)?y.fields:[],O.value=!0,L.value=Array.isArray(y.metadataFields)?y.metadataFields:[]}catch(y){nt.value=y.message||"Could not load fields for this scope."}}Io(Ct,K,{immediate:!0});async function N(){et.value=!0,ot.value={},nt.value="";try{const y=JSON.parse(JSON.stringify(c));y.showOnSidebar=v.value,y.rows=y.rows.map(f=>({...f,requiresApproval:Dt(f.requiresApproval),includeCurrentFieldValue:Dt(f.includeCurrentFieldValue),overrideCurrentValue:Dt(f.overrideCurrentValue),enabled:Dt(f.enabled),seomatic:Object.fromEntries(Object.entries(f.seomatic||{}).map(([V,T])=>[V,Dt(T)])),related:{...f.related,forceUseCurrentValues:Dt(f.related?.forceUseCurrentValues,!1)}})),y.contextRows=y.contextRows.map(f=>({...f,enabled:Dt(f.enabled)})),y.rows=y.rows.map(f=>x.get(f.targetFieldUid)||f);const h=await z(p.saveUrl,{workflow:y});if(window.Craft?.cp?.displayNotice("Workflow saved."),h.workflow){const f=c.rows.map((T,wt)=>pe.has(T)?wt:-1),V=c.contextRows.map((T,wt)=>he.has(T)?wt:-1);Object.assign(c,h.workflow),ri(),pe.clear(),he.clear(),f.forEach(T=>{c.rows[T]&&pe.add(c.rows[T])}),V.forEach(T=>{c.contextRows[T]&&he.add(c.contextRows[T])})}window.history.replaceState({},"",h.editUrl||p.editUrl||window.location.href)}catch(y){const h=y.payload?.errors;h&&typeof h=="object"&&(ot.value=h),nt.value=y.message||"Could not save this workflow."}finally{et.value=!1}}async function q(){if(!(et.value||A.value||!p.isAdmin||!c.id)){et.value=!0,nt.value="";try{const y=await z(p.archiveUrl,{id:c.id,archived:!c.archived});c.archived=y.archived,window.Craft?.cp?.displayNotice(c.archived?"Workflow archived.":"Workflow restored.")}catch(y){nt.value=y.message||"Could not change the workflow archive status."}finally{et.value=!1}}}function H(y,h,f,V=!1){const T=f.target.value;y[h]=V?Number(T):String(T??"")}return(y,h)=>(I(),B("main",{ref_key:"page",ref:t,class:"af-page af-editor"},[(I(),Jt(kl,{to:"#autofill-workflow-actions"},[w("button",{type:"button",class:"btn submit",disabled:et.value||A.value,onClick:N},at(et.value?"Saving…":"Save workflow"),9,Qg),it(p).isAdmin&&c.id&&(!c.archived||it(p).canRestore!==!1)?(I(),Jt(it(rg),{key:0,placement:"bottom-end",onPkSelect:q},{trigger:mt(()=>[w("button",{type:"button",class:"btn action-btn","aria-label":"Workflow actions",disabled:et.value||A.value},null,8,t0)]),default:mt(()=>[G(it(ag),{value:"toggle-archive"},{default:mt(()=>[vt(at(c.archived?"Restore workflow":"Archive workflow"),1)]),_:1})]),_:1})):Q("",!0)])),nt.value?(I(),B("div",e0,at(nt.value),1)):Q("",!0),Object.keys(ot.value).length?(I(),B("div",o0,[w("ul",i0,[(I(!0),B(ft,null,Xt(ot.value,(f,V)=>(I(),B("li",{key:V},at(f.join(" ")),1))),128))])])):Q("",!0),A.value?(I(),B("p",n0,at(c.processing?"This workflow is processing. Editing is available when generation finishes.":"You can view this workflow, but cannot edit it."),1)):Q("",!0),c.archived?(I(),B("p",s0,[h[23]||(h[23]=vt("This workflow is archived.",-1)),it(p).canRestore===!1?(I(),B(ft,{key:0},[vt(" Autofill Lite can’t restore archived workflows.")],64)):Q("",!0)])):Q("",!0),w("fieldset",{disabled:A.value,style:{border:"0",padding:"0",margin:"0","min-width":"0"}},[w("section",a0,[w("div",l0,[w("div",c0,[h[24]||(h[24]=w("h2",null,"Workflow setup",-1)),G(me,{label:"About workflow setup",text:"Choose the content this workflow belongs to. Add the source information and fields to fill below."})]),w("div",d0,[G(it(U1),{class:"af-share-switch",size:"sm",label:"Share",checked:c.visibility==="public",disabled:A.value,"onUpdate:checked":h[0]||(h[0]=f=>c.visibility=f?"public":"private")},null,8,["checked","disabled"]),G(me,{label:"About sharing",text:"When shared, users with the appropriate Craft permissions can find and run this workflow. Otherwise, it’s private to its creator and administrators."})])]),w("div",u0,[G(it(so),{class:"af-control",label:"Name",value:c.name,placeholder:"For example, Product descriptions",autocomplete:"off",onInput:h[1]||(h[1]=f=>H(c,"name",f))},null,8,["value"]),M("name")?(I(),B("span",p0,at(M("name")),1)):Q("",!0)]),w("div",h0,[G(it(so),{class:"af-control",label:"Description (optional)",value:c.description,placeholder:"Describe what this workflow does and when to use it",onInput:h[2]||(h[2]=f=>H(c,"description",f))},null,8,["value"]),M("description")?(I(),B("span",f0,at(M("description")),1)):Q("",!0)]),w("div",g0,[w("label",null,[h[26]||(h[26]=w("span",{class:"af-label"},"Content",-1)),w("div",m0,[$e(w("select",{"onUpdate:modelValue":h[3]||(h[3]=f=>c.scope=f)},[...h[25]||(h[25]=[w("option",{value:"entry"},"Entries",-1),w("option",{value:"asset"},"Assets",-1)])],512),[[_o,c.scope]])])]),c.scope==="entry"?(I(),B("label",v0,[h[28]||(h[28]=w("span",{class:"af-label"},"Entry type",-1)),w("div",b0,[$e(w("select",{"onUpdate:modelValue":h[4]||(h[4]=f=>c.entryTypeUid=f)},[h[27]||(h[27]=w("option",{value:""},"Select an entry type",-1)),(I(!0),B(ft,null,Xt(it(p).entryTypes,f=>(I(),B("option",{key:f.uid,value:f.uid},at(f.name),9,y0))),128))],512),[[_o,c.entryTypeUid]])]),M("entryTypeUid")?(I(),B("span",k0,at(M("entryTypeUid")),1)):Q("",!0)])):(I(),B("label",w0,[h[30]||(h[30]=w("span",{class:"af-label"},"Asset volume",-1)),w("div",x0,[$e(w("select",{"onUpdate:modelValue":h[5]||(h[5]=f=>c.volumeUid=f)},[h[29]||(h[29]=w("option",{value:""},"Select an asset volume",-1)),(I(!0),B(ft,null,Xt(it(p).volumes,f=>(I(),B("option",{key:f.uid,value:f.uid},at(f.name),9,_0))),128))],512),[[_o,c.volumeUid]])]),M("volumeUid")?(I(),B("span",S0,at(M("volumeUid")),1)):Q("",!0)]))])]),w("div",{class:le(["af-builder",`af-builder--${o.value}`])},[w("section",{class:le(["af-card af-builder-panel",{"af-panel--active":o.value==="context"}]),id:"workflow-source",onClick:h[11]||(h[11]=f=>Gt("context"))},[w("div",E0,[w("h2",null,[w("button",{type:"button",class:"af-panel-tab","aria-expanded":o.value==="context",onClick:h[6]||(h[6]=f=>Gt("context"))},[h[31]||(h[31]=w("svg",{class:"af-role-icon",viewBox:"0 0 20 20",fill:"none",stroke:"currentColor","stroke-width":"1.5","aria-hidden":"true"},[w("path",{d:"M10 5C7 3 4 3 2 4v12c2-1 5-1 8 1 3-2 6-2 8-1V4c-2-1-5-1-8 1Zm0 0v12"})],-1)),h[32]||(h[32]=vt("Context ",-1)),w("span",A0,at(c.contextRows.length),1)],8,C0),G(me,{label:"About context fields",text:"These fields supply information to the model. Autofill does not change their values. Select a field to edit its instructions."})]),G(it(Na),{variant:"secondary",disabled:!Ct.value,onClick:Mr},{default:mt(()=>[...h[33]||(h[33]=[vt("Add",-1)])]),_:1},8,["disabled"])]),o.value!=="context"&&c.globalPrompt?.trim()?(I(),B("p",$0,[h[34]||(h[34]=w("span",null,"Shared instructions",-1)),vt(at(c.globalPrompt),1)])):Q("",!0),$e(w("div",T0,[G(it(fs),{class:"af-control",label:"Shared instructions (optional)",rows:"2",value:c.globalPrompt,placeholder:"Shared tone, quality, or compliance instructions",onInput:h[7]||(h[7]=f=>H(c,"globalPrompt",f))},null,8,["value"]),M("globalPrompt")?(I(),B("span",z0,at(M("globalPrompt")),1)):Q("",!0)],512),[[th,o.value==="context"]]),w("div",P0,[G(it(Vt),{class:"af-toggle",checked:c.showUserPromptInput,"onUpdate:checked":h[8]||(h[8]=f=>c.showUserPromptInput=f)},{default:mt(()=>[...h[35]||(h[35]=[vt("Allow additional instructions",-1)])]),_:1},8,["checked"])]),Ct.value?Q("",!0):(I(),B("p",M0,"Choose a scope above to load context fields.")),G(Ba,{items:c.contextRows,label:"context",onReorder:h[9]||(h[9]=(f,V)=>c.contextRows.splice(V,0,c.contextRows.splice(f,1)[0])),onRemove:h[10]||(h[10]=f=>c.contextRows.splice(f,1))},{default:mt(({row:f,index:V})=>[w("details",{class:le(["af-row",{"af-field--error":rt(f.fieldUid)}]),open:o.value==="context"&&he.has(f)},[w("summary",{class:"af-row-head af-context-summary",onClick:Mi(T=>He("context",f),["prevent","stop"])},[Z(f.fieldUid)?(I(),B("span",{key:0,class:"cp-icon medium af-field-type-icon","aria-hidden":"true",innerHTML:Z(f.fieldUid)},null,8,R0)):Q("",!0),w("div",I0,[w("strong",null,at(St(f.fieldUid,"Unassigned context field")),1),rt(f.fieldUid)?(I(),B("span",D0,"Unavailable")):f.prompt?.trim()?(I(),B("span",F0,at(f.prompt),1)):Q("",!0)])],8,O0),w("div",N0,[rt(f.fieldUid)?(I(),B("p",j0,"This field is unavailable in the selected layout. Remove this card and add a replacement field.")):Q("",!0),w("div",B0,[w("div",null,[G(it(fs),{class:"af-control",label:"Instructions (optional)",rows:"2",value:f.prompt,placeholder:"How should the model interpret this field?",onInput:T=>H(f,"prompt",T)},null,8,["value","onInput"])])]),w("details",U0,[h[43]||(h[43]=w("summary",null,"Advanced",-1)),w("div",H0,[G(it(Vt),{class:"af-toggle",checked:f.enabled,"onUpdate:checked":T=>f.enabled=T},{default:mt(()=>[...h[36]||(h[36]=[vt("Row enabled",-1)])]),_:1},8,["checked","onUpdate:checked"])]),R(f)?(I(),B("div",V0,[h[41]||(h[41]=w("strong",null,"Asset content",-1)),h[42]||(h[42]=w("details",{class:"af-format-help"},[w("summary",null,"Supported formats and file limits"),w("p",null,"Reads the first N selected assets in field order, up to the per-field limit below (1–20). Content support depends on the provider and model: JPEG, PNG, GIF, WebP, text/*, JSON, XML, and RTF are supported; PDFs are supported except with DeepSeek. Unsupported content stops the whole run. Each file is limited to 10 MiB, with a 20 MiB combined limit.")],-1)),w("div",q0,[G(it(Vt),{class:"af-toggle",checked:f.assets.includeFile,"onUpdate:checked":T=>f.assets.includeFile=T},{default:mt(()=>[...h[37]||(h[37]=[vt("Include file content",-1)])]),_:1},8,["checked","onUpdate:checked"]),w("div",null,[G(it(so),{class:"af-control",label:"Maximum assets",type:"number",min:"1",max:"20",value:f.assets.maxFiles,onInput:T=>H(f.assets,"maxFiles",T,!0)},null,8,["value","onInput"])])]),f.assets.includeFile?(I(),B("div",K0,[w("label",{class:"af-label",for:`af-context-transform-${V}`},"Image version",8,W0),w("div",G0,[w("select",{id:`af-context-transform-${V}`,value:f.assets.transform||"",onChange:T=>J(f.assets,T.target.value)},[h[38]||(h[38]=w("option",{value:""},"Original file",-1)),(I(!0),B(ft,null,Xt(U(f.assets),T=>(I(),B("option",{key:T.handle,value:T.handle},at(T.name),9,X0))),128))],40,Y0)]),h[39]||(h[39]=w("p",{class:"af-muted"},"Sends this named image transform instead of the original image, within the same size limits. Files the transform can’t apply to, such as PDFs and text files, are sent unchanged; SVG and GIF images follow Craft’s transformSvgs and transformGifs settings. Transforms that haven’t been generated yet are created during the run.",-1))])):Q("",!0),w("div",J0,[h[40]||(h[40]=w("span",{class:"af-label"},"Metadata",-1)),(I(!0),B(ft,null,Xt(L.value,T=>(I(),Jt(it(Vt),{key:T.key,class:"af-toggle",checked:f.assets.metadata.includes(T.key),"onUpdate:checked":wt=>f.assets.metadata=wt?[...new Set([...f.assets.metadata,T.key])]:f.assets.metadata.filter(Ht=>Ht!==T.key)},{default:mt(()=>[vt(at(T.label),1)]),_:2},1032,["checked","onUpdate:checked"]))),128))])])):Q("",!0)])])],10,L0)]),_:1},8,["items"])],2),w("section",{class:le(["af-card af-builder-panel",{"af-panel--active":o.value==="output"}]),id:"workflow-outputs",onClick:h[15]||(h[15]=f=>Gt("output"))},[w("div",Z0,[w("h2",null,[w("button",{type:"button",class:"af-panel-tab","aria-expanded":o.value==="output",onClick:h[12]||(h[12]=f=>Gt("output"))},[h[44]||(h[44]=w("svg",{class:"af-role-icon",viewBox:"0 0 20 20",fill:"none",stroke:"currentColor","stroke-width":"1.5","aria-hidden":"true"},[w("path",{d:"m4 12 9-9 4 4-9 9-5 1 1-5Zm7-7 4 4M4 12l4 4"})],-1)),h[45]||(h[45]=vt("Output fields ",-1)),w("span",t2,at(c.rows.length),1)],8,Q0),G(me,{label:"About output fields",text:"Choose the fields Autofill will write, then give each one instructions. Drag the handles to reorder fields. Review and replacement rules are under Advanced."})]),G(it(Na),{variant:"secondary",disabled:!Ct.value,onClick:to},{default:mt(()=>[...h[46]||(h[46]=[vt("Add",-1)])]),_:1},8,["disabled"])]),Ct.value?Q("",!0):(I(),B("p",e2,"Choose an entry type or asset volume in Basics to see its fields.")),G(Ba,{items:c.rows,locked:$.value,readonly:A.value,label:"output",onReorder:h[13]||(h[13]=(f,V)=>c.rows.splice(V,0,c.rows.splice(f,1)[0])),onRemove:h[14]||(h[14]=f=>c.rows.splice(f,1))},{default:mt(({row:f,index:V})=>[w("details",{class:le(["af-output",{"af-output--disabled":!f.enabled,"af-field--error":rt(f.targetFieldUid),"af-field--attention":!rt(f.targetFieldUid)&&st(f)}]),open:o.value==="output"&&pe.has(f)},[w("summary",{class:"af-output-summary",onClick:Mi(T=>He("output",f),["prevent","stop"])},[Z(f.targetFieldUid)?(I(),B("span",{key:0,class:"cp-icon medium af-field-type-icon","aria-hidden":"true",innerHTML:Z(f.targetFieldUid)},null,8,n2)):Q("",!0),w("span",s2,[w("strong",null,at(St(f.targetFieldUid,"Unassigned output field")),1),rt(f.targetFieldUid)?(I(),B("span",r2,"Unavailable")):st(f)?(I(),B("span",a2,"Needs instructions")):f.prompt?.trim()?(I(),B("span",l2,at(f.prompt),1)):Q("",!0)])],8,i2),w("fieldset",{class:"af-row-body",style:{border:"0",margin:"0","min-width":"0"},disabled:$.value.includes(f)},[$.value.includes(f)?(I(),B("p",d2,"Automatic output. You do not have permission to change this field.")):Q("",!0),rt(f.targetFieldUid)?(I(),B("p",u2,"This field is unavailable in the selected layout. Remove this card and add a replacement field.")):Q("",!0),w("div",p2,[G(it(fs),{class:"af-control",label:"Instructions",value:f.prompt,rows:"2",placeholder:"For example, Write a concise product summary using only facts from the source information.",onInput:T=>H(f,"prompt",T)},null,8,["value","onInput"])]),!rt(f.targetFieldUid)&&st(f)?(I(),B("p",h2,"Add instructions so Autofill knows what to write.")):Q("",!0),w("details",f2,[h[68]||(h[68]=w("summary",null,"Advanced",-1)),w("div",g2,[w("div",null,[w("span",m2,[w("label",{class:"af-label",for:`af-review-${V}`},"Apply suggestions",8,v2),G(me,{label:"About review requirements",text:"Review before applying lets an editor inspect and edit the suggestion. Automatic application saves eligible suggestions without opening the review dialog."})]),w("div",b2,[w("select",{id:`af-review-${V}`,value:f.requiresApproval?"review":"automatic",onChange:T=>f.requiresApproval=T.target.value==="review"},[h[47]||(h[47]=w("option",{value:"review"},"Review before applying",-1)),w("option",{value:"automatic",disabled:c.canConfigureAutomatic===!1},"Apply automatically",8,k2)],40,y2)])]),w("div",null,[w("span",w2,[w("label",{class:"af-label",for:`af-existing-${V}`},"Existing content",8,x2),G(me,{label:"About replacing existing content",text:"Only fill empty fields preserves existing content. Replace existing content allows an accepted or automatically applied suggestion to change it."})]),w("div",_2,[w("select",{id:`af-existing-${V}`,value:f.overrideCurrentValue?"replace":"empty",onChange:T=>f.overrideCurrentValue=T.target.value==="replace"},[...h[48]||(h[48]=[w("option",{value:"empty"},"Only fill empty fields",-1),w("option",{value:"replace"},"Replace existing content",-1)])],40,S2)])])]),w("div",E2,[w("div",C2,[G(it(Vt),{class:"af-toggle",checked:f.includeCurrentFieldValue,"onUpdate:checked":T=>f.includeCurrentFieldValue=T},{default:mt(()=>[...h[49]||(h[49]=[vt("Use the current value as context",-1)])]),_:1},8,["checked","onUpdate:checked"]),G(me,{label:"About current values as context",text:"Includes this field's current content in the AI instructions. This is separate from whether Autofill may replace the value."})]),G(it(Vt),{class:"af-toggle",checked:f.enabled,"onUpdate:checked":T=>f.enabled=T},{default:mt(()=>[...h[50]||(h[50]=[vt("Output enabled",-1)])]),_:1},8,["checked","onUpdate:checked"])]),P(f)?(I(),B("details",A2,[h[67]||(h[67]=w("summary",null,"Field-specific options",-1)),E(f.targetFieldUid)==="seomatic"?(I(),B("div",$2,[h[55]||(h[55]=w("strong",null,"SEO prompt includes",-1)),C(f.targetFieldUid).seoTitle?(I(),Jt(it(Vt),{key:0,class:"af-toggle",checked:f.seomatic.includeSeoTitle,"onUpdate:checked":T=>f.seomatic.includeSeoTitle=T},{default:mt(()=>[...h[51]||(h[51]=[vt("SEO title and source",-1)])]),_:1},8,["checked","onUpdate:checked"])):Q("",!0),C(f.targetFieldUid).siteNamePosition?(I(),Jt(it(Vt),{key:1,class:"af-toggle",checked:f.seomatic.includeSiteNamePosition,"onUpdate:checked":T=>f.seomatic.includeSiteNamePosition=T},{default:mt(()=>[...h[52]||(h[52]=[vt("Site name position and source",-1)])]),_:1},8,["checked","onUpdate:checked"])):Q("",!0),C(f.targetFieldUid).seoDescription?(I(),Jt(it(Vt),{key:2,class:"af-toggle",checked:f.seomatic.includeSeoDescription,"onUpdate:checked":T=>f.seomatic.includeSeoDescription=T},{default:mt(()=>[...h[53]||(h[53]=[vt("SEO description and source",-1)])]),_:1},8,["checked","onUpdate:checked"])):Q("",!0),C(f.targetFieldUid).seoKeywords?(I(),Jt(it(Vt),{key:3,class:"af-toggle",checked:f.seomatic.includeSeoKeywords,"onUpdate:checked":T=>f.seomatic.includeSeoKeywords=T},{default:mt(()=>[...h[54]||(h[54]=[vt("SEO keywords and source",-1)])]),_:1},8,["checked","onUpdate:checked"])):Q("",!0),Object.values(C(f.targetFieldUid)).some(Boolean)?Q("",!0):(I(),B("p",T2,"Enable supported SEO sections in the SEOmatic field settings."))])):Q("",!0),F(f)?(I(),B("div",z2,[w("label",null,[h[57]||(h[57]=w("span",{class:"af-label"},"Related selection",-1)),w("div",P2,[$e(w("select",{"onUpdate:modelValue":T=>f.related.mode=T},[...h[56]||(h[56]=[w("option",{value:"topN"},"Top N",-1),w("option",{value:"all"},"All",-1)])],8,M2),[[_o,f.related.mode]])])]),f.related.mode==="topN"?(I(),B("div",L2,[G(it(so),{class:"af-control",label:"Top N",type:"number",min:"1",max:"500",value:f.related.topN,onInput:T=>H(f.related,"topN",T,!0)},null,8,["value","onInput"])])):Q("",!0),G(it(Vt),{class:"af-toggle",checked:f.related.forceUseCurrentValues,"onUpdate:checked":T=>f.related.forceUseCurrentValues=T},{default:mt(()=>[...h[58]||(h[58]=[vt("Keep selected related items first",-1)])]),_:1},8,["checked","onUpdate:checked"])])):Q("",!0),E(f.targetFieldUid)==="link"?(I(),B("div",O2,[h[60]||(h[60]=w("strong",null,"Link candidate scope",-1)),(I(),B(ft,null,Xt(["entry","category","asset"],T=>w("div",{key:T,class:"af-grid",style:{"margin-top":"12px"}},[w("label",null,[w("span",R2,at(T)+" links",1),w("div",I2,[$e(w("select",{"onUpdate:modelValue":wt=>f.link[T].mode=wt},[...h[59]||(h[59]=[w("option",{value:"topN"},"Top N",-1),w("option",{value:"mostRecent"},"Most recent",-1),w("option",{value:"all"},"All",-1),w("option",{value:"none"},"None",-1)])],8,D2),[[_o,f.link[T].mode]])])]),["all","none"].includes(f.link[T].mode)?Q("",!0):(I(),B("div",F2,[G(it(so),{class:"af-control",label:"Candidate count",type:"number",min:"1",max:"250",value:f.link[T].count,onInput:wt=>H(f.link[T],"count",wt,!0)},null,8,["value","onInput"])]))])),64))])):Q("",!0),E(f.targetFieldUid)==="assets"?(I(),B("div",N2,[h[65]||(h[65]=w("strong",null,"Asset context",-1)),h[66]||(h[66]=w("details",{class:"af-format-help"},[w("summary",null,"Supported formats and file limits"),w("p",null,"Reads the first N selected assets in field order, up to the per-field limit below (1–20). Content support depends on the provider and model: JPEG, PNG, GIF, WebP, text/*, JSON, XML, and RTF are supported; PDFs are supported except with DeepSeek. Unsupported content stops the whole run. Each file is limited to 10 MiB, with a 20 MiB combined limit.")],-1)),w("div",j2,[G(it(Vt),{class:"af-toggle",checked:f.assets.includeFile,"onUpdate:checked":T=>f.assets.includeFile=T},{default:mt(()=>[...h[61]||(h[61]=[vt("Include file content",-1)])]),_:1},8,["checked","onUpdate:checked"]),w("div",null,[G(it(so),{class:"af-control",label:"Maximum assets",type:"number",min:"1",max:"20",value:f.assets.maxFiles,onInput:T=>H(f.assets,"maxFiles",T,!0)},null,8,["value","onInput"])])]),f.assets.includeFile?(I(),B("div",B2,[w("label",{class:"af-label",for:`af-output-transform-${V}`},"Image version",8,U2),w("div",H2,[w("select",{id:`af-output-transform-${V}`,value:f.assets.transform||"",onChange:T=>J(f.assets,T.target.value)},[h[62]||(h[62]=w("option",{value:""},"Original file",-1)),(I(!0),B(ft,null,Xt(U(f.assets),T=>(I(),B("option",{key:T.handle,value:T.handle},at(T.name),9,q2))),128))],40,V2)]),h[63]||(h[63]=w("p",{class:"af-muted"},"Sends this named image transform instead of the original image, within the same size limits. Files the transform can’t apply to, such as PDFs and text files, are sent unchanged; SVG and GIF images follow Craft’s transformSvgs and transformGifs settings. Transforms that haven’t been generated yet are created during the run.",-1))])):Q("",!0),w("div",K2,[h[64]||(h[64]=w("span",{class:"af-label"},"Metadata",-1)),(I(!0),B(ft,null,Xt(L.value,T=>(I(),Jt(it(Vt),{key:T.key,class:"af-toggle",checked:f.assets.metadata.includes(T.key),"onUpdate:checked":wt=>f.assets.metadata=wt?[...new Set([...f.assets.metadata,T.key])]:f.assets.metadata.filter(Ht=>Ht!==T.key)},{default:mt(()=>[vt(at(T.label),1)]),_:2},1032,["checked","onUpdate:checked"]))),128))])])):Q("",!0)])):Q("",!0)])],8,c2)],10,o2)]),_:1},8,["items","locked","readonly"]),c.rows.length?Q("",!0):(I(),B("p",W2,"Add an output field to tell Autofill what to write."))],2)],2),w("details",{class:"af-setup-details af-settings-disclosure af-advanced",open:!!ot.value.handle},[h[72]||(h[72]=w("summary",null,"Advanced",-1)),w("div",Y2,[w("div",X2,[G(it(Vt),{class:"af-toggle",checked:v.value,"onUpdate:checked":h[16]||(h[16]=f=>v.value=f)},{default:mt(()=>[vt(at(c.scope==="entry"?"Show this workflow in the entry sidebar":"Show this workflow in the asset sidebar"),1)]),_:1},8,["checked"]),G(me,{label:"About sidebar placement",text:"Shows the workflow on matching content editors. It can also be attached to an inline Autofill field."})]),w("label",null,[w("span",J2,[h[69]||(h[69]=w("span",{class:"af-label"},"Model",-1)),G(me,{label:"About workflow models",text:"Use the site’s default model or choose an enabled configuration from Autofill settings."})]),w("div",Z2,[$e(w("select",{"onUpdate:modelValue":h[17]||(h[17]=f=>c.modelConfigUid=f)},[h[70]||(h[70]=w("option",{value:""},"Default model",-1)),(I(!0),B(ft,null,Xt(it(p).modelConfigs,f=>(I(),B("option",{key:f.uid,value:f.uid},at(f.label||f.modelId||f.provider),9,Q2))),128))],512),[[_o,c.modelConfigUid]])])]),G(it(so),{class:"af-control",label:"Action button label",value:c.actionButtonLabel,placeholder:"Autofill",onInput:h[18]||(h[18]=f=>H(c,"actionButtonLabel",f))},null,8,["value"]),w("div",null,[w("div",tm,[h[71]||(h[71]=w("label",{class:"af-label",for:"af-workflow-handle"},"Handle",-1)),G(me,{label:"About workflow handles",text:"Autofill fields connect to this handle. Changing it can disconnect existing field references."})]),$e(w("input",{id:"af-workflow-handle","onUpdate:modelValue":h[19]||(h[19]=f=>c.handle=f),class:"text fullwidth code",placeholder:"product-descriptions",autocomplete:"off"},null,512),[[pa,c.handle]]),M("handle")?(I(),B("span",em,at(M("handle")),1)):Q("",!0)])])],8,G2),G(Zg,{open:i.value!==null,anchor:n.value,label:i.value==="context"?"Add context field":"Add output field",onClose:h[21]||(h[21]=f=>i.value=null),onShow:h[22]||(h[22]=f=>r.value?.focus()),onHidden:b},{default:mt(()=>[w("div",om,[w("div",im,[$e(w("input",{ref_key:"fieldSearchInput",ref:r,"onUpdate:modelValue":h[20]||(h[20]=f=>s.value=f),class:"text fullwidth",type:"search","aria-label":"Search fields",placeholder:"Search",autocomplete:"off"},null,512),[[pa,s.value]])]),w("div",nm,[(I(!0),B(ft,null,Xt(At.value,f=>(I(),B("div",{key:f.label,class:"fld-field-group"},[w("h6",null,at(f.label),1),(I(!0),B(ft,null,Xt(f.fields,V=>(I(),B("button",{key:V.uid,type:"button",class:"fld-element fld-field af-native-field-choice",disabled:!!ie(V.uid),onClick:T=>g(V)},[V.iconSvg?(I(),B("span",{key:0,class:"cp-icon medium","aria-hidden":"true",innerHTML:V.iconSvg},null,8,rm)):Q("",!0),w("span",am,[w("span",lm,[w("h4",null,at(V.name)+at(i.value==="output"&&V.availableInLiteVersion===!1?" · Pro":""),1)]),ie(V.uid)||V.handle?(I(),B("span",cm,[w("span",{class:le(["smalltext light fld-attribute-label",{code:!ie(V.uid)}])},at(ie(V.uid)||V.handle),3)])):Q("",!0)])],8,sm))),128))]))),128)),_t.value.length?Q("",!0):(I(),B("p",dm,at(s.value?"No matching fields.":"No fields available for this content type."),1))])])]),_:1},8,["open","anchor","label"])],8,r0)],512))}});window.AutofillPluginKitDialog=ng;for(const e of document.querySelectorAll("[data-autofill-vue-root]")){const t=JSON.parse(e.dataset.options||"{}");kh({setup:()=>()=>mo(qg,{translationCategory:"autofill"},{default:()=>mo(um,{options:t})})}).mount(e)}
