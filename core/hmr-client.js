/**
 * AfriCode HMR Client
 * 
 * Injected into pages during development
 * Handles module reloading and page updates
 */

(function hmrClient() {
    const WS_URL = `ws://${window.location.hostname}:${window.location.port === '3000' ? '3000' : window.location.port}`;
    let ws = null;
    let reconnectAttempts = 0;
    const MAX_RECONNECT = 10;
    const RECONNECT_DELAY = 1000;

    /**
     * Connect to HMR server via WebSocket
     */
    function connect() {
        if (ws && ws.readyState === WebSocket.OPEN) {
            return;
        }

        try {
            ws = new WebSocket(WS_URL);

            ws.onopen = () => {
                console.log(`%c[HMR] Connected`, 'color: green; font-weight: bold;');
                reconnectAttempts = 0;
                sendPing();
            };

            ws.onmessage = (event) => {
                try {
                    const message = JSON.parse(event.data);
                    handleUpdate(message);
                } catch (err) {
                    console.error('[HMR] Failed to parse message:', err);
                }
            };

            ws.onerror = (error) => {
                console.error('[HMR] WebSocket error:', error);
            };

            ws.onclose = () => {
                console.log(`%c[HMR] Disconnected`, 'color: orange; font-weight: bold;');
                scheduleReconnect();
            };
        } catch (err) {
            console.error('[HMR] Connection failed:', err);
            scheduleReconnect();
        }
    }

    /**
     * Schedule reconnection with exponential backoff
     */
    function scheduleReconnect() {
        if (reconnectAttempts >= MAX_RECONNECT) {
            console.warn('[HMR] Max reconnection attempts reached. Giving up.');
            return;
        }

        reconnectAttempts++;
        const delay = RECONNECT_DELAY * Math.pow(1.5, reconnectAttempts - 1);
        console.log(`[HMR] Reconnecting in ${delay.toFixed(0)}ms... (attempt ${reconnectAttempts})`);

        setTimeout(connect, delay);
    }

    /**
     * Send ping to keep connection alive
     */
    function sendPing() {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
            setTimeout(sendPing, 30000); // Ping every 30 seconds
        }
    }

    /**
     * Handle update from HMR server
     */
    function handleUpdate(message) {
        if (message.type !== 'update') {
            return;
        }

        const { moduleType, modulePath, filename, timestamp } = message;

        console.log(`%c[HMR] Update received: ${filename}`, 'color: #4CAF50; font-weight: bold;');

        // Handle different module types
        switch (moduleType) {
            case 'page':
                reloadPage();
                break;

            case 'style':
                reloadStyles();
                break;

            case 'component':
                reloadComponent(modulePath);
                break;

            case 'core':
                // Core module changes require full reload
                reloadPage();
                break;

            case 'markup':
                reloadPage();
                break;

            default:
                // Unknown type, do full reload to be safe
                reloadPage();
        }
    }

    /**
     * Reload all stylesheets
     */
    function reloadStyles() {
        console.log('%c[HMR] Reloading styles...', 'color: #2196F3;');

        const links = document.querySelectorAll('link[rel="stylesheet"]');
        links.forEach(link => {
            const href = link.href.split('?')[0];
            link.href = href + '?t=' + Date.now();
        });

        // Also reload inline styles if they reference external files
        const styles = document.querySelectorAll('style');
        styles.forEach(style => {
            if (style.textContent.includes('@import')) {
                style.textContent = style.textContent.replace(
                    /\?t=\d+/g,
                    `?t=${Date.now()}`
                );
            }
        });

        console.log('%c[HMR] Styles reloaded ✓', 'color: green;');
    }

    /**
     * Reload a component by clearing its cache and refreshing
     */
    function reloadComponent(componentPath) {
        console.log(`%c[HMR] Reloading component: ${componentPath}`, 'color: #FF9800;');

        // Find all instances of the component in the DOM
        const componentName = componentPath.split('-')[0];
        const componentElements = document.querySelectorAll(`[data-hmr-component="${componentPath}"]`);

        if (componentElements.length === 0) {
            console.log('[HMR] Component not found in DOM, doing full reload');
            reloadPage();
            return;
        }

        // For Web Components, we need to reload the entire page
        // because ES modules have singleton nature
        reloadPage();
    }

    /**
     * Perform full page reload
     */
    function reloadPage() {
        console.log('%c[HMR] Performing full page reload...', 'color: #FF5722; font-weight: bold;');
        
        // Add query param to bust cache
        const url = new URL(window.location);
        url.searchParams.set('hmr', Date.now());
        
        // Use replace instead of reload to avoid adding history entries
        window.location.replace(url.toString());
    }

    /**
     * Initialize HMR client
     */
    function init() {
        console.log('%c[AfriCode HMR Client] Initializing...', 'color: #673AB7; font-weight: bold;');
        connect();
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        if (ws) {
            ws.close();
        }
    });
})();
