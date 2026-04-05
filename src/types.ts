export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // Index of options
  explanation?: string;
  level: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng';
}

export interface Student {
  name: string;
  className: string;
}

export interface ExamResult {
  student: Student;
  score: number;
  totalQuestions: number;
  answers: {
    questionId: number;
    selectedOption: number | null;
    isCorrect: boolean;
  }[];
  startTime: string;
  endTime: string;
}
