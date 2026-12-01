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
    onIntersection(entries, observer) {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          const loadHandler = () => {
            this.onImageLoad(img);
            img.removeEventListener("load", loadHandler);
          };
          if (img.complete) {
            loadHandler();
            img.classList.add(CACHED_CLASS);
          } else {
            img.addEventListener("load", loadHandler);
          }
          observer.unobserve(img);
        }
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicGFzc3dvcmQuYnVuZGxlLmpzIiwic291cmNlcyI6WyIuLi9fc2NyaXB0cy9jb3JlL3V0aWxzL2V2ZW50LnRzIiwiLi4vX3NjcmlwdHMvY29yZS9icmVha3BvaW50c0NvbnRyb2xsZXIudHMiLCIuLi9fc2NyaXB0cy9jb3JlL2xhenlJbWFnZUNvbnRyb2xsZXIudHMiLCIuLi9fc2NyaXB0cy9jb3JlL3V0aWxzL3N0cmluZy50cyIsIi4uL19zY3JpcHRzL2NvcmUvdXRpbHMvaW5kZXgudHMiLCIuLi9fc2NyaXB0cy9jb3JlL3V0aWxzL2RvbS50cyIsIi4uL19zY3JpcHRzL2NvcmUvc2VjdGlvblJlbmRlclNlcnZpY2UudHMiLCIuLi9fc2NyaXB0cy9jb3JlL3J0ZS50cyIsIi4uL19zY3JpcHRzL2NvbXBvbmVudHMvYmFzZS50cyIsIi4uL19zY3JpcHRzL2NvcmUvdXRpbHMvYTExeS50cyIsIi4uL19zY3JpcHRzL2NvbXBvbmVudHMvZ3JhcGhpY0NvdmVyVmlkZW8udHMiLCIuLi9fc2NyaXB0cy9zZWN0aW9ucy9iYXNlLnRzIiwiLi4vX3NjcmlwdHMvY29yZS9zZWN0aW9uTWFuYWdlci50cyIsIi4uL19zY3JpcHRzL3NlY3Rpb25zL3Bhc3N3b3JkLnRzIiwiLi4vX3NjcmlwdHMvcGFzc3dvcmQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHR5cGUgeyBBcHBFdmVudE1hcCB9IGZyb20gJ0AvdHlwZXMvd2luZG93J1xuXG5leHBvcnQgdHlwZSBBcHBFdmVudE5hbWUgPSBrZXlvZiBBcHBFdmVudE1hcFxuXG4vKiogVGhlIGBkZXRhaWxgIHBheWxvYWQgdHlwZSBvZiBhbiBhcHAgZXZlbnQgKi9cbmV4cG9ydCB0eXBlIEFwcEV2ZW50RGV0YWlsPEsgZXh0ZW5kcyBBcHBFdmVudE5hbWU+ID1cbiAgQXBwRXZlbnRNYXBbS10gZXh0ZW5kcyBDdXN0b21FdmVudDxpbmZlciBEZXRhaWw+ID8gRGV0YWlsIDogbmV2ZXJcblxuLyoqXG4gKiBEaXNwYXRjaCBhbiBhcHAgZXZlbnQgb24gYHdpbmRvd2AuXG4gKiBUaGUgZXZlbnQgbmFtZSBhbmQgcGF5bG9hZCBhcmUgdHlwZS1jaGVja2VkIGFnYWluc3QgYEFwcEV2ZW50TWFwYC5cbiAqXG4gKiBAZXhhbXBsZSBkaXNwYXRjaCgnY2FydDp1cGRhdGUnLCB7IGNhcnQgfSlcbiAqIEBleGFtcGxlIGRpc3BhdGNoKCd0cmFuc2l0aW9uOmVudGVyJywgbnVsbClcbiAqL1xuZXhwb3J0IGNvbnN0IGRpc3BhdGNoID0gPEsgZXh0ZW5kcyBBcHBFdmVudE5hbWU+KGV2ZW50TmFtZTogSywgZGV0YWlsOiBBcHBFdmVudERldGFpbDxLPik6IHZvaWQgPT4ge1xuICBjb25zdCBldmVudCA9IG5ldyBDdXN0b21FdmVudChldmVudE5hbWUsIHtcbiAgICBidWJibGVzOiB0cnVlLFxuICAgIGNhbmNlbGFibGU6IHRydWUsXG4gICAgZGV0YWlsXG4gIH0pXG5cbiAgd2luZG93LmRpc3BhdGNoRXZlbnQoZXZlbnQpXG59XG4iLCJpbXBvcnQgeyBkaXNwYXRjaCB9IGZyb20gJ0AvY29yZS91dGlscy9ldmVudCdcblxuZXhwb3J0IGNvbnN0IEJSRUFLUE9JTlRTID0ge1xuICB4czogMCxcbiAgc206IDY0MCxcbiAgbWQ6IDc2OCxcbiAgbGc6IDEwMjQsXG4gIHhsOiAxMjgwLFxuICB4eGw6IDE1MzZcbn1cblxuLy8gVXNlIE1hcCBzbyBvcmRlciBpcyBwcmVzZXJ2ZWQgd2hpbGUgaXRlcmF0aW5nXG4vLyBTb3J0IHRoZSBicmVha3BvaW50cyBmcm9tIHNtYWxsIC0+IGxhcmdlXG5jb25zdCBCUkVBS1BPSU5UU19NQVAgPSBuZXcgTWFwKE9iamVjdC5lbnRyaWVzKEJSRUFLUE9JTlRTKS5zb3J0KChhLCBiKSA9PiBhWzFdIC0gYlsxXSkpO1xuXG5leHBvcnQgdHlwZSBCcmVha3BvaW50Q2hhbmdlRXZlbnQgPSBDdXN0b21FdmVudDx7XG4gIGJyZWFrcG9pbnQ6IG51bWJlclxuICBmcm9tQnJlYWtwb2ludDogbnVtYmVyXG4gIGRpcmVjdGlvbjogbnVtYmVyXG59PlxuXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBCcmVha3BvaW50c0NvbnRyb2xsZXIge1xuICBjdXJyZW50S2V5OiBzdHJpbmdcbiAgbWVkaWFRdWVyaWVzOiBNZWRpYVF1ZXJ5TGlzdFtdXG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jdXJyZW50S2V5ID0gdGhpcy5nZXRLZXlGb3JXaWR0aCh3aW5kb3cuaW5uZXJXaWR0aCkgPz8gJydcbiAgICB0aGlzLm1lZGlhUXVlcmllcyA9IFtdXG5cbiAgICB0aGlzLm9uQ2hhbmdlID0gdGhpcy5vbkNoYW5nZS5iaW5kKHRoaXMpXG5cbiAgICAvLyBJbml0aWFsaXplIG1lZGlhIHF1ZXJpZXNcbiAgICBCUkVBS1BPSU5UU19NQVAuZm9yRWFjaCgobWluV2lkdGgpID0+IHtcbiAgICAgIGNvbnN0IHF1ZXJ5ID0gd2luZG93Lm1hdGNoTWVkaWEoYChtaW4td2lkdGg6ICR7bWluV2lkdGh9cHgpYClcblxuICAgICAgcXVlcnkuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgdGhpcy5vbkNoYW5nZSlcblxuICAgICAgdGhpcy5tZWRpYVF1ZXJpZXMucHVzaChxdWVyeSlcbiAgICB9KVxuICB9XG5cbiAgZGVzdHJveSgpIHtcbiAgICB0aGlzLm1lZGlhUXVlcmllcy5mb3JFYWNoKChxdWVyeSkgPT4ge1xuICAgICAgcXVlcnkucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgdGhpcy5vbkNoYW5nZSlcbiAgICB9KVxuICB9XG5cbiAgLyoqXG4gICAqIFJldHVybnMgdGhlIGtleSBmb3Igb25lIG9mIHRoZSBCUkVBS1BPSU5UU19NQVAsIHdoaWNoZXZlciBoYXMgYSB2YWx1ZSBjbG9zZXN0IHRvIGJ1dCBzbWFsbGVyIHRvIHRoZSBwYXNzZWQgaW4gd2lkdGhcbiAgICogZS5nLiBJZiB3ZSBwYXNzIGluIGEgd2lkdGggYmV0d2VlbiAnc20nIGFuZCAnbWQnLCB0aGlzIHdpbGwgcmV0dXJuICdzbSdcbiAgICpcbiAgICogQHBhcmFtIHtudW1iZXJ9IHcgLSB3aWR0aCB0byBzZWFyY2ggZm9yXG4gICAqIEByZXR1cm4ge3VuZGVmaW5lZHxzdHJpbmd9IGZvdW5kS2V5XG4gICAqL1xuICBnZXRLZXlGb3JXaWR0aCh3OiBudW1iZXIpOiBzdHJpbmcgfCB1bmRlZmluZWQge1xuICAgIGxldCBmb3VuZEtleSA9IHVuZGVmaW5lZFxuXG4gICAgZm9yIChjb25zdCBba2V5LCBicmVha3BvaW50XSBvZiBCUkVBS1BPSU5UU19NQVApIHtcbiAgICAgIGlmICh3ID49IGJyZWFrcG9pbnQpIHtcbiAgICAgICAgZm91bmRLZXkgPSBrZXlcbiAgICAgIH1cbiAgICAgIGVsc2UgeyAgICAgICAgXG4gICAgICAgIGJyZWFrIC8vIGtleSBmb3VuZCwgd2UgY2FuIHN0b3AgaXRlcmF0aW5nXG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGZvdW5kS2V5XG4gIH0gIFxuXG4gIG9uQ2hhbmdlKCkge1xuICAgIGNvbnN0IG9sZEtleSA9IHRoaXMuY3VycmVudEtleVxuICAgIGNvbnN0IG5ld0tleSA9IHRoaXMuZ2V0S2V5Rm9yV2lkdGgod2luZG93LmlubmVyV2lkdGgpXG5cbiAgICBpZiAoIW5ld0tleSB8fCBuZXdLZXkgPT09IG9sZEtleSkgcmV0dXJuXG5cbiAgICBjb25zdCBicmVha3BvaW50ID0gQlJFQUtQT0lOVFNfTUFQLmdldChuZXdLZXkpIVxuICAgIGNvbnN0IGZyb21CcmVha3BvaW50ID0gQlJFQUtQT0lOVFNfTUFQLmdldChvbGRLZXkpIVxuICAgIGNvbnN0IGRpcmVjdGlvbiA9IGJyZWFrcG9pbnQgPiBmcm9tQnJlYWtwb2ludCA/IDEgOiAtMVxuXG4gICAgZGlzcGF0Y2goJ2JyZWFrcG9pbnQ6Y2hhbmdlJywge1xuICAgICAgYnJlYWtwb2ludCxcbiAgICAgIGZyb21CcmVha3BvaW50LFxuICAgICAgZGlyZWN0aW9uXG4gICAgfSlcblxuICAgIHRoaXMuY3VycmVudEtleSA9IG5ld0tleVxuICB9XG59IiwiLyoqXG4gKiBMYXp5IEltYWdlIENvbnRyb2xsZXJcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICpcbiAqIEltcGxlbWVudHMgYSBsYXp5IGxvYWRpbmcgbWVjaGFuaXNtIGZvciBpbWFnZXMgb24gYSB3ZWIgcGFnZS5cbiAqIEl0IHVzZXMgdGhlIEludGVyc2VjdGlvbiBPYnNlcnZlciBBUEkgdG8gZGV0ZWN0IHdoZW4gaW1hZ2VzIGVudGVyIHRoZSB2aWV3cG9ydCwgbG9hZGluZyB0aGVtIG9ubHkgd2hlbiB0aGV5IGJlY29tZSB2aXNpYmxlIHRvIGltcHJvdmUgcGFnZSBwZXJmb3JtYW5jZS5cbiAqIEFkZGl0aW9uYWxseSwgaXQgZW1wbG95cyBhIE11dGF0aW9uIE9ic2VydmVyIHRvIGR5bmFtaWNhbGx5IGhhbmRsZSBuZXcgaW1hZ2VzIGFkZGVkIHRvIHRoZSBET00sIGVuc3VyaW5nIHRoYXQgbGF6eSBsb2FkaW5nIGlzIGFwcGxpZWQgdG8gYWxsIHJlbGV2YW50IGltYWdlcywgZXZlbiB0aG9zZSBhZGRlZCBhZnRlciBpbml0aWFsIHBhZ2UgbG9hZC5cbiAqXG4gKi9cblxuY29uc3QgU0VMRUNUT1IgPSAnaW1nLmxhenktaW1hZ2UnXG5jb25zdCBMT0FERURfQ0xBU1MgPSAnaXMtbG9hZGVkJ1xuY29uc3QgQ0FDSEVEX0NMQVNTID0gJ2lzLWNhY2hlZCdcblxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgTGF6eUltYWdlQ29udHJvbGxlciB7XG4gIGVsOiBIVE1MRWxlbWVudFxuICBvYnNlcnZlZEVsZW1lbnRzOiBXZWFrU2V0PEhUTUxJbWFnZUVsZW1lbnQ+XG4gIGltYWdlT2JzZXJ2ZXI6IEludGVyc2VjdGlvbk9ic2VydmVyXG4gIG11dGF0aW9uT2JzZXJ2ZXI6IE11dGF0aW9uT2JzZXJ2ZXJcblxuICAvKipcbiAgICogQHBhcmFtIGVsIC0gRWxlbWVudCBjb250YWluaW5nIGFsbCBpbWFnZXNcbiAgICovXG4gIGNvbnN0cnVjdG9yKGVsOiBIVE1MRWxlbWVudCkge1xuICAgIHRoaXMuZWwgPSBlbFxuICAgIFxuICAgIC8vIENyZWF0ZSBhIHdlYWtzZXQgdG8ga2VlcCB0cmFjayBvZiB3aGljaCBlbGVtZW50cyBhcmUgYWxyZWFkeSBiZWluZyBvYnNlcnZlZFxuICAgIHRoaXMub2JzZXJ2ZWRFbGVtZW50cyA9IG5ldyBXZWFrU2V0KClcblxuICAgIHRoaXMuaW1hZ2VPYnNlcnZlciA9IG5ldyBJbnRlcnNlY3Rpb25PYnNlcnZlcih0aGlzLm9uSW50ZXJzZWN0aW9uLmJpbmQodGhpcyksIHtcbiAgICAgIHJvb3RNYXJnaW46ICcwcHggMHB4IDUwJSAwcHgnXG4gICAgfSlcblxuICAgIHRoaXMubXV0YXRpb25PYnNlcnZlciA9IG5ldyBNdXRhdGlvbk9ic2VydmVyKHRoaXMub25NdXRhdGlvbi5iaW5kKHRoaXMpKVxuICAgIHRoaXMubXV0YXRpb25PYnNlcnZlci5vYnNlcnZlKHRoaXMuZWwsIHsgY2hpbGRMaXN0OiB0cnVlLCBzdWJ0cmVlOiB0cnVlIH0pXG5cbiAgICB0aGlzLmVsLnF1ZXJ5U2VsZWN0b3JBbGwoU0VMRUNUT1IpLmZvckVhY2goaW1nID0+IHRoaXMub2JzZXJ2ZUltYWdlKGltZyBhcyBIVE1MSW1hZ2VFbGVtZW50KSlcbiAgfVxuXG4gIGRlc3Ryb3koKSB7XG4gICAgdGhpcy5pbWFnZU9ic2VydmVyLmRpc2Nvbm5lY3QoKVxuICAgIHRoaXMubXV0YXRpb25PYnNlcnZlci5kaXNjb25uZWN0KClcbiAgfVxuXG4gIHVub2JzZXJ2ZUltYWdlKGltZzogSFRNTEltYWdlRWxlbWVudCkge1xuICAgIGlmICghdGhpcy5vYnNlcnZlZEVsZW1lbnRzLmhhcyhpbWcpKSB7XG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICB0aGlzLmltYWdlT2JzZXJ2ZXIudW5vYnNlcnZlKGltZylcbiAgICB0aGlzLm9ic2VydmVkRWxlbWVudHMuZGVsZXRlKGltZylcbiAgfVxuXG4gIG9ic2VydmVJbWFnZShpbWc6IEhUTUxJbWFnZUVsZW1lbnQpIHtcbiAgICBpZiAodGhpcy5vYnNlcnZlZEVsZW1lbnRzLmhhcyhpbWcpKSB7XG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICB0aGlzLmltYWdlT2JzZXJ2ZXIub2JzZXJ2ZShpbWcpXG4gICAgdGhpcy5vYnNlcnZlZEVsZW1lbnRzLmFkZChpbWcpXG4gIH1cblxuICBvbkltYWdlTG9hZChpbWc6IEhUTUxJbWFnZUVsZW1lbnQpIHtcbiAgICBpbWcuY2xhc3NMaXN0LmFkZChMT0FERURfQ0xBU1MpXG4gIH1cblxuICBvbkludGVyc2VjdGlvbihlbnRyaWVzOiBJbnRlcnNlY3Rpb25PYnNlcnZlckVudHJ5W10sIG9ic2VydmVyOiBJbnRlcnNlY3Rpb25PYnNlcnZlcikge1xuICAgIGVudHJpZXMuZm9yRWFjaChlbnRyeSA9PiB7XG4gICAgICBpZiAoZW50cnkuaXNJbnRlcnNlY3RpbmcpIHtcbiAgICAgICAgY29uc3QgaW1nID0gZW50cnkudGFyZ2V0XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmFtZWQgZnVuY3Rpb24gc28gdGhhdCB3ZSBjYW4gcmVtb3ZlIHRoZSBldmVudExpc3RlbmVyXG4gICAgICAgIGNvbnN0IGxvYWRIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgICAgIHRoaXMub25JbWFnZUxvYWQoaW1nIGFzIEhUTUxJbWFnZUVsZW1lbnQpXG4gICAgICAgICAgaW1nLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2xvYWQnLCBsb2FkSGFuZGxlcilcbiAgICAgICAgfSAgICAgICAgXG5cbiAgICAgICAgaWYgKChpbWcgYXMgSFRNTEltYWdlRWxlbWVudCkuY29tcGxldGUpIHtcbiAgICAgICAgICBsb2FkSGFuZGxlcigpXG4gICAgICAgICAgaW1nLmNsYXNzTGlzdC5hZGQoQ0FDSEVEX0NMQVNTKVxuICAgICAgICB9XG4gICAgICAgIGVsc2Uge1xuICAgICAgICAgIGltZy5hZGRFdmVudExpc3RlbmVyKCdsb2FkJywgbG9hZEhhbmRsZXIpXG4gICAgICAgIH1cblxuICAgICAgICBvYnNlcnZlci51bm9ic2VydmUoaW1nKVxuICAgICAgfVxuICAgIH0pXG4gIH1cblxuICBvbk11dGF0aW9uKG11dGF0aW9uc0xpc3Q6IE11dGF0aW9uUmVjb3JkW10pIHtcbiAgICBjb25zdCBwcm9jZXNzTm9kZXMgPSAobm9kZXM6IE5vZGVMaXN0LCBoYW5kbGVyOiAoaW1nOiBIVE1MSW1hZ2VFbGVtZW50KSA9PiB2b2lkKSA9PiB7XG4gICAgICBub2Rlcy5mb3JFYWNoKG5vZGUgPT4ge1xuICAgICAgICBpZiAoIShub2RlIGluc3RhbmNlb2YgSFRNTEVsZW1lbnQpKSByZXR1cm5cbiAgXG4gICAgICAgIGlmIChub2RlLm1hdGNoZXMgJiYgbm9kZS5tYXRjaGVzKFNFTEVDVE9SKSkge1xuICAgICAgICAgIGhhbmRsZXIobm9kZSBhcyBIVE1MSW1hZ2VFbGVtZW50KVxuICAgICAgICB9XG4gICAgICAgIGVsc2Uge1xuICAgICAgICAgIG5vZGUucXVlcnlTZWxlY3RvckFsbChTRUxFQ1RPUikuZm9yRWFjaChpbWcgPT4gaGFuZGxlcihpbWcgYXMgSFRNTEltYWdlRWxlbWVudCkpXG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgfVxuXG4gICAgbXV0YXRpb25zTGlzdC5mb3JFYWNoKG11dGF0aW9uID0+IHtcbiAgICAgIGlmIChtdXRhdGlvbi50eXBlID09PSAnY2hpbGRMaXN0Jykge1xuICAgICAgICBwcm9jZXNzTm9kZXMobXV0YXRpb24ucmVtb3ZlZE5vZGVzLCB0aGlzLnVub2JzZXJ2ZUltYWdlLmJpbmQodGhpcykpXG4gICAgICAgIHByb2Nlc3NOb2RlcyhtdXRhdGlvbi5hZGRlZE5vZGVzLCB0aGlzLm9ic2VydmVJbWFnZS5iaW5kKHRoaXMpKVxuICAgICAgfVxuICAgIH0pXG4gIH1cbn0iLCIvKipcbiAqIENvbnZlcnRzIHRoZSBmaXJzdCBjaGFyYWN0ZXIgb2Ygc3RyaW5nIHRvIHVwcGVyIGNhc2UuXG4gKiBAcGFyYW0ge3N0cmluZ30gc3RyIC0gVGhlIHN0cmluZyB0byBjb252ZXJ0XG4gKiBAcmV0dXJucyB7c3RyaW5nfSBUaGUgY29udmVydGVkIHN0cmluZ1xuICovXG5leHBvcnQgZnVuY3Rpb24gdXBwZXJGaXJzdChzdHI6IHN0cmluZyk6IHN0cmluZyB7XG4gIGlmICghc3RyIHx8IHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSByZXR1cm4gc3RyIHx8ICcnO1xuICByZXR1cm4gc3RyLmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpICsgc3RyLnNsaWNlKDEpO1xufVxuXG4vKipcbiAqIENvbnZlcnRzIHN0cmluZyB0byBjYW1lbCBjYXNlLlxuICogQHBhcmFtIHtzdHJpbmd9IHN0ciAtIFRoZSBzdHJpbmcgdG8gY29udmVydFxuICogQHJldHVybnMge3N0cmluZ30gVGhlIGNhbWVsIGNhc2VkIHN0cmluZ1xuICovXG5leHBvcnQgZnVuY3Rpb24gY2FtZWxDYXNlKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKCFzdHIgfHwgdHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHJldHVybiAnJztcbiAgXG4gIC8vIFNwbGl0IG9uIHNwYWNlcywgZGFzaGVzLCB1bmRlcnNjb3JlcywgYW5kIGhhbmRsZSBtaXhlZCBjYXNlXG4gIHJldHVybiBzdHJcbiAgICAucmVwbGFjZSgvW15hLXpBLVowLTldKyguKS9nLCAoXywgY2hyKSA9PiBjaHIudG9VcHBlckNhc2UoKSlcbiAgICAucmVwbGFjZSgvXltBLVpdLywgY2hyID0+IGNoci50b0xvd2VyQ2FzZSgpKVxuICAgIC5yZXBsYWNlKC8oW0EtWl0rKShbQS1aXVthLXpdKS9nLCAnJDFfJDInKVxuICAgIC5yZXBsYWNlKC8oW2EtelxcZF0pKFtBLVpdKS9nLCAnJDFfJDInKVxuICAgIC50b0xvd2VyQ2FzZSgpXG4gICAgLnJlcGxhY2UoL18rKC4pL2csIChfLCBjaHIpID0+IGNoci50b1VwcGVyQ2FzZSgpKTtcbn1cblxuLyoqXG4gKiBDb252ZXJ0cyBzdHJpbmcgdG8gc3RhcnQgY2FzZSAoZWFjaCB3b3JkIGNhcGl0YWxpemVkIHdpdGggc3BhY2VzKS5cbiAqIEBwYXJhbSB7c3RyaW5nfSBzdHIgLSBUaGUgc3RyaW5nIHRvIGNvbnZlcnRcbiAqIEByZXR1cm5zIHtzdHJpbmd9IFRoZSBzdGFydCBjYXNlZCBzdHJpbmdcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHN0YXJ0Q2FzZShzdHI6IHN0cmluZyk6IHN0cmluZyB7XG4gIGlmICghc3RyIHx8IHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSByZXR1cm4gJyc7XG4gIFxuICByZXR1cm4gc3RyXG4gICAgLy8gSW5zZXJ0IHNwYWNlIGJlZm9yZSB1cHBlcmNhc2UgbGV0dGVycyBpbiBjYW1lbENhc2VcbiAgICAucmVwbGFjZSgvKFthLXpdKShbQS1aXSkvZywgJyQxICQyJylcbiAgICAvLyBSZXBsYWNlIG5vbi1hbHBoYW51bWVyaWMgY2hhcmFjdGVycyB3aXRoIHNwYWNlc1xuICAgIC5yZXBsYWNlKC9bXmEtekEtWjAtOV0rL2csICcgJylcbiAgICAvLyBTcGxpdCBpbnRvIHdvcmRzIGFuZCBjYXBpdGFsaXplIGVhY2hcbiAgICAuc3BsaXQoJyAnKVxuICAgIC5maWx0ZXIod29yZCA9PiB3b3JkLmxlbmd0aCA+IDApXG4gICAgLm1hcCh3b3JkID0+IHdvcmQuY2hhckF0KDApLnRvVXBwZXJDYXNlKCkgKyB3b3JkLnNsaWNlKDEpLnRvTG93ZXJDYXNlKCkpXG4gICAgLmpvaW4oJyAnKTtcbn1cblxuLyoqXG4gKiBQbHVyYWxpemVzIHRoZSB1bml0IGZvciB0aGUgbnViZXIgcGFzc2VkIGluLlxuICogVXNhZ2UgbWlycm9ycyB0aGUgU2hvcGlmeSAncGx1cmFsaXplJyBzdHJpbmcgZmlsdGVyXG4gKlxuICogQHBhcmFtIHtOdW1iZXJ9IG51bWJlclxuICogQHBhcmFtIHtTdHJpbmd9IHNpbmd1bGFyXG4gKiBAcGFyYW0ge1N0cmluZ30gcGx1cmFsXG4gKiBAcmV0dXJuIHtTdHJpbmd9XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwbHVyYWxpemUobnVtYmVyOiBudW1iZXIsIHNpbmd1bGFyOiBzdHJpbmcsIHBsdXJhbD86IHN0cmluZyk6IHN0cmluZyB7XG4gIGxldCBvdXRwdXQgPSAnJztcblxuICBpZiAobnVtYmVyID09PSAxKSB7XG4gICAgb3V0cHV0ID0gc2luZ3VsYXI7XG4gIH1cbiAgZWxzZSB7XG4gICAgb3V0cHV0ID0gcGx1cmFsIHx8IGAke3Npbmd1bGFyfXNgOyAvLyBsYXN0IHJlc29ydCwgdHVybiBzaW5ndWxhciBpbnRvIGEgcGx1cmFsXG4gIH1cbiAgXG4gIHJldHVybiBvdXRwdXQ7XG59XG5cbi8qKlxuICogQ29udmVydHMgYSBzdHJpbmcgdG8gYSBoYW5kbGUsIGUuZy4gXCJQcm9kdWN0IE5hbWVcIiBiZWNvbWVzIFwicHJvZHVjdC1uYW1lXCJcbiAqXG4gKiBAcGFyYW0ge3N0cmluZ30gc3RyIC0gVGhlIHN0cmluZyB0byBiZSBjb252ZXJ0ZWQgdG8gYSBoYW5kbGUuXG4gKiBAcmV0dXJucyB7c3RyaW5nfSBBIHZhbGlkIFNob3BpZnkgaGFuZGxlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gdG9IYW5kbGUoc3RyOiBzdHJpbmcpOiBzdHJpbmcge1xuICByZXR1cm4gc3RyLnRvTG93ZXJDYXNlKCkucmVwbGFjZSgvW15hLXowLTldKy9nLCAnLScpLnJlcGxhY2UoLy0kLywgJycpLnJlcGxhY2UoL14tLywgJycpO1xufVxuXG4vKipcbiAqIEdldHMgYSBzdHJpbmcgZnJvbSB0aGUgYXBwLnN0cmluZ3Mgb2JqZWN0IGRlZmluZWQgaW4gdGhlIGhlYWQtc2NyaXB0cy5saXF1aWQgZmlsZS5cbiAqIEBwYXJhbSBrZXkgLSBUaGUga2V5IG9mIHRoZSBzdHJpbmcgdG8gZ2V0LlxuICogQHBhcmFtIGZhbGxiYWNrIC0gVGhlIGZhbGxiYWNrIHN0cmluZyB0byByZXR1cm4gaWYgdGhlIGtleSBpcyBub3QgZm91bmQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRBcHBTdHJpbmcoa2V5OiBzdHJpbmcsIGZhbGxiYWNrOiBzdHJpbmcgPSAnJyk6IHN0cmluZyB7XG4gIHJldHVybiB3aW5kb3cuYXBwPy5zdHJpbmdzPy5ba2V5XSB8fCBmYWxsYmFja1xufSIsImltcG9ydCB7IHVwcGVyRmlyc3QsIGNhbWVsQ2FzZSB9IGZyb20gJ0AvY29yZS91dGlscy9zdHJpbmcnXG5cbi8qKlxuICogQ2hlY2tzIGlmIGB2YWx1ZWAgaXMgdGhlIGxhbmd1YWdlIHR5cGUgb2YgYE9iamVjdGAuIFxuICogKGUuZy4gYXJyYXlzLCBmdW5jdGlvbnMsIG9iamVjdHMsIHJlZ2V4ZXMsIGBuZXcgTnVtYmVyKDApYCwgYW5kIGBuZXcgU3RyaW5nKCcnKWApXG4gKlxuICogQHBhcmFtIHsqfSB2YWx1ZSBUaGUgdmFsdWUgdG8gY2hlY2suXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gUmV0dXJucyBgdHJ1ZWAgaWYgYHZhbHVlYCBpcyBhbiBvYmplY3QsIGVsc2UgYGZhbHNlYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzT2JqZWN0KHZhbHVlOiB1bmtub3duKTogYm9vbGVhbiB7XG4gIGNvbnN0IHR5cGUgPSB0eXBlb2YgdmFsdWU7XG4gIHJldHVybiB2YWx1ZSAhPSBudWxsICYmICh0eXBlID09PSAnb2JqZWN0JyB8fCB0eXBlID09PSAnZnVuY3Rpb24nKTtcbn1cblxuLyoqXG4gKiBDaGVjayBpZiB3ZSdyZSBydW5uaW5nIHRoZSB0aGVtZSBpbnNpZGUgdGhlIHRoZW1lIGVkaXRvclxuICpcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzVGhlbWVFZGl0b3IoKTogYm9vbGVhbiB7XG4gIHJldHVybiB3aW5kb3cuU2hvcGlmeT8uZGVzaWduTW9kZSA/PyBmYWxzZVxufVxuXG4vKipcbiAqIENvbnN0cnVjdHMgYW4gb2JqZWN0IG9mIGtleSAvIHZhbHVlIHBhaXJzIG91dCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGUgcXVlcnkgc3RyaW5nXG4gKlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0UXVlcnlQYXJhbXMoKTogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgYm9vbGVhbj4ge1xuICBjb25zdCBxdWVyeVBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgYm9vbGVhbj4gPSB7fVxuICBjb25zdCBwYXJhbXMgPSBuZXcgVVJMU2VhcmNoUGFyYW1zKHdpbmRvdy5sb2NhdGlvbi5zZWFyY2gpXG5cbiAgZm9yIChjb25zdCBba2V5LCB2YWx1ZV0gb2YgQXJyYXkuZnJvbShwYXJhbXMuZW50cmllcygpKSkge1xuICAgIHF1ZXJ5UGFyYW1zW2tleV0gPSB2YWx1ZSB8fCB0cnVlXG4gIH1cblxuICByZXR1cm4gcXVlcnlQYXJhbXNcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSAzMiBiaXQgaW50ZWdlciBmcm9tIGEgc3RyaW5nXG4gKiBVc2VmdWwgZm9yIGhhc2hpbmcgY29udGVudCBpbnRvIGEgc29tZS13aGF0IHVuaXF1ZSBpZGVudGlmaWVyIHRvIHVzZSBmb3IgY29va2llcy5cbiAqIFJlZmVyZW5jZSAtIGh0dHBzOi8vc3RhY2tvdmVyZmxvdy5jb20vYS83NjE2NDg0XG4gKlxuICovXG5leHBvcnQgZnVuY3Rpb24gaGFzaEZyb21TdHJpbmcoc3RyaW5nOiBzdHJpbmcpOiBudW1iZXIge1xuICBsZXQgaGFzaCA9IDA7XG4gIGxldCBpO1xuICBsZXQgY2hyO1xuXG4gIGlmIChzdHJpbmcubGVuZ3RoID09PSAwKSByZXR1cm4gaGFzaDtcblxuICBmb3IgKGkgPSAwOyBpIDwgc3RyaW5nLmxlbmd0aDsgaSsrKSB7XG4gICAgY2hyICAgPSBzdHJpbmcuY2hhckNvZGVBdChpKTtcbiAgICBoYXNoICA9ICgoaGFzaCA8PCA1KSAtIGhhc2gpICsgY2hyO1xuICAgIC8vIENvbnZlcnQgdG8gMzJiaXQgaW50ZWdlclxuICAgIGhhc2ggfD0gMDtcbiAgfVxuXG4gIHJldHVybiBoYXNoO1xufVxuXG4vKipcbiAqIEJyb3dzZXIgY29va2llcyBhcmUgcmVxdWlyZWQgdG8gdXNlIHRoZSBjYXJ0LiBUaGlzIGZ1bmN0aW9uIGNoZWNrcyBpZlxuICogY29va2llcyBhcmUgZW5hYmxlZCBpbiB0aGUgYnJvd3Nlci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvb2tpZXNFbmFibGVkKCk6IGJvb2xlYW4ge1xuICBpZiAobmF2aWdhdG9yLmNvb2tpZUVuYWJsZWQpIHtcbiAgICByZXR1cm4gdHJ1ZVxuICB9XG5cbiAgZG9jdW1lbnQuY29va2llID0gJ3Rlc3Rjb29raWU9MTsgU2FtZVNpdGU9U3RyaWN0OyBTZWN1cmUnXG4gIGNvbnN0IGNvb2tpZUVuYWJsZWQgPSBkb2N1bWVudC5jb29raWUuaW5jbHVkZXMoJ3Rlc3Rjb29raWUnKVxuXG4gIC8vIFJlbW92ZSBhZnRlciBjaGVja2luZ1xuICBkb2N1bWVudC5jb29raWUgPSAndGVzdGNvb2tpZT07IGV4cGlyZXM9VGh1LCAwMSBKYW4gMTk3MCAwMDowMDowMCBHTVQ7IFNhbWVTaXRlPVN0cmljdDsgU2VjdXJlJ1xuXG4gIHJldHVybiBjb29raWVFbmFibGVkXG59XG5cbi8qKlxuICogUGVyZm9ybXMgYSBwb3N0IHJlcXVlc3QgYnkgd2F5IG9mIGEgZm9ybSBzdWJtaXRcbiAqIFB1bGxlZCBmcm9tIFNob3BpZnkncyBzaG9waWZ5X2NvbW1vbi5qc1xuICpcbiAqIEBwYXJhbSB7U3RyaW5nfSB0IC0gdXJsXG4gKiBAcmV0dXJuIHtPYmplY3R9IGUgLSBwYXJhbWV0ZXJzXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwb3N0TGluayh0OiBzdHJpbmcsIGU6IHsgbWV0aG9kPzogc3RyaW5nLCBwYXJhbWV0ZXJzPzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB9ID0ge30pOiB2b2lkIHtcbiAgY29uc3QgbiA9IChlID0gZSB8fCB7fSkubWV0aG9kIHx8ICdwb3N0JztcbiAgY29uc3QgaSA9IGUucGFyYW1ldGVycyB8fCB7fTtcbiAgY29uc3QgbyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2Zvcm0nKTtcblxuICBmb3IgKGNvbnN0IHIgaW4gby5zZXRBdHRyaWJ1dGUoJ21ldGhvZCcsIG4pLCBvLnNldEF0dHJpYnV0ZSgnYWN0aW9uJywgdCksIGkpIHtcbiAgICBjb25zdCBsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaW5wdXQnKTtcbiAgICBsLnNldEF0dHJpYnV0ZSgndHlwZScsICdoaWRkZW4nKTtcbiAgICBsLnNldEF0dHJpYnV0ZSgnbmFtZScsIHIpO1xuICAgIGwuc2V0QXR0cmlidXRlKCd2YWx1ZScsIGlbcl0pO1xuICAgIG8uYXBwZW5kQ2hpbGQobCk7XG4gIH1cblxuICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKG8pO1xuICBvLnN1Ym1pdCgpO1xuICBkb2N1bWVudC5ib2R5LnJlbW92ZUNoaWxkKG8pO1xufVxuXG5cbi8qKlxuICogUmV0dXJucyBhIHN0cmluZyB3aXRoIGFsbCBIVE1MIGVudGl0aWVzIGRlY29kZWRcbiAqIFNlZTogaHR0cHM6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMTE0NzM1OS9ob3ctdG8tZGVjb2RlLWh0bWwtZW50aXRpZXMtdXNpbmctanF1ZXJ5I2Fuc3dlci0xMzk1OTU0XG4gKlxuICogQHBhcmFtIHtTdHJpbmd9IGVuY29kZWRTdHJpbmdcbiAqIEByZXR1cm4ge1N0cmluZ31cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRlY29kZUVudGl0aWVzKGVuY29kZWRTdHJpbmc6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHRleHRBcmVhID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndGV4dGFyZWEnKTtcbiAgdGV4dEFyZWEuaW5uZXJIVE1MID0gZW5jb2RlZFN0cmluZztcbiAgcmV0dXJuIHRleHRBcmVhLnZhbHVlO1xufVxuXG4vKipcbiAqIENoZWNrcyBpZiBhIHVybCBpcyBhbiBleHRlcm5hbCBsaW5rIG9yIG5vdFxuICpcbiAqIEBwYXJhbSB7U3RyaW5nfSB1cmxcbiAqIEByZXR1cm4ge0Jvb2x9XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpc0V4dGVybmFsKHVybDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIGNvbnN0IG1hdGNoID0gdXJsLm1hdGNoKC9eKFteOlxcLz8jXSs6KT8oPzpcXC9cXC8oW15cXC8/I10qKSk/KFtePyNdKyk/KFxcP1teI10qKT8oIy4qKT8vKTtcbiAgaWYgKCFtYXRjaCkgcmV0dXJuIGZhbHNlO1xuICBpZiAodHlwZW9mIG1hdGNoWzFdID09PSAnc3RyaW5nJyAmJiBtYXRjaFsxXS5sZW5ndGggPiAwICYmIG1hdGNoWzFdLnRvTG93ZXJDYXNlKCkgIT09IGxvY2F0aW9uLnByb3RvY29sKSByZXR1cm4gdHJ1ZTtcbiAgaWYgKHR5cGVvZiBtYXRjaFsyXSA9PT0gJ3N0cmluZycgJiYgbWF0Y2hbMl0ubGVuZ3RoID4gMCAmJiBtYXRjaFsyXS5yZXBsYWNlKG5ldyBSZWdFeHAoXCI6KFwiK3tcImh0dHA6XCI6ODAsXCJodHRwczpcIjo0NDN9W2xvY2F0aW9uLnByb3RvY29sXStcIik/JFwiKSwgXCJcIikgIT09IGxvY2F0aW9uLmhvc3QpIHJldHVybiB0cnVlO1xuICByZXR1cm4gZmFsc2U7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByYW5kb20obWluID0gMCwgbWF4ID0gMSk6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAobWF4IC0gbWluICsgMSkgKyBtaW4pOyAgICAgXG59XG5cbi8qKlxuICogUGFkcyBhIG51bWJlciB3aXRoIGxlYWRpbmcgY2hhcmFjdGVyICh6KSB1cCB0byB0aGUgc3BlY2lmaWVkIHdpZHRoXG4gKlxuICogQHBhcmFtIHtOdW1iZXJ9IG51bVxuICogQHBhcmFtIHtOdW1iZXJ9IHdpZHRoXG4gKiBAcGFyYW0ge1N0cmluZ30gcGFkIHZhbHVlIC0gZGVmYXVsdCBpcyAnMCdcbiAqIEByZXR1cm4ge051bWJlcn1cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBhZChudW06IG51bWJlciwgd2lkdGg6IG51bWJlciwgej86IHN0cmluZyk6IHN0cmluZyB7XG4gIHogPSB6ID8/ICcwJztcbiAgY29uc3QgbiA9IG51bSArICcnO1xuXG4gIHJldHVybiBuLmxlbmd0aCA+PSB3aWR0aCA/IG4gOiBuZXcgQXJyYXkod2lkdGggLSBuLmxlbmd0aCArIDEpLmpvaW4oeikgKyBuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXAobnVtOiBudW1iZXIsIGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KE1hdGgubWluKG51bSwgTWF0aC5tYXgoYSwgYikpLCBNYXRoLm1pbihhLCBiKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVkaXRzKCk6IHZvaWQge1xuICBpZiAod2luZG93ICYmIHdpbmRvdy5sb2NhdGlvbiAmJiB3aW5kb3cubG9jYXRpb24uaG9zdG5hbWUgIT09ICdsb2NhbGhvc3QnKSB7XG4gICAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLWNvbnNvbGVcbiAgICBjb25zb2xlLmxvZygnJWNkZXNpZ24gKyBkZXZlbG9wbWVudCBjb3VydGVzeSBvZi4uLicsICdmb250LWZhbWlseTogSGVsdmV0aWNhOyBmb250LXNpemU6IDExcHg7Jyk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRhcmdldEJsYW5rRXh0ZXJuYWxMaW5rcygpOiB2b2lkIHsgXG4gIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEFuY2hvckVsZW1lbnQ+KCdhW2hyZWZdJykuZm9yRWFjaChsaW5rID0+IHtcbiAgICBpZiAobGluay5wcm90b2NvbC5zdGFydHNXaXRoKCdodHRwJykgJiYgbGluay5ob3N0bmFtZSAhPT0gbG9jYXRpb24uaG9zdG5hbWUpIHtcbiAgICAgIGxpbmsudGFyZ2V0ID0gJ19ibGFuaydcbiAgICAgIGxpbmsuc2V0QXR0cmlidXRlKCdhcmlhLWRlc2NyaWJlZGJ5JywgJ2ExMXktbmV3LXdpbmRvdy1tZXNzYWdlJylcbiAgICB9XG4gIH0pXG59XG5cbi8qKlxuICogRW5zdXJlIHdlIGFyZSB3b3JraW5nIHdpdGggYSB2YWxpZCBxdWFudGl0eVxuICpcbiAqIEBwYXJhbSB7bnVtYmVyfHN0cmluZ30gcXR5XG4gKiBAcGFyYW0ge251bWJlcn0gZGVmYXVsdFF0eVxuICogQHJldHVybiB7bnVtYmVyfSAtIEludGVnZXIgcXVhbnRpdHkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB2YWxpZGF0ZVF0eShxdHk6IG51bWJlciB8IHN0cmluZywgZGVmYXVsdFF0eSA9IDEpOiBudW1iZXIge1xuICBjb25zdCBudW0gPSBOdW1iZXIocXR5KTtcbiAgcmV0dXJuIE51bWJlci5pc0ludGVnZXIobnVtKSAmJiAhTnVtYmVyLmlzTmFOKG51bSkgPyBudW0gOiBkZWZhdWx0UXR5O1xufVxuXG4vKipcbiAqIFJldHVybnMgYW4gaW5kZXggaW4gdGhlIGFycmF5IGJ5IHdyYXBwaW5nIGFyb3VuZCBpZiB0aGUgc3BlY2lmaWVkIGluZGV4IGRvZXMgbm90IGV4aXN0IGluIGFyci5sZW5ndGggLSAxXG4gKlxuICogQHBhcmFtIHtBcnJheX0gYXJyXG4gKiBAcGFyYW0ge251bWJlcn0gaW5kZXhcbiAqIEByZXR1cm4ge251bWJlcn0gLSBpbmRleFxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0V3JhcHBlZEluZGV4KGFycjogdW5rbm93bltdLCBpbmRleDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgbGVuID0gYXJyLmxlbmd0aFxuXG4gIHJldHVybiAoKGluZGV4ICUgbGVuKSArIGxlbikgJSBsZW5cbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSBwc2V1ZG8tcmFuZG9tIG51bWJlciBiYXNlZCBvbiBhIHNlZWQuXG4gKlxuICogQHBhcmFtIHtudW1iZXJ9IFtzZWVkPTAuMV0gLSBUaGUgc2VlZCB1c2VkIHRvIGdlbmVyYXRlIHRoZSBwc2V1ZG8tcmFuZG9tIG51bWJlci4gRGVmYXVsdHMgdG8gMC4xIGlmIG5vdCBwcm92aWRlZC5cbiAqIEByZXR1cm5zIHtudW1iZXJ9IEEgcHNldWRvLXJhbmRvbSBudW1iZXIgYmV0d2VlbiAwIGFuZCAxLlxuICovXG5leHBvcnQgY29uc3QgcmFuZG9tRnJvbVNlZWQgPSAoc2VlZCA9IDAuMSk6IG51bWJlciA9PiB7XG4gIGNvbnN0IHggPSBNYXRoLnNpbihzZWVkKSAqIDEwMDBcblxuICByZXR1cm4geCAtIE1hdGguZmxvb3IoeClcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSB1bmlxdWUgaWRlbnRpZmllciAoVVVJRCkgYmFzZWQgb24gdGhlIGN1cnJlbnQgdGltZXN0YW1wLlxuICpcbiAqIEBwYXJhbSB7bnVtYmVyfSBbbGVuZ3RoPTldIC0gVGhlIGxlbmd0aCBvZiB0aGUgVVVJRCB0byBiZSBnZW5lcmF0ZWQuIERlZmF1bHRzIHRvIDkgY2hhcmFjdGVycy5cbiAqIEByZXR1cm5zIHtzdHJpbmd9IEEgdW5pcXVlIGlkZW50aWZpZXIgKFVVSUQpIG9mIHRoZSBzcGVjaWZpZWQgbGVuZ3RoLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0VVVJRChsZW5ndGggPSA5KTogc3RyaW5nIHtcbiAgcmV0dXJuIHJhbmRvbUZyb21TZWVkKERhdGUubm93KCkpLnRvU3RyaW5nKDM2KS5zbGljZSgyLCBsZW5ndGggKyAyKVxufVxuXG4vKipcbiAqIENvbnZlcnRzIGEgc3RyaW5nIHRvIGEgUGFzY2FsQ2FzZSBzdHJpbmcsIGUuZy4gXCJQcm9kdWN0IE5hbWVcIiBiZWNvbWVzIFwiUHJvZHVjdE5hbWVcIlxuICpcbiAqIEBwYXJhbSB7c3RyaW5nfSBzdHIgLSBUaGUgc3RyaW5nIHRvIGJlIGNvbnZlcnRlZCB0byBQYXNjYWxDYXNlLlxuICogQHJldHVybnMge3N0cmluZ30gQSBQYXNjYWxDYXNlIHN0cmluZy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHRvUGFzY2FsQ2FzZShzdHI6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiB1cHBlckZpcnN0KGNhbWVsQ2FzZShzdHIpKVxufVxuXG4vKipcbiAqIENoZWNrcyBpZiB0aGUgZ2l2ZW4gdmFsdWUgaXMgYSB2YWxpZCBudW1iZXIuXG4gKlxuICogQHBhcmFtIHsqfSB2YWx1ZSAtIFRoZSB2YWx1ZSB0byBiZSBjaGVja2VkLlxuICogQHJldHVybnMge2Jvb2xlYW59IFRydWUgaWYgdGhlIHZhbHVlIGlzIGEgbnVtYmVyIGFuZCBub3QgTmFOLCBmYWxzZSBvdGhlcndpc2UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpc051bWJlcih2YWx1ZTogdW5rbm93bik6IGJvb2xlYW4ge1xuICByZXR1cm4gdHlwZW9mIHZhbHVlID09PSAnbnVtYmVyJyAmJiAhaXNOYU4odmFsdWUpO1xufVxuXG4vKipcbiAqIERldGVjdHMgaWYgdGhlIGN1cnJlbnQgZGV2aWNlIHN1cHBvcnRzIHRvdWNoIGV2ZW50cy5cbiAqIFxuICogQGZ1bmN0aW9uXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gUmV0dXJucyB0cnVlIGlmIHRoZSBkZXZpY2Ugc3VwcG9ydHMgdG91Y2ggZXZlbnRzLCBmYWxzZSBvdGhlcndpc2UuXG4gKi9cbmV4cG9ydCBjb25zdCBpc1RvdWNoID0gKCk6IGJvb2xlYW4gPT4ge1xuICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICByZXR1cm4gZmFsc2VcbiAgfVxuXG4gIHJldHVybiAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3cgfHxcbiAgICAgICAgIG5hdmlnYXRvci5tYXhUb3VjaFBvaW50cyA+IDBcbn1cblxuLyoqXG4gKiBSZXR1cm5zIHRydWUgaWYgdGhlIHByaW1hcnkgaW5wdXQgY2FuIGhvdmVyIChzaG93IGN1cnNvcikuXG4gKiBcbiAqIEBmdW5jdGlvblxuICogQHJldHVybnMge2Jvb2xlYW59IFxuICovXG5leHBvcnQgY29uc3QgcHJlZmVyc1BvaW50ZXIgPSAoKTogYm9vbGVhbiA9PiB7XG4gIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJykgcmV0dXJuIGZhbHNlXG5cbiAgcmV0dXJuIHdpbmRvdy5tYXRjaE1lZGlhKCcoaG92ZXI6IGhvdmVyKScpLm1hdGNoZXNcbn1cblxuLyoqXG4gKiBEZXRlY3RzIGlmIHRoZSBjdXJyZW50IGRldmljZSBzdXBwb3J0cyBXZWJHTC5cbiAqIFxuICogQGZ1bmN0aW9uXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn0gUmV0dXJucyB0cnVlIGlmIHRoZSBkZXZpY2Ugc3VwcG9ydHMgV2ViR0wsIGZhbHNlIG90aGVyd2lzZS5cbiAqL1xuZXhwb3J0IGNvbnN0IGhhc1dlYkdMU3VwcG9ydCA9ICgpOiBib29sZWFuID0+IHtcbiAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnKSByZXR1cm4gZmFsc2VcblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKVxuICBjb25zdCBnbCA9IGNhbnZhcy5nZXRDb250ZXh0KCd3ZWJnbCcpIHx8IGNhbnZhcy5nZXRDb250ZXh0KCdleHBlcmltZW50YWwtd2ViZ2wnKVxuXG4gIHJldHVybiAoZ2wgJiYgZ2wgaW5zdGFuY2VvZiBXZWJHTFJlbmRlcmluZ0NvbnRleHQpID8/IGZhbHNlXG59XG5cbi8qKlxuICogRGVib3VuY2VzIGEgZnVuY3Rpb24sIGVuc3VyaW5nIGl0IGlzIG9ubHkgY2FsbGVkIGFmdGVyIGEgc3BlY2lmaWVkIHdhaXQgdGltZSBoYXMgZWxhcHNlZFxuICogc2luY2UgdGhlIGxhc3QgdGltZSBpdCB3YXMgaW52b2tlZC5cbiAqIFxuICogQHBhcmFtIGZ1bmMgLSBUaGUgZnVuY3Rpb24gdG8gZGVib3VuY2UuXG4gKiBAcGFyYW0gd2FpdCAtIFRoZSBudW1iZXIgb2YgbWlsbGlzZWNvbmRzIHRvIGRlbGF5IChkZWZhdWx0OiAyMDApLlxuICogQHJldHVybnMgQSBkZWJvdW5jZWQgdmVyc2lvbiBvZiB0aGUgZnVuY3Rpb24gd2l0aCBhIGAuY2FuY2VsKClgIG1ldGhvZCB0byBjbGVhciBhbnkgcGVuZGluZyBleGVjdXRpb24uXG4gKi9cbmV4cG9ydCBjb25zdCBkZWJvdW5jZSA9IDxUIGV4dGVuZHMgKC4uLmFyZ3M6IGFueVtdKSA9PiB2b2lkPihmdW5jOiBULCB3YWl0ID0gMjAwKSA9PiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLWV4cGxpY2l0LWFueVxuICBsZXQgdGltZW91dDogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0VGltZW91dD4gfCB1bmRlZmluZWQ7IC8vIGZvciB0aGUgc2V0VGltZW91dCBmdW5jdGlvbiBhbmQgc28gaXQgY2FuIGJlIGNsZWFyZWRcbiAgZnVuY3Rpb24gZXhlY3V0ZWRGdW5jdGlvbiguLi5hcmdzOiBQYXJhbWV0ZXJzPFQ+KSB7IC8vIHRoZSBmdW5jdGlvbiByZXR1cm5lZCBmcm9tIGRlYm91bmNlXG4gICAgICBjb25zdCBsYXRlciA9ICgpID0+IHsgLy8gdGhpcyBpcyB0aGUgZGVsYXllZCBmdW5jdGlvblxuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lb3V0KTsgLy8gY2xlYXJzIHRoZSB0aW1lb3V0IHdoZW4gdGhlIGZ1bmN0aW9uIGlzIGNhbGxlZFxuICAgICAgICAgIGZ1bmMoLi4uYXJncyk7IC8vIGNhbGxzIHRoZSBmdW5jdGlvblxuICAgICAgfTtcbiAgICAgIGNsZWFyVGltZW91dCh0aW1lb3V0KTsgLy8gdGhpcyBjbGVhcnMgdGhlIHRpbWVvdXQgZWFjaCB0aW1lIHRoZSBmdW5jdGlvbiBpcyBydW4gYWdhaW4gcHJldmVudGluZyBsYXRlciBmcm9tIHJ1bm5pbmcgdW50aWwgd2Ugc3RvcCBjYWxsaW5nIHRoZSBmdW5jdGlvblxuICAgICAgdGltZW91dCA9IHNldFRpbWVvdXQobGF0ZXIsIHdhaXQpOyAvLyB0aGlzIHNldHMgdGhlIHRpbWUgb3V0IHRvIHJ1biBhZnRlciB0aGUgd2FpdCBwZXJpb2RcbiAgfTtcbiAgZXhlY3V0ZWRGdW5jdGlvbi5jYW5jZWwgPSBmdW5jdGlvbigpIHsgLy8gc28gY2FuIGJlIGNhbmNlbGxlZFxuICAgICAgY2xlYXJUaW1lb3V0KHRpbWVvdXQpOyAvLyBjbGVhcnMgdGhlIHRpbWVvdXRcbiAgfTtcbiAgcmV0dXJuIGV4ZWN1dGVkRnVuY3Rpb247XG59O1xuXG5leHBvcnQgY29uc3QgYXBwbHlSb290Q2xhc3NlcyA9ICgpOiB2b2lkID0+IHtcbiAgLy8gVXNlIHRoZXNlIHJvb3QgY2xhc3NlcyBhcyBzdHlsaW5nIGhvb2tzIGZvciBkaWZmZXJlbnQgYXBwbGljYXRpb24gc3RhdGVzXG4gIGlmICghcHJlZmVyc1BvaW50ZXIoKSkge1xuICAgIGRvY3VtZW50LmRvY3VtZW50RWxlbWVudC5jbGFzc0xpc3QuYWRkKCduby1ob3ZlcicpXG4gIH1cblxuICBpZiAoaXNUaGVtZUVkaXRvcigpKSB7XG4gICAgZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LmNsYXNzTGlzdC5hZGQoJ2lzLXRoZW1lLWVkaXRvcicpXG4gIH1cbiAgXG4gIC8vIEBOT1RFOiBUaGlzIGNsYXNzIHdhcyBvbmx5IHVzZWQgZm9yIHRoZSBib2R5IHJldmVhbCBhbmltYXRpb24gd2hpY2ggaGFzIGJlZW4gZGlzYWJsZWQuICBTZWUgYXBwLmNzcy5cbiAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCdpcy1sb2FkZWQnKVxufVxuIiwidHlwZSBEaXNhYmxlZEVsZW1lbnQgPSBIVE1MSW5wdXRFbGVtZW50IHwgSFRNTEJ1dHRvbkVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnRcblxuLyoqXG4gKiBDaGVja3MgaWYgdGhlIGdpdmVuIG9iamVjdCBpcyBhIERPTSBlbGVtZW50LlxuICogQHBhcmFtIHsqfSBvYmplY3QgLSBUaGUgb2JqZWN0IHRvIGNoZWNrLlxuICogQHJldHVybnMge2Jvb2xlYW59IFRydWUgaWYgdGhlIG9iamVjdCBpcyBhIERPTSBlbGVtZW50LCBmYWxzZSBvdGhlcndpc2UuXG4gKi9cbmV4cG9ydCBjb25zdCBpc0VsZW1lbnQgPSAob2JqZWN0OiB1bmtub3duKTogYm9vbGVhbiA9PiB7XG4gIGlmICghb2JqZWN0IHx8IHR5cGVvZiBvYmplY3QgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIGZhbHNlXG4gIH1cblxuICByZXR1cm4gb2JqZWN0IGluc3RhbmNlb2YgRWxlbWVudCB8fCBvYmplY3QgaW5zdGFuY2VvZiBEb2N1bWVudFxufVxuXG4vKipcbiAqIENoZWNrcyBpZiB0aGUgZ2l2ZW4gZWxlbWVudCBpcyBkaXNhYmxlZC5cbiAqIEBwYXJhbSB7RWxlbWVudH0gZWxlbWVudCAtIFRoZSBlbGVtZW50IHRvIGNoZWNrLlxuICogQHJldHVybnMge2Jvb2xlYW59IFRydWUgaWYgdGhlIGVsZW1lbnQgaXMgZGlzYWJsZWQsIGZhbHNlIG90aGVyd2lzZS5cbiAqL1xuZXhwb3J0IGNvbnN0IGlzRGlzYWJsZWQgPSAoZWxlbWVudDogRWxlbWVudCk6IGJvb2xlYW4gPT4ge1xuICBpZiAoIWVsZW1lbnQgfHwgZWxlbWVudC5ub2RlVHlwZSAhPT0gTm9kZS5FTEVNRU5UX05PREUpIHtcbiAgICByZXR1cm4gdHJ1ZVxuICB9XG5cbiAgaWYgKGVsZW1lbnQuY2xhc3NMaXN0LmNvbnRhaW5zKCdkaXNhYmxlZCcpKSB7XG4gICAgcmV0dXJuIHRydWVcbiAgfVxuXG4gIGlmICgnZGlzYWJsZWQnIGluIGVsZW1lbnQpIHtcbiAgICByZXR1cm4gKGVsZW1lbnQgYXMgRGlzYWJsZWRFbGVtZW50KS5kaXNhYmxlZFxuICB9ICBcblxuICByZXR1cm4gZWxlbWVudC5oYXNBdHRyaWJ1dGUoJ2Rpc2FibGVkJykgJiYgZWxlbWVudC5nZXRBdHRyaWJ1dGUoJ2Rpc2FibGVkJykgIT09ICdmYWxzZSdcbn1cblxuLyoqXG4gKiBDaGVja3MgaWYgdGhlIGdpdmVuIGVsZW1lbnQgaXMgdmlzaWJsZS5cbiAqIEBwYXJhbSB7RWxlbWVudH0gZWxlbWVudCAtIFRoZSBlbGVtZW50IHRvIGNoZWNrLlxuICogQHJldHVybnMge2Jvb2xlYW59IFRydWUgaWYgdGhlIGVsZW1lbnQgaXMgdmlzaWJsZSwgZmFsc2Ugb3RoZXJ3aXNlLlxuICovXG5leHBvcnQgY29uc3QgaXNWaXNpYmxlID0gKGVsZW1lbnQ6IEVsZW1lbnQpOiBib29sZWFuID0+IHtcbiAgaWYgKCFpc0VsZW1lbnQoZWxlbWVudCkgfHwgZWxlbWVudC5nZXRDbGllbnRSZWN0cygpLmxlbmd0aCA9PT0gMCkge1xuICAgIHJldHVybiBmYWxzZVxuICB9XG5cbiAgLy8gaGlkZGVuPVwidW50aWwtZm91bmRcIiBoaWRlcyB3aXRoIGNvbnRlbnQtdmlzaWJpbGl0eSwgc28gdGhlIGVsZW1lbnQgc3RpbGwgaGFzIGEgYm94XG4gIGlmIChlbGVtZW50LmNsb3Nlc3QoJ1toaWRkZW49XCJ1bnRpbC1mb3VuZFwiXScpKSB7XG4gICAgcmV0dXJuIGZhbHNlXG4gIH1cblxuICBjb25zdCBlbGVtZW50SXNWaXNpYmxlID0gZ2V0Q29tcHV0ZWRTdHlsZShlbGVtZW50KS5nZXRQcm9wZXJ0eVZhbHVlKCd2aXNpYmlsaXR5JykgPT09ICd2aXNpYmxlJ1xuICAvLyBIYW5kbGUgYGRldGFpbHNgIGVsZW1lbnQgYXMgaXRzIGNvbnRlbnQgbWF5IGZhbHNpZSBhcHBlYXIgdmlzaWJsZSB3aGVuIGl0IGlzIGNsb3NlZFxuICBjb25zdCBjbG9zZWREZXRhaWxzID0gZWxlbWVudC5jbG9zZXN0KCdkZXRhaWxzOm5vdChbb3Blbl0pJylcblxuICBpZiAoIWNsb3NlZERldGFpbHMpIHtcbiAgICByZXR1cm4gZWxlbWVudElzVmlzaWJsZVxuICB9XG5cbiAgaWYgKGNsb3NlZERldGFpbHMgIT09IGVsZW1lbnQpIHtcbiAgICBjb25zdCBzdW1tYXJ5ID0gZWxlbWVudC5jbG9zZXN0KCdzdW1tYXJ5JylcbiAgICBpZiAoc3VtbWFyeSAmJiBzdW1tYXJ5LnBhcmVudE5vZGUgIT09IGNsb3NlZERldGFpbHMpIHtcbiAgICAgIHJldHVybiBmYWxzZVxuICAgIH1cblxuICAgIGlmIChzdW1tYXJ5ID09PSBudWxsKSB7XG4gICAgICByZXR1cm4gZmFsc2VcbiAgICB9XG4gIH1cblxuICByZXR1cm4gZWxlbWVudElzVmlzaWJsZVxufVxuXG4vKipcbiAqIEdldHMgYWxsIGZvY3VzYWJsZSBjaGlsZHJlbiBvZiBhIGdpdmVuIGVsZW1lbnQuXG4gKiBAcGFyYW0gZWxlbWVudCAtIFRoZSBwYXJlbnQgZWxlbWVudCB0byBzZWFyY2ggd2l0aGluLlxuICogQHJldHVybnMgQW4gYXJyYXkgb2YgZm9jdXNhYmxlIGNoaWxkIGVsZW1lbnRzLlxuICovXG5leHBvcnQgY29uc3QgZ2V0Rm9jdXNhYmxlQ2hpbGRyZW4gPSAoZWxlbWVudDogRWxlbWVudCk6IEhUTUxFbGVtZW50W10gPT4ge1xuICBjb25zdCBmb2N1c2FibGVzID0gW1xuICAgICdhW2hyZWZdJyxcbiAgICAnYnV0dG9uJyxcbiAgICAnaW5wdXQnLFxuICAgICd0ZXh0YXJlYScsXG4gICAgJ3NlbGVjdCcsXG4gICAgJ2RldGFpbHMnLFxuICAgICdbdGFiaW5kZXhdOm5vdChbdGFiaW5kZXhePVwiLVwiXSknLFxuICAgICdbY29udGVudGVkaXRhYmxlPVwidHJ1ZVwiXSdcbiAgXS5qb2luKCcsJylcblxuICBjb25zdCBjaGlsZHJlbiA9IEFycmF5LmZyb20oZWxlbWVudC5xdWVyeVNlbGVjdG9yQWxsKGZvY3VzYWJsZXMpKSBhcyBIVE1MRWxlbWVudFtdXG5cbiAgcmV0dXJuIGNoaWxkcmVuLmZpbHRlcihlbCA9PiAhaXNEaXNhYmxlZChlbCkgJiYgaXNWaXNpYmxlKGVsKSkgIFxufVxuXG4vKipcbiAqIFdyYXBzIHRoZSBnaXZlbiBlbGVtZW50IGluIGEgd3JhcHBlciBlbGVtZW50LlxuICogQHBhcmFtIGVsZW1lbnQgLSBUaGUgZWxlbWVudCB0byB3cmFwLlxuICogQHBhcmFtIHdyYXBwZXJTZWxlY3RvciAtIFRoZSBzZWxlY3RvciBvZiB0aGUgd3JhcHBlciBlbGVtZW50LlxuICogQHBhcmFtIHdyYXBwZXJDbGFzcyAtIFRoZSBjbGFzcyB0byBhZGQgdG8gdGhlIHdyYXBwZXIgZWxlbWVudC5cbiAqL1xuZXhwb3J0IGNvbnN0IHdyYXAgPSAoZWxlbWVudDogRWxlbWVudCwgd3JhcHBlclNlbGVjdG9yOiBzdHJpbmcsIHdyYXBwZXJDbGFzczogc3RyaW5nKTogdm9pZCA9PiB7XG4gIGNvbnN0IHdyYXBwZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHdyYXBwZXJTZWxlY3RvcilcbiAgd3JhcHBlci5jbGFzc0xpc3QuYWRkKHdyYXBwZXJDbGFzcylcbiAgZWxlbWVudC5yZXBsYWNlV2l0aCh3cmFwcGVyKVxuICB3cmFwcGVyLmFwcGVuZENoaWxkKGVsZW1lbnQpXG59XG5cbmV4cG9ydCBjb25zdCBnZXREb21Gcm9tU3RyaW5nID0gKHN0cmluZzogc3RyaW5nKTogRG9jdW1lbnQgPT4ge1xuICByZXR1cm4gbmV3IERPTVBhcnNlcigpLnBhcnNlRnJvbVN0cmluZyhzdHJpbmcsICd0ZXh0L2h0bWwnKVxufVxuXG4vKipcbiAqIEZldGNoZXMgdGhlIERPTSBmcm9tIHRoZSBnaXZlbiBVUkwuXG4gKiBAcGFyYW0gdXJsIC0gVGhlIFVSTCB0byBmZXRjaCB0aGUgRE9NIGZyb20uXG4gKiBAcmV0dXJucyBUaGUgRE9NLlxuICovXG5leHBvcnQgY29uc3QgZmV0Y2hEb20gPSBhc3luYyAodXJsOiBzdHJpbmcgfCBVUkwsIHNpZ25hbD86IEFib3J0U2lnbmFsKTogUHJvbWlzZTxEb2N1bWVudCB8IHVuZGVmaW5lZD4gPT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgZmV0Y2godXJsLCB7IHNpZ25hbCB9KVxuXG4gICAgaWYgKCFyZXNwb25zZS5vaykgdGhyb3cgbmV3IEVycm9yKCdOZXR3b3JrIHJlc3BvbnNlIHdhcyBub3Qgb2snKVxuXG4gICAgY29uc3QgcmVzcG9uc2VUZXh0ID0gYXdhaXQgcmVzcG9uc2UudGV4dCgpXG4gICAgY29uc3QgZG9tID0gZ2V0RG9tRnJvbVN0cmluZyhyZXNwb25zZVRleHQpXG5cbiAgICByZXR1cm4gZG9tXG4gIH1cbiAgY2F0Y2ggKGU6IHVua25vd24pIHtcbiAgICBpZiAoZSBpbnN0YW5jZW9mIEVycm9yICYmIGUubmFtZSA9PT0gJ0Fib3J0RXJyb3InKSB7XG4gICAgICBjb25zb2xlLmxvZygnRmV0Y2ggYWJvcnRlZCBieSB1c2VyJykgLy8gZXNsaW50LWRpc2FibGUtbGluZSBuby1jb25zb2xlXG4gICAgICByZXR1cm4gdW5kZWZpbmVkXG4gICAgfVxuXG4gICAgY29uc29sZS53YXJuKCdzb21ldGhpbmcgd2VudCB3cm9uZy4uLicsIGUpXG4gICAgcmV0dXJuIHVuZGVmaW5lZFxuICB9XG59IiwiaW1wb3J0IHsgZmV0Y2hEb20gfSBmcm9tICdAL2NvcmUvdXRpbHMvZG9tJ1xuaW1wb3J0IEJhc2VTZWN0aW9uIGZyb20gJ0Avc2VjdGlvbnMvYmFzZSdcblxuLy8gSW5zcGlyZWQgYnkgSG9yaXpvbidzIHNlY3Rpb24tcmVuZGVyZXIuanNcblxuLyoqXG4gKiBCdWlsZHMgYSBzZWN0aW9uIHJlbmRlcmluZyBVUkxcbiAqIEBwYXJhbSB7c3RyaW5nfSBzZWN0aW9uSWQgLSBUaGUgc2VjdGlvbiBJRFxuICogQHBhcmFtIHtVUkx9IHVybCAtIFRoZSBVUkwgdG8gcmVuZGVyIHRoZSBzZWN0aW9uIGZvclxuICogQHJldHVybnMge3N0cmluZ30gVGhlIHNlY3Rpb24gcmVuZGVyaW5nIFVSTFxuICovXG5mdW5jdGlvbiBidWlsZEZ1bGxVcmwoc2VjdGlvbklkOiBzdHJpbmcsIHVybDogVVJMKTogc3RyaW5nIHtcbiAgLy8gQ2xvbmUgdGhlIFVSTCB0byBhdm9pZCBtdXRhdGluZyB0aGUgb3JpZ2luYWxcbiAgY29uc3QgX3VybCA9IG5ldyBVUkwodXJsKVxuICAgICAgICBfdXJsLnNlYXJjaFBhcmFtcy5zZXQoJ3NlY3Rpb25faWQnLCBzZWN0aW9uSWQpXG4gICAgICAgIF91cmwuc2VhcmNoUGFyYW1zLnNvcnQoKVxuXG4gIHJldHVybiBfdXJsLnRvU3RyaW5nKClcbn1cblxuLyoqXG4gKiBSZXR1cm5zIGEgZGVlcCBjbG9uZSBvZiB0aGUgZG9jdW1lbnQgc28gdGhlIG9yaWdpbmFsIGNhbiBzdGF5IGluIGNhY2hlLlxuICogQXBwZW5kaW5nIG5vZGVzIGZyb20gdGhlIHJldHVybmVkIGRvY3VtZW50IHRvIHRoZSBsaXZlIERPTSB3b24ndCBtdXRhdGUgdGhlIGNhY2hlLlxuICovXG5mdW5jdGlvbiBjbG9uZURvY3VtZW50KGRvYzogRG9jdW1lbnQpOiBEb2N1bWVudCB7XG4gIHJldHVybiBkb2MuY2xvbmVOb2RlKHRydWUpIGFzIERvY3VtZW50XG59XG5cbmludGVyZmFjZSBQZW5kaW5nRmV0Y2gge1xuICBwcm9taXNlOiBQcm9taXNlPERvY3VtZW50IHwgdW5kZWZpbmVkPlxuICBjb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXJcbiAgd2FpdGVyczogU2V0PHN0cmluZz5cbn1cblxuY2xhc3MgU2VjdGlvblJlbmRlclNlcnZpY2Uge1xuICAjY2FjaGUgPSBuZXcgTWFwPHN0cmluZywgRG9jdW1lbnQ+KClcbiAgI3BlbmRpbmcgPSBuZXcgTWFwPHN0cmluZywgUGVuZGluZ0ZldGNoPigpXG4gICNhYm9ydEtleVRvVXJsID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKVxuXG4gIGNsZWFyQ2FjaGUoKSB7XG4gICAgdGhpcy4jY2FjaGUuY2xlYXIoKVxuICB9XG5cbiAgY2FjaGVTZWN0aW9uKHNlY3Rpb246IEJhc2VTZWN0aW9uKSB7XG4gICAgY29uc3QgdXJsID0gYnVpbGRGdWxsVXJsKHNlY3Rpb24uaWQsIG5ldyBVUkwod2luZG93LmxvY2F0aW9uLmhyZWYpKVxuXG4gICAgY29uc3QgZG9tID0gIG5ldyBET01QYXJzZXIoKS5wYXJzZUZyb21TdHJpbmcoc2VjdGlvbi5wYXJlbnQub3V0ZXJIVE1MLCAndGV4dC9odG1sJyk7XG5cbiAgICB0aGlzLiNjYWNoZS5zZXQodXJsLCBkb20pXG4gIH1cblxuICAvKipcbiAgICogRmV0Y2hlcyBhIHNlY3Rpb24ncyBET00sIHVzaW5nIGluLW1lbW9yeSBjYWNoZSBhbmQgcHJvbWlzZSBkZWR1cGxpY2F0aW9uLlxuICAgKiBGYWlsdXJlIOKAlCBhYm9ydCBvciBhIHJlYWwgZmV0Y2ggZXJyb3Ig4oCUIGFsd2F5cyByZXNvbHZlcyB0byB1bmRlZmluZWQ7IGl0XG4gICAqIG5ldmVyIGZhbGxzIGJhY2sgdG8gYSBzdGFsZSBjYWNoZWQgY29weSwgc28gY2FsbGVycyBjYW4ndCBtaXN0YWtlIG9sZFxuICAgKiBkYXRhIGZvciBhIGZyZXNoIHJlc3VsdC5cbiAgICpcbiAgICogQHBhcmFtIHVybCAtIFRoZSBmdWxsIFVSTCB0byBmZXRjaCAoaW5jbHVkaW5nIHNlYXJjaCBwYXJhbXMpXG4gICAqIEBwYXJhbSBhYm9ydEtleSAtIElmIHByb3ZpZGVkLCByZWdpc3RlcnMgdGhpcyBrZXkgYXMgYSB3YWl0ZXIgb24gdGhlIGluLWZsaWdodCBmZXRjaCBmb3IgYHVybGBcbiAgICovXG4gIGFzeW5jICNmZXRjaCh1cmw6IHN0cmluZywgdXNlQ2FjaGU6IGJvb2xlYW4sIGFib3J0S2V5Pzogc3RyaW5nKTogUHJvbWlzZTxEb2N1bWVudCB8IHVuZGVmaW5lZD4ge1xuICAgIGNvbnN0IHBlbmRpbmcgPSB0aGlzLiNwZW5kaW5nLmdldCh1cmwpXG5cbiAgICBpZiAocGVuZGluZykge1xuICAgICAgaWYgKGFib3J0S2V5KSBwZW5kaW5nLndhaXRlcnMuYWRkKGFib3J0S2V5KVxuICAgICAgcmV0dXJuIHBlbmRpbmcucHJvbWlzZVxuICAgIH1cblxuICAgIGlmICh1c2VDYWNoZSAmJiB0aGlzLiNjYWNoZS5oYXModXJsKSkge1xuICAgICAgcmV0dXJuIGNsb25lRG9jdW1lbnQodGhpcy4jY2FjaGUuZ2V0KHVybCkhKVxuICAgIH1cblxuICAgIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKClcbiAgICBjb25zdCB3YWl0ZXJzID0gbmV3IFNldDxzdHJpbmc+KGFib3J0S2V5ID8gW2Fib3J0S2V5XSA6IFtdKVxuXG4gICAgY29uc3QgcHJvbWlzZSA9IGZldGNoRG9tKHVybCwgY29udHJvbGxlci5zaWduYWwpXG4gICAgICAudGhlbihkb20gPT4ge1xuICAgICAgICBpZiAoIWRvbSkgcmV0dXJuIHVuZGVmaW5lZFxuXG4gICAgICAgIHRoaXMuI2NhY2hlLnNldCh1cmwsIGRvbSlcbiAgICAgICAgcmV0dXJuIGNsb25lRG9jdW1lbnQoZG9tKVxuICAgICAgfSlcbiAgICAgIC5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgdGhpcy4jcGVuZGluZy5kZWxldGUodXJsKVxuICAgICAgfSlcblxuICAgIHRoaXMuI3BlbmRpbmcuc2V0KHVybCwgeyBwcm9taXNlLCBjb250cm9sbGVyLCB3YWl0ZXJzIH0pXG5cbiAgICByZXR1cm4gcHJvbWlzZVxuICB9XG5cbiAgLyoqXG4gICAqIEZldGNoZXMgc2VjdGlvbiBET00gYnkgZnVsbCBVUkwuIFNpbmdsZSBjb2RlIHBhdGggZm9yIHNlY3Rpb24gRE9NIGZldGNoaW5nOlxuICAgKiBjYWNoZSBrZXkgPSBVUkwsIGFib3J0IGtleSA9IGFib3J0S2V5LiBVc2UgZm9yIHByZWRpY3RpdmUgc2VhcmNoIG9yIGFueVxuICAgKiBVUkwgdGhhdCBpc24ndCBcImN1cnJlbnQgcGFnZSArIHNlY3Rpb25faWRcIi5cbiAgICpcbiAgICogQSBzaGFyZWQgaW4tZmxpZ2h0IGZldGNoIGlzIG9ubHkgYWN0dWFsbHkgY2FuY2VsbGVkIG9uY2UgZXZlcnkgYWJvcnRLZXlcbiAgICogcmVseWluZyBvbiBpdCBoYXMgbW92ZWQgb24g4oCUIG9uZSBjYWxsZXIncyBzdXBlcnNlc3Npb24gY2FuJ3Qgc2lsZW50bHlcbiAgICogY2FuY2VsIGRhdGEgYW5vdGhlciwgdW5yZWxhdGVkIGNhbGxlciBpcyBzdGlsbCB3YWl0aW5nIG9uLlxuICAgKlxuICAgKiBAcGFyYW0gZnVsbFVybCAtIFRoZSBmdWxsIFVSTCB0byBmZXRjaCAoaW5jbHVkaW5nIHNlYXJjaCBwYXJhbXMpXG4gICAqIEBwYXJhbSBhYm9ydEtleSAtIEtleSBmb3IgY2FuY2VsbGF0aW9uOyBhIG5ldyBjYWxsIHdpdGggdGhlIHNhbWUga2V5IGRldGFjaGVzIGZyb20gaXRzIHByZXZpb3VzIFVSTFxuICAgKiBAcGFyYW0gdXNlQ2FjaGUgLSBXaGV0aGVyIHRvIHJldHVybiBjYWNoZWQgcmVzdWx0IHdoZW4gYXZhaWxhYmxlIChkZWZhdWx0IHRydWUpXG4gICAqL1xuICBhc3luYyBnZXRTZWN0aW9uRG9tQnlVcmwoXG4gICAgZnVsbFVybDogc3RyaW5nLFxuICAgIGFib3J0S2V5OiBzdHJpbmcsXG4gICAgdXNlQ2FjaGUgPSB0cnVlXG4gICk6IFByb21pc2U8RG9jdW1lbnQgfCB1bmRlZmluZWQ+IHtcbiAgICBjb25zdCBwcmV2VXJsID0gdGhpcy4jYWJvcnRLZXlUb1VybC5nZXQoYWJvcnRLZXkpXG5cbiAgICBpZiAocHJldlVybCAmJiBwcmV2VXJsICE9PSBmdWxsVXJsKSB7XG4gICAgICBjb25zdCBwcmV2RW50cnkgPSB0aGlzLiNwZW5kaW5nLmdldChwcmV2VXJsKVxuXG4gICAgICBpZiAocHJldkVudHJ5KSB7XG4gICAgICAgIHByZXZFbnRyeS53YWl0ZXJzLmRlbGV0ZShhYm9ydEtleSlcblxuICAgICAgICBpZiAocHJldkVudHJ5LndhaXRlcnMuc2l6ZSA9PT0gMCkge1xuICAgICAgICAgIHByZXZFbnRyeS5jb250cm9sbGVyLmFib3J0KClcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuI2Fib3J0S2V5VG9Vcmwuc2V0KGFib3J0S2V5LCBmdWxsVXJsKVxuXG4gICAgcmV0dXJuIHRoaXMuI2ZldGNoKGZ1bGxVcmwsIHVzZUNhY2hlLCBhYm9ydEtleSlcbiAgfVxuXG4gIC8qKlxuICAgKiBGZXRjaGVzIGEgc2VjdGlvbidzIERPTSBmb3IgdGhlIGdpdmVuIHBhZ2UgVVJMIChzZWN0aW9uX2lkIGFwcGVuZGVkKS5cbiAgICogRGVsZWdhdGVzIHRvIGdldFNlY3Rpb25Eb21CeVVybCBzbyBhYm9ydCBhbmQgZmV0Y2ggbG9naWMgbGl2ZSBpbiBvbmUgcGxhY2UuXG4gICAqL1xuICBhc3luYyBnZXRTZWN0aW9uRG9tKHNlY3Rpb25JZDogc3RyaW5nLCB1cmw6IFVSTCwgdXNlQ2FjaGUgPSB0cnVlKTogUHJvbWlzZTxEb2N1bWVudCB8IHVuZGVmaW5lZD4ge1xuICAgIGNvbnN0IGZ1bGxVcmwgPSBidWlsZEZ1bGxVcmwoc2VjdGlvbklkLCB1cmwpXG5cbiAgICByZXR1cm4gdGhpcy5nZXRTZWN0aW9uRG9tQnlVcmwoZnVsbFVybCwgc2VjdGlvbklkLCB1c2VDYWNoZSlcbiAgfVxuXG4gIC8qKlxuICAgKiBQcmUtZmV0Y2hlcyBhIFVSTCBhbmQgc3RvcmVzIGl0IGluIGNhY2hlLlxuICAgKiBVc2VmdWwgZm9yIGhvdmVyIHN0YXRlcyBvbiBmaWx0ZXJzLlxuICAgKi9cbiAgcHJlZmV0Y2goc2VjdGlvbklkOiBzdHJpbmcsIHVybDogVVJMKSB7XG4gICAgY29uc3QgZnVsbFVybCA9IGJ1aWxkRnVsbFVybChzZWN0aW9uSWQsIHVybClcblxuICAgIGlmICh0aGlzLiNjYWNoZS5oYXMoZnVsbFVybCkgfHwgdGhpcy4jcGVuZGluZy5oYXMoZnVsbFVybCkpIHJldHVyblxuXG4gICAgdGhpcy4jZmV0Y2goZnVsbFVybCwgdHJ1ZSkuY2F0Y2goKCkgPT4ge30pXG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNlY3Rpb25SZW5kZXJTZXJ2aWNlID0gbmV3IFNlY3Rpb25SZW5kZXJTZXJ2aWNlKClcbiIsImV4cG9ydCBjb25zdCBmb3JtYXRUYWJsZSA9ICh0YWJsZT86IEhUTUxUYWJsZUVsZW1lbnQpOiB2b2lkID0+IHtcbiAgaWYgKCF0YWJsZSB8fCAhKHRhYmxlIGluc3RhbmNlb2YgSFRNTFRhYmxlRWxlbWVudCkpIHJldHVyblxuICBcbiAgY29uc3Qgd3JhcHBlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpXG4gIHdyYXBwZXIuY2xhc3NMaXN0LmFkZCgncnRlLXRhYmxlLXdyYXBwZXInKVxuXG4gIGNvbnN0IHBhcmVudCA9IHRhYmxlLnBhcmVudE5vZGVcbiAgXG4gIGlmIChwYXJlbnQpIHtcbiAgICBwYXJlbnQuaW5zZXJ0QmVmb3JlKHdyYXBwZXIsIHRhYmxlKVxuICAgIHdyYXBwZXIuYXBwZW5kQ2hpbGQodGFibGUpXG4gIH1cbn0iLCJpbXBvcnQgdHlwZSB7IEJyZWFrcG9pbnRDaGFuZ2VFdmVudCB9IGZyb20gJ0AvY29yZS9icmVha3BvaW50c0NvbnRyb2xsZXInXG5pbXBvcnQgdHlwZSB7IENhcnRBUElFdmVudCB9IGZyb20gJ0AvY29yZS9jYXJ0QVBJJ1xuaW1wb3J0IHsgaXNPYmplY3QsIGlzVGhlbWVFZGl0b3IgfSBmcm9tICdAL2NvcmUvdXRpbHMnXG5pbXBvcnQgeyBUaGVtZUVkaXRvckJsb2NrRGVzZWxlY3RFdmVudCwgVGhlbWVFZGl0b3JCbG9ja1NlbGVjdEV2ZW50IH0gZnJvbSAnQC90eXBlcy9zaG9waWZ5JztcblxuY29uc3QgVEhFTUVfRURJVE9SX0JMT0NLX0FUVFIgPSAnZGF0YS1zaG9waWZ5LWVkaXRvci1ibG9jaydcblxuZXhwb3J0IGludGVyZmFjZSBCYXNlQ29tcG9uZW50T3B0aW9ucyB7XG4gIHdhdGNoUmVzaXplPzogYm9vbGVhblxuICB3YXRjaEJyZWFrcG9pbnQ/OiBib29sZWFuXG4gIHdhdGNoU2Nyb2xsPzogYm9vbGVhblxuICB3YXRjaENhcnRVcGRhdGU/OiBib29sZWFuXG4gIHdhdGNoSW50ZXJzZWN0aW9uPzogYm9vbGVhblxuICBpbnRlcnNlY3Rpb25PcHRpb25zPzogSW50ZXJzZWN0aW9uT2JzZXJ2ZXJJbml0XG59XG5cbnR5cGUgQmFzZUNvbXBvbmVudFNldHRpbmdzID0gUmVxdWlyZWQ8QmFzZUNvbXBvbmVudE9wdGlvbnM+XG5cbmV4cG9ydCBkZWZhdWx0IGNsYXNzIEJhc2VDb21wb25lbnQge1xuICAjc2V0dGluZ3M6IEJhc2VDb21wb25lbnRTZXR0aW5ncztcbiAgI3Jlc2l6ZU9ic2VydmVyOiBSZXNpemVPYnNlcnZlciB8IG51bGw7XG4gICNpbnRlcnNlY3Rpb25PYnNlcnZlcjogSW50ZXJzZWN0aW9uT2JzZXJ2ZXIgfCBudWxsO1xuXG4gIGVsOiBIVE1MRWxlbWVudDtcbiAgdHlwZTogc3RyaW5nO1xuXG4gIHN0YXRpYyBUWVBFOiBzdHJpbmcgPSAnYmFzZSdcblxuICBzdGF0aWMgZ2V0IFNFTEVDVE9SKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIGBbZGF0YS1jb21wb25lbnQ9XCIke3RoaXMuVFlQRX1cIl1gXG4gIH1cblxuICBjb25zdHJ1Y3RvcihlbDogSFRNTEVsZW1lbnQsIG9wdGlvbnM6IEJhc2VDb21wb25lbnRPcHRpb25zID0ge30pIHtcbiAgICB0aGlzLiNzZXR0aW5ncyA9IHtcbiAgICAgIHdhdGNoUmVzaXplOiBmYWxzZSxcbiAgICAgIHdhdGNoQnJlYWtwb2ludDogZmFsc2UsXG4gICAgICB3YXRjaFNjcm9sbDogZmFsc2UsXG4gICAgICB3YXRjaENhcnRVcGRhdGU6IGZhbHNlLFxuICAgICAgd2F0Y2hJbnRlcnNlY3Rpb246IGZhbHNlLFxuICAgICAgaW50ZXJzZWN0aW9uT3B0aW9uczoge1xuICAgICAgICByb290TWFyZ2luOiAnMHB4JyxcbiAgICAgICAgdGhyZXNob2xkOiAwLjAxLCAgICAgICAgXG4gICAgICB9LFxuXG4gICAgICAuLi5vcHRpb25zXG4gICAgfVxuXG4gICAgdGhpcy4jcmVzaXplT2JzZXJ2ZXIgPSBudWxsXG4gICAgdGhpcy4jaW50ZXJzZWN0aW9uT2JzZXJ2ZXIgPSBudWxsICAgIFxuICAgIFxuICAgIHRoaXMuZWwgPSBlbFxuICAgIHRoaXMudHlwZSA9ICh0aGlzLmNvbnN0cnVjdG9yIGFzIHR5cGVvZiBCYXNlQ29tcG9uZW50KS5UWVBFXG5cbiAgICB0aGlzLnZhbGlkYXRlRG9tKHRoaXMuZWwpXG5cbiAgICBpZiAodGhpcy50eXBlID09PSAnYmFzZScpIHtcbiAgICAgIGNvbnNvbGUud2FybignQmFzZUNvbXBvbmVudCBzaG91bGQgbm90IGJlIHVzZWQgZGlyZWN0bHknKVxuICAgIH1cblxuICAgIHRoaXMub25SZXNpemUgPSB0aGlzLm9uUmVzaXplLmJpbmQodGhpcylcbiAgICB0aGlzLm9uSW50ZXJzZWN0aW9uID0gdGhpcy5vbkludGVyc2VjdGlvbi5iaW5kKHRoaXMpXG4gICAgdGhpcy5vbkJyZWFrcG9pbnRDaGFuZ2UgPSB0aGlzLm9uQnJlYWtwb2ludENoYW5nZS5iaW5kKHRoaXMpXG4gICAgdGhpcy5vblNjcm9sbCA9IHRoaXMub25TY3JvbGwuYmluZCh0aGlzKVxuICAgIHRoaXMub25DYXJ0VXBkYXRlID0gdGhpcy5vbkNhcnRVcGRhdGUuYmluZCh0aGlzKVxuICAgIHRoaXMub25TZWxmQmxvY2tTZWxlY3QgPSB0aGlzLm9uU2VsZkJsb2NrU2VsZWN0LmJpbmQodGhpcylcbiAgICB0aGlzLm9uU2VsZkJsb2NrRGVzZWxlY3QgPSB0aGlzLm9uU2VsZkJsb2NrRGVzZWxlY3QuYmluZCh0aGlzKVxuXG4gICAgaWYgKHRoaXMuI3NldHRpbmdzLndhdGNoUmVzaXplKSB7XG4gICAgICB0aGlzLiNyZXNpemVPYnNlcnZlciA9IG5ldyBSZXNpemVPYnNlcnZlcigoZW50cmllcykgPT4gdGhpcy5vblJlc2l6ZShlbnRyaWVzKSlcbiAgICAgIHRoaXMuI3Jlc2l6ZU9ic2VydmVyLm9ic2VydmUodGhpcy5lbClcbiAgICB9XG5cbiAgICBpZiAodGhpcy4jc2V0dGluZ3Mud2F0Y2hJbnRlcnNlY3Rpb24pIHtcbiAgICAgIHRoaXMuI2ludGVyc2VjdGlvbk9ic2VydmVyID0gbmV3IEludGVyc2VjdGlvbk9ic2VydmVyKHRoaXMub25JbnRlcnNlY3Rpb24sIHRoaXMuI3NldHRpbmdzLmludGVyc2VjdGlvbk9wdGlvbnMpXG4gICAgICB0aGlzLiNpbnRlcnNlY3Rpb25PYnNlcnZlci5vYnNlcnZlKHRoaXMuZWwpXG4gICAgfSAgICBcblxuICAgIGlmICh0aGlzLiNzZXR0aW5ncy53YXRjaEJyZWFrcG9pbnQpIHtcbiAgICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdicmVha3BvaW50OmNoYW5nZScsIHRoaXMub25CcmVha3BvaW50Q2hhbmdlKVxuICAgIH1cblxuICAgIGlmICh0aGlzLiNzZXR0aW5ncy53YXRjaFNjcm9sbCkge1xuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Njcm9sbCcsIHRoaXMub25TY3JvbGwpXG4gICAgfVxuXG4gICAgaWYgKHRoaXMuI3NldHRpbmdzLndhdGNoQ2FydFVwZGF0ZSkge1xuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2NhcnQ6dXBkYXRlJywgdGhpcy5vbkNhcnRVcGRhdGUpXG4gICAgfVxuXG4gICAgaWYgKGlzVGhlbWVFZGl0b3IoKSkge1xuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Nob3BpZnk6YmxvY2s6c2VsZWN0JywgdGhpcy4jb25CbG9ja1NlbGVjdClcbiAgICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdzaG9waWZ5OmJsb2NrOmRlc2VsZWN0JywgdGhpcy4jb25CbG9ja0Rlc2VsZWN0KVxuICAgIH1cbiAgfVxuXG4gIGRlc3Ryb3koKSB7XG4gICAgdGhpcy5vbkRlc3Ryb3koKSAvLyBzdWJjbGFzcyBjbGVhbnVwIHJ1bnMgZmlyc3RcblxuICAgIGlmICh0aGlzLiNyZXNpemVPYnNlcnZlcikge1xuICAgICAgdGhpcy4jcmVzaXplT2JzZXJ2ZXIuZGlzY29ubmVjdCgpXG4gICAgICB0aGlzLiNyZXNpemVPYnNlcnZlciA9IG51bGxcbiAgICB9XG5cbiAgICBpZiAodGhpcy4jaW50ZXJzZWN0aW9uT2JzZXJ2ZXIpIHtcbiAgICAgIHRoaXMua2lsbEludGVyc2VjdGlvbk9ic2VydmVyKClcbiAgICB9XG5cbiAgICBpZiAodGhpcy4jc2V0dGluZ3Mud2F0Y2hCcmVha3BvaW50KSB7XG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcignYnJlYWtwb2ludDpjaGFuZ2UnLCB0aGlzLm9uQnJlYWtwb2ludENoYW5nZSlcbiAgICB9XG5cbiAgICBpZiAodGhpcy4jc2V0dGluZ3Mud2F0Y2hTY3JvbGwpIHtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdzY3JvbGwnLCB0aGlzLm9uU2Nyb2xsKVxuICAgIH1cblxuICAgIGlmICh0aGlzLiNzZXR0aW5ncy53YXRjaENhcnRVcGRhdGUpIHtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdjYXJ0OnVwZGF0ZScsIHRoaXMub25DYXJ0VXBkYXRlKVxuICAgIH1cblxuICAgIGlmIChpc1RoZW1lRWRpdG9yKCkpIHtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdzaG9waWZ5OmJsb2NrOnNlbGVjdCcsIHRoaXMuI29uQmxvY2tTZWxlY3QpXG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcignc2hvcGlmeTpibG9jazpkZXNlbGVjdCcsIHRoaXMuI29uQmxvY2tEZXNlbGVjdClcbiAgICB9XG5cbiAgICBkb0NvbXBvbmVudENsZWFudXAodGhpcylcbiAgfVxuXG4gIGdldCBkYXRhc2V0KCk6IERPTVN0cmluZ01hcCB7XG4gICAgcmV0dXJuIHRoaXMuZWwuZGF0YXNldFxuICB9XG5cbiAgZ2V0IGlzQXJpYUhpZGRlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5lbC5nZXRBdHRyaWJ1dGUoJ2FyaWEtaGlkZGVuJykgPT09ICd0cnVlJ1xuICB9XG5cbiAgZ2V0IGFyaWFDb250cm9sRWxlbWVudHMoKTogSFRNTEVsZW1lbnRbXSB7XG4gICAgcmV0dXJuIFsuLi5kb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKGBbYXJpYS1jb250cm9scz1cIiR7dGhpcy5lbC5pZH1cIl1gKV0gYXMgSFRNTEVsZW1lbnRbXVxuICB9XG5cbiAgI29uQmxvY2tTZWxlY3QgPSAoZTogVGhlbWVFZGl0b3JCbG9ja1NlbGVjdEV2ZW50KSA9PiB7XG4gICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmVsKSB7XG4gICAgICB0aGlzLm9uU2VsZkJsb2NrU2VsZWN0KGUpXG4gICAgfVxuICAgIGVsc2UgaWYgKHRoaXMuZWwuY29udGFpbnMoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpKSB7XG4gICAgICB0aGlzLm9uQ2hpbGRCbG9ja1NlbGVjdChlKVxuICAgIH1cbiAgfVxuXG4gICNvbkJsb2NrRGVzZWxlY3QgPSAoZTogVGhlbWVFZGl0b3JCbG9ja0Rlc2VsZWN0RXZlbnQpID0+IHtcbiAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZWwpIHtcbiAgICAgIHRoaXMub25TZWxmQmxvY2tEZXNlbGVjdChlKVxuICAgIH1cbiAgICBlbHNlIGlmICh0aGlzLmVsLmNvbnRhaW5zKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KSkge1xuICAgICAgdGhpcy5vbkNoaWxkQmxvY2tEZXNlbGVjdChlKVxuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBRdWVyaWVzIGZvciB0aGUgZmlyc3QgZWxlbWVudCBtYXRjaGluZyB0aGUgZ2l2ZW4gc2VsZWN0b3Igd2l0aGluIHRoZSBjb21wb25lbnQncyBlbGVtZW50LFxuICAgKiBleGNsdWRpbmcgZWxlbWVudHMgdGhhdCBiZWxvbmcgdG8gbmVzdGVkIGNvbXBvbmVudHMuXG4gICAqXG4gICAqIEBwYXJhbSBzZWxlY3RvciAtIFRoZSBDU1Mgc2VsZWN0b3IgdG8gcXVlcnkgZm9yIGFuIGVsZW1lbnQuXG4gICAqIEBwYXJhbSBkb20gLSBUaGUgRE9NIGVsZW1lbnQgdG8gcXVlcnkgd2l0aGluLiAgRGVmYXVsdHMgdG8gdGhlIGNvbXBvbmVudCdzIGVsZW1lbnQuXG4gICAqIEByZXR1cm5zIFRoZSBmaXJzdCBtYXRjaGluZyBlbGVtZW50IHdpdGhpbiB0aGUgY29tcG9uZW50J3Mgc2NvcGUsIG5hcnJvd2VkIHRvIFQsIG9yIG51bGwgaWYgbm8gbWF0Y2ggaXMgZm91bmQuXG4gICAqL1xuICBxczxUIGV4dGVuZHMgSFRNTEVsZW1lbnQgPSBIVE1MRWxlbWVudD4oc2VsZWN0b3I6IHN0cmluZywgZG9tOiBIVE1MRWxlbWVudCA9IHRoaXMuZWwpOiBUIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMucXNhPFQ+KHNlbGVjdG9yLCBkb20pWzBdID8/IG51bGxcbiAgfVxuXG4gIC8qKlxuICAgKiBRdWVyaWVzIGZvciB0aGUgZmlyc3QgZWxlbWVudCBtYXRjaGluZyB0aGUgZ2l2ZW4gc2VsZWN0b3Igd2l0aGluIHRoZSBjb21wb25lbnQncyBlbGVtZW50LFxuICAgKiB0aHJvd2luZyBpZiBubyBtYXRjaCBpcyBmb3VuZC4gVXNlIGZvciBlbGVtZW50cyB0aGUgY29tcG9uZW50J3Mgb3duIHRlbXBsYXRlIHJlcXVpcmVzIHRvIGZ1bmN0aW9uLlxuICAgKlxuICAgKiBAcGFyYW0gc2VsZWN0b3IgLSBUaGUgQ1NTIHNlbGVjdG9yIHRvIHF1ZXJ5IGZvciBhbiBlbGVtZW50LlxuICAgKiBAcGFyYW0gZG9tIC0gVGhlIERPTSBlbGVtZW50IHRvIHF1ZXJ5IHdpdGhpbi4gRGVmYXVsdHMgdG8gdGhlIGNvbXBvbmVudCdzIGVsZW1lbnQuXG4gICAqIEByZXR1cm5zIFRoZSBmaXJzdCBtYXRjaGluZyBlbGVtZW50LCBuYXJyb3dlZCB0byBULlxuICAgKi9cbiAgcXNSZXF1aXJlZDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQgPSBIVE1MRWxlbWVudD4oc2VsZWN0b3I6IHN0cmluZywgZG9tOiBIVE1MRWxlbWVudCA9IHRoaXMuZWwpOiBUIHtcbiAgICBjb25zdCBlbCA9IHRoaXMucXM8VD4oc2VsZWN0b3IsIGRvbSlcblxuICAgIGlmICghZWwpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihgWyR7dGhpcy50eXBlfV0gUmVxdWlyZWQgZWxlbWVudCBub3QgZm91bmQ6IFwiJHtzZWxlY3Rvcn1cImApXG4gICAgfVxuXG4gICAgcmV0dXJuIGVsXG4gIH1cblxuICAvKipcbiAgICogUXVlcmllcyBmb3IgYWxsIGVsZW1lbnRzIG1hdGNoaW5nIHRoZSBnaXZlbiBzZWxlY3RvciB3aXRoaW4gdGhlIGNvbXBvbmVudCdzIGVsZW1lbnQsXG4gICAqIGV4Y2x1ZGluZyBlbGVtZW50cyB0aGF0IGJlbG9uZyB0byBuZXN0ZWQgY29tcG9uZW50cy5cbiAgICpcbiAgICogQHBhcmFtIHNlbGVjdG9yIC0gVGhlIENTUyBzZWxlY3RvciB0byBxdWVyeSBmb3IgZWxlbWVudHNcbiAgICogQHBhcmFtIGRvbSAtIFRoZSBET00gZWxlbWVudCB0byBxdWVyeSB3aXRoaW4uIERlZmF1bHRzIHRvIHRoZSBjb21wb25lbnQncyBlbGVtZW50XG4gICAqIEByZXR1cm5zIEFuIGFycmF5IG9mIG1hdGNoaW5nIGVsZW1lbnRzIHdpdGhpbiB0aGUgY29tcG9uZW50J3Mgc2NvcGUsIG5hcnJvd2VkIHRvIFRcbiAgICpcbiAgICogQGRlc2NyaXB0aW9uXG4gICAqIFRoaXMgbWV0aG9kIGZpbHRlcnMgb3V0IGVsZW1lbnRzIHRoYXQgYmVsb25nIHRvIG5lc3RlZCBjb21wb25lbnRzIGJ5IGNoZWNraW5nIGlmIHRoZVxuICAgKiBjbG9zZXN0IHBhcmVudCBjb21wb25lbnQgaXMgZWl0aGVyIHRoZSBxdWVyeWluZyBjb21wb25lbnQgaXRzZWxmIG9yIG1hdGNoZXMgdGhlXG4gICAqIHNlbGVjdG9yICh3aGljaCB3b3VsZCBtYWtlIGl0IGEgdGFyZ2V0IG9mIHRoZSBxdWVyeSByYXRoZXIgdGhhbiBhIGNvbnRhaW5lciB0byBleGNsdWRlKS5cbiAgICovXG4gIHFzYTxUIGV4dGVuZHMgSFRNTEVsZW1lbnQgPSBIVE1MRWxlbWVudD4oc2VsZWN0b3I6IHN0cmluZywgZG9tOiBIVE1MRWxlbWVudCA9IHRoaXMuZWwpOiBUW10ge1xuICAgIHJldHVybiBBcnJheS5mcm9tKGRvbS5xdWVyeVNlbGVjdG9yQWxsPFQ+KHNlbGVjdG9yKSkuZmlsdGVyKGVsID0+IHtcbiAgICAgIGNvbnN0IGNsb3Nlc3QgPSBlbC5jbG9zZXN0KCdbZGF0YS1jb21wb25lbnRdJylcblxuICAgICAgcmV0dXJuICFjbG9zZXN0IHx8IGNsb3Nlc3QuaXNTYW1lTm9kZSh0aGlzLmVsKSB8fCBjbG9zZXN0Lm1hdGNoZXMoc2VsZWN0b3IpXG4gICAgfSlcbiAgfVxuXG4gIC8vIE1ha2Ugc3VyZSB3ZSdyZSB3b3JraW5nIHdpdGggYSBET00gZWxlbWVudCB0aGF0IG1hdGNoZXMgdGhlIGNvbXBvbmVudCBzZWxlY3RvclxuICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLWV4cGxpY2l0LWFueVxuICB2YWxpZGF0ZURvbShkb206IGFueSkge1xuICAgIGlmIChkb20gaW5zdGFuY2VvZiBIVE1MRWxlbWVudCAmJiBkb20ubWF0Y2hlcygodGhpcy5jb25zdHJ1Y3RvciBhcyB0eXBlb2YgQmFzZUNvbXBvbmVudCkuU0VMRUNUT1IpKSB7XG4gICAgICByZXR1cm4gdHJ1ZVxuICAgIH1cblxuICAgIGNvbnNvbGUud2FybihgWyR7dGhpcy50eXBlfV0gSW52YWxpZCBET006IE11c3QgYmUgYW4gRWxlbWVudCBtYXRjaGluZyB0aGUgY29tcG9uZW50IHNlbGVjdG9yYClcbiAgICByZXR1cm4gZmFsc2VcbiAgfVxuXG4gIC8qKlxuICAgKiBDYWxsZWQgYXQgdGhlIHN0YXJ0IG9mIGRlc3Ryb3koKS4gT3ZlcnJpZGUgZm9yIGNsZWFudXAgdGhlIGJhc2UgY2FuJ3QgaGFuZGxlXG4gICAqIChvYnNlcnZlcnMsIEdTQVAgdGltZWxpbmVzLCB0aGlyZC1wYXJ0eSBpbnN0YW5jZXMsIGxpc3RlbmVycyBvdXRzaWRlIHRoaXMuZWwpLlxuICAgKiBObyBzdXBlciBjYWxsIG5lZWRlZCB3aGVuIGV4dGVuZGluZyBCYXNlQ29tcG9uZW50IGRpcmVjdGx5LlxuICAgKi9cbiAgb25EZXN0cm95KCkge1xuICAgIC8vIG92ZXJyaWRlIGluIHN1YmNsYXNzXG4gIH1cblxuICBvblJlc2l6ZShlbnRyaWVzOiBSZXNpemVPYnNlcnZlckVudHJ5W10pIHtcbiAgICAvLyBvdmVycmlkZSBpbiBzdWJjbGFzc1xuICB9XG5cbiAgb25JbnRlcnNlY3Rpb24oZW50cmllczogSW50ZXJzZWN0aW9uT2JzZXJ2ZXJFbnRyeVtdKSB7XG4gICAgLy8gb3ZlcnJpZGUgaW4gc3ViY2xhc3NcbiAgfSAgXG5cbiAga2lsbEludGVyc2VjdGlvbk9ic2VydmVyKCkge1xuICAgIC8vIE9ubHkgY2FsbCB0aGlzIGV4dGVybmFsbHkgaWYgeW91IGtub3cgd2hhdCB5b3UncmUgZG9pbmdcbiAgICAvLyBlLmcuIHlvdSB3YW50IHRvIHN0b3Agb2JzZXJ2aW5nIGFuIGVsZW1lbnQgYW5kIGRvbid0IG5lZWQgdG8gcmUtb2JzZXJ2ZSBpdCBsYXRlclxuICAgIHRoaXMuI2ludGVyc2VjdGlvbk9ic2VydmVyPy5kaXNjb25uZWN0KClcbiAgICB0aGlzLiNpbnRlcnNlY3Rpb25PYnNlcnZlciA9IG51bGxcbiAgfVxuXG4gIG9uQnJlYWtwb2ludENoYW5nZShlOiBCcmVha3BvaW50Q2hhbmdlRXZlbnQpIHtcbiAgICAvLyBvdmVycmlkZSBpbiBzdWJjbGFzc1xuXG4gICAgLy8gY29uc3QgeyBkZXRhaWw6IHsgYnJlYWtwb2ludCwgZnJvbUJyZWFrcG9pbnQsIGRpcmVjdGlvbiB9IH0gPSBlXG4gIH1cblxuICBvblNjcm9sbCgpIHtcbiAgICAvLyBvdmVycmlkZSBpbiBzdWJjbGFzc1xuICB9XG5cbiAgb25DYXJ0VXBkYXRlKGU6IENhcnRBUElFdmVudCkge1xuICAgIC8vIG92ZXJyaWRlIGluIHN1YmNsYXNzXG4gIH1cblxuICAvKipcbiAgICogQ2FsbGVkIGlmIHRoaXMgY29tcG9uZW50J3MgYmxvY2sgaXMgc2VsZWN0ZWQgaW4gdGhlIHRoZW1lIGVkaXRvclxuICAgKiBAcGFyYW0gZSAtIFRoZSBldmVudCBvYmplY3RcbiAgICovXG4gIG9uU2VsZkJsb2NrU2VsZWN0KGU6IFRoZW1lRWRpdG9yQmxvY2tTZWxlY3RFdmVudCkge1xuICAgIC8vIG92ZXJyaWRlIGluIHN1YmNsYXNzXG5cbiAgfVxuXG4gIC8qKlxuICAgKiBDYWxsZWQgaWYgdGhpcyBjb21wb25lbnQncyBibG9jayBpcyBkZXNlbGVjdGVkIGluIHRoZSB0aGVtZSBlZGl0b3JcbiAgICogQHBhcmFtIGUgLSBUaGUgZXZlbnQgb2JqZWN0XG4gICAqL1xuICBvblNlbGZCbG9ja0Rlc2VsZWN0KGU6IFRoZW1lRWRpdG9yQmxvY2tEZXNlbGVjdEV2ZW50KSB7XG4gICAgLy8gb3ZlcnJpZGUgaW4gc3ViY2xhc3NcbiAgfVxuXG4gIC8qKlxuICAgKiBDYWxsZWQgaWYgdGhpcyBjb21wb25lbnQgY29udGFpbnMgYSBibG9jayB0aGF0IGlzIHNlbGVjdGVkIGluIHRoZSB0aGVtZSBlZGl0b3JcbiAgICogQHBhcmFtIGUgLSBUaGUgZXZlbnQgb2JqZWN0XG4gICAqL1xuICBvbkNoaWxkQmxvY2tTZWxlY3QoZTogVGhlbWVFZGl0b3JCbG9ja1NlbGVjdEV2ZW50KSB7XG4gICAgLy8gb3ZlcnJpZGUgaW4gc3ViY2xhc3NcbiAgfVxuXG4gIC8qKlxuICAgKiBDYWxsZWQgaWYgdGhpcyBjb21wb25lbnQgY29udGFpbnMgYSBibG9jayB0aGF0IGlzIGRlc2VsZWN0ZWQgaW4gdGhlIHRoZW1lIGVkaXRvclxuICAgKiBAcGFyYW0gZSAtIFRoZSBldmVudCBvYmplY3RcbiAgICovXG4gIG9uQ2hpbGRCbG9ja0Rlc2VsZWN0KGU6IFRoZW1lRWRpdG9yQmxvY2tEZXNlbGVjdEV2ZW50KSB7XG4gICAgLy8gb3ZlcnJpZGUgaW4gc3ViY2xhc3NcbiAgfSAgXG59XG5cbi8qKlxuICogXG4gKiBDYWxscyAnZGVzdHJveScgb24gYW55IGNvbXBvbmVudHMgdGhhdCBleGlzdHMgYXMgaW5zdGFuY2UgdmFyaWFibGVzIG9yIGluc2lkZSBhcnJheSBpbnN0YW5jZSB2YXJpYWJsZXNcbiAqIEluc3BpcmF0aW9uIGZyb20gaHR0cHM6Ly9naXRodWIuY29tL3R3YnMvYm9vdHN0cmFwL2Jsb2IvbWFpbi9qcy9zcmMvYmFzZS1jb21wb25lbnQuanMjTDM5XG4gKiBcbiAqIEBwYXJhbSBpbnN0YW5jZSAtIFRoZSBpbnN0YW5jZSB0byBjbGVhbiB1cFxuICovXG4vLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLWV4cGxpY2l0LWFueVxuZXhwb3J0IGNvbnN0IGRvQ29tcG9uZW50Q2xlYW51cCA9IChpbnN0YW5jZTogYW55KSA9PiB7XG4gIGlmICghaXNPYmplY3QoaW5zdGFuY2UpKSB7XG4gICAgcmV0dXJuXG4gIH1cblxuICBPYmplY3QudmFsdWVzKGluc3RhbmNlKS5mb3JFYWNoKHZhbHVlID0+IHtcbiAgICBpZiAodmFsdWUgaW5zdGFuY2VvZiBCYXNlQ29tcG9uZW50KSB7XG4gICAgICB2YWx1ZS5kZXN0cm95KCkgLy8gY29uc29sZS5sb2coJ2NhbGxpbmcgZGVzdHJveSBvbicsIHZhbHVlKVxuICAgIH1cbiAgICBlbHNlIGlmIChBcnJheS5pc0FycmF5KHZhbHVlKSkge1xuICAgICAgdmFsdWUuZm9yRWFjaChpdGVtID0+IHsgLy8gY29uc29sZS5sb2coJ2ZvdW5kIGFuIGFycmF5ID0+ICcsIHZhbHVlKVxuICAgICAgICBpZiAoaXRlbSBpbnN0YW5jZW9mIEJhc2VDb21wb25lbnQpIHtcbiAgICAgICAgICBpdGVtLmRlc3Ryb3koKVxuICAgICAgICB9XG4gICAgICB9KVxuICAgIH1cbiAgfSlcbn1cbiIsImV4cG9ydCBmdW5jdGlvbiBwcmVmZXJzUmVkdWNlZE1vdGlvbigpOiBib29sZWFuIHtcbiAgcmV0dXJuIHdpbmRvdy5tYXRjaE1lZGlhKCcocHJlZmVycy1yZWR1Y2VkLW1vdGlvbjogcmVkdWNlKScpLm1hdGNoZXNcbn1cblxuZnVuY3Rpb24gc2V0T3JSZW1vdmVBdHRyKGVsOiBIVE1MRWxlbWVudCwgYXR0cjogc3RyaW5nLCB2YWx1ZT86IHN0cmluZyk6IHZvaWQge1xuICB2YWx1ZSAhPT0gdW5kZWZpbmVkID8gZWwuc2V0QXR0cmlidXRlKGF0dHIsIHZhbHVlKSA6IGVsLnJlbW92ZUF0dHJpYnV0ZShhdHRyKVxufVxuXG5jb25zdCBBcmlhRmxhZ0F0dHJpYnV0ZXMgPSBbJ2FyaWEtaGlkZGVuJywgJ2FyaWEtbW9kYWwnLCAnYXJpYS1kaXNhYmxlZCcsICdhcmlhLWJ1c3knXSBhcyBjb25zdFxudHlwZSBBcmlhRmxhZ0F0dHJpYnV0ZSA9IHR5cGVvZiBBcmlhRmxhZ0F0dHJpYnV0ZXNbbnVtYmVyXVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0QXJpYUZsYWcoZWw6IEhUTUxFbGVtZW50LCBhdHRyOiBBcmlhRmxhZ0F0dHJpYnV0ZSwgdmFsdWU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgc2V0T3JSZW1vdmVBdHRyKGVsLCBhdHRyLCB2YWx1ZSA/ICd0cnVlJyA6IHVuZGVmaW5lZClcbn1cblxuLy8gRm9yIGF0dHJpYnV0ZXMgd2hlcmUgYWJzZW50ID0gXCJkb2Vzbid0IGFwcGx5XCIg4oCUIGFsd2F5cyBzZXRzIFwidHJ1ZVwiIG9yIFwiZmFsc2VcIlxuY29uc3QgQXJpYVN0YXRlQXR0cmlidXRlcyA9IFsnYXJpYS1leHBhbmRlZCcsICdhcmlhLXNlbGVjdGVkJywgJ2FyaWEtY2hlY2tlZCcsICdhcmlhLXByZXNzZWQnLCAnYXJpYS1pbnZhbGlkJ10gYXMgY29uc3RcbnR5cGUgQXJpYVN0YXRlQXR0cmlidXRlID0gdHlwZW9mIEFyaWFTdGF0ZUF0dHJpYnV0ZXNbbnVtYmVyXVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0QXJpYVN0YXRlKGVsOiBIVE1MRWxlbWVudCwgYXR0cjogQXJpYVN0YXRlQXR0cmlidXRlLCB2YWx1ZTogYm9vbGVhbik6IHZvaWQge1xuICBlbC5zZXRBdHRyaWJ1dGUoYXR0ciwgdmFsdWUgPyAndHJ1ZScgOiAnZmFsc2UnKVxufVxuXG5jb25zdCBBcmlhQ3VycmVudFZhbHVlcyA9IFsncGFnZScsICdzdGVwJywgJ2xvY2F0aW9uJywgJ2RhdGUnLCAndGltZScsICd0cnVlJ10gYXMgY29uc3RcbnR5cGUgQXJpYUN1cnJlbnRWYWx1ZSA9IHR5cGVvZiBBcmlhQ3VycmVudFZhbHVlc1tudW1iZXJdXG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRBcmlhQ3VycmVudChlbDogSFRNTEVsZW1lbnQsIHZhbHVlPzogQXJpYUN1cnJlbnRWYWx1ZSk6IHZvaWQge1xuICBzZXRPclJlbW92ZUF0dHIoZWwsICdhcmlhLWN1cnJlbnQnLCB2YWx1ZSlcbn1cblxuaW50ZXJmYWNlIERpc21pc3NpYmxlIHtcbiAgaXNPcGVuOiBib29sZWFuXG4gIGNsb3NlOiAoKSA9PiB2b2lkXG59XG5cbi8qKlxuICogQ2xvc2VzIGEgZGlhbG9nLWxpa2UgY29tcG9uZW50IG9uIEVzY2FwZS5cbiAqIEZvY3VzIGlzIHJldHVybmVkIHRvIHRoZSBvcGVuZXIgYnkgdGhlIGNvbXBvbmVudCdzIEZvY3VzVHJhcFxuICovXG5leHBvcnQgZnVuY3Rpb24gY2xvc2VPbkVzY2FwZShlOiBLZXlib2FyZEV2ZW50LCBjb21wb25lbnQ6IERpc21pc3NpYmxlKTogdm9pZCB7XG4gIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgY29tcG9uZW50LmlzT3BlbikgY29tcG9uZW50LmNsb3NlKClcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldExpbmtBcmlhQ3VycmVudChsaW5rOiBIVE1MQW5jaG9yRWxlbWVudCwgY3VycmVudFBhdGg6IHN0cmluZyk6IHZvaWQge1xuICBpZiAoIShsaW5rIGluc3RhbmNlb2YgSFRNTEFuY2hvckVsZW1lbnQpKSB7XG4gICAgY29uc29sZS53YXJuKCdJbnZhbGlkIGxpbmsgZWxlbWVudCBwcm92aWRlZC4nKVxuICAgIHJldHVyblxuICB9XG5cbiAgaWYgKHR5cGVvZiBjdXJyZW50UGF0aCAhPT0gJ3N0cmluZycpIHtcbiAgICBjb25zb2xlLndhcm4oJ0N1cnJlbnQgcGF0aCBtdXN0IGJlIGEgc3RyaW5nLicpXG4gICAgcmV0dXJuXG4gIH1cblxuICBpZiAoIWxpbmsuaHJlZikgcmV0dXJuXG5cbiAgc2V0QXJpYUN1cnJlbnQobGluaywgbGluay5wYXRobmFtZSA9PT0gY3VycmVudFBhdGggPyAncGFnZScgOiB1bmRlZmluZWQpXG59XG4iLCJpbXBvcnQgeyBwcmVmZXJzUmVkdWNlZE1vdGlvbiB9IGZyb20gJ0AvY29yZS91dGlscy9hMTF5J1xuaW1wb3J0IHsgZ2V0QXBwU3RyaW5nIH0gZnJvbSAnQC9jb3JlL3V0aWxzL3N0cmluZydcbmltcG9ydCBCYXNlQ29tcG9uZW50IGZyb20gJ0AvY29tcG9uZW50cy9iYXNlJ1xuXG5jb25zdCBjbGFzc2VzID0ge1xuICBpc1JlYWR5OiAnaXMtcmVhZHknLFxuICB0b2dnbGU6ICdncmFwaGljLWNvdmVyLXZpZGVvLXRvZ2dsZSdcbn1cblxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgR3JhcGhpY0NvdmVyVmlkZW8gZXh0ZW5kcyBCYXNlQ29tcG9uZW50IHtcbiAgc3RhdGljIFRZUEUgPSAnZ3JhcGhpYy1jb3Zlci12aWRlbydcblxuICAjYXV0b1BsYXlFbmFibGVkOiBib29sZWFuIC8vIERvdWJsZXMgYXMgdXNlciBpbnRlbnQgLSBmYWxzZSBhZnRlciB0aGUgdXNlciBwYXVzZXMsIHNvIHNjcm9sbGluZyBiYWNrIGludG8gdmlldyB3b24ndCByZXN1bWVcbiAgI3ZpZGVvOiBIVE1MVmlkZW9FbGVtZW50IHwgbnVsbFxuICAjaW5WaWV3OiBib29sZWFuXG4gICN0b2dnbGVCdXR0b246IEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbFxuXG4gIGNvbnN0cnVjdG9yKGVsOiBIVE1MRWxlbWVudCkge1xuICAgIHN1cGVyKGVsLCB7XG4gICAgICB3YXRjaEludGVyc2VjdGlvbjogdHJ1ZSxcbiAgICAgIGludGVyc2VjdGlvbk9wdGlvbnM6IHtcbiAgICAgICAgcm9vdE1hcmdpbjogJzUwcHggMHB4IDUwcHggMHB4JyxcbiAgICAgIH1cbiAgICB9KVxuXG4gICAgdGhpcy4jYXV0b1BsYXlFbmFibGVkID0gcHJlZmVyc1JlZHVjZWRNb3Rpb24oKSA/IGZhbHNlIDogdHJ1ZVxuXG4gICAgdGhpcy4jdmlkZW8gPSB0aGlzLnFzPEhUTUxWaWRlb0VsZW1lbnQ+KCd2aWRlbycpXG4gICAgdGhpcy4jaW5WaWV3ID0gZmFsc2VcbiAgICB0aGlzLiN0b2dnbGVCdXR0b24gPSBudWxsXG5cbiAgICBpZiAoIXRoaXMuI3ZpZGVvKSB7XG4gICAgICBjb25zb2xlLndhcm4oJ05vIHZpZGVvIGZvdW5kJylcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIC8vIFRoZSBsaXF1aWQgcmVuZGVycyB0aGUgYXV0b3BsYXkgYXR0cmlidXRlLCB3aGljaCB3b3VsZCBpZ25vcmUgcmVkdWNlZCBtb3Rpb25cbiAgICBpZiAoIXRoaXMuI2F1dG9QbGF5RW5hYmxlZCkge1xuICAgICAgdGhpcy4jdmlkZW8uYXV0b3BsYXkgPSBmYWxzZVxuICAgICAgdGhpcy4jdmlkZW8ucGF1c2UoKVxuICAgIH1cblxuICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpXG4gICAgdGhpcy4jdG9nZ2xlQnV0dG9uLnR5cGUgPSAnYnV0dG9uJ1xuICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbi5jbGFzc05hbWUgPSBjbGFzc2VzLnRvZ2dsZVxuICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHRoaXMuI29uVG9nZ2xlQ2xpY2suYmluZCh0aGlzKSlcblxuICAgIC8vIExpbmtzIGFuZCBidXR0b25zIGFyZSBpbnRlcmFjdGl2ZSBlbGVtZW50cywgYW5kIGEgYnV0dG9uIGNhbid0IGJlIG5lc3RlZCBpbnNpZGUgb25lLlxuICAgIC8vIElmIHRoZSBjb21wb25lbnQgaXMgd3JhcHBlZCBpbiBvbmUsIHBsYWNlIHRoZSBidXR0b24gYWZ0ZXIgdGhhdCB3cmFwcGVyIGluc3RlYWRcbiAgICBjb25zdCBpbnRlcmFjdGl2ZUFuY2VzdG9yID0gdGhpcy5lbC5jbG9zZXN0KCdhLCBidXR0b24nKVxuXG4gICAgaWYgKGludGVyYWN0aXZlQW5jZXN0b3IpIHtcbiAgICAgIGludGVyYWN0aXZlQW5jZXN0b3IuYWZ0ZXIodGhpcy4jdG9nZ2xlQnV0dG9uKVxuICAgIH1cbiAgICBlbHNlIHtcbiAgICAgIHRoaXMuZWwuYWZ0ZXIodGhpcy4jdG9nZ2xlQnV0dG9uKVxuICAgIH1cblxuICAgIHRoaXMuI3VwZGF0ZVRvZ2dsZUJ1dHRvbigpXG5cbiAgICB0aGlzLiN2aWRlby5hZGRFdmVudExpc3RlbmVyKCdjYW5wbGF5JywgdGhpcy4jb25DYW5QbGF5LmJpbmQodGhpcykpXG4gICAgdGhpcy4jdmlkZW8uYWRkRXZlbnRMaXN0ZW5lcigncGxheScsIHRoaXMuI29uUGxheS5iaW5kKHRoaXMpKVxuICAgIHRoaXMuI3ZpZGVvLmFkZEV2ZW50TGlzdGVuZXIoJ3BsYXlpbmcnLCB0aGlzLiNvblBsYXkuYmluZCh0aGlzKSlcbiAgICB0aGlzLiN2aWRlby5hZGRFdmVudExpc3RlbmVyKCdwYXVzZScsIHRoaXMuI29uUGF1c2UuYmluZCh0aGlzKSlcbiAgICB0aGlzLiN2aWRlby5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHRoaXMuI29uRXJyb3IuYmluZCh0aGlzKSlcbiAgfVxuXG4gIG9uRGVzdHJveSgpIHtcbiAgICAvLyBCdXR0b24gbGl2ZXMgb3V0c2lkZSB0aGlzLmVsLCBzbyBpdCBpc24ndCByZW1vdmVkIHdpdGggdGhlIGNvbXBvbmVudFxuICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbj8ucmVtb3ZlKClcbiAgICB0aGlzLiN0b2dnbGVCdXR0b24gPSBudWxsXG4gIH0gIFxuXG4gIGdldCAjaXNQbGF5aW5nKCkge1xuICAgIHJldHVybiB0aGlzLiN2aWRlbyAmJiAhdGhpcy4jdmlkZW8ucGF1c2VkXG4gIH1cblxuICAvLyBUZXh0IGRlc2NyaWJlcyB3aGF0IHByZXNzaW5nIHdpbGwgZG8gKG1lZGlhIHBsYXllciBjb252ZW50aW9uKVxuICAjdXBkYXRlVG9nZ2xlQnV0dG9uKCkge1xuICAgIGlmICghdGhpcy4jdG9nZ2xlQnV0dG9uKSByZXR1cm5cblxuICAgIGlmICh0aGlzLiNpc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbi50ZXh0Q29udGVudCA9IGdldEFwcFN0cmluZygncGF1c2VWaWRlbycsICdQYXVzZSB2aWRlbycpXG4gICAgfVxuICAgIGVsc2Uge1xuICAgICAgdGhpcy4jdG9nZ2xlQnV0dG9uLnRleHRDb250ZW50ID0gZ2V0QXBwU3RyaW5nKCdwbGF5VmlkZW8nLCAnUGxheSB2aWRlbycpXG4gICAgfVxuICB9XG5cbiAgYXN5bmMgI2F0dGVtcHRQbGF5KCkge1xuICAgIGlmICghdGhpcy4jdmlkZW8pIHJldHVyblxuXG4gICAgaWYgKHRoaXMuI2lzUGxheWluZykge1xuICAgICAgdGhpcy4jb25QbGF5KClcblxuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuI3ZpZGVvLnBsYXkoKVxuXG4gICAgICBpZiAoIXRoaXMuI2lzUGxheWluZykge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoJ0F1dG9wbGF5IHJlc29sdmVkIGJ1dCBub3QgYWR2YW5jaW5nIChsaWtlbHkgYmxvY2tlZCknKVxuICAgICAgfVxuICAgIH1cbiAgICBjYXRjaCAoZTogdW5rbm93bikge1xuICAgICAgY29uc29sZS53YXJuKCdBdXRvcGxheSBibG9ja2VkIG9yIGZhaWxlZDonLCBlKVxuICAgIH1cbiAgfVxuXG4gICNvblRvZ2dsZUNsaWNrKCkge1xuICAgIGlmICghdGhpcy4jdmlkZW8pIHJldHVyblxuXG4gICAgaWYgKHRoaXMuI2lzUGxheWluZykge1xuICAgICAgdGhpcy4jYXV0b1BsYXlFbmFibGVkID0gZmFsc2VcbiAgICAgIHRoaXMuI3ZpZGVvLnBhdXNlKClcbiAgICB9XG4gICAgZWxzZSB7XG4gICAgICB0aGlzLiNhdXRvUGxheUVuYWJsZWQgPSB0cnVlXG4gICAgICB0aGlzLiNhdHRlbXB0UGxheSgpXG4gICAgfVxuICB9XG5cbiAgI29uQ2FuUGxheSgpIHtcbiAgICBpZiAodGhpcy4jaW5WaWV3ICYmICF0aGlzLiNpc1BsYXlpbmcgJiYgdGhpcy4jYXV0b1BsYXlFbmFibGVkKSB7XG4gICAgICB0aGlzLiNhdHRlbXB0UGxheSgpXG4gICAgfVxuICB9XG5cbiAgI29uUGxheSgpIHtcbiAgICBpZiAoIXRoaXMuI3ZpZGVvKSByZXR1cm5cblxuICAgIHRoaXMuI3ZpZGVvLmNsYXNzTGlzdC5hZGQoY2xhc3Nlcy5pc1JlYWR5KVxuICAgIHRoaXMuI3VwZGF0ZVRvZ2dsZUJ1dHRvbigpXG4gIH1cblxuICAjb25QYXVzZSgpIHtcbiAgICB0aGlzLiN1cGRhdGVUb2dnbGVCdXR0b24oKVxuICB9XG5cbiAgI29uRXJyb3IoZTogRXJyb3JFdmVudCkge1xuICAgIGlmICghdGhpcy4jdmlkZW8pIHJldHVyblxuXG4gICAgY29uc29sZS53YXJuKCdWaWRlbyBlcnJvcicsIGUpXG4gICAgdGhpcy4jdmlkZW8uc3R5bGUuZGlzcGxheSA9ICdub25lJ1xuICAgIHRoaXMuI3RvZ2dsZUJ1dHRvbj8ucmVtb3ZlKClcbiAgICB0aGlzLiN0b2dnbGVCdXR0b24gPSBudWxsXG4gIH1cblxuICBhc3luYyAjb25WaXNpYmlsaXR5Q2hhbmdlKHZpc2libGUgPSBmYWxzZSkge1xuICAgIGlmICghdGhpcy4jdmlkZW8pIHJldHVyblxuXG4gICAgdGhpcy4jaW5WaWV3ID0gdmlzaWJsZVxuXG4gICAgaWYgKHRoaXMuI2luVmlldykge1xuICAgICAgdGhpcy4jdmlkZW8ucHJlbG9hZCA9ICdhdXRvJ1xuICAgICAgXG4gICAgICBpZiAoIXRoaXMuI2F1dG9QbGF5RW5hYmxlZCkgcmV0dXJuXG5cbiAgICAgIGF3YWl0IHRoaXMuI2F0dGVtcHRQbGF5KClcbiAgICB9XG4gICAgZWxzZSB7XG4gICAgICB0aGlzLiN2aWRlby5wYXVzZSgpXG4gICAgICB0aGlzLiN2aWRlby5wcmVsb2FkID0gJ21ldGFkYXRhJ1xuICAgIH1cbiAgfVxuXG4gIG9uSW50ZXJzZWN0aW9uKGVudHJpZXM6IEludGVyc2VjdGlvbk9ic2VydmVyRW50cnlbXSkge1xuICAgIHRoaXMuI29uVmlzaWJpbGl0eUNoYW5nZShlbnRyaWVzWzBdLmlzSW50ZXJzZWN0aW5nKVxuICB9XG59XG4iLCJpbXBvcnQgdHlwZSB7XG4gIFRoZW1lRWRpdG9yU2VjdGlvblVubG9hZEV2ZW50LFxuICBUaGVtZUVkaXRvclNlY3Rpb25TZWxlY3RFdmVudCxcbiAgVGhlbWVFZGl0b3JTZWN0aW9uRGVzZWxlY3RFdmVudCxcbiAgVGhlbWVFZGl0b3JTZWN0aW9uUmVvcmRlckV2ZW50LFxuICBUaGVtZUVkaXRvckJsb2NrU2VsZWN0RXZlbnQsXG4gIFRoZW1lRWRpdG9yQmxvY2tEZXNlbGVjdEV2ZW50LFxufSBmcm9tICdAL3R5cGVzL3Nob3BpZnknXG5cbmltcG9ydCB0eXBlIHtcbiAgVGF4aU5hdmlnYXRlT3V0RXZlbnQsXG4gIFRheGlOYXZpZ2F0ZUluRXZlbnQsXG4gIFRheGlOYXZpZ2F0ZUVuZEV2ZW50LFxufSBmcm9tICdAL3R5cGVzL3RheGknXG5cbmltcG9ydCB7IHNlY3Rpb25SZW5kZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL3NlY3Rpb25SZW5kZXJTZXJ2aWNlJ1xuaW1wb3J0IHsgZm9ybWF0VGFibGUgfSBmcm9tICdAL2NvcmUvcnRlJ1xuXG5pbXBvcnQgeyBkb0NvbXBvbmVudENsZWFudXAgfSBmcm9tICdAL2NvbXBvbmVudHMvYmFzZSdcblxuLy8gU3RhbmRhcmQgY29tcG9uZW50c1xuaW1wb3J0IEdyYXBoaWNDb3ZlclZpZGVvIGZyb20gJ0AvY29tcG9uZW50cy9ncmFwaGljQ292ZXJWaWRlbydcblxuZXhwb3J0IGludGVyZmFjZSBCYXNlU2VjdGlvbk9wdGlvbnMge1xuICB3YXRjaEludGVyc2VjdGlvbj86IGJvb2xlYW5cbiAgaW50ZXJzZWN0aW9uT3B0aW9ucz86IEludGVyc2VjdGlvbk9ic2VydmVySW5pdFxuICBjYWNoZU9uTG9hZD86IGJvb2xlYW5cbn1cblxudHlwZSBCYXNlU2VjdGlvblNldHRpbmdzID0gUmVxdWlyZWQ8QmFzZVNlY3Rpb25PcHRpb25zPlxuXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBCYXNlU2VjdGlvbiB7XG4gIHN0YXRpYyBUWVBFOiBzdHJpbmdcblxuICAjc2V0dGluZ3M6IEJhc2VTZWN0aW9uU2V0dGluZ3M7XG4gICNpbnRlcnNlY3Rpb25PYnNlcnZlcjogSW50ZXJzZWN0aW9uT2JzZXJ2ZXIgfCBudWxsO1xuICAjaXNVbmxvYWRlZCA9IGZhbHNlXG5cbiAgdHlwZTogc3RyaW5nXG4gIGNvbnRhaW5lcjogSFRNTEVsZW1lbnRcbiAgaWQ6IHN0cmluZ1xuICBwYXJlbnQ6IEhUTUxFbGVtZW50XG4gIHBhcmVudElkOiBzdHJpbmdcbiAgZ3JhcGhpY0NvdmVyVmlkZW9zOiBHcmFwaGljQ292ZXJWaWRlb1tdXG5cbiAgY29uc3RydWN0b3IoY29udGFpbmVyOiBIVE1MRWxlbWVudCwgb3B0aW9uczogQmFzZVNlY3Rpb25PcHRpb25zID0ge30pIHtcbiAgICB0aGlzLiNzZXR0aW5ncyA9IHtcbiAgICAgIHdhdGNoSW50ZXJzZWN0aW9uOiBmYWxzZSxcbiAgICAgIGNhY2hlT25Mb2FkOiBmYWxzZSxcbiAgICAgIGludGVyc2VjdGlvbk9wdGlvbnM6IHtcbiAgICAgICAgcm9vdE1hcmdpbjogJzBweCcsXG4gICAgICAgIHRocmVzaG9sZDogMC4wMSwgICAgICAgIFxuICAgICAgfSxcbiAgICAgIC4uLm9wdGlvbnNcbiAgICB9XG5cbiAgICB0aGlzLiNpbnRlcnNlY3Rpb25PYnNlcnZlciA9IG51bGxcbiAgICB0aGlzLnR5cGUgPSAodGhpcy5jb25zdHJ1Y3RvciBhcyB0eXBlb2YgQmFzZVNlY3Rpb24pLlRZUEVcblxuICAgIHRoaXMuY29udGFpbmVyID0gY29udGFpbmVyXG4gICAgdGhpcy5pZCA9IHRoaXMuZGF0YXNldC5zZWN0aW9uSWQgPz8gJydcblxuICAgIGlmICghdGhpcy5pZCkge1xuICAgICAgY29uc29sZS53YXJuKCdTZWN0aW9uIElEIG5vdCBmb3VuZCcsIHRoaXMpXG4gICAgfSAgICBcblxuICAgIGNvbnN0IHBhcmVudCA9IHRoaXMuY29udGFpbmVyLnBhcmVudEVsZW1lbnRcblxuICAgIGlmICghcGFyZW50KSB7IFxuICAgICAgdGhyb3cgbmV3IEVycm9yKGBbJHt0aGlzLnR5cGV9XSBTZWN0aW9uIGNvbnRhaW5lciBoYXMgbm8gcGFyZW50IGVsZW1lbnRgKVxuICAgIH1cblxuICAgIHRoaXMucGFyZW50ID0gcGFyZW50XG4gICAgdGhpcy5wYXJlbnRJZCA9IHRoaXMucGFyZW50LmlkXG5cbiAgICB0aGlzLm9uTmF2aWdhdGVPdXQgPSB0aGlzLm9uTmF2aWdhdGVPdXQuYmluZCh0aGlzKVxuICAgIHRoaXMub25OYXZpZ2F0ZUluICA9IHRoaXMub25OYXZpZ2F0ZUluLmJpbmQodGhpcylcbiAgICB0aGlzLm9uTmF2aWdhdGVFbmQgPSB0aGlzLm9uTmF2aWdhdGVFbmQuYmluZCh0aGlzKVxuICAgIHRoaXMub25JbnRlcnNlY3Rpb24gPSB0aGlzLm9uSW50ZXJzZWN0aW9uLmJpbmQodGhpcylcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd0YXhpOm5hdmlnYXRlT3V0JywgdGhpcy5vbk5hdmlnYXRlT3V0KVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd0YXhpOm5hdmlnYXRlSW4nLCB0aGlzLm9uTmF2aWdhdGVJbilcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigndGF4aTpuYXZpZ2F0ZUVuZCcsIHRoaXMub25OYXZpZ2F0ZUVuZClcblxuICAgIC8vIFRoaXMgbmVlZCB0byBnbyBoZXJlIHNvIHRoYXQgdGhlIGNsZWFuIHNlY3Rpb24gaHRtbCBpcyBjYWNoZWQgYmVmb3JlIGFueSBjb21wb25lbnQgaW5pdGlhbGl6YXRpb25cbiAgICBpZiAodGhpcy4jc2V0dGluZ3MuY2FjaGVPbkxvYWQpIHtcbiAgICAgIHNlY3Rpb25SZW5kZXJTZXJ2aWNlLmNhY2hlU2VjdGlvbih0aGlzKVxuICAgIH0gICAgXG5cbiAgICBpZiAodGhpcy4jc2V0dGluZ3Mud2F0Y2hJbnRlcnNlY3Rpb24pIHtcbiAgICAgIHRoaXMuI2ludGVyc2VjdGlvbk9ic2VydmVyID0gbmV3IEludGVyc2VjdGlvbk9ic2VydmVyKHRoaXMub25JbnRlcnNlY3Rpb24sIHRoaXMuI3NldHRpbmdzLmludGVyc2VjdGlvbk9wdGlvbnMpXG4gICAgICB0aGlzLiNpbnRlcnNlY3Rpb25PYnNlcnZlci5vYnNlcnZlKHRoaXMuY29udGFpbmVyKVxuICAgIH0gICAgICBcblxuICAgIC8vIEJlbG93IGFyZSBzdGFuZGFyZCBjb21wb25lbnRzIHRoYXQgY2FuIGJlIGluaXRpYWxpemVkIGF0IHRoZSBiYXNlIHNlY3Rpb24gbGV2ZWwgKHVudGlsIHRoZXJlJ3MgYSByZWFzb24gZm9yIHRoZW0gdG8gZ2V0IHB1c2hlZCBkb3duIHNvbWV3aGVyZSBtb3JlIHNwZWNpZmljKVxuICAgIHRoaXMuZ3JhcGhpY0NvdmVyVmlkZW9zID0gdGhpcy5xc2EoR3JhcGhpY0NvdmVyVmlkZW8uU0VMRUNUT1IpLm1hcChlbCA9PiB7XG4gICAgICByZXR1cm4gbmV3IEdyYXBoaWNDb3ZlclZpZGVvKGVsKVxuICAgIH0pXG5cbiAgICAvLyBGb3JtYXQgdGFibGVzIGluIFJURVxuICAgIEFycmF5LmZyb20oY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGwoJy5ydGUgdGFibGUnKSBhcyBOb2RlTGlzdE9mPEhUTUxUYWJsZUVsZW1lbnQ+KS5mb3JFYWNoKGZvcm1hdFRhYmxlKSAgICBcblxuICAgIC8vIEdvb2QgZm9yIHRlc3RpbmcuLi5cbiAgICAvLyBBcnJheS5mcm9tKGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsKCdpbWcnKSkuZm9yRWFjaChlbCA9PiB7XG4gICAgLy8gICBpZiAoIWVsLmdldEF0dHJpYnV0ZSgnYWx0JykpIHtcbiAgICAvLyAgICAgY29uc29sZS5sb2coJ05vIGFsdCB0ZXh0IGZvdW5kIGZvciA9PiAnLCBlbClcbiAgICAvLyAgIH1cbiAgICAvLyB9KSAgICBcbiAgfVxuXG4gIGdldCBkYXRhc2V0KCk6IERPTVN0cmluZ01hcCB7XG4gICAgcmV0dXJuIHRoaXMuY29udGFpbmVyLmRhdGFzZXRcbiAgfVxuXG4gIGdldCBpc1VubG9hZGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLiNpc1VubG9hZGVkXG4gIH1cblxuICAvKipcbiAgICogUXVlcnkgc2VsZWN0b3IgaGVscGVyIHRoYXQgcmV0dXJucyB0aGUgZmlyc3QgbWF0Y2hpbmcgZWxlbWVudCB3aXRoaW4gdGhlIHNlY3Rpb24gY29udGFpbmVyXG4gICAqIEBwYXJhbSB7c3RyaW5nfSBzZWxlY3RvciAtIENTUyBzZWxlY3RvciBzdHJpbmdcbiAgICogQHBhcmFtIHtIVE1MRWxlbWVudH0gW2RvbT10aGlzLmNvbnRhaW5lcl0gLSBQYXJlbnQgZWxlbWVudCB0byBxdWVyeSB3aXRoaW4gKGRlZmF1bHRzIHRvIHNlY3Rpb24gY29udGFpbmVyKVxuICAgKiBAcmV0dXJucyB7VHxudWxsfSBGaXJzdCBtYXRjaGluZyBlbGVtZW50LCBuYXJyb3dlZCB0byBULCBvciBudWxsIGlmIG5vbmUgZm91bmRcbiAgICovXG4gIHFzPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihzZWxlY3Rvcjogc3RyaW5nLCBkb206IEhUTUxFbGVtZW50ID0gdGhpcy5jb250YWluZXIpOiBUIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMucXNhPFQ+KHNlbGVjdG9yLCBkb20pWzBdID8/IG51bGxcbiAgfVxuXG4gIC8qKlxuICAgKiBRdWVyeSBzZWxlY3RvciBoZWxwZXIgdGhhdCByZXR1cm5zIHRoZSBmaXJzdCBtYXRjaGluZyBlbGVtZW50IHdpdGhpbiB0aGUgc2VjdGlvbiBjb250YWluZXIsXG4gICAqIHRocm93aW5nIGlmIG5vIG1hdGNoIGlzIGZvdW5kLiBVc2UgZm9yIGVsZW1lbnRzIHRoZSBzZWN0aW9uJ3Mgb3duIHRlbXBsYXRlIHJlcXVpcmVzLlxuICAgKiBAcGFyYW0ge3N0cmluZ30gc2VsZWN0b3IgLSBDU1Mgc2VsZWN0b3Igc3RyaW5nXG4gICAqIEBwYXJhbSB7SFRNTEVsZW1lbnR9IFtkb209dGhpcy5jb250YWluZXJdIC0gUGFyZW50IGVsZW1lbnQgdG8gcXVlcnkgd2l0aGluXG4gICAqIEByZXR1cm5zIHtUfSBUaGUgZmlyc3QgbWF0Y2hpbmcgZWxlbWVudCwgbmFycm93ZWQgdG8gVFxuICAgKi9cbiAgcXNSZXF1aXJlZDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQgPSBIVE1MRWxlbWVudD4oc2VsZWN0b3I6IHN0cmluZywgZG9tOiBIVE1MRWxlbWVudCA9IHRoaXMuY29udGFpbmVyKTogVCB7XG4gICAgY29uc3QgZWwgPSB0aGlzLnFzPFQ+KHNlbGVjdG9yLCBkb20pXG5cbiAgICBpZiAoIWVsKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoYFske3RoaXMudHlwZX1dIFJlcXVpcmVkIGVsZW1lbnQgbm90IGZvdW5kOiBcIiR7c2VsZWN0b3J9XCJgKVxuICAgIH1cblxuICAgIHJldHVybiBlbFxuICB9XG5cbiAgLyoqXG4gICAqIFF1ZXJ5IHNlbGVjdG9yIGFsbCBoZWxwZXIgdGhhdCByZXR1cm5zIGFuIGFycmF5IG9mIG1hdGNoaW5nIGVsZW1lbnRzIHdpdGhpbiB0aGUgc2VjdGlvbiBjb250YWluZXIsXG4gICAqIGZpbHRlcmluZyBvdXQgbmVzdGVkIGNvbXBvbmVudHMgdGhhdCBtYXRjaCB0aGUgc2VsZWN0b3IuXG4gICAqXG4gICAqIEBwYXJhbSB7c3RyaW5nfSBzZWxlY3RvciAtIENTUyBzZWxlY3RvciBzdHJpbmcgdG8gbWF0Y2ggZWxlbWVudHNcbiAgICogQHBhcmFtIHtIVE1MRWxlbWVudH0gW2RvbT10aGlzLmNvbnRhaW5lcl0gLSBQYXJlbnQgZWxlbWVudCB0byBxdWVyeSB3aXRoaW4gKGRlZmF1bHRzIHRvIHNlY3Rpb24gY29udGFpbmVyKVxuICAgKiBAcmV0dXJucyB7VFtdfSBBcnJheSBvZiBtYXRjaGluZyBlbGVtZW50cywgbmFycm93ZWQgdG8gVCwgZXhjbHVkaW5nIG5lc3RlZCBjb21wb25lbnQgbWF0Y2hlc1xuICAgKlxuICAgKi9cbiAgcXNhPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihzZWxlY3Rvcjogc3RyaW5nLCBkb206IEhUTUxFbGVtZW50ID0gdGhpcy5jb250YWluZXIpOiBUW10ge1xuICAgIHJldHVybiBBcnJheS5mcm9tKGRvbS5xdWVyeVNlbGVjdG9yQWxsPFQ+KHNlbGVjdG9yKSkuZmlsdGVyKGVsID0+IHtcbiAgICAgIGNvbnN0IGNsb3Nlc3QgPSBlbC5jbG9zZXN0KCdbZGF0YS1jb21wb25lbnRdJylcblxuICAgICAgcmV0dXJuICFjbG9zZXN0IHx8IGNsb3Nlc3QuaXNTYW1lTm9kZShlbClcbiAgICB9KVxuICB9XG5cbiAgb25JbnRlcnNlY3Rpb24oZW50cmllczogSW50ZXJzZWN0aW9uT2JzZXJ2ZXJFbnRyeVtdKSB7XG4gICAgLy8gb3ZlcnJpZGUgaW4gc3ViY2xhc3NcbiAgfVxuXG4gIGtpbGxJbnRlcnNlY3Rpb25PYnNlcnZlcigpIHtcbiAgICB0aGlzLiNpbnRlcnNlY3Rpb25PYnNlcnZlcj8uZGlzY29ubmVjdCgpXG4gICAgdGhpcy4jaW50ZXJzZWN0aW9uT2JzZXJ2ZXIgPSBudWxsXG4gIH1cblxuICAvKipcbiAgICogQ2FsbGVkIGJlZm9yZSB0aGUgcGFnZSB0cmFuc2l0aW9uIGJlZ2lucyB0byBhbGxvdyBzZWN0aW9ucyB0byBydW4gdGhlaXIgb3duIGV4aXQgYW5pbWF0aW9ucy5cbiAgICogVGhpcyBtZXRob2QgaXMgYXdhaXRlZCBieSB0aGUgcGFnZSB0cmFuc2l0aW9uIHN5c3RlbSwgc28gYW55IGFzeW5jIGFuaW1hdGlvbnMgb3IgY2xlYW51cFxuICAgKiBjYW4gZGVsYXkgdGhlIHN0YXJ0IG9mIHRoZSBtYWluIHBhZ2UgdHJhbnNpdGlvbiB1bnRpbCB0aGV5IGNvbXBsZXRlLlxuICAgKiBcbiAgICogdGhlIGB0cmFuc2l0aW9uRHVyYXRpb25gIHBhcmFtZXRlciBpcyBpbmNsdWRlZCB0byBhbGxvdyBzZWN0aW9ucyB0byBzeW5jIHRoZWlyIGFuaW1hdGlvbnMgd2l0aCB0aGUgbWFpbiBwYWdlIHRyYW5zaXRpb24uXG4gICAqIFxuICAgKiBAcGFyYW0ge251bWJlcn0gdHJhbnNpdGlvbkR1cmF0aW9uIC0gRHVyYXRpb24gb2YgdGhlIG1haW4gcGFnZSB0cmFuc2l0aW9uIGluIHNlY29uZHNcbiAgICogQHJldHVybnMge1Byb21pc2U8dm9pZD59IFByb21pc2UgdGhhdCByZXNvbHZlcyB3aGVuIHNlY3Rpb24gZXhpdCBhbmltYXRpb25zIGFyZSBjb21wbGV0ZVxuICAgKlxuICAgKi9cbiAgYXN5bmMgb25SZW5kZXJlckxlYXZlU3RhcnQodHJhbnNpdGlvbkR1cmF0aW9uOiBudW1iZXIpIDogUHJvbWlzZTx2b2lkPiB7XG5cbiAgfVxuXG4gIG9uVW5sb2FkKGU/OiBUaGVtZUVkaXRvclNlY3Rpb25VbmxvYWRFdmVudCkge1xuICAgIHRoaXMuI2lzVW5sb2FkZWQgPSB0cnVlXG5cbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigndGF4aTpuYXZpZ2F0ZU91dCcsIHRoaXMub25OYXZpZ2F0ZU91dClcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigndGF4aTpuYXZpZ2F0ZUluJywgdGhpcy5vbk5hdmlnYXRlSW4pXG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RheGk6bmF2aWdhdGVFbmQnLCB0aGlzLm9uTmF2aWdhdGVFbmQpXG5cbiAgICB0aGlzLmtpbGxJbnRlcnNlY3Rpb25PYnNlcnZlcigpXG5cbiAgICBkb0NvbXBvbmVudENsZWFudXAodGhpcykgLy8gVGhpcyBhdXRvbWF0aWNhbGx5IGNhbGxzIHRoaXMuZGVzdHJveSgpIHVwIGFsbCBjb21wb25lbnRzIHJlY3Vyc2l2ZWx5XG4gIH1cblxuICBvblNlY3Rpb25TZWxlY3QoZTogVGhlbWVFZGl0b3JTZWN0aW9uU2VsZWN0RXZlbnQpIHtcbiAgICBcbiAgfVxuXG4gIG9uU2VjdGlvbkRlc2VsZWN0KGU6IFRoZW1lRWRpdG9yU2VjdGlvbkRlc2VsZWN0RXZlbnQpIHtcblxuICB9XG5cbiAgb25TZWN0aW9uUmVvcmRlcihlOiBUaGVtZUVkaXRvclNlY3Rpb25SZW9yZGVyRXZlbnQpIHtcblxuICB9XG5cbiAgb25CbG9ja1NlbGVjdChlOiBUaGVtZUVkaXRvckJsb2NrU2VsZWN0RXZlbnQpIHtcblxuICB9XG5cbiAgb25CbG9ja0Rlc2VsZWN0KGU6IFRoZW1lRWRpdG9yQmxvY2tEZXNlbGVjdEV2ZW50KSB7XG5cbiAgfVxuXG4gIG9uTmF2aWdhdGVPdXQoZTogVGF4aU5hdmlnYXRlT3V0RXZlbnQpIHtcbiAgICBcbiAgfVxuXG4gIG9uTmF2aWdhdGVJbihlOiBUYXhpTmF2aWdhdGVJbkV2ZW50KSB7XG4gICAgXG4gIH1cblxuICBvbk5hdmlnYXRlRW5kKGU6IFRheGlOYXZpZ2F0ZUVuZEV2ZW50KSB7XG4gICAgXG4gIH0gICAgXG59XG4iLCJpbXBvcnQgdHlwZSB7XG4gIFRoZW1lRWRpdG9yR2VuZXJpY0V2ZW50LFxuICBUaGVtZUVkaXRvclNlY3Rpb25Mb2FkRXZlbnQsXG4gIFRoZW1lRWRpdG9yU2VjdGlvblVubG9hZEV2ZW50LFxuICBUaGVtZUVkaXRvclNlY3Rpb25TZWxlY3RFdmVudCxcbiAgVGhlbWVFZGl0b3JTZWN0aW9uRGVzZWxlY3RFdmVudCxcbiAgVGhlbWVFZGl0b3JTZWN0aW9uUmVvcmRlckV2ZW50LFxuICBUaGVtZUVkaXRvckJsb2NrU2VsZWN0RXZlbnQsXG4gIFRoZW1lRWRpdG9yQmxvY2tEZXNlbGVjdEV2ZW50LFxufSBmcm9tICdAL3R5cGVzL3Nob3BpZnknXG5cbmltcG9ydCB7IGlzVGhlbWVFZGl0b3IgfSBmcm9tICdAL2NvcmUvdXRpbHMnXG5pbXBvcnQgeyBzdGFydENhc2UgfSBmcm9tICdAL2NvcmUvdXRpbHMvc3RyaW5nJ1xuXG5pbXBvcnQgQmFzZVNlY3Rpb24gZnJvbSAnQC9zZWN0aW9ucy9iYXNlJ1xuXG5jb25zdCBTRUNUSU9OX1RZUEVfQVRUUiA9ICdkYXRhLXNlY3Rpb24tdHlwZSdcblxuY29uc3QgVEhFTUVfRURJVE9SX0VWRU5UUyA9IFtcbiAgJ3Nob3BpZnk6c2VjdGlvbjpsb2FkJyxcbiAgJ3Nob3BpZnk6c2VjdGlvbjp1bmxvYWQnLFxuICAnc2hvcGlmeTpzZWN0aW9uOnNlbGVjdCcsXG4gICdzaG9waWZ5OnNlY3Rpb246ZGVzZWxlY3QnLFxuICAnc2hvcGlmeTpzZWN0aW9uOnJlb3JkZXInLFxuICAnc2hvcGlmeTpibG9jazpzZWxlY3QnLFxuICAnc2hvcGlmeTpibG9jazpkZXNlbGVjdCcsXG5cbiAgLy8gTm90IGhvb2tpbmcgdGhlc2UgdXAganVzdCB5ZXQuLi4uXG4gIC8vICdzaG9waWZ5Omluc3BlY3RvcjphY3RpdmF0ZScsXG4gIC8vICdzaG9waWZ5Omluc3BlY3RvcjpkZWFjdGl2YXRlJyxcbl1cblxuLyoqXG4gKiBDb252ZXJ0cyBlbiBldmVudCBuYW1lIGludG8gYW5kIGV2ZW50IGhhbmRsZXIgbmFtZVxuICogXG4gKiBAcGFyYW0gZXZlbnROYW1lIC0gRXZlbnQgbmFtZVxuICogQHJldHVybnMgRXZlbnQgaGFuZGxlciBuYW1lXG4gKlxuICogQGV4YW1wbGVcbiAqIGdldEV2ZW50SGFuZGxlck5hbWUoJ3Nob3BpZnk6c2VjdGlvbjpsb2FkJykgPT4gJ29uU2VjdGlvbkxvYWQnXG4gKi9cbmZ1bmN0aW9uIGdldEV2ZW50SGFuZGxlck5hbWUoZXZlbnROYW1lOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBuYW1lID0gZXZlbnROYW1lLnNwbGl0KCc6Jykuc3BsaWNlKDEpLm1hcChzdGFydENhc2UpLmpvaW4oJycpXG5cbiAgcmV0dXJuIGBvbiR7bmFtZX1gXG59XG5cbmV4cG9ydCBkZWZhdWx0IGNsYXNzIFNlY3Rpb25NYW5hZ2VyIHtcblxuICBjb25zdHJ1Y3RvcnM6IFJlY29yZDxzdHJpbmcsIHR5cGVvZiBCYXNlU2VjdGlvbj5cbiAgaW5zdGFuY2VzOiBCYXNlU2VjdGlvbltdXG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jb25zdHJ1Y3RvcnMgPSB7fVxuICAgIHRoaXMuaW5zdGFuY2VzID0gW11cblxuICAgIC8vIEJpbmQgYWxsIHRoZSB0aGVtZSBlZGl0b3IgZXZlbnQgaGFuZGxlcnNcbiAgICBUSEVNRV9FRElUT1JfRVZFTlRTLmZvckVhY2goZXYgPT4ge1xuICAgICAgY29uc3QgaGFuZGxlck5hbWUgPSBnZXRFdmVudEhhbmRsZXJOYW1lKGV2KVxuICAgICAgY29uc3QgaGFuZGxlciA9ICh0aGlzIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVtoYW5kbGVyTmFtZV1cblxuICAgICAgaWYgKHR5cGVvZiBoYW5kbGVyID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICh0aGlzIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVtoYW5kbGVyTmFtZV0gPSBoYW5kbGVyLmJpbmQodGhpcylcbiAgICAgIH1cbiAgICB9KVxuXG4gICAgdGhpcy5hdHRhY2hFdmVudHMoKVxuICB9XG5cbiAgZGVzdHJveSgpIHtcbiAgICB0aGlzLmluc3RhbmNlcy5mb3JFYWNoKHNlY3Rpb24gPT4gc2VjdGlvbi5vblVubG9hZD8uY2FsbChzZWN0aW9uKSlcblxuICAgIHRoaXMuaW5zdGFuY2VzID0gW11cblxuICAgIHRoaXMucmVtb3ZlRXZlbnRzKClcbiAgfVxuXG4gIGF0dGFjaEV2ZW50cygpIHtcbiAgICBpZiAoIWlzVGhlbWVFZGl0b3IoKSkgcmV0dXJuXG5cbiAgICBUSEVNRV9FRElUT1JfRVZFTlRTLmZvckVhY2goZXYgPT4ge1xuICAgICAgY29uc3QgaGFuZGxlck5hbWUgPSBnZXRFdmVudEhhbmRsZXJOYW1lKGV2KVxuICAgICAgY29uc3QgaGFuZGxlciA9ICh0aGlzIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVtoYW5kbGVyTmFtZV1cblxuICAgICAgaWYgKHR5cGVvZiBoYW5kbGVyID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHdpbmRvdy5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKGV2IGFzIGtleW9mIERvY3VtZW50RXZlbnRNYXAsIGhhbmRsZXIgYXMgRXZlbnRMaXN0ZW5lcilcbiAgICAgIH1cbiAgICB9KVxuICB9XG5cbiAgcmVtb3ZlRXZlbnRzKCkge1xuICAgIFRIRU1FX0VESVRPUl9FVkVOVFMuZm9yRWFjaChldiA9PiB7XG4gICAgICBjb25zdCBoYW5kbGVyTmFtZSA9IGdldEV2ZW50SGFuZGxlck5hbWUoZXYpXG4gICAgICBjb25zdCBoYW5kbGVyID0gKHRoaXMgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2hhbmRsZXJOYW1lXVxuXG4gICAgICBpZiAodHlwZW9mIGhhbmRsZXIgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgd2luZG93LmRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoZXYgYXMga2V5b2YgRG9jdW1lbnRFdmVudE1hcCwgaGFuZGxlciBhcyBFdmVudExpc3RlbmVyKVxuICAgICAgfVxuICAgIH0pXG4gIH1cblxuICBnZXRJbnN0YW5jZUJ5SWQoaWQ6IHN0cmluZykge1xuICAgIHJldHVybiB0aGlzLmluc3RhbmNlcy5maW5kKGluc3RhbmNlID0+IGluc3RhbmNlLmlkID09PSBpZClcbiAgfVxuXG4gIGdldFNpbmdsZUluc3RhbmNlKHR5cGU6IHN0cmluZykge1xuICAgIHJldHVybiB0aGlzLmluc3RhbmNlcy5maW5kKGluc3RhbmNlID0+IGluc3RhbmNlLnR5cGUgPT09IHR5cGUpXG4gIH1cblxuICBsb2FkKGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIGNvbnN0cnVjdG9yPzogdHlwZW9mIEJhc2VTZWN0aW9uKSB7XG4gICAgY29uc3QgdHlwZSA9IGNvbnRhaW5lci5nZXRBdHRyaWJ1dGUoU0VDVElPTl9UWVBFX0FUVFIpXG4gICAgY29uc3QgS29uc3RydWN0b3IgPSBjb25zdHJ1Y3RvciB8fCB0aGlzLmNvbnN0cnVjdG9yc1t0eXBlID8/ICcnXSAvLyBObyBwYXJhbSByZS1hc3NpZ25tZW50XG5cbiAgICBpZiAodHlwZW9mIEtvbnN0cnVjdG9yID09PSAndW5kZWZpbmVkJykge1xuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgY29uc3QgaW5zdGFuY2UgPSBuZXcgS29uc3RydWN0b3IoY29udGFpbmVyKVxuXG4gICAgdGhpcy5pbnN0YW5jZXMucHVzaChpbnN0YW5jZSlcbiAgfVxuXG4gIHVubG9hZChpZDogc3RyaW5nKSB7XG4gICAgY29uc3QgaW5kZXggPSB0aGlzLmluc3RhbmNlcy5maW5kSW5kZXgoaW5zdGFuY2UgPT4gaW5zdGFuY2UuaWQgPT09IGlkKVxuXG4gICAgaWYgKGluZGV4ICE9PSAtMSkge1xuICAgICAgdGhpcy5pbnN0YW5jZXMuc3BsaWNlKGluZGV4LCAxKVxuICAgIH1cbiAgfVxuXG4gIHJlZ2lzdGVyKGNvbnN0cnVjdG9yOiB0eXBlb2YgQmFzZVNlY3Rpb24pIHtcbiAgICBpZiAoIShjb25zdHJ1Y3Rvci5wcm90b3R5cGUgaW5zdGFuY2VvZiBCYXNlU2VjdGlvbikpIHtcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIGNvbnN0IHsgVFlQRSB9ID0gY29uc3RydWN0b3JcblxuICAgIGlmICghVFlQRSkge1xuICAgICAgY29uc29sZS53YXJuKCdNaXNzaW5nIHN0YXRpYyBcIlRZUEVcIiBwcm9wZXJ0eSBmb3IgY29uc3RydWN0b3IgJywgY29uc3RydWN0b3IpXG4gICAgICByZXR1cm4gICAgXG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY29uc3RydWN0b3JzW1RZUEVdKSB7XG4gICAgICBjb25zb2xlLndhcm4oYENvbnN0cnVjdG9yIG9mIHR5cGUgXCIke1RZUEV9XCIgaGFzIGFscmVhZHkgYmVlbiByZWdpc3RlcmVkYClcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIHRoaXMuY29uc3RydWN0b3JzW1RZUEVdID0gY29uc3RydWN0b3JcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoYFske1NFQ1RJT05fVFlQRV9BVFRSfT1cIiR7VFlQRX1cIl1gKS5mb3JFYWNoKGNvbnRhaW5lciA9PiB7XG4gICAgICB0aGlzLmxvYWQoY29udGFpbmVyIGFzIEhUTUxFbGVtZW50LCBjb25zdHJ1Y3RvcilcbiAgICB9KVxuICB9XG5cbiAgLy8gR2VuZXJpYyBldmVudCBpcyBhIG5vbiBzZWN0aW9uOntsb2FkL3VubG9hZH0gZXZlbnRcbiAgLy8gU2ltcGx5IHRyaWdnZXJzIHRoZSBhcHByb3ByaWF0ZSBpbnN0YW5jZSBtZXRob2QgaWYgYXZhaWxhYmxlXG4gIG9uR2VuZXJpY0V2ZW50KGU6IFRoZW1lRWRpdG9yR2VuZXJpY0V2ZW50LCBmdW5jOiBzdHJpbmcpIHtcbiAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuZ2V0SW5zdGFuY2VCeUlkKGUuZGV0YWlsLnNlY3Rpb25JZClcblxuICAgIGlmICghaW5zdGFuY2UpIHJldHVyblxuXG4gICAgY29uc3QgaGFuZGxlciA9IChpbnN0YW5jZSBhcyB1bmtub3duIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVtmdW5jXVxuXG4gICAgaWYgKHR5cGVvZiBoYW5kbGVyID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICBoYW5kbGVyLmNhbGwoaW5zdGFuY2UsIGUpXG4gICAgfVxuICB9XG5cbiAgb25TZWN0aW9uTG9hZChlOiBUaGVtZUVkaXRvclNlY3Rpb25Mb2FkRXZlbnQpIHtcbiAgICBjb25zdCBjb250YWluZXIgPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpLnF1ZXJ5U2VsZWN0b3IoYFske1NFQ1RJT05fVFlQRV9BVFRSfV1gKVxuXG4gICAgaWYgKGNvbnRhaW5lcikge1xuICAgICAgdGhpcy5sb2FkKGNvbnRhaW5lciBhcyBIVE1MRWxlbWVudClcbiAgICB9XG4gIH1cblxuICBvblNlY3Rpb25VbmxvYWQoZTogVGhlbWVFZGl0b3JTZWN0aW9uVW5sb2FkRXZlbnQpIHtcbiAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuZ2V0SW5zdGFuY2VCeUlkKGUuZGV0YWlsLnNlY3Rpb25JZClcblxuICAgIGlmICghaW5zdGFuY2UpIHtcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIGluc3RhbmNlLm9uVW5sb2FkKGUpXG5cbiAgICB0aGlzLnVubG9hZChlLmRldGFpbC5zZWN0aW9uSWQpXG4gIH0gIFxuXG4gIG9uU2VjdGlvblNlbGVjdChlOiBUaGVtZUVkaXRvclNlY3Rpb25TZWxlY3RFdmVudCkge1xuICAgIHRoaXMub25HZW5lcmljRXZlbnQoZSwgJ29uU2VjdGlvblNlbGVjdCcpXG4gIH1cblxuICBvblNlY3Rpb25EZXNlbGVjdChlOiBUaGVtZUVkaXRvclNlY3Rpb25EZXNlbGVjdEV2ZW50KSB7XG4gICAgdGhpcy5vbkdlbmVyaWNFdmVudChlLCAnb25TZWN0aW9uRGVzZWxlY3QnKVxuICB9XG5cbiAgb25TZWN0aW9uUmVvcmRlcihlOiBUaGVtZUVkaXRvclNlY3Rpb25SZW9yZGVyRXZlbnQpIHtcbiAgICB0aGlzLm9uR2VuZXJpY0V2ZW50KGUsICdvblNlY3Rpb25SZW9yZGVyJylcbiAgfVxuXG4gIG9uQmxvY2tTZWxlY3QoZTogVGhlbWVFZGl0b3JCbG9ja1NlbGVjdEV2ZW50KSB7XG4gICAgdGhpcy5vbkdlbmVyaWNFdmVudChlLCAnb25CbG9ja1NlbGVjdCcpXG4gIH1cblxuICBvbkJsb2NrRGVzZWxlY3QoZTogVGhlbWVFZGl0b3JCbG9ja0Rlc2VsZWN0RXZlbnQpIHtcbiAgICB0aGlzLm9uR2VuZXJpY0V2ZW50KGUsICdvbkJsb2NrRGVzZWxlY3QnKVxuICB9IFxufVxuIiwiaW1wb3J0IEJhc2VTZWN0aW9uIGZyb20gJ0Avc2VjdGlvbnMvYmFzZSdcblxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgUGFzc3dvcmRTZWN0aW9uIGV4dGVuZHMgQmFzZVNlY3Rpb24ge1xuICBzdGF0aWMgVFlQRSA9ICdwYXNzd29yZCdcbn0iLCJpbXBvcnQgQnJlYWtwb2ludHNDb250cm9sbGVyIGZyb20gJ0AvY29yZS9icmVha3BvaW50c0NvbnRyb2xsZXInXG5pbXBvcnQgTGF6eUltYWdlQ29udHJvbGxlciBmcm9tICdAL2NvcmUvbGF6eUltYWdlQ29udHJvbGxlcidcblxuaW1wb3J0IHtcbiAgYXBwbHlSb290Q2xhc3NlcyxcbiAgdGFyZ2V0QmxhbmtFeHRlcm5hbExpbmtzXG59IGZyb20gJ0AvY29yZS91dGlscydcblxuLy8gU2VjdGlvbnNcbmltcG9ydCBTZWN0aW9uTWFuYWdlciBmcm9tICdAL2NvcmUvc2VjdGlvbk1hbmFnZXInXG5pbXBvcnQgUGFzc3dvcmRTZWN0aW9uIGZyb20gJ0Avc2VjdGlvbnMvcGFzc3dvcmQnXG5cbmZ1bmN0aW9uIGluaXQoKSB7XG4gIC8vIEluaXRpYWxpemUgYWxsIGdsb2JhbCBjb250cm9sbGVycyBiZWZvcmUgcmVnaXN0ZXJpbmcgc2VjdGlvbnNcbiAgd2luZG93LmFwcC5icmVha3BvaW50c0NvbnRyb2xsZXIgPSBuZXcgQnJlYWtwb2ludHNDb250cm9sbGVyKClcbiAgd2luZG93LmFwcC5sYXp5SW1hZ2VDb250cm9sbGVyID0gbmV3IExhenlJbWFnZUNvbnRyb2xsZXIoZG9jdW1lbnQuYm9keSlcblxuICBjb25zdCBzZWN0aW9uTWFuYWdlciA9IG5ldyBTZWN0aW9uTWFuYWdlcigpXG4gIHNlY3Rpb25NYW5hZ2VyLnJlZ2lzdGVyKFBhc3N3b3JkU2VjdGlvbilcblxuICB0YXJnZXRCbGFua0V4dGVybmFsTGlua3MoKTsgLy8gQWxsIGV4dGVybmFsIGxpbmtzIG9wZW4gaW4gYSBuZXcgdGFiICBcblxuICBhcHBseVJvb3RDbGFzc2VzKClcbn1cblxuZG9jdW1lbnQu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
