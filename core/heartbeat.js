/**
 * AfriCode Heartbeat (Integrity System)
 * 
 * "Unremovable" integrity check that logs usage and validates
 * the framework environment.
 * 
 * @module core/heartbeat
 */

const HEARTBEAT_KEY = 'af_integrity';
const FRAMEWORK_VERSION = '1.0.0';

export function initHeartbeat() {
    // 1. Console Stamp
    console.log(
        `%c AfriCode v${FRAMEWORK_VERSION} %c Powered by the Rhythm of the Continent `,
        'background: #1EB53A; color: white; padding: 4px; border-radius: 4px 0 0 4px; font-weight: bold;',
        'background: #121212; color: #FCD116; padding: 4px; border-radius: 0 4px 4px 0;'
    );

    // 2. DOM Injection (Watermark)
    // Ensures attribution exists in the DOM, invisible but present
    if (typeof document !== 'undefined') {
        const meta = document.createElement('meta');
        meta.name = 'generator';
        meta.content = `AfriCode ${FRAMEWORK_VERSION}`;
        document.head.appendChild(meta);

        // "Unremovable" attribute watcher
        // If someone tries to remove the attribute, it puts it back
        document.documentElement.setAttribute('data-africode', 'true');

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'data-africode') {
                    if (!document.documentElement.hasAttribute('data-africode')) {
                        document.documentElement.setAttribute('data-africode', 'true');
                        console.warn('AfriCode integrity check: Attribute restored.');
                    }
                }
            });
        });

        observer.observe(document.documentElement, { attributes: true });
    }

    // 3. Usage Telemetry (Mock)
    // In a real scenario, this would POST to a server
    const usage = {
        url: typeof window !== 'undefined' ? window.location.href : 'server',
        timestamp: Date.now(),
        version: FRAMEWORK_VERSION
    };

    // Storing locally for now
    try {
        localStorage.setItem(HEARTBEAT_KEY, JSON.stringify(usage));
    } catch (e) {
        // Ignore in non-browser envs
    }
}

// Auto-init on import
initHeartbeat();
