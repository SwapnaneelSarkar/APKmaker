import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OrchestratorModule } from './orchestrator/orchestrator.module';
import { GeneratorModule } from './generator/generator.module';
import { BuildModule } from './build/build.module';

const imports: any[] = [
  ConfigModule.forRoot({ isGlobal: true }),
  EventEmitterModule.forRoot(),
  OrchestratorModule,
  GeneratorModule,
  BuildModule,
];

if (process.env.REDIS_AVAILABLE !== 'false') {
  imports.push(
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: parseInt(configService.get('REDIS_PORT', '6379'), 10),
          maxRetriesPerRequest: null,
        },
      }),
      inject: [ConfigService],
    }),
  );
}

@Module({
  imports,
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
