/**
 * Host half.
 *
 * The browser half owns the whole interface; this half owns the one thing the
 * browser cannot do itself: ask the Host's `ctx.lsp` seam where a symbol is
 * defined. It registers two read-only routes under `/files-workbench/lsp`
 * through the Host's Web carrier, and it does so lazily: a profile without a
 * Web carrier (a CLI run) must still load this plugin cleanly, so `webServer`
 * is injected by the callback instead of being a hard dependency. A profile
 * without `@deepseek-ai/dsh-lsp` simply answers `available: false`.
 */
import { createLspQueryRoute, createLspStatusRoute, ROUTE_PREFIX, ROUTE_STATUS } from './host/lsp-route.js'
import { createAutoSetup, ROUTE_SETUP } from './host/auto-setup.js'
import { createResolveRoute, ROUTE_RESOLVE } from './host/paths.js'

/** The plugin's identity in the Loader inventory. */
export const name = 'dsh-files-workbench'

/**
 * Register the navigation routes for the caller's lifetime.
 * @param ctx - owning plugin context.
 * @returns nothing; both routes are released with the plugin's fiber.
 */
export function apply(ctx) {
  ctx.inject(['webServer'], scoped => {
    const status = createLspStatusRoute(ctx)
    const query = createLspQueryRoute(ctx)
    const auto = createAutoSetup(ctx)
    const resolve = createResolveRoute()
    scoped.effect(() => scoped.webServer.register({
      kind: 'exact',
      path: ROUTE_STATUS,
      handler: status,
    }), 'files-workbench: lsp status route')
    scoped.effect(() => scoped.webServer.register({
      kind: 'exact',
      path: ROUTE_PREFIX,
      handler: query,
    }), 'files-workbench: lsp query route')
    scoped.effect(() => scoped.webServer.register({
      kind: 'exact',
      path: ROUTE_SETUP,
      handler: auto.route,
    }), 'files-workbench: lsp auto-setup route')
    scoped.effect(() => scoped.webServer.register({
      kind: 'exact',
      path: ROUTE_RESOLVE,
      handler: resolve,
    }), 'files-workbench: path resolve route')
    scoped.effect(() => () => { auto.dispose() }, 'files-workbench: auto lsp providers')
  })
}
