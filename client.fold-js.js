/*! dsh-files-workbench — lazy CodeMirror chunk (generated; do not edit).
 * Bundles CodeMirror 6, Lezer and official language packages (all MIT).
 * See THIRD_PARTY_NOTICES.md for the bundled dependency notice. */
window.__ModuleLoader__.load({
  id: 'dsh-files-workbench',
  chunk: 'client.fold-js.js',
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
var u=Object.defineProperty;var f=Object.getOwnPropertyDescriptor;var c=Object.getOwnPropertyNames;var j=Object.prototype.hasOwnProperty;var n=(r,t)=>{for(var s in t)u(r,s,{get:t[s],enumerable:!0})},x=(r,t,s,p)=>{if(t&&typeof t=="object"||typeof t=="function")for(let e of c(t))!j.call(r,e)&&e!==s&&u(r,e,{get:()=>t[e],enumerable:!(p=f(t,e))||p.enumerable});return r};var o=r=>x(u({},"__esModule",{value:!0}),r);var y={};n(y,{createLanguage:()=>m});module.exports=o(y);var i=require("@codemirror/lang-javascript");function m(r){return r==="js"?[(0,i.javascript)()]:r==="jsx"?[(0,i.javascript)({jsx:!0})]:r==="ts"?[(0,i.javascript)({typescript:!0})]:r==="tsx"?[(0,i.javascript)({typescript:!0,jsx:!0})]:[]}

    return module.exports;
  },
});
