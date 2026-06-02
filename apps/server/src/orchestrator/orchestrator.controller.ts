import { Controller, Post, Body, Param, Get } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';

@Controller('orchestrator')
export class OrchestratorController {
  constructor(private readonly orchestratorService: OrchestratorService) {}

  @Post('start')
  async start(@Body('prompt') prompt: string) {
    return this.orchestratorService.startGeneration(prompt);
  }

  @Post(':projectId/answer')
  async answer(
    @Param('projectId') projectId: string,
    @Body('questionId') questionId: string,
    @Body('answer') answer: string,
  ) {
    return this.orchestratorService.submitAnswer(projectId, questionId, answer);
  }

  @Get(':projectId/status')
  async getStatus(@Param('projectId') projectId: string) {
    return this.orchestratorService.getStatus(projectId);
  }
}
