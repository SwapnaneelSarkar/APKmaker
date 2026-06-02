"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildModule = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const build_service_1 = require("./build.service");
const build_processor_1 = require("./build.processor");
const build_worker_1 = require("./build.worker");
const generator_module_1 = require("../generator/generator.module");
const supabase_module_1 = require("../supabase/supabase.module");
const imports = [generator_module_1.GeneratorModule, supabase_module_1.SupabaseModule];
const providers = [build_service_1.BuildService, build_processor_1.BuildProcessor];
if (process.env.REDIS_AVAILABLE !== 'false') {
    imports.push(bullmq_1.BullModule.registerQueue({
        name: 'build',
    }));
    providers.push(build_worker_1.BuildWorker);
}
else {
    providers.push({
        provide: (0, bullmq_1.getQueueToken)('build'),
        useFactory: (buildProcessor) => ({
            add: async (name, data) => {
                console.log(`[Mock Queue] Job added to '${name}' queue:`, data);
                setImmediate(async () => {
                    try {
                        await buildProcessor.process({ data });
                    }
                    catch (err) {
                        console.error('[Mock Queue] Error processing job:', err);
                    }
                });
                return { id: `mock_job_${Math.random().toString(36).substring(7)}` };
            },
        }),
        inject: [build_processor_1.BuildProcessor],
    });
}
let BuildModule = class BuildModule {
};
exports.BuildModule = BuildModule;
exports.BuildModule = BuildModule = __decorate([
    (0, common_1.Module)({
        imports,
        providers,
        exports: [build_service_1.BuildService],
    })
], BuildModule);
//# sourceMappingURL=build.module.js.map