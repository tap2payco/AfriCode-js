import { AfriCodeComponent, registerComponent, html } from './base.js';
import { animate } from 'framer-motion/dom';

/**
 * af-motion
 * 
 * A wrapper component that bridges the gap between Web Components 
 * and Framer Motion's vanilla JS animation engine.
 * 
 * Usage:
 * <af-motion animate='{"y": [20, 0], "opacity": [0, 1]}'>
 *   <div class="content">...</div>
 * </af-motion>
 */
class MotionComponent extends AfriCodeComponent {
    static get observedAttributes() {
        return ['animate', 'transition'];
    }

    connectedCallback() {
        this.loadStyles();
        this.render();
        
        // Observe slot changes to trigger animations on slotted content
        const slot = this.shadowRoot.querySelector('slot');
        if (slot) {
            slot.addEventListener('slotchange', () => this._runAnimation());
        }
    }

    attributeChangedCallback() {
        if (this.shadowRoot) {
            this._runAnimation();
        }
    }

    _runAnimation() {
        const slot = this.shadowRoot.querySelector('slot');
        if (!slot) {return;}
        
        const elements = slot.assignedElements();
        if (!elements.length) {return;}
        
        const animateAttr = this.getAttribute('animate');
        const transitionAttr = this.getAttribute('transition');

        if (animateAttr) {
            try {
                // e.g. {"x": 100, "opacity": 1}
                const keyframes = JSON.parse(animateAttr);
                
                // e.g. {"type": "spring", "stiffness": 100}
                const options = transitionAttr ? JSON.parse(transitionAttr) : {
                    type: "spring",
                    stiffness: 100,
                    damping: 15,
                    mass: 1
                };

                // Animate all assigned children
                elements.forEach(el => {
                    animate(el, keyframes, options);
                });
            } catch (e) {
                console.error('[AfriCode] <af-motion> invalid JSON payload:', e);
            }
        }
    }

    render() {
        this.shadowRoot.innerHTML = html`
            <style>
                :host {
                    display: block; /* Requires block context for layout stability */
                    width: 100%;
                }
            </style>
            <slot></slot>
        `;
    }
}

registerComponent('af-motion', MotionComponent);
export default MotionComponent;
