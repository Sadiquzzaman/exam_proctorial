import type { McqQuestion } from '../../common/types';

export class CreateExamDto {
  title!: string;
  questions!: McqQuestion[];
  durationMinutes?: number;
  allowScreenShare?: boolean;
  screenShareDisqualifySeconds?: number;
}
