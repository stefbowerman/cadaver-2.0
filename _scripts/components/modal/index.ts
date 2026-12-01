/**
 * Accessible centered modal with focus trap and outside-click close.
 *
 * @example
 * {%- render 'modal', id: 'my-modal', title: 'Title', content: content -%}
 *
 * <!-- Trigger button (anywhere in the DOM) -->
 * <button aria-controls="my-modal">Open</button>
 *
 * See snippets/modal.liquid for the full modal markup.
 */

import { setAriaFlag, setAriaState, closeOnEscape } from '@/core/utils/a11y'
import FocusTrap from '@/core/focusTrap'

import BaseComponent from '@/components/base'

const selectors = {
  dialog: '[data-dialog]',
  close: '[data-close]'
}

const classes = {
  bodyIsOpen: 'modal-open'
}

interface ModalOptions {
  onOpenComplete?: () => void
  onCloseComplete?: () => void
}

export default class Modal extends BaseComponent {
  static TYPE = 'modal'

  settings: ModalOptions
  focusTrap: FocusTrap
  dialog: HTMLElement
  #pointerDownTarget: EventTarget | null

  constructor(el: HTMLElement, options: ModalOptions = {}) {
    super(el)

    this.settings = { ...options }

    this.dialog = this.qsRequired(selectors.dialog)
    this.#pointerDownTarget = null

    this.focusTrap = new FocusTrap(this.el, {
      preventScroll: true
    })

    this.onPointerDown = this.onPointerDown.bind(this)
    this.onClick = this.onClick.bind(this)
    this.onBodyClick = this.onBodyClick.bind(this)
    this.onTransitionEnd = this.onTransitionEnd.bind(this)
    this.onKeydown = this.onKeydown.bind(this)

    this.el.addEventListener('pointerdown', this.onPointerDown)
    this.el.addEventListener('click', this.onClick)
    this.el.addEventListener('transitionend', this.onTransitionEnd)
    document.body.addEventListener('click', this.onBodyClick)
    document.addEventListener('keydown', this.onKeydown)

    this.ariaControlElements.forEach(el => {
      setAriaState(el, 'aria-expanded', this.isOpen)
      el.setAttribute('aria-haspopup', 'dialog')
    })
  }

  onDestroy() {
    this.focusTrap.destroy()

    document.body.classList.remove(classes.bodyIsOpen)
    document.body.removeEventListener('click', this.onBodyClick)
    document.removeEventListener('keydown', this.onKeydown)

    this.ariaControlElements.forEach(el => {
      el.removeAttribute('aria-haspopup');
      setAriaState(el, 'aria-expanded', false);
    })
  }

  get isOpen() {
    return !this.isAriaHidden
  }

  open() {
    if (this.isOpen) return

    setAriaFlag(this.el, 'aria-hidden', false)
    setAriaFlag(this.el, 'aria-modal', true)

    document.body.classList.add(classes.bodyIsOpen)
    this.ariaControlElements.forEach(el => setAriaState(el, 'aria-expanded', true))

    this.el.inert = false
    this.el.scrollTop = 0

    this.focusTrap.activate()
  }

  close() {
    if (!this.isOpen) return

    setAriaFlag(this.el, 'aria-hidden', true)
    setAriaFlag(this.el, 'aria-modal', false)

    document.body.classList.remove(classes.bodyIsOpen)
    this.ariaControlElements.forEach(el => setAriaState(el, 'aria-expanded', false))

    this.el.inert = true

    this.focusTrap.deactivate()
  }

  toggle() {
    if (this.isOpen) {
      this.close()
    }
    else {
      this.open()
    }
  }

  onTransitionEnd(e: TransitionEvent) {
    // The dialog transitions opacity and translate, so react to only one of them
    if (e.target !== this.dialog || e.propertyName !== 'translate') return

    if (this.isOpen) {
      this.settings.onOpenComplete?.()
    }
    else {
      this.settings.onCloseComplete?.()
    }
  }

  onPointerDown(e: PointerEvent) {
    this.#pointerDownTarget = e.target
  }

  onClick(e: MouseEvent) {
    const target = e.target as HTMLElement

    // A click outside the dialog only counts if it also started outside the dialog.
    // Otherwise a text-selection drag that ends outside the dialog would close it and lose form input.
    const isOutsideClick = target === this.el && this.#pointerDownTarget === this.el

    if (isOutsideClick || target.closest(selectors.close)) {
      e.preventDefault()
      this.close()
    }
  }

  onKeydown(e: KeyboardEvent) {
    closeOnEscape(e, this)
  }

  onBodyClick(e: MouseEvent) {
    const target = e.target as HTMLElement

    if (this.ariaControlElements.some(el =>
      el.isSameNode(target) || el.contains(target)
    )) {
      e.preventDefault()
      this.toggle()
    }
  }
}
