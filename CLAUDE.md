# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Cadaver is a custom Shopify Online Store 2.0 theme boilerplate. It uses TypeScript compiled by Vite, Tailwind v4 for CSS, Taxi.js for SPA-like page transitions, and GSAP for animations.

## Commands

```bash
npm run dev      # Runs both watch builds (app + password) in development mode (sourcemaps, no minification)
npm run build    # Lint, type-check (tsc --noEmit), then production builds for both entries (terser minification, drops debugger; console.* is NOT stripped)

# Run alongside Shopify CLI:
shopify theme dev --store={store_id}
```

There are two separate entries, each built by its own Vite run, because the IIFE lib format doesn't support multiple entries. `vite.config.js` reads the `ENTRY` env var (default `app`) and builds `_scripts/${ENTRY}.ts` into `assets/${ENTRY}.bundle.js` (and `${ENTRY}.bundle.css` if the entry imports CSS):

- `app.ts` → `app.bundle.js` + `app.bundle.css`, used by `layout/theme.liquid`
- `password.ts` → `password.bundle.js` only, used by `layout/password.liquid`. It doesn't import CSS, so the password page uses `app.bundle.css`. It has no Taxi: it registers its sections directly with a `SectionManager`

To build a single entry: `ENTRY=password vite build`. Each layout picks its bundle via `{% render 'head-scripts', bundle: 'password' %}` (default `'app'`); `shopify_common.js` only loads for the `app` bundle.

`_styles/app.css` excludes `assets/*.bundle.*` from Tailwind's source scan. Keep that exclusion: without it, the two watchers rebuild each other in an infinite loop.

## TypeScript Path Alias

`@/` maps to `_scripts/`. Use this alias for all internal imports.

## Application Architecture

### Initialization Flow (`_scripts/app.ts`)

1. `BreakpointsController` is instantiated and attached to `window.app.breakpointsController`
2. A `SectionManager` is created and global sections are registered (header, footer, mobile menu, AJAX cart, quick search)
3. Taxi.js is started with `BaseRenderer` as the default renderer
4. `window.app.taxi` is set on the Taxi instance for global access

### Two-tier Section System

**Global sections** (registered in `app.ts`) persist across page navigations — header, footer, mobile menu, AJAX cart, quick search.

**Page sections** (registered in `BaseRenderer.onEnter()`) are torn down on navigation and re-initialized for each new page — product, collection, article, blog, etc.

`SectionManager` handles both tiers identically. It queries for `[data-section-type="<TYPE>"]` elements on register and instantiates the matching class. In the theme editor, it also wires up all Shopify theme editor events (`shopify:section:load`, `shopify:section:unload`, `shopify:section:select`, etc.) and routes them to the correct section instance.

### Renderer Lifecycle (Taxi.js)

`BaseRenderer` (`_scripts/renderers/base.ts`) extends Taxi's `Renderer`:
- `onEnter()` — creates a new `SectionManager` and registers all page-level sections
- `onLeaveStart(duration)` — custom method called by `PageTransition`; awaits `section.onRendererLeaveStart()` on all instances so sections can run exit animations before the page transition begins
- `onLeaveCompleted()` — destroys the `SectionManager` and all its section instances

### BaseSection (`_scripts/sections/base.ts`)

All sections extend `BaseSection`. Key points:
- Requires `static TYPE: string` matching the `data-section-type` attribute in the Liquid template
- The Liquid element needs both `data-section-id="{{ section.id }}"` and `data-section-type="<TYPE>"`
- `this.container` is the section element; `this.id` and `this.type` are set automatically
- Listens to `taxi:navigateOut`, `taxi:navigateIn`, `taxi:navigateEnd` window events — override these methods for navigation-aware behavior
- `onRendererLeaveStart(transitionDuration)` — override to hook into the page leave animation
- `onUnload()` — called on destroy; calls `doComponentCleanup(this)` which recursively destroys all `BaseComponent` instances stored as properties or in arrays
- `GraphicCoverVideo` components are also initialized automatically from `BaseSection`

**Section constructor settings:**
```ts
{
  watchIntersection?: boolean;
  intersectionOptions?: IntersectionObserverInit;
}
```

### BaseComponent (`_scripts/components/base.ts`)

All components extend `BaseComponent`. Key points:
- Requires `static TYPE: string`; `static SELECTOR` is automatically derived as `[data-component="${TYPE}"]`
- The DOM element must have `data-component="<TYPE>"` attribute
- Constructor receives `(el: HTMLElement, options: BaseComponentSettings)`
- `doComponentCleanup(instance)` — exported helper that calls `destroy()` on all `BaseComponent` instances stored as properties or array properties of a given instance; called automatically by `BaseSection.onUnload()`
- Store component instances a section/component creates as **public** class properties (not `#private`) — `doComponentCleanup` uses `Object.values()`, which can't see `#` fields, so a privately stored component is never destroyed. Only make one private when it must be skipped on purpose, e.g. `#activeItems` in `_scripts/components/accordion.ts`, a subset of the public `items` array that would otherwise be destroyed twice

**Destroy hook:** Never override `destroy()` itself. For custom teardown, override `onDestroy()`; `BaseComponent.destroy()` calls it first, then always runs the base cleanup. Only define `onDestroy()` when the component has properties that aren't automatically cleaned up by `BaseComponent.destroy()`. Examples of things that require manual cleanup: event listeners attached to elements outside the component's `el` property, intersection/resize observers, GSAP timelines, timeouts, or any other resources that could cause memory leaks or delayed effects. No super call is needed when extending `BaseComponent` directly; when extending another component (e.g. `MobileMenuDrawer extends Drawer`), call `super.onDestroy()` at the bottom so the parent's cleanup runs. Note that `destroy()` is called right before the component element is removed from the DOM, so event listeners attached to that element or its children are automatically garbage collected and do not need to be explicitly removed. See `_scripts/components/ajaxCart.ts` for a good example.

**Component constructor settings (avoid reimplementing these manually):**
```ts
{
  watchResize?: boolean;        // ResizeObserver on this.el → onResize(entries)
  watchBreakpoint?: boolean;    // listens to BreakpointsController event → onBreakpointChange(e)
  watchScroll?: boolean;        // window scroll → onScroll()
  watchCartUpdate?: boolean;    // 'cart:update' → onCartUpdate(e)
  watchIntersection?: boolean;  // IntersectionObserver on this.el → onIntersection(entries)
  intersectionOptions?: IntersectionObserverInit;
}
```

Components with `data-shopify-editor-block` automatically receive `onSelfBlockSelect` / `onSelfBlockDeselect` callbacks.

### Options/Settings Typing Convention

Components and sections that take constructor config follow the `XOptions` (caller-facing, all optional) → `settings` (internal, defaulted) pattern used by `BaseComponent`/`BaseSection`. Rules:

- **`?:` is the only optionality marker for config fields.** Never type an `Options` field as `T | null` — omission already means `undefined`; there's no reason to make callers pass `null` explicitly.
- **Reserve `| null` for mutable instance state**, not config — e.g. `#resizeObserver: ResizeObserver | null` or `backdrop: Backdrop | null` in `_scripts/components/drawer/index.ts`. These start `null` and get explicitly (re)assigned later (including back to `null` on `destroy()`), so `null` carries real meaning there.
- **Picking how to derive the internal settings type** — three patterns are all valid, pick based on how many fields get defaults:
  1. Every field gets a default → `type XSettings = Required<XOptions>` (see `base.ts`, `tabs.ts`).
  2. Some fields get defaults, others (typically `onX?: () => void` callbacks) never do → hand-write `XSettings extends XOptions` and only redeclare the defaulted fields as required (see `backdrop.ts`, `drawer/index.ts`, `productDetailForm.ts`). Do not use `Required<>` here — it would wrongly force never-defaulted callback props to be non-optional.
  3. No field ever gets a default (e.g. an all-callbacks options bag) → skip the separate Settings type entirely; type `settings` directly as `XOptions` and assign `{ ...options }` (see `ajaxCart.ts`, `quantityAdjuster.ts`, `resultsDisplay.ts`, `searchInline.ts`).
- **Don't add a per-section Options/Settings type speculatively.** Most sections take no constructor options at all; only add one when a section actually needs to pass non-default settings to `super()` (see `_scripts/sections/productRelated.ts` for the one section that does).

### Scoped DOM Queries (`qs` / `qsa` / `qsRequired`)

Both `BaseSection` and `BaseComponent` provide `qs<T>(selector)`, `qsa<T>(selector)`, and `qsRequired<T>(selector)` helpers that filter results to the current section/component scope — they do not traverse into nested `[data-component]` elements. This means two sibling components can both contain `[data-title]` without conflict.

Use these instead of `document.querySelector` / `this.el.querySelectorAll` to maintain proper isolation.

All three take an optional generic `T extends HTMLElement` (defaulting to `HTMLElement`) to narrow the return type, e.g. `this.qs<HTMLInputElement>('[data-input]')`. `qsRequired<T>` additionally throws if no match is found — use it for elements the section/component's own template requires to function, instead of a `qs()` call followed by a manual null check.

### Selectors and CSS Classes Convention

At the top of every section and component file, define selectors and CSS class names as plain objects:

```ts
const selectors = {
  title: '[data-title]',
  button: '[data-button]'
}

const classes = {
  isActive: 'is-active',
  isOpen: 'is-open'
}
```

**CSS state management:** Prefer HTML attributes (especially ARIA attributes) as CSS hooks over creating new state classes. Use selectors like `[aria-hidden="false"]`, `:not([aria-expanded="true"])`, `:has([aria-current="page"])` instead of `.is-open`, `.is-active`, etc. This keeps state management centralized in the DOM and reduces duplication between JavaScript and CSS. Only create new classes for non-state styling purposes.

**Reduced motion:** `app.css` forces `animation-duration`/`transition-duration` to `0.01ms !important` inside `@layer base`. Layered `!important` beats unlayered `!important`, so any override (e.g. a CSS animation used as a timer, like `toast-timer` in `_toast.css`) must also live in `@layer base`.

**ARIA attributes:** When adding code that sets aria- attributes, always review and use the pre-existing helper functions in `@/core/utils/a11y.ts` — `setAriaFlag()`, `setAriaState()`, `setAriaCurrent()`, and `setLinkAriaCurrent()`. These handle the correct behavior for different aria attribute types (flags vs. states vs. `aria-current`). Do not set aria attributes directly; use these functions instead.

### `_scripts` Directory Structure

| Directory | Purpose |
|-----------|---------|
| `app.ts` | Entry point — initializes global controllers, global sections, and Taxi |
| `sections/` | One file per Shopify section; minimal logic, mostly component initialization |
| `components/` | Reusable UI components extending `BaseComponent`; contain most interactive logic |
| `renderers/` | Taxi renderers — `base.ts` handles page-level section lifecycle |
| `transitions/` | Taxi page transitions — `page.ts` handles enter/leave animations |
| `core/` | App-wide utilities, controllers, and API tools |
| `types/` | Hand-maintained TypeScript type definitions (`window.d.ts`, `shopify.ts`, `taxi.ts`) |

### Core Utilities

- `@/core/utils` — general helpers (`isThemeEditor`, `debounce`, `clamp`, `getQueryParams`, `prefersPointer`, `isTouch`, etc.)
- `@/core/utils/event` — `dispatch(eventName, detail)` for firing window `CustomEvent`s
- `@/core/utils/a11y` — `setAriaFlag` (removes attr when false — for flags like `aria-hidden`), `setAriaState` (always writes `'true'`/`'false'` — for states like `aria-expanded`), `setAriaCurrent`, `prefersReducedMotion`
- `@/core/utils/dom`, `string`, `currency`, `image` — domain-specific helpers
- `@/core/breakpointsController` — fires `breakpoint:change` events on breakpoint change; breakpoints match Tailwind defaults (xs/sm/md/lg/xl/xxl)
- `@/core/cartAPI` — Shopify AJAX cart API; fires `cart:update`, `cart:add`, `cart:change`, `cart:remove` window events
- `@/core/sectionRenderService` — fetches Section Rendering API DOM with caching and in-flight dedupe. `getSectionDom(sectionId, url)` for the current page; `getSectionDomByUrl(fullUrl, abortKey)` for any other URL (e.g. predictive search). A new call with the same `abortKey` cancels the previous fetch
- `@/core/sectionManager` — manages section instances and theme editor event routing
- **App events** — every app-wide window event is declared in `AppEventMap` (`_scripts/types/window.d.ts`). Add new events there first, then `dispatch('namespace:event', detail)` from `@/core/utils/event` (pass `null` for events with no payload). Listen with plain `window.addEventListener('namespace:event', …)` — names and payloads are type-checked. Don't create `EVENTS` constant objects.
- **Toasts** — `dispatch('toast:show', { message, type })` (`type`: `'info'` | `'success'` | `'error'`, default `'info'`) shows a dismissible notification via the global `Toaster` (`_scripts/components/toaster.ts`, created in `app.ts`). Use it for user-facing failures instead of building one-off error UI. Errors persist until dismissed; other types auto-hide (`--toast-autohide-duration`), so never put essential info or actions in a non-error toast. No-op on the password page (no Toaster in that bundle).
- `@/core/lazyImageController` — IntersectionObserver-based lazy loading for `.lazy-image` elements
- `@/core/gsap` — GSAP configured with custom easings (`slideEnter`, `slideLeave`) and utilities (`slideDown`, `slideUp`, `fadeIn`, `fadeOut`, `slideToggle`, `fadeToggle`); import gsap from here, not directly from the `gsap` package

### `window.app` Global

Typed in `_scripts/types/window.d.ts`:
- `window.app.taxi` — Taxi.js Core instance
- `window.app.breakpointsController` — global breakpoints controller
- `window.app.lazyImageController` - global lazy image controller (lazy loads images matching the selector `img.lazy-image`)
- `window.app.routes` — Shopify route URLs (cart, search, account, etc.)
- `window.app.strings` — localized UI strings (addToCart, soldOut, etc.)
- `window.app.klaviyo` — Klaviyo config (companyId, listId)
- `window.app.mailchimp` — Mailchimp config (formUrl); opt-in, see `snippets/head-scripts.liquid`

### Page Transition Events

`PageTransition` fires window events that sections can listen to:
- `transition:enter` / `transition:afterEnter`
- `transition:leave` / `transition:afterLeave`

### Liquid Snippets

**`snippets/drawer.liquid`** — renders a drawer element. Accepts an `origin` parameter (`'left'` or `'right'`, defaults to `'left'`) which controls slide-in direction via the `drawer--left` / `drawer--right` CSS modifier class.

**`snippets/modal.liquid`** — renders a centered modal for `_scripts/components/modal/index.ts`. Same params as `drawer.liquid` minus `origin`. Outside clicks land on the `.modal` scroll layer itself; its `::before` is the background (reuses the `--backdrop-*` vars, not the Backdrop component).

### Theme Editor Integration

`SectionManager` routes all Shopify theme editor events to section instances by matching `sectionId`. Sections receive: `onSectionSelect`, `onSectionDeselect`, `onSectionReorder`, `onBlockSelect`, `onBlockDeselect`, `onUnload`.

In the theme editor, Taxi.js navigation is disabled (all links get `data-taxi-ignore`).
