function e(e,t,a,i){var r,n=arguments.length,s=n<3?t:null===i?i=Object.getOwnPropertyDescriptor(t,a):i;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)s=Reflect.decorate(e,t,a,i);else for(var o=e.length-1;o>=0;o--)(r=e[o])&&(s=(n<3?r(s):n>3?r(t,a,s):r(t,a))||s);return n>3&&s&&Object.defineProperty(t,a,s),s}"function"==typeof SuppressedError&&SuppressedError;const t=globalThis,a=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,i=Symbol(),r=new WeakMap;let n=class{constructor(e,t,a){if(this._$cssResult$=!0,a!==i)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(a&&void 0===e){const a=void 0!==t&&1===t.length;a&&(e=r.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),a&&r.set(t,e))}return e}toString(){return this.cssText}};const s=(e,...t)=>{const a=1===e.length?e[0]:t.reduce((t,a,i)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+e[i+1],e[0]);return new n(a,e,i)},o=a?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const a of e.cssRules)t+=a.cssText;return(e=>new n("string"==typeof e?e:e+"",void 0,i))(t)})(e):e,{is:l,defineProperty:c,getOwnPropertyDescriptor:d,getOwnPropertyNames:h,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,m=globalThis,g=m.trustedTypes,f=g?g.emptyScript:"",y=m.reactiveElementPolyfillSupport,v=(e,t)=>e,b={toAttribute(e,t){switch(t){case Boolean:e=e?f:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let a=e;switch(t){case Boolean:a=null!==e;break;case Number:a=null===e?null:Number(e);break;case Object:case Array:try{a=JSON.parse(e)}catch(e){a=null}}return a}},_=(e,t)=>!l(e,t),w={attribute:!0,type:String,converter:b,reflect:!1,useDefault:!1,hasChanged:_};Symbol.metadata??=Symbol("metadata"),m.litPropertyMetadata??=new WeakMap;let x=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=w){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const a=Symbol(),i=this.getPropertyDescriptor(e,a,t);void 0!==i&&c(this.prototype,e,i)}}static getPropertyDescriptor(e,t,a){const{get:i,set:r}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:i,set(t){const n=i?.call(this);r?.call(this,t),this.requestUpdate(e,n,a)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??w}static _$Ei(){if(this.hasOwnProperty(v("elementProperties")))return;const e=u(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(v("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(v("properties"))){const e=this.properties,t=[...h(e),...p(e)];for(const a of t)this.createProperty(a,e[a])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,a]of t)this.elementProperties.set(e,a)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const a=this._$Eu(e,t);void 0!==a&&this._$Eh.set(a,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const a=new Set(e.flat(1/0).reverse());for(const e of a)t.unshift(o(e))}else void 0!==e&&t.push(o(e));return t}static _$Eu(e,t){const a=t.attribute;return!1===a?void 0:"string"==typeof a?a:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const a of t.keys())this.hasOwnProperty(a)&&(e.set(a,this[a]),delete this[a]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,i)=>{if(a)e.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const a of i){const i=document.createElement("style"),r=t.litNonce;void 0!==r&&i.setAttribute("nonce",r),i.textContent=a.cssText,e.appendChild(i)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,a){this._$AK(e,a)}_$ET(e,t){const a=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,a);if(void 0!==i&&!0===a.reflect){const r=(void 0!==a.converter?.toAttribute?a.converter:b).toAttribute(t,a.type);this._$Em=e,null==r?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(e,t){const a=this.constructor,i=a._$Eh.get(e);if(void 0!==i&&this._$Em!==i){const e=a.getPropertyOptions(i),r="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:b;this._$Em=i;const n=r.fromAttribute(t,e.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null}}requestUpdate(e,t,a,i=!1,r){if(void 0!==e){const n=this.constructor;if(!1===i&&(r=this[e]),a??=n.getPropertyOptions(e),!((a.hasChanged??_)(r,t)||a.useDefault&&a.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,a))))return;this.C(e,t,a)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:a,reflect:i,wrapped:r},n){a&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),!0!==r||void 0!==n)||(this._$AL.has(e)||(this.hasUpdated||a||(t=void 0),this._$AL.set(e,t)),!0===i&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,a]of e){const{wrapped:e}=a,i=this[t];!0!==e||this._$AL.has(t)||void 0===i||this.C(t,void 0,a,i)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[v("elementProperties")]=new Map,x[v("finalized")]=new Map,y?.({ReactiveElement:x}),(m.reactiveElementVersions??=[]).push("2.1.2");const $=globalThis,k=e=>e,A=$.trustedTypes,S=A?A.createPolicy("lit-html",{createHTML:e=>e}):void 0,M="$lit$",j=`lit$${Math.random().toFixed(9).slice(2)}$`,E="?"+j,P=`<${E}>`,C=document,T=()=>C.createComment(""),L=e=>null===e||"object"!=typeof e&&"function"!=typeof e,R=Array.isArray,z="[ \t\n\f\r]",H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,O=/-->/g,N=/>/g,D=RegExp(`>|${z}(?:([^\\s"'>=/]+)(${z}*=${z}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),B=/'/g,I=/"/g,U=/^(?:script|style|textarea|title)$/i,G=(e=>(t,...a)=>({_$litType$:e,strings:t,values:a}))(1),F=Symbol.for("lit-noChange"),q=Symbol.for("lit-nothing"),Q=new WeakMap,Z=C.createTreeWalker(C,129);function V(e,t){if(!R(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==S?S.createHTML(t):t}const W=(e,t)=>{const a=e.length-1,i=[];let r,n=2===t?"<svg>":3===t?"<math>":"",s=H;for(let t=0;t<a;t++){const a=e[t];let o,l,c=-1,d=0;for(;d<a.length&&(s.lastIndex=d,l=s.exec(a),null!==l);)d=s.lastIndex,s===H?"!--"===l[1]?s=O:void 0!==l[1]?s=N:void 0!==l[2]?(U.test(l[2])&&(r=RegExp("</"+l[2],"g")),s=D):void 0!==l[3]&&(s=D):s===D?">"===l[0]?(s=r??H,c=-1):void 0===l[1]?c=-2:(c=s.lastIndex-l[2].length,o=l[1],s=void 0===l[3]?D:'"'===l[3]?I:B):s===I||s===B?s=D:s===O||s===N?s=H:(s=D,r=void 0);const h=s===D&&e[t+1].startsWith("/>")?" ":"";n+=s===H?a+P:c>=0?(i.push(o),a.slice(0,c)+M+a.slice(c)+j+h):a+j+(-2===c?t:h)}return[V(e,n+(e[a]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),i]};class Y{constructor({strings:e,_$litType$:t},a){let i;this.parts=[];let r=0,n=0;const s=e.length-1,o=this.parts,[l,c]=W(e,t);if(this.el=Y.createElement(l,a),Z.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(i=Z.nextNode())&&o.length<s;){if(1===i.nodeType){if(i.hasAttributes())for(const e of i.getAttributeNames())if(e.endsWith(M)){const t=c[n++],a=i.getAttribute(e).split(j),s=/([.?@])?(.*)/.exec(t);o.push({type:1,index:r,name:s[2],strings:a,ctor:"."===s[1]?te:"?"===s[1]?ae:"@"===s[1]?ie:ee}),i.removeAttribute(e)}else e.startsWith(j)&&(o.push({type:6,index:r}),i.removeAttribute(e));if(U.test(i.tagName)){const e=i.textContent.split(j),t=e.length-1;if(t>0){i.textContent=A?A.emptyScript:"";for(let a=0;a<t;a++)i.append(e[a],T()),Z.nextNode(),o.push({type:2,index:++r});i.append(e[t],T())}}}else if(8===i.nodeType)if(i.data===E)o.push({type:2,index:r});else{let e=-1;for(;-1!==(e=i.data.indexOf(j,e+1));)o.push({type:7,index:r}),e+=j.length-1}r++}}static createElement(e,t){const a=C.createElement("template");return a.innerHTML=e,a}}function J(e,t,a=e,i){if(t===F)return t;let r=void 0!==i?a._$Co?.[i]:a._$Cl;const n=L(t)?void 0:t._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),void 0===n?r=void 0:(r=new n(e),r._$AT(e,a,i)),void 0!==i?(a._$Co??=[])[i]=r:a._$Cl=r),void 0!==r&&(t=J(e,r._$AS(e,t.values),r,i)),t}class K{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:a}=this._$AD,i=(e?.creationScope??C).importNode(t,!0);Z.currentNode=i;let r=Z.nextNode(),n=0,s=0,o=a[0];for(;void 0!==o;){if(n===o.index){let t;2===o.type?t=new X(r,r.nextSibling,this,e):1===o.type?t=new o.ctor(r,o.name,o.strings,this,e):6===o.type&&(t=new re(r,this,e)),this._$AV.push(t),o=a[++s]}n!==o?.index&&(r=Z.nextNode(),n++)}return Z.currentNode=C,i}p(e){let t=0;for(const a of this._$AV)void 0!==a&&(void 0!==a.strings?(a._$AI(e,a,t),t+=a.strings.length-2):a._$AI(e[t])),t++}}class X{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,a,i){this.type=2,this._$AH=q,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=a,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=J(this,e,t),L(e)?e===q||null==e||""===e?(this._$AH!==q&&this._$AR(),this._$AH=q):e!==this._$AH&&e!==F&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>R(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==q&&L(this._$AH)?this._$AA.nextSibling.data=e:this.T(C.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:a}=e,i="number"==typeof a?this._$AC(e):(void 0===a.el&&(a.el=Y.createElement(V(a.h,a.h[0]),this.options)),a);if(this._$AH?._$AD===i)this._$AH.p(t);else{const e=new K(i,this),a=e.u(this.options);e.p(t),this.T(a),this._$AH=e}}_$AC(e){let t=Q.get(e.strings);return void 0===t&&Q.set(e.strings,t=new Y(e)),t}k(e){R(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let a,i=0;for(const r of e)i===t.length?t.push(a=new X(this.O(T()),this.O(T()),this,this.options)):a=t[i],a._$AI(r),i++;i<t.length&&(this._$AR(a&&a._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=k(e).nextSibling;k(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class ee{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,a,i,r){this.type=1,this._$AH=q,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=r,a.length>2||""!==a[0]||""!==a[1]?(this._$AH=Array(a.length-1).fill(new String),this.strings=a):this._$AH=q}_$AI(e,t=this,a,i){const r=this.strings;let n=!1;if(void 0===r)e=J(this,e,t,0),n=!L(e)||e!==this._$AH&&e!==F,n&&(this._$AH=e);else{const i=e;let s,o;for(e=r[0],s=0;s<r.length-1;s++)o=J(this,i[a+s],t,s),o===F&&(o=this._$AH[s]),n||=!L(o)||o!==this._$AH[s],o===q?e=q:e!==q&&(e+=(o??"")+r[s+1]),this._$AH[s]=o}n&&!i&&this.j(e)}j(e){e===q?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class te extends ee{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===q?void 0:e}}class ae extends ee{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==q)}}class ie extends ee{constructor(e,t,a,i,r){super(e,t,a,i,r),this.type=5}_$AI(e,t=this){if((e=J(this,e,t,0)??q)===F)return;const a=this._$AH,i=e===q&&a!==q||e.capture!==a.capture||e.once!==a.once||e.passive!==a.passive,r=e!==q&&(a===q||i);i&&this.element.removeEventListener(this.name,this,a),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class re{constructor(e,t,a){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=a}get _$AU(){return this._$AM._$AU}_$AI(e){J(this,e)}}const ne=$.litHtmlPolyfillSupport;ne?.(Y,X),($.litHtmlVersions??=[]).push("3.3.3");const se=globalThis;let oe=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,a)=>{const i=a?.renderBefore??t;let r=i._$litPart$;if(void 0===r){const e=a?.renderBefore??null;i._$litPart$=r=new X(t.insertBefore(T(),e),e,void 0,a??{})}return r._$AI(e),r})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return F}};oe._$litElement$=!0,oe.finalized=!0,se.litElementHydrateSupport?.({LitElement:oe});const le=se.litElementPolyfillSupport;le?.({LitElement:oe}),(se.litElementVersions??=[]).push("4.2.2");const ce={attribute:!0,type:String,converter:b,reflect:!1,hasChanged:_},de=(e=ce,t,a)=>{const{kind:i,metadata:r}=a;let n=globalThis.litPropertyMetadata.get(r);if(void 0===n&&globalThis.litPropertyMetadata.set(r,n=new Map),"setter"===i&&((e=Object.create(e)).wrapped=!0),n.set(a.name,e),"accessor"===i){const{name:i}=a;return{set(a){const r=t.get.call(this);t.set.call(this,a),this.requestUpdate(i,r,e,!0,a)},init(t){return void 0!==t&&this.C(i,void 0,e,t),t}}}if("setter"===i){const{name:i}=a;return function(a){const r=this[i];t.call(this,a),this.requestUpdate(i,r,e,!0,a)}}throw Error("Unsupported decorator location: "+i)};function he(e){return(t,a)=>"object"==typeof a?de(e,t,a):((e,t,a)=>{const i=t.hasOwnProperty(a);return t.constructor.createProperty(a,e),i?Object.getOwnPropertyDescriptor(t,a):void 0})(e,t,a)}function pe(e){return he({...e,state:!0,attribute:!1})}const ue=1,me=e=>(...t)=>({_$litDirective$:e,values:t});let ge=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,a){this._$Ct=e,this._$AM=t,this._$Ci=a}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};const fe="important",ye=" !"+fe,ve=me(class extends ge{constructor(e){if(super(e),e.type!==ue||"style"!==e.name||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,a)=>{const i=e[a];return null==i?t:t+`${a=a.includes("-")?a:a.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${i};`},"")}update(e,[t]){const{style:a}=e.element;if(void 0===this.ft)return this.ft=new Set(Object.keys(t)),this.render(t);for(const e of this.ft)null==t[e]&&(this.ft.delete(e),e.includes("-")?a.removeProperty(e):a[e]=null);for(const e in t){const i=t[e];if(null!=i){this.ft.add(e);const t="string"==typeof i&&i.endsWith(ye);e.includes("-")||t?a.setProperty(e,t?i.slice(0,-11):i,t?fe:""):a[e]=i}}return F}}),be=me(class extends ge{constructor(e){if(super(e),e.type!==ue||"class"!==e.name||e.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(e){return" "+Object.keys(e).filter(t=>e[t]).join(" ")+" "}update(e,[t]){if(void 0===this.st){this.st=new Set,void 0!==e.strings&&(this.nt=new Set(e.strings.join(" ").split(/\s/).filter(e=>""!==e)));for(const e in t)t[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(t)}const a=e.element.classList;for(const e of this.st)e in t||(a.remove(e),this.st.delete(e));for(const e in t){const i=!!t[e];i===this.st.has(e)||this.nt?.has(e)||(i?(a.add(e),this.st.add(e)):(a.remove(e),this.st.delete(e)))}return F}}),_e="islamic-prayer-times-card",we="islamic-prayer-times-card-editor",xe=["fajr","sunrise","dhuhr","asr","maghrib","isha","midnight"],$e={fajr:"sensor.islamic_prayer_times_fajr_prayer",sunrise:"sensor.islamic_prayer_times_sunrise_time",dhuhr:"sensor.islamic_prayer_times_dhuhr_prayer",asr:"sensor.islamic_prayer_times_asr_prayer",maghrib:"sensor.islamic_prayer_times_maghrib_prayer",isha:"sensor.islamic_prayer_times_isha_prayer",midnight:"sensor.islamic_prayer_times_midnight_time"},ke={fajr:["_fajr_prayer","fajr_prayer","_fajr"],sunrise:["_sunrise_time","sunrise_time","_sunrise"],dhuhr:["_dhuhr_prayer","dhuhr_prayer","_dhuhr"],asr:["_asr_prayer","asr_prayer","_asr"],maghrib:["_maghrib_prayer","maghrib_prayer","_maghrib"],isha:["_isha_prayer","isha_prayer","_isha"],midnight:["_midnight_time","midnight_time","_midnight"]},Ae={fajr:{nameEn:"Fajr",nameAr:"الفجر",icon:"mdi:weather-sunset-up",isOptional:!1},sunrise:{nameEn:"Sunrise",nameAr:"الشروق",icon:"mdi:weather-sunny",isOptional:!0},dhuhr:{nameEn:"Dhuhr",nameAr:"الظهر",icon:"mdi:white-balance-sunny",isOptional:!1},asr:{nameEn:"Asr",nameAr:"العصر",icon:"mdi:weather-partly-cloudy",isOptional:!1},maghrib:{nameEn:"Maghrib",nameAr:"المغرب",icon:"mdi:weather-sunset-down",isOptional:!1},isha:{nameEn:"Isha",nameAr:"العشاء",icon:"mdi:weather-night",isOptional:!1},midnight:{nameEn:"Midnight",nameAr:"منتصف الليل",icon:"mdi:moon-waning-crescent",isOptional:!0}},Se=["Muharram","Safar","Rabi' al-Awwal","Rabi' al-Thani","Jumada al-Ula","Jumada al-Akhirah","Rajab","Sha'ban","Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"],Me=["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"],je={default:{en:"Everyday",ar:"الافتراضي",description:"Default everyday theme"},ramadan:{en:"Ramadan Mubarak",ar:"رمضان مبارك",description:"Ramadan (1–30 Ramadan)"},eid_al_fitr:{en:"Eid al-Fitr",ar:"عيد الفطر المبارك",description:"Eid al-Fitr (1–3 Shawwal)"},hajj:{en:"Days of Hajj",ar:"أيام الحج",description:"Dhul Hijjah & Arafah (1–9 Dhu al-Hijjah)"},eid_al_adha:{en:"Eid al-Adha",ar:"عيد الأضحى المبارك",description:"Eid al-Adha (10–13 Dhu al-Hijjah)"},islamic_new_year:{en:"Muharram & Ashura",ar:"العام الهجري الجديد",description:"Islamic New Year & Ashura (1–10 Muharram)"}},Ee=["default","ramadan","eid_al_fitr","hajj","eid_al_adha","islamic_new_year"],Pe=[{id:"classic",label:"Classic Mosque",filename:"default.webp"},{id:"arch",label:"Courtyard Arch",filename:"default_arch.webp"},{id:"desert",label:"Desert Oasis",filename:"default_desert.webp"},{id:"geometric",label:"Geometric",filename:"default_geometric.webp"}],Ce={type:`custom:${_e}`,title:void 0,layout:"horizontal",entities:{},show_sunrise:!1,show_midnight:!1,show_header:!0,show_hijri_date:!0,show_gregorian_date:!0,show_progress_bar:!0,time_format:"auto",countdown_format:"hh:mm:ss",language:"auto",use_arabic_names:!1,hijri_offset:0,preview_event:"auto",overlay_opacity:.55,overlay_style:"auto",font_scale:1,backgrounds:{},backgrounds_dark:{},compact:!1};function Te(e){const t=e.replace(/\s+/g," ").replace(/>\s+</g,"><").trim();return`url("data:image/svg+xml,${encodeURIComponent(t)}")`}const Le={default:Te('\n    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">\n      <defs>\n        <pattern id="geo" width="80" height="80" patternUnits="userSpaceOnUse">\n          <g fill="none" stroke="#8b9bb4" stroke-width="0.9" opacity="0.16">\n            <rect x="20" y="20" width="40" height="40"/>\n            <rect x="20" y="20" width="40" height="40" transform="rotate(45 40 40)"/>\n            <circle cx="40" cy="40" r="6"/>\n          </g>\n        </pattern>\n        <radialGradient id="soft" cx="85%" cy="15%" r="60%">\n          <stop offset="0%" stop-color="#c9a84c" stop-opacity="0.14"/>\n          <stop offset="100%" stop-color="#c9a84c" stop-opacity="0"/>\n        </radialGradient>\n      </defs>\n      <rect width="1000" height="500" fill="url(#geo)"/>\n      <rect width="1000" height="500" fill="url(#soft)"/>\n      <path d="M740,500 L740,260 Q740,120 870,70 Q1000,120 1000,260 L1000,500 Z" fill="none" stroke="#c9a84c" stroke-width="1.5" opacity="0.16"/>\n    </svg>\n  '),ramadan:Te('\n    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">\n      <defs>\n        <linearGradient id="sky" x1="0%" y1="0%" x2="100%" y2="100%">\n          <stop offset="0%" stop-color="#0b132b"/>\n          <stop offset="52%" stop-color="#1c2541"/>\n          <stop offset="100%" stop-color="#2b1e3e"/>\n        </linearGradient>\n        <radialGradient id="moonGlow" cx="80%" cy="22%" r="32%">\n          <stop offset="0%" stop-color="#f6d365" stop-opacity="0.38"/>\n          <stop offset="60%" stop-color="#e9b44c" stop-opacity="0.1"/>\n          <stop offset="100%" stop-color="#0b132b" stop-opacity="0"/>\n        </radialGradient>\n        <radialGradient id="lanternGlow" cx="50%" cy="55%" r="50%">\n          <stop offset="0%" stop-color="#ffd166" stop-opacity="0.75"/>\n          <stop offset="100%" stop-color="#ffd166" stop-opacity="0"/>\n        </radialGradient>\n        <pattern id="starsPat" width="120" height="120" patternUnits="userSpaceOnUse">\n          <g fill="none" stroke="#f6d365" stroke-width="0.6" opacity="0.09">\n            <rect x="35" y="35" width="50" height="50"/>\n            <rect x="35" y="35" width="50" height="50" transform="rotate(45 60 60)"/>\n          </g>\n        </pattern>\n      </defs>\n      <rect width="1000" height="500" fill="url(#sky)"/>\n      <rect width="1000" height="500" fill="url(#starsPat)"/>\n      <rect width="1000" height="500" fill="url(#moonGlow)"/>\n      <g fill="#fcefb4" opacity="0.8">\n        <circle cx="115" cy="78" r="1.8"/><circle cx="235" cy="52" r="1.3"/><circle cx="340" cy="95" r="2.1"/>\n        <circle cx="485" cy="48" r="1.5"/><circle cx="620" cy="74" r="1.8"/><circle cx="705" cy="42" r="1.2"/>\n        <circle cx="910" cy="86" r="1.7"/><circle cx="880" cy="180" r="1.4"/><circle cx="550" cy="130" r="1.2"/>\n      </g>\n      <path d="M810,58 A54,54 0 1,0 858,136 A44,44 0 1,1 810,58 Z" fill="#f6d365" opacity="0.92"/>\n      <g stroke="#e9b44c" stroke-width="1.4" opacity="0.85">\n        <line x1="160" y1="0" x2="160" y2="75"/>\n        <circle cx="160" cy="112" r="34" fill="url(#lanternGlow)" stroke="none"/>\n        <path d="M148,84 L172,84 L178,108 L170,136 L150,136 L142,108 Z" fill="#182038"/>\n        <path d="M153,92 L167,92 L171,108 L166,128 L154,128 L149,108 Z" fill="#ffd166" opacity="0.78" stroke="none"/>\n        <line x1="250" y1="0" x2="250" y2="115"/>\n        <circle cx="250" cy="144" r="26" fill="url(#lanternGlow)" stroke="none"/>\n        <path d="M240,122 L260,122 L265,141 L258,163 L242,163 L235,141 Z" fill="#182038"/>\n        <path d="M244,128 L256,128 L259,141 L255,156 L245,156 L241,141 Z" fill="#ffd166" opacity="0.72" stroke="none"/>\n      </g>\n      <path d="M0,455 Q120,425 220,445 Q310,380 410,442 Q500,365 595,442 Q710,410 810,445 Q910,420 1000,450 L1000,500 L0,500 Z" fill="#070c1c" opacity="0.72"/>\n    </svg>\n  '),eid_al_fitr:Te('\n    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">\n      <defs>\n        <linearGradient id="eidSky" x1="0%" y1="0%" x2="100%" y2="100%">\n          <stop offset="0%" stop-color="#063932"/>\n          <stop offset="55%" stop-color="#0d5c4d"/>\n          <stop offset="100%" stop-color="#194a59"/>\n        </linearGradient>\n        <radialGradient id="eidGlow" cx="76%" cy="24%" r="42%">\n          <stop offset="0%" stop-color="#ffe082" stop-opacity="0.42"/>\n          <stop offset="100%" stop-color="#063932" stop-opacity="0"/>\n        </radialGradient>\n        <pattern id="eidGeo" width="90" height="90" patternUnits="userSpaceOnUse">\n          <g fill="none" stroke="#ffd54f" stroke-width="0.7" opacity="0.12">\n            <rect x="22" y="22" width="46" height="46"/>\n            <rect x="22" y="22" width="46" height="46" transform="rotate(45 45 45)"/>\n          </g>\n        </pattern>\n      </defs>\n      <rect width="1000" height="500" fill="url(#eidSky)"/>\n      <rect width="1000" height="500" fill="url(#eidGeo)"/>\n      <rect width="1000" height="500" fill="url(#eidGlow)"/>\n      <path d="M775,62 A48,48 0 1,0 822,130 A39,39 0 1,1 775,62 Z" fill="#ffe082" opacity="0.95"/>\n      <g fill="#ffe082" opacity="0.88">\n        <polygon points="845,86 849,96 860,96 851,102 854,113 845,107 836,113 839,102 830,96 841,96"/>\n        <circle cx="160" cy="80" r="2.2"/><circle cx="310" cy="64" r="1.6"/><circle cx="495" cy="90" r="2"/>\n        <circle cx="635" cy="54" r="1.8"/><circle cx="910" cy="112" r="2"/><circle cx="240" cy="150" r="1.4"/>\n      </g>\n      <path d="M0,458 L80,458 L80,355 L92,330 L104,355 L104,458 L195,458 Q255,365 315,458 L385,458 Q480,320 575,458 L645,458 Q705,365 765,458 L875,458 L875,360 L887,335 L899,360 L899,458 L1000,458 L1000,500 L0,500 Z" fill="#042420" opacity="0.72"/>\n    </svg>\n  '),hajj:Te('\n    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">\n      <defs>\n        <linearGradient id="hajjSky" x1="0%" y1="0%" x2="100%" y2="100%">\n          <stop offset="0%" stop-color="#2c1623"/>\n          <stop offset="50%" stop-color="#5c2a2a"/>\n          <stop offset="100%" stop-color="#9e5a2b"/>\n        </linearGradient>\n        <radialGradient id="desertSun" cx="72%" cy="68%" r="48%">\n          <stop offset="0%" stop-color="#ffca6b" stop-opacity="0.45"/>\n          <stop offset="100%" stop-color="#2c1623" stop-opacity="0"/>\n        </radialGradient>\n      </defs>\n      <rect width="1000" height="500" fill="url(#hajjSky)"/>\n      <rect width="1000" height="500" fill="url(#desertSun)"/>\n      <g fill="none" stroke="#ffd285" stroke-width="1" opacity="0.18">\n        <path d="M620,500 L620,235 Q620,100 770,55 Q920,100 920,235 L920,500"/>\n        <path d="M655,500 L655,250 Q655,140 770,102 Q885,140 885,250 L885,500"/>\n      </g>\n      <g opacity="0.82">\n        <polygon points="710,335 770,310 830,335 830,430 770,452 710,430" fill="#171216"/>\n        <polygon points="770,310 830,335 830,430 770,452" fill="#0d0a0d"/>\n        <polyline points="710,362 770,342 830,362" fill="none" stroke="#e5b84b" stroke-width="5"/>\n        <polyline points="710,374 770,354 830,374" fill="none" stroke="#e5b84b" stroke-width="1.5" opacity="0.7"/>\n      </g>\n      <path d="M0,435 Q180,385 370,430 Q540,468 720,425 Q880,395 1000,430 L1000,500 L0,500 Z" fill="#1b0e14" opacity="0.75"/>\n    </svg>\n  '),eid_al_adha:Te('\n    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">\n      <defs>\n        <linearGradient id="adhaSky" x1="0%" y1="0%" x2="100%" y2="100%">\n          <stop offset="0%" stop-color="#0d1b3e"/>\n          <stop offset="52%" stop-color="#193366"/>\n          <stop offset="100%" stop-color="#3c2a54"/>\n        </linearGradient>\n        <radialGradient id="adhaGlow" cx="80%" cy="32%" r="44%">\n          <stop offset="0%" stop-color="#f7c948" stop-opacity="0.38"/>\n          <stop offset="100%" stop-color="#0d1b3e" stop-opacity="0"/>\n        </radialGradient>\n      </defs>\n      <rect width="1000" height="500" fill="url(#adhaSky)"/>\n      <rect width="1000" height="500" fill="url(#adhaGlow)"/>\n      <g transform="translate(800 175)" fill="none" stroke="#f7c948" opacity="0.28">\n        <rect x="-95" y="-95" width="190" height="190" stroke-width="1.4"/>\n        <rect x="-95" y="-95" width="190" height="190" transform="rotate(45)" stroke-width="1.4"/>\n        <rect x="-65" y="-65" width="130" height="130" transform="rotate(22.5)" stroke-width="1"/>\n        <rect x="-65" y="-65" width="130" height="130" transform="rotate(67.5)" stroke-width="1"/>\n        <circle r="135" stroke-width="1" stroke-dasharray="4 6"/>\n        <circle r="42" stroke-width="1.2"/>\n      </g>\n      <g fill="#fce38a" opacity="0.85">\n        <circle cx="130" cy="90" r="2.2"/><circle cx="265" cy="58" r="1.5"/><circle cx="420" cy="105" r="2"/>\n        <circle cx="560" cy="64" r="1.6"/><circle cx="670" cy="145" r="1.4"/><circle cx="920" cy="70" r="2"/>\n      </g>\n      <path d="M800,138 A34,34 0 1,0 832,188 A27,27 0 1,1 800,138 Z" fill="#f7c948" opacity="0.9"/>\n    </svg>\n  '),islamic_new_year:Te('\n    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">\n      <defs>\n        <linearGradient id="muharramSky" x1="0%" y1="0%" x2="100%" y2="100%">\n          <stop offset="0%" stop-color="#14112b"/>\n          <stop offset="55%" stop-color="#26204d"/>\n          <stop offset="100%" stop-color="#1b3a54"/>\n        </linearGradient>\n        <radialGradient id="newMoonGlow" cx="78%" cy="25%" r="36%">\n          <stop offset="0%" stop-color="#c4d7ff" stop-opacity="0.34"/>\n          <stop offset="100%" stop-color="#14112b" stop-opacity="0"/>\n        </radialGradient>\n        <pattern id="lattice" width="64" height="64" patternUnits="userSpaceOnUse">\n          <path d="M32,0 L64,32 L32,64 L0,32 Z" fill="none" stroke="#b8c7ff" stroke-width="0.7" opacity="0.1"/>\n        </pattern>\n      </defs>\n      <rect width="1000" height="500" fill="url(#muharramSky)"/>\n      <rect width="1000" height="500" fill="url(#lattice)"/>\n      <rect width="1000" height="500" fill="url(#newMoonGlow)"/>\n      <path d="M785,68 A52,52 0 1,0 842,148 A46,46 0 1,1 785,68 Z" fill="#e6eeff" opacity="0.94"/>\n      <g fill="#dbe7ff" opacity="0.82">\n        <circle cx="145" cy="70" r="1.6"/><circle cx="290" cy="112" r="1.2"/><circle cx="440" cy="60" r="2"/>\n        <circle cx="585" cy="96" r="1.4"/><circle cx="695" cy="52" r="1.7"/><circle cx="910" cy="128" r="1.5"/>\n        <circle cx="205" cy="180" r="1.1"/><circle cx="515" cy="165" r="1.3"/>\n      </g>\n      <path d="M0,460 Q250,415 500,455 Q750,490 1000,445 L1000,500 L0,500 Z" fill="#0a091a" opacity="0.65"/>\n    </svg>\n  ')},Re={default:"var(--primary-color, #03a9f4)",ramadan:"#f6d365",eid_al_fitr:"#ffe082",hajj:"#ffca6b",eid_al_adha:"#f7c948",islamic_new_year:"#b8d0ff"},ze={default:"var(--primary-color, #03a9f4)",ramadan:"#5c4db1",eid_al_fitr:"#0f766e",hajj:"#b45309",eid_al_adha:"#1d4ed8",islamic_new_year:"#4f46e5"},He=/^(repeating-)?(linear|radial|conic)-gradient\(/i;function Oe(e){const t=e.trim();if(!t)return"";if(He.test(t))return t;if(/^url\(/i.test(t))return t;return`url("${t.replace(/"/g,'\\"')}")`}function Ne(e){return"boolean"==typeof e?.themes?.darkMode?e.themes.darkMode:"undefined"==typeof window||"function"!=typeof window.matchMedia||window.matchMedia("(prefers-color-scheme: dark)").matches}function De(e,t,a=!1){return"dark"===e||"light"===e?e:a||t?"dark":"light"}function Be(e,t,a="auto",i,r=!0){const n=(r?i?.[e]?.trim():void 0)||t?.[e]?.trim();if(n){const t=De(a,r,!1),i="light"===t?ze:Re;return{backgroundImage:Oe(n),isThemeNative:!1,isCustom:!0,accentColor:i[e]??i.default,effectiveOverlayStyle:t}}const s="default"===e,o=De(a,r,!s),l="light"===o?ze:Re;return{backgroundImage:Le[e]??Le.default,isThemeNative:s,isCustom:!1,accentColor:l[e]??l.default,effectiveOverlayStyle:o}}function Ie(e){return"number"!=typeof e||Number.isNaN(e)?.55:Math.max(0,Math.min(1,e))}function Ue(e){return"number"!=typeof e||Number.isNaN(e)?1:Math.max(.8,Math.min(1.4,Math.round(100*e)/100))}const Ge=new Set(["ar","ur","fa","he","ps","ku","dv","sd","ug","yi"]),Fe=["en","ar","tr","ms","id","ur","fr","de"],qe={en:{code:"en",nativeName:"English",isRtl:!1,hijriEra:"AH",hijriMonths:["Muharram","Safar","Rabi' al-Awwal","Rabi' al-Thani","Jumada al-Ula","Jumada al-Akhirah","Rajab","Sha'ban","Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"],prayers:{fajr:"Fajr",sunrise:"Sunrise",dhuhr:"Dhuhr",asr:"Asr",maghrib:"Maghrib",isha:"Isha",midnight:"Midnight"},events:{default:"Everyday",ramadan:"Ramadan Mubarak",eid_al_fitr:"Eid al-Fitr",hajj:"Days of Hajj",arafah:"Day of Arafah",eid_al_adha:"Eid al-Adha",islamic_new_year:"Islamic New Year",muharram_ashura:"Muharram & Ashura",ashura:"Day of Ashura"},ui:{nextPrayer:"Next Prayer",remaining:"remaining",nextBadge:"Next",nowBadge:"Now",previewBadge:"Preview",emptyTitle:"Islamic Prayer Times entities not detected yet",emptySubtitle:"Install Home Assistant's built-in Islamic Prayer Times integration or map custom entities in the visual editor."}},ar:{code:"ar",nativeName:"العربية (Arabic)",isRtl:!0,hijriEra:"هـ",hijriMonths:["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"],prayers:{fajr:"الفجر",sunrise:"الشروق",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء",midnight:"منتصف الليل"},events:{default:"الافتراضي",ramadan:"رمضان مبارك",eid_al_fitr:"عيد الفطر المبارك",hajj:"أيام الحج",arafah:"يوم عرفة",eid_al_adha:"عيد الأضحى المبارك",islamic_new_year:"العام الهجري الجديد",muharram_ashura:"محرم وعاشوراء",ashura:"يوم عاشوراء"},ui:{nextPrayer:"الصلاة القادمة",remaining:"الوقت المتبقي",nextBadge:"القادمة",nowBadge:"الحالية",previewBadge:"معاينة",emptyTitle:"لم يتم العثور على كيانات أوقات الصلاة",emptySubtitle:"قم بتثبيت تكامل Islamic Prayer Times في Home Assistant أو حدد الكيانات من المحرر المرئي."}},tr:{code:"tr",nativeName:"Türkçe (Turkish)",isRtl:!1,hijriEra:"H",hijriMonths:["Muharrem","Safer","Rebiülevvel","Rebiülahir","Cemaziyelevvel","Cemaziyelahir","Recep","Şaban","Ramazan","Şevval","Zilkade","Zilhicce"],prayers:{fajr:"İmsak",sunrise:"Güneş",dhuhr:"Öğle",asr:"İkindi",maghrib:"Akşam",isha:"Yatsı",midnight:"Gece Yarısı"},events:{default:"Günlük",ramadan:"Ramazan Mübarek",eid_al_fitr:"Ramazan Bayramı",hajj:"Zilhicce Günleri",arafah:"Arefe Günü",eid_al_adha:"Kurban Bayramı",islamic_new_year:"Hicri Yılbaşı",muharram_ashura:"Muharrem & Aşure",ashura:"Aşure Günü"},ui:{nextPrayer:"Sonraki Vakit",remaining:"kaldı",nextBadge:"Sıradaki",nowBadge:"Şimdi",previewBadge:"Önizleme",emptyTitle:"Namaz vakti sensörleri bulunamadı",emptySubtitle:"Home Assistant Islamic Prayer Times entegrasyonunu ekleyin veya görsel düzenleyiciden sensörleri seçin."}},ms:{code:"ms",nativeName:"Bahasa Melayu (Malay)",isRtl:!1,hijriEra:"H",hijriMonths:["Muharam","Safar","Rabiulawal","Rabiulakhir","Jamadilawal","Jamadilakhir","Rejab","Syaaban","Ramadan","Syawal","Zulkaedah","Zulhijjah"],prayers:{fajr:"Subuh",sunrise:"Syuruk",dhuhr:"Zohor",asr:"Asar",maghrib:"Maghrib",isha:"Isyak",midnight:"Tengah Malam"},events:{default:"Harian",ramadan:"Salam Ramadan",eid_al_fitr:"Hari Raya Aidilfitri",hajj:"Hari-Hari Haji",arafah:"Hari Arafah",eid_al_adha:"Hari Raya Aidiladha",islamic_new_year:"Awal Muharam",muharram_ashura:"Muharam & Asyura",ashura:"Hari Asyura"},ui:{nextPrayer:"Waktu Seterusnya",remaining:"lagi",nextBadge:"Seterusnya",nowBadge:"Kini",previewBadge:"Pratonton",emptyTitle:"Entiti waktu solat belum dikesan",emptySubtitle:"Pasang integrasi Islamic Prayer Times Home Assistant atau pilih entiti dalam editor visual."}},id:{code:"id",nativeName:"Bahasa Indonesia",isRtl:!1,hijriEra:"H",hijriMonths:["Muharram","Safar","Rabiul Awal","Rabiul Akhir","Jumadil Awal","Jumadil Akhir","Rajab","Syaban","Ramadan","Syawal","Dzulqadah","Dzulhijjah"],prayers:{fajr:"Subuh",sunrise:"Terbit",dhuhr:"Dzuhur",asr:"Ashar",maghrib:"Maghrib",isha:"Isya",midnight:"Tengah Malam"},events:{default:"Harian",ramadan:"Ramadan Mubarak",eid_al_fitr:"Idul Fitri",hajj:"Hari-Hari Haji",arafah:"Hari Arafah",eid_al_adha:"Idul Adha",islamic_new_year:"Tahun Baru Islam",muharram_ashura:"Muharram & Asyura",ashura:"Hari Asyura"},ui:{nextPrayer:"Sholat Berikutnya",remaining:"tersisa",nextBadge:"Berikutnya",nowBadge:"Sekarang",previewBadge:"Pratinjau",emptyTitle:"Entitas jadwal sholat belum terdeteksi",emptySubtitle:"Pasang integrasi Islamic Prayer Times Home Assistant atau atur entitas di editor visual."}},ur:{code:"ur",nativeName:"اردو (Urdu)",isRtl:!0,hijriEra:"ھ",hijriMonths:["محرم","صفر","ربیع الاول","ربیع الثانی","جمادی الاول","جمادی الثانی","رجب","شعبان","رمضان","شوال","ذوالقعدہ","ذوالحجہ"],prayers:{fajr:"فجر",sunrise:"طلوع آفتاب",dhuhr:"ظہر",asr:"عصر",maghrib:"مغرب",isha:"عشاء",midnight:"نصف شب"},events:{default:"معمول",ramadan:"رمضان مبارک",eid_al_fitr:"عید الفطر",hajj:"ایامِ حج",arafah:"یومِ عرفہ",eid_al_adha:"عید الاضحیٰ",islamic_new_year:"اسلامی نیا سال",muharram_ashura:"محرم و عاشورہ",ashura:"یومِ عاشورہ"},ui:{nextPrayer:"اگلی نماز",remaining:"باقی",nextBadge:"اگلی",nowBadge:"جاری",previewBadge:"پیش نظارہ",emptyTitle:"اوقاتِ نماز کے سینسرز نہیں ملے",emptySubtitle:"ہوم اسسٹنٹ میں Islamic Prayer Times انٹیگریشن شامل کریں یا ایڈیٹر میں سینسرز منتخب کریں۔"}},fr:{code:"fr",nativeName:"Français (French)",isRtl:!1,hijriEra:"H",hijriMonths:["Mouharram","Safar","Rabia al-Awwal","Rabia al-Thani","Joumada al-Oula","Joumada al-Thania","Rajab","Chaabane","Ramadan","Chawwal","Dhou al-Qi`da","Dhou al-Hijja"],prayers:{fajr:"Fajr",sunrise:"Lever",dhuhr:"Dhuhr",asr:"Asr",maghrib:"Maghrib",isha:"Isha",midnight:"Minuit"},events:{default:"Quotidien",ramadan:"Ramadan Moubarak",eid_al_fitr:"Aïd el-Fitr",hajj:"Jours du Hajj",arafah:"Jour d'Arafat",eid_al_adha:"Aïd el-Adha",islamic_new_year:"Nouvel An Hégirien",muharram_ashura:"Mouharram & Achoura",ashura:"Jour d'Achoura"},ui:{nextPrayer:"Prochaine prière",remaining:"restant",nextBadge:"Suivante",nowBadge:"En cours",previewBadge:"Aperçu",emptyTitle:"Entités de prière non détectées",emptySubtitle:"Installez l'intégration Islamic Prayer Times de Home Assistant ou configurez vos entités dans l'éditeur."}},de:{code:"de",nativeName:"Deutsch (German)",isRtl:!1,hijriEra:"n. H.",hijriMonths:["Muharram","Safar","Rabi al-Awwal","Rabi al-Thani","Dschumada al-Ula","Dschumada al-Achira","Radschab","Schaban","Ramadan","Schawwal","Dhu l-Qada","Dhu l-Hiddscha"],prayers:{fajr:"Fadschr",sunrise:"Sonnenaufgang",dhuhr:"Dhuhr",asr:"Asr",maghrib:"Maghrib",isha:"Ischa",midnight:"Mitternacht"},events:{default:"Alltag",ramadan:"Ramadan Mubarak",eid_al_fitr:"Eid al-Fitr",hajj:"Tage des Hadsch",arafah:"Tag von Arafat",eid_al_adha:"Eid al-Adha",islamic_new_year:"Islamisches Neujahr",muharram_ashura:"Muharram & Aschura",ashura:"Tag von Aschura"},ui:{nextPrayer:"Nächstes Gebet",remaining:"verbleibend",nextBadge:"Nächstes",nowBadge:"Jetzt",previewBadge:"Vorschau",emptyTitle:"Keine Gebetszeiten-Entitäten gefunden",emptySubtitle:"Installiere die Home Assistant Islamic Prayer Times Integration oder wähle Entitäten im visuellen Editor."}}};function Qe(e){return e&&e.trim().toLowerCase().split(/[-_]/)[0]||"en"}function Ze(e,t,a){if(e&&"auto"!==e){const t=qe[e]??qe.en;return{translations:t,intlLocale:e,isRtl:t.isRtl,isArabicScript:"ar"===e||"ur"===e}}if(t)return{translations:qe.ar,intlLocale:"ar",isRtl:!0,isArabicScript:!0};const i=a||("undefined"!=typeof navigator?navigator.language:void 0)||"en",r=Qe(i),n=Fe.includes(r)?qe[r]:qe.en,s=function(e){const t=Qe(e);return Ge.has(t)}(i);return{translations:n,intlLocale:i,isRtl:s,isArabicScript:"ar"===r||"ur"===r||"fa"===r}}const Ve=864e5;function We(e,t,a){const i=a.entities?.[e]?.trim();if(i)return i;const r=$e[e];if(!t?.states)return r;if(t.states[r])return r;const n=Object.keys(t.states).filter(e=>e.startsWith("sensor.")),s=ke[e];for(const e of s){const t=n.find(t=>t.includes("islamic_prayer_times")&&t.endsWith(e));if(t)return t}for(const e of s){const t=n.find(t=>t.endsWith(e));if(t)return t}return r}function Ye(e,t,a){const i=t.show_sunrise??!1,r=t.show_midnight??!1,n=xe.filter(e=>!("sunrise"===e&&!i)&&!("midnight"===e&&!r));let s=!1;const o=n.map(i=>{const r=Ae[i],n=We(i,e,t),o=e?.states?.[n];o&&(s=!0);const l=o?.state??null,c=function(e,t){if(!e)return null;const a=e.trim();if(!a||"unknown"===a||"unavailable"===a||"none"===a)return null;const i=/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(a);if(i){const e=Number(i[1]),a=Number(i[2]),r=i[3]?Number(i[3]):0;return e>=0&&e<=23&&a>=0&&a<=59&&r>=0&&r<=59?new Date(t.getFullYear(),t.getMonth(),t.getDate(),e,a,r,0):null}const r=Date.parse(a);return Number.isNaN(r)?null:new Date(r)}(l,a);return{key:i,entityId:n,nameEn:r.nameEn,nameAr:r.nameAr,icon:r.icon,time:c,rawState:l,isOptional:r.isOptional,isPassed:!1,isCurrent:!1,isNext:!1}}),l=a.getTime(),c=o.filter(e=>null!==e.time);if(0===c.length)return{items:o,currentPrayer:null,nextPrayer:null,previousPrayerTime:null,nextPrayerTime:null,remainingMs:0,progressPercent:0,hasAnyEntity:s};const d=c.filter(e=>e.time.getTime()<=l).sort((e,t)=>e.time.getTime()-t.time.getTime()),h=c.filter(e=>e.time.getTime()>l).sort((e,t)=>e.time.getTime()-t.time.getTime());let p=null,u=null,m=null,g=null;if(h.length>0)if(u=h[0],g=h[0].time,d.length>0)p=d[d.length-1],m=p.time;else{const e=h[h.length-1].time.getTime()-Ve;m=e<l?new Date(e):new Date(g.getTime()-216e5)}else p=d[d.length-1],m=p.time,u=d[0],g=new Date(d[0].time.getTime()+Ve);for(const e of o)e.time&&(e.isPassed=e.time.getTime()<=l),p&&e.key===p.key&&(e.isCurrent=!0),u&&e.key===u.key&&(e.isNext=!0);const f=g?Math.max(0,g.getTime()-l):0;let y=0;if(m&&g){const e=g.getTime()-m.getTime();if(e>0){const t=l-m.getTime();y=Math.max(0,Math.min(100,t/e*100))}}return{items:o,currentPrayer:p,nextPrayer:u,previousPrayerTime:m,nextPrayerTime:g,remainingMs:f,progressPercent:y,hasAnyEntity:s}}function Je(e,t="auto",a){if(!e)return"--:--";const i=a?.locale?.language||a?.language||void 0,r={hour:"2-digit",minute:"2-digit"};if("12h"===t)r.hour12=!0,r.hour="numeric";else if("24h"===t)r.hour12=!1;else{const e=a?.locale?.time_format;"12"===e?(r.hour12=!0,r.hour="numeric"):"24"===e&&(r.hour12=!1)}try{return new Intl.DateTimeFormat(i,r).format(e)}catch{return`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`}}function Ke(e){return String(Math.max(0,Math.floor(e))).padStart(2,"0")}const Xe=[{name:"title",label:"Card Title (optional)",selector:{text:{}}}],et=[{type:"grid",name:"",schema:[{name:"show_hijri_date",label:"Show Hijri Date",selector:{boolean:{}}},{name:"show_gregorian_date",label:"Show Gregorian Date",selector:{boolean:{}}}]},{name:"hijri_offset",label:"Hijri Date Offset (moon sighting)",selector:{number:{min:-2,max:2,step:1,mode:"slider",unit_of_measurement:"days"}}}],tt=[{type:"grid",name:"",schema:[{name:"show_progress_bar",label:"Show Progress Bar",selector:{boolean:{}}},{name:"compact",label:"Compact Spacing",selector:{boolean:{}}}]},{name:"font_scale",label:"Font Size Scale",selector:{number:{min:.8,max:1.4,step:.05,mode:"slider",unit_of_measurement:"×"}}}],at=[{type:"grid",name:"",schema:[{name:"show_sunrise",label:"Include Sunrise (Optional)",selector:{boolean:{}}},{name:"show_midnight",label:"Include Midnight (Optional)",selector:{boolean:{}}}]}],it=[{name:"overlay_opacity",label:"Scrim Overlay Opacity",selector:{number:{min:0,max:1,step:.05,mode:"slider"}}}],rt=[{type:"grid",name:"",schema:[{name:"language",label:"Card Language (auto-switches RTL)",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Auto (Follow Home Assistant)"},...Fe.map(e=>({value:e,label:qe[e].nativeName}))]}}},{name:"time_format",label:"Clock Format",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Auto (Home Assistant Locale)"},{value:"12h",label:"12-hour (AM/PM)"},{value:"24h",label:"24-hour"}]}}}]}],nt=xe.map(e=>({name:e,label:`${Ae[e].nameEn} (${$e[e]})`,selector:{entity:{domain:"sensor"}}})),st=[{value:"auto",label:"Auto"},{value:"default",label:"Everyday"},{value:"ramadan",label:"Ramadan"},{value:"eid_al_fitr",label:"Eid al-Fitr"},{value:"hajj",label:"Hajj"},{value:"eid_al_adha",label:"Eid al-Adha"},{value:"islamic_new_year",label:"Muharram"}];class ot extends oe{constructor(){super(...arguments),this._computeLabel=e=>e.label??e.name}setConfig(e){this._config={...Ce,...e,entities:{...e.entities??{}},backgrounds:{...e.backgrounds??{}},backgrounds_dark:{...e.backgrounds_dark??{}}}}_updateConfig(e){if(!this._config)return;const t={...this._config,...e};t.title&&String(t.title).trim()||delete t.title,"language"in e&&delete t.use_arabic_names,t.entities&&0===Object.keys(t.entities).length&&delete t.entities,t.backgrounds&&0===Object.keys(t.backgrounds).length&&delete t.backgrounds,t.backgrounds_dark&&0===Object.keys(t.backgrounds_dark).length&&delete t.backgrounds_dark,this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}_toggleSection(e,t=!1){t||(this._openSection=this._openSection===e?void 0:e)}_setLayout(e){this._updateConfig({layout:e})}_setCountdownFormat(e){this._updateConfig({countdown_format:e})}_setPreviewEvent(e){this._updateConfig({preview_event:e})}_setOverlayStyle(e){this._updateConfig({overlay_style:e})}_buildPackUrls(e,t="default.webp"){const a=`/local/prayer-card/${e}`;return{default:`${a}/${t}`,ramadan:`${a}/ramadan.webp`,eid_al_fitr:`${a}/eid_al_fitr.webp`,hajj:`${a}/hajj.webp`,eid_al_adha:`${a}/eid_al_adha.webp`,islamic_new_year:`${a}/islamic_new_year.webp`}}_getSelectedDefaultFilename(){const e=this._config?.backgrounds?.default?.trim()??"";for(const t of Pe)if(e.endsWith(`/${t.filename}`))return t.filename}_applyBackgroundPack(e){if("builtin"===e)return void this._updateConfig({backgrounds:{},backgrounds_dark:{},overlay_style:"auto",overlay_opacity:.55});const t=this._getSelectedDefaultFilename()??"default.webp";"auto"!==e?this._updateConfig({backgrounds:this._buildPackUrls(e,t),backgrounds_dark:{},overlay_style:e,overlay_opacity:"light"===e?.25:.35}):this._updateConfig({backgrounds:this._buildPackUrls("light",t),backgrounds_dark:this._buildPackUrls("dark",t),overlay_style:"auto",overlay_opacity:.3})}_selectDefaultVariant(e){if(!this._config)return;const t={...this._config.backgrounds??{}},a={...this._config.backgrounds_dark??{}},i=Object.values(a).some(e=>Boolean(e?.trim())),r=t.default?.trim()??"";if(i||"auto"===(this._config.overlay_style??"auto"))return t.default=`/local/prayer-card/light/${e}`,a.default=`/local/prayer-card/dark/${e}`,void this._updateConfig({backgrounds:t,backgrounds_dark:a,overlay_style:"auto"});const n=r.includes("/dark/")||"dark"===this._config.overlay_style?"dark":"light";t.default=`/local/prayer-card/${n}/${e}`,this._updateConfig({backgrounds:t})}_handleBackgroundInput(e,t,a="default"){if(!this._config)return;const i={...("dark"===a?this._config.backgrounds_dark:this._config.backgrounds)??{}},r=t.trim();r?i[e]=r:delete i[e],this._updateConfig("dark"===a?{backgrounds_dark:i}:{backgrounds:i})}_handleEntitiesChanged(e){if(!this._config)return;const t={};for(const a of xe){const i=e.detail.value[a]?.trim();i&&(t[a]=i)}this._updateConfig({entities:t})}_headerSummary(){if(!this._config)return"";if(!(this._config.show_header??!0))return"Hidden";const e=[];(this._config.show_hijri_date??!0)&&e.push("Hijri"),(this._config.show_gregorian_date??!0)&&e.push("Gregorian");const t=this._config.hijri_offset??0;return 0!==t&&e.push(`Offset ${t>0?`+${t}`:t}d`),e.length>0?e.join(" · "):"Event badge only"}_countdownSummary(){if(!this._config)return"";return[(this._config.countdown_format??"hh:mm:ss").toUpperCase(),this._config.show_progress_bar??!0?"Progress bar":"Divider",`${Ue(this._config.font_scale)}× font`].join(" · ")}_prayersSummary(){if(!this._config)return"";const e=[];return this._config.show_sunrise&&e.push("Sunrise"),this._config.show_midnight&&e.push("Midnight"),e.length>0?`5 main prayers + ${e.join(" + ")}`:"5 main prayers only"}_themesSummary(){if(!this._config)return"";const e=this._config.preview_event??"auto",t="auto"===e?"Auto event":`Preview: ${je[e].en}`,a=Object.values(this._config.backgrounds??{}).filter(e=>Boolean(e?.trim())).length,i=Object.values(this._config.backgrounds_dark??{}).filter(e=>Boolean(e?.trim())).length,r=a>0&&i>0?"Auto light/dark pack":a>0?`${a} custom`:i>0?`${i} dark custom`:"Built-in artwork",n=this._config.overlay_style??"auto";return[t,r,`${"auto"===n?"Auto scrim":"light"===n?"Light scrim":"Dark scrim"} ${`${Math.round(100*Ie(this._config.overlay_opacity))}%`}`].join(" · ")}_regionSummary(){if(!this._config)return"";const e=this.hass?.locale?.language||this.hass?.language,t=Ze(this._config.language,this._config.use_arabic_names,e),a=this._config.language&&"auto"!==this._config.language?t.translations.nativeName:`Auto (${t.translations.code.toUpperCase()})`,i=this._config.time_format??"auto",r="auto"===i?"Auto clock":"12h"===i?"12h":"24h";return`${a}${t.isRtl?" · RTL":""} · ${r}`}_entitiesSummary(){if(!this._config)return"";const e=Object.values(this._config.entities??{}).filter(e=>Boolean(e?.trim())).length;if(e>0)return`${e} custom override${1===e?"":"s"}`;const t=function(e){const t={};if(!e?.states)return t;const a={};for(const i of xe){const r=We(i,e,a);e.states[r]&&(t[i]=r)}return t}(this.hass),a=["fajr","dhuhr","asr","maghrib","isha"].filter(e=>Boolean(t[e])).length;return a>0?`${a}/5 main sensors auto-detected`:"Auto-detect standard sensors"}_renderSectionHead(e){const t=Boolean(e.hidden),a=this._openSection===e.key&&!t;return G`
      <div
        class="section-head"
        role="button"
        tabindex="0"
        aria-expanded=${a}
        @click=${()=>this._toggleSection(e.key,t)}
        @keydown=${a=>{"Enter"!==a.key&&" "!==a.key||(a.preventDefault(),this._toggleSection(e.key,t))}}
      >
        <div class="section-icon">
          <ha-icon icon=${e.icon}></ha-icon>
        </div>
        <div class="section-titles">
          <div class="section-name">${e.title}</div>
          <div class="section-summary">${e.summary}</div>
        </div>
        ${e.onToggle?G`
              <ha-switch
                .checked=${Boolean(e.toggleChecked)}
                aria-label=${`Toggle ${e.title}`}
                @click=${e=>e.stopPropagation()}
                @change=${t=>e.onToggle?.(t.target.checked)}
              ></ha-switch>
            `:q}
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </div>
    `}render(){if(!this.hass||!this._config)return q;const e=this._config,t=e.layout??Ce.layout,a=e.show_header??Ce.show_header,i=e.countdown_format??Ce.countdown_format,r=e.preview_event??Ce.preview_event,n=e.overlay_style??Ce.overlay_style,s=Ue(e.font_scale),o=e.language&&"auto"!==e.language?e.language:e.use_arabic_names?"ar":Ce.language,l={};for(const t of xe)l[t]=e.entities?.[t]??"";return G`
      <div class="editor-root">
        <!-- Quick Layout Switcher + Optional Title -->
        <div class="essentials">
          <div class="field-label">Card Orientation</div>
          <div class="segmented-grid two-col">
            <button
              type="button"
              class="seg-card ${"horizontal"===t?"active":""}"
              @click=${()=>this._setLayout("horizontal")}
            >
              <ha-icon icon="mdi:view-column-outline"></ha-icon>
              <div class="seg-text">
                <span class="seg-title">Horizontal</span>
                <span class="seg-sub">Compact landscape</span>
              </div>
            </button>
            <button
              type="button"
              class="seg-card ${"vertical"===t?"active":""}"
              @click=${()=>this._setLayout("vertical")}
            >
              <ha-icon icon="mdi:view-agenda-outline"></ha-icon>
              <div class="seg-text">
                <span class="seg-title">Vertical</span>
                <span class="seg-sub">Stacked list</span>
              </div>
            </button>
          </div>

          <ha-form
            .hass=${this.hass}
            .data=${{title:e.title??""}}
            .schema=${Xe}
            .computeLabel=${this._computeLabel}
            @value-changed=${e=>this._updateConfig(e.detail.value)}
          ></ha-form>
        </div>

        <!-- Unified Accordion Sections (clock-weather-card inspired) -->
        <div class="sections">
          <!-- 1. Header & Dates -->
          <div
            class="section ${a?"":"hidden"} ${"header"===this._openSection&&a?"open":""}"
          >
            ${this._renderSectionHead({key:"header",icon:"mdi:calendar-month-outline",title:"Header & Dates",summary:this._headerSummary(),hidden:!a,toggleChecked:a,onToggle:e=>{this._updateConfig({show_header:e}),e||"header"!==this._openSection||(this._openSection=void 0)}})}
            ${"header"===this._openSection&&a?G`
                  <div class="section-body">
                    <ha-form
                      .hass=${this.hass}
                      .data=${{show_hijri_date:e.show_hijri_date??!0,show_gregorian_date:e.show_gregorian_date??!0,hijri_offset:e.hijri_offset??0}}
                      .schema=${et}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${e=>this._updateConfig(e.detail.value)}
                    ></ha-form>
                  </div>
                `:q}
          </div>

          <!-- 2. Countdown & Typography -->
          <div
            class="section ${"countdown"===this._openSection?"open":""}"
          >
            ${this._renderSectionHead({key:"countdown",icon:"mdi:timer-outline",title:"Countdown & Typography",summary:this._countdownSummary()})}
            ${"countdown"===this._openSection?G`
                  <div class="section-body">
                    <div class="sub-group">
                      <div class="field-label">Countdown Format</div>
                      <div class="pill-row">
                        <button
                          type="button"
                          class="pill-btn ${"hh:mm:ss"===i?"active":""}"
                          @click=${()=>this._setCountdownFormat("hh:mm:ss")}
                        >
                          HH:MM:SS (with seconds)
                        </button>
                        <button
                          type="button"
                          class="pill-btn ${"hh:mm"===i?"active":""}"
                          @click=${()=>this._setCountdownFormat("hh:mm")}
                        >
                          HH:MM (minutes)
                        </button>
                      </div>
                    </div>

                    <ha-form
                      .hass=${this.hass}
                      .data=${{show_progress_bar:e.show_progress_bar??!0,compact:e.compact??!1,font_scale:s}}
                      .schema=${tt}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${e=>this._updateConfig(e.detail.value)}
                    ></ha-form>

                    ${1!==s?G`
                          <div class="inline-actions">
                            <button
                              type="button"
                              class="text-btn"
                              @click=${()=>this._updateConfig({font_scale:1})}
                            >
                              <ha-icon icon="mdi:restore"></ha-icon>
                              Reset font scale to 1.0×
                            </button>
                          </div>
                        `:q}
                  </div>
                `:q}
          </div>

          <!-- 3. Prayer Times -->
          <div class="section ${"prayers"===this._openSection?"open":""}">
            ${this._renderSectionHead({key:"prayers",icon:"mdi:mosque",title:"Prayer Times",summary:this._prayersSummary()})}
            ${"prayers"===this._openSection?G`
                  <div class="section-body">
                    <p class="helper-text">
                      The 5 obligatory prayers (Fajr, Dhuhr, Asr, Maghrib, Isha)
                      are always displayed. Toggle optional sun/night times
                      below:
                    </p>
                    <ha-form
                      .hass=${this.hass}
                      .data=${{show_sunrise:e.show_sunrise??!1,show_midnight:e.show_midnight??!1}}
                      .schema=${at}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${e=>this._updateConfig(e.detail.value)}
                    ></ha-form>
                  </div>
                `:q}
          </div>

          <!-- 4. Event Themes & Backgrounds -->
          <div class="section ${"themes"===this._openSection?"open":""}">
            ${this._renderSectionHead({key:"themes",icon:"mdi:image-multiple-outline",title:"Event Themes & Backgrounds",summary:this._themesSummary()})}
            ${"themes"===this._openSection?G`
                  <div class="section-body">
                    <div class="sub-group">
                      <div class="field-label">Preview Islamic Event Theme</div>
                      <div class="pill-row">
                        ${st.map(e=>G`
                            <button
                              type="button"
                              class="pill-btn ${r===e.value?"active":""}"
                              @click=${()=>this._setPreviewEvent(e.value)}
                            >
                              ${e.label}
                            </button>
                          `)}
                      </div>
                    </div>

                    <div class="sub-group">
                      <div class="field-label">Readability Scrim Tone</div>
                      <div class="pill-row">
                        <button
                          type="button"
                          class="pill-btn ${"auto"===n?"active":""}"
                          @click=${()=>this._setOverlayStyle("auto")}
                        >
                          <ha-icon icon="mdi:theme-light-dark"></ha-icon>
                          Auto (Follow HA)
                        </button>
                        <button
                          type="button"
                          class="pill-btn ${"dark"===n?"active":""}"
                          @click=${()=>this._setOverlayStyle("dark")}
                        >
                          <ha-icon icon="mdi:weather-night"></ha-icon>
                          Dark
                        </button>
                        <button
                          type="button"
                          class="pill-btn ${"light"===n?"active":""}"
                          @click=${()=>this._setOverlayStyle("light")}
                        >
                          <ha-icon icon="mdi:weather-sunny"></ha-icon>
                          Light
                        </button>
                      </div>
                    </div>

                    <ha-form
                      .hass=${this.hass}
                      .data=${{overlay_opacity:Ie(e.overlay_opacity)}}
                      .schema=${it}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${e=>this._updateConfig(e.detail.value)}
                    ></ha-form>

                    <div class="sub-group">
                      <div class="field-label">Quick Background Presets</div>
                      <div class="pill-row">
                        <button
                          type="button"
                          class="pill-btn"
                          @click=${()=>this._applyBackgroundPack("auto")}
                        >
                          <ha-icon icon="mdi:theme-light-dark"></ha-icon>
                          Auto Pack
                        </button>
                        <button
                          type="button"
                          class="pill-btn"
                          @click=${()=>this._applyBackgroundPack("dark")}
                        >
                          <ha-icon icon="mdi:moon-waning-crescent"></ha-icon>
                          Dark Pack
                        </button>
                        <button
                          type="button"
                          class="pill-btn"
                          @click=${()=>this._applyBackgroundPack("light")}
                        >
                          <ha-icon icon="mdi:white-balance-sunny"></ha-icon>
                          Light Pack
                        </button>
                        <button
                          type="button"
                          class="pill-btn"
                          @click=${()=>this._applyBackgroundPack("builtin")}
                        >
                          <ha-icon icon="mdi:restore"></ha-icon>
                          Built-in
                        </button>
                      </div>
                      <p class="helper-text">
                        <strong>Auto Pack</strong> switches between
                        <code>/local/prayer-card/light/*.webp</code> and
                        <code>/dark/*.webp</code> with Home Assistant's theme.
                      </p>
                    </div>

                    <div class="sub-group">
                      <div class="field-label">Everyday Default Artwork</div>
                      <div class="pill-row">
                        ${Pe.map(e=>{const t=this._getSelectedDefaultFilename()===e.filename;return G`
                            <button
                              type="button"
                              class="pill-btn ${t?"active":""}"
                              @click=${()=>this._selectDefaultVariant(e.filename)}
                            >
                              ${e.label}
                            </button>
                          `})}
                      </div>
                    </div>

                    <div class="bg-list">
                      ${Ee.map(t=>{const a=e.backgrounds?.[t]??"",i=Be(t,e.backgrounds,n,e.backgrounds_dark,Ne(this.hass));return G`
                          <div class="bg-row">
                            <div
                              class="bg-swatch"
                              title=${je[t].description}
                              style=${ve({"background-image":i.backgroundImage})}
                            ></div>
                            <ha-form
                              class="bg-input"
                              .hass=${this.hass}
                              .data=${{url:a}}
                              .schema=${[{name:"url",label:je[t].description,selector:{text:{}}}]}
                              .computeLabel=${this._computeLabel}
                              @value-changed=${e=>this._handleBackgroundInput(t,e.detail.value.url??"","default")}
                            ></ha-form>
                          </div>
                        `})}
                    </div>

                    <details class="dark-bg-details">
                      <summary class="dark-bg-summary">
                        <span>Optional: Dark-Mode Background Overrides</span>
                        ${Object.values(e.backgrounds_dark??{}).filter(e=>Boolean(e?.trim())).length>0?G`<span class="dark-bg-badge">
                              ${Object.values(e.backgrounds_dark??{}).filter(e=>Boolean(e?.trim())).length}
                              set
                            </span>`:q}
                      </summary>
                      <p class="helper-text">
                        Only needed if you want different images when Home
                        Assistant is in dark mode. Leave blank to reuse the main
                        image above with a dark scrim.
                      </p>
                      <div class="bg-list dark-bg-list">
                        ${Ee.map(t=>{const a=e.backgrounds_dark?.[t]??"",i=Be(t,e.backgrounds_dark,"dark",void 0,!0);return G`
                            <div class="bg-row">
                              <div
                                class="bg-swatch"
                                title=${`${je[t].description} (Dark)`}
                                style=${ve({"background-image":i.backgroundImage})}
                              ></div>
                              <ha-form
                                class="bg-input"
                                .hass=${this.hass}
                                .data=${{url:a}}
                                .schema=${[{name:"url",label:`${je[t].description} (Dark)`,selector:{text:{}}}]}
                                .computeLabel=${this._computeLabel}
                                @value-changed=${e=>this._handleBackgroundInput(t,e.detail.value.url??"","dark")}
                              ></ha-form>
                            </div>
                          `})}
                      </div>
                    </details>
                  </div>
                `:q}
          </div>
        </div>

        <!-- Secondary Outlined Groups -->
        <ha-expansion-panel outlined class="group">
          <div slot="header" class="panel-header">
            <ha-icon icon="mdi:earth"></ha-icon>
            <div class="panel-titles">
              <div class="panel-name">Language &amp; Region</div>
              <div class="panel-summary">${this._regionSummary()}</div>
            </div>
          </div>
          <div class="panel-body">
            <ha-form
              .hass=${this.hass}
              .data=${{language:o,time_format:e.time_format??Ce.time_format}}
              .schema=${rt}
              .computeLabel=${this._computeLabel}
              @value-changed=${e=>this._updateConfig(e.detail.value)}
            ></ha-form>
          </div>
        </ha-expansion-panel>

        <ha-expansion-panel outlined class="group">
          <div slot="header" class="panel-header">
            <ha-icon icon="mdi:tune-variant"></ha-icon>
            <div class="panel-titles">
              <div class="panel-name">Prayer Entities (Optional)</div>
              <div class="panel-summary">${this._entitiesSummary()}</div>
            </div>
          </div>
          <div class="panel-body">
            <p class="helper-text">
              Home Assistant's built-in <code>islamic_prayer_times</code>
              sensors are mapped automatically. Select any sensor below only if
              you want to override the default entity.
            </p>
            <ha-form
              .hass=${this.hass}
              .data=${l}
              .schema=${nt}
              .computeLabel=${this._computeLabel}
              @value-changed=${this._handleEntitiesChanged}
            ></ha-form>
          </div>
        </ha-expansion-panel>
      </div>
    `}}ot.styles=s`
    :host {
      display: block;
    }

    .editor-root {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .essentials {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .field-label {
      font-size: 0.82rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin-bottom: 6px;
    }

    /* Visual Segmented Cards (Layout Switcher) */
    .segmented-grid {
      display: grid;
      gap: 8px;
    }

    .segmented-grid.two-col {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .seg-card {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color);
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font-family: inherit;
      text-align: start;
      cursor: pointer;
      transition: border-color 140ms ease, background-color 140ms ease;
    }

    .seg-card:hover {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.06);
    }

    .seg-card.active {
      border-color: var(--primary-color);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
    }

    .seg-card ha-icon {
      color: var(--secondary-text-color);
      flex: none;
    }

    .seg-card.active ha-icon {
      color: var(--primary-color);
    }

    .seg-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .seg-title {
      font-size: 0.9rem;
      font-weight: 600;
      line-height: 1.2;
    }

    .seg-sub {
      font-size: 0.76rem;
      color: var(--secondary-text-color);
      line-height: 1.2;
    }

    /* Unified Accordion Sections Container */
    .sections {
      border: 1px solid var(--divider-color);
      border-radius: var(--ha-card-border-radius, 12px);
      overflow: hidden;
    }

    .section + .section {
      border-top: 1px solid var(--divider-color);
    }

    .section-head {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 12px 12px 16px;
      cursor: pointer;
      outline: none;
      transition: background-color 120ms ease;
    }

    .section-head:hover,
    .section-head:focus-visible {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.06);
    }

    .section.hidden .section-head {
      cursor: default;
    }

    .section-icon {
      display: grid;
      place-items: center;
      flex: none;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      color: var(--primary-color);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      transition: color 120ms ease, background-color 120ms ease;
    }

    .section.hidden .section-icon {
      color: var(--disabled-text-color, #bdbdbd);
      background: var(--secondary-background-color);
    }

    .section-titles {
      flex: 1;
      min-width: 0;
    }

    .section-name {
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--primary-text-color);
    }

    .section.hidden .section-name {
      color: var(--secondary-text-color);
    }

    .section-summary {
      color: var(--secondary-text-color);
      font-size: 0.82rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-top: 1px;
    }

    .chevron {
      color: var(--secondary-text-color);
      transition: transform 150ms ease;
      flex: none;
    }

    .section.open .chevron {
      transform: rotate(180deg);
    }

    .section.hidden .chevron {
      visibility: hidden;
    }

    .section-body {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 6px 16px 16px;
    }

    .sub-group {
      display: flex;
      flex-direction: column;
    }

    /* Interactive Pills */
    .pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 120ms ease, background-color 120ms ease,
        color 120ms ease;
    }

    .pill-btn ha-icon {
      --mdc-icon-size: 15px;
    }

    .pill-btn:hover {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
    }

    .pill-btn.active {
      border-color: var(--primary-color);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
      color: var(--primary-color);
      font-weight: 600;
    }

    .inline-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: -6px;
    }

    .text-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: none;
      background: transparent;
      color: var(--primary-color);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 500;
      cursor: pointer;
      padding: 4px 6px;
      border-radius: 6px;
    }

    .text-btn ha-icon {
      --mdc-icon-size: 16px;
    }

    .text-btn:hover {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
    }

    /* Background Rows with Live 2:1 Swatch Previews */
    .bg-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .bg-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .bg-swatch {
      width: 56px;
      height: 28px;
      flex: none;
      border-radius: 6px;
      border: 1px solid var(--divider-color);
      background-color: var(--card-background-color, #1c1c1c);
      background-size: cover;
      background-position: center;
    }

    .bg-input {
      flex: 1;
      width: 100%;
    }

    .dark-bg-details {
      border: 1px solid var(--divider-color);
      border-radius: 10px;
      padding: 8px 12px;
      background: var(--secondary-background-color, transparent);
    }

    .dark-bg-summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      font-size: 0.84rem;
      font-weight: 500;
      color: var(--primary-text-color);
      user-select: none;
    }

    .dark-bg-badge {
      font-size: 0.72rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      color: var(--primary-color);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
    }

    .dark-bg-list {
      margin-top: 10px;
    }

    /* Outlined Expansion Panels */
    .panel-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 0;
    }

    .panel-header ha-icon {
      color: var(--secondary-text-color);
      flex: none;
    }

    .panel-titles {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .panel-name {
      font-weight: 500;
      line-height: 1.25;
    }

    .panel-summary {
      font-size: 0.8rem;
      color: var(--secondary-text-color);
      line-height: 1.25;
    }

    .panel-body {
      padding: 8px 4px 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .helper-text {
      margin: 4px 0 0;
      font-size: 0.8rem;
      line-height: 1.45;
      color: var(--secondary-text-color);
    }

    code {
      font-family: var(--code-font-family, monospace);
      font-size: 0.82em;
      padding: 1px 4px;
      border-radius: 4px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
  `,e([he({attribute:!1})],ot.prototype,"hass",void 0),e([pe()],ot.prototype,"_config",void 0),e([pe()],ot.prototype,"_openSection",void 0),customElements.get(we)||customElements.define(we,ot);const lt=s`
  :host {
    display: block;
    width: 100%;
    height: 100%;
    container-type: inline-size;
    container-name: prayer-card;
    --ipt-radius: var(--ha-card-border-radius, 12px);
    --ipt-primary: var(--primary-color, #03a9f4);
    --ipt-card-bg: var(
      --ha-card-background,
      var(--card-background-color, #1c1c1c)
    );
    --ipt-font-scale: 1;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  ha-card {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: var(--ipt-radius);
    background-color: var(--ipt-card-bg);
    color: var(--primary-text-color);
    transition: border-color 0.3s ease;
  }

  /* Dedicated background layer so RTL mode can mirror artwork cleanly without flipping text */
  .bg-layer {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    pointer-events: none;
    z-index: 0;
    transition: background-image 0.4s ease, transform 0.35s ease;
  }

  ha-card[dir='rtl'] .bg-layer {
    transform: scaleX(-1);
  }

  /* Scrim overlay for custom images and rich event artwork */
  .scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
    transition: background 0.35s ease;
  }

  ha-card.has-media.scrim-dark {
    color: #ffffff;
    --ipt-text-primary: #ffffff;
    --ipt-text-secondary: rgba(255, 255, 255, 0.8);
    --ipt-text-muted: rgba(255, 255, 255, 0.6);
    --ipt-row-bg: rgba(12, 18, 32, 0.36);
    --ipt-row-border: rgba(255, 255, 255, 0.15);
    --ipt-row-active-bg: rgba(255, 255, 255, 0.2);
    --ipt-row-passed-opacity: 0.6;
    --ipt-progress-track: rgba(255, 255, 255, 0.22);
    --ipt-pill-bg: rgba(255, 255, 255, 0.15);
    --ipt-pill-border: rgba(255, 255, 255, 0.24);
  }

  ha-card.has-media.scrim-light {
    color: #111827;
    --ipt-text-primary: #111827;
    --ipt-text-secondary: rgba(17, 24, 39, 0.78);
    --ipt-text-muted: rgba(17, 24, 39, 0.58);
    --ipt-row-bg: rgba(255, 255, 255, 0.62);
    --ipt-row-border: rgba(17, 24, 39, 0.12);
    --ipt-row-active-bg: rgba(255, 255, 255, 0.86);
    --ipt-row-passed-opacity: 0.58;
    --ipt-progress-track: rgba(17, 24, 39, 0.18);
    --ipt-pill-bg: rgba(255, 255, 255, 0.76);
    --ipt-pill-border: rgba(17, 24, 39, 0.14);
  }

  ha-card.theme-native {
    color: var(--primary-text-color);
    --ipt-text-primary: var(--primary-text-color);
    --ipt-text-secondary: var(--secondary-text-color);
    --ipt-text-muted: var(--secondary-text-color);
    --ipt-row-bg: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
    --ipt-row-border: var(--divider-color, rgba(127, 127, 127, 0.2));
    --ipt-row-active-bg: color-mix(in srgb, var(--ipt-primary) 14%, transparent);
    --ipt-row-passed-opacity: 0.56;
    --ipt-progress-track: var(--divider-color, rgba(127, 127, 127, 0.24));
    --ipt-pill-bg: color-mix(in srgb, var(--ipt-primary) 12%, transparent);
    --ipt-pill-border: color-mix(in srgb, var(--ipt-primary) 28%, transparent);
  }

  .card-content {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  /* =========================================================
     HORIZONTAL (LANDSCAPE) LAYOUT — DEFAULT
     Compact proportions similar to energy-sky-card (~3:2)
     ========================================================= */
  ha-card.layout-horizontal .card-content {
    padding: 18px 20px 16px;
    gap: 14px;
    min-height: 205px;
    justify-content: space-between;
  }

  ha-card.layout-horizontal.compact .card-content {
    padding: 12px 14px 12px;
    gap: 10px;
    min-height: 168px;
  }

  .h-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    min-width: 0;
  }

  .h-hero {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .h-eyebrow {
    font-size: calc(clamp(0.76rem, 2.2cqi, 0.86rem) * var(--ipt-font-scale));
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--ipt-accent, var(--ipt-primary));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .h-countdown {
    font-size: calc(clamp(2.05rem, 8.2cqi, 3.2rem) * var(--ipt-font-scale));
    font-weight: 300;
    line-height: 1.02;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    direction: ltr;
    unicode-bidi: isolate;
    align-self: flex-start;
    white-space: nowrap;
    color: var(--ipt-text-primary);
  }

  ha-card.layout-horizontal.compact .h-countdown {
    font-size: calc(clamp(1.75rem, 7cqi, 2.5rem) * var(--ipt-font-scale));
  }

  .h-next-subtitle {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 7px;
    margin-top: 3px;
    font-size: calc(clamp(1rem, 3.2cqi, 1.2rem) * var(--ipt-font-scale));
    font-weight: 600;
    color: var(--ipt-text-primary);
  }

  .h-next-time {
    font-weight: 500;
    color: var(--ipt-text-secondary);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .h-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: end;
    gap: 4px;
    min-width: 0;
    max-width: 52%;
    flex: 0 1 auto;
  }

  .h-dates {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 3px;
    max-width: 100%;
    font-size: calc(clamp(0.82rem, 2.5cqi, 0.96rem) * var(--ipt-font-scale));
    line-height: 1.28;
    color: var(--ipt-text-secondary);
  }

  .h-dates .hijri-date,
  .h-dates .gregorian-date {
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .h-divider-wrap {
    width: 100%;
  }

  .h-divider-line {
    height: 1px;
    width: 100%;
    background: var(--ipt-progress-track);
  }

  .h-progress-track {
    height: 3px;
    width: 100%;
    border-radius: 999px;
    background: var(--ipt-progress-track);
    overflow: hidden;
  }

  .h-progress-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--ipt-accent, var(--ipt-primary));
    transition: width 0.8s linear;
  }

  /* Horizontal prayer strip — stays a clean single row across desktop & mobile */
  .prayer-strip {
    display: grid;
    grid-template-columns: repeat(var(--ipt-cols, 5), minmax(0, 1fr));
    gap: 8px;
    width: 100%;
  }

  ha-card.layout-horizontal.compact .prayer-strip {
    gap: 5px;
  }

  .prayer-tile {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 5px;
    padding: 10px 4px;
    border-radius: calc(var(--ipt-radius) * 0.72);
    background: var(--ipt-row-bg);
    border: 1px solid var(--ipt-row-border);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    min-width: 0;
    overflow: hidden;
    user-select: none;
    transition: background-color 0.2s ease, border-color 0.2s ease,
      opacity 0.2s ease;
  }

  ha-card.layout-horizontal.compact .prayer-tile {
    padding: 7px 4px;
    gap: 3px;
  }

  .prayer-tile.passed {
    opacity: var(--ipt-row-passed-opacity);
  }

  .prayer-tile.current {
    opacity: 0.96;
    border-color: color-mix(
      in srgb,
      var(--ipt-accent, var(--ipt-primary)) 45%,
      transparent
    );
  }

  .prayer-tile.next {
    opacity: 1;
    background: var(--ipt-row-active-bg);
    border-color: var(--ipt-accent, var(--ipt-primary));
    box-shadow: 0 0 0 1px
      color-mix(in srgb, var(--ipt-accent, var(--ipt-primary)) 35%, transparent);
  }

  .tile-header {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    max-width: 100%;
    color: var(--ipt-text-secondary);
  }

  .tile-header ha-icon {
    --mdc-icon-size: 14px;
    flex-shrink: 0;
  }

  .prayer-tile.next .tile-header,
  .prayer-tile.current .tile-header {
    color: var(--ipt-accent, var(--ipt-primary));
  }

  .tile-name {
    font-size: calc(clamp(0.66rem, 1.9cqi, 0.82rem) * var(--ipt-font-scale));
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.015em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }

  .tile-name.arabic {
    text-transform: none;
    letter-spacing: 0;
    font-size: calc(clamp(0.86rem, 2.6cqi, 1rem) * var(--ipt-font-scale));
  }

  .tile-time {
    font-size: calc(clamp(0.88rem, 2.9cqi, 1.15rem) * var(--ipt-font-scale));
    font-weight: 700;
    line-height: 1.15;
    font-variant-numeric: tabular-nums;
    color: var(--ipt-text-primary);
    white-space: nowrap;
    direction: ltr;
    unicode-bidi: isolate;
  }

  ha-card.layout-horizontal.compact .tile-time {
    font-size: calc(clamp(0.8rem, 2.6cqi, 1rem) * var(--ipt-font-scale));
  }

  .tile-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--ipt-accent, var(--ipt-primary));
    position: absolute;
    top: 5px;
    inset-inline-end: 5px;
  }

  /* =========================================================
     VERTICAL (LIST) LAYOUT — OPTIONAL FLIP VIEW
     ========================================================= */
  ha-card.layout-vertical .card-content {
    padding: 16px;
    gap: 14px;
  }

  ha-card.layout-vertical.compact .card-content {
    padding: 12px;
    gap: 10px;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }

  .header-main {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .title-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .card-title {
    margin: 0;
    font-size: calc(1.2rem * var(--ipt-font-scale));
    font-weight: 600;
    line-height: 1.25;
    color: var(--ipt-text-primary);
    letter-spacing: 0.01em;
  }

  .event-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 100%;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: calc(clamp(0.74rem, 2.2cqi, 0.84rem) * var(--ipt-font-scale));
    font-weight: 600;
    letter-spacing: 0.02em;
    background: var(--ipt-pill-bg);
    border: 1px solid var(--ipt-pill-border);
    color: var(--ipt-accent, var(--ipt-primary));
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .event-pill ha-icon {
    --mdc-icon-size: 14px;
    flex-shrink: 0;
  }

  .preview-tag {
    font-size: 0.68rem;
    opacity: 0.78;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .dates {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    font-size: calc(0.94rem * var(--ipt-font-scale));
    line-height: 1.3;
    color: var(--ipt-text-secondary);
  }

  .hijri-date {
    font-weight: 600;
    color: var(--ipt-text-primary);
    opacity: 0.94;
  }

  .date-sep {
    opacity: 0.5;
  }

  /* Vertical Hero Countdown Banner */
  .hero {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
    border-radius: calc(var(--ipt-radius) * 0.85);
    background: var(--ipt-row-bg);
    border: 1px solid var(--ipt-row-border);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  ha-card.layout-vertical.compact .hero {
    padding: 10px 12px;
    gap: 8px;
  }

  .hero-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  .hero-next-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .hero-eyebrow {
    font-size: calc(0.8rem * var(--ipt-font-scale));
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--ipt-accent, var(--ipt-primary));
  }

  .hero-prayer-name {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 8px;
    font-size: calc(clamp(1.25rem, 4.5cqi, 1.55rem) * var(--ipt-font-scale));
    font-weight: 700;
    line-height: 1.2;
    color: var(--ipt-text-primary);
  }

  .hero-prayer-at {
    font-size: calc(0.98rem * var(--ipt-font-scale));
    font-weight: 500;
    color: var(--ipt-text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .hero-countdown {
    text-align: end;
    flex-shrink: 0;
  }

  .countdown-value {
    font-size: calc(clamp(1.55rem, 5.5cqi, 2rem) * var(--ipt-font-scale));
    font-weight: 600;
    line-height: 1.08;
    letter-spacing: 0.01em;
    font-variant-numeric: tabular-nums;
    direction: ltr;
    unicode-bidi: isolate;
    color: var(--ipt-text-primary);
  }

  ha-card.layout-vertical.compact .countdown-value {
    font-size: calc(clamp(1.3rem, 4.5cqi, 1.6rem) * var(--ipt-font-scale));
  }

  .countdown-caption {
    font-size: calc(0.78rem * var(--ipt-font-scale));
    color: var(--ipt-text-secondary);
    margin-top: 2px;
  }

  /* Vertical Progress Bar */
  .progress-wrap {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .progress-track {
    height: 5px;
    border-radius: 999px;
    background: var(--ipt-progress-track);
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--ipt-accent, var(--ipt-primary));
    transition: width 0.8s linear;
  }

  .progress-labels {
    display: flex;
    justify-content: space-between;
    font-size: 0.68rem;
    color: var(--ipt-text-muted);
  }

  /* Vertical Prayer List */
  .prayer-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .prayer-row {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: calc(var(--ipt-radius) * 0.7);
    background: var(--ipt-row-bg);
    border: 1px solid var(--ipt-row-border);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    user-select: none;
    transition: background-color 0.2s ease, border-color 0.2s ease,
      opacity 0.2s ease;
  }

  ha-card.layout-vertical.compact .prayer-row {
    padding: 7px 10px;
  }

  .prayer-row.passed {
    opacity: var(--ipt-row-passed-opacity);
  }

  .prayer-row.current {
    opacity: 0.96;
    border-color: color-mix(
      in srgb,
      var(--ipt-accent, var(--ipt-primary)) 45%,
      transparent
    );
  }

  .prayer-row.next {
    opacity: 1;
    background: var(--ipt-row-active-bg);
    border-color: var(--ipt-accent, var(--ipt-primary));
    box-shadow: 0 0 0 1px
      color-mix(in srgb, var(--ipt-accent, var(--ipt-primary)) 35%, transparent);
  }

  .prayer-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.08);
    color: var(--ipt-text-secondary);
  }

  .prayer-row.next .prayer-icon,
  .prayer-row.current .prayer-icon {
    color: var(--ipt-accent, var(--ipt-primary));
  }

  .prayer-icon ha-icon {
    --mdc-icon-size: 18px;
  }

  .prayer-name-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .prayer-name {
    font-size: calc(1.04rem * var(--ipt-font-scale));
    font-weight: 500;
    color: var(--ipt-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .prayer-row.next .prayer-name {
    font-weight: 700;
  }

  .prayer-status-badge {
    font-size: calc(0.7rem * var(--ipt-font-scale));
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 2px 7px;
    border-radius: 999px;
    background: var(--ipt-pill-bg);
    color: var(--ipt-accent, var(--ipt-primary));
    border: 1px solid var(--ipt-pill-border);
    white-space: nowrap;
  }

  .prayer-time {
    font-size: calc(1.08rem * var(--ipt-font-scale));
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ipt-text-primary);
    white-space: nowrap;
    direction: ltr;
    unicode-bidi: isolate;
  }

  .prayer-row.next .prayer-time {
    font-weight: 700;
  }

  /* Empty / missing entities state */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 6px;
    padding: 18px 12px;
    border-radius: calc(var(--ipt-radius) * 0.75);
    background: var(--ipt-row-bg);
    border: 1px dashed var(--ipt-row-border);
    color: var(--ipt-text-secondary);
    font-size: 0.85rem;
  }

  .empty-state ha-icon {
    --mdc-icon-size: 28px;
    color: var(--ipt-accent, var(--ipt-primary));
  }

  /* =========================================================
     RESPONSIVE CONTAINER QUERIES (Adapts to actual card width
     on mobile phones, tablets, and narrow dashboard columns)
     ========================================================= */

  /* Standard mobile phones (~320px–440px card width):
     Keep the clean single horizontal row of 5 prayer tiles! */
  @container prayer-card (max-width: 440px) {
    ha-card.layout-horizontal .card-content {
      padding: 14px 12px 12px;
      gap: 10px;
      min-height: 175px;
    }

    .h-top {
      gap: 8px;
    }

    .prayer-strip {
      gap: 4px;
    }

    .prayer-tile {
      padding: 7px 2px;
      gap: 3px;
    }

    /* Stack icon cleanly above the prayer name so the label gets full tile width */
    .tile-header {
      flex-direction: column;
      gap: 2px;
    }

    .tile-header ha-icon {
      --mdc-icon-size: 15px;
    }

    .tile-name {
      letter-spacing: 0.01em;
    }

    .tile-time {
      font-size: calc(clamp(0.78rem, 2.6cqi, 0.98rem) * var(--ipt-font-scale));
      letter-spacing: -0.02em;
    }

    .tile-dot {
      width: 4px;
      height: 4px;
      top: 4px;
      inset-inline-end: 4px;
    }
  }

  /* When optional Sunrise + Midnight (6-7 tiles) are enabled on narrow mobile screens,
     allow graceful 3-column or 4-column wrapping instead of squeezing tiles unreadable */
  @container prayer-card (max-width: 380px) {
    .prayer-strip.many-items {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
  }

  /* Ultra-narrow cards / half-width mobile grid cells (< 300px) */
  @container prayer-card (max-width: 300px) {
    .h-top {
      flex-direction: column;
      gap: 6px;
    }

    .h-meta,
    .h-dates {
      align-items: flex-start;
      text-align: start;
      max-width: 100%;
    }

    .prayer-strip {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 5px;
    }

    .hero-top {
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }

    .hero-countdown {
      text-align: start;
    }
  }
`,ct=["en-u-ca-islamic-umalqura","en-u-ca-islamic-civil","en-u-ca-islamic"];let dt;function ht(e){let t=e.getDate(),a=e.getMonth()+1,i=e.getFullYear();a<3&&(i-=1,a+=12);const r=Math.floor(i/100),n=2-r+Math.floor(r/4),s=Math.floor(365.25*(i+4716))+Math.floor(30.6001*(a+1))+t+n-1524-1948440+10632,o=Math.floor((s-1)/10631),l=s-10631*o+354,c=Math.floor((10985-l)/5316)*Math.floor(50*l/17719)+Math.floor(l/5670)*Math.floor(43*l/15238),d=l-Math.floor((30-c)/15)*Math.floor(17719*c/50)-Math.floor(c/16)*Math.floor(15238*c/43)+29,h=Math.floor(24*d/709),p=d-Math.floor(709*h/24),u=30*o+c-30;return{day:Math.max(1,Math.min(30,p)),month:Math.max(1,Math.min(12,h)),year:u}}function pt(e,t=0){const a="number"!=typeof(i=t)||Number.isNaN(i)?0:Math.max(-2,Math.min(2,Math.round(i)));var i;const r=new Date(e.getFullYear(),e.getMonth(),e.getDate()+a,12,0,0);let n=1,s=1,o=1446;const l=function(){if(void 0!==dt)return dt;for(const e of ct)try{const t=new Intl.DateTimeFormat(e,{day:"numeric",month:"numeric",year:"numeric",numberingSystem:"latn"}),a=t.resolvedOptions();if(a.calendar&&a.calendar.startsWith("islamic"))return dt=t,dt}catch{}return dt=null,null}();if(l){const e=l.formatToParts(r),t=Number(e.find(e=>"day"===e.type)?.value),a=Number(e.find(e=>"month"===e.type)?.value),i=Number(e.find(e=>"year"===e.type)?.value);Number.isFinite(t)&&Number.isFinite(a)&&Number.isFinite(i)&&a>=1&&a<=12?(n=t,s=a,o=i):({day:n,month:s,year:o}=ht(r))}else({day:n,month:s,year:o}=ht(r));const c=Se[s-1]??Se[0],d=Me[s-1]??Me[0];return{day:n,month:s,year:o,monthNameEn:c,monthNameAr:d,formattedEn:`${n} ${c} ${o} AH`,formattedAr:`${n} ${d} ${o} هـ`}}const ut={default:"mdi:mosque",ramadan:"mdi:moon-waning-crescent",eid_al_fitr:"mdi:star-crescent",hajj:"mdi:compass-rose",eid_al_adha:"mdi:star-four-points",islamic_new_year:"mdi:moon-new"};class mt extends oe{constructor(){super(...arguments),this._config={...Ce},this._now=new Date,this._handleMediaChange=()=>{this.requestUpdate()}}static getConfigElement(){return document.createElement(we)}static getStubConfig(){return{type:`custom:${_e}`,layout:"horizontal",language:"auto",show_sunrise:!1,show_midnight:!1,time_format:"auto",countdown_format:"hh:mm:ss",hijri_offset:0,preview_event:"auto",overlay_opacity:.55,overlay_style:"auto"}}setConfig(e){if(!e)throw new Error("Invalid Islamic Prayer Times Card configuration");this._config={...Ce,...e,entities:{...e.entities??{}},backgrounds:{...e.backgrounds??{}},backgrounds_dark:{...e.backgrounds_dark??{}}}}getCardSize(){if("horizontal"===(this._config.layout??"horizontal"))return this._config.compact?3:4;let e=5;this._config.show_sunrise&&(e+=1),this._config.show_midnight&&(e+=1);return(this._config.compact?4:5)+Math.ceil(e/3)}getGridOptions(){return"horizontal"===(this._config.layout??"horizontal")?{columns:12,min_columns:6,rows:"auto",min_rows:this._config.compact?3:4}:{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this._now=new Date,this._startTimer(),"undefined"!=typeof window&&"function"==typeof window.matchMedia&&(this._darkMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this._darkMediaQuery.addEventListener?.("change",this._handleMediaChange))}disconnectedCallback(){super.disconnectedCallback(),this._stopTimer(),this._darkMediaQuery?.removeEventListener?.("change",this._handleMediaChange),this._darkMediaQuery=void 0}_startTimer(){this._stopTimer(),this._timerId=window.setInterval(()=>{this._now=new Date},1e3)}_stopTimer(){void 0!==this._timerId&&(window.clearInterval(this._timerId),this._timerId=void 0)}_buildScrimBackground(e,t){const a=Math.max(0,Math.min(1,.85*e)),i=Math.max(0,Math.min(1,e)),r=Math.max(0,Math.min(1,1.15*e));return"light"===t?`linear-gradient(180deg, rgba(255,255,255,${a.toFixed(2)}) 0%, rgba(248,250,252,${i.toFixed(2)}) 55%, rgba(241,245,249,${r.toFixed(2)}) 100%)`:`linear-gradient(180deg, rgba(8,12,24,${a.toFixed(2)}) 0%, rgba(10,14,26,${i.toFixed(2)}) 55%, rgba(6,9,18,${r.toFixed(2)}) 100%)`}_renderEventPill(e,t){if(!e.isSpecial)return q;const a=(i=e.id,r=e.variant,(n=t.translations).events[r]??n.events[i]??"");var i,r,n;return G`
      <span class="event-pill">
        <ha-icon .icon=${ut[e.id]}></ha-icon>
        <span>${a}</span>
        ${e.isPreview?G`<span class="preview-tag"
              >${t.translations.ui.previewBadge}</span
            >`:q}
      </span>
    `}_renderEmptyState(e){return G`
      <div class="empty-state">
        <ha-icon icon="mdi:mosque"></ha-icon>
        <strong>${e.translations.ui.emptyTitle}</strong>
        <span>${e.translations.ui.emptySubtitle}</span>
      </div>
    `}_renderHorizontalContent(e,t,a,i,r,n){const s=this._config,o=n.translations,l=s.time_format??"auto",c=s.show_header??!0,d=s.show_hijri_date??!0,h=s.show_gregorian_date??!0,p=s.show_progress_bar??!0,u=e.nextPrayer,m=u?o.prayers[u.key]:"",g=u?Je(e.nextPrayerTime,l,this.hass):"",f={"--ipt-cols":String(Math.max(1,e.items.length))};return G`
      <div class="h-top">
        <div class="h-hero">
          ${s.title?G`<span class="h-eyebrow">${s.title}</span>`:u?G`<span class="h-eyebrow">${o.ui.nextPrayer}</span>`:q}
          ${u?G`
                <div class="h-countdown">${r}</div>
                <div class="h-next-subtitle">
                  <span>${m}</span>
                  <span class="date-sep">·</span>
                  <span class="h-next-time">${g}</span>
                </div>
              `:q}
        </div>

        ${c?G`
              <div class="h-meta">
                ${this._renderEventPill(t,n)}
                ${d||h?G`
                      <div class="h-dates">
                        ${d?G`<span class="hijri-date">${a}</span>`:q}
                        ${h?G`<span class="gregorian-date"
                              >${i}</span
                            >`:q}
                      </div>
                    `:q}
              </div>
            `:q}
      </div>

      ${e.hasAnyEntity?G`
            <div class="h-divider-wrap">
              ${p&&u?G`
                    <div
                      class="h-progress-track"
                      role="progressbar"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-valuenow=${Math.round(e.progressPercent)}
                    >
                      <div
                        class="h-progress-fill"
                        style=${ve({width:`${e.progressPercent.toFixed(1)}%`})}
                      ></div>
                    </div>
                  `:G`<div class="h-divider-line"></div>`}
            </div>

            <div
              class=${be({"prayer-strip":!0,"many-items":e.items.length>5})}
              style=${ve(f)}
            >
              ${e.items.map(e=>{const t={"prayer-tile":!0,passed:e.isPassed&&!e.isCurrent&&!e.isNext,current:e.isCurrent&&!e.isNext,next:e.isNext},a=o.prayers[e.key],i=Je(e.time,l,this.hass);return G`
                  <div
                    class=${be(t)}
                    title=${`${a}: ${i}`}
                  >
                    ${e.isNext?G`<span class="tile-dot"></span>`:q}
                    <div class="tile-header">
                      <ha-icon .icon=${e.icon}></ha-icon>
                      <span
                        class=${be({"tile-name":!0,arabic:n.isArabicScript})}
                        >${a}</span
                      >
                    </div>
                    <span class="tile-time">${i}</span>
                  </div>
                `})}
            </div>
          `:this._renderEmptyState(n)}
    `}_renderVerticalContent(e,t,a,i,r,n){const s=this._config,o=n.translations,l=s.time_format??"auto",c=s.show_header??!0,d=s.show_hijri_date??!0,h=s.show_gregorian_date??!0,p=s.show_progress_bar??!0,u=e.nextPrayer,m=e.currentPrayer,g=u?o.prayers[u.key]:"",f=m?o.prayers[m.key]:"";return G`
      ${c?G`
            <div class="header">
              <div class="header-main">
                ${s.title||t.isSpecial?G`
                      <div class="title-row">
                        ${s.title?G`<h2 class="card-title">${s.title}</h2>`:q}
                        ${this._renderEventPill(t,n)}
                      </div>
                    `:q}
                ${d||h?G`
                      <div class="dates">
                        ${d?G`<span class="hijri-date">${a}</span>`:q}
                        ${d&&h?G`<span class="date-sep">•</span>`:q}
                        ${h?G`<span class="gregorian-date"
                              >${i}</span
                            >`:q}
                      </div>
                    `:q}
              </div>
            </div>
          `:q}

      ${u?G`
            <div class="hero">
              <div class="hero-top">
                <div class="hero-next-info">
                  <span class="hero-eyebrow">${o.ui.nextPrayer}</span>
                  <div class="hero-prayer-name">
                    <span>${g}</span>
                    <span class="hero-prayer-at">
                      ${Je(e.nextPrayerTime,l,this.hass)}
                    </span>
                  </div>
                </div>
                <div class="hero-countdown">
                  <div class="countdown-value">${r}</div>
                  <div class="countdown-caption">${o.ui.remaining}</div>
                </div>
              </div>
              ${p?G`
                    <div class="progress-wrap">
                      <div
                        class="progress-track"
                        role="progressbar"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow=${Math.round(e.progressPercent)}
                      >
                        <div
                          class="progress-fill"
                          style=${ve({width:`${e.progressPercent.toFixed(1)}%`})}
                        ></div>
                      </div>
                      ${f?G`
                            <div class="progress-labels">
                              <span>${f}</span>
                              <span>${g}</span>
                            </div>
                          `:q}
                    </div>
                  `:q}
            </div>
          `:q}

      ${e.hasAnyEntity?G`
            <div class="prayer-list">
              ${e.items.map(e=>{const t={"prayer-row":!0,passed:e.isPassed&&!e.isCurrent&&!e.isNext,current:e.isCurrent&&!e.isNext,next:e.isNext},a=o.prayers[e.key],i=Je(e.time,l,this.hass);return G`
                  <div class=${be(t)}>
                    <div class="prayer-icon">
                      <ha-icon .icon=${e.icon}></ha-icon>
                    </div>
                    <div class="prayer-name-wrap">
                      <span class="prayer-name">${a}</span>
                      ${e.isNext?G`<span class="prayer-status-badge"
                            >${o.ui.nextBadge}</span
                          >`:e.isCurrent?G`<span class="prayer-status-badge"
                            >${o.ui.nowBadge}</span
                          >`:q}
                    </div>
                    <span class="prayer-time">${i}</span>
                  </div>
                `})}
            </div>
          `:this._renderEmptyState(n)}
    `}render(){const e=this._config,t=e.layout??"horizontal",a=e.countdown_format??"hh:mm:ss",i=Ie(e.overlay_opacity),r=e.overlay_style??"auto",n=Ne(this.hass),s=Ue(e.font_scale),o=this.hass?.locale?.language||this.hass?.language,l=Ze(e.language,e.use_arabic_names,o),c=pt(this._now,e.hijri_offset??0),d=function(e,t="auto"){if(t&&"auto"!==t){const e=t,a=je[e]??je.default;return{id:e,variant:"islamic_new_year"===e?"muharram_ashura":e,labelEn:a.en,labelAr:a.ar,isSpecial:"default"!==e,isPreview:!0}}if(9===e.month&&e.day>=1&&e.day<=30)return{id:"ramadan",variant:"ramadan",labelEn:je.ramadan.en,labelAr:je.ramadan.ar,isSpecial:!0};if(10===e.month&&e.day>=1&&e.day<=3)return{id:"eid_al_fitr",variant:"eid_al_fitr",labelEn:je.eid_al_fitr.en,labelAr:je.eid_al_fitr.ar,isSpecial:!0};if(12===e.month&&e.day>=1&&e.day<=9){const t=9===e.day;return{id:"hajj",variant:t?"arafah":"hajj",labelEn:t?"Day of Arafah":je.hajj.en,labelAr:t?"يوم عرفة":je.hajj.ar,isSpecial:!0}}if(12===e.month&&e.day>=10&&e.day<=13)return{id:"eid_al_adha",variant:"eid_al_adha",labelEn:je.eid_al_adha.en,labelAr:je.eid_al_adha.ar,isSpecial:!0};if(1===e.month&&e.day>=1&&e.day<=10){let t="muharram_ashura",a=je.islamic_new_year.en,i=je.islamic_new_year.ar;return 1===e.day?(t="islamic_new_year",a="Islamic New Year",i="العام الهجري الجديد"):10===e.day&&(t="ashura",a="Day of Ashura",i="يوم عاشوراء"),{id:"islamic_new_year",variant:t,labelEn:a,labelAr:i,isSpecial:!0}}return{id:"default",variant:"default",labelEn:je.default.en,labelAr:je.default.ar,isSpecial:!1}}(c,e.preview_event??"auto"),h=Be(d.id,e.backgrounds,r,e.backgrounds_dark,n),p=h.effectiveOverlayStyle,u=Ye(this.hass,e,this._now),m=function(e,t){try{return new Intl.DateTimeFormat(t||void 0,{weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(e)}catch{return e.toDateString()}}(this._now,l.intlLocale),g=function(e,t,a,i){if(Qe(a)===t.code){const a=t.hijriMonths[e.month-1]??e.monthNameEn;return`${e.day} ${a} ${e.year} ${t.hijriEra}`}if(a&&i)try{const r=new Intl.DateTimeFormat(`${a}-u-ca-islamic-umalqura`,{month:"long"}),n=r.resolvedOptions();if(n.calendar&&n.calendar.startsWith("islamic")){const a=r.format(i);if(a&&!/^\d+$/.test(a))return`${e.day} ${a} ${e.year} ${t.hijriEra}`}}catch{}const r=t.hijriMonths[e.month-1]??e.monthNameEn;return`${e.day} ${r} ${e.year} ${t.hijriEra}`}(c,l.translations,l.intlLocale,this._now),f=function(e,t="hh:mm:ss"){const a=Math.max(0,e);if("hh:mm"===t){const e=0===a?0:Math.ceil(a/6e4),t=e%60;return`${Ke(Math.floor(e/60))}:${Ke(t)}`}const i=0===a?0:Math.ceil(a/1e3),r=Math.floor(i/3600),n=Math.floor(i%3600/60),s=i%60;return`${Ke(r)}:${Ke(n)}:${Ke(s)}`}(u.remainingMs,a),y={"layout-horizontal":"horizontal"===t,"layout-vertical":"vertical"===t,"theme-native":h.isThemeNative,"has-media":!h.isThemeNative,"scrim-dark":!h.isThemeNative&&"dark"===p,"scrim-light":!h.isThemeNative&&"light"===p,compact:Boolean(e.compact)},v={"--ipt-accent":h.accentColor,"--ipt-font-scale":String(s)},b={"background-image":h.backgroundImage},_=h.isThemeNative?{}:{background:this._buildScrimBackground(i,p)};return G`
      <ha-card
        dir=${l.isRtl?"rtl":"ltr"}
        class=${be(y)}
        style=${ve(v)}
      >
        <div class="bg-layer" style=${ve(b)}></div>

        ${h.isThemeNative?q:G`<div class="scrim" style=${ve(_)}></div>`}

        <div class="card-content">
          ${"vertical"===t?this._renderVerticalContent(u,d,g,m,f,l):this._renderHorizontalContent(u,d,g,m,f,l)}
        </div>
      </ha-card>
    `}}mt.styles=lt,e([he({attribute:!1})],mt.prototype,"hass",void 0),e([pe()],mt.prototype,"_config",void 0),e([pe()],mt.prototype,"_now",void 0),customElements.get(_e)||customElements.define(_e,mt),window.customCards=window.customCards||[],window.customCards.some(e=>e.type===_e)||window.customCards.push({type:_e,name:"Islamic Prayer Times Card",description:"Horizontal or vertical prayer times card with live countdown, Hijri calendar, automatic HA language & RTL support, Islamic event themes, and custom backgrounds.",preview:!0,documentationURL:"https://github.com/wtmpx/ha-islamic-prayer-times-card"}),console.info("%c ISLAMIC-PRAYER-TIMES-CARD %c v1.1.0 ","color: #ffffff; background: #1c2541; font-weight: 700; padding: 2px 6px; border-radius: 4px 0 0 4px;","color: #1c2541; background: #f6d365; font-weight: 700; padding: 2px 6px; border-radius: 0 4px 4px 0;");export{mt as IslamicPrayerTimesCard};
