import { Module, Provider } from '@nestjs/common';
import { BullModule, getQueueToken } from '@nestjs/bullmq';
import { BuildService } from './build.service';
import { BuildProcessor } from './build.processor';
import { BuildWorker } from './build.worker';
import { GeneratorModule } from '../generator/generator.module';
import { SupabaseModule } from '../supabase/supabase.module';

const imports: any[] = [GeneratorModule, SupabaseModule];
const providers: Provider[] = [BuildService, BuildProcessor];

if (process.env.REDIS_AVAILABLE !== 'false') {
  imports.push(
    BullModule.registerQueue({
      name: 'build',
    }),
  );
  providers.push(BuildWorker);
} else {
  providers.push({
    provide: getQueueToken('build'),
    useFactory: (buildProcessor: BuildProcessor) => ({
      add: async (name: string, data: any) => {
        console.log(`[Mock Queue] Job added to '${name}' queue:`, data);
        // Process asynchronously to simulate background queue job execution
        setImmediate(async () => {
          try {
            await buildProcessor.process({ data } as any);
          } catch (err) {
            console.error('[Mock Queue] Error processing job:', err);
          }
        });
        return { id: `mock_job_${Math.random().toString(36).substring(7)}` };
      },
    }),
    inject: [BuildProcessor],
  });
}

@Module({
  imports,
  providers,
  exports: [BuildService],
})
export class BuildModule {}
