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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildWorker = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const build_processor_1 = require("./build.processor");
let BuildWorker = class BuildWorker extends bullmq_1.WorkerHost {
    buildProcessor;
    constructor(buildProcessor) {
        super();
        this.buildProcessor = buildProcessor;
    }
    async process(job) {
        return this.buildProcessor.process(job);
    }
};
exports.BuildWorker = BuildWorker;
exports.BuildWorker = BuildWorker = __decorate([
    (0, bullmq_1.Processor)('build'),
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [build_processor_1.BuildProcessor])
], BuildWorker);
//# sourceMappingURL=build.worker.js.map