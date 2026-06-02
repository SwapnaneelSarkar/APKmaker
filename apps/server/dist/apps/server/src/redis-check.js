"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const child_process_1 = require("child_process");
const host = process.env.REDIS_HOST || 'localhost';
const port = process.env.REDIS_PORT || '6379';
try {
    (0, child_process_1.execSync)(`nc -z -w 1 ${host} ${port}`, { stdio: 'ignore' });
    process.env.REDIS_AVAILABLE = 'true';
}
catch (e) {
    process.env.REDIS_AVAILABLE = 'false';
    console.warn('⚠️ Redis is not running. BullMQ queues will be disabled and builds will run synchronously.');
}
//# sourceMappingURL=redis-check.js.map