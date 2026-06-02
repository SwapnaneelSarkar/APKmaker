import { Module } from '@nestjs/common';
import { OrchestratorController } from './orchestrator.controller';
import { OrchestratorService } from './orchestrator.service';
import { AIService } from '../ai/ai.service';
import { BuildModule } from '../build/build.module';

@Module({
  imports: [BuildModule],
  controllers: [OrchestratorController],
  providers: [OrchestratorService, AIService],
  exports: [OrchestratorService],
})
export class OrchestratorModule {}
