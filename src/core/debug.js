/**
 * Stands in for the engine's own Debug class, which the published engine does not export.
 */
const seen = new Set();

const once = (method, message, args) => {
    if (!seen.has(message)) {
        seen.add(message);
        Debug[method](message, ...args);
    }
};

const Debug = {
    assert(condition, ...args) {
        if (!condition) {
            console.error('ASSERT FAILED:', ...args);
        }
    },
    call(callback) {
        callback();
    },
    warn(...args) {
        console.warn(...args);
    },
    warnOnce(message, ...args) {
        once('warn', message, args);
    },
    error(...args) {
        console.error(...args);
    }
};

export { Debug };
