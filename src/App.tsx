/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Send, 
  FileText, 
  LogOut,
  User,
  Users,
  AlertCircle,
  Download,
  Printer
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { QUESTION_BANK } from './data/questions';
import { Question, Student, ExamResult } from './types';
import { cn, shuffleArray, formatTime } from './lib/utils';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// --- Configuration ---
const EXAM_TIME_SECONDS = 20 * 60; // 20 minutes
const CLASSES = ['10A5', '10A6', '10A7'];
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbwolTKYU_DIvmAMPd7UZah5LdVXfiGAtpFXuqX42mEkZf7ckTQz9lVMDZFqVECqAWpItg/exec'; // User should provide their Apps Script URL here

// --- Components ---

export default function App() {
  const [view, setView] = useState<'login' | 'quiz' | 'result'>('login');
  const [student, setStudent] = useState<Student | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(EXAM_TIME_SECONDS);
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Check if student has already done the exam
  useEffect(() => {
    // Restrictions removed as per user request
  }, []);

  const handleStartExam = async (selectedStudent: Student) => {
    setIsChecking(true);
    setError(null);

    try {
      // Check if student exists in Google Sheets
      const checkUrl = `${GOOGLE_SHEET_URL}?action=check&name=${encodeURIComponent(selectedStudent.name)}&className=${encodeURIComponent(selectedStudent.className)}`;
      const response = await fetch(checkUrl);
      const result = await response.text();

      if (result.trim() === 'exists') {
        setError('Mỗi học sinh chỉ được phép làm 1 lần');
        setIsChecking(false);
        return;
      }
    } catch (err) {
      console.error('Error checking status:', err);
    } finally {
      setIsChecking(false);
    }

    setStudent(selectedStudent);
    // Shuffle questions and their options
    const shuffledQuestions = shuffleArray(QUESTION_BANK).map(q => ({
      ...q,
      options: shuffleArray(q.options) // This is tricky because correctAnswer index changes
    }));
    
    // Correct way to shuffle options while keeping track of the correct answer
    const processedQuestions = shuffleArray(QUESTION_BANK).map(q => {
      const originalCorrectAnswer = q.options[q.correctAnswer];
      const shuffledOptions = shuffleArray(q.options);
      const newCorrectAnswerIndex = shuffledOptions.indexOf(originalCorrectAnswer);
      return {
        ...q,
        options: shuffledOptions,
        correctAnswer: newCorrectAnswerIndex
      };
    });

    setQuestions(processedQuestions);
    setStartTime(new Date().toLocaleString('vi-VN'));
    setView('quiz');
    setTimeLeft(EXAM_TIME_SECONDS);
    setError(null);
  };

  useEffect(() => {
    if (view === 'quiz' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleFinishExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [view, timeLeft]);

  const handleFinishExam = async () => {
    const finalEndTime = new Date().toLocaleString('vi-VN');
    setEndTime(finalEndTime);
    setView('result');
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleSelectOption = (optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [questions[currentQuestionIndex].id]: optionIndex
    }));
  };

  const calculateScore = () => {
    let correctCount = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });
    return (correctCount / questions.length) * 10;
  };

  const submitToGoogleSheets = async () => {
    if (!GOOGLE_SHEET_URL) {
      alert('Chưa cấu hình URL Google Sheets. Vui lòng liên hệ giáo viên.');
      return;
    }

    setIsSubmitting(true);
    const score = calculateScore();
    
    // Chuẩn bị dữ liệu chi tiết từng câu dưới dạng chuỗi văn bản
    const detailsString = questions.map((q, idx) => {
      const selectedIdx = answers[q.id];
      const studentAnswer = selectedIdx !== undefined ? q.options[selectedIdx] : "Chưa trả lời";
      return `Câu ${idx + 1}: ${q.question} : ${studentAnswer}`;
    }).join('\n'); // Sử dụng xuống dòng để dễ đọc trong 1 ô Google Sheets

    const correctCount = questions.filter(q => answers[q.id] === q.correctAnswer).length;
    const data = {
      studentName: student?.name,
      className: student?.className,
      score: score.toFixed(2),
      correctCount: `${correctCount}/${questions.length}`,
      startTime,
      endTime,
      details: detailsString
    };

    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        cache: 'no-cache',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(data)
      });
      alert('Nộp bài thành công! Hệ thống sẽ quay lại màn hình đăng nhập.');
      window.location.reload(); // Quay lại màn hình đăng nhập
    } catch (err) {
      console.error(err);
      alert('Có lỗi khi kết nối với hệ thống. Vui lòng chụp màn hình kết quả để minh chứng.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const exportPDF = async () => {
    const element = document.getElementById('result-report');
    if (!element) return;
    
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`KetQua_${student?.className}_${student?.name}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <AnimatePresence mode="wait">
        {view === 'login' && (
          <LoginView key="login" onStart={handleStartExam} error={error} isChecking={isChecking} />
        )}

        {view === 'quiz' && (
          <QuizView 
            key="quiz"
            questions={questions}
            currentIdx={currentQuestionIndex}
            setCurrentIdx={setCurrentQuestionIndex}
            answers={answers}
            onSelect={handleSelectOption}
            timeLeft={timeLeft}
            onFinish={handleFinishExam}
            student={student!}
          />
        )}

        {view === 'result' && (
          <ResultView 
            key="result"
            student={student!}
            questions={questions}
            answers={answers}
            score={calculateScore()}
            startTime={startTime}
            endTime={endTime}
            onExport={exportPDF}
            onSubmit={submitToGoogleSheets}
            isSubmitting={isSubmitting}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-Views ---

import { ALL_STUDENTS } from './data/students';

function LoginView({ 
  onStart, 
  error,
  isChecking
}: { 
  onStart: (s: Student) => void, 
  error: string | null,
  isChecking: boolean,
  key?: string
}) {
  const [className, setClassName] = useState('');
  const [name, setName] = useState('');

  const availableStudents = className ? ALL_STUDENTS[className] || [] : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (className && name && !isChecking) {
      onStart({ className, name });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col items-center justify-center min-h-screen p-4"
    >
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-8 text-center text-white">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4">
            <GraduationCap size={40} />
          </div>
          <h1 className="text-2xl font-bold uppercase tracking-tight">Kiểm tra thường xuyên</h1>
          <p className="text-blue-100 mt-1 font-medium">Môn: Tin học lớp 10 - Học kỳ II</p>
          <div className="mt-4 inline-block px-4 py-1 bg-white/10 rounded-full text-sm font-semibold">
            Thời gian: 20 phút | 20 câu hỏi
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-start gap-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Lớp học</label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <select 
                value={className}
                onChange={(e) => {
                  setClassName(e.target.value);
                  setName(''); // Reset name when class changes
                }}
                required
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none appearance-none"
              >
                <option value="">-- Chọn lớp học --</option>
                {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Học sinh</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <select 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={!className || isChecking}
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none appearance-none disabled:opacity-50"
              >
                <option value="">-- Chọn tên học sinh --</option>
                {availableStudents.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <button 
            type="submit"
            disabled={!className || !name || isChecking}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:shadow-none cursor-pointer"
          >
            {isChecking ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ĐANG KIỂM TRA...
              </>
            ) : (
              <>
                VÀO LÀM BÀI
                <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}

function QuizView({ 
  questions, 
  currentIdx, 
  setCurrentIdx, 
  answers, 
  onSelect, 
  timeLeft, 
  onFinish,
  student
}: { 
  questions: Question[], 
  currentIdx: number, 
  setCurrentIdx: (i: number) => void,
  answers: Record<number, number>,
  onSelect: (i: number) => void,
  timeLeft: number,
  onFinish: () => void | Promise<void>,
  student: Student,
  key?: string
}) {
  const currentQuestion = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;

  const [showConfirm, setShowConfirm] = useState(false);
  const unansweredCount = questions.length - Object.keys(answers).length;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Confirmation Modal */}
      <ConfirmModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={() => {
          setShowConfirm(false);
          onFinish();
        }}
        unansweredCount={unansweredCount}
      />

      {/* Header Mobile */}
      <div className="lg:hidden col-span-1 flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm sticky top-4 z-10">
        <div className="flex items-center gap-2 text-blue-600 font-bold">
          <Clock size={20} />
          <span className={cn(timeLeft < 60 ? "text-red-500 animate-pulse" : "")}>
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="h-1.5 w-full bg-slate-100">
            <motion.div 
              className="h-full bg-blue-500" 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
            />
          </div>
          
          <div className="p-6 md:p-10">
            <div className="flex items-center gap-3 mb-6">
              <span className={cn(
                "px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider",
                currentQuestion.level === 'Nhận biết' ? "bg-blue-100 text-blue-600" :
                currentQuestion.level === 'Thông hiểu' ? "bg-blue-100 text-blue-600" :
                "bg-red-100 text-red-600"
              )}>
                {currentQuestion.level}
              </span>
              <span className="text-slate-400 font-bold text-sm">Câu {currentIdx + 1}</span>
            </div>

            <h2 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed mb-10">
              {currentQuestion.question}
            </h2>

            <div className="space-y-4">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = answers[currentQuestion.id] === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => onSelect(idx)}
                    className={cn(
                      "w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center gap-4 group cursor-pointer",
                      isSelected 
                        ? "border-blue-500 bg-blue-50 ring-4 ring-blue-50" 
                        : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 transition-colors",
                      isSelected ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                    )}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className={cn(
                      "text-lg font-medium",
                      isSelected ? "text-blue-700" : "text-slate-600"
                    )}>
                      {option}
                    </span>
                    {isSelected && <CheckCircle2 className="ml-auto text-blue-500" size={24} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 p-6 flex items-center justify-between border-t border-slate-100">
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(currentIdx - 1)}
              className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-200 disabled:opacity-30 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              Quay lại
            </button>
            <div className="flex gap-3">
              {currentIdx < questions.length - 1 && (
                <button
                  onClick={() => setCurrentIdx(currentIdx + 1)}
                  className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center gap-2 cursor-pointer"
                >
                  Câu tiếp theo
                  <ChevronRight size={20} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="lg:col-span-4 space-y-6">
        {/* Timer Desktop */}
        <div className="hidden lg:block bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center">
          <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Thời gian còn lại</div>
          <div className={cn(
            "text-4xl font-black tracking-tighter tabular-nums",
            timeLeft < 60 ? "text-red-500 animate-pulse" : "text-slate-800"
          )}>
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Question Grid */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800">Danh sách câu hỏi</h3>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{questions.length} câu</span>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {questions.map((q, idx) => {
              const isAnswered = answers[q.id] !== undefined;
              const isCurrent = currentIdx === idx;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={cn(
                    "aspect-square rounded-xl flex items-center justify-center font-bold text-sm transition-all border-2 cursor-pointer",
                    isCurrent ? "border-blue-500 bg-blue-50 text-blue-600 scale-110 z-10" :
                    isAnswered ? "border-blue-100 bg-blue-500 text-white" :
                    "border-slate-100 bg-white text-slate-400 hover:border-slate-200"
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          
          <div className="mt-8 space-y-4 pt-6 border-t border-slate-50">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                <div className="w-4 h-4 rounded bg-blue-500" />
                <span>Đã trả lời</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                <div className="w-4 h-4 rounded border-2 border-slate-100" />
                <span>Chưa trả lời</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                <div className="w-4 h-4 rounded border-2 border-blue-500 bg-blue-50" />
                <span>Đang làm</span>
              </div>
            </div>

            <button
              onClick={() => setShowConfirm(true)}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-100"
            >
              <Send size={18} />
              Nộp bài ngay
            </button>
          </div>
        </div>

        {/* Student Info */}
        <div className="bg-blue-600 p-6 rounded-3xl text-white shadow-lg shadow-blue-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <User size={24} />
            </div>
            <div>
              <div className="text-xs font-bold text-blue-200 uppercase tracking-wider">Học sinh</div>
              <div className="font-bold text-lg truncate max-w-[180px]">{student.name}</div>
              <div className="text-xs font-medium text-blue-100">Lớp: {student.className}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  unansweredCount 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  onConfirm: () => void,
  unansweredCount: number
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="bg-blue-500 p-8 text-center text-white">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4">
            <AlertCircle size={40} />
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Xác nhận nộp bài</h2>
        </div>
        
        <div className="p-8 text-center">
          <p className="text-slate-600 text-lg font-medium mb-2">
            {unansweredCount > 0 
              ? `Bạn còn ${unansweredCount} câu chưa trả lời.` 
              : 'Bạn đã hoàn thành tất cả các câu hỏi.'}
          </p>
          <p className="text-slate-500 mb-8">
            Bạn có chắc chắn muốn kết thúc bài thi và xem kết quả ngay bây giờ không?
          </p>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={onClose}
              className="py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-bold transition-all cursor-pointer"
            >
              LÀM TIẾP
            </button>
            <button
              onClick={onConfirm}
              className="py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-lg shadow-blue-100 transition-all cursor-pointer"
            >
              NỘP BÀI
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ResultView({ 
  student, 
  questions, 
  answers, 
  score, 
  startTime, 
  endTime,
  onExport,
  onSubmit,
  isSubmitting
}: { 
  student: Student, 
  questions: Question[], 
  answers: Record<number, number>,
  score: number,
  startTime: string,
  endTime: string,
  onExport: () => void | Promise<void>,
  onSubmit: () => void | Promise<void>,
  isSubmitting: boolean,
  key?: string
}) {
  const correctCount = questions.filter(q => answers[q.id] === q.correctAnswer).length;

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg p-10 md:p-14 text-center relative overflow-hidden"
      >
        <div className="flex justify-center mb-8">
          <div className="w-24 h-24 bg-blue-50 rounded-[2rem] flex items-center justify-center text-blue-500">
            <CheckCircle2 size={56} strokeWidth={1.5} />
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight mb-2">Xác nhận kết quả</h1>
        <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mb-10">
          {student.name} • {student.className}
        </p>

        <div className="grid grid-cols-2 gap-6 mb-10">
          <div className="bg-blue-50/50 border border-blue-100 rounded-[2.5rem] p-8 flex flex-col items-center justify-center">
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Điểm số</span>
            <span className="text-5xl font-black text-blue-600 leading-none">{score.toFixed(1)}</span>
          </div>
          <div className="bg-slate-50/50 border border-slate-100 rounded-[2.5rem] p-8 flex flex-col items-center justify-center">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Câu đúng</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-slate-700">{correctCount}</span>
              <span className="text-xl font-bold text-slate-300">/{questions.length}</span>
            </div>
          </div>
        </div>

        <button
          onClick={onSubmit}
          disabled={isSubmitting}
          className={cn(
            "w-full py-6 bg-blue-600 text-white rounded-[1.5rem] font-black text-xl uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-3 cursor-pointer",
            isSubmitting && "opacity-70 cursor-not-allowed"
          )}
        >
          {isSubmitting ? (
            <>
              <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              Đang nộp bài...
            </>
          ) : (
            "Nộp bài lên hệ thống"
          )}
        </button>
        
        {/* Hidden Report for PDF Export (Keep for background functionality if needed, but not visible) */}
        <div id="result-report" className="hidden p-10 bg-white text-slate-900">
          <div className="text-center border-b-2 border-slate-200 pb-6 mb-8">
            <div className="text-center border-b-2 border-slate-200 pb-6 mb-8">
              <h1 className="text-2xl font-bold uppercase">Kết quả bài kiểm tra thường xuyên</h1>
              <p className="text-lg font-medium">Môn: Tin học lớp 10 - Học kỳ II</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <p><strong>Học sinh:</strong> {student.name}</p>
            <p><strong>Lớp:</strong> {student.className}</p>
            <p><strong>Điểm số:</strong> {score.toFixed(1)} / 10</p>
            <p><strong>Số câu đúng:</strong> {correctCount} / {questions.length}</p>
            <p><strong>Thời gian bắt đầu:</strong> {startTime}</p>
            <p><strong>Thời gian kết thúc:</strong> {endTime}</p>
          </div>

          <h3 className="font-bold text-lg mb-4 border-b pb-2">Chi tiết bài làm:</h3>
          <div className="space-y-6">
            {questions.map((q, idx) => {
              const selected = answers[q.id];
              const isCorrect = selected === q.correctAnswer;
              return (
                <div key={q.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                  <p className="font-bold mb-2">Câu {idx + 1}: {q.question}</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className={cn(
                        "p-2 rounded border",
                        oIdx === q.correctAnswer ? "bg-blue-100 border-blue-300 text-blue-800 font-bold" :
                        oIdx === selected && !isCorrect ? "bg-red-100 border-red-300 text-red-800" :
                        "bg-white border-slate-200"
                      )}>
                        {String.fromCharCode(65 + oIdx)}. {opt}
                        {oIdx === selected && <span className="ml-2 font-bold">(Bạn chọn)</span>}
                        {oIdx === q.correctAnswer && <span className="ml-2 font-bold">(Đáp án đúng)</span>}
                      </div>
                    ))}
                  </div>
                  {q.explanation && (
                    <p className="mt-2 text-xs text-slate-500 italic">Giải thích: {q.explanation}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
