import { isDrill, type DrillId, type View } from './tabs'

/**
 * Hash routes, so every page has a shareable URL and the back button works:
 *   (none)                  home
 *   #learn                  Learn: study pathways
 *   #learn/<stop-id>        Learn, scrolled to a topic
 *   #terms[/<pathway-id>]   key terms A–Z, optionally for one pathway
 *   #resources[/<pathway>]  free resources, optionally for one pathway
 *   #roles[/<role-id>]      Careers: quant roles
 *   #industry               Careers: kinds of firm
 *   #firms                  Careers: prep by firm
 *   #practice[/<drill-id>]  a drill (the last one used if none named)
 *   #progress
 * Anything unrecognised falls back to home.
 */
export type Route =
  | { view: 'home' | 'industry' | 'firms' | 'progress' }
  /** role: highlight a role's path on the roadmap (in-app only, not in the URL) */
  | { view: 'learn'; stop: string | null; role?: string }
  | { view: 'terms' | 'resources'; pathway: string | null }
  | { view: 'roles'; role: string | null }
  | { view: 'practice'; drill: DrillId | null }

const slug = (s: string | undefined) => (s && /^[\w-]+$/.test(s) ? s : null)

export function parseHash(hash: string): Route {
  const [head, arg] = hash.replace(/^#/, '').split('/')
  switch (head) {
    case 'learn':
      return { view: 'learn', stop: slug(arg) }
    case 'terms':
    case 'resources':
      return { view: head, pathway: slug(arg) }
    case 'roles':
      return { view: 'roles', role: slug(arg) }
    case 'practice':
      return { view: 'practice', drill: arg && isDrill(arg) ? arg : null }
    case 'industry':
    case 'firms':
    case 'progress':
      return { view: head }
    default:
      return { view: 'home' }
  }
}

/** The plain route for a view, with no topic, filter or role picked. */
export const routeOf = (v: View): Route => {
  if (isDrill(v)) return { view: 'practice', drill: v }
  switch (v) {
    case 'learn':
      return { view: 'learn', stop: null }
    case 'terms':
    case 'resources':
      return { view: v, pathway: null }
    case 'roles':
      return { view: 'roles', role: null }
    default:
      return { view: v }
  }
}

/** The hash for a route ('' for home). */
export function hashFor(r: Route): string {
  const arg = (a: string | null) => (a ? `/${a}` : '')
  switch (r.view) {
    case 'home':
      return ''
    case 'learn':
      return `#learn${arg(r.stop)}`
    case 'terms':
    case 'resources':
      return `#${r.view}${arg(r.pathway)}`
    case 'roles':
      return `#roles${arg(r.role)}`
    case 'practice':
      return `#practice${arg(r.drill)}`
    default:
      return `#${r.view}`
  }
}
