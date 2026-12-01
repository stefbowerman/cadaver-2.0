import BaseSection from '@/sections/base'
import QuickSearchModal from '@/components/modal/quickSearchModal'

export default class QuickSearchSection extends BaseSection {
  static TYPE = 'quick-search'

  modal: QuickSearchModal

  constructor(container: HTMLElement) {
    super(container)

    this.modal = new QuickSearchModal(this.qsRequired<HTMLElement>(QuickSearchModal.SELECTOR))
  }

  onSectionSelect() {
    this.modal.open()
  }

  onSectionDeselect() {
    this.modal.close()
  }

  onNavigateOut() {
    this.modal.close()
  }
}
