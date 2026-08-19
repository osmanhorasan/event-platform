"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingMiddleware = void 0;
const common_1 = require("@nestjs/common");
let LoggingMiddleware = class LoggingMiddleware {
    use(req, res, next) {
        const start = Date.now();
        const { method, originalUrl } = req;
        const requestId = req['requestId'] || 'unknown';
        res.on('finish', () => {
            const duration = Date.now() - start;
            const status = res.statusCode;
            const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
            const userId = req.user?.id || null;
            const log = {
                timestamp: new Date().toISOString(),
                level,
                requestId,
                method,
                url: originalUrl,
                status,
                duration: `${duration}ms`,
                userId,
                ip: req.ip,
                userAgent: req.get('user-agent'),
            };
            if (level === 'error') {
                console.error(JSON.stringify(log));
            }
            else if (level === 'warn') {
                console.warn(JSON.stringify(log));
            }
            else {
                console.log(JSON.stringify(log));
            }
        });
        next();
    }
};
exports.LoggingMiddleware = LoggingMiddleware;
exports.LoggingMiddleware = LoggingMiddleware = __decorate([
    (0, common_1.Injectable)()
], LoggingMiddleware);
//# sourceMappingURL=logging.middleware.js.map