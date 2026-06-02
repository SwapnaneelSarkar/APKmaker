import { ConfigService } from '@nestjs/config';
export declare class SupabaseService {
    private configService;
    private supabase;
    constructor(configService: ConfigService);
    uploadArtifact(projectId: string, filePath: string): Promise<string>;
}
