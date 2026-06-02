import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { AppSpec } from 'shared';
import { BuildProcessor } from './build.processor';

@Injectable()
export class BuildService {
  constructor(
    @InjectQueue('build') private buildQueue: Queue,
    private readonly buildProcessor: BuildProcessor,
  ) {}

  async queueBuild(projectId: string, spec: AppSpec) {
    try {
      await this.buildQueue.add('compile', {
        projectId,
        spec,
      });
    } catch (error) {
      console.warn('Redis not available, running build synchronously for demo...');
      // Fallback to synchronous execution for demo if Redis is missing
      this.buildProcessor.process({ data: { projectId, spec } } as any);
    }
  }
}
