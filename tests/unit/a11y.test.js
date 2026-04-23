import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { AfriButton } from '../../components/button.js';
import { AfriInput } from '../../components/input.js';
import { AfriSelect } from '../../components/select.js';
import { AfriModal } from '../../components/modal.js';

describe('Accessibility (A11y)', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container); // attach to DOM for focus to work
    });

    afterEach(() => {
        document.body.removeChild(container);
        document.activeElement?.blur?.(); // clear focus
    });

    describe('Button Component', () => {
        it('should have native button semantics', () => {
            const btn = new AfriButton();
            container.appendChild(btn);
            const nativeBtn = btn.shadowRoot.querySelector('button');
            expect(nativeBtn).toBeTruthy();
            expect(nativeBtn.tagName.toLowerCase()).toBe('button');
        });

        it('should pass aria-label through', () => {
            const btn = new AfriButton();
            btn.setAttribute('aria-label', 'Close menu');
            container.appendChild(btn);
            const nativeBtn = btn.shadowRoot.querySelector('button');
            expect(nativeBtn.getAttribute('aria-label')).toBe('Close menu');
        });

        it('should pass disabled state cleanly without tabindex', () => {
            const btn = new AfriButton();
            btn.setAttribute('disabled', '');
            container.appendChild(btn);
            const nativeBtn = btn.shadowRoot.querySelector('button');
            expect(nativeBtn.hasAttribute('disabled')).toBe(true);
            expect(nativeBtn.hasAttribute('tabindex')).toBe(false);
        });
    });

    describe('Input Component', () => {
        it('should link label to input', () => {
            const input = new AfriInput();
            input.setAttribute('label', 'Email Address');
            container.appendChild(input);
            const nativeInput = input.shadowRoot.querySelector('input');
            const label = input.shadowRoot.querySelector('label');
            expect(label.getAttribute('for')).toBe(nativeInput.id);
        });

        it('should combine internal and external aria-describedby for errors', () => {
            const input = new AfriInput();
            input.setAttribute('error', 'Invalid email');
            input.setAttribute('aria-describedby', 'external-hint');
            container.appendChild(input);
            
            const nativeInput = input.shadowRoot.querySelector('input');
            const desc = nativeInput.getAttribute('aria-describedby');
            expect(desc).toContain('external-hint');
            expect(desc).toContain(`error-${input._uniqueId}`);
            
            const errorElement = input.shadowRoot.getElementById(`error-${input._uniqueId}`);
            expect(errorElement.getAttribute('role')).toBe('alert');
        });

        it('should handle aria-invalid when error is present', () => {
            const input = new AfriInput();
            input.setAttribute('error', 'Bad input');
            container.appendChild(input);
            const nativeInput = input.shadowRoot.querySelector('input');
            expect(nativeInput.getAttribute('aria-invalid')).toBe('true');
        });
    });

    describe('Select Component', () => {
        it('should use aria-expanded and aria-haspopup', () => {
            const select = new AfriSelect();
            container.appendChild(select);
            const trigger = select.shadowRoot.querySelector('.select-trigger');
            expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
            expect(trigger.getAttribute('aria-expanded')).toBe('false');
            
            // Open it
            select._toggleDropdown();
            expect(trigger.getAttribute('aria-expanded')).toBe('true');
        });

        it('should combine aria-describedby for errors', () => {
            const select = new AfriSelect();
            select.setAttribute('error', 'Must choose one');
            select.setAttribute('aria-describedby', 'external-hint');
            container.appendChild(select);
            
            const trigger = select.shadowRoot.querySelector('.select-trigger');
            const desc = trigger.getAttribute('aria-describedby');
            expect(desc).toContain('external-hint');
            expect(desc).toContain(`error-${select._uniqueId}`);
        });
    });

    describe('Modal Component', () => {
        it('should have dialog role and aria-modal', () => {
            const modal = new AfriModal();
            container.appendChild(modal);
            const dialog = modal.shadowRoot.querySelector('.modal');
            expect(dialog.getAttribute('role')).toBe('dialog');
            expect(dialog.getAttribute('aria-modal')).toBe('true');
        });

        it('should restore focus on close', () => {
            // Setup an external trigger button
            const trigger = document.createElement('button');
            trigger.textContent = 'Open';
            container.appendChild(trigger);
            trigger.focus();
            
            // Prove focus is on trigger
            expect(document.activeElement).toBe(trigger);

            const modal = new AfriModal();
            container.appendChild(modal);
            
            // Open modal
            modal.open();
            
            // Focus should move inside the modal (usually close button if nothing else)
            expect(document.activeElement).not.toBe(trigger);
            
            // Close modal
            modal.close();
            
            // Focus should restore
            expect(document.activeElement).toBe(trigger);
        });

        it('should close on Escape', () => {
            const modal = new AfriModal();
            container.appendChild(modal);
            modal.open();
            expect(modal.hasAttribute('open')).toBe(true);

            // Simulate escape key
            const event = new KeyboardEvent('keydown', { key: 'Escape' });
            document.dispatchEvent(event);

            expect(modal.hasAttribute('open')).toBe(false);
        });

        it('should trap focus within modal', () => {
            const modal = new AfriModal();
            
            // Add some focusable light DOM inputs
            const input1 = document.createElement('input');
            const input2 = document.createElement('input');
            modal.appendChild(input1);
            modal.appendChild(input2);
            container.appendChild(modal);

            modal.open();
            
            // Focusable elements should include the close button and the 2 light DOM inputs
            const focusables = modal._getFocusableElements();
            expect(focusables.length).toBeGreaterThanOrEqual(3);
            expect(focusables.includes(input1)).toBe(true);
            expect(focusables.includes(input2)).toBe(true);
        });

        it('should set aria-label or aria-labelledby', () => {
            const modal1 = new AfriModal();
            modal1.setAttribute('aria-label', 'Confirm Delete');
            container.appendChild(modal1);
            expect(modal1.shadowRoot.querySelector('.modal').getAttribute('aria-label')).toBe('Confirm Delete');

            const modal2 = new AfriModal();
            container.appendChild(modal2);
            expect(modal2.shadowRoot.querySelector('.modal').getAttribute('aria-labelledby')).toBe('modal-title');
        });
    });
});
