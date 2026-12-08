const Y = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class Z {
  constructor() {
    this.pending = /* @__PURE__ */ new Map(), this.subscribers = /* @__PURE__ */ new Map(), this.handleMessage = (e) => {
      const t = e.data;
      if (!(!t || typeof t != "object")) {
        if (t.kind === "response") {
          this.handleResponse(t);
          return;
        }
        t.kind === "push" && this.handlePush(t);
      }
    }, self.addEventListener("message", this.handleMessage);
  }
  call(e, t) {
    const r = Y(), n = { kind: "request", id: r, method: e, params: t };
    return new Promise((l, c) => {
      this.pending.set(r, { resolve: l, reject: c }), self.postMessage(n);
    });
  }
  emit(e, t) {
    const r = { kind: "event", method: e, params: t };
    self.postMessage(r);
  }
  subscribe(e, t) {
    let r = this.subscribers.get(e);
    return r || (r = /* @__PURE__ */ new Set(), this.subscribers.set(e, r)), r.add(t), () => {
      r?.delete(t);
    };
  }
  handleResponse(e) {
    const t = this.pending.get(e.id);
    t && (this.pending.delete(e.id), e.ok ? t.resolve(e.result) : t.reject(new Error(e.error ?? "RPC call failed.")));
  }
  handlePush(e) {
    const t = this.subscribers.get(e.channel);
    if (t?.size)
      for (const r of [...t])
        r(e.payload);
  }
}
let R = null;
const ee = () => (R || (R = new Z()), R), te = (i) => String(i ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), C = /* @__PURE__ */ new Set(), S = (i, e) => {
  try {
    return i.run(e);
  } catch (t) {
    return C.has(i.source) || (C.add(i.source), console.warn(`[DisplayDuck] Template expression failed: {{ ${i.source} }}`, t)), "";
  }
}, A = (i, e) => {
  let t = "";
  for (const r of i) {
    if (r.type === "text") {
      t += r.value;
      continue;
    }
    if (r.type === "expr") {
      t += te(S(r, e));
      continue;
    }
    if (r.type === "if") {
      S(r, e) && (t += A(r.children, e));
      continue;
    }
    const n = S(r, e);
    if (Array.isArray(n))
      for (const l of n) {
        const c = Object.create(e);
        c.__item = l, t += A(r.children, c);
      }
  }
  return t;
}, re = (i, e) => A(i, e), se = (i) => {
  if (typeof i != "function")
    return !1;
  const e = i;
  return e._isSignal === !0 && typeof e.set == "function" && typeof e.subscribe == "function";
}, T = (i) => {
  let e = i;
  const t = /* @__PURE__ */ new Set(), r = (() => e);
  return r._isSignal = !0, r.set = (n) => {
    if (!Object.is(e, n)) {
      e = n;
      for (const l of t)
        l(e);
    }
  }, r.update = (n) => {
    r.set(n(e));
  }, r.subscribe = (n) => (t.add(n), () => t.delete(n)), r;
}, ie = /* @__PURE__ */ new Set([
  // Worker/message-channel plumbing the RPC layer itself needs.
  "self",
  "postMessage",
  "addEventListener",
  "removeEventListener",
  "dispatchEvent",
  "onmessage",
  "onmessageerror",
  "onerror",
  "onunhandledrejection",
  "onrejectionhandled",
  "name",
  "close",
  // Timers / scheduling.
  "setTimeout",
  "clearTimeout",
  "setInterval",
  "clearInterval",
  "queueMicrotask",
  // Pure computation / encoding -- no network, no storage, no cross-context reach.
  "crypto",
  "Crypto",
  "CryptoKey",
  "SubtleCrypto",
  "TextEncoder",
  "TextDecoder",
  "structuredClone",
  "atob",
  "btoa",
  "URL",
  "URLSearchParams",
  "AbortController",
  "AbortSignal",
  // Pure string -> detached-tree parsing, no network/storage/rendering side
  // effects (parsed <script> tags are inert) -- safe to keep in a worker.
  "DOMParser",
  "XMLSerializer",
  "console",
  "performance",
  "Performance",
  "PerformanceEntry",
  "PerformanceMark",
  "PerformanceMeasure",
  // Standard ECMAScript built-ins.
  "Object",
  "Array",
  "Function",
  "Boolean",
  "Symbol",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AggregateError",
  "Number",
  "BigInt",
  "Math",
  "Date",
  "String",
  "RegExp",
  "JSON",
  "Promise",
  "Proxy",
  "Reflect",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
  "WeakRef",
  "FinalizationRegistry",
  "ArrayBuffer",
  "SharedArrayBuffer",
  "DataView",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Uint16Array",
  "Int32Array",
  "Uint32Array",
  "Float32Array",
  "Float64Array",
  "BigInt64Array",
  "BigUint64Array",
  "globalThis",
  "undefined",
  "NaN",
  "Infinity",
  "parseInt",
  "parseFloat",
  "isNaN",
  "isFinite",
  "encodeURIComponent",
  "decodeURIComponent",
  "encodeURI",
  "decodeURI"
]), ne = () => {
  const i = self;
  for (const e of Object.getOwnPropertyNames(i))
    if (!ie.has(e))
      try {
        delete i[e];
      } catch {
      }
};
ne();
const oe = (i, e) => {
  const t = [];
  for (const r of Object.keys(i)) {
    const n = i[r];
    se(n) && t.push(n.subscribe(() => e()));
  }
  return () => {
    for (const r of t)
      r();
  };
}, ae = (i, e) => new Proxy(
  { payload: e },
  {
    get(t, r) {
      if (typeof r != "string")
        return;
      if (r in t)
        return t[r];
      const n = i[r];
      return typeof n == "function" ? n.bind(i) : n;
    },
    has(t, r) {
      return typeof r != "string" ? !1 : r in t || r in i;
    }
  }
), L = "{{ASSETS}}", le = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, q = (i, e) => {
  const t = e.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !i || !t ? e : `${i.replace(/\/+$/, "")}/${t}`;
}, F = (i, e) => {
  if (!e)
    return i;
  let t = i;
  return t.includes(L) && (t = t.replaceAll(L, e)), t.replace(le, (r, n) => q(e, n));
};
class ce {
  constructor(e, t) {
    this.rpc = e, this.selector = t;
  }
  setText(e) {
    this.rpc.emit("dom.setText", { selector: this.selector, text: e });
  }
  setAttribute(e, t) {
    this.rpc.emit("dom.setAttribute", { selector: this.selector, name: e, value: t });
  }
  removeAttribute(e) {
    this.rpc.emit("dom.removeAttribute", { selector: this.selector, name: e });
  }
  setStyle(e, t) {
    this.rpc.emit("dom.setStyle", { selector: this.selector, property: e, value: t });
  }
  addClass(...e) {
    this.rpc.emit("dom.addClass", { selector: this.selector, names: e });
  }
  removeClass(...e) {
    this.rpc.emit("dom.removeClass", { selector: this.selector, names: e });
  }
  toggleClass(e, t) {
    this.rpc.emit("dom.toggleClass", { selector: this.selector, name: e, on: t });
  }
  async getRect() {
    return this.rpc.call("dom.getRect", { selector: this.selector });
  }
}
let de = class {
  get config() {
    return this._getConfig();
  }
  /** The full payload the host mounted this widget with (id, name,
   * directory, configuredWidgetId, config) -- most packs only need
   * `config`, but this is available for cases that need the widget's own
   * identity, e.g. distinguishing which manifest entry a shared bundle is
   * running as. */
  get payload() {
    return this._getPayload();
  }
  on(e, t, r) {
    return this._onRegister(e, t, r);
  }
  /** Pushed by the host's real ResizeObserver on the mount element -- a
   * worker can't do a synchronous getBoundingClientRect() read cheaply
   * (every read would be a round-trip), so this is push, not pull. */
  onResize(e) {
    return this._onResizeRegister(e);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(e) {
    this.dom = e.dom, this.assets = e.assets, this.network = e.network, this.media = e.media, this.audio = e.audio, this.metrics = e.metrics, this.storage = e.storage, this.permissions = e.permissions, this.app = e.app, this._getConfig = e.getConfig, this._getPayload = e.getPayload, this._onRegister = e.onRegister, this._onResizeRegister = e.onResizeRegister;
  }
};
const ue = (i, e) => {
  const t = ee();
  let r = null, n = {}, l = {}, c = "", U = [], M = [], m = !1, g = !1, I = () => {
  };
  const y = /* @__PURE__ */ new Map();
  let P = null;
  const H = (s, o, a) => {
    let d = y.get(s);
    d || (d = /* @__PURE__ */ new Map(), y.set(s, d));
    let u = d.get(o);
    return u || (u = /* @__PURE__ */ new Set(), d.set(o, u), t.emit("on.register", { eventName: s, selector: o })), u.add(a), P ??= t.subscribe("dom-event", (k) => {
      const h = k, b = y.get(h.eventName)?.get(h.selector);
      if (b)
        for (const Q of [...b])
          Q(h);
    }), () => {
      u?.delete(a);
    };
  }, w = /* @__PURE__ */ new Set();
  let x = null;
  const N = (s) => (w.add(s), x ??= t.subscribe("resize", (o) => {
    const a = o;
    for (const d of [...w])
      d(a);
  }), () => {
    w.delete(s);
  }), W = {
    fetch: (s) => t.call("network.fetch", { url: s }),
    fetchAsDataUrl: (s) => t.call("network.fetchAsDataUrl", { url: s }),
    checkIframeEmbeddable: (s) => t.call("app.checkIframeEmbeddable", { url: s }),
    request: (s, o) => t.call("network.request", {
      url: s,
      method: o?.method ?? "GET",
      headers: o?.headers,
      body: o?.body
    })
  }, O = {
    get: (s) => t.call("storage.get", { key: s }),
    set: (s, o) => t.call("storage.set", { key: s, value: o }),
    remove: (s) => t.call("storage.remove", { key: s })
  }, E = /* @__PURE__ */ new Map();
  let _ = null;
  const V = {
    playHls: (s) => t.call("media.playHls", { url: s }),
    stop: () => t.call("media.stop"),
    setVolume: (s) => t.call("media.setVolume", { volume: s }),
    setMuted: (s) => t.call("media.setMuted", { muted: s }),
    on: (s, o) => {
      let a = E.get(s);
      return a || (a = /* @__PURE__ */ new Set(), E.set(s, a)), a.add(o), _ ??= t.subscribe("media-event", (d) => {
        const { eventName: u, detail: k } = d, h = E.get(u);
        if (h)
          for (const b of [...h])
            b(k);
      }), () => {
        a?.delete(o);
      };
    }
  }, $ = {
    listDevices: (s) => t.call("audio.listDevices", { vendor: s }),
    setVolume: (s, o, a) => t.call("audio.setVolume", { vendor: s, deviceId: o, volumePercent: a }),
    setMuted: (s, o, a) => t.call("audio.setMuted", { vendor: s, deviceId: o, muted: a })
  };
  let D = null, f = null;
  const j = {
    subscribe: (s, o) => (f = o, D ??= t.subscribe("metrics-update", (a) => {
      f?.(a);
    }), t.call("metrics.subscribe", { intervalMs: s }), () => {
      f = null, t.call("metrics.unsubscribe").catch(() => {
      });
    })
  }, B = {
    has: (s) => U.includes(s),
    get requested() {
      return M;
    }
  }, G = {
    setLoading: (s) => t.emit("app.setLoading", { loading: s }),
    focusView: () => t.call("app.focusView"),
    setRequireFocus: (s) => t.call("app.setRequireFocus", { required: s }),
    isViewFocused: () => t.call("app.isViewFocused"),
    switchView: (s) => t.call("app.switchView", { viewNumber: s })
  }, K = {
    query: (s) => new ce(t, s)
  }, J = {
    resolve: (s) => q(c, s)
  }, v = () => {
    if (m = !1, !r || g)
      return;
    const s = ae(r, n), o = F(re(e.template, s), c), a = F(e.styles, c);
    t.emit("render", { html: o, styles: a }), r.afterRender?.();
  }, X = () => {
    m || g || (m = !0, queueMicrotask(() => {
      !g && m && v();
    }));
  };
  t.subscribe("init", (s) => {
    const o = s;
    n = o.payload ?? {}, l = o.config ?? {}, c = o.assetsBaseUrl ?? "", U = o.grantedPermissions ?? [], M = o.requestedPermissions ?? [], r = new i(), r._attach({
      dom: K,
      assets: J,
      network: W,
      media: V,
      audio: $,
      metrics: j,
      storage: O,
      permissions: B,
      app: G,
      getConfig: () => l,
      getPayload: () => n,
      onRegister: H,
      onResizeRegister: N
    }), I = oe(r, X), r.onInit?.(), v();
  }), t.subscribe("payload-update", (s) => {
    const o = s;
    n = o.payload ?? {}, l = o.config ?? {}, r?.onUpdate?.(n), v();
  }), t.subscribe("destroy", () => {
    g = !0, m = !1, I(), P?.(), x?.(), _?.(), D?.(), f && (f = null, t.call("metrics.unsubscribe").catch(() => {
    })), r?.onDestroy?.();
  }), t.emit("ready");
}, he = (i) => {
  try {
    const e = new URL(i);
    if (e.protocol !== "http:" && e.protocol !== "https:") return !1;
    const t = e.hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t === "[::1]" || t === "::1";
  } catch {
    return !1;
  }
};
let me = class extends de {
  constructor() {
    super(...arguments), this.frameUrl = T(null), this.showEmbedError = T(!1), this.embedErrorMessage = T(""), this.refreshTimer = null, this.watchdogTimer = null, this.validationId = 0, this.destroyed = !1;
  }
  onInit() {
    this.on("load", "iframe[data-displayduck-iframe]", () => {
      this.watchdogTimer !== null && (clearTimeout(this.watchdogTimer), this.watchdogTimer = null), this.showEmbedError.set(!1);
    }), this.on("error", "iframe[data-displayduck-iframe]", () => {
      this.showError("This page could not be loaded in the embedded frame.");
    }), this.updateFrame();
  }
  onUpdate() {
    this.updateFrame();
  }
  onDestroy() {
    this.destroyed = !0, this.clearTimers();
  }
  updateFrame() {
    this.clearTimers();
    const e = String(this.config.url ?? "").trim();
    if (!e) {
      this.frameUrl.set(null), this.showError("Enter a URL in the widget settings.");
      return;
    }
    const t = this.permissions.has("network");
    if (he(e) && !t) {
      this.frameUrl.set(null), this.showError("Enable network access in widget settings.");
      return;
    }
    const r = ++this.validationId;
    this.frameUrl.set(e), this.showEmbedError.set(!1), this.embedErrorMessage.set(""), this.watchdogTimer = setTimeout(() => {
      r === this.validationId && this.showError("The embedded page did not finish loading.");
    }, 6e3), t && this.network.checkIframeEmbeddable(e).then((l) => {
      r !== this.validationId || l?.embeddable !== !1 || this.showError(`${e} doesn't allow to run in an iframe.`);
    }).catch((l) => {
      console.warn("[DisplayDuck iFrame] embed preflight failed", l);
    });
    const n = Number(this.config.refreshInterval ?? 0);
    Number.isFinite(n) && n > 0 && (this.refreshTimer = setInterval(() => {
      const l = e.includes("?") ? "&" : "?";
      this.frameUrl.set(`${e}${l}displayduck_refresh=${Date.now()}`);
    }, Math.max(1, n) * 1e3));
  }
  showError(e) {
    this.destroyed || (this.watchdogTimer !== null && (clearTimeout(this.watchdogTimer), this.watchdogTimer = null), this.embedErrorMessage.set(e), this.showEmbedError.set(!0));
  }
  clearTimers() {
    this.refreshTimer !== null && clearInterval(this.refreshTimer), this.watchdogTimer !== null && clearTimeout(this.watchdogTimer), this.refreshTimer = null, this.watchdogTimer = null;
  }
};
const p = (i, e) => e in i ? i : globalThis, fe = [
  { type: "text", value: `<div class="iframe-wrapper">
  ` },
  { type: "if", source: "showEmbedError()", run: (i) => p(i, "showEmbedError").showEmbedError(), children: [
    { type: "text", value: `
    <div class="iframe-error">` },
    { type: "expr", source: "embedErrorMessage()", run: (i) => p(i, "embedErrorMessage").embedErrorMessage() },
    { type: "text", value: `</div>
  ` }
  ] },
  { type: "text", value: `
  ` },
  { type: "if", source: "!showEmbedError()", run: (i) => !p(i, "showEmbedError").showEmbedError(), children: [
    { type: "text", value: `
    ` },
    { type: "if", source: "frameUrl()", run: (i) => p(i, "frameUrl").frameUrl(), children: [
      { type: "text", value: `
      <iframe data-displayduck-iframe class="iframe" src="` },
      { type: "expr", source: "frameUrl()", run: (i) => p(i, "frameUrl").frameUrl() },
      { type: "text", value: `"></iframe>
    ` }
    ] },
    { type: "text", value: `
  ` }
  ] },
  { type: "text", value: `
</div>
` }
], pe = ".iframe-wrapper{position:relative;width:100%;height:100%;overflow:hidden;background:#fff}.iframe{display:block;width:100%;height:100%;border:0;background:#fff}.iframe-error{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:1.5em;color:#555;background:#f4f4f4;text-align:center;overflow-wrap:anywhere}", z = ue(me, { template: fe, styles: pe }), ge = z, we = { DisplayDuckWidget: z, Widget: ge };
export {
  z as DisplayDuckWidget,
  ge as Widget,
  we as default
};
