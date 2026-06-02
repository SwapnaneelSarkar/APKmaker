import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { BuildProcessor } from './build.processor';
import { AppSpec } from "shared";
export declare class BuildWorker extends WorkerHost {
    private readonly buildProcessor;
    constructor(buildProcessor: BuildProcessor);
    process(job: Job<{
        projectId: string;
        spec: AppSpec;
    }>): Promise<any>;
}
