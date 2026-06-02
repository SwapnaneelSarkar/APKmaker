"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const orchestrator_module_1 = require("./orchestrator/orchestrator.module");
const generator_module_1 = require("./generator/generator.module");
const build_module_1 = require("./build/build.module");
const imports = [
    config_1.ConfigModule.forRoot({ isGlobal: true }),
    event_emitter_1.EventEmitterModule.forRoot(),
    orchestrator_module_1.OrchestratorModule,
    generator_module_1.GeneratorModule,
    build_module_1.BuildModule,
];
if (process.env.REDIS_AVAILABLE !== 'false') {
    imports.push(bullmq_1.BullModule.forRootAsync({
        imports: [config_1.ConfigModule],
        useFactory: async (configService) => ({
            connection: {
                host: configService.get('REDIS_HOST', 'localhost'),
                port: parseInt(configService.get('REDIS_PORT', '6379'), 10),
                maxRetriesPerRequest: null,
            },
        }),
        inject: [config_1.ConfigService],
    }));
}
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports,
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map