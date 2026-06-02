import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { GeneratorService } from '../generator/generator.service';
import { SupabaseService } from '../supabase/supabase.service';
import { AppSpec } from 'shared';
import * as path from 'path';
import * as fs from 'fs';
import { execSync } from 'child_process';

@Injectable()
export class BuildProcessor {
  constructor(
    private readonly generatorService: GeneratorService,
    private readonly supabaseService: SupabaseService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async process(job: { data: { projectId: string; spec: AppSpec } }): Promise<any> {
    const { projectId, spec } = job.data;
    const projectDir = path.join(process.cwd(), 'builds', projectId);

    console.log(`Starting build for project: ${projectId}`);

    try {
      // 1. Initialize Flutter project if it doesn't exist
      if (!fs.existsSync(path.join(projectDir, 'pubspec.yaml'))) {
        console.log(`Creating fresh Flutter project in ${projectDir}`);
        fs.mkdirSync(projectDir, { recursive: true });
        execSync('flutter create --org com.apkmaker --project-name generated_app --platforms android .', {
          cwd: projectDir,
          stdio: 'ignore', // ignore output to keep console clean, or we can use pipe/inherit
        });
      }

      // 2. Generate custom code (main.dart & pubspec.yaml)
      await this.generatorService.generateProject(spec, projectDir);

      // 3. Compile real APK
      console.log(`Building real APK in release mode...`);
      execSync('flutter build apk --release', {
        cwd: projectDir,
        stdio: 'inherit', // output progress to backend terminal
      });

      const apkPath = path.join(projectDir, 'build/app/outputs/flutter-apk/app-release.apk');
      if (!fs.existsSync(apkPath)) {
        throw new Error('APK was not generated at the expected location');
      }

      // 4. Upload artifact to Supabase
      console.log(`Uploading APK artifact to Supabase...`);
      const artifactUrl = await this.supabaseService.uploadArtifact(projectId, apkPath);
      
      console.log(`Build successful for project: ${projectId}. Artifact URL: ${artifactUrl}`);
      
      // Emit event for completion
      this.eventEmitter.emit('build.completed', { projectId, artifactUrl });

      return { artifactUrl };
    } catch (error) {
      console.error(`Build failed for project: ${projectId}`, error);
      this.eventEmitter.emit('build.failed', { projectId, error: error.message });
      throw error;
    }
  }
}
