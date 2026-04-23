/**
 * AfriCode Rhythmic Motion Engine
 * 
 * Implements polyrhythmic easing and staggered animations
 * inspired by traditional African drumming and musical structures.
 * 
 * Core concepts:
 * - "Call and Response": Interlocking animations
 * - "Strain and Release": Custom drum-beat easing
 * 
 * @module core/motion
 */

// Custom cubic-bezier mimicking the tension and release of a drum beat
// Rapid attack, slight hold (tension), and natural release
export const Easing = {
    DrumBeat: 'cubic-bezier(0.1, 0.9, 0.2, 1.0)', // Percussive snap
    KoraPluck: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // Elastic bounce
    RiverFlow: 'cubic-bezier(0.4, 0.0, 0.2, 1)', // Smooth continuous
};

/**
 * Animate elements with a "Call and Response" staggered effect
 * 
 * @param {string|NodeList|Array} selector - Elements to animate
 * @param {Object} options - Animation configuration
 */
export function animateStaggered(selector, {
    delay = 50, // ms between items (polyrhythmic tick)
    duration = 600,
    easing = Easing.DrumBeat,
    y = 20, // Slide up distance
    scale = 0.95
} = {}) {
    const elements = typeof selector === 'string'
        ? document.querySelectorAll(selector)
        : selector;

    if (!elements || elements.length === 0) {return;}

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Calculate staggered delay based on 12/8 time signature feel
                // We use a slight fluctuation to mimic human timing imperfections (groove)
                const groove = Math.random() * 10;
                const stagger = (index * delay) + groove;

                const el = entry.target;

                // Use Web Animations API for performance
                el.animate(
                    [
                        { opacity: 0, transform: `translateY(${y}px) scale(${scale})` },
                        { opacity: 1, transform: 'translateY(0) scale(1)' }
                    ],
                    {
                        duration: duration,
                        delay: stagger,
                        easing: easing,
                        fill: 'forwards'
                    }
                );

                // Stop observing once animated
                observer.unobserve(el);
                el.style.opacity = '1'; // Ensure final state
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => {
        el.style.opacity = '0'; // Initial state
        observer.observe(el);
    });
}

/**
 * Apply "Vibe" transition to page navigation
 * Mimics a rhythmic "wipe" or "beat" transition
 */
export function transitionPage(nextPageFn) {
    // Simple example of a beat-match transition
    document.body.animate(
        [
            { opacity: 1, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0.98)' } // "Strain" (Inhale)
        ],
        { duration: 200, easing: 'ease-in' }
    ).onfinish = () => {
        nextPageFn(); // Change content
        document.body.animate(
            [
                { opacity: 0, transform: 'scale(1.02)' },
                { opacity: 1, transform: 'scale(1)' } // "Release" (Exhale)
            ],
            { duration: 400, easing: Easing.DrumBeat }
        );
    };
}

export default {
    Easing,
    animateStaggered,
    transitionPage
};
