var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    {__defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: (newValue) => all[name] = () => newValue
    });}
};
var __esm = (fn, res) => () => (fn && (res = fn(fn = 0)), res);

// components/base.js
function registerComponent(name, component) {
  if (!customElements.get(name)) {
    customElements.define(name, component);
  }
}
var AfriCodeComponent;
var init_base = __esm(() => {
  AfriCodeComponent = class AfriCodeComponent extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
    }
    connectedCallback() {}
    static styleCache = new Map;
    async loadStyles() {
      const styleUrl = "/styles/africanity.css";
      if (AfriCodeComponent.styleCache.has(styleUrl)) {
        this.shadowRoot.adoptedStyleSheets = [AfriCodeComponent.styleCache.get(styleUrl)];
        return;
      }
      try {
        const response = await fetch(styleUrl);
        const css = await response.text();
        const styleSheet = new CSSStyleSheet;
        styleSheet.replaceSync(css);
        AfriCodeComponent.styleCache.set(styleUrl, styleSheet);
        this.shadowRoot.adoptedStyleSheets = [styleSheet];
      } catch (err) {
        console.warn("AfriCode: Failed to load core styles", err);
      }
    }
    spacing(index) {
      return `var(--space-${index})`;
    }
    createElement(tag, { classes = [], attributes = {}, text = "" } = {}) {
      const el = document.createElement(tag);
      if (classes.length)
        {el.classList.add(...classes);}
      Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
      if (text)
        {el.textContent = text;}
      return el;
    }
    emit(name, detail) {
      this.dispatchEvent(new CustomEvent(name, {
        detail,
        bubbles: true,
        composed: true
      }));
    }
  };
});

// components/button.js
var exports_button = {};
__export(exports_button, {
  default: () => button_default,
  AfriButton: () => AfriButton
});
var AfriButton, button_default;
var init_button = __esm(() => {
  init_base();
  AfriButton = class AfriButton extends AfriCodeComponent {
    static get observedAttributes() {
      return ["variant", "size", "theme", "disabled", "loading", "icon"];
    }
    constructor() {
      super();
      this.render();
    }
    connectedCallback() {
      this.shadowRoot.querySelector("button")?.addEventListener("click", (e) => {
        if (this.hasAttribute("disabled") || this.hasAttribute("loading")) {
          e.preventDefault();
          return;
        }
        this.emit("af-click", { originalEvent: e });
      });
    }
    attributeChangedCallback() {
      this.render();
    }
    render() {
      const variant = this.getAttribute("variant") || "primary";
      const size = this.getAttribute("size") || "md";
      const theme = this.getAttribute("theme") || "tanzania";
      const isDisabled = this.hasAttribute("disabled");
      const isLoading = this.hasAttribute("loading");
      const icon = this.getAttribute("icon");
      const themes = {
        tanzania: { primary: "#1EB53A", accent: "#FCD116", text: "#FFFFFF" },
        maasai: { primary: "#FF0000", accent: "#8B0000", text: "#FFFFFF" },
        ndebele: { primary: "#4169E1", accent: "#FFD700", text: "#FFFFFF" },
        ocean: { primary: "#00A3DD", accent: "#0077BE", text: "#FFFFFF" }
      };
      const t = themes[theme] || themes.tanzania;
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
        }

        button {
          font-family: 'Inter', system-ui, sans-serif;
          font-weight: 600;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 200ms ease-out;
          position: relative;
          overflow: hidden;
        }

        /* Sizes */
        .size-sm { padding: 5px 13px; font-size: 13px; }
        .size-md { padding: 8px 21px; font-size: 15px; }
        .size-lg { padding: 13px 34px; font-size: 17px; }

        /* Variants */
        .variant-primary {
          background: ${t.primary};
          color: ${t.text};
        }
        .variant-primary:hover:not(:disabled) {
          filter: brightness(1.1);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }

        .variant-secondary {
          background: transparent;
          color: ${t.primary};
          border: 2px solid ${t.primary};
        }
        .variant-secondary:hover:not(:disabled) {
          background: ${t.primary};
          color: ${t.text};
        }

        .variant-ghost {
          background: transparent;
          color: ${t.primary};
        }
        .variant-ghost:hover:not(:disabled) {
          background: rgba(0,0,0,0.05);
        }

        .variant-gradient {
          background: linear-gradient(135deg, ${t.primary} 0%, ${t.accent} 100%);
          color: ${t.text};
        }
        .variant-gradient:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.25);
        }

        /* States */
        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        button:active:not(:disabled) {
          transform: translateY(0);
        }

        /* Loading spinner */
        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid transparent;
          border-top-color: currentColor;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Icon */
        .icon {
          font-size: 1.1em;
        }
      </style>

      <button 
        class="variant-${variant} size-${size}"
        ${isDisabled ? "disabled" : ""}
      >
        ${isLoading ? '<span class="spinner"></span>' : ""}
        ${icon && !isLoading ? `<span class="icon">${icon}</span>` : ""}
        <slot></slot>
      </button>
    `;
    }
  };
  registerComponent("af-button", AfriButton);
  button_default = AfriButton;
});

// components/card.js
var exports_card = {};
__export(exports_card, {
  default: () => card_default,
  AfriCard: () => AfriCard
});
var AfriCard, card_default;
var init_card = __esm(() => {
  init_base();
  AfriCard = class AfriCard extends AfriCodeComponent {
    static get observedAttributes() {
      return ["theme", "variant", "clickable", "image"];
    }
    constructor() {
      super();
      this.render();
    }
    connectedCallback() {
      if (this.hasAttribute("clickable")) {
        this.shadowRoot.querySelector(".card").addEventListener("click", () => {
          this.emit("af-click");
        });
      }
    }
    attributeChangedCallback() {
      this.render();
    }
    render() {
      const theme = this.getAttribute("theme") || "default";
      const variant = this.getAttribute("variant") || "elevated";
      const clickable = this.hasAttribute("clickable");
      const image = this.getAttribute("image");
      const themes = {
        default: { accent: "#333", border: "#eee" },
        tanzania: { accent: "#1EB53A", border: "#1EB53A" },
        maasai: { accent: "#FF0000", border: "#8B0000" },
        ndebele: { accent: "#4169E1", border: "#4169E1" }
      };
      const t = themes[theme] || themes.default;
      const variants = {
        elevated: "box-shadow: 0 2px 12px rgba(0,0,0,0.1);",
        outlined: `border: 2px solid ${t.border};`,
        flat: "background: #f8f9fa;"
      };
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .card {
          background: white;
          border-radius: 8px;
          overflow: hidden;
          ${variants[variant] || variants.elevated}
          transition: all 250ms ease;
          ${clickable ? "cursor: pointer;" : ""}
        }

        ${clickable ? `
          .card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 24px rgba(0,0,0,0.15);
          }
        ` : ""}

        .card-image {
          width: 100%;
          height: 180px;
          object-fit: cover;
        }

        .card-body {
          padding: 21px;
        }

        ::slotted(h1), ::slotted(h2), ::slotted(h3), ::slotted(h4) {
          margin: 0 0 8px 0;
          color: ${t.accent};
        }

        ::slotted(p) {
          margin: 0 0 13px 0;
          color: #666;
          line-height: 1.6;
        }

        ::slotted(p:last-child) {
          margin-bottom: 0;
        }

        .card-footer {
          padding: 13px 21px;
          border-top: 1px solid #eee;
          background: #fafafa;
        }
      </style>

      <article class="card">
        ${image ? `<img class="card-image" src="${image}" alt="" />` : ""}
        <div class="card-body">
          <slot></slot>
        </div>
        <div class="card-footer">
          <slot name="footer"></slot>
        </div>
      </article>
    `;
    }
  };
  registerComponent("af-card", AfriCard);
  card_default = AfriCard;
});

// core/state.js
function createReactiveState(initialState) {
  if (proxyCache.has(initialState)) {
    return proxyCache.get(initialState);
  }
  const handler = {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      if (value !== null && typeof value === "object") {
        return createReactiveState(value);
      }
      return value;
    },
    set(target, property, value, receiver) {
      const oldValue = Reflect.get(target, property, receiver);
      if (oldValue !== value) {
        const result = Reflect.set(target, property, value, receiver);
        if (result) {
          notifySubscribers();
        }
        return result;
      }
      return true;
    },
    deleteProperty(target, property) {
      const result = Reflect.deleteProperty(target, property);
      if (result) {
        notifySubscribers();
      }
      return result;
    }
  };
  const proxy = new Proxy(initialState, handler);
  proxyCache.set(initialState, proxy);
  return proxy;
}
function subscribe(callback) {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}
function notifySubscribers() {
  queueMicrotask(() => {
    subscribers.forEach((callback) => {
      try {
        callback();
      } catch (error) {
        console.error("[AfriCode State] Subscriber error:", error);
      }
    });
  });
}
var subscribers, proxyCache;
var init_state = __esm(() => {
  subscribers = new Set;
  proxyCache = new WeakMap;
});

// core/store.js
var initialState, store;
var init_store = __esm(() => {
  init_state();
  initialState = {
    ui: {
      sidebarCollapsed: false,
      theme: "dark",
      activePage: "home"
    },
    user: {
      name: "Guest",
      permissions: []
    },
    config: {
      animationsEnabled: true,
      soundEnabled: false
    }
  };
  store = createReactiveState(initialState);
});

// components/navbar.js
var exports_navbar = {};
__export(exports_navbar, {
  default: () => navbar_default,
  AfriNavbar: () => AfriNavbar
});
var AfriNavbar, navbar_default;
var init_navbar = __esm(() => {
  init_base();
  init_store();
  init_state();
  AfriNavbar = class AfriNavbar extends AfriCodeComponent {
    static get observedAttributes() {
      return ["theme", "logo", "sticky"];
    }
    constructor() {
      super();
      this._isOpen = false;
      this._unsubscribe = null;
      this.render();
    }
    connectedCallback() {
      super.connectedCallback();
      this.shadowRoot.querySelector(".menu-toggle")?.addEventListener("click", () => {
        this._isOpen = !this._isOpen;
        const navLinks = this.shadowRoot.querySelector(".nav-links");
        const toggle = this.shadowRoot.querySelector(".menu-toggle");
        if (navLinks)
          {navLinks.classList.toggle("open", this._isOpen);}
        if (toggle)
          {toggle.classList.toggle("open", this._isOpen);}
      });
      this._unsubscribe = subscribe(() => {});
    }
    disconnectedCallback() {
      if (this._unsubscribe)
        {this._unsubscribe();}
    }
    attributeChangedCallback() {
      this.render();
    }
    render() {
      const theme = this.getAttribute("theme") || "tanzania";
      const logo = this.getAttribute("logo") || "\uD83C\uDF0D AfriCode";
      const sticky = this.hasAttribute("sticky");
      const themes = {
        tanzania: { bg: "#1EB53A", text: "#FFFFFF", accent: "#FCD116" },
        maasai: { bg: "#8B0000", text: "#FFFFFF", accent: "#FF0000" },
        ndebele: { bg: "#4169E1", text: "#FFFFFF", accent: "#FFD700" },
        dark: { bg: "#1a1a2e", text: "#FFFFFF", accent: "#00A3DD" }
      };
      const t = themes[theme] || themes.tanzania;
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }
        nav {
          background: ${t.bg}; 
          color: ${t.text};
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 70px;
          ${sticky ? "position: sticky; top: 0; z-index: 1000;" : ""}
          border-bottom: 4px solid ${t.accent};
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        /* Rainbow Border */
        nav::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, #1EB53A, #FCD116, #00A3DD, #1EB53A);
          background-size: 200% 100%;
          animation: borderFlow 10s linear infinite;
        }

        @keyframes borderFlow {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }

        .logo {
          font-size: 1.5rem;
          font-weight: 800;
          text-decoration: none;
          color: white;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .nav-links {
          display: flex;
          gap: 24px;
          align-items: center;
          list-style: none;
          margin: 0; padding: 0;
        }

        .nav-links ::slotted(a) {
          color: #94a3b8; /* --text-muted */
          text-decoration: none;
          padding: 8px 12px;
          border-radius: 6px;
          transition: all 0.2s ease;
          font-weight: 500;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .nav-links ::slotted(a:hover),
        .nav-links ::slotted(a.active) {
          color: #FCD116; /* --afri-gold */
          background: rgba(255, 255, 255, 0.05);
        }

        /* Hamburger Toggle */
        .menu-toggle {
          display: none;
          flex-direction: column;
          gap: 6px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          z-index: 1001;
        }

        .menu-toggle span {
          width: 24px;
          height: 2px;
          background: white;
          border-radius: 2px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Mobile State */
        .menu-toggle.open span:nth-child(1) { transform: rotate(45deg) translate(5px, 6px); }
        .menu-toggle.open span:nth-child(2) { opacity: 0; }
        .menu-toggle.open span:nth-child(3) { transform: rotate(-45deg) translate(6px, -6px); }

        @media(max-width: 768px) {
          .menu-toggle { display: flex; }
          .nav-links {
            position: fixed;
            top: 70px; left: 0; right: 0;
            background: #0f172a;
            flex-direction: column;
            padding: 24px;
            gap: 8px;
            border-bottom: 1px solid #334155;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            opacity: 0;
            transform: translateY(-20px);
            pointer-events: none;
            transition: all 0.3s cubic-bezier(0.1, 0.9, 0.2, 1.0);
          }
          .nav-links.open {
            opacity: 1; transform: translateY(0); pointer-events: auto;
          }
          .nav-links ::slotted(a) {
            width: 100%; display: block; text-align: center; padding: 16px; font-size: 1.1rem; border-radius: 8px;
          }
          .nav-links ::slotted(a:hover) { background: #1e293b; }
        }
      </style>

      <nav>
        <a href="/" class="logo">${logo}</a>
        <button class="menu-toggle" aria-label="Toggle menu" aria-expanded="${this._isOpen}">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div class="nav-links">
          <slot></slot>
        </div>
      </nav>
    `;
    }
  };
  registerComponent("af-navbar", AfriNavbar);
  navbar_default = AfriNavbar;
});

// components/input.js
var exports_input = {};
__export(exports_input, {
  default: () => input_default,
  AfriInput: () => AfriInput
});
var AfriInput, input_default;
var init_input = __esm(() => {
  init_base();
  AfriInput = class AfriInput extends AfriCodeComponent {
    static get observedAttributes() {
      return ["type", "label", "placeholder", "error", "helper", "theme", "icon", "required"];
    }
    constructor() {
      super();
      this.render();
    }
    get value() {
      return this.shadowRoot.querySelector("input")?.value || "";
    }
    set value(val) {
      const input = this.shadowRoot.querySelector("input");
      if (input)
        {input.value = val;}
    }
    connectedCallback() {
      const input = this.shadowRoot.querySelector("input");
      input?.addEventListener("input", (e) => {
        this.emit("af-input", { value: e.target.value });
      });
      input?.addEventListener("blur", () => {
        this.emit("af-blur", { value: this.value });
      });
    }
    attributeChangedCallback() {
      this.render();
    }
    render() {
      const type = this.getAttribute("type") || "text";
      const label = this.getAttribute("label") || "";
      const placeholder = this.getAttribute("placeholder") || "";
      const error = this.getAttribute("error") || "";
      const helper = this.getAttribute("helper") || "";
      const theme = this.getAttribute("theme") || "tanzania";
      const icon = this.getAttribute("icon") || "";
      const required = this.hasAttribute("required");
      const themes = {
        tanzania: { focus: "#1EB53A", error: "#DC3545" },
        maasai: { focus: "#FF0000", error: "#8B0000" },
        ndebele: { focus: "#4169E1", error: "#DC143C" }
      };
      const t = themes[theme] || themes.tanzania;
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .input-wrapper {
          position: relative;
        }

        label {
          display: block;
          font-weight: 500;
          margin-bottom: 5px;
          color: #333;
          font-size: 14px;
        }

        .required-star {
          color: ${t.error};
          margin-left: 2px;
        }

        .input-container {
          position: relative;
          display: flex;
          align-items: center;
        }

        input {
          width: 100%;
          padding: 10px 13px;
          ${icon ? "padding-left: 40px;" : ""}
          font-size: 15px;
          border: 2px solid #ddd;
          border-radius: 5px;
          transition: all 200ms ease;
          font-family: inherit;
          box-sizing: border-box;
        }

        input:focus {
          outline: none;
          border-color: ${error ? t.error : t.focus};
          box-shadow: 0 0 0 3px ${error ? t.error + "20" : t.focus + "20"};
        }

        input.has-error {
          border-color: ${t.error};
        }

        .icon {
          position: absolute;
          left: 13px;
          color: #888;
          font-size: 16px;
          pointer-events: none;
        }

        .helper-text {
          font-size: 12px;
          margin-top: 4px;
          color: #666;
        }

        .error-text {
          font-size: 12px;
          margin-top: 4px;
          color: ${t.error};
        }
      </style>

      <div class="input-wrapper">
        ${label ? `<label>${label}${required ? '<span class="required-star">*</span>' : ""}</label>` : ""}
        <div class="input-container">
          ${icon ? `<span class="icon">${icon}</span>` : ""}
          <input 
            type="${type}"
            placeholder="${placeholder}"
            class="${error ? "has-error" : ""}"
            ${required ? "required" : ""}
          />
        </div>
        ${error ? `<div class="error-text">${error}</div>` : ""}
        ${helper && !error ? `<div class="helper-text">${helper}</div>` : ""}
      </div>
    `;
    }
  };
  registerComponent("af-input", AfriInput);
  input_default = AfriInput;
});

// components/alert.js
var exports_alert = {};
__export(exports_alert, {
  default: () => alert_default,
  AfriAlert: () => AfriAlert
});
var AfriAlert, alert_default;
var init_alert = __esm(() => {
  init_base();
  AfriAlert = class AfriAlert extends AfriCodeComponent {
    static get observedAttributes() {
      return ["type", "title", "dismissible"];
    }
    constructor() {
      super();
      this.render();
    }
    connectedCallback() {
      this.shadowRoot.querySelector(".close-btn")?.addEventListener("click", () => {
        this.remove();
        this.emit("af-dismiss");
      });
    }
    attributeChangedCallback() {
      this.render();
    }
    render() {
      const type = this.getAttribute("type") || "info";
      const title = this.getAttribute("title") || "";
      const dismissible = this.hasAttribute("dismissible");
      const types = {
        success: { bg: "#d4edda", border: "#1EB53A", text: "#155724", icon: "✓" },
        warning: { bg: "#fff3cd", border: "#FCD116", text: "#856404", icon: "⚠" },
        error: { bg: "#f8d7da", border: "#DC3545", text: "#721c24", icon: "✕" },
        info: { bg: "#d1ecf1", border: "#00A3DD", text: "#0c5460", icon: "ℹ" }
      };
      const t = types[type] || types.info;
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .alert {
          padding: 13px 21px;
          border-radius: 5px;
          border-left: 4px solid ${t.border};
          background: ${t.bg};
          color: ${t.text};
          display: flex;
          align-items: flex-start;
          gap: 13px;
          animation: slideIn 300ms ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .icon {
          font-size: 18px;
          flex-shrink: 0;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: ${t.border};
          color: white;
          border-radius: 50%;
        }

        .content {
          flex: 1;
        }

        .title {
          font-weight: 600;
          margin-bottom: 3px;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          color: ${t.text};
          opacity: 0.7;
          padding: 0;
          line-height: 1;
        }

        .close-btn:hover {
          opacity: 1;
        }

        ::slotted(*) {
          margin: 0;
        }
      </style>

      <div class="alert" role="alert">
        <span class="icon">${t.icon}</span>
        <div class="content">
          ${title ? `<div class="title">${title}</div>` : ""}
          <slot></slot>
        </div>
        ${dismissible ? '<button class="close-btn" aria-label="Dismiss">×</button>' : ""}
      </div>
    `;
    }
  };
  registerComponent("af-alert", AfriAlert);
  alert_default = AfriAlert;
});

// components/accordion.js
var exports_accordion = {};
__export(exports_accordion, {
  default: () => accordion_default,
  AfriAccordion: () => AfriAccordion
});
var AfriAccordion, accordion_default;
var init_accordion = __esm(() => {
  init_base();
  AfriAccordion = class AfriAccordion extends AfriCodeComponent {
    static get observedAttributes() {
      return ["theme", "multiple"];
    }
    constructor() {
      super();
      this._openItems = new Set;
      this.render();
    }
    connectedCallback() {
      this._setupAccordion();
    }
    _setupAccordion() {
      const headers = this.shadowRoot.querySelectorAll(".accordion-header");
      headers.forEach((header, index) => {
        header.addEventListener("click", () => {
          this._toggleItem(index);
        });
      });
    }
    _toggleItem(index) {
      const multiple = this.hasAttribute("multiple");
      if (this._openItems.has(index)) {
        this._openItems.delete(index);
      } else {
        if (!multiple) {
          this._openItems.clear();
        }
        this._openItems.add(index);
      }
      this.render();
      this._setupAccordion();
      this.emit("af-toggle", { index, open: this._openItems.has(index) });
    }
    attributeChangedCallback() {
      this.render();
      this._setupAccordion();
    }
    render() {
      const theme = this.getAttribute("theme") || "tanzania";
      const itemsSlot = this.querySelector('[slot="items"]');
      const items = itemsSlot ? Array.from(itemsSlot.children) : [];
      const themes = {
        tanzania: { accent: "#1EB53A" },
        maasai: { accent: "#FF0000" },
        ndebele: { accent: "#4169E1" }
      };
      const t = themes[theme] || themes.tanzania;
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .accordion {
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .accordion-item {
          border-bottom: 1px solid #eee;
        }

        .accordion-item:last-child {
          border-bottom: none;
        }

        .accordion-header {
          width: 100%;
          padding: 16px 21px;
          background: white;
          border: none;
          text-align: left;
          font-family: inherit;
          font-size: 15px;
          font-weight: 600;
          color: #333;
          cursor: pointer;
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: all 200ms ease;
        }

        .accordion-header:hover {
          background: #f8f9fa;
        }

        .accordion-header.active {
          color: ${t.accent};
        }

        .accordion-icon {
          font-size: 12px;
          transition: transform 300ms ease;
        }

        .accordion-header.active .accordion-icon {
          transform: rotate(180deg);
        }

        .accordion-content {
          max-height: 0;
          overflow: hidden;
          background: #fafafa;
          transition: max-height 300ms ease-out;
        }

        .accordion-content.open {
          max-height: 500px;
        }

        .accordion-body {
          padding: 16px 21px;
          color: #555;
          line-height: 1.6;
        }

        ::slotted([slot="items"]) {
          display: none;
        }
      </style>

      <div class="accordion">
        ${items.map((item, i) => `
          <div class="accordion-item">
            <button class="accordion-header ${this._openItems.has(i) ? "active" : ""}">
              <span>${item.getAttribute("title") || `Item ${i + 1}`}</span>
              <span class="accordion-icon">▼</span>
            </button>
            <div class="accordion-content ${this._openItems.has(i) ? "open" : ""}">
              <div class="accordion-body">
                ${item.innerHTML}
              </div>
            </div>
          </div>
        `).join("")}
      </div>
      <slot name="items"></slot>
    `;
    }
  };
  registerComponent("af-accordion", AfriAccordion);
  accordion_default = AfriAccordion;
});

// core/html.js
var init_html = () => {};

// components/hero.js
var exports_hero = {};
__export(exports_hero, {
  default: () => hero_default,
  AfriHero: () => AfriHero
});
var AfriHero, hero_default;
var init_hero = __esm(() => {
  init_base();
  init_html();
  AfriHero = class AfriHero extends AfriCodeComponent {
    static get observedAttributes() {
      return ["title", "subtitle", "pattern", "overlay"];
    }
    connectedCallback() {
      super.connectedCallback();
      this.render();
      this.loadStyles();
    }
    render() {
      const title = this.getAttribute("title") || "AfriCode";
      const subtitle = this.getAttribute("subtitle") || "";
      const pattern = this.getAttribute("pattern") || "kente";
      const overlay = this.hasAttribute("overlay");
      this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    padding: var(--space-55) var(--space-21);
                    min-height: 400px;
                    background: var(--afri-void);
                    color: white;
                    position: relative;
                    overflow: hidden;
                    border-radius: var(--radius-lg);
                }

                .content {
                    position: relative;
                    z-index: 2;
                    max-width: 800px;
                }

                h1 {
                    font-size: var(--font-size-5xl, 4rem);
                    font-weight: 900;
                    margin-bottom: var(--space-13);
                    letter-spacing: -0.02em;
                    background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                p {
                    font-size: var(--font-size-lg, 1.25rem);
                    color: var(--text-muted, #94a3b8);
                    line-height: 1.6;
                }

                /* Pattern Background */
                .background {
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    opacity: 0.1;
                    z-index: 1;
                    background-size: 100px 100px;
                }

                ${overlay ? `
                :host::after {
                    content: '';
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: radial-gradient(circle at center, transparent 0%, var(--afri-void) 100%);
                    z-index: 1;
                }
                ` : ""}
            </style>
            <div class="background" style="background-image: url('/api/pattern?type=${pattern}')"></div>
            <div class="content">
                <h1>${title}</h1>
                ${subtitle ? `<p>${subtitle}</p>` : ""}
                <slot></slot>
            </div>
        `;
    }
  };
  registerComponent("af-hero", AfriHero);
  hero_default = AfriHero;
});

// components/table.js
var exports_table = {};
__export(exports_table, {
  default: () => table_default,
  AfriTable: () => AfriTable
});
var AfriTable, table_default;
var init_table = __esm(() => {
  init_base();
  AfriTable = class AfriTable extends AfriCodeComponent {
    static get observedAttributes() {
      return ["theme", "striped", "hoverable"];
    }
    constructor() {
      super();
      this._columns = [];
      this._data = [];
      this._sortColumn = null;
      this._sortDirection = "asc";
      this.render();
    }
    set columns(cols) {
      this._columns = cols;
      this.render();
    }
    set data(rows) {
      this._data = rows;
      this.render();
    }
    attributeChangedCallback() {
      this.render();
    }
    _handleSort(column) {
      if (this._sortColumn === column) {
        this._sortDirection = this._sortDirection === "asc" ? "desc" : "asc";
      } else {
        this._sortColumn = column;
        this._sortDirection = "asc";
      }
      this.emit("af-sort", { column, direction: this._sortDirection });
      this.render();
    }
    _getSortedData() {
      if (!this._sortColumn)
        {return this._data;}
      return [...this._data].sort((a, b) => {
        const aVal = a[this._sortColumn];
        const bVal = b[this._sortColumn];
        const modifier = this._sortDirection === "asc" ? 1 : -1;
        if (typeof aVal === "number") {
          return (aVal - bVal) * modifier;
        }
        return String(aVal).localeCompare(String(bVal)) * modifier;
      });
    }
    render() {
      const theme = this.getAttribute("theme") || "tanzania";
      const striped = this.hasAttribute("striped");
      const hoverable = this.hasAttribute("hoverable");
      const themes = {
        tanzania: { header: "#1EB53A", text: "#FFFFFF", accent: "#FCD116" },
        maasai: { header: "#8B0000", text: "#FFFFFF", accent: "#FF0000" },
        ndebele: { header: "#4169E1", text: "#FFFFFF", accent: "#FFD700" }
      };
      const t = themes[theme] || themes.tanzania;
      const sortedData = this._getSortedData();
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .table-container {
          overflow-x: auto;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        table {
          width: 100%;
          border-collapse: collapse;
          background: white;
        }

        th {
          background: ${t.header};
          color: ${t.text};
          padding: 13px;
          text-align: left;
          font-weight: 600;
          cursor: pointer;
          user-select: none;
          white-space: nowrap;
        }

        th:hover {
          filter: brightness(1.1);
        }

        th .sort-icon {
          margin-left: 5px;
          opacity: 0.7;
        }

        td {
          padding: 13px;
          border-bottom: 1px solid #eee;
        }

        ${striped ? `
          tbody tr:nth-child(even) {
            background: #f8f9fa;
          }
        ` : ""}

        ${hoverable ? `
          tbody tr:hover {
            background: ${t.accent}20;
          }
        ` : ""}

        .empty-state {
          text-align: center;
          padding: 34px;
          color: #888;
        }
      </style>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              ${this._columns.map((col) => `
                <th data-column="${col.key}">
                  ${col.label}
                  <span class="sort-icon">
                    ${this._sortColumn === col.key ? this._sortDirection === "asc" ? "↑" : "↓" : "↕"}
                  </span>
                </th>
              `).join("")}
            </tr>
          </thead>
          <tbody>
            ${sortedData.length ? sortedData.map((row) => `
              <tr>
                ${this._columns.map((col) => `<td>${row[col.key] ?? ""}</td>`).join("")}
              </tr>
            `).join("") : `
              <tr>
                <td colspan="${this._columns.length}" class="empty-state">No data available</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    `;
      this.shadowRoot.querySelectorAll("th").forEach((th) => {
        th.addEventListener("click", () => {
          this._handleSort(th.dataset.column);
        });
      });
    }
  };
  registerComponent("af-table", AfriTable);
  table_default = AfriTable;
});

// components/modal.js
var exports_modal = {};
__export(exports_modal, {
  default: () => modal_default,
  AfriModal: () => AfriModal
});
var AfriModal, modal_default;
var init_modal = __esm(() => {
  init_base();
  AfriModal = class AfriModal extends AfriCodeComponent {
    static get observedAttributes() {
      return ["open", "theme", "size"];
    }
    constructor() {
      super();
      this.render();
    }
    connectedCallback() {
      this._setupListeners();
    }
    _setupListeners() {
      this.shadowRoot.querySelector(".backdrop")?.addEventListener("click", (e) => {
        if (e.target.classList.contains("backdrop")) {
          this.close();
        }
      });
      this.shadowRoot.querySelector(".close-btn")?.addEventListener("click", () => {
        this.close();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.hasAttribute("open")) {
          this.close();
        }
      });
    }
    open() {
      this.setAttribute("open", "");
      document.body.style.overflow = "hidden";
      this.emit("af-open");
    }
    close() {
      this.removeAttribute("open");
      document.body.style.overflow = "";
      this.emit("af-close");
    }
    attributeChangedCallback(name, oldVal, newVal) {
      this.render();
      if (name === "open") {
        this._setupListeners();
      }
    }
    render() {
      const isOpen = this.hasAttribute("open");
      const theme = this.getAttribute("theme") || "tanzania";
      const size = this.getAttribute("size") || "md";
      const themes = {
        tanzania: { accent: "#1EB53A" },
        maasai: { accent: "#FF0000" },
        ndebele: { accent: "#4169E1" }
      };
      const t = themes[theme] || themes.tanzania;
      const sizes = {
        sm: "400px",
        md: "560px",
        lg: "720px",
        full: "95vw"
      };
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          font-family: 'Inter', system-ui, sans-serif;
        }

        .backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: ${isOpen ? "flex" : "none"};
          align-items: center;
          justify-content: center;
          z-index: 10000;
          animation: fadeIn 200ms ease-out;
          padding: 21px;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .modal {
          background: white;
          border-radius: 8px;
          width: 100%;
          max-width: ${sizes[size] || sizes.md};
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          animation: slideUp 300ms ease-out;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .modal-header {
          padding: 13px 21px;
          border-bottom: 1px solid #eee;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .modal-header ::slotted(*) {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #666;
          padding: 0;
          line-height: 1;
        }

        .close-btn:hover {
          color: ${t.accent};
        }

        .modal-body {
          padding: 21px;
          overflow-y: auto;
          flex: 1;
        }

        .modal-footer {
          padding: 13px 21px;
          border-top: 1px solid #eee;
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }
      </style>

      <div class="backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal-header">
            <slot name="header"></slot>
            <button class="close-btn" aria-label="Close">×</button>
          </div>
          <div class="modal-body">
            <slot></slot>
          </div>
          <div class="modal-footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    `;
    }
  };
  registerComponent("af-modal", AfriModal);
  modal_default = AfriModal;
});

// core/patterns.js
var exports_patterns = {};
__export(exports_patterns, {
  generateZulu: () => generateZulu,
  generateXhosa: () => generateXhosa,
  generateTibeb: () => generateTibeb,
  generateSwazi: () => generateSwazi,
  generateShuka: () => generateShuka,
  generatePolygon: () => generatePolygon,
  generateNdebele: () => generateNdebele,
  generateKuba: () => generateKuba,
  generateKitenge: () => generateKitenge,
  generateKente: () => generateKente,
  generateKangaBorder: () => generateKangaBorder,
  generateImigongo: () => generateImigongo,
  generateHadzabe: () => generateHadzabe,
  generateBogolan: () => generateBogolan,
  generateBerber: () => generateBerber,
  generateAsoOke: () => generateAsoOke,
  generateAnkara: () => generateAnkara,
  generateAdire: () => generateAdire,
  generateAdinkra: () => generateAdinkra,
  default: () => patterns_default,
  applyPattern: () => applyPattern
});
function generatePolygon(n, r, cx = 50, cy = 50) {
  const points = [];
  for (let i = 0;i < n; i++) {
    const angle = 2 * Math.PI * i / n - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return points.join(" ");
}
function generateShuka({
  primaryColor = "#FF0000",
  secondaryColor = "#000000",
  backgroundColor = "#8B0000",
  stripeWidth = 4,
  size = 40
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${backgroundColor}"/>
      <rect x="0" y="0" width="${size}" height="${stripeWidth}" fill="${primaryColor}" opacity="0.8"/>
      <rect x="0" y="${size / 2 - stripeWidth / 2}" width="${size}" height="${stripeWidth}" fill="${secondaryColor}" opacity="0.6"/>
      <rect x="0" y="${size - stripeWidth}" width="${size}" height="${stripeWidth}" fill="${primaryColor}" opacity="0.8"/>
      <rect x="0" y="0" width="${stripeWidth}" height="${size}" fill="${primaryColor}" opacity="0.5"/>
      <rect x="${size / 2 - stripeWidth / 2}" y="0" width="${stripeWidth}" height="${size}" fill="${secondaryColor}" opacity="0.4"/>
      <rect x="${size - stripeWidth}" y="0" width="${stripeWidth}" height="${size}" fill="${primaryColor}" opacity="0.5"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateHadzabe({
  earthColor = "#8B4513",
  ochreColor = "#CD853F",
  charcoalColor = "#2F2F2F",
  size = 50
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${earthColor}"/>
      <!-- Cave art inspired figures -->
      <circle cx="${size * 0.3}" cy="${size * 0.3}" r="${size * 0.08}" fill="${ochreColor}"/>
      <line x1="${size * 0.3}" y1="${size * 0.38}" x2="${size * 0.3}" y2="${size * 0.6}" stroke="${charcoalColor}" stroke-width="2"/>
      <line x1="${size * 0.2}" y1="${size * 0.45}" x2="${size * 0.4}" y2="${size * 0.45}" stroke="${charcoalColor}" stroke-width="2"/>
      <!-- Animal figure -->
      <ellipse cx="${size * 0.7}" cy="${size * 0.5}" rx="${size * 0.15}" ry="${size * 0.08}" fill="${ochreColor}"/>
      <line x1="${size * 0.6}" y1="${size * 0.58}" x2="${size * 0.6}" y2="${size * 0.7}" stroke="${charcoalColor}" stroke-width="2"/>
      <line x1="${size * 0.8}" y1="${size * 0.58}" x2="${size * 0.8}" y2="${size * 0.7}" stroke="${charcoalColor}" stroke-width="2"/>
      <!-- Dots like ancient markings -->
      <circle cx="${size * 0.15}" cy="${size * 0.8}" r="3" fill="${ochreColor}"/>
      <circle cx="${size * 0.85}" cy="${size * 0.2}" r="3" fill="${ochreColor}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateKangaBorder({
  primaryColor = "#1EB53A",
  accentColor = "#FCD116",
  size = 30
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${primaryColor}"/>
      <!-- Pindo (Border) Motifs: Cashew/Triangle -->
      <path d="M0,0 L${size / 2},${size / 2} L0,${size} Z" fill="${accentColor}"/>
      <path d="M${size},0 L${size / 2},${size / 2} L${size},${size} Z" fill="${accentColor}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.15}" fill="none" stroke="${accentColor}" stroke-width="2"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateKitenge({
  primaryColor = "#00A3DD",
  secondaryColor = "#FCD116",
  backgroundColor = "#1EB53A",
  size = 50
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${backgroundColor}"/>
      <circle cx="${size * 0.25}" cy="${size * 0.25}" r="${size * 0.2}" fill="${primaryColor}" opacity="0.8"/>
      <circle cx="${size * 0.75}" cy="${size * 0.75}" r="${size * 0.2}" fill="${primaryColor}" opacity="0.8"/>
      <circle cx="${size * 0.25}" cy="${size * 0.25}" r="${size * 0.1}" fill="${secondaryColor}"/>
      <circle cx="${size * 0.75}" cy="${size * 0.75}" r="${size * 0.1}" fill="${secondaryColor}"/>
      <circle cx="${size * 0.75}" cy="${size * 0.25}" r="${size * 0.08}" fill="${secondaryColor}" opacity="0.6"/>
      <circle cx="${size * 0.25}" cy="${size * 0.75}" r="${size * 0.08}" fill="${secondaryColor}" opacity="0.6"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateKente({
  colors = ["#FFD700", "#228B22", "#DC143C", "#000000"],
  size = 60
} = {}) {
  const [gold, green, red, black] = colors;
  const stripe = size / 6;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${black}"/>
      <!-- Horizontal bands -->
      <rect x="0" y="0" width="${size}" height="${stripe}" fill="${gold}"/>
      <rect x="0" y="${stripe}" width="${size}" height="${stripe}" fill="${green}"/>
      <rect x="0" y="${stripe * 2}" width="${size}" height="${stripe}" fill="${red}"/>
      <rect x="0" y="${stripe * 3}" width="${size}" height="${stripe}" fill="${gold}"/>
      <rect x="0" y="${stripe * 4}" width="${size}" height="${stripe}" fill="${green}"/>
      <rect x="0" y="${stripe * 5}" width="${size}" height="${stripe}" fill="${red}"/>
      <!-- Vertical accents -->
      <rect x="${size * 0.2}" y="0" width="3" height="${size}" fill="${black}" opacity="0.5"/>
      <rect x="${size * 0.4}" y="0" width="3" height="${size}" fill="${black}" opacity="0.5"/>
      <rect x="${size * 0.6}" y="0" width="3" height="${size}" fill="${black}" opacity="0.5"/>
      <rect x="${size * 0.8}" y="0" width="3" height="${size}" fill="${black}" opacity="0.5"/>
      <!-- Kente squares -->
      <rect x="${size * 0.1}" y="${size * 0.1}" width="${size * 0.15}" height="${size * 0.15}" fill="${gold}" stroke="${black}" stroke-width="1"/>
      <rect x="${size * 0.75}" y="${size * 0.75}" width="${size * 0.15}" height="${size * 0.15}" fill="${red}" stroke="${black}" stroke-width="1"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateAdinkra({
  symbolColor = "#000000",
  backgroundColor = "#CD853F",
  size = 50
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${backgroundColor}"/>
      <!-- Sankofa-inspired heart shape (go back and get it) -->
      <path d="M${size * 0.5} ${size * 0.2} 
               C${size * 0.3} ${size * 0.1} ${size * 0.15} ${size * 0.3} ${size * 0.25} ${size * 0.5}
               L${size * 0.5} ${size * 0.8}
               L${size * 0.75} ${size * 0.5}
               C${size * 0.85} ${size * 0.3} ${size * 0.7} ${size * 0.1} ${size * 0.5} ${size * 0.2}" 
            fill="none" stroke="${symbolColor}" stroke-width="3"/>
      <!-- Spiral detail -->
      <circle cx="${size * 0.35}" cy="${size * 0.45}" r="${size * 0.08}" fill="none" stroke="${symbolColor}" stroke-width="2"/>
      <circle cx="${size * 0.65}" cy="${size * 0.45}" r="${size * 0.08}" fill="none" stroke="${symbolColor}" stroke-width="2"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateAsoOke({
  colors = ["#4B0082", "#FFD700", "#FFFFFF"],
  size = 50
} = {}) {
  const [indigo, gold, white] = colors;
  const stripe = size / 10;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${indigo}"/>
      <!-- Horizontal stripes -->
      <rect x="0" y="${stripe}" width="${size}" height="${stripe * 0.5}" fill="${gold}"/>
      <rect x="0" y="${stripe * 3}" width="${size}" height="${stripe * 0.5}" fill="${white}"/>
      <rect x="0" y="${stripe * 5}" width="${size}" height="${stripe * 0.5}" fill="${gold}"/>
      <rect x="0" y="${stripe * 7}" width="${size}" height="${stripe * 0.5}" fill="${white}"/>
      <rect x="0" y="${stripe * 9}" width="${size}" height="${stripe * 0.5}" fill="${gold}"/>
      <!-- Vertical accent lines -->
      <rect x="${size * 0.48}" y="0" width="${stripe * 0.4}" height="${size}" fill="${gold}" opacity="0.7"/>
      <!-- Diamond motifs -->
      <polygon points="${size * 0.25},${size * 0.3} ${size * 0.35},${size * 0.5} ${size * 0.25},${size * 0.7} ${size * 0.15},${size * 0.5}" 
               fill="${gold}" stroke="${white}" stroke-width="1"/>
      <polygon points="${size * 0.75},${size * 0.3} ${size * 0.85},${size * 0.5} ${size * 0.75},${size * 0.7} ${size * 0.65},${size * 0.5}" 
               fill="${gold}" stroke="${white}" stroke-width="1"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateAnkara({
  primaryColor = "#FF6B00",
  secondaryColor = "#00A86B",
  accentColor = "#FFD700",
  backgroundColor = "#FFFFFF",
  size = 60
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${backgroundColor}"/>
      <!-- Bold circular motifs -->
      <circle cx="${size * 0.3}" cy="${size * 0.3}" r="${size * 0.25}" fill="${primaryColor}"/>
      <circle cx="${size * 0.3}" cy="${size * 0.3}" r="${size * 0.15}" fill="${secondaryColor}"/>
      <circle cx="${size * 0.3}" cy="${size * 0.3}" r="${size * 0.08}" fill="${accentColor}"/>
      
      <circle cx="${size * 0.8}" cy="${size * 0.8}" r="${size * 0.2}" fill="${secondaryColor}"/>
      <circle cx="${size * 0.8}" cy="${size * 0.8}" r="${size * 0.1}" fill="${primaryColor}"/>
      
      <!-- Connecting lines -->
      <line x1="${size * 0.45}" y1="${size * 0.45}" x2="${size * 0.65}" y2="${size * 0.65}" 
            stroke="${primaryColor}" stroke-width="4"/>
      
      <!-- Small dots -->
      <circle cx="${size * 0.1}" cy="${size * 0.8}" r="${size * 0.05}" fill="${accentColor}"/>
      <circle cx="${size * 0.9}" cy="${size * 0.2}" r="${size * 0.05}" fill="${accentColor}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateBogolan({
  primaryColor = "#000000",
  secondaryColor = "#FFFFFF",
  accentColor = "#8B4513",
  size = 60
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${primaryColor}"/>
      <!-- Zigzags -->
      <polyline points="0,${size * 0.2} ${size * 0.25},0 ${size * 0.5},${size * 0.2} ${size * 0.75},0 ${size},${size * 0.2}" 
                fill="none" stroke="${secondaryColor}" stroke-width="3"/>
      <polyline points="0,${size * 0.8} ${size * 0.25},${size} ${size * 0.5},${size * 0.8} ${size * 0.75},${size} ${size},${size * 0.8}" 
                fill="none" stroke="${secondaryColor}" stroke-width="3"/>
      <!-- Crosses -->
      <line x1="${size * 0.25}" y1="${size * 0.4}" x2="${size * 0.25}" y2="${size * 0.6}" stroke="${secondaryColor}" stroke-width="2"/>
      <line x1="${size * 0.15}" y1="${size * 0.5}" x2="${size * 0.35}" y2="${size * 0.5}" stroke="${secondaryColor}" stroke-width="2"/>
      <line x1="${size * 0.75}" y1="${size * 0.4}" x2="${size * 0.75}" y2="${size * 0.6}" stroke="${secondaryColor}" stroke-width="2"/>
      <line x1="${size * 0.65}" y1="${size * 0.5}" x2="${size * 0.85}" y2="${size * 0.5}" stroke="${secondaryColor}" stroke-width="2"/>
      <!-- Dots -->
      <circle cx="${size * 0.5}" cy="${size * 0.5}" r="${size * 0.08}" fill="${accentColor}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateKuba({
  primaryColor = "#D2B48C",
  secondaryColor = "#3E2723",
  size = 60
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${primaryColor}"/>
      <!-- Interlocking diamonds/rectangles -->
      <rect x="${size * 0.1}" y="${size * 0.1}" width="${size * 0.3}" height="${size * 0.3}" fill="${secondaryColor}"/>
      <rect x="${size * 0.6}" y="${size * 0.6}" width="${size * 0.3}" height="${size * 0.3}" fill="${secondaryColor}"/>
      <rect x="${size * 0.6}" y="${size * 0.1}" width="${size * 0.3}" height="${size * 0.3}" 
            fill="none" stroke="${secondaryColor}" stroke-width="4"/>
      <rect x="${size * 0.1}" y="${size * 0.6}" width="${size * 0.3}" height="${size * 0.3}" 
            fill="none" stroke="${secondaryColor}" stroke-width="4"/>
      <!-- Center lines -->
      <line x1="${size * 0.4}" y1="${size * 0.5}" x2="${size * 0.6}" y2="${size * 0.5}" stroke="${secondaryColor}" stroke-width="2"/>
      <line x1="${size * 0.5}" y1="${size * 0.4}" x2="${size * 0.5}" y2="${size * 0.6}" stroke="${secondaryColor}" stroke-width="2"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateImigongo({
  primaryColor = "#000000",
  secondaryColor = "#FFFFFF",
  accentColor = "#B22222",
  size = 60
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${secondaryColor}"/>
      <!-- Spiral/Diamond Motif -->
      <path d="M${size * 0.5} ${size * 0.1} 
               L${size * 0.9} ${size * 0.5} 
               L${size * 0.5} ${size * 0.9} 
               L${size * 0.1} ${size * 0.5} Z" 
            fill="${primaryColor}"/>
      <path d="M${size * 0.5} ${size * 0.3} 
               L${size * 0.7} ${size * 0.5} 
               L${size * 0.5} ${size * 0.7} 
               L${size * 0.3} ${size * 0.5} Z" 
            fill="${secondaryColor}"/>
      <circle cx="${size * 0.5}" cy="${size * 0.5}" r="${size * 0.1}" fill="${accentColor}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateTibeb({
  colors = ["#009E60", "#FCDD09", "#EF3340"],
  backgroundColor = "#FFFFFF",
  size = 40
} = {}) {
  const [c1, c2, c3] = colors;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${backgroundColor}"/>
      <!-- Diamond Chain -->
      <polygon points="${size * 0.5},0 ${size},${size * 0.5} ${size * 0.5},${size} 0,${size * 0.5}" 
               fill="${c1}" opacity="0.2"/>
      <polygon points="${size * 0.5},${size * 0.2} ${size * 0.8},${size * 0.5} ${size * 0.5},${size * 0.8} ${size * 0.2},${size * 0.5}" 
               fill="${c2}"/>
      <rect x="${size * 0.4}" y="${size * 0.4}" width="${size * 0.2}" height="${size * 0.2}" fill="${c3}"/>
      <!-- Side accents -->
      <line x1="0" y1="0" x2="0" y2="${size}" stroke="${c1}" stroke-width="4"/>
      <line x1="${size}" y1="0" x2="${size}" y2="${size}" stroke="${c1}" stroke-width="4"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateNdebele({
  colors = ["#FFD700", "#4169E1", "#FF69B4", "#228B22"],
  size = 60,
  strokeWidth = 2
} = {}) {
  const [c1, c2, c3, c4] = colors;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="#FFFFFF"/>
      <rect x="${strokeWidth}" y="${strokeWidth}" 
            width="${size - strokeWidth * 2}" height="${size - strokeWidth * 2}" 
            fill="none" stroke="#000000" stroke-width="${strokeWidth}"/>
      <rect x="${size * 0.15}" y="${size * 0.15}" width="${size * 0.35}" height="${size * 0.35}" 
            fill="${c1}" stroke="#000000" stroke-width="${strokeWidth / 2}"/>
      <rect x="${size * 0.5}" y="${size * 0.15}" width="${size * 0.35}" height="${size * 0.35}" 
            fill="${c2}" stroke="#000000" stroke-width="${strokeWidth / 2}"/>
      <rect x="${size * 0.15}" y="${size * 0.5}" width="${size * 0.35}" height="${size * 0.35}" 
            fill="${c3}" stroke="#000000" stroke-width="${strokeWidth / 2}"/>
      <rect x="${size * 0.5}" y="${size * 0.5}" width="${size * 0.35}" height="${size * 0.35}" 
            fill="${c4}" stroke="#000000" stroke-width="${strokeWidth / 2}"/>
      <polygon points="${size / 2},${size * 0.3} ${size * 0.7},${size / 2} ${size / 2},${size * 0.7} ${size * 0.3},${size / 2}"
               fill="#FFFFFF" stroke="#000000" stroke-width="${strokeWidth}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateZulu({
  colors = ["#FFFFFF", "#000000", "#FF0000", "#00A86B", "#FFD700"],
  size = 50
} = {}) {
  const [white, black, red, green, gold] = colors;
  const bead = size / 10;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${black}"/>
      <!-- Triangle pattern (isivivane - sacred cairn) -->
      <polygon points="${size * 0.5},${size * 0.1} ${size * 0.9},${size * 0.9} ${size * 0.1},${size * 0.9}" 
               fill="none" stroke="${white}" stroke-width="2"/>
      <polygon points="${size * 0.5},${size * 0.25} ${size * 0.75},${size * 0.75} ${size * 0.25},${size * 0.75}" 
               fill="${red}"/>
      <!-- Beadwork dots -->
      <circle cx="${size * 0.5}" cy="${size * 0.35}" r="${bead}" fill="${white}"/>
      <circle cx="${size * 0.35}" cy="${size * 0.6}" r="${bead}" fill="${green}"/>
      <circle cx="${size * 0.65}" cy="${size * 0.6}" r="${bead}" fill="${gold}"/>
      <circle cx="${size * 0.5}" cy="${size * 0.8}" r="${bead}" fill="${white}"/>
      <!-- Border dots -->
      <circle cx="${size * 0.1}" cy="${size * 0.1}" r="${bead * 0.7}" fill="${red}"/>
      <circle cx="${size * 0.9}" cy="${size * 0.1}" r="${bead * 0.7}" fill="${green}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateSwazi({
  colors = ["#3E5EB9", "#FECD00", "#B10C0C", "#FFFFFF"],
  size = 50
} = {}) {
  const [blue, gold, red, white] = colors;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${blue}"/>
      <!-- Shield shape (central to Eswatini culture) -->
      <ellipse cx="${size * 0.5}" cy="${size * 0.45}" rx="${size * 0.35}" ry="${size * 0.4}" 
               fill="${gold}" stroke="${red}" stroke-width="3"/>
      <!-- Inner pattern -->
      <ellipse cx="${size * 0.5}" cy="${size * 0.45}" rx="${size * 0.2}" ry="${size * 0.25}" 
               fill="${red}"/>
      <!-- Feather accents -->
      <line x1="${size * 0.5}" y1="${size * 0.05}" x2="${size * 0.5}" y2="${size * 0.2}" 
            stroke="${white}" stroke-width="3"/>
      <line x1="${size * 0.4}" y1="${size * 0.08}" x2="${size * 0.45}" y2="${size * 0.15}" 
            stroke="${white}" stroke-width="2"/>
      <line x1="${size * 0.6}" y1="${size * 0.08}" x2="${size * 0.55}" y2="${size * 0.15}" 
            stroke="${white}" stroke-width="2"/>
      <!-- Spear points -->
      <polygon points="${size * 0.1},${size * 0.3} ${size * 0.05},${size * 0.5} ${size * 0.15},${size * 0.5}" fill="${white}"/>
      <polygon points="${size * 0.9},${size * 0.3} ${size * 0.85},${size * 0.5} ${size * 0.95},${size * 0.5}" fill="${white}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateXhosa({
  primaryColor = "#FFFFFF",
  accentColor = "#00A86B",
  backgroundColor = "#1a1a2e",
  size = 50
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${backgroundColor}"/>
      <!-- Horizontal bands -->
      <rect x="0" y="${size * 0.2}" width="${size}" height="${size * 0.1}" fill="${primaryColor}"/>
      <rect x="0" y="${size * 0.7}" width="${size}" height="${size * 0.1}" fill="${primaryColor}"/>
      <!-- Vertical bands -->
      <rect x="${size * 0.2}" y="0" width="${size * 0.1}" height="${size}" fill="${accentColor}"/>
      <rect x="${size * 0.7}" y="0" width="${size * 0.1}" height="${size}" fill="${accentColor}"/>
      <!-- Central diamond -->
      <polygon points="${size * 0.5},${size * 0.35} ${size * 0.65},${size * 0.5} ${size * 0.5},${size * 0.65} ${size * 0.35},${size * 0.5}" 
               fill="${accentColor}" stroke="${primaryColor}" stroke-width="2"/>
      <!-- Corner triangles -->
      <polygon points="0,0 ${size * 0.15},0 0,${size * 0.15}" fill="${accentColor}"/>
      <polygon points="${size},0 ${size * 0.85},0 ${size},${size * 0.15}" fill="${accentColor}"/>
      <polygon points="0,${size} ${size * 0.15},${size} 0,${size * 0.85}" fill="${accentColor}"/>
      <polygon points="${size},${size} ${size * 0.85},${size} ${size},${size * 0.85}" fill="${accentColor}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function applyPattern(element, patternUrl) {
  element.style.backgroundImage = `url("${patternUrl}")`;
  element.style.backgroundRepeat = "repeat";
}
function generateBerber({
  primaryColor = "#8B0000",
  secondaryColor = "#000000",
  accentColor = "#FFD700",
  backgroundColor = "#F5F5DC",
  size = 60
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${backgroundColor}"/>
      <!-- Lozenge (Diamond) - universal protective symbol -->
      <polygon points="${size * 0.5},${size * 0.1} ${size * 0.9},${size * 0.5} ${size * 0.5},${size * 0.9} ${size * 0.1},${size * 0.5}" 
               fill="${primaryColor}" stroke="${secondaryColor}" stroke-width="2"/>
      <!-- Inner geometric details -->
      <line x1="${size * 0.5}" y1="${size * 0.1}" x2="${size * 0.5}" y2="${size * 0.9}" stroke="${accentColor}" stroke-width="2"/>
      <line x1="${size * 0.1}" y1="${size * 0.5}" x2="${size * 0.9}" y2="${size * 0.5}" stroke="${accentColor}" stroke-width="2"/>
      <!-- X symbols (Fibula/Cross) -->
      <line x1="${size * 0.4}" y1="${size * 0.4}" x2="${size * 0.6}" y2="${size * 0.6}" stroke="${secondaryColor}" stroke-width="2"/>
      <line x1="${size * 0.6}" y1="${size * 0.4}" x2="${size * 0.4}" y2="${size * 0.6}" stroke="${secondaryColor}" stroke-width="2"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
function generateAdire({
  primaryColor = "#4B0082",
  secondaryColor = "#8A2BE2",
  accentColor = "#FFFFFF",
  size = 50
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="${primaryColor}"/>
      <!-- Resist circles (Oniko) -->
      <circle cx="${size * 0.5}" cy="${size * 0.5}" r="${size * 0.35}" fill="none" stroke="${secondaryColor}" stroke-width="3"/>
      <circle cx="${size * 0.5}" cy="${size * 0.5}" r="${size * 0.25}" fill="none" stroke="${accentColor}" stroke-width="2" stroke-dasharray="4 2"/>
      <circle cx="${size * 0.5}" cy="${size * 0.5}" r="${size * 0.1}" fill="${accentColor}" opacity="0.8"/>
      <!-- Corner ripples -->
      <path d="M0,0 Q${size * 0.2},0 ${size * 0.2},${size * 0.2} Q0,${size * 0.2} 0,0" fill="${secondaryColor}"/>
      <path d="M${size},${size} Q${size * 0.8},${size} ${size * 0.8},${size * 0.8} Q${size},${size * 0.8} ${size},${size}" fill="${secondaryColor}"/>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}
var patterns_default;
var init_patterns = __esm(() => {
  patterns_default = {
    generatePolygon,
    generateShuka,
    generateHadzabe,
    generateKangaBorder,
    generateKitenge,
    generateTibeb,
    generateImigongo,
    generateKente,
    generateAdinkra,
    generateAsoOke,
    generateAnkara,
    generateBogolan,
    generateAdire,
    generateKuba,
    generateBerber,
    generateNdebele,
    generateZulu,
    generateSwazi,
    generateXhosa,
    applyPattern
  };
});

// components/kanga-card.js
var exports_kanga_card = {};
__export(exports_kanga_card, {
  default: () => kanga_card_default,
  KangaCard: () => KangaCard
});
var KangaCard, kanga_card_default;
var init_kanga_card = __esm(() => {
  init_base();
  init_patterns();
  KangaCard = class KangaCard extends AfriCodeComponent {
    static get observedAttributes() {
      return ["theme", "proverb", "proverb-translation"];
    }
    constructor() {
      super();
      this.render();
    }
    connectedCallback() {
      this.loadStyles();
      this.applyTheme();
    }
    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue !== newValue) {
        if (name === "theme") {
          this.applyTheme();
        } else {
          this.render();
        }
      }
    }
    getThemeColors() {
      const theme = this.getAttribute("theme") || "tanzania";
      const themes = {
        tanzania: {
          primary: "#1EB53A",
          accent: "#FCD116",
          border: "#00A3DD",
          text: "#000000"
        },
        maasai: {
          primary: "#8B0000",
          accent: "#FF0000",
          border: "#000000",
          text: "#FFFFFF"
        },
        ndebele: {
          primary: "#4169E1",
          accent: "#FFD700",
          border: "#FF69B4",
          text: "#000000"
        }
      };
      return themes[theme] || themes.tanzania;
    }
    applyTheme() {
      const colors = this.getThemeColors();
      const pindo = this.shadowRoot.querySelector(".pindo");
      if (pindo) {
        const pattern = generateKangaBorder({
          primaryColor: colors.primary,
          accentColor: colors.accent
        });
        pindo.style.backgroundImage = `url("${pattern}")`;
        pindo.style.backgroundRepeat = "repeat";
      }
    }
    render() {
      const proverb = this.getAttribute("proverb") || "";
      const translation = this.getAttribute("proverb-translation") || "";
      const colors = this.getThemeColors();
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .kanga-card {
          border-radius: var(--radius-lg, 8px);
          overflow: hidden;
          box-shadow: var(--shadow-lg, 0 5px 21px rgba(0, 0, 0, 0.2));
          transition: transform var(--transition-base, 250ms ease-out),
                      box-shadow var(--transition-base, 250ms ease-out);
        }

        .kanga-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 34px rgba(0, 0, 0, 0.25);
        }

        /* Pindo - Decorative Border */
        .pindo {
          padding: var(--space-13, 13px);
          background-color: ${colors.primary};
        }

        /* Mji - Central Content Area */
        .mji {
          background: linear-gradient(135deg, #FFFFFF 0%, #F5F5F5 100%);
          padding: var(--space-21, 21px);
          min-height: 120px;
        }

        /* Jina - Proverb Inscription */
        .jina {
          background-color: ${colors.border};
          color: ${colors.text};
          padding: var(--space-8, 8px) var(--space-13, 13px);
          text-align: center;
          font-style: italic;
        }

        .jina .swahili {
          font-weight: 600;
          font-size: 1rem;
          margin-bottom: var(--space-3, 3px);
        }

        .jina .translation {
          font-size: 0.85rem;
          opacity: 0.9;
        }

        .jina:empty {
          display: none;
        }

        /* Content slot styles */
        ::slotted(*) {
          margin: 0;
        }

        ::slotted(h1), ::slotted(h2), ::slotted(h3) {
          color: ${colors.primary};
          margin-bottom: var(--space-8, 8px);
        }
      </style>

      <article class="kanga-card">
        <div class="pindo">
          <div class="mji">
            <slot></slot>
          </div>
        </div>
        
        ${proverb ? `
          <div class="jina">
            <p class="swahili">${proverb}</p>
            ${translation ? `<p class="translation">${translation}</p>` : ""}
          </div>
        ` : '<div class="jina"><slot name="proverb"></slot></div>'}
      </article>
    `;
      this.applyTheme();
    }
  };
  registerComponent("af-kanga-card", KangaCard);
  kanga_card_default = KangaCard;
});

// components/cultural-card.js
var exports_cultural_card = {};
__export(exports_cultural_card, {
  default: () => cultural_card_default,
  CulturalCard: () => CulturalCard
});
var CulturalCard, cultural_card_default;
var init_cultural_card = __esm(() => {
  init_base();
  init_patterns();
  CulturalCard = class CulturalCard extends AfriCodeComponent {
    static get observedAttributes() {
      return ["culture", "interactive"];
    }
    constructor() {
      super();
      this._cultures = {
        maasai: { name: "Maasai", region: "Tanzania/Kenya", pattern: "generateShuka", colors: { primary: "#FF0000", accent: "#000000" } },
        hadzabe: { name: "Hadzabe", region: "Tanzania", pattern: "generateHadzabe", colors: { primary: "#8B4513", accent: "#CD853F" } },
        swahili: { name: "Swahili", region: "East Africa", pattern: "generateKangaBorder", colors: { primary: "#1EB53A", accent: "#FCD116" } },
        kitenge: { name: "Kitenge", region: "East Africa", pattern: "generateKitenge", colors: { primary: "#00A3DD", accent: "#1EB53A" } },
        tibeb: { name: "Tibeb", region: "Ethiopia", pattern: "generateTibeb", colors: { primary: "#009E60", accent: "#FCDD09" } },
        ashanti: { name: "Ashanti/Akan", region: "Ghana", pattern: "generateKente", colors: { primary: "#FFD700", accent: "#228B22" } },
        adinkra: { name: "Adinkra", region: "Ghana", pattern: "generateAdinkra", colors: { primary: "#000000", accent: "#CD853F" } },
        bogolan: { name: "Bogolan", region: "Mali", pattern: "generateBogolan", colors: { primary: "#3E2723", accent: "#D7CCC8" } },
        yoruba: { name: "Yoruba", region: "Nigeria", pattern: "generateAsoOke", colors: { primary: "#4B0082", accent: "#FFD700" } },
        ankara: { name: "Ankara", region: "West Africa", pattern: "generateAnkara", colors: { primary: "#FF6B00", accent: "#00A86B" } },
        kuba: { name: "Kuba Shoowa", region: "DRC", pattern: "generateKuba", colors: { primary: "#D2B48C", accent: "#3E2723" } },
        imigongo: { name: "Imigongo", region: "Rwanda", pattern: "generateImigongo", colors: { primary: "#000000", accent: "#B22222" } },
        ndebele: { name: "Ndebele", region: "South Africa", pattern: "generateNdebele", colors: { primary: "#4169E1", accent: "#FFD700" } },
        zulu: { name: "Zulu", region: "South Africa", pattern: "generateZulu", colors: { primary: "#FF0000", accent: "#000000" } },
        swazi: { name: "Swazi", region: "Eswatini", pattern: "generateSwazi", colors: { primary: "#3E5EB9", accent: "#FECD00" } },
        xhosa: { name: "Xhosa", region: "South Africa", pattern: "generateXhosa", colors: { primary: "#00A86B", accent: "#1a1a2e" } }
      };
      this.render();
    }
    connectedCallback() {
      this._setupInteraction();
    }
    _setupInteraction() {
      if (!this.hasAttribute("interactive"))
        {return;}
      const selector = this.shadowRoot.querySelector(".culture-selector");
      selector?.addEventListener("change", (e) => {
        this.setAttribute("culture", e.target.value);
        this.emit("af-culture-change", { culture: e.target.value });
      });
    }
    attributeChangedCallback() {
      this.render();
      this._setupInteraction();
    }
    render() {
      const cultureKey = this.getAttribute("culture") || "maasai";
      const interactive = this.hasAttribute("interactive");
      const culture = this._cultures[cultureKey] || this._cultures.maasai;
      const patternFn = exports_patterns[culture.pattern];
      const patternUrl = patternFn ? patternFn() : "";
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .cultural-card {
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          transition: transform 300ms ease, box-shadow 300ms ease;
        }

        .cultural-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.2);
        }

        .pattern-header {
          height: 120px;
          background-image: url("${patternUrl}");
          background-repeat: repeat;
          position: relative;
          animation: patternShift 20s linear infinite;
        }

        @keyframes patternShift {
          0% { background-position: 0 0; }
          100% { background-position: 100px 100px; }
        }

        .pattern-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(transparent 0%, rgba(0,0,0,0.3) 100%);
        }

        .culture-badge {
          position: absolute;
          bottom: 10px;
          left: 10px;
          background: ${culture.colors.primary};
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-shadow: 0 1px 2px rgba(0,0,0,0.3);
        }

        .region-badge {
          position: absolute;
          bottom: 10px;
          right: 10px;
          background: rgba(255,255,255,0.9);
          color: #333;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
        }

        .card-body {
          background: white;
          padding: 20px;
        }

        .card-title {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .card-title h3 {
          margin: 0;
          font-size: 18px;
          color: ${culture.colors.primary};
        }

        .culture-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-image: url("${patternUrl}");
          background-size: cover;
          border: 2px solid ${culture.colors.accent};
        }

        .card-content {
          color: #555;
          line-height: 1.6;
        }

        .culture-selector {
          width: 100%;
          padding: 10px;
          margin-top: 15px;
          border: 2px solid ${culture.colors.primary};
          border-radius: 6px;
          font-family: inherit;
          font-size: 14px;
          cursor: pointer;
          background: white;
        }

        .culture-selector:focus {
          outline: none;
          box-shadow: 0 0 0 3px ${culture.colors.primary}30;
        }

        select option {
          padding: 8px;
        }

        optgroup {
          font-weight: 600;
          color: #333;
        }
      </style>

      <article class="cultural-card">
        <div class="pattern-header">
          <div class="pattern-overlay"></div>
          <span class="culture-badge">${culture.name}</span>
          <span class="region-badge">\uD83D\uDCCD ${culture.region}</span>
        </div>
        <div class="card-body">
          <div class="card-title">
            <div class="culture-icon"></div>
            <h3>${culture.name} Pattern</h3>
          </div>
          <div class="card-content">
            <slot></slot>
          </div>
          ${interactive ? `
            <select class="culture-selector">
              <optgroup label="\uD83C\uDF0D East Africa">
                <option value="maasai" ${cultureKey === "maasai" ? "selected" : ""}>Maasai (Tanzania/Kenya)</option>
                <option value="hadzabe" ${cultureKey === "hadzabe" ? "selected" : ""}>Hadzabe (Tanzania)</option>
                <option value="swahili" ${cultureKey === "swahili" ? "selected" : ""}>Swahili Kanga</option>
                <option value="kitenge" ${cultureKey === "kitenge" ? "selected" : ""}>Kitenge</option>
                <option value="tibeb" ${cultureKey === "tibeb" ? "selected" : ""}>Ethiopian Tibeb</option>
              </optgroup>
              <optgroup label="\uD83C\uDF0D West Africa">
                <option value="ashanti" ${cultureKey === "ashanti" ? "selected" : ""}>Ashanti Kente (Ghana)</option>
                <option value="adinkra" ${cultureKey === "adinkra" ? "selected" : ""}>Adinkra (Ghana)</option>
                <option value="bogolan" ${cultureKey === "bogolan" ? "selected" : ""}>Mali Bogolan (Mud Cloth)</option>
                <option value="yoruba" ${cultureKey === "yoruba" ? "selected" : ""}>Yoruba Aso-Oke (Nigeria)</option>
                <option value="ankara" ${cultureKey === "ankara" ? "selected" : ""}>Ankara Wax Print</option>
              </optgroup>
              <optgroup label="\uD83C\uDF0D Central Africa">
                <option value="kuba" ${cultureKey === "kuba" ? "selected" : ""}>Kuba Shoowa (DRC)</option>
                <option value="imigongo" ${cultureKey === "imigongo" ? "selected" : ""}>Imigongo (Rwanda)</option>
              </optgroup>
              <optgroup label="\uD83C\uDF0D Southern Africa">
                <option value="ndebele" ${cultureKey === "ndebele" ? "selected" : ""}>Ndebele (South Africa)</option>
                <option value="zulu" ${cultureKey === "zulu" ? "selected" : ""}>Zulu (South Africa)</option>
                <option value="swazi" ${cultureKey === "swazi" ? "selected" : ""}>Swazi (Eswatini)</option>
                <option value="xhosa" ${cultureKey === "xhosa" ? "selected" : ""}>Xhosa (South Africa)</option>
              </optgroup>
            </select>
          ` : ""}
        </div>
      </article>
    `;
    }
  };
  registerComponent("af-cultural-card", CulturalCard);
  cultural_card_default = CulturalCard;
});

// components/index.js
var componentMap = {
  "af-button": () => Promise.resolve().then(() => (init_button(), exports_button)),
  "af-card": () => Promise.resolve().then(() => (init_card(), exports_card)),
  "af-navbar": () => Promise.resolve().then(() => (init_navbar(), exports_navbar)),
  "af-input": () => Promise.resolve().then(() => (init_input(), exports_input)),
  "af-alert": () => Promise.resolve().then(() => (init_alert(), exports_alert)),
  "af-accordion": () => Promise.resolve().then(() => (init_accordion(), exports_accordion)),
  "af-hero": () => Promise.resolve().then(() => (init_hero(), exports_hero)),
  "af-table": () => Promise.resolve().then(() => (init_table(), exports_table)),
  "af-modal": () => Promise.resolve().then(() => (init_modal(), exports_modal)),
  "af-kanga-card": () => Promise.resolve().then(() => (init_kanga_card(), exports_kanga_card)),
  "af-cultural-card": () => Promise.resolve().then(() => (init_cultural_card(), exports_cultural_card))
};
var components_default = componentMap;
export {
  components_default as default,
  componentMap
};
