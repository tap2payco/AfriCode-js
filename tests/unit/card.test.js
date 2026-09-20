import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { AfriCard } from '../../components/card.js';

describe('AfriCard', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  it('should render without throwing', () => {
    const card = new AfriCard();
    container.appendChild(card);
    expect(card.shadowRoot).toBeTruthy();
  });

  it('should render slot content', () => {
    const card = new AfriCard();
    card.innerHTML = '<h2>Hello</h2>';
    container.appendChild(card);
    const slot = card.shadowRoot.querySelector('slot');
    expect(slot).toBeTruthy();
  });

  it('should apply elevated variant by default', () => {
    const card = new AfriCard();
    container.appendChild(card);
    const cardEl = card.shadowRoot.querySelector('.card');
    expect(cardEl).toBeTruthy();
    const style = card.shadowRoot.querySelector('style').textContent;
    expect(style).toContain('box-shadow');
  });

  it('should apply outlined variant styles', () => {
    const card = new AfriCard();
    card.setAttribute('variant', 'outlined');
    container.appendChild(card);
    const style = card.shadowRoot.querySelector('style').textContent;
    expect(style).toContain('border:');
  });

  it('should render image when image attribute is set', () => {
    const card = document.createElement('af-card');
    card.setAttribute('image', 'https://example.com/image.jpg');
    container.appendChild(card);
    const img = card.shadowRoot.querySelector('img.card-image');
    expect(img).toBeTruthy();
    expect(img.getAttribute('src')).toBe('https://example.com/image.jpg');
  });
});
