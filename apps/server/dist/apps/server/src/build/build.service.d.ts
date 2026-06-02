import { Queue } from 'bullmq';
import { AppSpec } from "shared";
import { BuildProcessor } from './build.processor';
export declare class BuildService {
    private buildQueue;
    private readonly buildProcessor;
    constructor(buildQueue: Queue, buildProcessor: BuildProcessor);
    queueBuild(projectId: string, spec: AppSpec): Promise<void>;
}
