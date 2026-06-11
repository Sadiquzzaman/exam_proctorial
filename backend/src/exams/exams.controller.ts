import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ExamsService } from './exams.service';
import { CreateExamDto } from './dto/create-exam.dto';

@Controller('api')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Get('health')
  health() {
    return { ok: true, service: 'exam-proctoring-demo' };
  }

  @Post('exams')
  createExam(@Body() dto: CreateExamDto) {
    return this.examsService.createExam(dto);
  }

  @Get('exams/:examId')
  getExam(@Param('examId') examId: string) {
    return this.examsService.getExam(examId);
  }

  @Get('exams/:examId/sessions')
  getExamSessions(@Param('examId') examId: string) {
    return this.examsService.getExamSessions(examId);
  }
}
