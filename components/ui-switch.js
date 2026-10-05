/**
 * AfriCode UI Switch
 *
 * A form control switch component with accessible state.
 * @module components/ui-switch
 */

import { AfriCodeComponent, registerComponent, html } from './base.js';

export class AfriUISwitch extends AfriCodeComponent {
  static get observedAttributes() {
    return ['checked', 'disabled', 'size'];
  }

  constructor() {
    super();
    this.render();
  }

  connectedCallback() {
    this.shadowRoot.querySelector('button')?.addEventListener('click', (event) => {
      if (this.hasAttribute('disabled')) {return;}
      const next = !this.hasAttribute('checked');
      if (next) {
        this.setAttribute('checked', '');
      } else {
        this.removeAttribute('checked');
      }
      this.emit('af-ui-switch-toggle', { checked: next, originalEvent: event });
    });
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const checked = this.hasAttribute('checked');
    const disabled = this.hasAttribute('disabled');
    const size = this.getAttribute('size') || 'md';
    const dimensions = size === 'sm' ? { width: 36, height: 20, knob: 14 } : size === 'lg' ? { width: 56, height: 32, knob: 24 } : { width: 48, height: 28, knob: 20 };

    const ariaChecked = checked ? 'true' : 'false';

    this.shadowRoot.innerHTML = html`
      <style>
        :host { display: inline-block; }

        button {
          all: unset;
          position: relative;
          width: ${dimensions.width}px;
          height: ${dimensions.height}px;
          border-radius: ${dimensions.height / 2}px;
          background: ${checked ? '#2563eb' : '#e5e7eb'};
          cursor: ${disabled ? 'not-allowed' : 'pointer'};
          transition: background 180ms ease;
          box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.08);
        }

        .knob {
          position: absolute;
          top: 50%;
          left: ${checked ? `${dimensions.width - dimensions.knob - 4}px` : '4px'};
          transform: translateY(-50%);
          width: ${dimensions.knob}px;
          height: ${dimensions.knob}px;
          border-radius: 999px;
          background: #ffffff;
          transition: left 180ms ease;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.16);
        }

        button:disabled { opacity: 0.65; }
      </style>

      <button role="switch" aria-checked="${ariaChecked}" ${disabled ? 'disabled' : ''}>
        <span class="knob"></span>
      </button>
    `;
  }
}

registerComponent('af-ui-switch', AfriUISwitch);
export default AfriUISwitch;
