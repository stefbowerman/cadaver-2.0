import { debounce } from '@/core/utils'
import { sectionRenderService } from '@/core/sectionRenderService'
import { buildPredictiveSearchUrl, PREDICTIVE_SECTION_ID, PREDICTIVE_RESULTS_SELECTOR } from '@/core/predictiveSearch'
import Modal from '@/components/modal'
import SearchInline from '@/components/search/searchInline'
import A11yStatus from '@/components/a11y/a11yStatus'

const selectors = {
  resultsHeader: '[data-results-header]',
  resultsTermDisplay: '[data-results-term-display]',
  resultsContainer: '[data-results-container]'
}

export default class QuickSearchModal extends Modal {
  static TYPE = 'quick-search-modal'

  #lastResultsKey: string
  #fetchGeneration: number
  #resultsHeader: HTMLElement
  #resultsTermDisplay: HTMLElement
  #resultsContainer: HTMLElement  

  a11yStatus: A11yStatus
  searchInline: SearchInline

  constructor(container: HTMLElement) {
    super(container, {
      onOpenComplete: () => this.onOpenComplete(),
      onCloseComplete: () => this.onCloseComplete()
    })

    this.#lastResultsKey = ''
    this.#fetchGeneration = 0
    
    this.#resultsHeader = this.qsRequired(selectors.resultsHeader)
    this.#resultsTermDisplay = this.qsRequired(selectors.resultsTermDisplay)
    this.#resultsContainer = this.qsRequired(selectors.resultsContainer)

    this.a11yStatus = A11yStatus.generate(this.dialog)    

    this.searchInline = new SearchInline(this.qsRequired<HTMLFormElement>(SearchInline.SELECTOR), {
      onInput: this.onSearchInput.bind(this)
    })
  }

  async #fetchAndShowResults(term: string) {
    const generation = this.#fetchGeneration

    const fullUrl = buildPredictiveSearchUrl(term)

    if (!fullUrl) return

    const doc = await sectionRenderService.getSectionDomByUrl(
      fullUrl,
      PREDICTIVE_SECTION_ID,
      true
    )

    if (generation !== this.#fetchGeneration) return  // ← stale, discard

    this.#resultsTermDisplay.textContent = term
    this.#resultsHeader.hidden = false

    const resultsEl = doc?.querySelector<HTMLElement>(PREDICTIVE_RESULTS_SELECTOR)

    if (!resultsEl) return

    const resultsKey = resultsEl?.dataset.key
    const status = resultsEl?.dataset.status

    if (status) {
      this.a11yStatus.text = status
    }

    if (resultsKey !== this.#lastResultsKey) {
      this.#lastResultsKey = resultsKey || ''
      this.#resultsContainer.innerHTML = '';
      // @NOTE: if the results contain components, make sure to destroy and re-initialize after appending
      this.#resultsContainer.appendChild(resultsEl)      
    }    
  }

  reset() {
    this.#fetchGeneration++
    this.#lastResultsKey = ''
    this.debouncedFetchAndShowResults.cancel()
    this.searchInline.reset()
    this.#resultsHeader.hidden = true
    this.#resultsContainer.innerHTML = ''
    this.#resultsTermDisplay.textContent = ''    
    this.a11yStatus.text = ''
  }

  debouncedFetchAndShowResults = debounce((term: string) => {
    this.#fetchAndShowResults(term)
  }, 200)  

  onKeydown(e: KeyboardEvent) {
    const input = this.searchInline.input
    const isClearingInput = e.key === 'Escape' && e.target === input && input.value

    if (isClearingInput) {
      e.preventDefault() // Stop type="search" from natively clearing and firing a second input event
      this.reset()
      return
    }

    super.onKeydown(e)
  }

  onSearchInput() {
    const term = this.searchInline.input.value.trim()

    if (!term.length) {
      this.reset()
      return;
    }

    this.debouncedFetchAndShowResults(term)
  }

  onOpenComplete() {
    this.searchInline.input.focus()
  }

  onCloseComplete() {
    this.reset()
  }  
}