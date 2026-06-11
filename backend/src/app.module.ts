import { Module } from '@nestjs/common';
import { ExamsModule } from './exams/exams.module';
import { ProctoringModule } from './proctoring/proctoring.module';

@Module({
  imports: [ExamsModule, ProctoringModule],
})
export class AppModule {}
