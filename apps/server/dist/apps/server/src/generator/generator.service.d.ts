import { AppSpec } from "shared";
export declare class GeneratorService {
    private templatesPath;
    generateProject(spec: AppSpec, outputPath: string): Promise<void>;
    private generateScreen;
    private loadTemplate;
    private writeFile;
}
