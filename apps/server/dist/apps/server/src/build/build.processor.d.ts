import { EventEmitter2 } from '@nestjs/event-emitter';
import { GeneratorService } from '../generator/generator.service';
import { SupabaseService } from '../supabase/supabase.service';
import { AppSpec } from "shared";
export declare class BuildProcessor {
    private readonly generatorService;
    private readonly supabaseService;
    private readonly eventEmitter;
    constructor(generatorService: GeneratorService, supabaseService: SupabaseService, eventEmitter: EventEmitter2);
    process(job: {
        data: {
            projectId: string;
            spec: AppSpec;
        };
    }): Promise<any>;
}
