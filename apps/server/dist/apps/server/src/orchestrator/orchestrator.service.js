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
exports.OrchestratorService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const ai_service_1 = require("../ai/ai.service");
const build_service_1 = require("../build/build.service");
let OrchestratorService = class OrchestratorService {
    aiService;
    buildService;
    constructor(aiService, buildService) {
        this.aiService = aiService;
        this.buildService = buildService;
    }
    projects = new Map();
    handleBuildCompleted(payload) {
        this.updateProjectStatus(payload.projectId, 'READY', payload.artifactUrl);
    }
    handleBuildFailed(payload) {
        this.updateProjectStatus(payload.projectId, 'FAILED');
    }
    async startGeneration(prompt) {
        const analysis = await this.aiService.analyzePrompt(prompt);
        const questions = await this.aiService.generateQuestions(prompt, analysis.missingInfo);
        const projectId = Math.random().toString(36).substring(7);
        this.projects.set(projectId, { prompt, questions, answers: {}, status: 'IDLE' });
        if (questions.length === 0) {
            setImmediate(async () => {
                try {
                    this.updateProjectStatus(projectId, 'BUILDING');
                    const spec = await this.aiService.generateSpec(prompt, {});
                    this.projects.set(projectId, { prompt, questions, answers: {}, status: 'BUILDING', spec });
                    await this.buildService.queueBuild(projectId, spec);
                }
                catch (e) {
                    console.error('Failed to start build immediately:', e);
                    this.updateProjectStatus(projectId, 'FAILED');
                }
            });
        }
        return { projectId, questions };
    }
    async submitAnswer(projectId, questionId, answer) {
        const project = this.projects.get(projectId);
        if (!project)
            throw new Error('Project not found');
        project.answers[questionId] = answer;
        const answeredCount = Object.keys(project.answers).length;
        if (answeredCount < project.questions.length) {
            return {
                completed: false,
                nextQuestion: project.questions[answeredCount],
            };
        }
        const spec = await this.aiService.generateSpec(project.prompt, project.answers);
        this.projects.set(projectId, { ...project, status: 'BUILDING', spec });
        await this.buildService.queueBuild(projectId, spec);
        return { completed: true, spec };
    }
    updateProjectStatus(projectId, status, artifactUrl) {
        const project = this.projects.get(projectId);
        if (project) {
            this.projects.set(projectId, { ...project, status, artifactUrl: artifactUrl || project.artifactUrl });
        }
    }
    async getStatus(projectId) {
        const project = this.projects.get(projectId);
        if (!project)
            return { status: 'NOT_FOUND' };
        return {
            status: project.status || 'IDLE',
            spec: project.spec,
            artifactUrl: project.artifactUrl || null
        };
    }
};
exports.OrchestratorService = OrchestratorService;
__decorate([
    (0, event_emitter_1.OnEvent)('build.completed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrchestratorService.prototype, "handleBuildCompleted", null);
__decorate([
    (0, event_emitter_1.OnEvent)('build.failed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrchestratorService.prototype, "handleBuildFailed", null);
exports.OrchestratorService = OrchestratorService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ai_service_1.AIService,
        build_service_1.BuildService])
], OrchestratorService);
//# sourceMappingURL=orchestrator.service.js.map