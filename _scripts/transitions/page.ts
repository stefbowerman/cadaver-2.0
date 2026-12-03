import { Transition } from '@unseenco/taxi'
import gsap from '@/core/gsap'
import { prefersReducedMotion } from '@/core/utils/a11y'
import { dispatch } from '@/core/utils/event'
import type { TransitionProps, TransitionOnLeaveProps, TransitionOnEnterProps } from '@/types/taxi'
import type BaseRenderer from '@/renderers/base'

export const DURATION_LEAVE = 0.2
export const DURATION_ENTER = 0.5
export const DELAY_ENTER = 0.15

/**
 * PageTransition handles smooth transitions between pages using GSAP animations.
 * It manages page exit and entry animations, handles scroll behavior, and maintains
 * proper document height during transitions to prevent layout jumps.
 * 
 * @extends {Transition}
 * @fires transition:enter - Fired when enter animation starts
 * @fires transition:afterEnter - Fired when enter animation completes
 * @fires transition:leave - Fired when leave animation starts
 * @fires transition:afterLeave - Fired when leave animation completes
 */
export default class PageTransition extends Transition {
  fromHeight: number
  toHeight: number
  autoScrollCompleteFlag: boolean
  autoScrollCleanup: (() => void) | null
  autoScrollTimeoutId: ReturnType<typeof setTimeout> | undefined

	constructor(args: TransitionProps) {
		super(args)

    this.fromHeight = 0
    this.toHeight = 0

    this.autoScrollCompleteFlag = false
    this.autoScrollCleanup = null
    this.autoScrollTimeoutId = undefined
	}

  /**
   * Sets or removes height style on wrapper element
   * Only sets numeric height if autoScrollCompleteFlag is false
   * @param [height] - Optional height in pixels. If omitted, height style is removed
   */
  setWrapperHeightIfNeeded(height?: number) {   
    if (height !== undefined && !this.autoScrollCompleteFlag) {
      this.wrapper.style.height = `${height}px`
    }
    else {
      this.wrapper.style.height = ''
    }
  }

  /**
   * Smoothly scrolls the window to the top and returns a Promise that resolves when the scroll animation completes.
   * Uses the native scrollend event when available, otherwise falls back to a timeout-based approach.
   * 
   * @returns Resolves when the scroll animation completes
   */
  autoScrollToTop(): Promise<void> {
    this.autoScrollCleanup?.()

    if (window.scrollY === 0) {
      this.autoScrollCompleteFlag = true
      return Promise.resolve()
    }

    // Jump instantly (scrollTo is synchronous here), so there's no scrollend to wait for
    if (prefersReducedMotion()) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      this.autoScrollCompleteFlag = true
      return Promise.resolve()
    }

    const p = new Promise<void>(resolve => {
      const onComplete = () => {
        this.autoScrollCompleteFlag = true
        resolve()
      }

      if ('onscrollend' in window) {
        // Modern browsers with scrollend support
        const handleScrollEnd = () => {
          window.removeEventListener('scrollend', handleScrollEnd)
          onComplete()
        }

        window.addEventListener('scrollend', handleScrollEnd, { once: true })

        this.autoScrollCleanup = () => {
          window.removeEventListener('scrollend', handleScrollEnd)
          this.autoScrollCompleteFlag = false
        }
      }
      else {
        // Fallback for browsers without scrollend support
        this.autoScrollTimeoutId = setTimeout(onComplete, 500)
        
        this.autoScrollCleanup = () => {
          clearTimeout(this.autoScrollTimeoutId)
          this.autoScrollCompleteFlag = false
        }
      }
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })

    return p
  }  

  /**
   * Handle the transition leaving the previous page.
   */
  async onLeave(e: TransitionOnLeaveProps) {
    const { from, done } = e

    const renderer = window.app?.taxi?.currentCacheEntry?.renderer as BaseRenderer | undefined

    if (renderer && renderer.onLeaveStart) {
      try {
        await renderer.onLeaveStart(DURATION_LEAVE)
      }
      catch (error) {
        console.warn('Renderer onLeaveStart failed:', error)
        // Continue with transition anyway
      }
    }

    this.fromHeight = from.clientHeight

    this.autoScrollCleanup?.()
    this.autoScrollToTop().then(() => {
      this.setWrapperHeightIfNeeded()
    })

    const onStart = () => {
      dispatch('transition:leave', null)
    }

    const onComplete = () => {
      // If the scroll didn't complete yet, set the height of the wrapper to the height of the "from" element being removed
      // This is how we avoid the footer jump
      this.setWrapperHeightIfNeeded(this.fromHeight)

      dispatch('transition:afterLeave', null)

      done()
    }     

    if (prefersReducedMotion()) {
      onStart()
      return onComplete()
    }

    gsap.killTweensOf(from)
    gsap.to(from, {
      duration: DURATION_LEAVE,
      ease: 'power1.out',
      opacity: 0,
      onStart,
      onComplete
    })
  }

  /**
   * Handle the transition entering the next page.
   */
  onEnter(e: TransitionOnEnterProps) {   
    const { to, done } = e

    this.toHeight = to.clientHeight

    if (this.toHeight > this.fromHeight) {
      this.setWrapperHeightIfNeeded(this.toHeight)
    }

    const onStart = () => {
      dispatch('transition:enter', null)
    }

    const onComplete = () => {
      this.autoScrollCleanup?.()

      gsap.set(to, {
        clearProps: true
      })

      this.wrapper.style.height = ''

      dispatch('transition:afterEnter', null)

      done()
    }    

    if (prefersReducedMotion()) {
      onStart()
      return onComplete()
    }

    gsap.killTweensOf(to)

    gsap.fromTo(to, { opacity: 0 }, {
      duration: DURATION_ENTER,
      delay: DELAY_ENTER,
      ease: 'power3.out',
      y: 0,
      opacity: 1,
      onStart,
      onComplete
    })
  }
}
