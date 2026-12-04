var __typeError = (msg) => {
  throw TypeError(msg);
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);
(function() {
  "use strict";
  var _settings, _resizeObserver, _intersectionObserver, _onBlockSelect, _onBlockDeselect, _autoPlayEnabled, _video, _inView, _toggleButton, _GraphicCoverVideo_instances, isPlaying_get, updateToggleButton_fn, attemptPlay_fn, onToggleClick_fn, onCanPlay_fn, onPlay_fn, onPause_fn, onError_fn, onVisibilityChange_fn;
  const dispatch = (eventName, detail) => {
    const event = new CustomEvent(eventName, {
      bubbles: true,
      cancelable: true,
      detail
    });
    window.dispatchEvent(event);
  };
  const BREAKPOINTS = {
    xs: 0,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    xxl: 1536
  };
  const BREAKPOINTS_MAP = new Map(Object.entries(BREAKPOINTS).sort((a, b) => a[1] - b[1]));
  class BreakpointsController {
    constructor() {
      this.currentKey = this.getKeyForWidth(window.innerWidth) ?? "";
      this.mediaQueries = [];
      this.onChange = this.onChange.bind(this);
      BREAKPOINTS_MAP.forEach((minWidth) => {
        const query = window.matchMedia(`(min-width: ${minWidth}px)`);
        query.addEventListener("change", this.onChange);
        this.mediaQueries.push(query);
      });
    }
    destroy() {
      this.mediaQueries.forEach((query) => {
        query.removeEventListener("change", this.onChange);
      });
    }
    /**
     * Returns the key for one of the BREAKPOINTS_MAP, whichever has a value closest to but smaller to the passed in width
     * e.g. If we pass in a width between 'sm' and 'md', this will return 'sm'
     *
     * @param {number} w - width to search for
     * @return {undefined|string} foundKey
     */
    getKeyForWidth(w) {
      let foundKey = void 0;
      for (const [key, breakpoint] of BREAKPOINTS_MAP) {
        if (w >= breakpoint) {
          foundKey = key;
        } else {
          break;
        }
      }
      return foundKey;
    }
    onChange() {
      const oldKey = this.currentKey;
      const newKey = this.getKeyForWidth(window.innerWidth);
      if (!newKey || newKey === oldKey) return;
      const breakpoint = BREAKPOINTS_MAP.get(newKey);
      const fromBreakpoint = BREAKPOINTS_MAP.get(oldKey);
      const direction = breakpoint > fromBreakpoint ? 1 : -1;
      dispatch("breakpoint:change", {
        breakpoint,
        fromBreakpoint,
        direction
      });
      this.currentKey = newKey;
    }
  }
  const SELECTOR = "img.lazy-image";
  const LOADED_CLASS = "is-loaded";
  const CACHED_CLASS = "is-cached";
  const ERROR_CLASS = "is-error";
  class LazyImageController {
    /**
     * @param el - Element containing all images
     */
    constructor(el) {
      this.el = el;
      this.observedElements = /* @__PURE__ */ new WeakSet();
      this.imageObserver = new IntersectionObserver(this.onIntersection.bind(this), {
        rootMargin: "0px 0px 50% 0px"
      });
      this.mutationObserver = new MutationObserver(this.onMutation.bind(this));
      this.mutationObserver.observe(this.el, { childList: true, subtree: true });
      this.el.querySelectorAll(SELECTOR).forEach((img) => this.observeImage(img));
    }
    destroy() {
      this.imageObserver.disconnect();
      this.mutationObserver.disconnect();
    }
    unobserveImage(img) {
      if (!this.observedElements.has(img)) {
        return;
      }
      this.imageObserver.unobserve(img);
      this.observedElements.delete(img);
    }
    observeImage(img) {
      if (this.observedElements.has(img)) {
        return;
      }
      this.imageObserver.observe(img);
      this.observedElements.add(img);
    }
    onImageLoad(img) {
      img.classList.add(LOADED_CLASS);
    }
    onImageError(img) {
      img.classList.add(ERROR_CLASS);
    }
    onIntersection(entries) {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        this.unobserveImage(img);
        if (img.complete) {
          if (img.naturalWidth > 0) {
            this.onImageLoad(img);
            img.classList.add(CACHED_CLASS);
          } else {
            this.onImageError(img);
          }
          return;
        }
        const controller = new AbortController();
        img.addEventListener("load", () => {
          controller.abort();
          this.onImageLoad(img);
        }, { signal: controller.signal });
        img.addEventListener("error", () => {
          controller.abort();
          this.onImageError(img);
        }, { signal: controller.signal });
      });
    }
    onMutation(mutationsList) {
      const processNodes = (nodes, handler) => {
        nodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches && node.matches(SELECTOR)) {
            handler(node);
          } else {
            node.querySelectorAll(SELECTOR).forEach((img) => handler(img));
          }
        });
      };
      mutationsList.forEach((mutation) => {
        if (mutation.type === "childList") {
          processNodes(mutation.removedNodes, this.unobserveImage.bind(this));
          processNodes(mutation.addedNodes, this.observeImage.bind(this));
        }
      });
    }
  }
  function startCase(str) {
    if (!str || typeof str !== "string") return "";
    return str.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[^a-zA-Z0-9]+/g, " ").split(" ").filter((word) => word.length > 0).map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
  }
  function getAppString(key, fallback = "") {
    return window.app?.strings?.[key] || fallback;
  }
  function isObject(value) {
    const type = typeof value;
    return value != null && (type === "object" || type === "function");
  }
  function isThemeEditor() {
    return window.Shopify?.designMode ?? false;
  }
  function targetBlankExternalLinks() {
    document.querySelectorAll("a[href]").forEach((link) => {
      if (link.protocol.startsWith("http") && link.hostname !== location.hostname) {
        link.target = "_blank";
        link.setAttribute("aria-describedby", "a11y-new-window-message");
      }
    });
  }
  const prefersPointer = () => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(hover: hover)").matches;
  };
  const applyRootClasses = () => {
    if (!prefersPointer()) {
      document.documentElement.classList.add("no-hover");
    }
    if (isThemeEditor()) {
      document.documentElement.classList.add("is-theme-editor");
    }
    document.body.classList.add("is-loaded");
  };
  const getDomFromString = (string) => {
    return new DOMParser().parseFromString(string, "text/html");
  };
  const fetchDom = async (url, signal) => {
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error("Network response was not ok");
      const responseText = await response.text();
      const dom = getDomFromString(responseText);
      return dom;
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        console.log("Fetch aborted by user");
        return void 0;
      }
      console.warn("something went wrong...", e);
      return void 0;
    }
  };
  function buildFullUrl(sectionId, url) {
    const _url = new URL(url);
    _url.searchParams.set("section_id", sectionId);
    _url.searchParams.sort();
    return _url.toString();
  }
  function cloneDocument(doc) {
    return doc.cloneNode(true);
  }
  class SectionRenderService {
    #cache = /* @__PURE__ */ new Map();
    #pending = /* @__PURE__ */ new Map();
    #abortKeyToUrl = /* @__PURE__ */ new Map();
    clearCache() {
      this.#cache.clear();
    }
    cacheSection(section) {
      const url = buildFullUrl(section.id, new URL(window.location.href));
      const dom = new DOMParser().parseFromString(section.parent.outerHTML, "text/html");
      this.#cache.set(url, dom);
    }
    /**
     * Fetches a section's DOM, using in-memory cache and promise deduplication.
     * Failure — abort or a real fetch error — always resolves to undefined; it
     * never falls back to a stale cached copy, so callers can't mistake old
     * data for a fresh result.
     *
     * @param url - The full URL to fetch (including search params)
     * @param abortKey - If provided, registers this key as a waiter on the in-flight fetch for `url`
     */
    async #fetch(url, useCache, abortKey) {
      const pending = this.#pending.get(url);
      if (pending) {
        if (abortKey) pending.waiters.add(abortKey);
        return pending.promise;
      }
      if (useCache && this.#cache.has(url)) {
        return cloneDocument(this.#cache.get(url));
      }
      const controller = new AbortController();
      const waiters = new Set(abortKey ? [abortKey] : []);
      const promise = fetchDom(url, controller.signal).then((dom) => {
        if (!dom) return void 0;
        this.#cache.set(url, dom);
        return cloneDocument(dom);
      }).finally(() => {
        this.#pending.delete(url);
      });
      this.#pending.set(url, { promise, controller, waiters });
      return promise;
    }
    /**
     * Fetches section DOM by full URL. Single code path for section DOM fetching:
     * cache key = URL, abort key = abortKey. Use for predictive search or any
     * URL that isn't "current page + section_id".
     *
     * A shared in-flight fetch is only actually cancelled once every abortKey
     * relying on it has moved on — one caller's supersession can't silently
     * cancel data another, unrelated caller is still waiting on.
     *
     * @param fullUrl - The full URL to fetch (including search params)
     * @param abortKey - Key for cancellation; a new call with the same key detaches from its previous URL
     * @param useCache - Whether to return cached result when available (default true)
     */
    async getSectionDomByUrl(fullUrl, abortKey, useCache = true) {
      const prevUrl = this.#abortKeyToUrl.get(abortKey);
      if (prevUrl && prevUrl !== fullUrl) {
        const prevEntry = this.#pending.get(prevUrl);
        if (prevEntry) {
          prevEntry.waiters.delete(abortKey);
          if (prevEntry.waiters.size === 0) {
            prevEntry.controller.abort();
          }
        }
      }
      this.#abortKeyToUrl.set(abortKey, fullUrl);
      return this.#fetch(fullUrl, useCache, abortKey);
    }
    /**
     * Fetches a section's DOM for the given page URL (section_id appended).
     * Delegates to getSectionDomByUrl so abort and fetch logic live in one place.
     */
    async getSectionDom(sectionId, url, useCache = true) {
      const fullUrl = buildFullUrl(sectionId, url);
      return this.getSectionDomByUrl(fullUrl, sectionId, useCache);
    }
    /**
     * Pre-fetches a URL and stores it in cache.
     * Useful for hover states on filters.
     */
    prefetch(sectionId, url) {
      const fullUrl = buildFullUrl(sectionId, url);
      if (this.#cache.has(fullUrl) || this.#pending.has(fullUrl)) return;
      this.#fetch(fullUrl, true).catch(() => {
      });
    }
  }
  const sectionRenderService = new SectionRenderService();
  const formatTable = (table) => {
    if (!table || !(table instanceof HTMLTableElement)) return;
    const wrapper = document.createElement("div");
    wrapper.classList.add("rte-table-wrapper");
    const parent = table.parentNode;
    if (parent) {
      parent.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }
  };
  const _BaseComponent = class _BaseComponent {
    constructor(el, options = {}) {
      __privateAdd(this, _settings);
      __privateAdd(this, _resizeObserver);
      __privateAdd(this, _intersectionObserver);
      __privateAdd(this, _onBlockSelect, (e) => {
        if (e.target === this.el) {
          this.onSelfBlockSelect(e);
        } else if (this.el.contains(e.target)) {
          this.onChildBlockSelect(e);
        }
      });
      __privateAdd(this, _onBlockDeselect, (e) => {
        if (e.target === this.el) {
          this.onSelfBlockDeselect(e);
        } else if (this.el.contains(e.target)) {
          this.onChildBlockDeselect(e);
        }
      });
      __privateSet(this, _settings, {
        watchResize: false,
        watchBreakpoint: false,
        watchScroll: false,
        watchCartUpdate: false,
        watchIntersection: false,
        intersectionOptions: {
          rootMargin: "0px",
          threshold: 0.01
        },
        ...options
      });
      __privateSet(this, _resizeObserver, null);
      __privateSet(this, _intersectionObserver, null);
      this.el = el;
      this.type = this.constructor.TYPE;
      this.validateDom(this.el);
      if (this.type === "base") {
        console.warn("BaseComponent should not be used directly");
      }
      this.onResize = this.onResize.bind(this);
      this.onIntersection = this.onIntersection.bind(this);
      this.onBreakpointChange = this.onBreakpointChange.bind(this);
      this.onScroll = this.onScroll.bind(this);
      this.onCartUpdate = this.onCartUpdate.bind(this);
      this.onSelfBlockSelect = this.onSelfBlockSelect.bind(this);
      this.onSelfBlockDeselect = this.onSelfBlockDeselect.bind(this);
      if (__privateGet(this, _settings).watchResize) {
        __privateSet(this, _resizeObserver, new ResizeObserver((entries) => this.onResize(entries)));
        __privateGet(this, _resizeObserver).observe(this.el);
      }
      if (__privateGet(this, _settings).watchIntersection) {
        __privateSet(this, _intersectionObserver, new IntersectionObserver(this.onIntersection, __privateGet(this, _settings).intersectionOptions));
        __privateGet(this, _intersectionObserver).observe(this.el);
      }
      if (__privateGet(this, _settings).watchBreakpoint) {
        window.addEventListener("breakpoint:change", this.onBreakpointChange);
      }
      if (__privateGet(this, _settings).watchScroll) {
        window.addEventListener("scroll", this.onScroll);
      }
      if (__privateGet(this, _settings).watchCartUpdate) {
        window.addEventListener("cart:update", this.onCartUpdate);
      }
      if (isThemeEditor()) {
        window.addEventListener("shopify:block:select", __privateGet(this, _onBlockSelect));
        window.addEventListener("shopify:block:deselect", __privateGet(this, _onBlockDeselect));
      }
    }
    static get SELECTOR() {
      return `[data-component="${this.TYPE}"]`;
    }
    destroy() {
      this.onDestroy();
      if (__privateGet(this, _resizeObserver)) {
        __privateGet(this, _resizeObserver).disconnect();
        __privateSet(this, _resizeObserver, null);
      }
      if (__privateGet(this, _intersectionObserver)) {
        this.killIntersectionObserver();
      }
      if (__privateGet(this, _settings).watchBreakpoint) {
        window.removeEventListener("breakpoint:change", this.onBreakpointChange);
      }
      if (__privateGet(this, _settings).watchScroll) {
        window.removeEventListener("scroll", this.onScroll);
      }
      if (__privateGet(this, _settings).watchCartUpdate) {
        window.removeEventListener("cart:update", this.onCartUpdate);
      }
      if (isThemeEditor()) {
        window.removeEventListener("shopify:block:select", __privateGet(this, _onBlockSelect));
        window.removeEventListener("shopify:block:deselect", __privateGet(this, _onBlockDeselect));
      }
      doComponentCleanup(this);
    }
    get dataset() {
      return this.el.dataset;
    }
    get isAriaHidden() {
      return this.el.getAttribute("aria-hidden") === "true";
    }
    get ariaControlElements() {
      return [...document.querySelectorAll(`[aria-controls="${this.el.id}"]`)];
    }
    /**
     * Queries for the first element matching the given selector within the component's element,
     * excluding elements that belong to nested components.
     *
     * @param selector - The CSS selector to query for an element.
     * @param dom - The DOM element to query within.  Defaults to the component's element.
     * @returns The first matching element within the component's scope, narrowed to T, or null if no match is found.
     */
    qs(selector, dom = this.el) {
      return this.qsa(selector, dom)[0] ?? null;
    }
    /**
     * Queries for the first element matching the given selector within the component's element,
     * throwing if no match is found. Use for elements the component's own template requires to function.
     *
     * @param selector - The CSS selector to query for an element.
     * @param dom - The DOM element to query within. Defaults to the component's element.
     * @returns The first matching element, narrowed to T.
     */
    qsRequired(selector, dom = this.el) {
      const el = this.qs(selector, dom);
      if (!el) {
        throw new Error(`[${this.type}] Required element not found: "${selector}"`);
      }
      return el;
    }
    /**
     * Queries for all elements matching the given selector within the component's element,
     * excluding elements that belong to nested components.
     *
     * @param selector - The CSS selector to query for elements
     * @param dom - The DOM element to query within. Defaults to the component's element
     * @returns An array of matching elements within the component's scope, narrowed to T
     *
     * @description
     * This method filters out elements that belong to nested components by checking if the
     * closest parent component is either the querying component itself or matches the
     * selector (which would make it a target of the query rather than a container to exclude).
     */
    qsa(selector, dom = this.el) {
      return Array.from(dom.querySelectorAll(selector)).filter((el) => {
        const closest = el.closest("[data-component]");
        return !closest || closest.isSameNode(this.el) || closest.matches(selector);
      });
    }
    // Make sure we're working with a DOM element that matches the component selector
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    validateDom(dom) {
      if (dom instanceof HTMLElement && dom.matches(this.constructor.SELECTOR)) {
        return true;
      }
      console.warn(`[${this.type}] Invalid DOM: Must be an Element matching the component selector`);
      return false;
    }
    /**
     * Called at the start of destroy(). Override for cleanup the base can't handle
     * (observers, GSAP timelines, third-party instances, listeners outside this.el).
     * No super call needed when extending BaseComponent directly.
     */
    onDestroy() {
    }
    onResize(entries) {
    }
    onIntersection(entries) {
    }
    killIntersectionObserver() {
      __privateGet(this, _intersectionObserver)?.disconnect();
      __privateSet(this, _intersectionObserver, null);
    }
    onBreakpointChange(e) {
    }
    onScroll() {
    }
    onCartUpdate(e) {
    }
    /**
     * Called if this component's block is selected in the theme editor
     * @param e - The event object
     */
    onSelfBlockSelect(e) {
    }
    /**
     * Called if this component's block is deselected in the theme editor
     * @param e - The event object
     */
    onSelfBlockDeselect(e) {
    }
    /**
     * Called if this component contains a block that is selected in the theme editor
     * @param e - The event object
     */
    onChildBlockSelect(e) {
    }
    /**
     * Called if this component contains a block that is deselected in the theme editor
     * @param e - The event object
     */
    onChildBlockDeselect(e) {
    }
  };
  _settings = new WeakMap();
  _resizeObserver = new WeakMap();
  _intersectionObserver = new WeakMap();
  _onBlockSelect = new WeakMap();
  _onBlockDeselect = new WeakMap();
  _BaseComponent.TYPE = "base";
  let BaseComponent = _BaseComponent;
  const doComponentCleanup = (instance) => {
    if (!isObject(instance)) {
      return;
    }
    Object.values(instance).forEach((value) => {
      if (value instanceof BaseComponent) {
        value.destroy();
      } else if (Array.isArray(value)) {
        value.forEach((item) => {
          if (item instanceof BaseComponent) {
            item.destroy();
          }
        });
      }
    });
  };
  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  const classes = {
    isReady: "is-ready",
    toggle: "graphic-cover-video-toggle"
  };
  const _GraphicCoverVideo = class _GraphicCoverVideo extends BaseComponent {
    constructor(el) {
      super(el, {
        watchIntersection: true,
        intersectionOptions: {
          rootMargin: "50px 0px 50px 0px"
        }
      });
      __privateAdd(this, _GraphicCoverVideo_instances);
      __privateAdd(this, _autoPlayEnabled);
      // Doubles as user intent - false after the user pauses, so scrolling back into view won't resume
      __privateAdd(this, _video);
      __privateAdd(this, _inView);
      __privateAdd(this, _toggleButton);
      __privateSet(this, _autoPlayEnabled, prefersReducedMotion() ? false : true);
      __privateSet(this, _video, this.qs("video"));
      __privateSet(this, _inView, false);
      __privateSet(this, _toggleButton, null);
      if (!__privateGet(this, _video)) {
        console.warn("No video found");
        return;
      }
      if (!__privateGet(this, _autoPlayEnabled)) {
        __privateGet(this, _video).autoplay = false;
        __privateGet(this, _video).pause();
      }
      __privateSet(this, _toggleButton, document.createElement("button"));
      __privateGet(this, _toggleButton).type = "button";
      __privateGet(this, _toggleButton).className = classes.toggle;
      __privateGet(this, _toggleButton).addEventListener("click", __privateMethod(this, _GraphicCoverVideo_instances, onToggleClick_fn).bind(this));
      const interactiveAncestor = this.el.closest("a, button");
      if (interactiveAncestor) {
        interactiveAncestor.after(__privateGet(this, _toggleButton));
      } else {
        this.el.after(__privateGet(this, _toggleButton));
      }
      __privateMethod(this, _GraphicCoverVideo_instances, updateToggleButton_fn).call(this);
      __privateGet(this, _video).addEventListener("canplay", __privateMethod(this, _GraphicCoverVideo_instances, onCanPlay_fn).bind(this));
      __privateGet(this, _video).addEventListener("play", __privateMethod(this, _GraphicCoverVideo_instances, onPlay_fn).bind(this));
      __privateGet(this, _video).addEventListener("playing", __privateMethod(this, _GraphicCoverVideo_instances, onPlay_fn).bind(this));
      __privateGet(this, _video).addEventListener("pause", __privateMethod(this, _GraphicCoverVideo_instances, onPause_fn).bind(this));
      __privateGet(this, _video).addEventListener("error", __privateMethod(this, _GraphicCoverVideo_instances, onError_fn).bind(this));
    }
    onDestroy() {
      __privateGet(this, _toggleButton)?.remove();
      __privateSet(this, _toggleButton, null);
    }
    onIntersection(entries) {
      __privateMethod(this, _GraphicCoverVideo_instances, onVisibilityChange_fn).call(this, entries[0].isIntersecting);
    }
  };
  _autoPlayEnabled = new WeakMap();
  _video = new WeakMap();
  _inView = new WeakMap();
  _toggleButton = new WeakMap();
  _GraphicCoverVideo_instances = new WeakSet();
  isPlaying_get = function() {
    return __privateGet(this, _video) && !__privateGet(this, _video).paused;
  };
  // Text describes what pressing will do (media player convention)
  updateToggleButton_fn = function() {
    if (!__privateGet(this, _toggleButton)) return;
    if (__privateGet(this, _GraphicCoverVideo_instances, isPlaying_get)) {
      __privateGet(this, _toggleButton).textContent = getAppString("pauseVideo", "Pause video");
    } else {
      __privateGet(this, _toggleButton).textContent = getAppString("playVideo", "Play video");
    }
  };
  attemptPlay_fn = async function() {
    if (!__privateGet(this, _video)) return;
    if (__privateGet(this, _GraphicCoverVideo_instances, isPlaying_get)) {
      __privateMethod(this, _GraphicCoverVideo_instances, onPlay_fn).call(this);
      return;
    }
    try {
      await __privateGet(this, _video).play();
      if (!__privateGet(this, _GraphicCoverVideo_instances, isPlaying_get)) {
        throw new Error("Autoplay resolved but not advancing (likely blocked)");
      }
    } catch (e) {
      console.warn("Autoplay blocked or failed:", e);
    }
  };
  onToggleClick_fn = function() {
    if (!__privateGet(this, _video)) return;
    if (__privateGet(this, _GraphicCoverVideo_instances, isPlaying_get)) {
      __privateSet(this, _autoPlayEnabled, false);
      __privateGet(this, _video).pause();
    } else {
      __privateSet(this, _autoPlayEnabled, true);
      __privateMethod(this, _GraphicCoverVideo_instances, attemptPlay_fn).call(this);
    }
  };
  onCanPlay_fn = function() {
    if (__privateGet(this, _inView) && !__privateGet(this, _GraphicCoverVideo_instances, isPlaying_get) && __privateGet(this, _autoPlayEnabled)) {
      __privateMethod(this, _GraphicCoverVideo_instances, attemptPlay_fn).call(this);
    }
  };
  onPlay_fn = function() {
    if (!__privateGet(this, _video)) return;
    __privateGet(this, _video).classList.add(classes.isReady);
    __privateMethod(this, _GraphicCoverVideo_instances, updateToggleButton_fn).call(this);
  };
  onPause_fn = function() {
    __privateMethod(this, _GraphicCoverVideo_instances, updateToggleButton_fn).call(this);
  };
  onError_fn = function(e) {
    if (!__privateGet(this, _video)) return;
    console.warn("Video error", e);
    __privateGet(this, _video).style.display = "none";
    __privateGet(this, _toggleButton)?.remove();
    __privateSet(this, _toggleButton, null);
  };
  onVisibilityChange_fn = async function(visible = false) {
    if (!__privateGet(this, _video)) return;
    __privateSet(this, _inView, visible);
    if (__privateGet(this, _inView)) {
      __privateGet(this, _video).preload = "auto";
      if (!__privateGet(this, _autoPlayEnabled)) return;
      await __privateMethod(this, _GraphicCoverVideo_instances, attemptPlay_fn).call(this);
    } else {
      __privateGet(this, _video).pause();
      __privateGet(this, _video).preload = "metadata";
    }
  };
  _GraphicCoverVideo.TYPE = "graphic-cover-video";
  let GraphicCoverVideo = _GraphicCoverVideo;
  class BaseSection {
    #settings;
    #intersectionObserver;
    #isUnloaded = false;
    constructor(container, options = {}) {
      this.#settings = {
        watchIntersection: false,
        cacheOnLoad: false,
        intersectionOptions: {
          rootMargin: "0px",
          threshold: 0.01
        },
        ...options
      };
      this.#intersectionObserver = null;
      this.type = this.constructor.TYPE;
      this.container = container;
      this.id = this.dataset.sectionId ?? "";
      if (!this.id) {
        console.warn("Section ID not found", this);
      }
      const parent = this.container.parentElement;
      if (!parent) {
        throw new Error(`[${this.type}] Section container has no parent element`);
      }
      this.parent = parent;
      this.parentId = this.parent.id;
      this.onNavigateOut = this.onNavigateOut.bind(this);
      this.onNavigateIn = this.onNavigateIn.bind(this);
      this.onNavigateEnd = this.onNavigateEnd.bind(this);
      this.onIntersection = this.onIntersection.bind(this);
      window.addEventListener("taxi:navigateOut", this.onNavigateOut);
      window.addEventListener("taxi:navigateIn", this.onNavigateIn);
      window.addEventListener("taxi:navigateEnd", this.onNavigateEnd);
      if (this.#settings.cacheOnLoad) {
        sectionRenderService.cacheSection(this);
      }
      if (this.#settings.watchIntersection) {
        this.#intersectionObserver = new IntersectionObserver(this.onIntersection, this.#settings.intersectionOptions);
        this.#intersectionObserver.observe(this.container);
      }
      this.graphicCoverVideos = this.qsa(GraphicCoverVideo.SELECTOR).map((el) => {
        return new GraphicCoverVideo(el);
      });
      Array.from(container.querySelectorAll(".rte table")).forEach(formatTable);
    }
    get dataset() {
      return this.container.dataset;
    }
    get isUnloaded() {
      return this.#isUnloaded;
    }
    /**
     * Query selector helper that returns the first matching element within the section container
     * @param {string} selector - CSS selector string
     * @param {HTMLElement} [dom=this.container] - Parent element to query within (defaults to section container)
     * @returns {T|null} First matching element, narrowed to T, or null if none found
     */
    qs(selector, dom = this.container) {
      return this.qsa(selector, dom)[0] ?? null;
    }
    /**
     * Query selector helper that returns the first matching element within the section container,
     * throwing if no match is found. Use for elements the section's own template requires.
     * @param {string} selector - CSS selector string
     * @param {HTMLElement} [dom=this.container] - Parent element to query within
     * @returns {T} The first matching element, narrowed to T
     */
    qsRequired(selector, dom = this.container) {
      const el = this.qs(selector, dom);
      if (!el) {
        throw new Error(`[${this.type}] Required element not found: "${selector}"`);
      }
      return el;
    }
    /**
     * Query selector all helper that returns an array of matching elements within the section container,
     * filtering out nested components that match the selector.
     *
     * @param {string} selector - CSS selector string to match elements
     * @param {HTMLElement} [dom=this.container] - Parent element to query within (defaults to section container)
     * @returns {T[]} Array of matching elements, narrowed to T, excluding nested component matches
     *
     */
    qsa(selector, dom = this.container) {
      return Array.from(dom.querySelectorAll(selector)).filter((el) => {
        const closest = el.closest("[data-component]");
        return !closest || closest.isSameNode(el);
      });
    }
    onIntersection(entries) {
    }
    killIntersectionObserver() {
      this.#intersectionObserver?.disconnect();
      this.#intersectionObserver = null;
    }
    /**
     * Called before the page transition begins to allow sections to run their own exit animations.
     * This method is awaited by the page transition system, so any async animations or cleanup
     * can delay the start of the main page transition until they complete.
     * 
     * the `transitionDuration` parameter is included to allow sections to sync their animations with the main page transition.
     * 
     * @param {number} transitionDuration - Duration of the main page transition in seconds
     * @returns {Promise<void>} Promise that resolves when section exit animations are complete
     *
     */
    async onRendererLeaveStart(transitionDuration) {
    }
    onUnload(e) {
      this.#isUnloaded = true;
      window.removeEventListener("taxi:navigateOut", this.onNavigateOut);
      window.removeEventListener("taxi:navigateIn", this.onNavigateIn);
      window.removeEventListener("taxi:navigateEnd", this.onNavigateEnd);
      this.killIntersectionObserver();
      doComponentCleanup(this);
    }
    onSectionSelect(e) {
    }
    onSectionDeselect(e) {
    }
    onSectionReorder(e) {
    }
    onBlockSelect(e) {
    }
    onBlockDeselect(e) {
    }
    onNavigateOut(e) {
    }
    onNavigateIn(e) {
    }
    onNavigateEnd(e) {
    }
  }
  const SECTION_TYPE_ATTR = "data-section-type";
  const THEME_EDITOR_EVENTS = [
    "shopify:section:load",
    "shopify:section:unload",
    "shopify:section:select",
    "shopify:section:deselect",
    "shopify:section:reorder",
    "shopify:block:select",
    "shopify:block:deselect"
    // Not hooking these up just yet....
    // 'shopify:inspector:activate',
    // 'shopify:inspector:deactivate',
  ];
  function getEventHandlerName(eventName) {
    const name = eventName.split(":").splice(1).map(startCase).join("");
    return `on${name}`;
  }
  class SectionManager {
    constructor() {
      this.constructors = {};
      this.instances = [];
      THEME_EDITOR_EVENTS.forEach((ev) => {
        const handlerName = getEventHandlerName(ev);
        const handler = this[handlerName];
        if (typeof handler === "function") {
          this[handlerName] = handler.bind(this);
        }
      });
      this.attachEvents();
    }
    destroy() {
      this.instances.forEach((section) => section.onUnload?.call(section));
      this.instances = [];
      this.removeEvents();
    }
    attachEvents() {
      if (!isThemeEditor()) return;
      THEME_EDITOR_EVENTS.forEach((ev) => {
        const handlerName = getEventHandlerName(ev);
        const handler = this[handlerName];
        if (typeof handler === "function") {
          window.document.addEventListener(ev, handler);
        }
      });
    }
    removeEvents() {
      THEME_EDITOR_EVENTS.forEach((ev) => {
        const handlerName = getEventHandlerName(ev);
        const handler = this[handlerName];
        if (typeof handler === "function") {
          window.document.removeEventListener(ev, handler);
        }
      });
    }
    getInstanceById(id) {
      return this.instances.find((instance) => instance.id === id);
    }
    getSingleInstance(type) {
      return this.instances.find((instance) => instance.type === type);
    }
    load(container, constructor) {
      const type = container.getAttribute(SECTION_TYPE_ATTR);
      const Konstructor = constructor || this.constructors[type ?? ""];
      if (typeof Konstructor === "undefined") {
        return;
      }
      const instance = new Konstructor(container);
      this.instances.push(instance);
    }
    unload(id) {
      const index = this.instances.findIndex((instance) => instance.id === id);
      if (index !== -1) {
        this.instances.splice(index, 1);
      }
    }
    register(constructor) {
      if (!(constructor.prototype instanceof BaseSection)) {
        return;
      }
      const { TYPE } = constructor;
      if (!TYPE) {
        console.warn('Missing static "TYPE" property for constructor ', constructor);
        return;
      }
      if (this.constructors[TYPE]) {
        console.warn(`Constructor of type "${TYPE}" has already been registered`);
        return;
      }
      this.constructors[TYPE] = constructor;
      document.querySelectorAll(`[${SECTION_TYPE_ATTR}="${TYPE}"]`).forEach((container) => {
        this.load(container, constructor);
      });
    }
    // Generic event is a non section:{load/unload} event
    // Simply triggers the appropriate instance method if available
    onGenericEvent(e, func) {
      const instance = this.getInstanceById(e.detail.sectionId);
      if (!instance) return;
      const handler = instance[func];
      if (typeof handler === "function") {
        handler.call(instance, e);
      }
    }
    onSectionLoad(e) {
      const container = e.target.querySelector(`[${SECTION_TYPE_ATTR}]`);
      if (container) {
        this.load(container);
      }
    }
    onSectionUnload(e) {
      const instance = this.getInstanceById(e.detail.sectionId);
      if (!instance) {
        return;
      }
      instance.onUnload(e);
      this.unload(e.detail.sectionId);
    }
    onSectionSelect(e) {
      this.onGenericEvent(e, "onSectionSelect");
    }
    onSectionDeselect(e) {
      this.onGenericEvent(e, "onSectionDeselect");
    }
    onSectionReorder(e) {
      this.onGenericEvent(e, "onSectionReorder");
    }
    onBlockSelect(e) {
      this.onGenericEvent(e, "onBlockSelect");
    }
    onBlockDeselect(e) {
      this.onGenericEvent(e, "onBlockDeselect");
    }
  }
  const _PasswordSection = class _PasswordSection extends BaseSection {
  };
  _PasswordSection.TYPE = "password";
  let PasswordSection = _PasswordSection;
  function init() {
    window.app.breakpointsController = new BreakpointsController();
    window.app.lazyImageController = new LazyImageController(document.body);
    const sectionManager = new SectionManager();
    sectionManager.register(PasswordSection);
    targetBlankExternalLinks();
    applyRootClasses();
  }
  document.addEventListener("DOMContentLoaded", init);
})();
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicGFzc3dvcmQuYnVuZGxlLmpzIiwic291cmNlcyI6WyIuLi9fc2NyaXB0cy9jb3JlL3V0aWxzL2V2ZW50LnRzIiwiLi4vX3NjcmlwdHMvY29yZS9icmVha3BvaW50c0NvbnRyb2xsZXIudHMiLCIuLi9fc2NyaXB0cy9jb3JlL2xhenlJbWFnZUNvbnRyb2xsZXIudHMiLCIuLi9fc2NyaXB0cy9jb3JlL3V0aWxzL3N0cmluZy50cyIsIi4uL19zY3JpcHRzL2NvcmUvdXRpbHMvaW5kZXgudHMiLCIuLi9fc2NyaXB0cy9jb3JlL3V0aWxzL2RvbS50cyIsIi4uL19zY3JpcHRzL2NvcmUvc2VjdGlvblJlbmRlclNlcnZpY2UudHMiLCIuLi9fc2NyaXB0cy9jb3JlL3J0ZS50cyIsIi4uL19zY3JpcHRzL2NvbXBvbmVudHMvYmFzZS50cyIsIi4uL19zY3JpcHRzL2NvcmUvdXRpbHMvYTExeS50cyIsIi4uL19zY3JpcHRzL2NvbXBvbmVudHMvZ3JhcGhpY0NvdmVyVmlkZW8udHMiLCIuLi9fc2NyaXB0cy9zZWN0aW9ucy9iYXNlLnRzIiwiLi4vX3NjcmlwdHMvY29yZS9zZWN0aW9uTWFuYWdlci50cyIsIi4uL19zY3JpcHRzL3NlY3Rpb25zL3Bhc3N3b3JkLnRzIiwiLi4vX3NjcmlwdHMvcGFzc3dvcmQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHR5cGUgeyBBcHBFdmVudE1hcCB9IGZyb20gJ0AvdHlwZXMvd2luZG93J1xuXG5leHBvcnQgdHlwZSBBcHBFdmVudE5hbWUgPSBrZXlvZiBBcHBFdmVudE1hcFxuXG4vKiogVGhlIGBkZXRhaWxgIHBheWxvYWQgdHlwZSBvZiBhbiBhcHAgZXZlbnQgKi9cbmV4cG9ydCB0eXBlIEFwcEV2ZW50RGV0YWlsPEsgZXh0ZW5kcyBBcHBFdmVudE5hbWU+ID1cbiAgQXBwRXZlbnRNYXBbS10gZXh0ZW5kcyBDdXN0b21FdmVudDxpbmZlciBEZXRhaWw+ID8gRGV0YWlsIDogbmV2ZXJcblxuLyoqXG4gKiBEaXNwYXRjaCBhbiBhcHAgZXZlbnQgb24gYHdpbmRvd2AuXG4gKiBUaGUgZXZlbnQgbmFtZSBhbmQgcGF5bG9hZCBhcmUgdHlwZS1jaGVja2VkIGFnYWluc3QgYEFwcEV2ZW50TWFwYC5cbiAqXG4gKiBAZXhhbXBsZSBkaXNwYXRjaCgnY2FydDp1cGRhdGUnLCB7IGNhcnQgfSlcbiAqIEBleGFtcGxlIGRpc3BhdGNoKCd0cmFuc2l0aW9uOmVudGVyJywgbnVsbClcbiAqL1xuZXhwb3J0IGNvbnN0IGRpc3BhdGNoID0gPEsgZXh0ZW5kcyBBcHBFdmVudE5hbWU+KGV2ZW50TmFtZTogSywgZGV0YWlsOiBBcHBFdmVudERldGFpbDxLPik6IHZvaWQgPT4ge1xuICBjb25zdCBldmVudCA9IG5ldyBDdXN0b21FdmVudChldmVudE5hbWUsIHtcbiAgICBidWJibGVzOiB0cnVlLFxuICAgIGNhbmNlbGFibGU6IHRydWUsXG4gICAgZGV0YWlsXG4gIH0pXG5cbiAgd2luZG93LmRpc3BhdGNoRXZlbnQoZXZlbnQpXG59XG4iLCJpbXBvcnQgeyBkaXNwYXRjaCB9IGZyb20gJ0AvY29yZS91dGlscy9ldmVudCdcblxuZXhwb3J0IGNvbnN0IEJSRUFLUE9JTlRTID0ge1xuICB4czogMCxcbiAgc206IDY0MCxcbiAgbWQ6IDc2OCxcbiAgbGc6IDEwMjQsXG4gIHhsOiAxMjgwLFxuICB4eGw6IDE1MzZcbn1cblxuLy8gVXNlIE1hcCBzbyBvcmRlciBpcyBwcmVzZXJ2ZWQgd2hpbGUgaXRlcmF0aW5nXG4vLyBTb3J0IHRoZSBicmVha3BvaW50cyBmcm9tIHNtYWxsIC0+IGxhcmdlXG5jb25zdCBCUkVBS1BPSU5UU19NQVAgPSBuZXcgTWFwKE9iamVjdC5lbnRyaWVzKEJSRUFLUE9JTlRTKS5zb3J0KChhLCBiKSA9PiBhWzFdIC0gYlsxXSkpO1xuXG5leHBvcnQgdHlwZSBCcmVha3BvaW50Q2hhbmdlRXZlbnQgPSBDdXN0b21FdmVudDx7XG4gIGJyZWFrcG9pbnQ6IG51bWJlclxuICBmcm9tQnJlYWtwb2ludDogbnVtYmVyXG4gIGRpcmVjdGlvbjogbnVtYmVyXG59PlxuXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBCcmVha3BvaW50c0NvbnRyb2xsZXIge1xuICBjdXJyZW50S2V5OiBzdHJpbmdcbiAgbWVkaWFRdWVyaWVzOiBNZWRpYVF1ZXJ5TGlzdFtdXG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jdXJyZW50S2V5ID0gdGhpcy5nZXRLZXlGb3JXaWR0aCh3aW5kb3cuaW5uZXJXaWR0aCkgPz8gJydcbiAgICB0aGlzLm1lZGlhUXVlcmllcyA9IFtdXG5cbiAgICB0aGlzLm9uQ2hhbmdlID0gdGhpcy5vbkNoYW5nZS5iaW5kKHRoaXMpXG5cbiAgICAvLyBJbml0aWFsaXplIG1lZGlhIHF1ZXJpZXNcbiAgICBCUkVBS1BPSU5UU19NQVAuZm9yRWFjaCgobWluV2lkdGgpID0+IHtcbiAgICAgIGNvbnN0IHF1ZXJ5ID0gd2luZG93Lm1hdGNoTWVkaWEoYChtaW4td2lkdGg6ICR7bWluV2lkdGh9cHgpYClcblxuICAgICAgcXVlcnkuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgdGhpcy5vbkNoYW5nZSlcblxuICAgICAgdGhpcy5tZWRpYVF1ZXJpZXMucHVzaChxdWVyeSlcbiAgICB9KVxuICB9XG5cbiAgZGVzdHJveSgpIHtcbiAgICB0aGlzLm1lZGlhUXVlcmllcy5mb3JFYWNoKChxdWVyeSkgPT4ge1xuICAgICAgcXVlcnkucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgdGhpcy5vbkNoYW5nZSlcbiAgICB9KVxuICB9XG5cbiAgLyoqXG4gICAqIFJldHVybnMgdGhlIGtleSBmb3Igb25lIG9mIHRoZSBCUkVBS1BPSU5UU19NQVAsIHdoaWNoZXZlciBoYXMgYSB2YWx1ZSBjbG9zZXN0IHRvIGJ1dCBzbWFsbGVyIHRvIHRoZSBwYXNzZWQgaW4gd2lkdGhcbiAgICogZS5nLiBJZiB3ZSBwYXNzIGluIGEgd2lkdGggYmV0d2VlbiAnc20nIGFuZCAnbWQnLCB0aGlzIHdpbGwgcmV0dXJuICdzbSdcbiAgICpcbiAgICogQHBhcmFtIHtudW1iZXJ9IHcgLSB3aWR0aCB0byBzZWFyY2ggZm9yXG4gICAqIEByZXR1cm4ge3VuZGVmaW5lZHxzdHJpbmd9IGZvdW5kS2V5XG4gICAqL1xuICBnZXRLZXlGb3JXaWR0aCh3OiBudW1iZXIpOiBzdHJpbmcgfCB1bmRlZmluZWQge1xuICAgIGxldCBmb3VuZEtleSA9IHVuZGVmaW5lZFxuXG4gICAgZm9yIChjb25zdCBba2V5LCBicmVha3BvaW50XSBvZiBCUkVBS1BPSU5UU19NQVApIHtcbiAgICAgIGlmICh3ID49IGJyZWFrcG9pbnQpIHtcbiAgICAgICAgZm91bmRLZXkgPSBrZXlcbiAgICAgIH1cbiAgICAgIGVsc2UgeyAgICAgICAgXG4gICAgICAgIGJyZWFrIC8vIGtleSBmb3VuZCwgd2UgY2FuIHN0b3AgaXRlcmF0aW5nXG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGZvdW5kS2V5XG4gIH0gIFxuXG4gIG9uQ2hhbmdlKCkge1xuICAgIGNvbnN0IG9sZEtleSA9IHRoaXMuY3VycmVudEtleVxuICAgIGNvbnN0IG5ld0tleSA9IHRoaXMuZ2V0S2V5Rm9yV2lkdGgod2luZG93LmlubmVyV2lkdGgpXG5cbiAgICBpZiAoIW5ld0tleSB8fCBuZXdLZXkgPT09IG9sZEtleSkgcmV0dXJuXG5cbiAgICBjb25zdCBicmVha3BvaW50ID0gQlJFQUtQT0lOVFNfTUFQLmdldChuZXdLZXkpIVxuICAgIGNvbnN0IGZyb21CcmVha3BvaW50ID0gQlJFQUtQT0lOVFNfTUFQLmdldChvbGRLZXkpIVxuICAgIGNvbnN0IGRpcmVjdGlvbiA9IGJyZWFrcG9pbnQgPiBmcm9tQnJlYWtwb2ludCA/IDEgOiAtMVxuXG4gICAgZGlzcGF0Y2goJ2JyZWFrcG9pbnQ6Y2hhbmdlJywge1xuICAgICAgYnJlYWtwb2ludCxcbiAgICAgIGZyb21CcmVha3BvaW50LFxuICAgICAgZGlyZWN0aW9uXG4gICAgfSlcblxuICAgIHRoaXMuY3VycmVudEtleSA9IG5ld0tleVxuICB9XG59IiwiLyoqXG4gKiBMYXp5IEltYWdlIENvbnRyb2xsZXJcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICpcbiAqIEltcGxlbWVudHMgYSBsYXp5IGxvYWRpbmcgbWVjaGFuaXNtIGZvciBpbWFnZXMgb24gYSB3ZWIgcGFnZS5cbiAqIEl0IHVzZXMgdGhlIEludGVyc2VjdGlvbiBPYnNlcnZlciBBUEkgdG8gZGV0ZWN0IHdoZW4gaW1hZ2VzIGVudGVyIHRoZSB2aWV3cG9ydCwgbG9hZGluZyB0aGVtIG9ubHkgd2hlbiB0aGV5IGJlY29tZSB2aXNpYmxlIHRvIGltcHJvdmUgcGFnZSBwZXJmb3JtYW5jZS5cbiAqIEFkZGl0aW9uYWxseSwgaXQgZW1wbG95cyBhIE11dGF0aW9uIE9ic2VydmVyIHRvIGR5bmFtaWNhbGx5IGhhbmRsZSBuZXcgaW1hZ2VzIGFkZGVkIHRvIHRoZSBET00sIGVuc3VyaW5nIHRoYXQgbGF6eSBsb2FkaW5nIGlzIGFwcGxpZWQgdG8gYWxsIHJlbGV2YW50IGltYWdlcywgZXZlbiB0aG9zZSBhZGRlZCBhZnRlciBpbml0aWFsIHBhZ2UgbG9hZC5cbiAqXG4gKi9cblxuY29uc3QgU0VMRUNUT1IgPSAnaW1nLmxhenktaW1hZ2UnXG5jb25zdCBMT0FERURfQ0xBU1MgPSAnaXMtbG9hZGVkJ1xuY29uc3QgQ0FDSEVEX0NMQVNTID0gJ2lzLWNhY2hlZCdcbmNvbnN0IEVSUk9SX0NMQVNTID0gJ2lzLWVycm9yJ1xuXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBMYXp5SW1hZ2VDb250cm9sbGVyIHtcbiAgZWw6IEhUTUxFbGVtZW50XG4gIG9ic2VydmVkRWxlbWVudHM6IFdlYWtTZXQ8SFRNTEltYWdlRWxlbWVudD5cbiAgaW1hZ2VPYnNlcnZlcjogSW50ZXJzZWN0aW9uT2JzZXJ2ZXJcbiAgbXV0YXRpb25PYnNlcnZlcjogTXV0YXRpb25PYnNlcnZlclxuXG4gIC8qKlxuICAgKiBAcGFyYW0gZWwgLSBFbGVtZW50IGNvbnRhaW5pbmcgYWxsIGltYWdlc1xuICAgKi9cbiAgY29uc3RydWN0b3IoZWw6IEhUTUxFbGVtZW50KSB7XG4gICAgdGhpcy5lbCA9IGVsXG4gICAgXG4gICAgLy8gQ3JlYXRlIGEgd2Vha3NldCB0byBrZWVwIHRyYWNrIG9mIHdoaWNoIGVsZW1lbnRzIGFyZSBhbHJlYWR5IGJlaW5nIG9ic2VydmVkXG4gICAgdGhpcy5vYnNlcnZlZEVsZW1lbnRzID0gbmV3IFdlYWtTZXQoKVxuXG4gICAgdGhpcy5pbWFnZU9ic2VydmVyID0gbmV3IEludGVyc2VjdGlvbk9ic2VydmVyKHRoaXMub25JbnRlcnNlY3Rpb24uYmluZCh0aGlzKSwge1xuICAgICAgcm9vdE1hcmdpbjogJzBweCAwcHggNTAlIDBweCdcbiAgICB9KVxuXG4gICAgdGhpcy5tdXRhdGlvbk9ic2VydmVyID0gbmV3IE11dGF0aW9uT2JzZXJ2ZXIodGhpcy5vbk11dGF0aW9uLmJpbmQodGhpcykpXG4gICAgdGhpcy5tdXRhdGlvbk9ic2VydmVyLm9ic2VydmUodGhpcy5lbCwgeyBjaGlsZExpc3Q6IHRydWUsIHN1YnRyZWU6IHRydWUgfSlcblxuICAgIHRoaXMuZWwucXVlcnlTZWxlY3RvckFsbChTRUxFQ1RPUikuZm9yRWFjaChpbWcgPT4gdGhpcy5vYnNlcnZlSW1hZ2UoaW1nIGFzIEhUTUxJbWFnZUVsZW1lbnQpKVxuICB9XG5cbiAgZGVzdHJveSgpIHtcbiAgICB0aGlzLmltYWdlT2JzZXJ2ZXIuZGlzY29ubmVjdCgpXG4gICAgdGhpcy5tdXRhdGlvbk9ic2VydmVyLmRpc2Nvbm5lY3QoKVxuICB9XG5cbiAgdW5vYnNlcnZlSW1hZ2UoaW1nOiBIVE1MSW1hZ2VFbGVtZW50KSB7XG4gICAgaWYgKCF0aGlzLm9ic2VydmVkRWxlbWVudHMuaGFzKGltZykpIHtcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIHRoaXMuaW1hZ2VPYnNlcnZlci51bm9ic2VydmUoaW1nKVxuICAgIHRoaXMub2JzZXJ2ZWRFbGVtZW50cy5kZWxldGUoaW1nKVxuICB9XG5cbiAgb2JzZXJ2ZUltYWdlKGltZzogSFRNTEltYWdlRWxlbWVudCkge1xuICAgIGlmICh0aGlzLm9ic2VydmVkRWxlbWVudHMuaGFzKGltZykpIHtcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIHRoaXMuaW1hZ2VPYnNlcnZlci5vYnNlcnZlKGltZylcbiAgICB0aGlzLm9ic2VydmVkRWxlbWVudHMuYWRkKGltZylcbiAgfVxuXG4gIG9uSW1hZ2VMb2FkKGltZzogSFRNTEltYWdlRWxlbWVudCkge1xuICAgIGltZy5jbGFzc0xpc3QuYWRkKExPQURFRF9DTEFTUylcbiAgfVxuXG4gIG9uSW1hZ2VFcnJvcihpbWc6IEhUTUxJbWFnZUVsZW1lbnQpIHtcbiAgICBpbWcuY2xhc3NMaXN0LmFkZChFUlJPUl9DTEFTUylcbiAgfVxuXG4gIG9uSW50ZXJzZWN0aW9uKGVudHJpZXM6IEludGVyc2VjdGlvbk9ic2VydmVyRW50cnlbXSkge1xuICAgIGVudHJpZXMuZm9yRWFjaChlbnRyeSA9PiB7XG4gICAgICBpZiAoIWVudHJ5LmlzSW50ZXJzZWN0aW5nKSByZXR1cm5cblxuICAgICAgY29uc3QgaW1nID0gZW50cnkudGFyZ2V0IGFzIEhUTUxJbWFnZUVsZW1lbnRcblxuICAgICAgdGhpcy51bm9ic2VydmVJbWFnZShpbWcpXG5cbiAgICAgIC8vIGNvbXBsZXRlIGlzIGFsc28gdHJ1ZSBmb3IgYW4gaW1nIHdpdGggbm8gc3JjIG9yIG9uZSB0aGF0IGFscmVhZHkgZmFpbGVkLCBzbyBjaGVjayBuYXR1cmFsV2lkdGhcbiAgICAgIGlmIChpbWcuY29tcGxldGUpIHtcbiAgICAgICAgaWYgKGltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICAgICAgdGhpcy5vbkltYWdlTG9hZChpbWcpXG4gICAgICAgICAgaW1nLmNsYXNzTGlzdC5hZGQoQ0FDSEVEX0NMQVNTKVxuICAgICAgICB9XG4gICAgICAgIGVsc2Uge1xuICAgICAgICAgIHRoaXMub25JbWFnZUVycm9yKGltZylcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVyblxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgYm90aCBsaXN0ZW5lcnMgYXMgc29vbiBhcyBlaXRoZXIgb25lIGZpcmVzXG4gICAgICBjb25zdCBjb250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpXG5cbiAgICAgIGltZy5hZGRFdmVudExpc3RlbmVyKCdsb2FkJywgKCkgPT4ge1xuICAgICAgICBjb250cm9sbGVyLmFib3J0KClcbiAgICAgICAgdGhpcy5vbkltYWdlTG9hZChpbWcpXG4gICAgICB9LCB7IHNpZ25hbDogY29udHJvbGxlci5zaWduYWwgfSlcblxuICAgICAgaW1nLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgKCkgPT4ge1xuICAgICAgICBjb250cm9sbGVyLmFib3J0KClcbiAgICAgICAgdGhpcy5vbkltYWdlRXJyb3IoaW1nKVxuICAgICAgfSwgeyBzaWduYWw6IGNvbnRyb2xsZXIuc2lnbmFsIH0pXG4gICAgfSlcbiAgfVxuXG4gIG9uTXV0YXRpb24obXV0YXRpb25zTGlzdDogTXV0YXRpb25SZWNvcmRbXSkge1xuICAgIGNvbnN0IHByb2Nlc3NOb2RlcyA9IChub2RlczogTm9kZUxpc3QsIGhhbmRsZXI6IChpbWc6IEhUTUxJbWFnZUVsZW1lbnQpID0+IHZvaWQpID0+IHtcbiAgICAgIG5vZGVzLmZvckVhY2gobm9kZSA9PiB7XG4gICAgICAgIGlmICghKG5vZGUgaW5zdGFuY2VvZiBIVE1MRWxlbWVudCkpIHJldHVyblxuICBcbiAgICAgICAgaWYgKG5vZGUubWF0Y2hlcyAmJiBub2RlLm1hdGNoZXMoU0VMRUNUT1IpKSB7XG4gICAgICAgICAgaGFuZGxlcihub2RlIGFzIEhUTUxJbWFnZUVsZW1lbnQpXG4gICAgICAgIH1cbiAgICAgICAgZWxzZSB7XG4gICAgICAgICAgbm9kZS5xdWVyeVNlbGVjdG9yQWxsKFNFTEVDVE9SKS5mb3JFYWNoKGltZyA9PiBoYW5kbGVyKGltZyBhcyBIVE1MSW1hZ2VFbGVtZW50KSlcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICB9XG5cbiAgICBtdXRhdGlvbnNMaXN0LmZvckVhY2gobXV0YXRpb24gPT4ge1xuICAgICAgaWYgKG11dGF0aW9uLnR5cGUgPT09ICdjaGlsZExpc3QnKSB7XG4gICAgICAgIHByb2Nlc3NOb2RlcyhtdXRhdGlvbi5yZW1vdmVkTm9kZXMsIHRoaXMudW5vYnNlcnZlSW1hZ2UuYmluZCh0aGlzKSlcbiAgICAgICAgcHJvY2Vzc05vZGVzKG11dGF0aW9uLmFkZGVkTm9kZXMsIHRoaXMub2JzZXJ2ZUltYWdlLmJpbmQodGhpcykpXG4gICAgICB9XG4gICAgfSlcbiAgfVxufSIsIi8qKlxuICogQ29udmVydHMgdGhlIGZpcnN0IGNoYXJhY3RlciBvZiBzdHJpbmcgdG8gdXBwZXIgY2FzZS5cbiAqIEBwYXJhbSB7c3RyaW5nfSBzdHIgLSBUaGUgc3RyaW5nIHRvIGNvbnZlcnRcbiAqIEByZXR1cm5zIHtzdHJpbmd9IFRoZSBjb252ZXJ0ZWQgc3RyaW5nXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB1cHBlckZpcnN0KHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKCFzdHIgfHwgdHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHJldHVybiBzdHIgfHwgJyc7XG4gIHJldHVybiBzdHIuY2hhckF0KDApLnRvVXBwZXJDYXNlKCkgKyBzdHIuc2xpY2UoMSk7XG59XG5cbi8qKlxuICogQ29udmVydHMgc3RyaW5nIHRvIGNhbWVsIGNhc2UuXG4gKiBAcGFyYW0ge3N0cmluZ30gc3RyIC0gVGhlIHN0cmluZyB0byBjb252ZXJ0XG4gKiBAcmV0dXJucyB7c3RyaW5nfSBUaGUgY2FtZWwgY2FzZWQgc3RyaW5nXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjYW1lbENhc2Uoc3RyOiBzdHJpbmcpOiBzdHJpbmcge1xuICBpZiAoIXN0ciB8fCB0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykgcmV0dXJuICcnO1xuICBcbiAgLy8gU3BsaXQgb24gc3BhY2VzLCBkYXNoZXMsIHVuZGVyc2NvcmVzLCBhbmQgaGFuZGxlIG1peGVkIGNhc2VcbiAgcmV0dXJuIHN0clxuICAgIC5yZXBsYWNlKC9bXmEtekEtWjAtOV0rKC4pL2csIChfLCBjaHIpID0+IGNoci50b1VwcGVyQ2FzZSgpKVxuICAgIC5yZXBsYWNlKC9eW0EtWl0vLCBjaHIgPT4gY2hyLnRvTG93ZXJDYXNlKCkpXG4gICAgLnJlcGxhY2UoLyhbQS1aXSspKFtBLVpdW2Etel0pL2csICckMV8kMicpXG4gICAgLnJlcGxhY2UoLyhbYS16XFxkXSkoW0EtWl0pL2csICckMV8kMicpXG4gICAgLnRvTG93ZXJDYXNlKClcbiAgICAucmVwbGFjZSgvXysoLikvZywgKF8sIGNocikgPT4gY2hyLnRvVXBwZXJDYXNlKCkpO1xufVxuXG4vKipcbiAqIENvbnZlcnRzIHN0cmluZyB0byBzdGFydCBjYXNlIChlYWNoIHdvcmQgY2FwaXRhbGl6ZWQgd2l0aCBzcGFjZXMpLlxuICogQHBhcmFtIHtzdHJpbmd9IHN0ciAtIFRoZSBzdHJpbmcgdG8gY29udmVydFxuICogQHJldHVybnMge3N0cmluZ30gVGhlIHN0YXJ0IGNhc2VkIHN0cmluZ1xuICovXG5leHBvcnQgZnVuY3Rpb24gc3RhcnRDYXNlKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKCFzdHIgfHwgdHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHJldHVybiAnJztcbiAgXG4gIHJldHVybiBzdHJcbiAgICAvLyBJbnNlcnQgc3BhY2UgYmVmb3JlIHVwcGVyY2FzZSBsZXR0ZXJzIGluIGNhbWVsQ2FzZVxuICAgIC5yZXBsYWNlKC8oW2Etel0pKFtBLVpdKS9nLCAnJDEgJDInKVxuICAgIC8vIFJlcGxhY2Ugbm9uLWFscGhhbnVtZXJpYyBjaGFyYWN0ZXJzIHdpdGggc3BhY2VzXG4gICAgLnJlcGxhY2UoL1teYS16QS1aMC05XSsvZywgJyAnKVxuICAgIC8vIFNwbGl0IGludG8gd29yZHMgYW5kIGNhcGl0YWxpemUgZWFjaFxuICAgIC5zcGxpdCgnICcpXG4gICAgLmZpbHRlcih3b3JkID0+IHdvcmQubGVuZ3RoID4gMClcbiAgICAubWFwKHdvcmQgPT4gd29yZC5jaGFyQXQoMCkudG9VcHBlckNhc2UoKSArIHdvcmQuc2xpY2UoMSkudG9Mb3dlckNhc2UoKSlcbiAgICAuam9pbignICcpO1xufVxuXG4vKipcbiAqIFBsdXJhbGl6ZXMgdGhlIHVuaXQgZm9yIHRoZSBudWJlciBwYXNzZWQgaW4uXG4gKiBVc2FnZSBtaXJyb3JzIHRoZSBTaG9waWZ5ICdwbHVyYWxpemUnIHN0cmluZyBmaWx0ZXJcbiAqXG4gKiBAcGFyYW0ge051bWJlcn0gbnVtYmVyXG4gKiBAcGFyYW0ge1N0cmluZ30gc2luZ3VsYXJcbiAqIEBwYXJhbSB7U3RyaW5nfSBwbHVyYWxcbiAqIEByZXR1cm4ge1N0cmluZ31cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBsdXJhbGl6ZShudW1iZXI6IG51bWJlciwgc2luZ3VsYXI6IHN0cmluZywgcGx1cmFsPzogc3RyaW5nKTogc3RyaW5nIHtcbiAgbGV0IG91dHB1dCA9ICcnO1xuXG4gIGlmIChudW1iZXIgPT09IDEpIHtcbiAgICBvdXRwdXQgPSBzaW5ndWxhcjtcbiAgfVxuICBlbHNlIHtcbiAgICBvdXRwdXQgPSBwbHVyYWwgfHwgYCR7c2luZ3VsYXJ9c2A7IC8vIGxhc3QgcmVzb3J0LCB0dXJuIHNpbmd1bGFyIGludG8gYSBwbHVyYWxcbiAgfVxuICBcbiAgcmV0dXJuIG91dHB1dDtcbn1cblxuLyoqXG4gKiBDb252ZXJ0cyBhIHN0cmluZyB0byBhIGhhbmRsZSwgZS5nLiBcIlByb2R1Y3QgTmFtZVwiIGJlY29tZXMgXCJwcm9kdWN0LW5hbWVcIlxuICpcbiAqIEBwYXJhbSB7c3RyaW5nfSBzdHIgLSBUaGUgc3RyaW5nIHRvIGJlIGNvbnZlcnRlZCB0byBhIGhhbmRsZS5cbiAqIEByZXR1cm5zIHtzdHJpbmd9IEEgdmFsaWQgU2hvcGlmeSBoYW5kbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB0b0hhbmRsZShzdHI6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiBzdHIudG9Mb3dlckNhc2UoKS5yZXBsYWNlKC9bXmEtejAtOV0rL2csICctJykucmVwbGFjZSgvLSQvLCAnJykucmVwbGFjZSgvXi0vLCAnJyk7XG59XG5cbi8qKlxuICogR2V0cyBhIHN0cmluZyBmcm9tIHRoZSBhcHAuc3RyaW5ncyBvYmplY3QgZGVmaW5lZCBpbiB0aGUgaGVhZC1zY3JpcHRzLmxpcXVpZCBmaWxlLlxuICogQHBhcmFtIGtleSAtIFRoZSBrZXkgb2YgdGhlIHN0cmluZyB0byBnZXQuXG4gKiBAcGFyYW0gZmFsbGJhY2sgLSBUaGUgZmFsbGJhY2sgc3RyaW5nIHRvIHJldHVybiBpZiB0aGUga2V5IGlzIG5vdCBmb3VuZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldEFwcFN0cmluZyhrZXk6IHN0cmluZywgZmFsbGJhY2s6IHN0cmluZyA9ICcnKTogc3RyaW5nIHtcbiAgcmV0dXJuIHdpbmRvdy5hcHA/LnN0cmluZ3M/LltrZXldIHx8IGZhbGxiYWNrXG59IiwiaW1wb3J0IHsgdXBwZXJGaXJzdCwgY2FtZWxDYXNlIH0gZnJvbSAnQC9jb3JlL3V0aWxzL3N0cmluZydcblxuLyoqXG4gKiBDaGVja3MgaWYgYHZhbHVlYCBpcyB0aGUgbGFuZ3VhZ2UgdHlwZSBvZiBgT2JqZWN0YC4gXG4gKiAoZS5nLiBhcnJheXMsIGZ1bmN0aW9ucywgb2JqZWN0cywgcmVnZXhlcywgYG5ldyBOdW1iZXIoMClgLCBhbmQgYG5ldyBTdHJpbmcoJycpYClcbiAqXG4gKiBAcGFyYW0geyp9IHZhbHVlIFRoZSB2YWx1ZSB0byBjaGVjay5cbiAqIEByZXR1cm5zIHtib29sZWFufSBSZXR1cm5zIGB0cnVlYCBpZiBgdmFsdWVgIGlzIGFuIG9iamVjdCwgZWxzZSBgZmFsc2VgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gaXNPYmplY3QodmFsdWU6IHVua25vd24pOiBib29sZWFuIHtcbiAgY29uc3QgdHlwZSA9IHR5cGVvZiB2YWx1ZTtcbiAgcmV0dXJuIHZhbHVlICE9IG51bGwgJiYgKHR5cGUgPT09ICdvYmplY3QnIHx8IHR5cGUgPT09ICdmdW5jdGlvbicpO1xufVxuXG4vKipcbiAqIENoZWNrIGlmIHdlJ3JlIHJ1bm5pbmcgdGhlIHRoZW1lIGluc2lkZSB0aGUgdGhlbWUgZWRpdG9yXG4gKlxuICovXG5leHBvcnQgZnVuY3Rpb24gaXNUaGVtZUVkaXRvcigpOiBib29sZWFuIHtcbiAgcmV0dXJuIHdpbmRvdy5TaG9waWZ5Py5kZXNpZ25Nb2RlID8/IGZhbHNlXG59XG5cbi8qKlxuICogQ29uc3RydWN0cyBhbiBvYmplY3Qgb2Yga2V5IC8gdmFsdWUgcGFpcnMgb3V0IG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBxdWVyeSBzdHJpbmdcbiAqXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRRdWVyeVBhcmFtcygpOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBib29sZWFuPiB7XG4gIGNvbnN0IHF1ZXJ5UGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBib29sZWFuPiA9IHt9XG4gIGNvbnN0IHBhcmFtcyA9IG5ldyBVUkxTZWFyY2hQYXJhbXMod2luZG93LmxvY2F0aW9uLnNlYXJjaClcblxuICBmb3IgKGNvbnN0IFtrZXksIHZhbHVlXSBvZiBBcnJheS5mcm9tKHBhcmFtcy5lbnRyaWVzKCkpKSB7XG4gICAgcXVlcnlQYXJhbXNba2V5XSA9IHZhbHVlIHx8IHRydWVcbiAgfVxuXG4gIHJldHVybiBxdWVyeVBhcmFtc1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIDMyIGJpdCBpbnRlZ2VyIGZyb20gYSBzdHJpbmdcbiAqIFVzZWZ1bCBmb3IgaGFzaGluZyBjb250ZW50IGludG8gYSBzb21lLXdoYXQgdW5pcXVlIGlkZW50aWZpZXIgdG8gdXNlIGZvciBjb29raWVzLlxuICogUmVmZXJlbmNlIC0gaHR0cHM6Ly9zdGFja292ZXJmbG93LmNvbS9hLzc2MTY0ODRcbiAqXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBoYXNoRnJvbVN0cmluZyhzdHJpbmc6IHN0cmluZyk6IG51bWJlciB7XG4gIGxldCBoYXNoID0gMDtcbiAgbGV0IGk7XG4gIGxldCBjaHI7XG5cbiAgaWYgKHN0cmluZy5sZW5ndGggPT09IDApIHJldHVybiBoYXNoO1xuXG4gIGZvciAoaSA9IDA7IGkgPCBzdHJpbmcubGVuZ3RoOyBpKyspIHtcbiAgICBjaHIgICA9IHN0cmluZy5jaGFyQ29kZUF0KGkpO1xuICAgIGhhc2ggID0gKChoYXNoIDw8IDUpIC0gaGFzaCkgKyBjaHI7XG4gICAgLy8gQ29udmVydCB0byAzMmJpdCBpbnRlZ2VyXG4gICAgaGFzaCB8PSAwO1xuICB9XG5cbiAgcmV0dXJuIGhhc2g7XG59XG5cbi8qKlxuICogQnJvd3NlciBjb29raWVzIGFyZSByZXF1aXJlZCB0byB1c2UgdGhlIGNhcnQuIFRoaXMgZnVuY3Rpb24gY2hlY2tzIGlmXG4gKiBjb29raWVzIGFyZSBlbmFibGVkIGluIHRoZSBicm93c2VyLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29va2llc0VuYWJsZWQoKTogYm9vbGVhbiB7XG4gIGlmIChuYXZpZ2F0b3IuY29va2llRW5hYmxlZCkge1xuICAgIHJldHVybiB0cnVlXG4gIH1cblxuICBkb2N1bWVudC5jb29raWUgPSAndGVzdGNvb2tpZT0xOyBTYW1lU2l0ZT1TdHJpY3Q7IFNlY3VyZSdcbiAgY29uc3QgY29va2llRW5hYmxlZCA9IGRvY3VtZW50LmNvb2tpZS5pbmNsdWRlcygndGVzdGNvb2tpZScpXG5cbiAgLy8gUmVtb3ZlIGFmdGVyIGNoZWNraW5nXG4gIGRvY3VtZW50LmNvb2tpZSA9ICd0ZXN0Y29va2llPTsgZXhwaXJlcz1UaHUsIDAxIEphbiAxOTcwIDAwOjAwOjAwIEdNVDsgU2FtZVNpdGU9U3RyaWN0OyBTZWN1cmUnXG5cbiAgcmV0dXJuIGNvb2tpZUVuYWJsZWRcbn1cblxuLyoqXG4gKiBQZXJmb3JtcyBhIHBvc3QgcmVxdWVzdCBieSB3YXkgb2YgYSBmb3JtIHN1Ym1pdFxuICogUHVsbGVkIGZyb20gU2hvcGlmeSdzIHNob3BpZnlfY29tbW9uLmpzXG4gKlxuICogQHBhcmFtIHtTdHJpbmd9IHQgLSB1cmxcbiAqIEByZXR1cm4ge09iamVjdH0gZSAtIHBhcmFtZXRlcnNcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBvc3RMaW5rKHQ6IHN0cmluZywgZTogeyBtZXRob2Q/OiBzdHJpbmcsIHBhcmFtZXRlcnM/OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+IH0gPSB7fSk6IHZvaWQge1xuICBjb25zdCBuID0gKGUgPSBlIHx8IHt9KS5tZXRob2QgfHwgJ3Bvc3QnO1xuICBjb25zdCBpID0gZS5wYXJhbWV0ZXJzIHx8IHt9O1xuICBjb25zdCBvID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZm9ybScpO1xuXG4gIGZvciAoY29uc3QgciBpbiBvLnNldEF0dHJpYnV0ZSgnbWV0aG9kJywgbiksIG8uc2V0QXR0cmlidXRlKCdhY3Rpb24nLCB0KSwgaSkge1xuICAgIGNvbnN0IGwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbnB1dCcpO1xuICAgIGwuc2V0QXR0cmlidXRlKCd0eXBlJywgJ2hpZGRlbicpO1xuICAgIGwuc2V0QXR0cmlidXRlKCduYW1lJywgcik7XG4gICAgbC5zZXRBdHRyaWJ1dGUoJ3ZhbHVlJywgaVtyXSk7XG4gICAgby5hcHBlbmRDaGlsZChsKTtcbiAgfVxuXG4gIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQobyk7XG4gIG8uc3VibWl0KCk7XG4gIGRvY3VtZW50LmJvZHkucmVtb3ZlQ2hpbGQobyk7XG59XG5cblxuLyoqXG4gKiBSZXR1cm5zIGEgc3RyaW5nIHdpdGggYWxsIEhUTUwgZW50aXRpZXMgZGVjb2RlZFxuICogU2VlOiBodHRwczovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8xMTQ3MzU5L2hvdy10by1kZWNvZGUtaHRtbC1lbnRpdGllcy11c2luZy1qcXVlcnkjYW5zd2VyLTEzOTU5NTRcbiAqXG4gKiBAcGFyYW0ge1N0cmluZ30gZW5jb2RlZFN0cmluZ1xuICogQHJldHVybiB7U3RyaW5nfVxuICovXG5leHBvcnQgZnVuY3Rpb24gZGVjb2RlRW50aXRpZXMoZW5jb2RlZFN0cmluZzogc3RyaW5nKTogc3RyaW5nIHtcbiAgY29uc3QgdGV4dEFyZWEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0ZXh0YXJlYScpO1xuICB0ZXh0QXJlYS5pbm5lckhUTUwgPSBlbmNvZGVkU3RyaW5nO1xuICByZXR1cm4gdGV4dEFyZWEudmFsdWU7XG59XG5cbi8qKlxuICogQ2hlY2tzIGlmIGEgdXJsIGlzIGFuIGV4dGVybmFsIGxpbmsgb3Igbm90XG4gKlxuICogQHBhcmFtIHtTdHJpbmd9IHVybFxuICogQHJldHVybiB7Qm9vbH1cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzRXh0ZXJuYWwodXJsOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgY29uc3QgbWF0Y2ggPSB1cmwubWF0Y2goL14oW146XFwvPyNdKzopPyg/OlxcL1xcLyhbXlxcLz8jXSopKT8oW14/I10rKT8oXFw/W14jXSopPygjLiopPy8pO1xuICBpZiAoIW1hdGNoKSByZXR1cm4gZmFsc2U7XG4gIGlmICh0eXBlb2YgbWF0Y2hbMV0gPT09ICdzdHJpbmcnICYmIG1hdGNoWzFdLmxlbmd0aCA+IDAgJiYgbWF0Y2hbMV0udG9Mb3dlckNhc2UoKSAhPT0gbG9jYXRpb24ucHJvdG9jb2wpIHJldHVybiB0cnVlO1xuICBpZiAodHlwZW9mIG1hdGNoWzJdID09PSAnc3RyaW5nJyAmJiBtYXRjaFsyXS5sZW5ndGggPiAwICYmIG1hdGNoWzJdLnJlcGxhY2UobmV3IFJlZ0V4cChcIjooXCIre1wiaHR0cDpcIjo4MCxcImh0dHBzOlwiOjQ0M31bbG9jYXRpb24ucHJvdG9jb2xdK1wiKT8kXCIpLCBcIlwiKSAhPT0gbG9jYXRpb24uaG9zdCkgcmV0dXJuIHRydWU7XG4gIHJldHVybiBmYWxzZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJhbmRvbShtaW4gPSAwLCBtYXggPSAxKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChtYXggLSBtaW4gKyAxKSArIG1pbik7ICAgICBcbn1cblxuLyoqXG4gKiBQYWRzIGEgbnVtYmVyIHdpdGggbGVhZGluZyBjaGFyYWN0ZXIgKHopIHVwIHRvIHRoZSBzcGVjaWZpZWQgd2lkdGhcbiAqXG4gKiBAcGFyYW0ge051bWJlcn0gbnVtXG4gKiBAcGFyYW0ge051bWJlcn0gd2lkdGhcbiAqIEBwYXJhbSB7U3RyaW5nfSBwYWQgdmFsdWUgLSBkZWZhdWx0IGlzICcwJ1xuICogQHJldHVybiB7TnVtYmVyfVxuICovXG5leHBvcnQgZnVuY3Rpb24gcGFkKG51bTogbnVtYmVyLCB3aWR0aDogbnVtYmVyLCB6Pzogc3RyaW5nKTogc3RyaW5nIHtcbiAgeiA9IHogPz8gJzAnO1xuICBjb25zdCBuID0gbnVtICsgJyc7XG5cbiAgcmV0dXJuIG4ubGVuZ3RoID49IHdpZHRoID8gbiA6IG5ldyBBcnJheSh3aWR0aCAtIG4ubGVuZ3RoICsgMSkuam9pbih6KSArIG47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFtcChudW06IG51bWJlciwgYTogbnVtYmVyLCBiOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgoTWF0aC5taW4obnVtLCBNYXRoLm1heChhLCBiKSksIE1hdGgubWluKGEsIGIpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWRpdHMoKTogdm9pZCB7XG4gIGlmICh3aW5kb3cgJiYgd2luZG93LmxvY2F0aW9uICYmIHdpbmRvdy5sb2NhdGlvbi5ob3N0bmFtZSAhPT0gJ2xvY2FsaG9zdCcpIHtcbiAgICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tY29uc29sZVxuICAgIGNvbnNvbGUubG9nKCclY2Rlc2lnbiArIGRldmVsb3BtZW50IGNvdXJ0ZXN5IG9mLi4uJywgJ2ZvbnQtZmFtaWx5OiBIZWx2ZXRpY2E7IGZvbnQtc2l6ZTogMTFweDsnKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdGFyZ2V0QmxhbmtFeHRlcm5hbExpbmtzKCk6IHZvaWQgeyBcbiAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQW5jaG9yRWxlbWVudD4oJ2FbaHJlZl0nKS5mb3JFYWNoKGxpbmsgPT4ge1xuICAgIGlmIChsaW5rLnByb3RvY29sLnN0YXJ0c1dpdGgoJ2h0dHAnKSAmJiBsaW5rLmhvc3RuYW1lICE9PSBsb2NhdGlvbi5ob3N0bmFtZSkge1xuICAgICAgbGluay50YXJnZXQgPSAnX2JsYW5rJ1xuICAgICAgbGluay5zZXRBdHRyaWJ1dGUoJ2FyaWEtZGVzY3JpYmVkYnknLCAnYTExeS1uZXctd2luZG93LW1lc3NhZ2UnKVxuICAgIH1cbiAgfSlcbn1cblxuLyoqXG4gKiBFbnN1cmUgd2UgYXJlIHdvcmtpbmcgd2l0aCBhIHZhbGlkIHF1YW50aXR5XG4gKlxuICogQHBhcmFtIHtudW1iZXJ8c3RyaW5nfSBxdHlcbiAqIEBwYXJhbSB7bnVtYmVyfSBkZWZhdWx0UXR5XG4gKiBAcmV0dXJuIHtudW1iZXJ9IC0gSW50ZWdlciBxdWFudGl0eS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHZhbGlkYXRlUXR5KHF0eTogbnVtYmVyIHwgc3RyaW5nLCBkZWZhdWx0UXR5ID0gMSk6IG51bWJlciB7XG4gIGNvbnN0IG51bSA9IE51bWJlcihxdHkpO1xuICByZXR1cm4gTnVtYmVyLmlzSW50ZWdlcihudW0pICYmICFOdW1iZXIuaXNOYU4obnVtKSA/IG51bSA6IGRlZmF1bHRRdHk7XG59XG5cbi8qKlxuICogUmV0dXJucyBhbiBpbmRleCBpbiB0aGUgYXJyYXkgYnkgd3JhcHBpbmcgYXJvdW5kIGlmIHRoZSBzcGVjaWZpZWQgaW5kZXggZG9lcyBub3QgZXhpc3QgaW4gYXJyLmxlbmd0aCAtIDFcbiAqXG4gKiBAcGFyYW0ge0FycmF5fSBhcnJcbiAqIEBwYXJhbSB7bnVtYmVyfSBpbmRleFxuICogQHJldHVybiB7bnVtYmVyfSAtIGluZGV4XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRXcmFwcGVkSW5kZXgoYXJyOiB1bmtub3duW10sIGluZGV4OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBsZW4gPSBhcnIubGVuZ3RoXG5cbiAgcmV0dXJuICgoaW5kZXggJSBsZW4pICsgbGVuKSAlIGxlblxufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIHBzZXVkby1yYW5kb20gbnVtYmVyIGJhc2VkIG9uIGEgc2VlZC5cbiAqXG4gKiBAcGFyYW0ge251bWJlcn0gW3NlZWQ9MC4xXSAtIFRoZSBzZWVkIHVzZWQgdG8gZ2VuZXJhdGUgdGhlIHBzZXVkby1yYW5kb20gbnVtYmVyLiBEZWZhdWx0cyB0byAwLjEgaWYgbm90IHByb3ZpZGVkLlxuICogQHJldHVybnMge251bWJlcn0gQSBwc2V1ZG8tcmFuZG9tIG51bWJlciBiZXR3ZWVuIDAgYW5kIDEuXG4gKi9cbmV4cG9ydCBjb25zdCByYW5kb21Gcm9tU2VlZCA9IChzZWVkID0gMC4xKTogbnVtYmVyID0+IHtcbiAgY29uc3QgeCA9IE1hdGguc2luKHNlZWQpICogMTAwMFxuXG4gIHJldHVybiB4IC0gTWF0aC5mbG9vcih4KVxufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIHVuaXF1ZSBpZGVudGlmaWVyIChVVUlEKSBiYXNlZCBvbiB0aGUgY3VycmVudCB0aW1lc3RhbXAuXG4gKlxuICogQHBhcmFtIHtudW1iZXJ9IFtsZW5ndGg9OV0gLSBUaGUgbGVuZ3RoIG9mIHRoZSBVVUlEIHRvIGJlIGdlbmVyYXRlZC4gRGVmYXVsdHMgdG8gOSBjaGFyYWN0ZXJzLlxuICogQHJldHVybnMge3N0cmluZ30gQSB1bmlxdWUgaWRlbnRpZmllciAoVVVJRCkgb2YgdGhlIHNwZWNpZmllZCBsZW5ndGguXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRVVUlEKGxlbmd0aCA9IDkpOiBzdHJpbmcge1xuICByZXR1cm4gcmFuZG9tRnJvbVNlZWQoRGF0ZS5ub3coKSkudG9TdHJpbmcoMzYpLnNsaWNlKDIsIGxlbmd0aCArIDIpXG59XG5cbi8qKlxuICogQ29udmVydHMgYSBzdHJpbmcgdG8gYSBQYXNjYWxDYXNlIHN0cmluZywgZS5nLiBcIlByb2R1Y3QgTmFtZVwiIGJlY29tZXMgXCJQcm9kdWN0TmFtZVwiXG4gKlxuICogQHBhcmFtIHtzdHJpbmd9IHN0ciAtIFRoZSBzdHJpbmcgdG8gYmUgY29udmVydGVkIHRvIFBhc2NhbENhc2UuXG4gKiBAcmV0dXJucyB7c3RyaW5nfSBBIFBhc2NhbENhc2Ugc3RyaW5nLlxuICovXG5leHBvcnQgZnVuY3Rpb24gdG9QYXNjYWxDYXNlKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHVwcGVyRmlyc3QoY2FtZWxDYXNlKHN0cikpXG59XG5cbi8qKlxuICogQ2hlY2tzIGlmIHRoZSBnaXZlbiB2YWx1ZSBpcyBhIHZhbGlkIG51bWJlci5cbiAqXG4gKiBAcGFyYW0geyp9IHZhbHVlIC0gVGhlIHZhbHVlIHRvIGJlIGNoZWNrZWQuXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gVHJ1ZSBpZiB0aGUgdmFsdWUgaXMgYSBudW1iZXIgYW5kIG5vdCBOYU4sIGZhbHNlIG90aGVyd2lzZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzTnVtYmVyKHZhbHVlOiB1bmtub3duKTogYm9vbGVhbiB7XG4gIHJldHVybiB0eXBlb2YgdmFsdWUgPT09ICdudW1iZXInICYmICFpc05hTih2YWx1ZSk7XG59XG5cbi8qKlxuICogRGV0ZWN0cyBpZiB0aGUgY3VycmVudCBkZXZpY2Ugc3VwcG9ydHMgdG91Y2ggZXZlbnRzLlxuICogXG4gKiBAZnVuY3Rpb25cbiAqIEByZXR1cm5zIHtib29sZWFufSBSZXR1cm5zIHRydWUgaWYgdGhlIGRldmljZSBzdXBwb3J0cyB0b3VjaCBldmVudHMsIGZhbHNlIG90aGVyd2lzZS5cbiAqL1xuZXhwb3J0IGNvbnN0IGlzVG91Y2ggPSAoKTogYm9vbGVhbiA9PiB7XG4gIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJykge1xuICAgIHJldHVybiBmYWxzZVxuICB9XG5cbiAgcmV0dXJuICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyB8fFxuICAgICAgICAgbmF2aWdhdG9yLm1heFRvdWNoUG9pbnRzID4gMFxufVxuXG4vKipcbiAqIFJldHVybnMgdHJ1ZSBpZiB0aGUgcHJpbWFyeSBpbnB1dCBjYW4gaG92ZXIgKHNob3cgY3Vyc29yKS5cbiAqIFxuICogQGZ1bmN0aW9uXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gXG4gKi9cbmV4cG9ydCBjb25zdCBwcmVmZXJzUG9pbnRlciA9ICgpOiBib29sZWFuID0+IHtcbiAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnKSByZXR1cm4gZmFsc2VcblxuICByZXR1cm4gd2luZG93Lm1hdGNoTWVkaWEoJyhob3ZlcjogaG92ZXIpJykubWF0Y2hlc1xufVxuXG4vKipcbiAqIERldGVjdHMgaWYgdGhlIGN1cnJlbnQgZGV2aWNlIHN1cHBvcnRzIFdlYkdMLlxuICogXG4gKiBAZnVuY3Rpb25cbiAqIEByZXR1cm5zIHtib29sZWFufSBSZXR1cm5zIHRydWUgaWYgdGhlIGRldmljZSBzdXBwb3J0cyBXZWJHTCwgZmFsc2Ugb3RoZXJ3aXNlLlxuICovXG5leHBvcnQgY29uc3QgaGFzV2ViR0xTdXBwb3J0ID0gKCk6IGJvb2xlYW4gPT4ge1xuICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybiBmYWxzZVxuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpXG4gIGNvbnN0IGdsID0gY2FudmFzLmdldENvbnRleHQoJ3dlYmdsJykgfHwgY2FudmFzLmdldENvbnRleHQoJ2V4cGVyaW1lbnRhbC13ZWJnbCcpXG5cbiAgcmV0dXJuIChnbCAmJiBnbCBpbnN0YW5jZW9mIFdlYkdMUmVuZGVyaW5nQ29udGV4dCkgPz8gZmFsc2Vcbn1cblxuLyoqXG4gKiBEZWJvdW5jZXMgYSBmdW5jdGlvbiwgZW5zdXJpbmcgaXQgaXMgb25seSBjYWxsZWQgYWZ0ZXIgYSBzcGVjaWZpZWQgd2FpdCB0aW1lIGhhcyBlbGFwc2VkXG4gKiBzaW5jZSB0aGUgbGFzdCB0aW1lIGl0IHdhcyBpbnZva2VkLlxuICogXG4gKiBAcGFyYW0gZnVuYyAtIFRoZSBmdW5jdGlvbiB0byBkZWJvdW5jZS5cbiAqIEBwYXJhbSB3YWl0IC0gVGhlIG51bWJlciBvZiBtaWxsaXNlY29uZHMgdG8gZGVsYXkgKGRlZmF1bHQ6IDIwMCkuXG4gKiBAcmV0dXJucyBBIGRlYm91bmNlZCB2ZXJzaW9uIG9mIHRoZSBmdW5jdGlvbiB3aXRoIGEgYC5jYW5jZWwoKWAgbWV0aG9kIHRvIGNsZWFyIGFueSBwZW5kaW5nIGV4ZWN1dGlvbi5cbiAqL1xuZXhwb3J0IGNvbnN0IGRlYm91bmNlID0gPFQgZXh0ZW5kcyAoLi4uYXJnczogYW55W10pID0+IHZvaWQ+KGZ1bmM6IFQsIHdhaXQgPSAyMDApID0+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tZXhwbGljaXQtYW55XG4gIGxldCB0aW1lb3V0OiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRUaW1lb3V0PiB8IHVuZGVmaW5lZDsgLy8gZm9yIHRoZSBzZXRUaW1lb3V0IGZ1bmN0aW9uIGFuZCBzbyBpdCBjYW4gYmUgY2xlYXJlZFxuICBmdW5jdGlvbiBleGVjdXRlZEZ1bmN0aW9uKC4uLmFyZ3M6IFBhcmFtZXRlcnM8VD4pIHsgLy8gdGhlIGZ1bmN0aW9uIHJldHVybmVkIGZyb20gZGVib3VuY2VcbiAgICAgIGNvbnN0IGxhdGVyID0gKCkgPT4geyAvLyB0aGlzIGlzIHRoZSBkZWxheWVkIGZ1bmN0aW9uXG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVvdXQpOyAvLyBjbGVhcnMgdGhlIHRpbWVvdXQgd2hlbiB0aGUgZnVuY3Rpb24gaXMgY2FsbGVkXG4gICAgICAgICAgZnVuYyguLi5hcmdzKTsgLy8gY2FsbHMgdGhlIGZ1bmN0aW9uXG4gICAgICB9O1xuICAgICAgY2xlYXJUaW1lb3V0KHRpbWVvdXQpOyAvLyB0aGlzIGNsZWFycyB0aGUgdGltZW91dCBlYWNoIHRpbWUgdGhlIGZ1bmN0aW9uIGlzIHJ1biBhZ2FpbiBwcmV2ZW50aW5nIGxhdGVyIGZyb20gcnVubmluZyB1bnRpbCB3ZSBzdG9wIGNhbGxpbmcgdGhlIGZ1bmN0aW9uXG4gICAgICB0aW1lb3V0ID0gc2V0VGltZW91dChsYXRlciwgd2FpdCk7IC8vIHRoaXMgc2V0cyB0aGUgdGltZSBvdXQgdG8gcnVuIGFmdGVyIHRoZSB3YWl0IHBlcmlvZFxuICB9O1xuICBleGVjdXRlZEZ1bmN0aW9uLmNhbmNlbCA9IGZ1bmN0aW9uKCkgeyAvLyBzbyBjYW4gYmUgY2FuY2VsbGVkXG4gICAgICBjbGVhclRpbWVvdXQodGltZW91dCk7IC8vIGNsZWFycyB0aGUgdGltZW91dFxuICB9O1xuICByZXR1cm4gZXhlY3V0ZWRGdW5jdGlvbjtcbn07XG5cbmV4cG9ydCBjb25zdCBhcHBseVJvb3RDbGFzc2VzID0gKCk6IHZvaWQgPT4ge1xuICAvLyBVc2UgdGhlc2Ugcm9vdCBjbGFzc2VzIGFzIHN0eWxpbmcgaG9va3MgZm9yIGRpZmZlcmVudCBhcHBsaWNhdGlvbiBzdGF0ZXNcbiAgaWYgKCFwcmVmZXJzUG9pbnRlcigpKSB7XG4gICAgZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LmNsYXNzTGlzdC5hZGQoJ25vLWhvdmVyJylcbiAgfVxuXG4gIGlmIChpc1RoZW1lRWRpdG9yKCkpIHtcbiAgICBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQuY2xhc3NMaXN0LmFkZCgnaXMtdGhlbWUtZWRpdG9yJylcbiAgfVxuICBcbiAgLy8gQE5PVEU6IFRoaXMgY2xhc3Mgd2FzIG9ubHkgdXNlZCBmb3IgdGhlIGJvZHkgcmV2ZWFsIGFuaW1hdGlvbiB3aGljaCBoYXMgYmVlbiBkaXNhYmxlZC4gIFNlZSBhcHAuY3NzLlxuICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5hZGQoJ2lzLWxvYWRlZCcpXG59XG4iLCJ0eXBlIERpc2FibGVkRWxlbWVudCA9IEhUTUxJbnB1dEVsZW1lbnQgfCBIVE1MQnV0dG9uRWxlbWVudCB8IEhUTUxTZWxlY3RFbGVtZW50IHwgSFRNTFRleHRBcmVhRWxlbWVudFxuXG4vKipcbiAqIENoZWNrcyBpZiB0aGUgZ2l2ZW4gb2JqZWN0IGlzIGEgRE9NIGVsZW1lbnQuXG4gKiBAcGFyYW0geyp9IG9iamVjdCAtIFRoZSBvYmplY3QgdG8gY2hlY2suXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gVHJ1ZSBpZiB0aGUgb2JqZWN0IGlzIGEgRE9NIGVsZW1lbnQsIGZhbHNlIG90aGVyd2lzZS5cbiAqL1xuZXhwb3J0IGNvbnN0IGlzRWxlbWVudCA9IChvYmplY3Q6IHVua25vd24pOiBib29sZWFuID0+IHtcbiAgaWYgKCFvYmplY3QgfHwgdHlwZW9mIG9iamVjdCAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gZmFsc2VcbiAgfVxuXG4gIHJldHVybiBvYmplY3QgaW5zdGFuY2VvZiBFbGVtZW50IHx8IG9iamVjdCBpbnN0YW5jZW9mIERvY3VtZW50XG59XG5cbi8qKlxuICogQ2hlY2tzIGlmIHRoZSBnaXZlbiBlbGVtZW50IGlzIGRpc2FibGVkLlxuICogQHBhcmFtIHtFbGVtZW50fSBlbGVtZW50IC0gVGhlIGVsZW1lbnQgdG8gY2hlY2suXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gVHJ1ZSBpZiB0aGUgZWxlbWVudCBpcyBkaXNhYmxlZCwgZmFsc2Ugb3RoZXJ3aXNlLlxuICovXG5leHBvcnQgY29uc3QgaXNEaXNhYmxlZCA9IChlbGVtZW50OiBFbGVtZW50KTogYm9vbGVhbiA9PiB7XG4gIGlmICghZWxlbWVudCB8fCBlbGVtZW50Lm5vZGVUeXBlICE9PSBOb2RlLkVMRU1FTlRfTk9ERSkge1xuICAgIHJldHVybiB0cnVlXG4gIH1cblxuICBpZiAoZWxlbWVudC5jbGFzc0xpc3QuY29udGFpbnMoJ2Rpc2FibGVkJykpIHtcbiAgICByZXR1cm4gdHJ1ZVxuICB9XG5cbiAgaWYgKCdkaXNhYmxlZCcgaW4gZWxlbWVudCkge1xuICAgIHJldHVybiAoZWxlbWVudCBhcyBEaXNhYmxlZEVsZW1lbnQpLmRpc2FibGVkXG4gIH0gIFxuXG4gIHJldHVybiBlbGVtZW50Lmhhc0F0dHJpYnV0ZSgnZGlzYWJsZWQnKSAmJiBlbGVtZW50LmdldEF0dHJpYnV0ZSgnZGlzYWJsZWQnKSAhPT0gJ2ZhbHNlJ1xufVxuXG4vKipcbiAqIENoZWNrcyBpZiB0aGUgZ2l2ZW4gZWxlbWVudCBpcyB2aXNpYmxlLlxuICogQHBhcmFtIHtFbGVtZW50fSBlbGVtZW50IC0gVGhlIGVsZW1lbnQgdG8gY2hlY2suXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gVHJ1ZSBpZiB0aGUgZWxlbWVudCBpcyB2aXNpYmxlLCBmYWxzZSBvdGhlcndpc2UuXG4gKi9cbmV4cG9ydCBjb25zdCBpc1Zpc2libGUgPSAoZWxlbWVudDogRWxlbWVudCk6IGJvb2xlYW4gPT4ge1xuICBpZiAoIWlzRWxlbWVudChlbGVtZW50KSB8fCBlbGVtZW50LmdldENsaWVudFJlY3RzKCkubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIGZhbHNlXG4gIH1cblxuICAvLyBoaWRkZW49XCJ1bnRpbC1mb3VuZFwiIGhpZGVzIHdpdGggY29udGVudC12aXNpYmlsaXR5LCBzbyB0aGUgZWxlbWVudCBzdGlsbCBoYXMgYSBib3hcbiAgaWYgKGVsZW1lbnQuY2xvc2VzdCgnW2hpZGRlbj1cInVudGlsLWZvdW5kXCJdJykpIHtcbiAgICByZXR1cm4gZmFsc2VcbiAgfVxuXG4gIGNvbnN0IGVsZW1lbnRJc1Zpc2libGUgPSBnZXRDb21wdXRlZFN0eWxlKGVsZW1lbnQpLmdldFByb3BlcnR5VmFsdWUoJ3Zpc2liaWxpdHknKSA9PT0gJ3Zpc2libGUnXG4gIC8vIEhhbmRsZSBgZGV0YWlsc2AgZWxlbWVudCBhcyBpdHMgY29udGVudCBtYXkgZmFsc2llIGFwcGVhciB2aXNpYmxlIHdoZW4gaXQgaXMgY2xvc2VkXG4gIGNvbnN0IGNsb3NlZERldGFpbHMgPSBlbGVtZW50LmNsb3Nlc3QoJ2RldGFpbHM6bm90KFtvcGVuXSknKVxuXG4gIGlmICghY2xvc2VkRGV0YWlscykge1xuICAgIHJldHVybiBlbGVtZW50SXNWaXNpYmxlXG4gIH1cblxuICBpZiAoY2xvc2VkRGV0YWlscyAhPT0gZWxlbWVudCkge1xuICAgIGNvbnN0IHN1bW1hcnkgPSBlbGVtZW50LmNsb3Nlc3QoJ3N1bW1hcnknKVxuICAgIGlmIChzdW1tYXJ5ICYmIHN1bW1hcnkucGFyZW50Tm9kZSAhPT0gY2xvc2VkRGV0YWlscykge1xuICAgICAgcmV0dXJuIGZhbHNlXG4gICAgfVxuXG4gICAgaWYgKHN1bW1hcnkgPT09IG51bGwpIHtcbiAgICAgIHJldHVybiBmYWxzZVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiBlbGVtZW50SXNWaXNpYmxlXG59XG5cbi8qKlxuICogR2V0cyBhbGwgZm9jdXNhYmxlIGNoaWxkcmVuIG9mIGEgZ2l2ZW4gZWxlbWVudC5cbiAqIEBwYXJhbSBlbGVtZW50IC0gVGhlIHBhcmVudCBlbGVtZW50IHRvIHNlYXJjaCB3aXRoaW4uXG4gKiBAcmV0dXJucyBBbiBhcnJheSBvZiBmb2N1c2FibGUgY2hpbGQgZWxlbWVudHMuXG4gKi9cbmV4cG9ydCBjb25zdCBnZXRGb2N1c2FibGVDaGlsZHJlbiA9IChlbGVtZW50OiBFbGVtZW50KTogSFRNTEVsZW1lbnRbXSA9PiB7XG4gIGNvbnN0IGZvY3VzYWJsZXMgPSBbXG4gICAgJ2FbaHJlZl0nLFxuICAgICdidXR0b24nLFxuICAgICdpbnB1dCcsXG4gICAgJ3RleHRhcmVhJyxcbiAgICAnc2VsZWN0JyxcbiAgICAnZGV0YWlscycsXG4gICAgJ1t0YWJpbmRleF06bm90KFt0YWJpbmRleF49XCItXCJdKScsXG4gICAgJ1tjb250ZW50ZWRpdGFibGU9XCJ0cnVlXCJdJ1xuICBdLmpvaW4oJywnKVxuXG4gIGNvbnN0IGNoaWxkcmVuID0gQXJyYXkuZnJvbShlbGVtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoZm9jdXNhYmxlcykpIGFzIEhUTUxFbGVtZW50W11cblxuICByZXR1cm4gY2hpbGRyZW4uZmlsdGVyKGVsID0+ICFpc0Rpc2FibGVkKGVsKSAmJiBpc1Zpc2libGUoZWwpKSAgXG59XG5cbi8qKlxuICogV3JhcHMgdGhlIGdpdmVuIGVsZW1lbnQgaW4gYSB3cmFwcGVyIGVsZW1lbnQuXG4gKiBAcGFyYW0gZWxlbWVudCAtIFRoZSBlbGVtZW50IHRvIHdyYXAuXG4gKiBAcGFyYW0gd3JhcHBlclNlbGVjdG9yIC0gVGhlIHNlbGVjdG9yIG9mIHRoZSB3cmFwcGVyIGVsZW1lbnQuXG4gKiBAcGFyYW0gd3JhcHBlckNsYXNzIC0gVGhlIGNsYXNzIHRvIGFkZCB0byB0aGUgd3JhcHBlciBlbGVtZW50LlxuICovXG5leHBvcnQgY29uc3Qgd3JhcCA9IChlbGVtZW50OiBFbGVtZW50LCB3cmFwcGVyU2VsZWN0b3I6IHN0cmluZywgd3JhcHBlckNsYXNzOiBzdHJpbmcpOiB2b2lkID0+IHtcbiAgY29uc3Qgd3JhcHBlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQod3JhcHBlclNlbGVjdG9yKVxuICB3cmFwcGVyLmNsYXNzTGlzdC5hZGQod3JhcHBlckNsYXNzKVxuICBlbGVtZW50LnJlcGxhY2VXaXRoKHdyYXBwZXIpXG4gIHdyYXBwZXIuYXBwZW5kQ2hpbGQoZWxlbWVudClcbn1cblxuZXhwb3J0IGNvbnN0IGdldERvbUZyb21TdHJpbmcgPSAoc3RyaW5nOiBzdHJpbmcpOiBEb2N1bWVudCA9PiB7XG4gIHJldHVybiBuZXcgRE9NUGFyc2VyKCkucGFyc2VGcm9tU3RyaW5nKHN0cmluZywgJ3RleHQvaHRtbCcpXG59XG5cbi8qKlxuICogRmV0Y2hlcyB0aGUgRE9NIGZyb20gdGhlIGdpdmVuIFVSTC5cbiAqIEBwYXJhbSB1cmwgLSBUaGUgVVJMIHRvIGZldGNoIHRoZSBET00gZnJvbS5cbiAqIEByZXR1cm5zIFRoZSBET00uXG4gKi9cbmV4cG9ydCBjb25zdCBmZXRjaERvbSA9IGFzeW5jICh1cmw6IHN0cmluZyB8IFVSTCwgc2lnbmFsPzogQWJvcnRTaWduYWwpOiBQcm9taXNlPERvY3VtZW50IHwgdW5kZWZpbmVkPiA9PiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBmZXRjaCh1cmwsIHsgc2lnbmFsIH0pXG5cbiAgICBpZiAoIXJlc3BvbnNlLm9rKSB0aHJvdyBuZXcgRXJyb3IoJ05ldHdvcmsgcmVzcG9uc2Ugd2FzIG5vdCBvaycpXG5cbiAgICBjb25zdCByZXNwb25zZVRleHQgPSBhd2FpdCByZXNwb25zZS50ZXh0KClcbiAgICBjb25zdCBkb20gPSBnZXREb21Gcm9tU3RyaW5nKHJlc3BvbnNlVGV4dClcblxuICAgIHJldHVybiBkb21cbiAgfVxuICBjYXRjaCAoZTogdW5rbm93bikge1xuICAgIGlmIChlIGluc3RhbmNlb2YgRXJyb3IgJiYgZS5uYW1lID09PSAnQWJvcnRFcnJvcicpIHtcbiAgICAgIGNvbnNvbGUubG9nKCdGZXRjaCBhYm9ydGVkIGJ5IHVzZXInKSAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIG5vLWNvbnNvbGVcbiAgICAgIHJldHVybiB1bmRlZmluZWRcbiAgICB9XG5cbiAgICBjb25zb2xlLndhcm4oJ3NvbWV0aGluZyB3ZW50IHdyb25nLi4uJywgZSlcbiAgICByZXR1cm4gdW5kZWZpbmVkXG4gIH1cbn0iLCJpbXBvcnQgeyBmZXRjaERvbSB9IGZyb20gJ0AvY29yZS91dGlscy9kb20nXG5pbXBvcnQgQmFzZVNlY3Rpb24gZnJvbSAnQC9zZWN0aW9ucy9iYXNlJ1xuXG4vLyBJbnNwaXJlZCBieSBIb3Jpem9uJ3Mgc2VjdGlvbi1yZW5kZXJlci5qc1xuXG4vKipcbiAqIEJ1aWxkcyBhIHNlY3Rpb24gcmVuZGVyaW5nIFVSTFxuICogQHBhcmFtIHtzdHJpbmd9IHNlY3Rpb25JZCAtIFRoZSBzZWN0aW9uIElEXG4gKiBAcGFyYW0ge1VSTH0gdXJsIC0gVGhlIFVSTCB0byByZW5kZXIgdGhlIHNlY3Rpb24gZm9yXG4gKiBAcmV0dXJucyB7c3RyaW5nfSBUaGUgc2VjdGlvbiByZW5kZXJpbmcgVVJMXG4gKi9cbmZ1bmN0aW9uIGJ1aWxkRnVsbFVybChzZWN0aW9uSWQ6IHN0cmluZywgdXJsOiBVUkwpOiBzdHJpbmcge1xuICAvLyBDbG9uZSB0aGUgVVJMIHRvIGF2b2lkIG11dGF0aW5nIHRoZSBvcmlnaW5hbFxuICBjb25zdCBfdXJsID0gbmV3IFVSTCh1cmwpXG4gICAgICAgIF91cmwuc2VhcmNoUGFyYW1zLnNldCgnc2VjdGlvbl9pZCcsIHNlY3Rpb25JZClcbiAgICAgICAgX3VybC5zZWFyY2hQYXJhbXMuc29ydCgpXG5cbiAgcmV0dXJuIF91cmwudG9TdHJpbmcoKVxufVxuXG4vKipcbiAqIFJldHVybnMgYSBkZWVwIGNsb25lIG9mIHRoZSBkb2N1bWVudCBzbyB0aGUgb3JpZ2luYWwgY2FuIHN0YXkgaW4gY2FjaGUuXG4gKiBBcHBlbmRpbmcgbm9kZXMgZnJvbSB0aGUgcmV0dXJuZWQgZG9jdW1lbnQgdG8gdGhlIGxpdmUgRE9NIHdvbid0IG11dGF0ZSB0aGUgY2FjaGUuXG4gKi9cbmZ1bmN0aW9uIGNsb25lRG9jdW1lbnQoZG9jOiBEb2N1bWVudCk6IERvY3VtZW50IHtcbiAgcmV0dXJuIGRvYy5jbG9uZU5vZGUodHJ1ZSkgYXMgRG9jdW1lbnRcbn1cblxuaW50ZXJmYWNlIFBlbmRpbmdGZXRjaCB7XG4gIHByb21pc2U6IFByb21pc2U8RG9jdW1lbnQgfCB1bmRlZmluZWQ+XG4gIGNvbnRyb2xsZXI6IEFib3J0Q29udHJvbGxlclxuICB3YWl0ZXJzOiBTZXQ8c3RyaW5nPlxufVxuXG5jbGFzcyBTZWN0aW9uUmVuZGVyU2VydmljZSB7XG4gICNjYWNoZSA9IG5ldyBNYXA8c3RyaW5nLCBEb2N1bWVudD4oKVxuICAjcGVuZGluZyA9IG5ldyBNYXA8c3RyaW5nLCBQZW5kaW5nRmV0Y2g+KClcbiAgI2Fib3J0S2V5VG9VcmwgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpXG5cbiAgY2xlYXJDYWNoZSgpIHtcbiAgICB0aGlzLiNjYWNoZS5jbGVhcigpXG4gIH1cblxuICBjYWNoZVNlY3Rpb24oc2VjdGlvbjogQmFzZVNlY3Rpb24pIHtcbiAgICBjb25zdCB1cmwgPSBidWlsZEZ1bGxVcmwoc2VjdGlvbi5pZCwgbmV3IFVSTCh3aW5kb3cubG9jYXRpb24uaHJlZikpXG5cbiAgICBjb25zdCBkb20gPSAgbmV3IERPTVBhcnNlcigpLnBhcnNlRnJvbVN0cmluZyhzZWN0aW9uLnBhcmVudC5vdXRlckhUTUwsICd0ZXh0L2h0bWwnKTtcblxuICAgIHRoaXMuI2NhY2hlLnNldCh1cmwsIGRvbSlcbiAgfVxuXG4gIC8qKlxuICAgKiBGZXRjaGVzIGEgc2VjdGlvbidzIERPTSwgdXNpbmcgaW4tbWVtb3J5IGNhY2hlIGFuZCBwcm9taXNlIGRlZHVwbGljYXRpb24uXG4gICAqIEZhaWx1cmUg4oCUIGFib3J0IG9yIGEgcmVhbCBmZXRjaCBlcnJvciDigJQgYWx3YXlzIHJlc29sdmVzIHRvIHVuZGVmaW5lZDsgaXRcbiAgICogbmV2ZXIgZmFsbHMgYmFjayB0byBhIHN0YWxlIGNhY2hlZCBjb3B5LCBzbyBjYWxsZXJzIGNhbid0IG1pc3Rha2Ugb2xkXG4gICAqIGRhdGEgZm9yIGEgZnJlc2ggcmVzdWx0LlxuICAgKlxuICAgKiBAcGFyYW0gdXJsIC0gVGhlIGZ1bGwgVVJMIHRvIGZldGNoIChpbmNsdWRpbmcgc2VhcmNoIHBhcmFtcylcbiAgICogQHBhcmFtIGFib3J0S2V5IC0gSWYgcHJvdmlkZWQsIHJlZ2lzdGVycyB0aGlzIGtleSBhcyBhIHdhaXRlciBvbiB0aGUgaW4tZmxpZ2h0IGZldGNoIGZvciBgdXJsYFxuICAgKi9cbiAgYXN5bmMgI2ZldGNoKHVybDogc3RyaW5nLCB1c2VDYWNoZTogYm9vbGVhbiwgYWJvcnRLZXk/OiBzdHJpbmcpOiBQcm9taXNlPERvY3VtZW50IHwgdW5kZWZpbmVkPiB7XG4gICAgY29uc3QgcGVuZGluZyA9IHRoaXMuI3BlbmRpbmcuZ2V0KHVybClcblxuICAgIGlmIChwZW5kaW5nKSB7XG4gICAgICBpZiAoYWJvcnRLZXkpIHBlbmRpbmcud2FpdGVycy5hZGQoYWJvcnRLZXkpXG4gICAgICByZXR1cm4gcGVuZGluZy5wcm9taXNlXG4gICAgfVxuXG4gICAgaWYgKHVzZUNhY2hlICYmIHRoaXMuI2NhY2hlLmhhcyh1cmwpKSB7XG4gICAgICByZXR1cm4gY2xvbmVEb2N1bWVudCh0aGlzLiNjYWNoZS5nZXQodXJsKSEpXG4gICAgfVxuXG4gICAgY29uc3QgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKVxuICAgIGNvbnN0IHdhaXRlcnMgPSBuZXcgU2V0PHN0cmluZz4oYWJvcnRLZXkgPyBbYWJvcnRLZXldIDogW10pXG5cbiAgICBjb25zdCBwcm9taXNlID0gZmV0Y2hEb20odXJsLCBjb250cm9sbGVyLnNpZ25hbClcbiAgICAgIC50aGVuKGRvbSA9PiB7XG4gICAgICAgIGlmICghZG9tKSByZXR1cm4gdW5kZWZpbmVkXG5cbiAgICAgICAgdGhpcy4jY2FjaGUuc2V0KHVybCwgZG9tKVxuICAgICAgICByZXR1cm4gY2xvbmVEb2N1bWVudChkb20pXG4gICAgICB9KVxuICAgICAgLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICB0aGlzLiNwZW5kaW5nLmRlbGV0ZSh1cmwpXG4gICAgICB9KVxuXG4gICAgdGhpcy4jcGVuZGluZy5zZXQodXJsLCB7IHByb21pc2UsIGNvbnRyb2xsZXIsIHdhaXRlcnMgfSlcblxuICAgIHJldHVybiBwcm9taXNlXG4gIH1cblxuICAvKipcbiAgICogRmV0Y2hlcyBzZWN0aW9uIERPTSBieSBmdWxsIFVSTC4gU2luZ2xlIGNvZGUgcGF0aCBmb3Igc2VjdGlvbiBET00gZmV0Y2hpbmc6XG4gICAqIGNhY2hlIGtleSA9IFVSTCwgYWJvcnQga2V5ID0gYWJvcnRLZXkuIFVzZSBmb3IgcHJlZGljdGl2ZSBzZWFyY2ggb3IgYW55XG4gICAqIFVSTCB0aGF0IGlzbid0IFwiY3VycmVudCBwYWdlICsgc2VjdGlvbl9pZFwiLlxuICAgKlxuICAgKiBBIHNoYXJlZCBpbi1mbGlnaHQgZmV0Y2ggaXMgb25seSBhY3R1YWxseSBjYW5jZWxsZWQgb25jZSBldmVyeSBhYm9ydEtleVxuICAgKiByZWx5aW5nIG9uIGl0IGhhcyBtb3ZlZCBvbiDigJQgb25lIGNhbGxlcidzIHN1cGVyc2Vzc2lvbiBjYW4ndCBzaWxlbnRseVxuICAgKiBjYW5jZWwgZGF0YSBhbm90aGVyLCB1bnJlbGF0ZWQgY2FsbGVyIGlzIHN0aWxsIHdhaXRpbmcgb24uXG4gICAqXG4gICAqIEBwYXJhbSBmdWxsVXJsIC0gVGhlIGZ1bGwgVVJMIHRvIGZldGNoIChpbmNsdWRpbmcgc2VhcmNoIHBhcmFtcylcbiAgICogQHBhcmFtIGFib3J0S2V5IC0gS2V5IGZvciBjYW5jZWxsYXRpb247IGEgbmV3IGNhbGwgd2l0aCB0aGUgc2FtZSBrZXkgZGV0YWNoZXMgZnJvbSBpdHMgcHJldmlvdXMgVVJMXG4gICAqIEBwYXJhbSB1c2VDYWNoZSAtIFdoZXRoZXIgdG8gcmV0dXJuIGNhY2hlZCByZXN1bHQgd2hlbiBhdmFpbGFibGUgKGRlZmF1bHQgdHJ1ZSlcbiAgICovXG4gIGFzeW5jIGdldFNlY3Rpb25Eb21CeVVybChcbiAgICBmdWxsVXJsOiBzdHJpbmcsXG4gICAgYWJvcnRLZXk6IHN0cmluZyxcbiAgICB1c2VDYWNoZSA9IHRydWVcbiAgKTogUHJvbWlzZTxEb2N1bWVudCB8IHVuZGVmaW5lZD4ge1xuICAgIGNvbnN0IHByZXZVcmwgPSB0aGlzLiNhYm9ydEtleVRvVXJsLmdldChhYm9ydEtleSlcblxuICAgIGlmIChwcmV2VXJsICYmIHByZXZVcmwgIT09IGZ1bGxVcmwpIHtcbiAgICAgIGNvbnN0IHByZXZFbnRyeSA9IHRoaXMuI3BlbmRpbmcuZ2V0KHByZXZVcmwpXG5cbiAgICAgIGlmIChwcmV2RW50cnkpIHtcbiAgICAgICAgcHJldkVudHJ5LndhaXRlcnMuZGVsZXRlKGFib3J0S2V5KVxuXG4gICAgICAgIGlmIChwcmV2RW50cnkud2FpdGVycy5zaXplID09PSAwKSB7XG4gICAgICAgICAgcHJldkVudHJ5LmNvbnRyb2xsZXIuYWJvcnQoKVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy4jYWJvcnRLZXlUb1VybC5zZXQoYWJvcnRLZXksIGZ1bGxVcmwpXG5cbiAgICByZXR1cm4gdGhpcy4jZmV0Y2goZnVsbFVybCwgdXNlQ2FjaGUsIGFib3J0S2V5KVxuICB9XG5cbiAgLyoqXG4gICAqIEZldGNoZXMgYSBzZWN0aW9uJ3MgRE9NIGZvciB0aGUgZ2l2ZW4gcGFnZSBVUkwgKHNlY3Rpb25faWQgYXBwZW5kZWQpLlxuICAgKiBEZWxlZ2F0ZXMgdG8gZ2V0U2VjdGlvbkRvbUJ5VXJsIHNvIGFib3J0IGFuZCBmZXRjaCBsb2dpYyBsaXZlIGluIG9uZSBwbGFjZS5cbiAgICovXG4gIGFzeW5jIGdldFNlY3Rpb25Eb20oc2VjdGlvbklkOiBzdHJpbmcsIHVybDogVVJMLCB1c2VDYWNoZSA9IHRydWUpOiBQcm9taXNlPERvY3VtZW50IHwgdW5kZWZpbmVkPiB7XG4gICAgY29uc3QgZnVsbFVybCA9IGJ1aWxkRnVsbFVybChzZWN0aW9uSWQsIHVybClcblxuICAgIHJldHVybiB0aGlzLmdldFNlY3Rpb25Eb21CeVVybChmdWxsVXJsLCBzZWN0aW9uSWQsIHVzZUNhY2hlKVxuICB9XG5cbiAgLyoqXG4gICAqIFByZS1mZXRjaGVzIGEgVVJMIGFuZCBzdG9yZXMgaXQgaW4gY2FjaGUuXG4gICAqIFVzZWZ1bCBmb3IgaG92ZXIgc3RhdGVzIG9uIGZpbHRlcnMuXG4gICAqL1xuICBwcmVmZXRjaChzZWN0aW9uSWQ6IHN0cmluZywgdXJsOiBVUkwpIHtcbiAgICBjb25zdCBmdWxsVXJsID0gYnVpbGRGdWxsVXJsKHNlY3Rpb25JZCwgdXJsKVxuXG4gICAgaWYgKHRoaXMuI2NhY2hlLmhhcyhmdWxsVXJsKSB8fCB0aGlzLiNwZW5kaW5nLmhhcyhmdWxsVXJsKSkgcmV0dXJuXG5cbiAgICB0aGlzLiNmZXRjaChmdWxsVXJsLCB0cnVlKS5jYXRjaCgoKSA9PiB7fSlcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc2VjdGlvblJlbmRlclNlcnZpY2UgPSBuZXcgU2VjdGlvblJlbmRlclNlcnZpY2UoKVxuIiwiZXhwb3J0IGNvbnN0IGZvcm1hdFRhYmxlID0gKHRhYmxlPzogSFRNTFRhYmxlRWxlbWVudCk6IHZvaWQgPT4ge1xuICBpZiAoIXRhYmxlIHx8ICEodGFibGUgaW5zdGFuY2VvZiBIVE1MVGFibGVFbGVtZW50KSkgcmV0dXJuXG4gIFxuICBjb25zdCB3cmFwcGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2JylcbiAgd3JhcHBlci5jbGFzc0xpc3QuYWRkKCdydGUtdGFibGUtd3JhcHBlcicpXG5cbiAgY29uc3QgcGFyZW50ID0gdGFibGUucGFyZW50Tm9kZVxuICBcbiAgaWYgKHBhcmVudCkge1xuICAgIHBhcmVudC5pbnNlcnRCZWZvcmUod3JhcHBlciwgdGFibGUpXG4gICAgd3JhcHBlci5hcHBlbmRDaGlsZCh0YWJsZSlcbiAgfVxufSIsImltcG9ydCB0eXBlIHsgQnJlYWtwb2ludENoYW5nZUV2ZW50IH0gZnJvbSAnQC9jb3JlL2JyZWFrcG9pbnRzQ29udHJvbGxlcidcbmltcG9ydCB0eXBlIHsgQ2FydEFQSUV2ZW50IH0gZnJvbSAnQC9jb3JlL2NhcnRBUEknXG5pbXBvcnQgeyBpc09iamVjdCwgaXNUaGVtZUVkaXRvciB9IGZyb20gJ0AvY29yZS91dGlscydcbmltcG9ydCB7IFRoZW1lRWRpdG9yQmxvY2tEZXNlbGVjdEV2ZW50LCBUaGVtZUVkaXRvckJsb2NrU2VsZWN0RXZlbnQgfSBmcm9tICdAL3R5cGVzL3Nob3BpZnknO1xuXG5jb25zdCBUSEVNRV9FRElUT1JfQkxPQ0tfQVRUUiA9ICdkYXRhLXNob3BpZnktZWRpdG9yLWJsb2NrJ1xuXG5leHBvcnQgaW50ZXJmYWNlIEJhc2VDb21wb25lbnRPcHRpb25zIHtcbiAgd2F0Y2hSZXNpemU/OiBib29sZWFuXG4gIHdhdGNoQnJlYWtwb2ludD86IGJvb2xlYW5cbiAgd2F0Y2hTY3JvbGw/OiBib29sZWFuXG4gIHdhdGNoQ2FydFVwZGF0ZT86IGJvb2xlYW5cbiAgd2F0Y2hJbnRlcnNlY3Rpb24/OiBib29sZWFuXG4gIGludGVyc2VjdGlvbk9wdGlvbnM/OiBJbnRlcnNlY3Rpb25PYnNlcnZlckluaXRcbn1cblxudHlwZSBCYXNlQ29tcG9uZW50U2V0dGluZ3MgPSBSZXF1aXJlZDxCYXNlQ29tcG9uZW50T3B0aW9ucz5cblxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgQmFzZUNvbXBvbmVudCB7XG4gICNzZXR0aW5nczogQmFzZUNvbXBvbmVudFNldHRpbmdzO1xuICAjcmVzaXplT2JzZXJ2ZXI6IFJlc2l6ZU9ic2VydmVyIHwgbnVsbDtcbiAgI2ludGVyc2VjdGlvbk9ic2VydmVyOiBJbnRlcnNlY3Rpb25PYnNlcnZlciB8IG51bGw7XG5cbiAgZWw6IEhUTUxFbGVtZW50O1xuICB0eXBlOiBzdHJpbmc7XG5cbiAgc3RhdGljIFRZUEU6IHN0cmluZyA9ICdiYXNlJ1xuXG4gIHN0YXRpYyBnZXQgU0VMRUNUT1IoKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYFtkYXRhLWNvbXBvbmVudD1cIiR7dGhpcy5UWVBFfVwiXWBcbiAgfVxuXG4gIGNvbnN0cnVjdG9yKGVsOiBIVE1MRWxlbWVudCwgb3B0aW9uczogQmFzZUNvbXBvbmVudE9wdGlvbnMgPSB7fSkge1xuICAgIHRoaXMuI3NldHRpbmdzID0ge1xuICAgICAgd2F0Y2hSZXNpemU6IGZhbHNlLFxuICAgICAgd2F0Y2hCcmVha3BvaW50OiBmYWxzZSxcbiAgICAgIHdhdGNoU2Nyb2xsOiBmYWxzZSxcbiAgICAgIHdhdGNoQ2FydFVwZGF0ZTogZmFsc2UsXG4gICAgICB3YXRjaEludGVyc2VjdGlvbjogZmFsc2UsXG4gICAgICBpbnRlcnNlY3Rpb25PcHRpb25zOiB7XG4gICAgICAgIHJvb3RNYXJnaW46ICcwcHgnLFxuICAgICAgICB0aHJlc2hvbGQ6IDAuMDEsICAgICAgICBcbiAgICAgIH0sXG5cbiAgICAgIC4uLm9wdGlvbnNcbiAgICB9XG5cbiAgICB0aGlzLiNyZXNpemVPYnNlcnZlciA9IG51bGxcbiAgICB0aGlzLiNpbnRlcnNlY3Rpb25PYnNlcnZlciA9IG51bGwgICAgXG4gICAgXG4gICAgdGhpcy5lbCA9IGVsXG4gICAgdGhpcy50eXBlID0gKHRoaXMuY29uc3RydWN0b3IgYXMgdHlwZW9mIEJhc2VDb21wb25lbnQpLlRZUEVcblxuICAgIHRoaXMudmFsaWRhdGVEb20odGhpcy5lbClcblxuICAgIGlmICh0aGlzLnR5cGUgPT09ICdiYXNlJykge1xuICAgICAgY29uc29sZS53YXJuKCdCYXNlQ29tcG9uZW50IHNob3VsZCBub3QgYmUgdXNlZCBkaXJlY3RseScpXG4gICAgfVxuXG4gICAgdGhpcy5vblJlc2l6ZSA9IHRoaXMub25SZXNpemUuYmluZCh0aGlzKVxuICAgIHRoaXMub25JbnRlcnNlY3Rpb24gPSB0aGlzLm9uSW50ZXJzZWN0aW9uLmJpbmQodGhpcylcbiAgICB0aGlzLm9uQnJlYWtwb2ludENoYW5nZSA9IHRoaXMub25CcmVha3BvaW50Q2hhbmdlLmJpbmQodGhpcylcbiAgICB0aGlzLm9uU2Nyb2xsID0gdGhpcy5vblNjcm9sbC5iaW5kKHRoaXMpXG4gICAgdGhpcy5vbkNhcnRVcGRhdGUgPSB0aGlzLm9uQ2FydFVwZGF0ZS5iaW5kKHRoaXMpXG4gICAgdGhpcy5vblNlbGZCbG9ja1NlbGVjdCA9IHRoaXMub25TZWxmQmxvY2tTZWxlY3QuYmluZCh0aGlzKVxuICAgIHRoaXMub25TZWxmQmxvY2tEZXNlbGVjdCA9IHRoaXMub25TZWxmQmxvY2tEZXNlbGVjdC5iaW5kKHRoaXMpXG5cbiAgICBpZiAodGhpcy4jc2V0dGluZ3Mud2F0Y2hSZXNpemUpIHtcbiAgICAgIHRoaXMuI3Jlc2l6ZU9ic2VydmVyID0gbmV3IFJlc2l6ZU9ic2VydmVyKChlbnRyaWVzKSA9PiB0aGlzLm9uUmVzaXplKGVudHJpZXMpKVxuICAgICAgdGhpcy4jcmVzaXplT2JzZXJ2ZXIub2JzZXJ2ZSh0aGlzLmVsKVxuICAgIH1cblxuICAgIGlmICh0aGlzLiNzZXR0aW5ncy53YXRjaEludGVyc2VjdGlvbikge1xuICAgICAgdGhpcy4jaW50ZXJzZWN0aW9uT2JzZXJ2ZXIgPSBuZXcgSW50ZXJzZWN0aW9uT2JzZXJ2ZXIodGhpcy5vbkludGVyc2VjdGlvbiwgdGhpcy4jc2V0dGluZ3MuaW50ZXJzZWN0aW9uT3B0aW9ucylcbiAgICAgIHRoaXMuI2ludGVyc2VjdGlvbk9ic2VydmVyLm9ic2VydmUodGhpcy5lbClcbiAgICB9ICAgIFxuXG4gICAgaWYgKHRoaXMuI3NldHRpbmdzLndhdGNoQnJlYWtwb2ludCkge1xuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JyZWFrcG9pbnQ6Y2hhbmdlJywgdGhpcy5vbkJyZWFrcG9pbnRDaGFuZ2UpXG4gICAgfVxuXG4gICAgaWYgKHRoaXMuI3NldHRpbmdzLndhdGNoU2Nyb2xsKSB7XG4gICAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignc2Nyb2xsJywgdGhpcy5vblNjcm9sbClcbiAgICB9XG5cbiAgICBpZiAodGhpcy4jc2V0dGluZ3Mud2F0Y2hDYXJ0VXBkYXRlKSB7XG4gICAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignY2FydDp1cGRhdGUnLCB0aGlzLm9uQ2FydFVwZGF0ZSlcbiAgICB9XG5cbiAgICBpZiAoaXNUaGVtZUVkaXRvcigpKSB7XG4gICAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignc2hvcGlmeTpibG9jazpzZWxlY3QnLCB0aGlzLiNvbkJsb2NrU2VsZWN0KVxuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Nob3BpZnk6YmxvY2s6ZGVzZWxlY3QnLCB0aGlzLiNvbkJsb2NrRGVzZWxlY3QpXG4gICAgfVxuICB9XG5cbiAgZGVzdHJveSgpIHtcbiAgICB0aGlzLm9uRGVzdHJveSgpIC8vIHN1YmNsYXNzIGNsZWFudXAgcnVucyBmaXJzdFxuXG4gICAgaWYgKHRoaXMuI3Jlc2l6ZU9ic2VydmVyKSB7XG4gICAgICB0aGlzLiNyZXNpemVPYnNlcnZlci5kaXNjb25uZWN0KClcbiAgICAgIHRoaXMuI3Jlc2l6ZU9ic2VydmVyID0gbnVsbFxuICAgIH1cblxuICAgIGlmICh0aGlzLiNpbnRlcnNlY3Rpb25PYnNlcnZlcikge1xuICAgICAgdGhpcy5raWxsSW50ZXJzZWN0aW9uT2JzZXJ2ZXIoKVxuICAgIH1cblxuICAgIGlmICh0aGlzLiNzZXR0aW5ncy53YXRjaEJyZWFrcG9pbnQpIHtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdicmVha3BvaW50OmNoYW5nZScsIHRoaXMub25CcmVha3BvaW50Q2hhbmdlKVxuICAgIH1cblxuICAgIGlmICh0aGlzLiNzZXR0aW5ncy53YXRjaFNjcm9sbCkge1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Njcm9sbCcsIHRoaXMub25TY3JvbGwpXG4gICAgfVxuXG4gICAgaWYgKHRoaXMuI3NldHRpbmdzLndhdGNoQ2FydFVwZGF0ZSkge1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NhcnQ6dXBkYXRlJywgdGhpcy5vbkNhcnRVcGRhdGUpXG4gICAgfVxuXG4gICAgaWYgKGlzVGhlbWVFZGl0b3IoKSkge1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Nob3BpZnk6YmxvY2s6c2VsZWN0JywgdGhpcy4jb25CbG9ja1NlbGVjdClcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdzaG9waWZ5OmJsb2NrOmRlc2VsZWN0JywgdGhpcy4jb25CbG9ja0Rlc2VsZWN0KVxuICAgIH1cblxuICAgIGRvQ29tcG9uZW50Q2xlYW51cCh0aGlzKVxuICB9XG5cbiAgZ2V0IGRhdGFzZXQoKTogRE9NU3RyaW5nTWFwIHtcbiAgICByZXR1cm4gdGhpcy5lbC5kYXRhc2V0XG4gIH1cblxuICBnZXQgaXNBcmlhSGlkZGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmVsLmdldEF0dHJpYnV0ZSgnYXJpYS1oaWRkZW4nKSA9PT0gJ3RydWUnXG4gIH1cblxuICBnZXQgYXJpYUNvbnRyb2xFbGVtZW50cygpOiBIVE1MRWxlbWVudFtdIHtcbiAgICByZXR1cm4gWy4uLmRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoYFthcmlhLWNvbnRyb2xzPVwiJHt0aGlzLmVsLmlkfVwiXWApXSBhcyBIVE1MRWxlbWVudFtdXG4gIH1cblxuICAjb25CbG9ja1NlbGVjdCA9IChlOiBUaGVtZUVkaXRvckJsb2NrU2VsZWN0RXZlbnQpID0+IHtcbiAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZWwpIHtcbiAgICAgIHRoaXMub25TZWxmQmxvY2tTZWxlY3QoZSlcbiAgICB9XG4gICAgZWxzZSBpZiAodGhpcy5lbC5jb250YWlucyhlLnRhcmdldCBhcyBIVE1MRWxlbWVudCkpIHtcbiAgICAgIHRoaXMub25DaGlsZEJsb2NrU2VsZWN0KGUpXG4gICAgfVxuICB9XG5cbiAgI29uQmxvY2tEZXNlbGVjdCA9IChlOiBUaGVtZUVkaXRvckJsb2NrRGVzZWxlY3RFdmVudCkgPT4ge1xuICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5lbCkge1xuICAgICAgdGhpcy5vblNlbGZCbG9ja0Rlc2VsZWN0KGUpXG4gICAgfVxuICAgIGVsc2UgaWYgKHRoaXMuZWwuY29udGFpbnMoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpKSB7XG4gICAgICB0aGlzLm9uQ2hpbGRCbG9ja0Rlc2VsZWN0KGUpXG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFF1ZXJpZXMgZm9yIHRoZSBmaXJzdCBlbGVtZW50IG1hdGNoaW5nIHRoZSBnaXZlbiBzZWxlY3RvciB3aXRoaW4gdGhlIGNvbXBvbmVudCdzIGVsZW1lbnQsXG4gICAqIGV4Y2x1ZGluZyBlbGVtZW50cyB0aGF0IGJlbG9uZyB0byBuZXN0ZWQgY29tcG9uZW50cy5cbiAgICpcbiAgICogQHBhcmFtIHNlbGVjdG9yIC0gVGhlIENTUyBzZWxlY3RvciB0byBxdWVyeSBmb3IgYW4gZWxlbWVudC5cbiAgICogQHBhcmFtIGRvbSAtIFRoZSBET00gZWxlbWVudCB0byBxdWVyeSB3aXRoaW4uICBEZWZhdWx0cyB0byB0aGUgY29tcG9uZW50J3MgZWxlbWVudC5cbiAgICogQHJldHVybnMgVGhlIGZpcnN0IG1hdGNoaW5nIGVsZW1lbnQgd2l0aGluIHRoZSBjb21wb25lbnQncyBzY29wZSwgbmFycm93ZWQgdG8gVCwgb3IgbnVsbCBpZiBubyBtYXRjaCBpcyBmb3VuZC5cbiAgICovXG4gIHFzPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihzZWxlY3Rvcjogc3RyaW5nLCBkb206IEhUTUxFbGVtZW50ID0gdGhpcy5lbCk6IFQgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5xc2E8VD4oc2VsZWN0b3IsIGRvbSlbMF0gPz8gbnVsbFxuICB9XG5cbiAgLyoqXG4gICAqIFF1ZXJpZXMgZm9yIHRoZSBmaXJzdCBlbGVtZW50IG1hdGNoaW5nIHRoZSBnaXZlbiBzZWxlY3RvciB3aXRoaW4gdGhlIGNvbXBvbmVudCdzIGVsZW1lbnQsXG4gICAqIHRocm93aW5nIGlmIG5vIG1hdGNoIGlzIGZvdW5kLiBVc2UgZm9yIGVsZW1lbnRzIHRoZSBjb21wb25lbnQncyBvd24gdGVtcGxhdGUgcmVxdWlyZXMgdG8gZnVuY3Rpb24uXG4gICAqXG4gICAqIEBwYXJhbSBzZWxlY3RvciAtIFRoZSBDU1Mgc2VsZWN0b3IgdG8gcXVlcnkgZm9yIGFuIGVsZW1lbnQuXG4gICAqIEBwYXJhbSBkb20gLSBUaGUgRE9NIGVsZW1lbnQgdG8gcXVlcnkgd2l0aGluLiBEZWZhdWx0cyB0byB0aGUgY29tcG9uZW50J3MgZWxlbWVudC5cbiAgICogQHJldHVybnMgVGhlIGZpcnN0IG1hdGNoaW5nIGVsZW1lbnQsIG5hcnJvd2VkIHRvIFQuXG4gICAqL1xuICBxc1JlcXVpcmVkPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihzZWxlY3Rvcjogc3RyaW5nLCBkb206IEhUTUxFbGVtZW50ID0gdGhpcy5lbCk6IFQge1xuICAgIGNvbnN0IGVsID0gdGhpcy5xczxUPihzZWxlY3RvciwgZG9tKVxuXG4gICAgaWYgKCFlbCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKGBbJHt0aGlzLnR5cGV9XSBSZXF1aXJlZCBlbGVtZW50IG5vdCBmb3VuZDogXCIke3NlbGVjdG9yfVwiYClcbiAgICB9XG5cbiAgICByZXR1cm4gZWxcbiAgfVxuXG4gIC8qKlxuICAgKiBRdWVyaWVzIGZvciBhbGwgZWxlbWVudHMgbWF0Y2hpbmcgdGhlIGdpdmVuIHNlbGVjdG9yIHdpdGhpbiB0aGUgY29tcG9uZW50J3MgZWxlbWVudCxcbiAgICogZXhjbHVkaW5nIGVsZW1lbnRzIHRoYXQgYmVsb25nIHRvIG5lc3RlZCBjb21wb25lbnRzLlxuICAgKlxuICAgKiBAcGFyYW0gc2VsZWN0b3IgLSBUaGUgQ1NTIHNlbGVjdG9yIHRvIHF1ZXJ5IGZvciBlbGVtZW50c1xuICAgKiBAcGFyYW0gZG9tIC0gVGhlIERPTSBlbGVtZW50IHRvIHF1ZXJ5IHdpdGhpbi4gRGVmYXVsdHMgdG8gdGhlIGNvbXBvbmVudCdzIGVsZW1lbnRcbiAgICogQHJldHVybnMgQW4gYXJyYXkgb2YgbWF0Y2hpbmcgZWxlbWVudHMgd2l0aGluIHRoZSBjb21wb25lbnQncyBzY29wZSwgbmFycm93ZWQgdG8gVFxuICAgKlxuICAgKiBAZGVzY3JpcHRpb25cbiAgICogVGhpcyBtZXRob2QgZmlsdGVycyBvdXQgZWxlbWVudHMgdGhhdCBiZWxvbmcgdG8gbmVzdGVkIGNvbXBvbmVudHMgYnkgY2hlY2tpbmcgaWYgdGhlXG4gICAqIGNsb3Nlc3QgcGFyZW50IGNvbXBvbmVudCBpcyBlaXRoZXIgdGhlIHF1ZXJ5aW5nIGNvbXBvbmVudCBpdHNlbGYgb3IgbWF0Y2hlcyB0aGVcbiAgICogc2VsZWN0b3IgKHdoaWNoIHdvdWxkIG1ha2UgaXQgYSB0YXJnZXQgb2YgdGhlIHF1ZXJ5IHJhdGhlciB0aGFuIGEgY29udGFpbmVyIHRvIGV4Y2x1ZGUpLlxuICAgKi9cbiAgcXNhPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihzZWxlY3Rvcjogc3RyaW5nLCBkb206IEhUTUxFbGVtZW50ID0gdGhpcy5lbCk6IFRbXSB7XG4gICAgcmV0dXJuIEFycmF5LmZyb20oZG9tLnF1ZXJ5U2VsZWN0b3JBbGw8VD4oc2VsZWN0b3IpKS5maWx0ZXIoZWwgPT4ge1xuICAgICAgY29uc3QgY2xvc2VzdCA9IGVsLmNsb3Nlc3QoJ1tkYXRhLWNvbXBvbmVudF0nKVxuXG4gICAgICByZXR1cm4gIWNsb3Nlc3QgfHwgY2xvc2VzdC5pc1NhbWVOb2RlKHRoaXMuZWwpIHx8IGNsb3Nlc3QubWF0Y2hlcyhzZWxlY3RvcilcbiAgICB9KVxuICB9XG5cbiAgLy8gTWFrZSBzdXJlIHdlJ3JlIHdvcmtpbmcgd2l0aCBhIERPTSBlbGVtZW50IHRoYXQgbWF0Y2hlcyB0aGUgY29tcG9uZW50IHNlbGVjdG9yXG4gIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tZXhwbGljaXQtYW55XG4gIHZhbGlkYXRlRG9tKGRvbTogYW55KSB7XG4gICAgaWYgKGRvbSBpbnN0YW5jZW9mIEhUTUxFbGVtZW50ICYmIGRvbS5tYXRjaGVzKCh0aGlzLmNvbnN0cnVjdG9yIGFzIHR5cGVvZiBCYXNlQ29tcG9uZW50KS5TRUxFQ1RPUikpIHtcbiAgICAgIHJldHVybiB0cnVlXG4gICAgfVxuXG4gICAgY29uc29sZS53YXJuKGBbJHt0aGlzLnR5cGV9XSBJbnZhbGlkIERPTTogTXVzdCBiZSBhbiBFbGVtZW50IG1hdGNoaW5nIHRoZSBjb21wb25lbnQgc2VsZWN0b3JgKVxuICAgIHJldHVybiBmYWxzZVxuICB9XG5cbiAgLyoqXG4gICAqIENhbGxlZCBhdCB0aGUgc3RhcnQgb2YgZGVzdHJveSgpLiBPdmVycmlkZSBmb3IgY2xlYW51cCB0aGUgYmFzZSBjYW4ndCBoYW5kbGVcbiAgICogKG9ic2VydmVycywgR1NBUCB0aW1lbGluZXMsIHRoaXJkLXBhcnR5IGluc3RhbmNlcywgbGlzdGVuZXJzIG91dHNpZGUgdGhpcy5lbCkuXG4gICAqIE5vIHN1cGVyIGNhbGwgbmVlZGVkIHdoZW4gZXh0ZW5kaW5nIEJhc2VDb21wb25lbnQgZGlyZWN0bHkuXG4gICAqL1xuICBvbkRlc3Ryb3koKSB7XG4gICAgLy8gb3ZlcnJpZGUgaW4gc3ViY2xhc3NcbiAgfVxuXG4gIG9uUmVzaXplKGVudHJpZXM6IFJlc2l6ZU9ic2VydmVyRW50cnlbXSkge1xuICAgIC8vIG92ZXJyaWRlIGluIHN1YmNsYXNzXG4gIH1cblxuICBvbkludGVyc2VjdGlvbihlbnRyaWVzOiBJbnRlcnNlY3Rpb25PYnNlcnZlckVudHJ5W10pIHtcbiAgICAvLyBvdmVycmlkZSBpbiBzdWJjbGFzc1xuICB9ICBcblxuICBraWxsSW50ZXJzZWN0aW9uT2JzZXJ2ZXIoKSB7XG4gICAgLy8gT25seSBjYWxsIHRoaXMgZXh0ZXJuYWxseSBpZiB5b3Uga25vdyB3aGF0IHlvdSdyZSBkb2luZ1xuICAgIC8vIGUuZy4geW91IHdhbnQgdG8gc3RvcCBvYnNlcnZpbmcgYW4gZWxlbWVudCBhbmQgZG9uJ3QgbmVlZCB0byByZS1vYnNlcnZlIGl0IGxhdGVyXG4gICAgdGhpcy4jaW50ZXJzZWN0aW9uT2JzZXJ2ZXI/LmRpc2Nvbm5lY3QoKVxuICAgIHRoaXMuI2ludGVyc2VjdGlvbk9ic2VydmVyID0gbnVsbFxuICB9XG5cbiAgb25CcmVha3BvaW50Q2hhbmdlKGU6IEJyZWFrcG9pbnRDaGFuZ2VFdmVudCkge1xuICAgIC8vIG92ZXJyaWRlIGluIHN1YmNsYXNzXG5cbiAgICAvLyBjb25zdCB7IGRldGFpbDogeyBicmVha3BvaW50LCBmcm9tQnJlYWtwb2ludCwgZGlyZWN0aW9uIH0gfSA9IGVcbiAgfVxuXG4gIG9uU2Nyb2xsKCkge1xuICAgIC8vIG92ZXJyaWRlIGluIHN1YmNsYXNzXG4gIH1cblxuICBvbkNhcnRVcGRhdGUoZTogQ2FydEFQSUV2ZW50KSB7XG4gICAgLy8gb3ZlcnJpZGUgaW4gc3ViY2xhc3NcbiAgfVxuXG4gIC8qKlxuICAgKiBDYWxsZWQgaWYgdGhpcyBjb21wb25lbnQncyBibG9jayBpcyBzZWxlY3RlZCBpbiB0aGUgdGhlbWUgZWRpdG9yXG4gICAqIEBwYXJhbSBlIC0gVGhlIGV2ZW50IG9iamVjdFxuICAgKi9cbiAgb25TZWxmQmxvY2tTZWxlY3QoZTogVGhlbWVFZGl0b3JCbG9ja1NlbGVjdEV2ZW50KSB7XG4gICAgLy8gb3ZlcnJpZGUgaW4gc3ViY2xhc3NcblxuICB9XG5cbiAgLyoqXG4gICAqIENhbGxlZCBpZiB0aGlzIGNvbXBvbmVudCdzIGJsb2NrIGlzIGRlc2VsZWN0ZWQgaW4gdGhlIHRoZW1lIGVkaXRvclxuICAgKiBAcGFyYW0gZSAtIFRoZSBldmVudCBvYmplY3RcbiAgICovXG4gIG9uU2VsZkJsb2NrRGVzZWxlY3QoZTogVGhlbWVFZGl0b3JCbG9ja0Rlc2VsZWN0RXZlbnQpIHtcbiAgICAvLyBvdmVycmlkZSBpbiBzdWJjbGFzc1xuICB9XG5cbiAgLyoqXG4gICAqIENhbGxlZCBpZiB0aGlzIGNvbXBvbmVudCBjb250YWlucyBhIGJsb2NrIHRoYXQgaXMgc2VsZWN0ZWQgaW4gdGhlIHRoZW1lIGVkaXRvclxuICAgKiBAcGFyYW0gZSAtIFRoZSBldmVudCBvYmplY3RcbiAgICovXG4gIG9uQ2hpbGRCbG9ja1NlbGVjdChlOiBUaGVtZUVkaXRvckJsb2NrU2VsZWN0RXZlbnQpIHtcbiAgICAvLyBvdmVycmlkZSBpbiBzdWJjbGFzc1xuICB9XG5cbiAgLyoqXG4gICAqIENhbGxlZCBpZiB0aGlzIGNvbXBvbmVudCBjb250YWlucyBhIGJsb2NrIHRoYXQgaXMgZGVzZWxlY3RlZCBpbiB0aGUgdGhlbWUgZWRpdG9yXG4gICAqIEBwYXJhbSBlIC0gVGhlIGV2ZW50IG9iamVjdFxuICAgKi9cbiAgb25DaGlsZEJsb2NrRGVzZWxlY3QoZTogVGhlbWVFZGl0b3JCbG9ja0Rlc2VsZWN0RXZlbnQpIHtcbiAgICAvLyBvdmVycmlkZSBpbiBzdWJjbGFzc1xuICB9ICBcbn1cblxuLyoqXG4gKiBcbiAqIENhbGxzICdkZXN0cm95JyBvbiBhbnkgY29tcG9uZW50cyB0aGF0IGV4aXN0cyBhcyBpbnN0YW5jZSB2YXJpYWJsZXMgb3IgaW5zaWRlIGFycmF5IGluc3RhbmNlIHZhcmlhYmxlc1xuICogSW5zcGlyYXRpb24gZnJvbSBodHRwczovL2dpdGh1Yi5jb20vdHdicy9ib290c3RyYXAvYmxvYi9tYWluL2pzL3NyYy9iYXNlLWNvbXBvbmVudC5qcyNMMzlcbiAqIFxuICogQHBhcmFtIGluc3RhbmNlIC0gVGhlIGluc3RhbmNlIHRvIGNsZWFuIHVwXG4gKi9cbi8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tZXhwbGljaXQtYW55XG5leHBvcnQgY29uc3QgZG9Db21wb25lbnRDbGVhbnVwID0gKGluc3RhbmNlOiBhbnkpID0+IHtcbiAgaWYgKCFpc09iamVjdChpbnN0YW5jZSkpIHtcbiAgICByZXR1cm5cbiAgfVxuXG4gIE9iamVjdC52YWx1ZXMoaW5zdGFuY2UpLmZvckVhY2godmFsdWUgPT4ge1xuICAgIGlmICh2YWx1ZSBpbnN0YW5jZW9mIEJhc2VDb21wb25lbnQpIHtcbiAgICAgIHZhbHVlLmRlc3Ryb3koKSAvLyBjb25zb2xlLmxvZygnY2FsbGluZyBkZXN0cm95IG9uJywgdmFsdWUpXG4gICAgfVxuICAgIGVsc2UgaWYgKEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgICB2YWx1ZS5mb3JFYWNoKGl0ZW0gPT4geyAvLyBjb25zb2xlLmxvZygnZm91bmQgYW4gYXJyYXkgPT4gJywgdmFsdWUpXG4gICAgICAgIGlmIChpdGVtIGluc3RhbmNlb2YgQmFzZUNvbXBvbmVudCkge1xuICAgICAgICAgIGl0ZW0uZGVzdHJveSgpXG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgfVxuICB9KVxufVxuIiwiZXhwb3J0IGZ1bmN0aW9uIHByZWZlcnNSZWR1Y2VkTW90aW9uKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gd2luZG93Lm1hdGNoTWVkaWEoJyhwcmVmZXJzLXJlZHVjZWQtbW90aW9uOiByZWR1Y2UpJykubWF0Y2hlc1xufVxuXG5mdW5jdGlvbiBzZXRPclJlbW92ZUF0dHIoZWw6IEhUTUxFbGVtZW50LCBhdHRyOiBzdHJpbmcsIHZhbHVlPzogc3RyaW5nKTogdm9pZCB7XG4gIHZhbHVlICE9PSB1bmRlZmluZWQgPyBlbC5zZXRBdHRyaWJ1dGUoYXR0ciwgdmFsdWUpIDogZWwucmVtb3ZlQXR0cmlidXRlKGF0dHIpXG59XG5cbmNvbnN0IEFyaWFGbGFnQXR0cmlidXRlcyA9IFsnYXJpYS1oaWRkZW4nLCAnYXJpYS1tb2RhbCcsICdhcmlhLWRpc2FibGVkJywgJ2FyaWEtYnVzeSddIGFzIGNvbnN0XG50eXBlIEFyaWFGbGFnQXR0cmlidXRlID0gdHlwZW9mIEFyaWFGbGFnQXR0cmlidXRlc1tudW1iZXJdXG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRBcmlhRmxhZyhlbDogSFRNTEVsZW1lbnQsIGF0dHI6IEFyaWFGbGFnQXR0cmlidXRlLCB2YWx1ZTogYm9vbGVhbik6IHZvaWQge1xuICBzZXRPclJlbW92ZUF0dHIoZWwsIGF0dHIsIHZhbHVlID8gJ3RydWUnIDogdW5kZWZpbmVkKVxufVxuXG4vLyBGb3IgYXR0cmlidXRlcyB3aGVyZSBhYnNlbnQgPSBcImRvZXNuJ3QgYXBwbHlcIiDigJQgYWx3YXlzIHNldHMgXCJ0cnVlXCIgb3IgXCJmYWxzZVwiXG5jb25zdCBBcmlhU3RhdGVBdHRyaWJ1dGVzID0gWydhcmlhLWV4cGFuZGVkJywgJ2FyaWEtc2VsZWN0ZWQnLCAnYXJpYS1jaGVja2VkJywgJ2FyaWEtcHJlc3NlZCcsICdhcmlhLWludmFsaWQnXSBhcyBjb25zdFxudHlwZSBBcmlhU3RhdGVBdHRyaWJ1dGUgPSB0eXBlb2YgQXJpYVN0YXRlQXR0cmlidXRlc1tudW1iZXJdXG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRBcmlhU3RhdGUoZWw6IEhUTUxFbGVtZW50LCBhdHRyOiBBcmlhU3RhdGVBdHRyaWJ1dGUsIHZhbHVlOiBib29sZWFuKTogdm9pZCB7XG4gIGVsLnNldEF0dHJpYnV0ZShhdHRyLCB2YWx1ZSA/ICd0cnVlJyA6ICdmYWxzZScpXG59XG5cbmNvbnN0IEFyaWFDdXJyZW50VmFsdWVzID0gWydwYWdlJywgJ3N0ZXAnLCAnbG9jYXRpb24nLCAnZGF0ZScsICd0aW1lJywgJ3RydWUnXSBhcyBjb25zdFxudHlwZSBBcmlhQ3VycmVudFZhbHVlID0gdHlwZW9mIEFyaWFDdXJyZW50VmFsdWVzW251bWJlcl1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldEFyaWFDdXJyZW50KGVsOiBIVE1MRWxlbWVudCwgdmFsdWU/OiBBcmlhQ3VycmVudFZhbHVlKTogdm9pZCB7XG4gIHNldE9yUmVtb3ZlQXR0cihlbCwgJ2FyaWEtY3VycmVudCcsIHZhbHVlKVxufVxuXG5pbnRlcmZhY2UgRGlzbWlzc2libGUge1xuICBpc09wZW46IGJvb2xlYW5cbiAgY2xvc2U6ICgpID0+IHZvaWRcbn1cblxuLyoqXG4gKiBDbG9zZXMgYSBkaWFsb2ctbGlrZSBjb21wb25lbnQgb24gRXNjYXBlLlxuICogRm9jdXMgaXMgcmV0dXJuZWQgdG8gdGhlIG9wZW5lciBieSB0aGUgY29tcG9uZW50J3MgRm9jdXNUcmFwXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjbG9zZU9uRXNjYXBlKGU6IEtleWJvYXJkRXZlbnQsIGNvbXBvbmVudDogRGlzbWlzc2libGUpOiB2b2lkIHtcbiAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiBjb21wb25lbnQuaXNPcGVuKSBjb21wb25lbnQuY2xvc2UoKVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0TGlua0FyaWFDdXJyZW50KGxpbms6IEhUTUxBbmNob3JFbGVtZW50LCBjdXJyZW50UGF0aDogc3RyaW5nKTogdm9pZCB7XG4gIGlmICghKGxpbmsgaW5zdGFuY2VvZiBIVE1MQW5jaG9yRWxlbWVudCkpIHtcbiAgICBjb25zb2xlLndhcm4oJ0ludmFsaWQgbGluayBlbGVtZW50IHByb3ZpZGVkLicpXG4gICAgcmV0dXJuXG4gIH1cblxuICBpZiAodHlwZW9mIGN1cnJlbnRQYXRoICE9PSAnc3RyaW5nJykge1xuICAgIGNvbnNvbGUud2FybignQ3VycmVudCBwYXRoIG11c3QgYmUgYSBzdHJpbmcuJylcbiAgICByZXR1cm5cbiAgfVxuXG4gIGlmICghbGluay5ocmVmKSByZXR1cm5cblxuICBzZXRBcmlhQ3VycmVudChsaW5rLCBsaW5rLnBhdGhuYW1lID09PSBjdXJyZW50UGF0aCA/ICdwYWdlJyA6IHVuZGVmaW5lZClcbn1cbiIsImltcG9ydCB7IHByZWZlcnNSZWR1Y2VkTW90aW9uIH0gZnJvbSAnQC9jb3JlL3V0aWxzL2ExMXknXG5pbXBvcnQgeyBnZXRBcHBTdHJpbmcgfSBmcm9tICdAL2NvcmUvdXRpbHMvc3RyaW5nJ1xuaW1wb3J0IEJhc2VDb21wb25lbnQgZnJvbSAnQC9jb21wb25lbnRzL2Jhc2UnXG5cbmNvbnN0IGNsYXNzZXMgPSB7XG4gIGlzUmVhZHk6ICdpcy1yZWFkeScsXG4gIHRvZ2dsZTogJ2dyYXBoaWMtY292ZXItdmlkZW8tdG9nZ2xlJ1xufVxuXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBHcmFwaGljQ292ZXJWaWRlbyBleHRlbmRzIEJhc2VDb21wb25lbnQge1xuICBzdGF0aWMgVFlQRSA9ICdncmFwaGljLWNvdmVyLXZpZGVvJ1xuXG4gICNhdXRvUGxheUVuYWJsZWQ6IGJvb2xlYW4gLy8gRG91YmxlcyBhcyB1c2VyIGludGVudCAtIGZhbHNlIGFmdGVyIHRoZSB1c2VyIHBhdXNlcywgc28gc2Nyb2xsaW5nIGJhY2sgaW50byB2aWV3IHdvbid0IHJlc3VtZVxuICAjdmlkZW86IEhUTUxWaWRlb0VsZW1lbnQgfCBudWxsXG4gICNpblZpZXc6IGJvb2xlYW5cbiAgI3RvZ2dsZUJ1dHRvbjogSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsXG5cbiAgY29uc3RydWN0b3IoZWw6IEhUTUxFbGVtZW50KSB7XG4gICAgc3VwZXIoZWwsIHtcbiAgICAgIHdhdGNoSW50ZXJzZWN0aW9uOiB0cnVlLFxuICAgICAgaW50ZXJzZWN0aW9uT3B0aW9uczoge1xuICAgICAgICByb290TWFyZ2luOiAnNTBweCAwcHggNTBweCAwcHgnLFxuICAgICAgfVxuICAgIH0pXG5cbiAgICB0aGlzLiNhdXRvUGxheUVuYWJsZWQgPSBwcmVmZXJzUmVkdWNlZE1vdGlvbigpID8gZmFsc2UgOiB0cnVlXG5cbiAgICB0aGlzLiN2aWRlbyA9IHRoaXMucXM8SFRNTFZpZGVvRWxlbWVudD4oJ3ZpZGVvJylcbiAgICB0aGlzLiNpblZpZXcgPSBmYWxzZVxuICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbiA9IG51bGxcblxuICAgIGlmICghdGhpcy4jdmlkZW8pIHtcbiAgICAgIGNvbnNvbGUud2FybignTm8gdmlkZW8gZm91bmQnKVxuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgLy8gVGhlIGxpcXVpZCByZW5kZXJzIHRoZSBhdXRvcGxheSBhdHRyaWJ1dGUsIHdoaWNoIHdvdWxkIGlnbm9yZSByZWR1Y2VkIG1vdGlvblxuICAgIGlmICghdGhpcy4jYXV0b1BsYXlFbmFibGVkKSB7XG4gICAgICB0aGlzLiN2aWRlby5hdXRvcGxheSA9IGZhbHNlXG4gICAgICB0aGlzLiN2aWRlby5wYXVzZSgpXG4gICAgfVxuXG4gICAgdGhpcy4jdG9nZ2xlQnV0dG9uID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJylcbiAgICB0aGlzLiN0b2dnbGVCdXR0b24udHlwZSA9ICdidXR0b24nXG4gICAgdGhpcy4jdG9nZ2xlQnV0dG9uLmNsYXNzTmFtZSA9IGNsYXNzZXMudG9nZ2xlXG4gICAgdGhpcy4jdG9nZ2xlQnV0dG9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdGhpcy4jb25Ub2dnbGVDbGljay5iaW5kKHRoaXMpKVxuXG4gICAgLy8gTGlua3MgYW5kIGJ1dHRvbnMgYXJlIGludGVyYWN0aXZlIGVsZW1lbnRzLCBhbmQgYSBidXR0b24gY2FuJ3QgYmUgbmVzdGVkIGluc2lkZSBvbmUuXG4gICAgLy8gSWYgdGhlIGNvbXBvbmVudCBpcyB3cmFwcGVkIGluIG9uZSwgcGxhY2UgdGhlIGJ1dHRvbiBhZnRlciB0aGF0IHdyYXBwZXIgaW5zdGVhZFxuICAgIGNvbnN0IGludGVyYWN0aXZlQW5jZXN0b3IgPSB0aGlzLmVsLmNsb3Nlc3QoJ2EsIGJ1dHRvbicpXG5cbiAgICBpZiAoaW50ZXJhY3RpdmVBbmNlc3Rvcikge1xuICAgICAgaW50ZXJhY3RpdmVBbmNlc3Rvci5hZnRlcih0aGlzLiN0b2dnbGVCdXR0b24pXG4gICAgfVxuICAgIGVsc2Uge1xuICAgICAgdGhpcy5lbC5hZnRlcih0aGlzLiN0b2dnbGVCdXR0b24pXG4gICAgfVxuXG4gICAgdGhpcy4jdXBkYXRlVG9nZ2xlQnV0dG9uKClcblxuICAgIHRoaXMuI3ZpZGVvLmFkZEV2ZW50TGlzdGVuZXIoJ2NhbnBsYXknLCB0aGlzLiNvbkNhblBsYXkuYmluZCh0aGlzKSlcbiAgICB0aGlzLiN2aWRlby5hZGRFdmVudExpc3RlbmVyKCdwbGF5JywgdGhpcy4jb25QbGF5LmJpbmQodGhpcykpXG4gICAgdGhpcy4jdmlkZW8uYWRkRXZlbnRMaXN0ZW5lcigncGxheWluZycsIHRoaXMuI29uUGxheS5iaW5kKHRoaXMpKVxuICAgIHRoaXMuI3ZpZGVvLmFkZEV2ZW50TGlzdGVuZXIoJ3BhdXNlJywgdGhpcy4jb25QYXVzZS5iaW5kKHRoaXMpKVxuICAgIHRoaXMuI3ZpZGVvLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgdGhpcy4jb25FcnJvci5iaW5kKHRoaXMpKVxuICB9XG5cbiAgb25EZXN0cm95KCkge1xuICAgIC8vIEJ1dHRvbiBsaXZlcyBvdXRzaWRlIHRoaXMuZWwsIHNvIGl0IGlzbid0IHJlbW92ZWQgd2l0aCB0aGUgY29tcG9uZW50XG4gICAgdGhpcy4jdG9nZ2xlQnV0dG9uPy5yZW1vdmUoKVxuICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbiA9IG51bGxcbiAgfSAgXG5cbiAgZ2V0ICNpc1BsYXlpbmcoKSB7XG4gICAgcmV0dXJuIHRoaXMuI3ZpZGVvICYmICF0aGlzLiN2aWRlby5wYXVzZWRcbiAgfVxuXG4gIC8vIFRleHQgZGVzY3JpYmVzIHdoYXQgcHJlc3Npbmcgd2lsbCBkbyAobWVkaWEgcGxheWVyIGNvbnZlbnRpb24pXG4gICN1cGRhdGVUb2dnbGVCdXR0b24oKSB7XG4gICAgaWYgKCF0aGlzLiN0b2dnbGVCdXR0b24pIHJldHVyblxuXG4gICAgaWYgKHRoaXMuI2lzUGxheWluZykge1xuICAgICAgdGhpcy4jdG9nZ2xlQnV0dG9uLnRleHRDb250ZW50ID0gZ2V0QXBwU3RyaW5nKCdwYXVzZVZpZGVvJywgJ1BhdXNlIHZpZGVvJylcbiAgICB9XG4gICAgZWxzZSB7XG4gICAgICB0aGlzLiN0b2dnbGVCdXR0b24udGV4dENvbnRlbnQgPSBnZXRBcHBTdHJpbmcoJ3BsYXlWaWRlbycsICdQbGF5IHZpZGVvJylcbiAgICB9XG4gIH1cblxuICBhc3luYyAjYXR0ZW1wdFBsYXkoKSB7XG4gICAgaWYgKCF0aGlzLiN2aWRlbykgcmV0dXJuXG5cbiAgICBpZiAodGhpcy4jaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLiNvblBsYXkoKVxuXG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy4jdmlkZW8ucGxheSgpXG5cbiAgICAgIGlmICghdGhpcy4jaXNQbGF5aW5nKSB7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcignQXV0b3BsYXkgcmVzb2x2ZWQgYnV0IG5vdCBhZHZhbmNpbmcgKGxpa2VseSBibG9ja2VkKScpXG4gICAgICB9XG4gICAgfVxuICAgIGNhdGNoIChlOiB1bmtub3duKSB7XG4gICAgICBjb25zb2xlLndhcm4oJ0F1dG9wbGF5IGJsb2NrZWQgb3IgZmFpbGVkOicsIGUpXG4gICAgfVxuICB9XG5cbiAgI29uVG9nZ2xlQ2xpY2soKSB7XG4gICAgaWYgKCF0aGlzLiN2aWRlbykgcmV0dXJuXG5cbiAgICBpZiAodGhpcy4jaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLiNhdXRvUGxheUVuYWJsZWQgPSBmYWxzZVxuICAgICAgdGhpcy4jdmlkZW8ucGF1c2UoKVxuICAgIH1cbiAgICBlbHNlIHtcbiAgICAgIHRoaXMuI2F1dG9QbGF5RW5hYmxlZCA9IHRydWVcbiAgICAgIHRoaXMuI2F0dGVtcHRQbGF5KClcbiAgICB9XG4gIH1cblxuICAjb25DYW5QbGF5KCkge1xuICAgIGlmICh0aGlzLiNpblZpZXcgJiYgIXRoaXMuI2lzUGxheWluZyAmJiB0aGlzLiNhdXRvUGxheUVuYWJsZWQpIHtcbiAgICAgIHRoaXMuI2F0dGVtcHRQbGF5KClcbiAgICB9XG4gIH1cblxuICAjb25QbGF5KCkge1xuICAgIGlmICghdGhpcy4jdmlkZW8pIHJldHVyblxuXG4gICAgdGhpcy4jdmlkZW8uY2xhc3NMaXN0LmFkZChjbGFzc2VzLmlzUmVhZHkpXG4gICAgdGhpcy4jdXBkYXRlVG9nZ2xlQnV0dG9uKClcbiAgfVxuXG4gICNvblBhdXNlKCkge1xuICAgIHRoaXMuI3VwZGF0ZVRvZ2dsZUJ1dHRvbigpXG4gIH1cblxuICAjb25FcnJvcihlOiBFcnJvckV2ZW50KSB7XG4gICAgaWYgKCF0aGlzLiN2aWRlbykgcmV0dXJuXG5cbiAgICBjb25zb2xlLndhcm4oJ1ZpZGVvIGVycm9yJywgZSlcbiAgICB0aGlzLiN2aWRlby5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnXG4gICAgdGhpcy4jdG9nZ2xlQnV0dG9uPy5yZW1vdmUoKVxuICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbiA9IG51bGxcbiAgfVxuXG4gIGFzeW5jICNvblZpc2liaWxpdHlDaGFuZ2UodmlzaWJsZSA9IGZhbHNlKSB7XG4gICAgaWYgKCF0aGlzLiN2aWRlbykgcmV0dXJuXG5cbiAgICB0aGlzLiNpblZpZXcgPSB2aXNpYmxlXG5cbiAgICBpZiAodGhpcy4jaW5WaWV3KSB7XG4gICAgICB0aGlzLiN2aWRlby5wcmVsb2FkID0gJ2F1dG8nXG4gICAgICBcbiAgICAgIGlmICghdGhpcy4jYXV0b1BsYXlFbmFibGVkKSByZXR1cm5cblxuICAgICAgYXdhaXQgdGhpcy4jYXR0ZW1wdFBsYXkoKVxuICAgIH1cbiAgICBlbHNlIHtcbiAgICAgIHRoaXMuI3ZpZGVvLnBhdXNlKClcbiAgICAgIHRoaXMuI3ZpZGVvLnByZWxvYWQgPSAnbWV0YWRhdGEnXG4gICAgfVxuICB9XG5cbiAgb25JbnRlcnNlY3Rpb24oZW50cmllczogSW50ZXJzZWN0aW9uT2JzZXJ2ZXJFbnRyeVtdKSB7XG4gICAgdGhpcy4jb25WaXNpYmlsaXR5Q2hhbmdlKGVudHJpZXNbMF0uaXNJbnRlcnNlY3RpbmcpXG4gIH1cbn1cbiIsImltcG9ydCB0eXBlIHtcbiAgVGhlbWVFZGl0b3JTZWN0aW9uVW5sb2FkRXZlbnQsXG4gIFRoZW1lRWRpdG9yU2VjdGlvblNlbGVjdEV2ZW50LFxuICBUaGVtZUVkaXRvclNlY3Rpb25EZXNlbGVjdEV2ZW50LFxuICBUaGVtZUVkaXRvclNlY3Rpb25SZW9yZGVyRXZlbnQsXG4gIFRoZW1lRWRpdG9yQmxvY2tTZWxlY3RFdmVudCxcbiAgVGhlbWVFZGl0b3JCbG9ja0Rlc2VsZWN0RXZlbnQsXG59IGZyb20gJ0AvdHlwZXMvc2hvcGlmeSdcblxuaW1wb3J0IHR5cGUge1xuICBUYXhpTmF2aWdhdGVPdXRFdmVudCxcbiAgVGF4aU5hdmlnYXRlSW5FdmVudCxcbiAgVGF4aU5hdmlnYXRlRW5kRXZlbnQsXG59IGZyb20gJ0AvdHlwZXMvdGF4aSdcblxuaW1wb3J0IHsgc2VjdGlvblJlbmRlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvc2VjdGlvblJlbmRlclNlcnZpY2UnXG5pbXBvcnQgeyBmb3JtYXRUYWJsZSB9IGZyb20gJ0AvY29yZS9ydGUnXG5cbmltcG9ydCB7IGRvQ29tcG9uZW50Q2xlYW51cCB9IGZyb20gJ0AvY29tcG9uZW50cy9iYXNlJ1xuXG4vLyBTdGFuZGFyZCBjb21wb25lbnRzXG5pbXBvcnQgR3JhcGhpY0NvdmVyVmlkZW8gZnJvbSAnQC9jb21wb25lbnRzL2dyYXBoaWNDb3ZlclZpZGVvJ1xuXG5leHBvcnQgaW50ZXJmYWNlIEJhc2VTZWN0aW9uT3B0aW9ucyB7XG4gIHdhdGNoSW50ZXJzZWN0aW9uPzogYm9vbGVhblxuICBpbnRlcnNlY3Rpb25PcHRpb25zPzogSW50ZXJzZWN0aW9uT2JzZXJ2ZXJJbml0XG4gIGNhY2hlT25Mb2FkPzogYm9vbGVhblxufVxuXG50eXBlIEJhc2VTZWN0aW9uU2V0dGluZ3MgPSBSZXF1aXJlZDxCYXNlU2VjdGlvbk9wdGlvbnM+XG5cbmV4cG9ydCBkZWZhdWx0IGNsYXNzIEJhc2VTZWN0aW9uIHtcbiAgc3RhdGljIFRZUEU6IHN0cmluZ1xuXG4gICNzZXR0aW5nczogQmFzZVNlY3Rpb25TZXR0aW5ncztcbiAgI2ludGVyc2VjdGlvbk9ic2VydmVyOiBJbnRlcnNlY3Rpb25PYnNlcnZlciB8IG51bGw7XG4gICNpc1VubG9hZGVkID0gZmFsc2VcblxuICB0eXBlOiBzdHJpbmdcbiAgY29udGFpbmVyOiBIVE1MRWxlbWVudFxuICBpZDogc3RyaW5nXG4gIHBhcmVudDogSFRNTEVsZW1lbnRcbiAgcGFyZW50SWQ6IHN0cmluZ1xuICBncmFwaGljQ292ZXJWaWRlb3M6IEdyYXBoaWNDb3ZlclZpZGVvW11cblxuICBjb25zdHJ1Y3Rvcihjb250YWluZXI6IEhUTUxFbGVtZW50LCBvcHRpb25zOiBCYXNlU2VjdGlvbk9wdGlvbnMgPSB7fSkge1xuICAgIHRoaXMuI3NldHRpbmdzID0ge1xuICAgICAgd2F0Y2hJbnRlcnNlY3Rpb246IGZhbHNlLFxuICAgICAgY2FjaGVPbkxvYWQ6IGZhbHNlLFxuICAgICAgaW50ZXJzZWN0aW9uT3B0aW9uczoge1xuICAgICAgICByb290TWFyZ2luOiAnMHB4JyxcbiAgICAgICAgdGhyZXNob2xkOiAwLjAxLCAgICAgICAgXG4gICAgICB9LFxuICAgICAgLi4ub3B0aW9uc1xuICAgIH1cblxuICAgIHRoaXMuI2ludGVyc2VjdGlvbk9ic2VydmVyID0gbnVsbFxuICAgIHRoaXMudHlwZSA9ICh0aGlzLmNvbnN0cnVjdG9yIGFzIHR5cGVvZiBCYXNlU2VjdGlvbikuVFlQRVxuXG4gICAgdGhpcy5jb250YWluZXIgPSBjb250YWluZXJcbiAgICB0aGlzLmlkID0gdGhpcy5kYXRhc2V0LnNlY3Rpb25JZCA/PyAnJ1xuXG4gICAgaWYgKCF0aGlzLmlkKSB7XG4gICAgICBjb25zb2xlLndhcm4oJ1NlY3Rpb24gSUQgbm90IGZvdW5kJywgdGhpcylcbiAgICB9ICAgIFxuXG4gICAgY29uc3QgcGFyZW50ID0gdGhpcy5jb250YWluZXIucGFyZW50RWxlbWVudFxuXG4gICAgaWYgKCFwYXJlbnQpIHsgXG4gICAgICB0aHJvdyBuZXcgRXJyb3IoYFske3RoaXMudHlwZX1dIFNlY3Rpb24gY29udGFpbmVyIGhhcyBubyBwYXJlbnQgZWxlbWVudGApXG4gICAgfVxuXG4gICAgdGhpcy5wYXJlbnQgPSBwYXJlbnRcbiAgICB0aGlzLnBhcmVudElkID0gdGhpcy5wYXJlbnQuaWRcblxuICAgIHRoaXMub25OYXZpZ2F0ZU91dCA9IHRoaXMub25OYXZpZ2F0ZU91dC5iaW5kKHRoaXMpXG4gICAgdGhpcy5vbk5hdmlnYXRlSW4gID0gdGhpcy5vbk5hdmlnYXRlSW4uYmluZCh0aGlzKVxuICAgIHRoaXMub25OYXZpZ2F0ZUVuZCA9IHRoaXMub25OYXZpZ2F0ZUVuZC5iaW5kKHRoaXMpXG4gICAgdGhpcy5vbkludGVyc2VjdGlvbiA9IHRoaXMub25JbnRlcnNlY3Rpb24uYmluZCh0aGlzKVxuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3RheGk6bmF2aWdhdGVPdXQnLCB0aGlzLm9uTmF2aWdhdGVPdXQpXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3RheGk6bmF2aWdhdGVJbicsIHRoaXMub25OYXZpZ2F0ZUluKVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd0YXhpOm5hdmlnYXRlRW5kJywgdGhpcy5vbk5hdmlnYXRlRW5kKVxuXG4gICAgLy8gVGhpcyBuZWVkIHRvIGdvIGhlcmUgc28gdGhhdCB0aGUgY2xlYW4gc2VjdGlvbiBodG1sIGlzIGNhY2hlZCBiZWZvcmUgYW55IGNvbXBvbmVudCBpbml0aWFsaXphdGlvblxuICAgIGlmICh0aGlzLiNzZXR0aW5ncy5jYWNoZU9uTG9hZCkge1xuICAgICAgc2VjdGlvblJlbmRlclNlcnZpY2UuY2FjaGVTZWN0aW9uKHRoaXMpXG4gICAgfSAgICBcblxuICAgIGlmICh0aGlzLiNzZXR0aW5ncy53YXRjaEludGVyc2VjdGlvbikge1xuICAgICAgdGhpcy4jaW50ZXJzZWN0aW9uT2JzZXJ2ZXIgPSBuZXcgSW50ZXJzZWN0aW9uT2JzZXJ2ZXIodGhpcy5vbkludGVyc2VjdGlvbiwgdGhpcy4jc2V0dGluZ3MuaW50ZXJzZWN0aW9uT3B0aW9ucylcbiAgICAgIHRoaXMuI2ludGVyc2VjdGlvbk9ic2VydmVyLm9ic2VydmUodGhpcy5jb250YWluZXIpXG4gICAgfSAgICAgIFxuXG4gICAgLy8gQmVsb3cgYXJlIHN0YW5kYXJkIGNvbXBvbmVudHMgdGhhdCBjYW4gYmUgaW5pdGlhbGl6ZWQgYXQgdGhlIGJhc2Ugc2VjdGlvbiBsZXZlbCAodW50aWwgdGhlcmUncyBhIHJlYXNvbiBmb3IgdGhlbSB0byBnZXQgcHVzaGVkIGRvd24gc29tZXdoZXJlIG1vcmUgc3BlY2lmaWMpXG4gICAgdGhpcy5ncmFwaGljQ292ZXJWaWRlb3MgPSB0aGlzLnFzYShHcmFwaGljQ292ZXJWaWRlby5TRUxFQ1RPUikubWFwKGVsID0+IHtcbiAgICAgIHJldHVybiBuZXcgR3JhcGhpY0NvdmVyVmlkZW8oZWwpXG4gICAgfSlcblxuICAgIC8vIEZvcm1hdCB0YWJsZXMgaW4gUlRFXG4gICAgQXJyYXkuZnJvbShjb250YWluZXIucXVlcnlTZWxlY3RvckFsbCgnLnJ0ZSB0YWJsZScpIGFzIE5vZGVMaXN0T2Y8SFRNTFRhYmxlRWxlbWVudD4pLmZvckVhY2goZm9ybWF0VGFibGUpICAgIFxuXG4gICAgLy8gR29vZCBmb3IgdGVzdGluZy4uLlxuICAgIC8vIEFycmF5LmZyb20oY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGwoJ2ltZycpKS5mb3JFYWNoKGVsID0+IHtcbiAgICAvLyAgIGlmICghZWwuZ2V0QXR0cmlidXRlKCdhbHQnKSkge1xuICAgIC8vICAgICBjb25zb2xlLmxvZygnTm8gYWx0IHRleHQgZm91bmQgZm9yID0+ICcsIGVsKVxuICAgIC8vICAgfVxuICAgIC8vIH0pICAgIFxuICB9XG5cbiAgZ2V0IGRhdGFzZXQoKTogRE9NU3RyaW5nTWFwIHtcbiAgICByZXR1cm4gdGhpcy5jb250YWluZXIuZGF0YXNldFxuICB9XG5cbiAgZ2V0IGlzVW5sb2FkZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuI2lzVW5sb2FkZWRcbiAgfVxuXG4gIC8qKlxuICAgKiBRdWVyeSBzZWxlY3RvciBoZWxwZXIgdGhhdCByZXR1cm5zIHRoZSBmaXJzdCBtYXRjaGluZyBlbGVtZW50IHdpdGhpbiB0aGUgc2VjdGlvbiBjb250YWluZXJcbiAgICogQHBhcmFtIHtzdHJpbmd9IHNlbGVjdG9yIC0gQ1NTIHNlbGVjdG9yIHN0cmluZ1xuICAgKiBAcGFyYW0ge0hUTUxFbGVtZW50fSBbZG9tPXRoaXMuY29udGFpbmVyXSAtIFBhcmVudCBlbGVtZW50IHRvIHF1ZXJ5IHdpdGhpbiAoZGVmYXVsdHMgdG8gc2VjdGlvbiBjb250YWluZXIpXG4gICAqIEByZXR1cm5zIHtUfG51bGx9IEZpcnN0IG1hdGNoaW5nIGVsZW1lbnQsIG5hcnJvd2VkIHRvIFQsIG9yIG51bGwgaWYgbm9uZSBmb3VuZFxuICAgKi9cbiAgcXM8VCBleHRlbmRzIEhUTUxFbGVtZW50ID0gSFRNTEVsZW1lbnQ+KHNlbGVjdG9yOiBzdHJpbmcsIGRvbTogSFRNTEVsZW1lbnQgPSB0aGlzLmNvbnRhaW5lcik6IFQgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5xc2E8VD4oc2VsZWN0b3IsIGRvbSlbMF0gPz8gbnVsbFxuICB9XG5cbiAgLyoqXG4gICAqIFF1ZXJ5IHNlbGVjdG9yIGhlbHBlciB0aGF0IHJldHVybnMgdGhlIGZpcnN0IG1hdGNoaW5nIGVsZW1lbnQgd2l0aGluIHRoZSBzZWN0aW9uIGNvbnRhaW5lcixcbiAgICogdGhyb3dpbmcgaWYgbm8gbWF0Y2ggaXMgZm91bmQuIFVzZSBmb3IgZWxlbWVudHMgdGhlIHNlY3Rpb24ncyBvd24gdGVtcGxhdGUgcmVxdWlyZXMuXG4gICAqIEBwYXJhbSB7c3RyaW5nfSBzZWxlY3RvciAtIENTUyBzZWxlY3RvciBzdHJpbmdcbiAgICogQHBhcmFtIHtIVE1MRWxlbWVudH0gW2RvbT10aGlzLmNvbnRhaW5lcl0gLSBQYXJlbnQgZWxlbWVudCB0byBxdWVyeSB3aXRoaW5cbiAgICogQHJldHVybnMge1R9IFRoZSBmaXJzdCBtYXRjaGluZyBlbGVtZW50LCBuYXJyb3dlZCB0byBUXG4gICAqL1xuICBxc1JlcXVpcmVkPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihzZWxlY3Rvcjogc3RyaW5nLCBkb206IEhUTUxFbGVtZW50ID0gdGhpcy5jb250YWluZXIpOiBUIHtcbiAgICBjb25zdCBlbCA9IHRoaXMucXM8VD4oc2VsZWN0b3IsIGRvbSlcblxuICAgIGlmICghZWwpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihgWyR7dGhpcy50eXBlfV0gUmVxdWlyZWQgZWxlbWVudCBub3QgZm91bmQ6IFwiJHtzZWxlY3Rvcn1cImApXG4gICAgfVxuXG4gICAgcmV0dXJuIGVsXG4gIH1cblxuICAvKipcbiAgICogUXVlcnkgc2VsZWN0b3IgYWxsIGhlbHBlciB0aGF0IHJldHVybnMgYW4gYXJyYXkgb2YgbWF0Y2hpbmcgZWxlbWVudHMgd2l0aGluIHRoZSBzZWN0aW9uIGNvbnRhaW5lcixcbiAgICogZmlsdGVyaW5nIG91dCBuZXN0ZWQgY29tcG9uZW50cyB0aGF0IG1hdGNoIHRoZSBzZWxlY3Rvci5cbiAgICpcbiAgICogQHBhcmFtIHtzdHJpbmd9IHNlbGVjdG9yIC0gQ1NTIHNlbGVjdG9yIHN0cmluZyB0byBtYXRjaCBlbGVtZW50c1xuICAgKiBAcGFyYW0ge0hUTUxFbGVtZW50fSBbZG9tPXRoaXMuY29udGFpbmVyXSAtIFBhcmVudCBlbGVtZW50IHRvIHF1ZXJ5IHdpdGhpbiAoZGVmYXVsdHMgdG8gc2VjdGlvbiBjb250YWluZXIpXG4gICAqIEByZXR1cm5zIHtUW119IEFycmF5IG9mIG1hdGNoaW5nIGVsZW1lbnRzLCBuYXJyb3dlZCB0byBULCBleGNsdWRpbmcgbmVzdGVkIGNvbXBvbmVudCBtYXRjaGVzXG4gICAqXG4gICAqL1xuICBxc2E8VCBleHRlbmRzIEhUTUxFbGVtZW50ID0gSFRNTEVsZW1lbnQ+KHNlbGVjdG9yOiBzdHJpbmcsIGRvbTogSFRNTEVsZW1lbnQgPSB0aGlzLmNvbnRhaW5lcik6IFRbXSB7XG4gICAgcmV0dXJuIEFycmF5LmZyb20oZG9tLnF1ZXJ5U2VsZWN0b3JBbGw8VD4oc2VsZWN0b3IpKS5maWx0ZXIoZWwgPT4ge1xuICAgICAgY29uc3QgY2xvc2VzdCA9IGVsLmNsb3Nlc3QoJ1tkYXRhLWNvbXBvbmVudF0nKVxuXG4gICAgICByZXR1cm4gIWNsb3Nlc3QgfHwgY2xvc2VzdC5pc1NhbWVOb2RlKGVsKVxuICAgIH0pXG4gIH1cblxuICBvbkludGVyc2VjdGlvbihlbnRyaWVzOiBJbnRlcnNlY3Rpb25PYnNlcnZlckVudHJ5W10pIHtcbiAgICAvLyBvdmVycmlkZSBpbiBzdWJjbGFzc1xuICB9XG5cbiAga2lsbEludGVyc2VjdGlvbk9ic2VydmVyKCkge1xuICAgIHRoaXMuI2ludGVyc2VjdGlvbk9ic2VydmVyPy5kaXNjb25uZWN0KClcbiAgICB0aGlzLiNpbnRlcnNlY3Rpb25PYnNlcnZlciA9IG51bGxcbiAgfVxuXG4gIC8qKlxuICAgKiBDYWxsZWQgYmVmb3JlIHRoZSBwYWdlIHRyYW5zaXRpb24gYmVnaW5zIHRvIGFsbG93IHNlY3Rpb25zIHRvIHJ1biB0aGVpciBvd24gZXhpdCBhbmltYXRpb25zLlxuICAgKiBUaGlzIG1ldGhvZCBpcyBhd2FpdGVkIGJ5IHRoZSBwYWdlIHRyYW5zaXRpb24gc3lzdGVtLCBzbyBhbnkgYXN5bmMgYW5pbWF0aW9ucyBvciBjbGVhbnVwXG4gICAqIGNhbiBkZWxheSB0aGUgc3RhcnQgb2YgdGhlIG1haW4gcGFnZSB0cmFuc2l0aW9uIHVudGlsIHRoZXkgY29tcGxldGUuXG4gICAqIFxuICAgKiB0aGUgYHRyYW5zaXRpb25EdXJhdGlvbmAgcGFyYW1ldGVyIGlzIGluY2x1ZGVkIHRvIGFsbG93IHNlY3Rpb25zIHRvIHN5bmMgdGhlaXIgYW5pbWF0aW9ucyB3aXRoIHRoZSBtYWluIHBhZ2UgdHJhbnNpdGlvbi5cbiAgICogXG4gICAqIEBwYXJhbSB7bnVtYmVyfSB0cmFuc2l0aW9uRHVyYXRpb24gLSBEdXJhdGlvbiBvZiB0aGUgbWFpbiBwYWdlIHRyYW5zaXRpb24gaW4gc2Vjb25kc1xuICAgKiBAcmV0dXJucyB7UHJvbWlzZTx2b2lkPn0gUHJvbWlzZSB0aGF0IHJlc29sdmVzIHdoZW4gc2VjdGlvbiBleGl0IGFuaW1hdGlvbnMgYXJlIGNvbXBsZXRlXG4gICAqXG4gICAqL1xuICBhc3luYyBvblJlbmRlcmVyTGVhdmVTdGFydCh0cmFuc2l0aW9uRHVyYXRpb246IG51bWJlcikgOiBQcm9taXNlPHZvaWQ+IHtcblxuICB9XG5cbiAgb25VbmxvYWQoZT86IFRoZW1lRWRpdG9yU2VjdGlvblVubG9hZEV2ZW50KSB7XG4gICAgdGhpcy4jaXNVbmxvYWRlZCA9IHRydWVcblxuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCd0YXhpOm5hdmlnYXRlT3V0JywgdGhpcy5vbk5hdmlnYXRlT3V0KVxuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCd0YXhpOm5hdmlnYXRlSW4nLCB0aGlzLm9uTmF2aWdhdGVJbilcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigndGF4aTpuYXZpZ2F0ZUVuZCcsIHRoaXMub25OYXZpZ2F0ZUVuZClcblxuICAgIHRoaXMua2lsbEludGVyc2VjdGlvbk9ic2VydmVyKClcblxuICAgIGRvQ29tcG9uZW50Q2xlYW51cCh0aGlzKSAvLyBUaGlzIGF1dG9tYXRpY2FsbHkgY2FsbHMgdGhpcy5kZXN0cm95KCkgdXAgYWxsIGNvbXBvbmVudHMgcmVjdXJzaXZlbHlcbiAgfVxuXG4gIG9uU2VjdGlvblNlbGVjdChlOiBUaGVtZUVkaXRvclNlY3Rpb25TZWxlY3RFdmVudCkge1xuICAgIFxuICB9XG5cbiAgb25TZWN0aW9uRGVzZWxlY3QoZTogVGhlbWVFZGl0b3JTZWN0aW9uRGVzZWxlY3RFdmVudCkge1xuXG4gIH1cblxuICBvblNlY3Rpb25SZW9yZGVyKGU6IFRoZW1lRWRpdG9yU2VjdGlvblJlb3JkZXJFdmVudCkge1xuXG4gIH1cblxuICBvbkJsb2NrU2VsZWN0KGU6IFRoZW1lRWRpdG9yQmxvY2tTZWxlY3RFdmVudCkge1xuXG4gIH1cblxuICBvbkJsb2NrRGVzZWxlY3QoZTogVGhlbWVFZGl0b3JCbG9ja0Rlc2VsZWN0RXZlbnQpIHtcblxuICB9XG5cbiAgb25OYXZpZ2F0ZU91dChlOiBUYXhpTmF2aWdhdGVPdXRFdmVudCkge1xuICAgIFxuICB9XG5cbiAgb25OYXZpZ2F0ZUluKGU6IFRheGlOYXZpZ2F0ZUluRXZlbnQpIHtcbiAgICBcbiAgfVxuXG4gIG9uTmF2aWdhdGVFbmQoZTogVGF4aU5hdmlnYXRlRW5kRXZlbnQpIHtcbiAgICBcbiAgfSAgICBcbn1cbiIsImltcG9ydCB0eXBlIHtcbiAgVGhlbWVFZGl0b3JHZW5lcmljRXZlbnQsXG4gIFRoZW1lRWRpdG9yU2VjdGlvbkxvYWRFdmVudCxcbiAgVGhlbWVFZGl0b3JTZWN0aW9uVW5sb2FkRXZlbnQsXG4gIFRoZW1lRWRpdG9yU2VjdGlvblNlbGVjdEV2ZW50LFxuICBUaGVtZUVkaXRvclNlY3Rpb25EZXNlbGVjdEV2ZW50LFxuICBUaGVtZUVkaXRvclNlY3Rpb25SZW9yZGVyRXZlbnQsXG4gIFRoZW1lRWRpdG9yQmxvY2tTZWxlY3RFdmVudCxcbiAgVGhlbWVFZGl0b3JCbG9ja0Rlc2VsZWN0RXZlbnQsXG59IGZyb20gJ0AvdHlwZXMvc2hvcGlmeSdcblxuaW1wb3J0IHsgaXNUaGVtZUVkaXRvciB9IGZyb20gJ0AvY29yZS91dGlscydcbmltcG9ydCB7IHN0YXJ0Q2FzZSB9IGZyb20gJ0AvY29yZS91dGlscy9zdHJpbmcnXG5cbmltcG9ydCBCYXNlU2VjdGlvbiBmcm9tICdAL3NlY3Rpb25zL2Jhc2UnXG5cbmNvbnN0IFNFQ1RJT05fVFlQRV9BVFRSID0gJ2RhdGEtc2VjdGlvbi10eXBlJ1xuXG5jb25zdCBUSEVNRV9FRElUT1JfRVZFTlRTID0gW1xuICAnc2hvcGlmeTpzZWN0aW9uOmxvYWQnLFxuICAnc2hvcGlmeTpzZWN0aW9uOnVubG9hZCcsXG4gICdzaG9waWZ5OnNlY3Rpb246c2VsZWN0JyxcbiAgJ3Nob3BpZnk6c2VjdGlvbjpkZXNlbGVjdCcsXG4gICdzaG9waWZ5OnNlY3Rpb246cmVvcmRlcicsXG4gICdzaG9waWZ5OmJsb2NrOnNlbGVjdCcsXG4gICdzaG9waWZ5OmJsb2NrOmRlc2VsZWN0JyxcblxuICAvLyBOb3QgaG9va2luZyB0aGVzZSB1cCBqdXN0IHlldC4uLi5cbiAgLy8gJ3Nob3BpZnk6aW5zcGVjdG9yOmFjdGl2YXRlJyxcbiAgLy8gJ3Nob3BpZnk6aW5zcGVjdG9yOmRlYWN0aXZhdGUnLFxuXVxuXG4vKipcbiAqIENvbnZlcnRzIGVuIGV2ZW50IG5hbWUgaW50byBhbmQgZXZlbnQgaGFuZGxlciBuYW1lXG4gKiBcbiAqIEBwYXJhbSBldmVudE5hbWUgLSBFdmVudCBuYW1lXG4gKiBAcmV0dXJucyBFdmVudCBoYW5kbGVyIG5hbWVcbiAqXG4gKiBAZXhhbXBsZVxuICogZ2V0RXZlbnRIYW5kbGVyTmFtZSgnc2hvcGlmeTpzZWN0aW9uOmxvYWQnKSA9PiAnb25TZWN0aW9uTG9hZCdcbiAqL1xuZnVuY3Rpb24gZ2V0RXZlbnRIYW5kbGVyTmFtZShldmVudE5hbWU6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IG5hbWUgPSBldmVudE5hbWUuc3BsaXQoJzonKS5zcGxpY2UoMSkubWFwKHN0YXJ0Q2FzZSkuam9pbignJylcblxuICByZXR1cm4gYG9uJHtuYW1lfWBcbn1cblxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgU2VjdGlvbk1hbmFnZXIge1xuXG4gIGNvbnN0cnVjdG9yczogUmVjb3JkPHN0cmluZywgdHlwZW9mIEJhc2VTZWN0aW9uPlxuICBpbnN0YW5jZXM6IEJhc2VTZWN0aW9uW11cblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNvbnN0cnVjdG9ycyA9IHt9XG4gICAgdGhpcy5pbnN0YW5jZXMgPSBbXVxuXG4gICAgLy8gQmluZCBhbGwgdGhlIHRoZW1lIGVkaXRvciBldmVudCBoYW5kbGVyc1xuICAgIFRIRU1FX0VESVRPUl9FVkVOVFMuZm9yRWFjaChldiA9PiB7XG4gICAgICBjb25zdCBoYW5kbGVyTmFtZSA9IGdldEV2ZW50SGFuZGxlck5hbWUoZXYpXG4gICAgICBjb25zdCBoYW5kbGVyID0gKHRoaXMgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2hhbmRsZXJOYW1lXVxuXG4gICAgICBpZiAodHlwZW9mIGhhbmRsZXIgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgKHRoaXMgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2hhbmRsZXJOYW1lXSA9IGhhbmRsZXIuYmluZCh0aGlzKVxuICAgICAgfVxuICAgIH0pXG5cbiAgICB0aGlzLmF0dGFjaEV2ZW50cygpXG4gIH1cblxuICBkZXN0cm95KCkge1xuICAgIHRoaXMuaW5zdGFuY2VzLmZvckVhY2goc2VjdGlvbiA9PiBzZWN0aW9uLm9uVW5sb2FkPy5jYWxsKHNlY3Rpb24pKVxuXG4gICAgdGhpcy5pbnN0YW5jZXMgPSBbXVxuXG4gICAgdGhpcy5yZW1vdmVFdmVudHMoKVxuICB9XG5cbiAgYXR0YWNoRXZlbnRzKCkge1xuICAgIGlmICghaXNUaGVtZUVkaXRvcigpKSByZXR1cm5cblxuICAgIFRIRU1FX0VESVRPUl9FVkVOVFMuZm9yRWFjaChldiA9PiB7XG4gICAgICBjb25zdCBoYW5kbGVyTmFtZSA9IGdldEV2ZW50SGFuZGxlck5hbWUoZXYpXG4gICAgICBjb25zdCBoYW5kbGVyID0gKHRoaXMgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2hhbmRsZXJOYW1lXVxuXG4gICAgICBpZiAodHlwZW9mIGhhbmRsZXIgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgd2luZG93LmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoZXYgYXMga2V5b2YgRG9jdW1lbnRFdmVudE1hcCwgaGFuZGxlciBhcyBFdmVudExpc3RlbmVyKVxuICAgICAgfVxuICAgIH0pXG4gIH1cblxuICByZW1vdmVFdmVudHMoKSB7XG4gICAgVEhFTUVfRURJVE9SX0VWRU5UUy5mb3JFYWNoKGV2ID0+IHtcbiAgICAgIGNvbnN0IGhhbmRsZXJOYW1lID0gZ2V0RXZlbnRIYW5kbGVyTmFtZShldilcbiAgICAgIGNvbnN0IGhhbmRsZXIgPSAodGhpcyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilbaGFuZGxlck5hbWVdXG5cbiAgICAgIGlmICh0eXBlb2YgaGFuZGxlciA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICB3aW5kb3cuZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihldiBhcyBrZXlvZiBEb2N1bWVudEV2ZW50TWFwLCBoYW5kbGVyIGFzIEV2ZW50TGlzdGVuZXIpXG4gICAgICB9XG4gICAgfSlcbiAgfVxuXG4gIGdldEluc3RhbmNlQnlJZChpZDogc3RyaW5nKSB7XG4gICAgcmV0dXJuIHRoaXMuaW5zdGFuY2VzLmZpbmQoaW5zdGFuY2UgPT4gaW5zdGFuY2UuaWQgPT09IGlkKVxuICB9XG5cbiAgZ2V0U2luZ2xlSW5zdGFuY2UodHlwZTogc3RyaW5nKSB7XG4gICAgcmV0dXJuIHRoaXMuaW5zdGFuY2VzLmZpbmQoaW5zdGFuY2UgPT4gaW5zdGFuY2UudHlwZSA9PT0gdHlwZSlcbiAgfVxuXG4gIGxvYWQoY29udGFpbmVyOiBIVE1MRWxlbWVudCwgY29uc3RydWN0b3I/OiB0eXBlb2YgQmFzZVNlY3Rpb24pIHtcbiAgICBjb25zdCB0eXBlID0gY29udGFpbmVyLmdldEF0dHJpYnV0ZShTRUNUSU9OX1RZUEVfQVRUUilcbiAgICBjb25zdCBLb25zdHJ1Y3RvciA9IGNvbnN0cnVjdG9yIHx8IHRoaXMuY29uc3RydWN0b3JzW3R5cGUgPz8gJyddIC8vIE5vIHBhcmFtIHJlLWFzc2lnbm1lbnRcblxuICAgIGlmICh0eXBlb2YgS29uc3RydWN0b3IgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICBjb25zdCBpbnN0YW5jZSA9IG5ldyBLb25zdHJ1Y3Rvcihjb250YWluZXIpXG5cbiAgICB0aGlzLmluc3RhbmNlcy5wdXNoKGluc3RhbmNlKVxuICB9XG5cbiAgdW5sb2FkKGlkOiBzdHJpbmcpIHtcbiAgICBjb25zdCBpbmRleCA9IHRoaXMuaW5zdGFuY2VzLmZpbmRJbmRleChpbnN0YW5jZSA9PiBpbnN0YW5jZS5pZCA9PT0gaWQpXG5cbiAgICBpZiAoaW5kZXggIT09IC0xKSB7XG4gICAgICB0aGlzLmluc3RhbmNlcy5zcGxpY2UoaW5kZXgsIDEpXG4gICAgfVxuICB9XG5cbiAgcmVnaXN0ZXIoY29uc3RydWN0b3I6IHR5cGVvZiBCYXNlU2VjdGlvbikge1xuICAgIGlmICghKGNvbnN0cnVjdG9yLnByb3RvdHlwZSBpbnN0YW5jZW9mIEJhc2VTZWN0aW9uKSkge1xuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgY29uc3QgeyBUWVBFIH0gPSBjb25zdHJ1Y3RvclxuXG4gICAgaWYgKCFUWVBFKSB7XG4gICAgICBjb25zb2xlLndhcm4oJ01pc3Npbmcgc3RhdGljIFwiVFlQRVwiIHByb3BlcnR5IGZvciBjb25zdHJ1Y3RvciAnLCBjb25zdHJ1Y3RvcilcbiAgICAgIHJldHVybiAgICBcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jb25zdHJ1Y3RvcnNbVFlQRV0pIHtcbiAgICAgIGNvbnNvbGUud2FybihgQ29uc3RydWN0b3Igb2YgdHlwZSBcIiR7VFlQRX1cIiBoYXMgYWxyZWFkeSBiZWVuIHJlZ2lzdGVyZWRgKVxuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgdGhpcy5jb25zdHJ1Y3RvcnNbVFlQRV0gPSBjb25zdHJ1Y3RvclxuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbChgWyR7U0VDVElPTl9UWVBFX0FUVFJ9PVwiJHtUWVBFfVwiXWApLmZvckVhY2goY29udGFpbmVyID0+IHtcbiAgICAgIHRoaXMubG9hZChjb250YWluZXIgYXMgSFRNTEVsZW1lbnQsIGNvbnN0cnVjdG9yKVxuICAgIH0pXG4gIH1cblxuICAvLyBHZW5lcmljIGV2ZW50IGlzIGEgbm9uIHNlY3Rpb246e2xvYWQvdW5sb2FkfSBldmVudFxuICAvLyBTaW1wbHkgdHJpZ2dlcnMgdGhlIGFwcHJvcHJpYXRlIGluc3RhbmNlIG1ldGhvZCBpZiBhdmFpbGFibGVcbiAgb25HZW5lcmljRXZlbnQoZTogVGhlbWVFZGl0b3JHZW5lcmljRXZlbnQsIGZ1bmM6IHN0cmluZykge1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5nZXRJbnN0YW5jZUJ5SWQoZS5kZXRhaWwuc2VjdGlvbklkKVxuXG4gICAgaWYgKCFpbnN0YW5jZSkgcmV0dXJuXG5cbiAgICBjb25zdCBoYW5kbGVyID0gKGluc3RhbmNlIGFzIHVua25vd24gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2Z1bmNdXG5cbiAgICBpZiAodHlwZW9mIGhhbmRsZXIgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIGhhbmRsZXIuY2FsbChpbnN0YW5jZSwgZSlcbiAgICB9XG4gIH1cblxuICBvblNlY3Rpb25Mb2FkKGU6IFRoZW1lRWRpdG9yU2VjdGlvbkxvYWRFdmVudCkge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCkucXVlcnlTZWxlY3RvcihgWyR7U0VDVElPTl9UWVBFX0FUVFJ9XWApXG5cbiAgICBpZiAoY29udGFpbmVyKSB7XG4gICAgICB0aGlzLmxvYWQoY29udGFpbmVyIGFzIEhUTUxFbGVtZW50KVxuICAgIH1cbiAgfVxuXG4gIG9uU2VjdGlvblVubG9hZChlOiBUaGVtZUVkaXRvclNlY3Rpb25VbmxvYWRFdmVudCkge1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5nZXRJbnN0YW5jZUJ5SWQoZS5kZXRhaWwuc2VjdGlvbklkKVxuXG4gICAgaWYgKCFpbnN0YW5jZSkge1xuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgaW5zdGFuY2Uub25VbmxvYWQoZSlcblxuICAgIHRoaXMudW5sb2FkKGUuZGV0YWlsLnNlY3Rpb25JZClcbiAgfSAgXG5cbiAgb25TZWN0aW9uU2VsZWN0KGU6IFRoZW1lRWRpdG9yU2VjdGlvblNlbGVjdEV2ZW50KSB7XG4gICAgdGhpcy5vbkdlbmVyaWNFdmVudChlLCAnb25TZWN0aW9uU2VsZWN0JylcbiAgfVxuXG4gIG9uU2VjdGlvbkRlc2VsZWN0KGU6IFRoZW1lRWRpdG9yU2VjdGlvbkRlc2VsZWN0RXZlbnQpIHtcbiAgICB0aGlzLm9uR2VuZXJpY0V2ZW50KGUsICdvblNlY3Rpb25EZXNlbGVjdCcpXG4gIH1cblxuICBvblNlY3Rpb25SZW9yZGVyKGU6IFRoZW1lRWRpdG9yU2VjdGlvblJlb3JkZXJFdmVudCkge1xuICAgIHRoaXMub25HZW5lcmljRXZlbnQoZSwgJ29uU2VjdGlvblJlb3JkZXInKVxuICB9XG5cbiAgb25CbG9ja1NlbGVjdChlOiBUaGVtZUVkaXRvckJsb2NrU2VsZWN0RXZlbnQpIHtcbiAgICB0aGlzLm9uR2VuZXJpY0V2ZW50KGUsICdvbkJsb2NrU2VsZWN0JylcbiAgfVxuXG4gIG9uQmxvY2tEZXNlbGVjdChlOiBUaGVtZUVkaXRvckJsb2NrRGVzZWxlY3RFdmVudCkge1xuICAgIHRoaXMub25HZW5lcmljRXZlbnQoZSwgJ29uQmxvY2tEZXNlbGVjdCcpXG4gIH0gXG59XG4iLCJpbXBvcnQgQmFzZVNlY3Rpb24gZnJvbSAnQC9zZWN0aW9ucy9iYXNlJ1xuXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBQYXNzd29yZFNlY3Rpb24gZXh0ZW5kcyBCYXNlU2VjdGlvbiB7XG4gIHN0YXRpYyBUWVBFID0gJ3Bhc3N3b3JkJ1xufSIsImltcG9ydCBCcmVha3BvaW50c0NvbnRyb2xsZXIgZnJvbSAnQC9jb3JlL2JyZWFrcG9pbnRzQ29udHJvbGxlcidcbmltcG9ydCBMYXp5SW1hZ2VDb250cm9sbGVyIGZyb20gJ0AvY29yZS9sYXp5SW1hZ2VDb250cm9sbGVyJ1xuXG5pbXBvcnQge1xuICBhcHBseVJvb3RDbGFzc2VzLFxuICB0YXJnZXRCbGFua0V4dGVybmFsTGlua3Ncbn0gZnJvbSAnQC9jb3JlL3V0aWxzJ1xuXG4vLyBTZWN0aW9uc1xuaW1wb3J0IFNlY3Rpb25NYW5hZ2VyIGZyb20gJ0AvY29yZS9zZWN0aW9uTWFuYWdlcidcbmltcG9ydCBQYXNzd29yZFNlY3Rpb24gZnJvbSAnQC9zZWN0aW9ucy9wYXNzd29yZCdcblxuZnVuY3Rpb24gaW5pdCgpIHtcbiAgLy8gSW5pdGlhbGl6ZSBhbGwgZ2xvYmFsIGNvbnRyb2xsZXJzIGJlZm9yZSByZWdpc3RlcmluZyBzZWN0aW9uc1xuICB3aW5kb3cuYXBwLmJyZWFrcG9pbnRzQ29udHJvbGxlciA9IG5ldyBCcmVha3BvaW50c0NvbnRyb2xsZXIoKVxuICB3aW5kb3cuYXBwLmxhenlJbWFnZUNvbnRyb2xsZXIgPSBuZXcgTGF6eUltYWdlQ29udHJvbGxlcihkb2N1bWVudC5ib2R5KVxuXG4gIGNvbnN0IHNlY3Rpb25NYW5hZ2VyID0gbmV3IFNlY3Rpb25NYW5hZ2VyKClcbiAgc2VjdGlvbk1hbmFnZXIucmVnaXN0ZXIoUGFzc3dvcmRTZWN0aW9uKVxuXG4gIHRhcmdldEJsYW5rRXh0ZXJuYWxMaW5rcygpOyAvLyBBbGwgZXh0ZXJuYWwgbGlua3Mgb3BlbiBpbiBhIG5ldyB0YWIgIFxuXG4gIGFwcGx5Um9vdENsYXNzZXMoKVxufVxuXG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgaW5pdCkiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7QUFlTyxRQUFNLFdBQVcsQ0FBeUIsV0FBYyxXQUFvQztBQUNqRyxVQUFNLFFBQVEsSUFBSSxZQUFZLFdBQVc7QUFBQSxNQUN2QyxTQUFTO0FBQUEsTUFDVCxZQUFZO0FBQUEsTUFDWjtBQUFBLElBQUEsQ0FDRDtBQUVELFdBQU8sY0FBYyxLQUFLO0FBQUEsRUFDNUI7QUNyQk8sUUFBTSxjQUFjO0FBQUEsSUFDekIsSUFBSTtBQUFBLElBQ0osSUFBSTtBQUFBLElBQ0osSUFBSTtBQUFBLElBQ0osSUFBSTtBQUFBLElBQ0osSUFBSTtBQUFBLElBQ0osS0FBSztBQUFBLEVBQ1A7QUFJQSxRQUFNLGtCQUFrQixJQUFJLElBQUksT0FBTyxRQUFRLFdBQVcsRUFBRSxLQUFLLENBQUMsR0FBRyxNQUFNLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7QUFBQSxFQVF2RixNQUFxQixzQkFBc0I7QUFBQSxJQUl6QyxjQUFjO0FBQ1osV0FBSyxhQUFhLEtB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
