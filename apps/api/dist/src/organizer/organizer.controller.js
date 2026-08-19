"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizerController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const organizer_service_1 = require("./organizer.service");
let OrganizerController = class OrganizerController {
    organizerService;
    constructor(organizerService) {
        this.organizerService = organizerService;
    }
    getDashboard(req) {
        return this.organizerService.getDashboard(req.user.id);
    }
    getEvents(req, page, limit, status) {
        return this.organizerService.getEvents(req.user.id, {
            page: page ? parseInt(page, 10) : undefined,
            limit: limit ? parseInt(limit, 10) : undefined,
            status,
        });
    }
    getEventDetail(eventId, req) {
        return this.organizerService.getEventDetail(eventId, req.user.id);
    }
    getEventOrders(eventId, req, page, limit, status) {
        return this.organizerService.getEventOrders(eventId, req.user.id, {
            page: page ? parseInt(page, 10) : undefined,
            limit: limit ? parseInt(limit, 10) : undefined,
            status,
        });
    }
    getReports(req, startDate, endDate) {
        return this.organizerService.getReports(req.user.id, { startDate, endDate });
    }
};
exports.OrganizerController = OrganizerController;
__decorate([
    (0, common_1.Get)('dashboard'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrganizerController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('events'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], OrganizerController.prototype, "getEvents", null);
__decorate([
    (0, common_1.Get)('events/:eventId'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], OrganizerController.prototype, "getEventDetail", null);
__decorate([
    (0, common_1.Get)('events/:eventId/orders'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __param(4, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String]),
    __metadata("design:returntype", void 0)
], OrganizerController.prototype, "getEventOrders", null);
__decorate([
    (0, common_1.Get)('reports'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], OrganizerController.prototype, "getReports", null);
exports.OrganizerController = OrganizerController = __decorate([
    (0, common_1.Controller)('organizer'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('access-token'), roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ORGANIZER', 'ADMIN'),
    __metadata("design:paramtypes", [organizer_service_1.OrganizerService])
], OrganizerController);
//# sourceMappingURL=organizer.controller.js.map