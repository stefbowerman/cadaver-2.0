import '../_styles/app.css'

import { Core as TaxiCore } from '@unseenco/taxi'
import type {
  TaxiNavigateOutProps,
  TaxiNavigateInProps,
  TaxiNavigateEndProps
} from '@/types/taxi'

import BreakpointsController from '@/core/breakpointsController'
import LazyImageController from '@/core/lazyImageController'

import {
  isThemeEditor,
  prefersPointer,
  targetBlankExternalLinks
} from '@/core/utils'
import { dispatch } from '@/core/utils/event'

import A11yStatus from '@/components/a11y/a11yStatus'

// Renderers
import BaseRenderer from '@/renderers/base'

// Transitions
import PageTransition from '@/transitions/page'

// Sections
import SectionManager from '@/core/sectionManager'
import HeaderSection from '@/sections/header'
import HeaderAnnouncementsSection from '@/sections/headerAnnouncements'
import FooterSection from '@/sections/footer'
import MobileMenuSection from '@/sections/mobileMenu'
import AJAXCartSection from '@/sections/ajaxCart'

// window.app is always set by the inline script in snippets/head-scripts.liquid before this bundle runs
window.app.taxi = null;

function init() {
  const viewContainer = document.querySelector<HTMLElement>('main#view-container')
  const TEMPLATE_REGEX = /\btemplate-\w*/

  // Initialize all global controllers before starting Taxi and registering sections
  window.app.breakpointsController = new BreakpointsController()
  window.app.lazyImageController = new LazyImageController(document.body)

  const sectionManager = new SectionManager()

  sectionManager.register(HeaderSection)
  sectionManager.register(HeaderAnnouncementsSection)
  sectionManager.register(FooterSection)
  sectionManager.register(MobileMenuSection)
  sectionManager.register(AJAXCartSection)

  // Create a global A11yStatus to announce view changes
  const a11yStatus = A11yStatus.generate(document.body)

  // START Taxi
  if (isThemeEditor()) {
    // Prevent taxi js from running
    Array.from(document.getElementsByTagName('a')).forEach(a => a.setAttribute('data-taxi-ignore', 'true'))
  }

  const taxi = new TaxiCore({
    renderers: {
      default: BaseRenderer
    },
    transitions: {
      default: PageTransition
    },
    reloadJsFilter: (element) => {
      // Whitelist any scripts here that need to be reloaded on page change
      return element.dataset.taxiReload !== undefined || (viewContainer?.contains(element) ?? false)
    },
    allowInterruption: true,
    enablePrefetch: true
  })

  // This event is sent before the `onLeave()` method of a transition is run to hide a `data-router-view`
  taxi.on('NAVIGATE_OUT', (e: TaxiNavigateOutProps) => {
    dispatch('taxi.navigateOut', e)
  })
    
  // This event is sent everytime a `data-taxi-view` is added to the DOM
  taxi.on('NAVIGATE_IN', (e: TaxiNavigateInProps) => {
    const toPage = e.to.page as Document
    const body = document.body

    // Remove any body classes that match the template regex
    Array.from(body.classList).forEach(cn => {
      if (TEMPLATE_REGEX.test(cn)) {
        body.classList.remove(cn)
      }
    })

    // Add any body classes for the *new* page that match the template regex
    Array.from(toPage.body.classList as DOMTokenList).forEach(cn => {
      if (TEMPLATE_REGEX.test(cn)) {
        body.classList.add(cn)
      }
    })

    dispatch('taxi.navigateIn', e)
  })

  // This event is sent everytime the `done()` method is called in the `onEnter()` method of a transition
  taxi.on('NAVIGATE_END', (e: TaxiNavigateEndProps) => {
    taxi.clearCache('/cart')
    taxi.cache.forEach((_, key) => {
      if (key.includes('products') || key.includes('account') || key.includes('cart')) {
        taxi.cache.delete(key)
      }
    })

    targetBlankExternalLinks()

    viewContainer?.focus({ preventScroll: true })
    a11yStatus.text = document.title

    dispatch('taxi.navigateEnd', e)
  })

  window.app.taxi = taxi
  // END Taxi

  targetBlankExternalLinks(); // All external links open in a new tab  

  if (window.history && window.history.scrollRestoration) {
    // Prevents browser from restoring scroll position when hitting the back button
    window.history.scrollRestoration = 'manual'
  }

  // Use these root classes as styling hooks for different application states
  if (!prefersPointer()) {
    document.documentElement.classList.add('no-hover')
  }

  if (isThemeEditor()) {
    document.documentElement.classList.add('is-theme-editor')
  }
  
  // @NOTE: This class was only used for the body reveal animation which has been disabled.  See app.css.
  document.body.classList.add('is-loaded')  
}

document.addEventListener('DOMContentLoaded', init)