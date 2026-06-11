import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Exam } from '../common/types';
import { ExamStoreService } from './exam-store.service';
import { CreateExamDto } from './dto/create-exam.dto';

@Injectable()
export class ExamsService {
  constructor(private readonly examStore: ExamStoreService) {}

  createExam(dto: CreateExamDto): Exam {
    if (!dto.title || !Array.isArray(dto.questions) || dto.questions.length === 0) {
      throw new BadRequestException(
        'Exam title and at least one question are required.',
      );
    }

    return this.examStore.createExam(
      dto.title,
      dto.questions,
      dto.durationMinutes ?? 30,
      dto.allowScreenShare ?? false,
      dto.screenShareDisqualifySeconds ?? 15,
    );
  }

  getExam(examId: string): Exam {
    const exam = this.examStore.getExam(examId);
    if (!exam) {
      throw new NotFoundException('Exam not found.');
    }

    return exam;
  }

  getExamSessions(examId: string) {
    this.getExam(examId);
    return this.examStore.getExamSessions(examId);
  }
}
