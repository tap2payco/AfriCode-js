import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { AfriUIButton } from '../../components/ui-button.js';
import { AfriUICard } from '../../components/ui-card.js';
import { AfriUIInput } from '../../components/ui-input.js';
import { AfriUIBadge } from '../../components/ui-badge.js';
import { AfriUISwitch } from '../../components/ui-switch.js';

describe('AfriCode UI Kit', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  it('should render a UI button with correct variant class', () => {
    const btn = new AfriUIButton();
    btn.setAttribute('variant', 'secondary');
    container.appendChild(btn);

    const nativeButton = btn.shadowRoot.querySelector('button');
    expect(nativeButton).toBeTruthy();
    expect(nativeButton.classList.contains('secondary')).toBe(true);
  });

  it('should emit click event when UI button is clicked', () => {
    const btn = new AfriUIButton();
    container.appendChild(btn);

    let clicked = false;
    btn.addEventListener('af-ui-button-click', () => { clicked = true; });

    const nativeButton = btn.shadowRoot.querySelector('button');
    nativeButton.click();

    expect(clicked).toBe(true);
  });

  it('should render a UI card and support clickable state', () => {
    const card = new AfriUICard();
    card.setAttribute('clickable', '');
    container.appendChild(card);

    const wrapper = card.shadowRoot.querySelector('.card');
    expect(wrapper).toBeTruthy();
    expect(wrapper.classList.contains('elevated')).toBe(true);
  });

  it('should render a UI input with label and error state', () => {
    const input = new AfriUIInput();
    input.setAttribute('label', 'Name');
    input.setAttribute('error', 'Required');
    container.appendChild(input);

    const label = input.shadowRoot.querySelector('label');
    const nativeInput = input.shadowRoot.querySelector('input');
    const error = input.shadowRoot.querySelector('.error');

    expect(label.textContent).toBe('Name');
    expect(nativeInput.getAttribute('aria-invalid')).toBe('true');
    expect(error.textContent).toBe('Required');
  });

  it('should render a UI badge with correct variant', () => {
    const badge = new AfriUIBadge();
    badge.setAttribute('variant', 'danger');
    badge.setAttribute('pill', '');
    container.appendChild(badge);

    const wrapper = badge.shadowRoot.querySelector('.badge');
    expect(wrapper).toBeTruthy();
    expect(wrapper.classList.contains('danger')).toBe(true);
  });

  it('should toggle UI switch state on click', () => {
    const toggle = new AfriUISwitch();
    container.appendChild(toggle);

    const button = toggle.shadowRoot.querySelector('button');
    expect(button.getAttribute('aria-checked')).toBe('false');

    button.click();
    const updatedButton = toggle.shadowRoot.querySelector('button');
    expect(toggle.hasAttribute('checked')).toBe(true);
    expect(updatedButton.getAttribute('aria-checked')).toBe('true');
  });
});
