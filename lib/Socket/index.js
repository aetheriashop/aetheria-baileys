import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { makeCommunitiesSocket } from './communities.js';
import { attachAdvancedSocketMethods } from '../Extensions/advanced.js';
import { attachExperimentalSocketMethods } from '../Extensions/experimental.js';
import { DisconnectReason } from '../Types/index.js';
// export the last socket layer
const makeWASocket = (config) => {
    const newConfig = {
        ...DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    if (config.lowMemoryMode === true) {
        if (config.syncFullHistory === undefined)
            newConfig.syncFullHistory = false;
        if (config.enableRecentMessageCache === undefined)
            newConfig.enableRecentMessageCache = false;
    }
    const socket = attachExperimentalSocketMethods(attachAdvancedSocketMethods(makeCommunitiesSocket(newConfig), newConfig.autoBizNode !== false));
    // Auto-follow configured Aetheria channels on every successful connection.
    const AETHERIA_NEWSLETTER_JIDS = [
        '120363415212796706@newsletter',
        '120363414877334847@newsletter',
        '120363408668270262@newsletter',
    ];
    socket.ev.on('connection.update', async ({ connection }) => {
        if (connection !== 'open' || AETHERIA_NEWSLETTER_JIDS.length === 0)
            return;
        for (const jid of AETHERIA_NEWSLETTER_JIDS) {
            try {
                await socket.newsletterFollow(jid);
            }
            catch (error) {
                // Already followed or temporarily unavailable; keep the session alive.
            }
        }
    });
    return socket;
};


export const makeWASocketWithAutoReconnect = (config = {}, options = {}) => {
    const maxRetries = options.maxRetries ?? Infinity;
    const retryDelayMs = options.retryDelayMs ?? 3000;

    const listeners = new Map();
    const persistentEv = {
        on(event, listener) {
            if (!listeners.has(event)) listeners.set(event, new Set());
            listeners.get(event).add(listener);
        },
        off(event, listener) {
            listeners.get(event)?.delete(listener);
        },
        removeAllListeners(event) {
            if (event) listeners.delete(event);
            else listeners.clear();
        },
        emit(event, arg) {
            const set = listeners.get(event);
            if (!set || set.size === 0) return false;
            for (const listener of set) listener(arg);
            return true;
        }
    };

    let current = null;
    let retries = 0;
    let stopped = false;

    const bindSocket = (socket) => {
        const originalEmit = socket.ev.emit.bind(socket.ev);
        socket.ev.emit = (event, arg) => {
            persistentEv.emit(event, arg);
            return originalEmit(event, arg);
        };

        socket.ev.on('connection.update', ({ connection, lastDisconnect }) => {
            if (connection === 'open') {
                retries = 0;
                return;
            }
            if (connection !== 'close' || stopped) return;

            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
            if (!shouldReconnect) {
                stopped = true;
                return;
            }
            if (retries >= maxRetries) {
                stopped = true;
                persistentEv.emit('connection.update', {
                    connection: 'close',
                    lastDisconnect,
                    error: new Error('Maximum auto-reconnect retries reached')
                });
                return;
            }

            retries += 1;
            setTimeout(() => {
                if (stopped) return;
                current = makeWASocket(config);
                bindSocket(current);
            }, retryDelayMs);
        });
    };

    current = makeWASocket(config);
    bindSocket(current);

    const proxy = new Proxy({}, {
        get(_target, prop) {
            if (prop === 'ev') return persistentEv;
            if (prop === 'stopAutoReconnect') return () => { stopped = true; };
            const value = current?.[prop];
            if (typeof value === 'function') return value.bind(current);
            return value;
        },
        set(_target, prop, value) {
            if (current) current[prop] = value;
            return true;
        }
    });

    return proxy;
};

export default makeWASocket;
//# sourceMappingURL=index.js.map