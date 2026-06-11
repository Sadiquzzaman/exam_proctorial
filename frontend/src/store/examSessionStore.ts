import { create } from 'zustand';

interface ExamSessionStore {
  studentName: string;
  stream: MediaStream | null;
  setSession: (studentName: string, stream: MediaStream) => void;
  clearSession: () => void;
}

export const useExamSessionStore = create<ExamSessionStore>((set, get) => ({
  studentName: '',
  stream: null,
  setSession: (studentName, stream) => set({ studentName, stream }),
  clearSession: () => {
    get().stream?.getTracks().forEach((track) => track.stop());
    set({ studentName: '', stream: null });
  },
}));
