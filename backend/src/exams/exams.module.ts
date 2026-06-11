import { Module } from '@nestjs/common';
import { ExamStoreService } from './exam-store.service';
import { ExamsController } from './exams.controller';
import { ExamsService } from './exams.service';

@Module({
  controllers: [ExamsController],
  providers: [ExamStoreService, ExamsService],
  exports: [ExamStoreService],
})
export class ExamsModule {}
