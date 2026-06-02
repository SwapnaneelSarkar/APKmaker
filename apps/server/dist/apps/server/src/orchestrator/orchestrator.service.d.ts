import { AIService, MCQQuestion } from '../ai/ai.service';
import { BuildService } from '../build/build.service';
import { AppSpec } from "shared";
export declare class OrchestratorService {
    private readonly aiService;
    private readonly buildService;
    constructor(aiService: AIService, buildService: BuildService);
    private projects;
    handleBuildCompleted(payload: {
        projectId: string;
        artifactUrl: string;
    }): void;
    handleBuildFailed(payload: {
        projectId: string;
        error: string;
    }): void;
    startGeneration(prompt: string): Promise<{
        projectId: string;
        questions: MCQQuestion[];
    }>;
    submitAnswer(projectId: string, questionId: string, answer: string): Promise<{
        completed: boolean;
        nextQuestion?: MCQQuestion;
        spec?: AppSpec;
    }>;
    updateProjectStatus(projectId: string, status: string, artifactUrl?: string): void;
    getStatus(projectId: string): Promise<{
        status: string;
        spec?: undefined;
        artifactUrl?: undefined;
    } | {
        status: string;
        spec: AppSpec | undefined;
        artifactUrl: string | null;
    }>;
}
