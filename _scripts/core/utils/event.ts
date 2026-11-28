import type { AppEventMap } from '@/types/window'

export type AppEventName = keyof AppEventMap

/** The `detail` payload type of an app event */
export type AppEventDetail<K extends AppEventName> =
  AppEventMap[K] extends CustomEvent<infer Detail> ? Detail : never

/**
 * Dispatch an app event on `window`.
 * The event name and payload are type-checked against `AppEventMap`.
 *
 * @example dispatch('cart:update', { cart })
 * @example dispatch('transition:enter', null)
 */
export const dispatch = <K extends AppEventName>(eventName: K, detail: AppEventDetail<K>): void => {
  const event = new CustomEvent(eventName, {
    bubbles: true,
    cancelable: true,
    detail
  })

  window.dispatchEvent(event)
}
