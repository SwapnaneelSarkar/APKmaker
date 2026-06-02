import { AppSpec } from "shared";
import { ConfigService } from '@nestjs/config';
export interface MCQQuestion {
    id: string;
    question: string;
    options: string[];
}
export declare class AIService {
    private readonly configService;
    private readonly apiKey;
    constructor(configService: ConfigService);
    private callGroq;
    private cleanJsonText;
    private getFallbackQuestions;
    private getFallbackSpec;
    analyzePrompt(prompt: string): Promise<{
        intent: string;
        suggestedFeatures: string[];
        missingInfo: string[];
    }>;
    generateQuestions(prompt: string, missingInfo: string[]): Promise<MCQQuestion[]>;
    generateSpec(prompt: string, answers: Record<string, string>): Promise<AppSpec>;
}
