import BreakpointsController from '@/core/breakpointsController'
import LazyImageController from '@/core/lazyImageController'

import {
  applyRootClasses,
  targetBlankExternalLinks
} from '@/core/utils'

// Sections
import SectionManager from '@/core/sectionManager'
import PasswordSection from '@/sections/password'

function init() {
  // Initialize all global controllers before registering sections
  window.app.breakpointsController = new BreakpointsController()
  window.app.lazyImageController = new LazyImageController(document.body)

  const sectionManager = new SectionManager()
  sectionManager.register(PasswordSection)

  targetBlankExternalLinks(); // All external links open in a new tab  

  applyRootClasses()
}

document.addEventListener('DOMContentLoaded', init)