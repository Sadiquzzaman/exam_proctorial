import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ExamStoreService } from '../exams/exam-store.service';

interface JoinExamPayload {
  examId: string;
  studentName?: string;
  role?: 'student' | 'monitor';
}

interface FlagReportPayload {
  examId: string;
  type: string;
  message: string;
  points: number;
}

interface ExamSubmitPayload {
  examId: string;
  studentName: string;
  answers: Record<string, string>;
  totalFlagPoints: number;
}

const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

@WebSocketGateway({
  cors: {
    origin: clientOrigin,
    methods: ['GET', 'POST'],
  },
})
export class ProctoringGateway implements OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly examStore: ExamStoreService) {}

  @SubscribeMessage('exam:join')
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinExamPayload,
  ) {
    const { examId, studentName, role } = payload ?? {};

    if (!examId || !this.examStore.getExam(examId)) {
      client.emit('exam:error', { message: 'Exam not found.' });
      return;
    }

    void client.join(examId);

    if (role === 'monitor') {
      client.emit('monitor:state', {
        sessions: this.examStore.getExamSessions(examId),
      });
      return;
    }

    if (!studentName) {
      client.emit('exam:error', { message: 'Student name is required.' });
      return;
    }

    const session = this.examStore.upsertStudentSession(
      examId,
      client.id,
      studentName,
    );

    this.server.to(examId).emit('session:joined', session);
    client.emit('session:ready', session);
  }

  @SubscribeMessage('flag:report')
  handleFlagReport(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: FlagReportPayload,
  ) {
    const { examId, type, message, points } = payload ?? {};
    if (!examId || !type || !message || typeof points !== 'number') {
      return;
    }

    const result = this.examStore.recordFlag(examId, client.id, {
      type,
      message,
      points,
    });

    if (!result) {
      return;
    }

    this.server.to(examId).emit('flag:update', {
      session: result.session,
      flag: result.flag,
    });
  }

  @SubscribeMessage('exam:submit')
  handleExamSubmit(@MessageBody() payload: ExamSubmitPayload) {
    const { examId, studentName, answers, totalFlagPoints } = payload ?? {};
    if (!examId || !studentName) {
      return;
    }

    this.server.to(examId).emit('exam:submitted', {
      studentName,
      answers,
      totalFlagPoints,
      submittedAt: new Date().toISOString(),
    });
  }

  handleDisconnect(client: Socket) {
    for (const room of client.rooms) {
      if (room === client.id) {
        continue;
      }

      this.examStore.removeStudentSession(room, client.id);
      this.server.to(room).emit('session:left', { socketId: client.id });
    }
  }
}
