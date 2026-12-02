import BaseComponent from '@/components/base'
import gsap, { easings } from '@/core/gsap'
import { prefersReducedMotion } from '@/core/utils/a11y'

export type ToastDetail = {
  message: string
  type?: 'info' | 'success' | 'error'
}

const MAX_TOASTS = 5
const SCALE_MIN = 0.925
const TIMER_ANIMATION = 'toast-timer' // Must match the @keyframes name in _toast.css

const selectors = {
  inner: '[data-toast-inner]',
  message: '[data-toast-message]',
  dismiss: '[data-toast-dismiss]'
}

const classes = {
  toaster: 'toaster',
  toast: 'toast'
}

const CLOSE_ICON = `
  <svg width="13" height="12" viewBox="0 0 13 12" fill="none" aria-hidden="true">
    <path d="M0.785515 0.46875L11.9059 11.5898M11.9063 0.469108L0.785156 11.5895" stroke="currentColor"/>
  </svg>
`

// Not a BaseComponent: it builds its own DOM and is owned entirely by Toaster
class Toast {
  el: HTMLElement
  #inner: HTMLElement
  #dismiss: HTMLButtonElement
  #timeline: gsap.core.Timeline | null = null
  #isClosing = false
  #onClose: (toast: Toast) => void

  constructor({ message, type = 'info' }: ToastDetail, onClose: (toast: Toast) => void) {
    this.el = document.createElement('div')
    this.el.classList.add(classes.toast)
    this.el.dataset.type = type
    this.el.innerHTML = `
      <div class="toast__inner" data-toast-inner>
        <p class="toast__message" data-toast-message></p>
        <button type="button" class="toast__dismiss" aria-label="Dismiss notification" data-toast-dismiss>
          ${CLOSE_ICON}
        </button>
      </div>
    `

    this.#inner = this.el.querySelector<HTMLElement>(selectors.inner)!
    this.#dismiss = this.el.querySelector<HTMLButtonElement>(selectors.dismiss)!
    this.el.querySelector(selectors.message)!.textContent = message // textContent = XSS-safe

    this.#onClose = onClose

    this.close = this.close.bind(this)
    this.onAnimationEnd = this.onAnimationEnd.bind(this)

    this.#dismiss.addEventListener('click', this.close)

    // Errors stay until dismissed (WCAG 2.2.1). Everything else auto-hides via the CSS timer
    if (type !== 'error') {
      this.el.dataset.autohide = ''
      this.el.addEventListener('animationend', this.onAnimationEnd)
    }
  }

  onAnimationEnd(e: AnimationEvent) {
    // animationend bubbles, so ignore animations from child elements
    if (e.animationName === TIMER_ANIMATION) {
      this.close()
    }
  }

  focus() {
    this.#dismiss.focus()
  }

  show(container: HTMLElement) {
    container.append(this.el)

    // clearProps: don't leave a fixed px height behind, or the text clips if it rewraps on resize
    this.#timeline = gsap.timeline()
      .from(this.el, { height: 0, duration: 0.25, ease: easings.easeInOutCubic, clearProps: 'height' })
      .from(this.#inner, { scale: SCALE_MIN, opacity: 0, duration: 0.4, ease: 'power2.out', clearProps: 'scale,opacity' }, '>-0.1')

    if (prefersReducedMotion()) {
      this.#timeline.progress(1)
    }
  }

  close() {
    if (this.#isClosing) return

    this.#isClosing = true
    this.#onClose(this) // Toaster forgets it and moves focus out before it becomes inert
    this.el.inert = true // Can't be tabbed to or clicked during the exit animation

    this.#timeline?.kill() // Stop the enter animation if it's still running

    this.#timeline = gsap.timeline({ onComplete: () => this.destroy() })
      .to(this.#inner, { scale: SCALE_MIN, opacity: 0, duration: 0.3, ease: 'power2.inOut' })
      .to(this.el, { height: 0, duration: 0.3, ease: easings.easeInOutCubic }, '>-0.15') // Collapse so the stack doesn't jump

    if (prefersReducedMotion()) {
      this.#timeline.progress(1)
    }
  }

  destroy() {
    this.#timeline?.kill()
    this.#timeline = null
    this.el.remove()
  }
}

export default class Toaster extends BaseComponent {
  static TYPE = 'toaster'

  // Private on purpose: Toasts aren't BaseComponents, so they're cleaned up in onDestroy instead
  #toasts = new Set<Toast>()
  #returnFocusEl: HTMLElement | null = null

  static generate(parent: HTMLElement): Toaster {
    const el = document.createElement('section')
    el.setAttribute('data-component', Toaster.TYPE)
    el.setAttribute('aria-label', 'Notifications') // Landmark: screen reader users can jump here
    el.setAttribute('aria-live', 'polite') // Must exist before toasts are added, or screen readers won't announce them
    el.classList.add(classes.toaster)

    parent.appendChild(el)

    return new Toaster(el)
  }

  constructor(el: HTMLElement) {
    super(el)

    this.onToastShow = this.onToastShow.bind(this)
    this.onToastClose = this.onToastClose.bind(this)
    this.onFocusIn = this.onFocusIn.bind(this)

    window.addEventListener('toast:show', this.onToastShow)
    this.el.addEventListener('focusin', this.onFocusIn)
  }

  onToastShow(e: CustomEvent<ToastDetail>) {
    this.show(e.detail)
  }

  // Remember where focus was before the user entered the toaster (null if it came from outside the page)
  onFocusIn(e: FocusEvent) {
    const from = e.relatedTarget as HTMLElement | null

    if (!this.el.contains(from)) {
      this.#returnFocusEl = from
    }
  }

  onToastClose(toast: Toast) {
    const hadFocus = toast.el.contains(document.activeElement)

    this.#toasts.delete(toast)

    if (hadFocus) {
      this.restoreFocus()
    }
  }

  restoreFocus() {
    const toasts = Array.from(this.#toasts)
    const newest = toasts[toasts.length - 1] // undefined when empty

    if (newest) {
      newest.focus()
    }
    else if (this.#returnFocusEl?.isConnected) { // Could be gone after a Taxi navigation
      this.#returnFocusEl.focus()
    }
  }

  show(detail: ToastDetail) {
    if (this.#toasts.size >= MAX_TOASTS) {
      const [oldest] = this.#toasts
      oldest.close()
    }

    const toast = new Toast(detail, this.onToastClose)

    this.#toasts.add(toast)
    toast.show(this.el)
  }

  onDestroy() {
    window.removeEventListener('toast:show', this.onToastShow)

    this.#toasts.forEach(toast => toast.destroy())
    this.#toasts.clear()
  }
}
