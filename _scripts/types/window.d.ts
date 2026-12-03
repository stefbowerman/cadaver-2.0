import type { Core as TaxiCore } from '@unseenco/taxi'
import type BreakpointsController from '@/core/breakpointsController'
import type { BreakpointChangeEvent } from '@/core/breakpointsController'
import type LazyImageController from '@/core/lazyImageController'
import type { ToastDetail } from '@/components/toaster'
import type { CartAPIEvent } from '@/core/cartAPI'
import type {
  ThemeEditorBlockSelectEvent,
  ThemeEditorBlockDeselectEvent,
} from '@/types/shopify'
import type {
  TaxiNavigateOutEvent,
  TaxiNavigateInEvent,
  TaxiNavigateEndEvent,
} from '@/types/taxi'

/**
 * Registry of every app-owned event dispatched on `window`.
 * The single source of truth for event names and payloads: `dispatch()` and
 * `window.addEventListener()` are both type-checked against it.
 * Add new events here first. Every value must be a `CustomEvent<Detail>`.
 */
export interface AppEventMap {
  /** Viewport crossed a Tailwind breakpoint (`@/core/breakpointsController`) */
  'breakpoint:change': BreakpointChangeEvent

  /** Fired after any cart mutation (`@/core/cartAPI`) */
  'cart:update': CartAPIEvent
  /** Item(s) added to the cart */
  'cart:add': CartAPIEvent
  /** A line item quantity changed to a non-zero value */
  'cart:change': CartAPIEvent
  /** A line item was removed (quantity set to 0) */
  'cart:remove': CartAPIEvent

  /** Before the current Taxi view's leave transition runs (`app.ts`) */
  'taxi:navigateOut': TaxiNavigateOutEvent
  /** A new Taxi view was added to the DOM */
  'taxi:navigateIn': TaxiNavigateInEvent
  /** The enter transition called `done()` */
  'taxi:navigateEnd': TaxiNavigateEndEvent

  /** Page enter animation started (`@/transitions/page`) */
  'transition:enter': CustomEvent<null>
  /** Page enter animation completed */
  'transition:afterEnter': CustomEvent<null>
  /** Page leave animation started */
  'transition:leave': CustomEvent<null>
  /** Page leave animation completed */
  'transition:afterLeave': CustomEvent<null>

  /** Show a dismissible notification (`@/components/toaster`) */
  'toast:show': CustomEvent<ToastDetail>
}

declare global {
  interface WindowEventMap extends AppEventMap {
    // Dispatched by the Shopify theme editor, not by the app
    'shopify:block:select': ThemeEditorBlockSelectEvent
    'shopify:block:deselect': ThemeEditorBlockDeselectEvent
  }

  interface Window {
    Shopify?: {
      designMode?: boolean;
      // This comes from shopify_common.js
      CountryProvinceSelector: new (
        countrySelector: string,
        provinceSelector: string,
        options: { hideElement: string }
      ) => void
    }
    app: {
      strings?: Record<string, string>;
      routes: {
        root_url: string
        predictive_search_url: string
        cart_add_url: string
        cart_change_url: string
        cart_update_url: string
        cart_clear_url: string
        cart_url: string
        account_addresses_url: string
        account_url: string
      };
      taxi?: TaxiCore | null;
      klaviyo?: {
        companyId: string
        listId: string
      };
      mailchimp?: {
        formUrl: string
      };
      breakpointsController?: BreakpointsController;
      lazyImageController?: LazyImageController;
    };
  }
}
