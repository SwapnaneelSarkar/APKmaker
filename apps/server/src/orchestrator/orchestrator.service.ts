import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AIService, MCQQuestion } from '../ai/ai.service';
import { BuildService } from '../build/build.service';
import { AppSpec } from 'shared';

@Injectable()
export class OrchestratorService {
  constructor(
    private readonly aiService: AIService,
    private readonly buildService: BuildService,
  ) {}

  private projects: Map<string, { 
    prompt: string; 
    questions: MCQQuestion[]; 
    answers: Record<string, string>;
    status?: string;
    spec?: AppSpec;
    artifactUrl?: string;
  }> = new Map();

  @OnEvent('build.completed')
  handleBuildCompleted(payload: { projectId: string; artifactUrl: string }) {
    this.updateProjectStatus(payload.projectId, 'READY', payload.artifactUrl);
  }

  @OnEvent('build.failed')
  handleBuildFailed(payload: { projectId: string; error: string }) {
    this.updateProjectStatus(payload.projectId, 'FAILED');
  }

  async startGeneration(prompt: string): Promise<{ projectId: string; questions: MCQQuestion[] }> {
    const analysis = await this.aiService.analyzePrompt(prompt);
    const questions = await this.aiService.generateQuestions(prompt, analysis.missingInfo);
    const projectId = Math.random().toString(36).substring(7);
    
    this.projects.set(projectId, { prompt, questions, answers: {}, status: 'IDLE' });
    
    if (questions.length === 0) {
      // Start build immediately if no clarification is needed
      setImmediate(async () => {
        try {
          this.updateProjectStatus(projectId, 'BUILDING');
          const spec = await this.aiService.generateSpec(prompt, {});
          this.projects.set(projectId, { prompt, questions, answers: {}, status: 'BUILDING', spec });
          await this.buildService.queueBuild(projectId, spec);
        } catch (e) {
          console.error('Failed to start build immediately:', e);
          this.updateProjectStatus(projectId, 'FAILED');
        }
      });
    }
    
    return { projectId, questions };
  }

  async submitAnswer(projectId: string, questionId: string, answer: string): Promise<{ completed: boolean; nextQuestion?: MCQQuestion; spec?: AppSpec }> {
    const project = this.projects.get(projectId);
    if (!project) throw new Error('Project not found');

    project.answers[questionId] = answer;

    const answeredCount = Object.keys(project.answers).length;
    if (answeredCount < project.questions.length) {
      return {
        completed: false,
        nextQuestion: project.questions[answeredCount],
      };
    }

    // All questions answered, generate spec
    const spec = await this.aiService.generateSpec(project.prompt, project.answers);
    
    // Update internal project state
    this.projects.set(projectId, { ...project, status: 'BUILDING', spec });

    // Start build process
    await this.buildService.queueBuild(projectId, spec);
    
    return { completed: true, spec };
  }

  updateProjectStatus(projectId: string, status: string, artifactUrl?: string) {
    const project = this.projects.get(projectId);
    if (project) {
      this.projects.set(projectId, { ...project, status, artifactUrl: artifactUrl || project.artifactUrl });
    }
  }

  async getStatus(projectId: string) {
    const project = this.projects.get(projectId);
    if (!project) return { status: 'NOT_FOUND' };

    // In a real app, you'd check the Build table in the DB
    // For this prototype, we'll simulate the status based on internal state
    return {
      status: project.status || 'IDLE',
      spec: project.spec,
      artifactUrl: project.artifactUrl || null
    };
  }
}
