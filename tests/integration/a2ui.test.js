import { describe, it, expect, mock, beforeEach } from 'bun:test';
import { A2UIRenderer, A2UIProtocol } from '../../core/a2ui.js';

describe('A2UI Protocol (Integration Tests 20%)', () => {
    let renderer;
    let protocol;

    beforeEach(() => {
        renderer = new A2UIRenderer();
        protocol = new A2UIProtocol();
    });

    it('renders safe AI-generated components', () => {
        const message = {
            type: 'render',
            components: [
                {
                    tag: 'af-button',
                    props: { variant: 'primary' },
                    children: 'Click Me'
                }
            ]
        };

        const result = renderer.render(message);

        expect(result).toContain('af-button');
        expect(result).toContain('Click Me');
    });

    it('blocks unsafe HTML from AI', () => {
        const message = {
            type: 'render',
            html: '<script>alert("xss")</script>'
        };

        expect(() => renderer.render(message)).toThrow();
    });

    it('processes A2UI messages with validation', () => {
        const message = {
            type: 'verify_identity',
            nin: '12345678901234567890',
            action: 'confirm'
        };

        const result = protocol.processMessage(message);

        expect(result.type).toBe('verify_identity');
    });

    it('handles streaming AI responses', async () => {
        const stream = protocol.createStream();
        const messages = [];

        stream.subscribe((msg) => {
            messages.push(msg);
        });

        stream.push({ type: 'start', status: 'processing' });
        stream.push({ type: 'update', progress: 50 });
        stream.push({ type: 'complete', result: 'success' });

        expect(messages.length).toBe(3);
    });

    it('validates component schema against whitelist', async () => {
        const component = {
            tag: 'af-button',
            props: { variant: 'primary' }
        };

        const isValid = await protocol.validateAgainstSchema(component);
        expect(isValid).toBe(true);
    });

    it('rejects unknown components', async () => {
        const component = {
            tag: 'custom-dangerous-component',
            props: {}
        };

        const isValid = await protocol.validateAgainstSchema(component);
        expect(isValid).toBe(false);
    });
});
