/**
 * Host half.
 *
 * The browser half owns the whole interface; this half owns the one thing the
 * browser cannot do itself: ask the Host's `ctx.lsp` seam where a symbol is
 * defined. It registers read-only routes under `/files-workbench/lsp`
 * through the Host's Web carrier, and it does so lazily: a profile without a
 * Web carrier (a CLI run) must still load this plugin cleanly, so `webServer`
 * is injected by the callback instead of being a hard dependency. When the
 * profile's exact-version `@deepseek-ai/dsh-lsp` packages are unavailable
 * (for example after a DSH upgrade), catalogued languages fall back to the
 * plugin's own stdio provider instead of losing navigation entirely.
 *
 * Every route sits behind the composition's `connection` service: its
 * `requestRejection` applies the Host/Origin fence (DNS rebinding) and the
 * browser authentication cookie before any route logic runs, so a page open in
 * the same browser cannot drive these routes. When the composition has no
 * connection service the fence fails closed (503) instead of exposing them.
 */
import { createLspQueryRoute, createLspStatusRoute, ROUTE_PREFIX, ROUTE_STATUS } from './host/lsp-route.js'
import { createAutoSetup, ROUTE_SETUP } from './host/auto-setup.js'
import { createLocalLspFallback } from './host/lsp-fallback.js'
import { createResolveRoute, ROUTE_RESOLVE } from './host/paths.js'
import { createFilesRoute, ROUTE_FILES } from './host/files.js'

/** The plugin's identity in the Loader inventory. */
export const name = 'dsh-files-workbench'

/**
 * The composition's connection service, read dynamically so an older Host
 * without it still loads this plugin (the routes then fail closed).
 * @param scoped - the web-carrier injection context.
 * @returns the connection service, or undefined.
 */
function connectionOf(scoped) {
  try {
    return typeof scoped.get === 'function' ? scoped.get('connection') : undefined
  } catch (_error) {
    return undefined
  }
}

/**
 * Wrap one route handler behind the connection trust fence.
 * @param scoped - the web-carrier injection context.
 * @param handler - the route handler.
 * @returns a handler that answers the rejection before delegating.
 */
function fenced(scoped, handler) {
  return (req, res, ...rest) => {
    const connection = connectionOf(scoped)
    let rejection = 503
    if (connection !== undefined && connection !== null && typeof connection.requestRejection === 'function') {
      try {
        rejection = connection.requestRejection(req)
      } catch (_error) {
        /* A throwing fence is a rejection, never an open door. */
        rejection = 403
      }
    }
    if (rejection !== undefined) {
      res.statusCode = rejection
      res.end()
      return undefined
    }
    return handler(req, res, ...rest)
  }
}

/**
 * DSH 0.3.0-rc.1 removed `connection.requestRejection`; WebServer now applies
 * `auth: 'required'` before invoking the route. Keep the legacy fence for older
 * Hosts, and declare the modern policy for the current one.
 * @param scoped - the web-carrier injection context.
 * @returns 'required' on the modern Host, undefined on the legacy Host.
 */
function routeAuth(scoped) {
  const connection = connectionOf(scoped)
  if (connection !== undefined && connection !== null
    && typeof connection.requestRejection === 'function') return undefined
  return 'required'
}

/**
 * Wrap a handler only when the running Host still exposes the legacy fence.
 * On the modern Host WebServer admission already ran and passes the Peer.
 * @param scoped - the web-carrier injection context.
 * @param handler - the route handler.
 * @returns the route handler to register.
 */
function routeHandler(scoped, handler) {
  const connection = connectionOf(scoped)
  if (connection !== undefined && connection !== null
    && typeof connection.requestRejection === 'function') return fenced(scoped, handler)
  return handler
}

/** Register one exact route under the correct admission policy for this Host. */
function registerRoute(scoped, path, handler, label) {
  const spec = { kind: 'exact', path, handler: routeHandler(scoped, handler) }
  const auth = routeAuth(scoped)
  if (auth !== undefined) spec.auth = auth
  scoped.effect(() => scoped.webServer.register(spec), label)
}

/**
 * Register the navigation routes for the caller's lifetime.
 * @param ctx - owning plugin context.
 * @returns nothing; both routes are released with the plugin's fiber.
 */
export function apply(ctx) {
  ctx.inject(['webServer'], scoped => {
    /* A DSH upgrade can temporarily leave the profile's exact-version
     * `@deepseek-ai/dsh-lsp` packages disabled until they are upgraded too.
     * The local fallback keeps catalogued languages navigable through the
     * plugin's own stdio provider; the official seam stays preferred when it
     * is mounted. */
    const fallback = createLocalLspFallback()
    const status = createLspStatusRoute(ctx, { fallback })
    const query = createLspQueryRoute(ctx, { fallback })
    const auto = createAutoSetup(ctx, { fallback })
    const resolve = createResolveRoute()
    const files = createFilesRoute(ctx)
    registerRoute(scoped, ROUTE_STATUS, status, 'files-workbench: lsp status route')
    registerRoute(scoped, ROUTE_PREFIX, query, 'files-workbench: lsp query route')
    registerRoute(scoped, ROUTE_SETUP, auto.route, 'files-workbench: lsp auto-setup route')
    registerRoute(scoped, ROUTE_RESOLVE, resolve, 'files-workbench: path resolve route')
    registerRoute(scoped, ROUTE_FILES, files, 'files-workbench: file management route')
    scoped.effect(() => () => { auto.dispose(); fallback.dispose() }, 'files-workbench: auto lsp providers')
  })
}
