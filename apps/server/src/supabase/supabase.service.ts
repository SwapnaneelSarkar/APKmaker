import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as fs from 'fs';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseKey = this.configService.get<string>('SUPABASE_KEY');

    if (supabaseUrl && supabaseKey) {
      this.supabase = createClient(supabaseUrl, supabaseKey);
    }
  }

  async uploadArtifact(projectId: string, filePath: string): Promise<string> {
    if (!this.supabase) {
      console.warn('Supabase not configured, skipping upload');
      return `local://${filePath}`;
    }

    const fileBuffer = fs.readFileSync(filePath);
    const fileName = `artifacts/${projectId}/app-release.apk`;

    const { data, error } = await this.supabase.storage
      .from('apks')
      .upload(fileName, fileBuffer, {
        contentType: 'application/vnd.android.package-archive',
        upsert: true,
      });

    if (error) {
      throw new Error(`Failed to upload artifact: ${error.message}`);
    }

    const { data: urlData } = this.supabase.storage
      .from('apks')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  }
}
