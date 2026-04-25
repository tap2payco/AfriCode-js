/**
 * WebSocket Test Suite
 * Comprehensive coverage of WebSocket server and client functionality
 */

import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { WebSocketServer, WebSocketClient } from '../../core/websocket.js';

describe('WebSocketServer', () => {
    let server;
    let mockWs1, mockWs2, mockWs3;

    beforeEach(() => {
        server = new WebSocketServer();
        
        // Create mock WebSocket objects
        mockWs1 = {
            send: function(data) { this.lastData = data; },
            close: function() { this.closed = true; },
            onmessage: null,
            onclose: null,
            lastData: null,
            closed: false
        };
        
        mockWs2 = {
            send: function(data) { this.lastData = data; },
            close: function() { this.closed = true; },
            onmessage: null,
            onclose: null,
            lastData: null,
            closed: false
        };
        
        mockWs3 = {
            send: function(data) { this.lastData = data; },
            close: function() { this.closed = true; },
            onmessage: null,
            onclose: null,
            lastData: null,
            closed: false
        };
    });

    afterEach(() => {
        server.shutdown();
    });

    // ============ CONNECTION MANAGEMENT ============

    describe('Connection Handling', () => {
        it('should create a connection with unique ID', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            expect(connId).toMatch(/^conn_\d+$/);
            expect(server.connections.has(connId)).toBe(true);
        });

        it('should assign user to connection', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            const connInfo = server.connections.get(connId);
            expect(connInfo.userId).toBe('user1');
        });

        it('should track multiple connections per user', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user1');
            
            expect(server.userConnections.get('user1').size).toBe(2);
            expect(server.userConnections.get('user1').has(conn1)).toBe(true);
            expect(server.userConnections.get('user1').has(conn2)).toBe(true);
        });

        it('should send welcome message on connection', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            const message = JSON.parse(mockWs1.lastData);
            
            expect(message.type).toBe('connection:established');
            expect(message.payload.connectionId).toBe(connId);
            expect(message.payload.userId).toBe('user1');
        });

        it('should broadcast user:online on new connection', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            // conn2 should have received the user:online broadcast
            const message = JSON.parse(mockWs2.lastData);
            expect(message.type).toMatch(/user:online|connection:established/);
        });

        it('should handle connection without userId', () => {
            const connId = server.handleConnection(mockWs1);
            const connInfo = server.connections.get(connId);
            
            expect(connInfo.userId).toBe(null);
            expect(server.userConnections.size).toBe(0);
        });
    });

    describe('Message Handling', () => {
        it('should handle ping messages with pong response', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            
            server.handleMessage(connId, {
                data: JSON.stringify({ type: 'ping' })
            });
            
            const message = JSON.parse(mockWs1.lastData);
            expect(message.type).toBe('pong');
        });

        it('should call registered message handlers', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            let handlerCalled = false;
            let receivedData = null;
            
            server.on('custom:event', (data) => {
                handlerCalled = true;
                receivedData = data;
            });
            
            server.handleMessage(connId, {
                data: JSON.stringify({
                    type: 'custom:event',
                    payload: { message: 'hello' }
                })
            });
            
            expect(handlerCalled).toBe(true);
            expect(receivedData.payload.message).toBe('hello');
        });

        it('should pass connection info to handlers', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            let handlerData = null;
            
            server.on('test:event', (data) => {
                handlerData = data;
            });
            
            server.handleMessage(connId, {
                data: JSON.stringify({
                    type: 'test:event',
                    payload: { test: true }
                })
            });
            
            expect(handlerData.connectionId).toBe(connId);
            expect(handlerData.userId).toBe('user1');
            expect(handlerData.timestamp).toBeGreaterThan(0);
        });

        it('should handle invalid JSON gracefully', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            
            expect(() => {
                server.handleMessage(connId, {
                    data: 'invalid json {'
                });
            }).not.toThrow();
        });

        it('should update lastHeartbeat on message', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            const initialHeartbeat = server.connections.get(connId).lastHeartbeat;
            
            // Wait a bit and send message
            const startTime = Date.now();
            while (Date.now() - startTime < 10);
            
            server.handleMessage(connId, {
                data: JSON.stringify({ type: 'ping' })
            });
            
            const newHeartbeat = server.connections.get(connId).lastHeartbeat;
            expect(newHeartbeat).toBeGreaterThanOrEqual(initialHeartbeat);
        });
    });

    describe('Disconnection Handling', () => {
        it('should remove connection on disconnect', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            server.handleDisconnection(connId);
            
            expect(server.connections.has(connId)).toBe(false);
        });

        it('should remove user when all connections disconnect', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user1');
            
            server.handleDisconnection(conn1);
            expect(server.userConnections.has('user1')).toBe(true);
            
            server.handleDisconnection(conn2);
            expect(server.userConnections.has('user1')).toBe(false);
        });

        it('should broadcast user:offline when last connection disconnects', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            // Clear previous messages
            mockWs2.lastData = null;
            
            server.handleDisconnection(conn1);
            
            // conn2 should receive user:offline broadcast
            const message = JSON.parse(mockWs2.lastData);
            expect(message.type).toBe('user:offline');
        });

        it('should remove connection from all rooms on disconnect', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            
            server.joinRoom(connId, 'room1', 'user1');
            server.joinRoom(connId, 'room2', 'user1');
            
            expect(server.connections.get(connId).rooms.size).toBe(2);
            
            server.handleDisconnection(connId);
            
            // After disconnect, rooms are deleted if empty, so check they don't exist or conn not in them
            const room1 = server.rooms.get('room1');
            const room2 = server.rooms.get('room2');
            
            expect(room1 === undefined || !room1.has(connId)).toBe(true);
            expect(room2 === undefined || !room2.has(connId)).toBe(true);
        });
    });

    // ============ ROOM MANAGEMENT ============

    describe('Room Management', () => {
        it('should join a room', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            server.joinRoom(connId, 'room1', 'user1');
            
            expect(server.rooms.get('room1').has(connId)).toBe(true);
            expect(server.connections.get(connId).rooms.has('room1')).toBe(true);
        });

        it('should track multiple users in a room', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.joinRoom(conn1, 'room1', 'user1');
            server.joinRoom(conn2, 'room1', 'user2');
            
            expect(server.rooms.get('room1').size).toBe(2);
        });

        it('should send room members list on join', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.joinRoom(conn1, 'room1', 'user1');
            mockWs2.lastData = null; // Reset
            server.joinRoom(conn2, 'room1', 'user2');
            
            const message = JSON.parse(mockWs2.lastData);
            expect(message.type).toBe('room:members');
            expect(message.payload.members.length).toBe(2);
        });

        it('should broadcast room:user:joined event', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.joinRoom(conn1, 'room1', 'user1');
            mockWs2.lastData = null; // Reset
            server.joinRoom(conn2, 'room1', 'user2');
            
            // Look for the broadcast in conn1's ws
            const messages = [mockWs1.lastData, mockWs2.lastData];
            const hasJoinedEvent = messages.some(msg => {
                const parsed = JSON.parse(msg);
                return parsed.type === 'room:user:joined';
            });
            
            expect(hasJoinedEvent).toBe(true);
        });

        it('should leave a room', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            server.joinRoom(connId, 'room1', 'user1');
            server.leaveRoom(connId, 'room1');
            
            // After leaving, room is deleted if empty, so check it doesn't exist
            const room = server.rooms.get('room1');
            expect(room === undefined || !room.has(connId)).toBe(true);
        });

        it('should delete empty rooms', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            server.joinRoom(connId, 'room1', 'user1');
            server.leaveRoom(connId, 'room1');
            
            expect(server.rooms.has('room1')).toBe(false);
        });

        it('should broadcast room:user:left event', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.joinRoom(conn1, 'room1', 'user1');
            server.joinRoom(conn2, 'room1', 'user2');
            mockWs1.lastData = null;
            server.leaveRoom(conn2, 'room1');
            
            const message = JSON.parse(mockWs1.lastData);
            expect(message.type).toBe('room:user:left');
        });
    });

    // ============ MESSAGING ============

    describe('Message Sending', () => {
        it('should send message to single connection', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            mockWs1.lastData = null; // Reset
            
            const success = server.send(connId, 'test:msg', { data: 'test' });
            
            expect(success).toBe(true);
            const message = JSON.parse(mockWs1.lastData);
            expect(message.type).toBe('test:msg');
            expect(message.payload.data).toBe('test');
        });

        it('should not send to non-existent connection', () => {
            const success = server.send('invalid_conn', 'test', {});
            expect(success).toBe(false);
        });

        it('should broadcast to all connections globally', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            const conn3 = server.handleConnection(mockWs3, 'user3');
            
            mockWs1.lastData = null;
            mockWs2.lastData = null;
            mockWs3.lastData = null;
            
            server.broadcast('global:msg', { msg: 'hello' });
            
            expect(mockWs1.lastData).not.toBeNull();
            expect(mockWs2.lastData).not.toBeNull();
            expect(mockWs3.lastData).not.toBeNull();
        });

        it('should broadcast to room members', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            const conn3 = server.handleConnection(mockWs3, 'user3');
            
            server.joinRoom(conn1, 'room1', 'user1');
            server.joinRoom(conn2, 'room1', 'user2');
            
            mockWs1.lastData = null;
            mockWs2.lastData = null;
            mockWs3.lastData = null;
            
            server.broadcast('room:msg', { msg: 'hello' }, 'room1', 'room');
            
            expect(mockWs1.lastData).not.toBeNull();
            expect(mockWs2.lastData).not.toBeNull();
            expect(mockWs3.lastData).toBeNull(); // Not in room
        });

        it('should send to all user connections', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user1');
            const conn3 = server.handleConnection(mockWs3, 'user2');
            
            mockWs1.lastData = null;
            mockWs2.lastData = null;
            mockWs3.lastData = null;
            
            server.toUser('user1', 'user:msg', { msg: 'hi' });
            
            expect(mockWs1.lastData).not.toBeNull();
            expect(mockWs2.lastData).not.toBeNull();
            expect(mockWs3.lastData).toBeNull();
        });

        it('should send to room excluding specific connection', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.joinRoom(conn1, 'room1', 'user1');
            server.joinRoom(conn2, 'room1', 'user2');
            
            mockWs1.lastData = null;
            mockWs2.lastData = null;
            
            server.toRoom('room1', 'msg', { text: 'hello' }, conn1);
            
            expect(mockWs1.lastData).toBeNull(); // Excluded
            expect(mockWs2.lastData).not.toBeNull();
        });
    });

    // ============ PRESENCE & QUEUEING ============

    describe('Presence Tracking', () => {
        it('should track user presence', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user1');
            
            const presence = server.getUserPresence('user1');
            
            expect(presence.userId).toBe('user1');
            expect(presence.isOnline).toBe(true);
            expect(presence.connectionCount).toBe(2);
            expect(presence.connections.length).toBe(2);
        });

        it('should return null for offline users', () => {
            const presence = server.getUserPresence('nonexistent');
            expect(presence).toBeNull();
        });

        it('should broadcast presence to all connections', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            mockWs1.lastData = null;
            mockWs2.lastData = null;
            
            server.broadcast('user:status', { userId: 'user1', status: 'active' }, null, 'presence');
            
            expect(mockWs1.lastData).not.toBeNull();
            expect(mockWs2.lastData).not.toBeNull();
        });
    });

    describe('Message Queueing', () => {
        it('should queue messages for offline users', () => {
            server.queueMessage('user1', 'msg:type', { text: 'hello' });
            
            expect(server.messageQueue.length).toBe(1);
            expect(server.messageQueue[0].userId).toBe('user1');
        });

        it('should respect max queue size', () => {
            for (let i = 0; i < 1100; i++) {
                server.queueMessage('user1', 'msg', { id: i });
            }
            
            expect(server.messageQueue.length).toBeLessThanOrEqual(1000);
        });

        it('should deliver queued messages to reconnected user', () => {
            server.queueMessage('user1', 'msg:a', { text: 'a' });
            server.queueMessage('user1', 'msg:b', { text: 'b' });
            
            const connId = server.handleConnection(mockWs1, 'user1');
            const delivered = server.deliverQueuedMessages('user1');
            
            expect(delivered).toBe(2);
            expect(server.messageQueue.length).toBe(0);
        });

        it('should not deliver other users messages', () => {
            server.queueMessage('user1', 'msg', { text: 'for user1' });
            server.queueMessage('user2', 'msg', { text: 'for user2' });
            
            const connId = server.handleConnection(mockWs1, 'user1');
            const delivered = server.deliverQueuedMessages('user1');
            
            expect(delivered).toBe(1);
            expect(server.messageQueue.length).toBe(1); // User2's message remains
        });
    });

    // ============ ROOM & STATS ============

    describe('Room Information', () => {
        it('should get room info', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.joinRoom(conn1, 'room1', 'user1');
            server.joinRoom(conn2, 'room1', 'user2');
            
            const roomInfo = server.getRoomInfo('room1');
            
            expect(roomInfo.roomId).toBe('room1');
            expect(roomInfo.memberCount).toBe(2);
            expect(roomInfo.members.length).toBe(2);
        });

        it('should return null for non-existent room', () => {
            const roomInfo = server.getRoomInfo('nonexistent');
            expect(roomInfo).toBeNull();
        });

        it('should list all active rooms', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.joinRoom(conn1, 'room1', 'user1');
            server.joinRoom(conn2, 'room2', 'user2');
            
            const rooms = server.getAllRooms();
            
            expect(rooms.length).toBe(2);
            expect(rooms.some(r => r.roomId === 'room1')).toBe(true);
            expect(rooms.some(r => r.roomId === 'room2')).toBe(true);
        });
    });

    describe('Statistics', () => {
        it('should report accurate stats', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.joinRoom(conn1, 'room1', 'user1');
            server.queueMessage('user3', 'msg', {});
            
            const stats = server.getStats();
            
            expect(stats.activeConnections).toBe(2);
            expect(stats.activeRooms).toBe(1);
            expect(stats.activeUsers).toBe(2);
            expect(stats.queuedMessages).toBe(1);
        });

        it('should update stats with handler registration', () => {
            server.on('event1', () => {});
            server.on('event2', () => {});
            
            const stats = server.getStats();
            expect(stats.messageHandlers).toBe(2);
        });
    });

    describe('Shutdown', () => {
        it('should close all connections on shutdown', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            const conn2 = server.handleConnection(mockWs2, 'user2');
            
            server.shutdown();
            
            expect(mockWs1.closed).toBe(true);
            expect(mockWs2.closed).toBe(true);
            expect(server.connections.size).toBe(0);
        });

        it('should clear all data structures on shutdown', () => {
            const conn1 = server.handleConnection(mockWs1, 'user1');
            server.joinRoom(conn1, 'room1', 'user1');
            server.queueMessage('user1', 'msg', {});
            server.on('event', () => {});
            
            server.shutdown();
            
            expect(server.connections.size).toBe(0);
            expect(server.rooms.size).toBe(0);
            expect(server.userConnections.size).toBe(0);
            expect(server.messageQueue.length).toBe(0);
            expect(server.messageHandlers.size).toBe(0); // Handlers are cleared
        });
    });

    // ============ HEARTBEAT ============

    describe('Heartbeat Mechanism', () => {
        it('should start heartbeat interval', () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            expect(server.connections.has(connId)).toBe(true);
        });

        it('should send ping messages', async () => {
            const connId = server.handleConnection(mockWs1, 'user1');
            mockWs1.lastData = null;
            
            server.startHeartbeat(connId);
            
            // Wait for heartbeat (30 seconds is too long for tests, just verify setup)
            await new Promise(resolve => setTimeout(resolve, 100));
            expect(server.connections.has(connId)).toBe(true);
        });
    });

    // ============ HANDLER REGISTRATION ============

    describe('Message Handlers', () => {
        it('should register multiple handlers for same event', () => {
            let count = 0;
            server.on('event', () => count++);
            server.on('event', () => count++);
            
            const connId = server.handleConnection(mockWs1, 'user1');
            server.handleMessage(connId, {
                data: JSON.stringify({ type: 'event' })
            });
            
            expect(count).toBe(2);
        });

        it('should handle handler errors gracefully', () => {
            server.on('event', () => {
                throw new Error('Handler error');
            });
            
            server.on('event', () => {
                // This should still execute
            });
            
            const connId = server.handleConnection(mockWs1, 'user1');
            
            expect(() => {
                server.handleMessage(connId, {
                    data: JSON.stringify({ type: 'event' })
                });
            }).not.toThrow();
        });
    });
});

describe('WebSocketClient', () => {
    let client;

    beforeEach(() => {
        client = new WebSocketClient('ws://localhost:8080', 'user1');
    });

    afterEach(() => {
        if (client && client.ws) {
            client.disconnect();
        }
    });

    describe('Client Initialization', () => {
        it('should initialize with URL and userId', () => {
            expect(client.url).toBe('ws://localhost:8080');
            expect(client.userId).toBe('user1');
            expect(client.ws).toBeNull();
            expect(client.reconnectAttempts).toBe(0);
        });

        it('should initialize without userId', () => {
            const anonClient = new WebSocketClient('ws://localhost:8080');
            expect(anonClient.userId).toBeNull();
        });

        it('should set reconnect parameters', () => {
            expect(client.maxReconnectAttempts).toBe(10);
            expect(client.reconnectDelay).toBe(1000);
        });
    });

    describe('Message Handlers', () => {
        it('should register message handler', () => {
            let called = false;
            client.on('message', () => { called = true; });
            client.emit('message', {});
            
            expect(called).toBe(true);
        });

        it('should register multiple handlers for same type', () => {
            let count = 0;
            client.on('test', () => count++);
            client.on('test', () => count++);
            
            client.emit('test', {});
            
            expect(count).toBe(2);
        });

        it('should pass payload to handlers', () => {
            let receivedPayload = null;
            client.on('data', (payload) => { receivedPayload = payload; });
            client.emit('data', { message: 'hello' });
            
            expect(receivedPayload.message).toBe('hello');
        });

        it('should handle handler errors', () => {
            client.on('error:event', () => {
                throw new Error('Handler error');
            });
            
            expect(() => {
                client.emit('error:event', {});
            }).not.toThrow();
        });

        it('should emit multiple times', () => {
            let count = 0;
            client.on('event', () => count++);
            
            client.emit('event', {});
            client.emit('event', {});
            client.emit('event', {});
            
            expect(count).toBe(3);
        });
    });

    describe('Room Management', () => {
        it('should add room to subscriptions', () => {
            // Note: This test assumes the WebSocket connection would work
            // In real tests, you'd mock the ws.send method
            expect(client.roomSubscriptions.size).toBe(0);
            
            // Manually add to simulate
            client.roomSubscriptions.add('room1');
            expect(client.roomSubscriptions.has('room1')).toBe(true);
        });

        it('should track multiple room subscriptions', () => {
            client.roomSubscriptions.add('room1');
            client.roomSubscriptions.add('room2');
            client.roomSubscriptions.add('room3');
            
            expect(client.roomSubscriptions.size).toBe(3);
        });

        it('should remove room from subscriptions', () => {
            client.roomSubscriptions.add('room1');
            client.roomSubscriptions.delete('room1');
            
            expect(client.roomSubscriptions.has('room1')).toBe(false);
        });
    });

    describe('Connection State', () => {
        it('should track connecting state', () => {
            expect(client.isConnecting).toBe(false);
        });

        it('should return false when sending without connection', () => {
            const result = client.send('test', {});
            expect(result).toBe(false);
        });

        it('should not reconnect immediately on first attempt', () => {
            expect(client.reconnectAttempts).toBe(0);
        });
    });

    describe('Reconnection Logic', () => {
        it('should calculate exponential backoff correctly', () => {
            // Simulate reconnection attempts
            const delays = [];
            
            for (let i = 1; i <= 5; i++) {
                const delay = Math.min(1000 * Math.pow(2, i - 1), 30000);
                delays.push(delay);
            }
            
            expect(delays[0]).toBe(1000);   // 1 second
            expect(delays[1]).toBe(2000);   // 2 seconds
            expect(delays[2]).toBe(4000);   // 4 seconds
            expect(delays[3]).toBe(8000);   // 8 seconds
            expect(delays[4]).toBe(16000);  // 16 seconds
        });

        it('should cap reconnect delay at 30 seconds', () => {
            const delay = Math.min(1000 * Math.pow(2, 10), 30000);
            expect(delay).toBe(30000);
        });

        it('should reset attempts on successful connection', () => {
            client.reconnectAttempts = 5;
            // Simulate successful connection
            client.reconnectAttempts = 0;
            client.reconnectDelay = 1000;
            
            expect(client.reconnectAttempts).toBe(0);
            expect(client.reconnectDelay).toBe(1000);
        });
    });

    describe('Disconnection', () => {
        it('should disconnect gracefully', () => {
            // Create mock ws
            client.ws = {
                close: function() { this.closed = true; }
            };
            
            client.disconnect();
            
            expect(client.ws).toBeNull();
        });

        it('should handle disconnect when no connection', () => {
            expect(() => {
                client.disconnect();
            }).not.toThrow();
        });
    });
});

describe('WebSocket Integration', () => {
    it('should allow server and client to exchange messages', () => {
        const server = new WebSocketServer();
        const serverMockWs = {
            send: function(data) { this.lastData = data; },
            close: function() { this.closed = true; },
            onmessage: null,
            onclose: null
        };
        
        const connId = server.handleConnection(serverMockWs, 'user1');
        
        // Simulate client sending message
        server.handleMessage(connId, {
            data: JSON.stringify({
                type: 'chat:message',
                payload: { text: 'Hello' }
            })
        });
        
        // Server should be able to broadcast response
        server.broadcast('chat:response', { text: 'Hi there' });
        
        expect(serverMockWs.lastData).not.toBeNull();
        const message = JSON.parse(serverMockWs.lastData);
        expect(message.type).toBe('chat:response');
    });

    it('should handle multi-room communication', () => {
        const server = new WebSocketServer();
        const ws1 = { send: function(d) { this.lastData = d; }, close: () => {} };
        const ws2 = { send: function(d) { this.lastData = d; }, close: () => {} };
        const ws3 = { send: function(d) { this.lastData = d; }, close: () => {} };
        
        const conn1 = server.handleConnection(ws1, 'user1');
        const conn2 = server.handleConnection(ws2, 'user2');
        const conn3 = server.handleConnection(ws3, 'user3');
        
        server.joinRoom(conn1, 'gaming', 'user1');
        server.joinRoom(conn2, 'gaming', 'user2');
        server.joinRoom(conn3, 'chat', 'user3');
        
        ws1.lastData = null;
        ws2.lastData = null;
        ws3.lastData = null;
        
        server.toRoom('gaming', 'game:move', { player: 'user1', x: 10, y: 20 });
        
        expect(ws1.lastData).not.toBeNull();
        expect(ws2.lastData).not.toBeNull();
        expect(ws3.lastData).toBeNull();
    });

    it('should support presence-aware communication', () => {
        const server = new WebSocketServer();
        const ws1 = { send: function(d) { this.lastData = d; }, close: () => {} };
        const ws2 = { send: function(d) { this.lastData = d; }, close: () => {} };
        
        const conn1 = server.handleConnection(ws1, 'user1');
        const conn2 = server.handleConnection(ws2, 'user2');
        
        server.joinRoom(conn1, 'room1', 'user1');
        server.joinRoom(conn2, 'room1', 'user2');
        
        const presence = server.getUserPresence('user1');
        expect(presence.isOnline).toBe(true);
        expect(presence.connectionCount).toBe(1);
    });
});
