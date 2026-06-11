import { Module } from '@nestjs/common';
import { ExamsModule } from '../exams/exams.module';
import { ProctoringGateway } from './proctoring.gateway';

@Module({
  imports: [ExamsModule],
  providers: [ProctoringGateway],
})
export class ProctoringModule {}
