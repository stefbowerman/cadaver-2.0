import { dispatch } from '@/core/utils/event'
import type { LiteCart } from '@/types/shopify'

export type CartAPIEvent = CustomEvent<{
  cart: LiteCart
}>

const CartAPI = {
  routes: window.app.routes,

  /**
   * Retrieve a JSON respresentation of the users cart
   *
   */
  async getCart(): Promise<LiteCart> {
    try {
      const response = await fetch(`${this.routes.cart_url}?view=json`, {
        method: 'GET',
      })

      let data = await response.text()

      // Theme editor adds HTML comments to JSON response, strip these
      data = data.replace(/<\/?[^>]+>/gi, '')

      const cart = JSON.parse(data)

      return cart
    }
    catch (e) {
      throw new Error(`Could not retrieve cart items: ${e instanceof Error ? e.message : 'Unknown error'}`);
    }
  },

  /**
   * AJAX submit an 'add to cart' form
   *
   * https://shopify.dev/docs/api/ajax/reference/cart#post--locale-cart-addjs
   * @param form - The "add to cart" form to submit
   */
  async addItemFromForm(form: HTMLFormElement): Promise<LiteCart> {
    try {
      const body = new FormData(form)
  
      const response = await fetch(`${this.routes.cart_add_url}.js`, {
        method: 'POST',
        body,
        headers: {
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        }
      })
  
      if (!response.ok) {
        throw new Error('The quantity you entered is not available.')
      }

      // const addedItem = await response.text() // @TODO - Merge this with the cart response somehow... ? is it needed?
      const cart = await this.getCart() // Retrieve the updated cart

      dispatch('cart:update', { cart })
      dispatch('cart:add', { cart })
      
      return cart
    }
    catch (error) {
      throw new Error((error instanceof Error ? error.message : 'An error occurred while adding the item to the cart.'));

      /*
        @TODO - Add fail event: add a 'cart:addFail' entry to AppEventMap (types/window.d.ts), then:

        dispatch('cart:addFail', { message, description })
      */
    }
  },

  /**
   * Change the quantity of an item in the users cart
   * Item is specified by line_item key
   * https://shopify.dev/api/ajax/reference/cart#post-locale-cart-change-js
   *
   * @param key - Cart line item key // https://shopify.dev/docs/api/liquid/objects/line_item#line_item-key
   * @param qty - New quantity of the line item
   */
  async changeLineItemQuantity(key: string, qty: number): Promise<LiteCart> {
    try {
      const body = JSON.stringify({
        quantity: qty,
        id: key
      })

      const response = await fetch(`${this.routes.cart_change_url}.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },        
        body
      })

      if (!response.ok) {
        throw new Error('Something went wrong.')
      }

      const cart = await this.getCart() // Retrieve the updated cart

      if (qty === 0) {
        dispatch('cart:remove', { cart })
      }
      else {
        dispatch('cart:change', { cart })
      }

      dispatch('cart:update', { cart })

      return cart
    }
    catch (error) {
      return Promise.reject({ message: error instanceof Error ? error.message : 'An error occurred while changing the item quantity.' });
    }
  }
}

export default CartAPI