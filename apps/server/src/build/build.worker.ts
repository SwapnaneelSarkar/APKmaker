import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { BuildProcessor } from './build.processor';
import { AppSpec } from 'shared';

@Processor('build')
@Injectable()
export class BuildWorker extends WorkerHost {
  constructor(private readonly buildProcessor: BuildProcessor) {
    super();
  }

  async process(job: Job<{ projectId: string; spec: AppSpec }>): Promise<any> {
    return this.buildProcessor.process(job);
  }
}
