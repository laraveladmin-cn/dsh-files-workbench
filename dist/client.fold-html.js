/*! dsh-files-workbench — lazy CodeMirror chunk (generated; do not edit).
 * Bundles CodeMirror 6, Lezer and official language packages (all MIT).
 * See THIRD_PARTY_NOTICES.md for the bundled dependency notice. */
window.__ModuleLoader__.load({
  id: 'dsh-files-workbench',
  chunk: 'client.fold-html.js',
  factory: (hostRequire) => {
    var module = { exports: {} };
    var exports = module.exports;
    const __core = globalThis.__dshFilesWorkbenchFoldCore;
    const __shared = __core && __core.shared ? __core.shared : {};
    const require = (spec) => {
      if (Object.prototype.hasOwnProperty.call(__shared, spec)) return __shared[spec];
      if (typeof hostRequire === "function") return hostRequire(spec);
      throw new Error("files-workbench: missing shared CodeMirror module " + spec);
    };
var o=Object.defineProperty;var u=Object.getOwnPropertyDescriptor;var c=Object.getOwnPropertyNames;var f=Object.prototype.hasOwnProperty;var g=(t,r)=>{for(var n in r)o(t,n,{get:r[n],enumerable:!0})},i=(t,r,n,a)=>{if(r&&typeof r=="object"||typeof r=="function")for(let e of c(r))!f.call(t,e)&&e!==n&&o(t,e,{get:()=>r[e],enumerable:!(a=u(r,e))||a.enumerable});return t};var p=t=>i(o({},"__esModule",{value:!0}),t);var l={};g(l,{createLanguage:()=>h});module.exports=p(l);var m=require("@codemirror/lang-html");function h(){return[(0,m.html)()]}

    return module.exports;
  },
});
