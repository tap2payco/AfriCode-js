/**
 * A2UI Protocol Implementation
 * Agent-to-User Interface declarative protocol for generative AI
 *
 * Enables AI agents to return UI widgets as part of responses without
 * executing arbitrary code, ensuring security and consistency.
 *
 * @module core/a2ui
 */

import { componentMap as coreComponentMap } from '../components/index.js';

/**
 * A2UI Message Types
 */
export const A2UI_TYPES = {
    COMPONENT: 'component',
    FORM: 'form',
    LIST: 'list',
    CARD: 'card',
    MODAL: 'modal',
    TOAST: 'toast',
    PROGRESS: 'progress',
    CHART: 'chart',
    DATATABLE: 'datatable',
    TABS: 'tabs',
    ACCORDION: 'accordion',
    STEPPER: 'stepper',
    DASHBOARD_WIDGET: 'dashboard-widget'
};

/**
 * A2UI Component Schemas
 */
export const A2UI_SCHEMAS = {
    component: {
        type: 'object',
        properties: {
            id: { type: 'string' },
            type: { type: 'string', enum: Object.values(A2UI_TYPES) },
            props: { type: 'object' },
            children: { type: 'array', items: { $ref: '#' } }
        },
        required: ['id', 'type']
    }
};

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function renderNode(node) {
    if (Array.isArray(node)) {
        return node.map(renderNode).join('');
    }

    if (node === null || node === undefined || node === false) {
        return '';
    }

    if (typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean') {
        return escapeHtml(node);
    }

    if (typeof node !== 'object') {
        return '';
    }

    const tag = node.tag || node.tagName;
    if (!tag) {
        return '';
    }

    const props = node.props || {};
    const attributes = Object.entries(props)
        .filter(([, value]) => value !== null && value !== undefined && value !== false)
        .map(([key, value]) => value === true ? key : `${key}="${escapeHtml(value)}"`)
        .join(' ');

    const children = renderNode(node.children ?? node.content ?? '');
    return `<${tag}${attributes ? ` ${attributes}` : ''}>${children}</${tag}>`;
}

function isUnsafeHtml(html) {
    return /<\s*script\b|on\w+\s*=|javascript:/i.test(String(html));
}

/**
 * A2UI Renderer
 * Renders A2UI messages into actual DOM elements
 */
export class A2UIRenderer {
    constructor(rootElement) {
        this.root = rootElement;
        this.components = new Map();
    }

    /**
     * Render an A2UI message
     * @param {Object} message - A2UI message object
     */
    render(message) {
        if (!message || !message.type) {
            throw new Error('Invalid A2UI message');
        }

        if (message.html !== undefined) {
            if (isUnsafeHtml(message.html)) {
                throw new Error('Unsafe HTML is not allowed in A2UI render messages');
            }

            throw new Error('Raw HTML payloads are not supported in A2UI render messages');
        }

        const output = Array.isArray(message.components)
            ? message.components.map(renderNode).join('')
            : renderNode(message.component || message);

        if (message.id) {
            this.components.set(message.id, {
                id: message.id,
                type: message.type,
                props: message.props || {},
                children: message.children || message.components || []
            });
        }

        const canRenderToDOM = this.root && typeof this.root.appendChild === 'function' && typeof document !== 'undefined';
        if (canRenderToDOM && output) {
            const container = document.createElement('div');
            container.innerHTML = output;
            while (container.firstChild) {
                this.root.appendChild(container.firstChild);
            }
        }

        return output;
    }

    /**
     * Create DOM element from A2UI component
     * @param {Object} component - A2UI component definition
     */
    createElement(component) {
        const { type, props = {}, children = [] } = component;

        let element;

        switch (type) {
            case A2UI_TYPES.COMPONENT:
                element = this.createCustomComponent(props);
                break;
            case A2UI_TYPES.FORM:
                element = this.createForm(props);
                break;
            case A2UI_TYPES.LIST:
                element = this.createList(props);
                break;
            case A2UI_TYPES.CARD:
                element = this.createCard(props);
                break;
            case A2UI_TYPES.MODAL:
                element = this.createModal(props);
                break;
            case A2UI_TYPES.TOAST:
                element = this.createToast(props);
                break;
            case A2UI_TYPES.PROGRESS:
                element = this.createProgress(props);
                break;
            case A2UI_TYPES.CHART:
                element = this.createChart(props);
                break;
            case A2UI_TYPES.DATATABLE:
                element = this.createDatatable(props);
                break;
            case A2UI_TYPES.TABS:
                element = this.createTabs(props);
                break;
            case A2UI_TYPES.ACCORDION:
                element = this.createAccordion(props);
                break;
            case A2UI_TYPES.STEPPER:
                element = this.createStepper(props);
                break;
            case A2UI_TYPES.DASHBOARD_WIDGET:
                element = this.createDashboardWidget(props);
                break;
            default:
                throw new Error(`Unknown A2UI component type: ${type}`);
        }

        // Render children
        if (children.length > 0) {
            for (const child of children) {
                const childElement = this.createElement(child);
                element.appendChild(childElement);
            }
        }

        return element;
    }

    /**
     * Create custom AfriCode component
     */
    createCustomComponent({ tag, ...props }) {
        const element = document.createElement(tag || 'div');
        Object.assign(element, props);
        return element;
    }

    /**
     * Create form component
     */
    createForm({ fields = [], onSubmit }) {
        const form = document.createElement('af-form');

        for (const field of fields) {
            const input = document.createElement('af-input');
            input.setAttribute('name', field.name);
            input.setAttribute('placeholder', field.placeholder || '');
            input.setAttribute('type', field.type || 'text');
            form.appendChild(input);
        }

        if (onSubmit) {
            form.addEventListener('submit', onSubmit);
        }

        return form;
    }

    /**
     * Create list component
     */
    createList({ items = [] }) {
        const list = document.createElement('af-grid');

        for (const item of items) {
            const card = this.createCard(item);
            list.appendChild(card);
        }

        return list;
    }

    /**
     * Create card component
     */
    createCard({ title, content, image }) {
        const card = document.createElement('af-card');

        if (title) {
            const titleEl = document.createElement('h3');
            titleEl.textContent = title;
            card.appendChild(titleEl);
        }

        if (content) {
            const contentEl = document.createElement('p');
            contentEl.textContent = content;
            card.appendChild(contentEl);
        }

        if (image) {
            const img = document.createElement('img');
            img.src = image;
            img.alt = title || 'Card image';
            card.appendChild(img);
        }

        return card;
    }

    /**
     * Create modal component
     */
    createModal({ title, content, actions = [] }) {
        const modal = document.createElement('af-modal');
        modal.setAttribute('open', '');

        if (title) {
            const titleEl = document.createElement('h2');
            titleEl.slot = 'header';
            titleEl.textContent = title;
            modal.appendChild(titleEl);
        }

        if (content) {
            const contentEl = document.createElement('p');
            contentEl.textContent = content;
            modal.appendChild(contentEl);
        }

        const actionsContainer = document.createElement('div');
        actionsContainer.slot = 'footer';

        for (const action of actions) {
            const button = document.createElement('af-button');
            button.textContent = action.label;
            if (action.primary) {
                button.setAttribute('variant', 'primary');
            }
            if (action.onClick) {
                button.addEventListener('click', action.onClick);
            }
            actionsContainer.appendChild(button);
        }

        modal.appendChild(actionsContainer);
        return modal;
    }

    /**
     * Create toast component
     */
    createToast({ message, type = 'info', duration = 3000 }) {
        const toast = document.createElement('af-toast');
        toast.setAttribute('type', type);
        toast.textContent = message;

        // Auto-remove after duration
        setTimeout(() => {
            toast.remove();
        }, duration);

        return toast;
    }

    /**
     * Create progress component
     */
    createProgress({ value = 0, max = 100, label }) {
        const progress = document.createElement('af-progress');
        progress.setAttribute('value', value);
        progress.setAttribute('max', max);

        if (label) {
            progress.setAttribute('label', label);
        }

        return progress;
    }

    /**
     * Create chart component
     */
    createChart({ type = 'bar', data = [], labels = [], title, options = {} }) {
        const chart = document.createElement('af-chart');
        
        chart.setAttribute('type', type);
        chart.setAttribute('data', JSON.stringify(data));
        chart.setAttribute('labels', JSON.stringify(labels));
        
        if (title) {
            chart.setAttribute('title', title);
        }
        
        if (options) {
            chart.setAttribute('options', JSON.stringify(options));
        }
        
        return chart;
    }

    /**
     * Create datatable component
     */
    createDatatable({ columns = [], rows = [], title, options = {} }) {
        const table = document.createElement('af-datatable');
        
        table.setAttribute('columns', JSON.stringify(columns));
        table.setAttribute('rows', JSON.stringify(rows));
        
        if (title) {
            table.setAttribute('title', title);
        }
        
        if (options) {
            table.setAttribute('options', JSON.stringify(options));
        }
        
        return table;
    }

    /**
     * Create tabs component
     */
    createTabs({ tabs = [], activeTab = 0 }) {
        const tabsContainer = document.createElement('af-tabs');
        tabsContainer.setAttribute('active', activeTab);
        
        for (let i = 0; i < tabs.length; i++) {
            const tab = tabs[i];
            const tabButton = document.createElement('af-tab-button');
            tabButton.setAttribute('tab-id', i);
            tabButton.textContent = tab.title;
            
            const tabContent = document.createElement('af-tab-content');
            tabContent.setAttribute('tab-id', i);
            tabContent.innerHTML = tab.content || '';
            
            tabsContainer.appendChild(tabButton);
            tabsContainer.appendChild(tabContent);
        }
        
        return tabsContainer;
    }

    /**
     * Create accordion component
     */
    createAccordion({ items = [] }) {
        const accordion = document.createElement('af-accordion');
        
        for (const item of items) {
            const panel = document.createElement('af-accordion-panel');
            
            const header = document.createElement('af-accordion-header');
            header.textContent = item.title;
            
            const content = document.createElement('af-accordion-content');
            content.innerHTML = item.content || '';
            
            panel.appendChild(header);
            panel.appendChild(content);
            accordion.appendChild(panel);
        }
        
        return accordion;
    }

    /**
     * Create stepper component
     */
    createStepper({ steps = [], currentStep = 0 }) {
        const stepper = document.createElement('af-stepper');
        stepper.setAttribute('current-step', currentStep);
        
        for (let i = 0; i < steps.length; i++) {
            const step = document.createElement('af-step');
            step.setAttribute('step-number', i + 1);
            step.setAttribute('active', i <= currentStep);
            
            if (i === currentStep) {
                step.setAttribute('current', 'true');
            }
            
            step.textContent = steps[i].title || `Step ${i + 1}`;
            stepper.appendChild(step);
        }
        
        return stepper;
    }

    /**
     * Create dashboard widget component
     */
    createDashboardWidget({ title, content, type = 'card', size = 'medium', actions = [] }) {
        const widget = document.createElement('af-dashboard-widget');
        widget.setAttribute('type', type);
        widget.setAttribute('size', size);
        
        if (title) {
            const header = document.createElement('h3');
            header.className = 'widget-title';
            header.textContent = title;
            widget.appendChild(header);
        }
        
        if (content) {
            const contentEl = document.createElement('div');
            contentEl.className = 'widget-content';
            contentEl.innerHTML = typeof content === 'string' ? content : JSON.stringify(content);
            widget.appendChild(contentEl);
        }
        
        if (actions.length > 0) {
            const actionsEl = document.createElement('div');
            actionsEl.className = 'widget-actions';
            
            for (const action of actions) {
                const button = document.createElement('af-button');
                button.textContent = action.label;
                button.setAttribute('variant', action.variant || 'secondary');
                if (action.onClick) {
                    button.addEventListener('click', action.onClick);
                }
                actionsEl.appendChild(button);
            }
            
            widget.appendChild(actionsEl);
        }
        
        return widget;
    }

    /**
     * Update existing component
     */
    update(id, newProps) {
        const element = this.components.get(id);
        if (element) {
            Object.assign(element, newProps);
        }
    }

    /**
     * Remove component
     */
    remove(id) {
        const element = this.components.get(id);
        if (element) {
            element.remove();
            this.components.delete(id);
        }
    }
}

/**
 * A2UI Protocol Handler
 * Processes streaming A2UI messages from AI agents
 */
export class A2UIProtocol {
    constructor(renderer) {
        this.renderer = renderer;
        this.messageQueue = [];
        this.messageHandlers = [];
        this.isProcessing = false;
    }

    /**
     * Register a message handler callback
     * @param {Function} callback - Handler to receive processed messages
     */
    onMessage(callback) {
        if (typeof callback === 'function') {
            this.messageHandlers.push(callback);
        }
    }

    /**
     * Send a message into the A2UI system
     * @param {Object|string} message - A2UI message
     */
    sendMessage(message) {
        return this.processMessage(message);
    }

    /**
     * Process incoming A2UI message
     * @param {Object|string} message - A2UI message
     */
    processMessage(message) {
        if (typeof message === 'string') {
            try {
                message = JSON.parse(message);
            } catch {
                console.warn('Invalid A2UI message format:', message);
                return null;
            }
        }

        if (message?.type === 'render' && this.renderer) {
            return this.renderer.render(message);
        }

        for (const handler of this.messageHandlers) {
            handler(message);
        }

        return message;
    }

    /**
     * Process queued messages
     */
    processQueue() {
        if (this.isProcessing || this.messageQueue.length === 0) {
            return;
        }

        this.isProcessing = true;

        while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift();

            try {
                this.renderer.render(message);
            } catch (error) {
                console.error('A2UI render error:', error);
            }
        }

        this.isProcessing = false;
    }

    /**
     * Stream handler for real-time AI responses
     * @param {ReadableStream} stream - AI response stream
     */
    async handleStream(stream) {
        const reader = stream.getReader();
        const decoder = new TextDecoder();

        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();

            if (done) {
                break;
            }

            buffer += decoder.decode(value, { stream: true });

            // Process complete messages
            const messages = buffer.split('\n');
            buffer = messages.pop(); // Keep incomplete message in buffer

            for (const message of messages) {
                if (message.trim()) {
                    this.processMessage(message.trim());
                }
            }
        }

        // Process any remaining buffer
        if (buffer.trim()) {
            this.processMessage(buffer.trim());
        }
    }

    createStream() {
        const subscribers = new Set();

        return {
            subscribe(callback) {
                if (typeof callback !== 'function') {
                    return () => {};
                }

                subscribers.add(callback);
                return () => subscribers.delete(callback);
            },
            push(message) {
                for (const callback of subscribers) {
                    callback(message);
                }
            }
        };
    }

    validateAgainstSchema(component) {
        const tag = component?.tag || component?.tagName;
        return Promise.resolve(Boolean(tag && coreComponentMap[tag]));
    }
}

/**
 * Initialize A2UI system
 * @param {HTMLElement} root - Root element for rendering
 */
export function initA2UI(root) {
    // Handle server-side rendering (no DOM)
    if (typeof document === 'undefined') {
        root = null;
    } else {
        root = root || document.body;
    }

    const renderer = new A2UIRenderer(root);
    const protocol = new A2UIProtocol(renderer);

    // Make globally available for AI agents
    if (typeof window !== 'undefined') {
        window.a2ui = {
            render: (message) => protocol.processMessage(message),
            handleStream: (stream) => protocol.handleStream(stream),
            update: (id, props) => renderer.update(id, props),
            remove: (id) => renderer.remove(id),
            sendMessage: (message) => protocol.sendMessage(message),
            onMessage: (callback) => protocol.onMessage(callback),
            createStream: () => protocol.createStream(),
            validateAgainstSchema: (component) => protocol.validateAgainstSchema(component)
        };
    }

    return { renderer, protocol };
}
