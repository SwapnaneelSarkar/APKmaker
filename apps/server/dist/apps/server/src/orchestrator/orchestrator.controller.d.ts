import { OrchestratorService } from './orchestrator.service';
export declare class OrchestratorController {
    private readonly orchestratorService;
    constructor(orchestratorService: OrchestratorService);
    start(prompt: string): Promise<{
        projectId: string;
        questions: import("../ai/ai.service").MCQQuestion[];
    }>;
    answer(projectId: string, questionId: string, answer: string): Promise<{
        completed: boolean;
        nextQuestion?: import("../ai/ai.service").MCQQuestion;
        spec?: import("shared").AppSpec;
    }>;
    getStatus(projectId: string): Promise<{
        status: string;
        spec?: undefined;
        artifactUrl?: undefined;
    } | {
        status: string;
        spec: import("shared").AppSpec | undefined;
        artifactUrl: string | null;
    }>;
}
