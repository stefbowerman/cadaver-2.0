export const PREDICTIVE_SECTION_ID = 'predictive-search'
export const PREDICTIVE_RESULTS_SELECTOR = '[data-predictive-search-results]'

export function buildPredictiveSearchUrl(term: string): string {
  const url = new URL(window.app.routes.predictive_search_url , window.location.origin)
  
  url.searchParams.set('q', term.trim())
  url.searchParams.set('section_id', PREDICTIVE_SECTION_ID)
  url.searchParams.set('resources[type]', 'product')
  url.searchParams.set('resources[limit]', '9')
  url.searchParams.set('resources[options][unavailable_products]', 'hide')

  return url.toString()
}