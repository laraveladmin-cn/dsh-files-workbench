/*! dsh-files-workbench — lazy CodeMirror chunk (generated; do not edit).
 * Bundles CodeMirror 6, Lezer and official language packages (all MIT).
 * See THIRD_PARTY_NOTICES.md for the bundled dependency notice. */
window.__ModuleLoader__.load({
  id: 'dsh-files-workbench',
  chunk: 'client.fold-php.js',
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
var t=Object.defineProperty;var a=Object.getOwnPropertyDescriptor;var f=Object.getOwnPropertyNames;var o=Object.prototype.hasOwnProperty;var c=(r,e)=>{for(var p in e)t(r,p,{get:e[p],enumerable:!0})},d=(r,e,p,u)=>{if(e&&typeof e=="object"||typeof e=="function")for(let n of f(e))!o.call(r,n)&&n!==p&&t(r,n,{get:()=>e[n],enumerable:!(u=a(e,n))||u.enumerable});return r};var g=r=>d(t({},"__esModule",{value:!0}),r);var l={};c(l,{createLanguage:()=>h});module.exports=g(l);var i=require("@codemirror/lang-php");function h(r,e={}){return r!=="php"?[]:[(0,i.php)(e.plain===!0?{plain:!0}:void 0)]}

    return module.exports;
  },
});
