"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildProcessor = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const generator_service_1 = require("../generator/generator.service");
const supabase_service_1 = require("../supabase/supabase.service");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const child_process_1 = require("child_process");
let BuildProcessor = class BuildProcessor {
    generatorService;
    supabaseService;
    eventEmitter;
    constructor(generatorService, supabaseService, eventEmitter) {
        this.generatorService = generatorService;
        this.supabaseService = supabaseService;
        this.eventEmitter = eventEmitter;
    }
    async process(job) {
        const { projectId, spec } = job.data;
        const projectDir = path.join(process.cwd(), 'builds', projectId);
        console.log(`Starting build for project: ${projectId}`);
        try {
            if (!fs.existsSync(path.join(projectDir, 'pubspec.yaml'))) {
                console.log(`Creating fresh Flutter project in ${projectDir}`);
                fs.mkdirSync(projectDir, { recursive: true });
                (0, child_process_1.execSync)('flutter create --org com.apkmaker --project-name generated_app --platforms android .', {
                    cwd: projectDir,
                    stdio: 'ignore',
                });
            }
            await this.generatorService.generateProject(spec, projectDir);
            console.log(`Building real APK in release mode...`);
            (0, child_process_1.execSync)('flutter build apk --release', {
                cwd: projectDir,
                stdio: 'inherit',
            });
            const apkPath = path.join(projectDir, 'build/app/outputs/flutter-apk/app-release.apk');
            if (!fs.existsSync(apkPath)) {
                throw new Error('APK was not generated at the expected location');
            }
            console.log(`Uploading APK artifact to Supabase...`);
            const artifactUrl = await this.supabaseService.uploadArtifact(projectId, apkPath);
            console.log(`Build successful for project: ${projectId}. Artifact URL: ${artifactUrl}`);
            this.eventEmitter.emit('build.completed', { projectId, artifactUrl });
            return { artifactUrl };
        }
        catch (error) {
            console.error(`Build failed for project: ${projectId}`, error);
            this.eventEmitter.emit('build.failed', { projectId, error: error.message });
            throw error;
        }
    }
};
exports.BuildProcessor = BuildProcessor;
exports.BuildProcessor = BuildProcessor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generator_service_1.GeneratorService,
        supabase_service_1.SupabaseService,
        event_emitter_1.EventEmitter2])
], BuildProcessor);
//# sourceMappingURL=build.processor.js.map