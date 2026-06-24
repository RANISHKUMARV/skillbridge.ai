import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Clock, AlertTriangle, CheckCircle, ChevronLeft, ChevronRight, Play } from 'lucide-react';

const AptitudeQuiz = () => {
  const { user } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // questionId -> selectedIndex
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds
  const [timerActive, setTimerActive] = useState(false);

  // Result state
  const [quizResult, setQuizResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await axios.get('/api/aptitude/questions');
        setQuestions(res.data);
      } catch (err) {
        console.error('Error fetching questions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  // Timer Effect
  useEffect(() => {
    let interval = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      setTimerActive(false);
      // Auto submit when time runs out!
      handleSubmitQuiz(true);
    }

    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const handleStartQuiz = () => {
    setQuizStarted(true);
    setTimerActive(true);
    setTimeLeft(15 * 60); // 15 mins
    setSelectedAnswers({});
    setCurrentIdx(0);
    setQuizResult(null);
  };

  const handleSelectAnswer = (optionIdx) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questions[currentIdx]._id]: optionIdx
    });
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmitQuiz = async (isAutoSubmit = false) => {
    setTimerActive(false);
    setSubmitting(true);

    const formattedAnswers = Object.keys(selectedAnswers).map(qId => ({
      questionId: qId,
      selectedIndex: selectedAnswers[qId]
    }));

    // If auto submitting due to timeout, make sure unselected are sent as -1
    if (isAutoSubmit) {
      questions.forEach(q => {
        if (selectedAnswers[q._id] === undefined) {
          formattedAnswers.push({ questionId: q._id, selectedIndex: -1 });
        }
      });
    }

    try {
      const res = await axios.post('/api/aptitude/submit', {
        answers: formattedAnswers
      });
      setQuizResult(res.data.attempt);
    } catch (err) {
      console.error('Submit error:', err);
      alert('Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  // Render Result Screen
  if (quizResult) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="glass-card p-8 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500 bg-opacity-20 flex items-center justify-center text-emerald-400 mx-auto">
            <CheckCircle className="w-10 h-10" />
          </div>
          
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">Quiz Evaluation Completed</h1>
            <p className="text-slate-400 text-sm mt-1">Review your sectional score averages below</p>
          </div>

          {/* Core score output */}
          <div className="bg-[#0B1329] bg-opacity-50 p-4 rounded-xl border border-darkbg-border border-opacity-35 max-w-sm mx-auto">
            <span className="text-slate-400 text-xs uppercase tracking-wider block">Overall Aptitude Score</span>
            <span className="text-5xl font-extrabold text-brand-light block mt-1">{quizResult.overallScore}%</span>
          </div>

          {/* Section categories list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto text-left pt-4">
            {Object.keys(quizResult.categoryScores).map(cat => (
              <div key={cat} className="p-3 bg-slate-900 bg-opacity-40 border border-darkbg-border border-opacity-20 rounded-lg">
                <div className="text-xs text-slate-400 font-semibold">{cat}</div>
                <div className="text-lg font-bold text-white mt-0.5">{quizResult.categoryScores[cat]}%</div>
              </div>
            ))}
          </div>

          <div className="pt-6">
            <button
              onClick={handleStartQuiz}
              className="bg-brand hover:bg-brand-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-brand-glow"
            >
              Retake Assessment Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Quiz Taking Screen
  if (quizStarted) {
    const q = questions[currentIdx];
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Header timer card */}
        <div className="flex justify-between items-center bg-[#1C2541] px-5 py-3.5 rounded-xl border border-darkbg-border border-opacity-30">
          <div className="flex items-center space-x-2 text-xs text-slate-300 font-medium">
            <BookOpen className="w-4 h-4 text-brand-light" />
            <span>Question {currentIdx + 1} of {questions.length}</span>
            <span className="bg-slate-900 px-2 py-0.5 rounded text-[10px] text-slate-400">{q?.category}</span>
          </div>

          <div className="flex items-center space-x-1.5 bg-rose-600 bg-opacity-20 border border-rose-600 border-opacity-35 px-3 py-1 rounded text-rose-300 font-mono text-sm font-bold">
            <Clock className="w-4 h-4" />
            <span>{formatTime(timeLeft)}</span>
          </div>
        </div>

        {/* Question Panel */}
        {q && (
          <div className="glass-card p-6 md:p-8">
            <p className="text-md md:text-lg text-slate-100 font-medium mb-8 leading-relaxed">
              {q.text}
            </p>
            
            <div className="space-y-3">
              {q.options.map((opt, oIdx) => {
                const isSelected = selectedAnswers[q._id] === oIdx;
                return (
                  <button
                    key={oIdx}
                    onClick={() => handleSelectAnswer(oIdx)}
                    className={`w-full text-left px-5 py-4 rounded-xl border text-sm font-medium transition-all ${
                      isSelected 
                        ? 'bg-brand bg-opacity-25 border-brand text-brand-light shadow-brand-glow'
                        : 'bg-[#0B1329] bg-opacity-40 border-darkbg-border border-opacity-25 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    <span className="inline-block w-6 h-6 rounded-full bg-slate-900 border border-darkbg-border border-opacity-45 text-center leading-6 text-xs text-slate-400 font-bold mr-3">
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className="flex items-center space-x-1 bg-[#1C2541] hover:bg-slate-800 text-slate-200 px-4 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-40 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {currentIdx === questions.length - 1 ? (
            <button
              onClick={() => handleSubmitQuiz(false)}
              disabled={submitting}
              className="bg-brand hover:bg-brand-dark text-white px-6 py-2.5 rounded-lg text-sm font-bold transition-all shadow-brand-glow"
            >
              {submitting ? 'Evaluating...' : 'Finish & Submit'}
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex items-center space-x-1 bg-brand hover:bg-brand-dark text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-brand-glow"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Render Start Screen
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="glass-card p-8 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-brand bg-opacity-20 flex items-center justify-center text-brand-light mx-auto">
          <BookOpen className="w-8 h-8" />
        </div>
        
        <div>
          <h1 className="text-2xl font-extrabold text-white">Quantitative & Reasoning Aptitude Test</h1>
          <p className="text-slate-400 text-xs mt-1">Timed online diagnostic examination covering quantitative, logical, verbal, and data segment graphs.</p>
        </div>

        <div className="bg-[#0B1329] bg-opacity-50 p-4 rounded-xl border border-darkbg-border border-opacity-20 text-xs text-left text-slate-300 space-y-2.5 max-w-sm mx-auto">
          <div className="flex justify-between">
            <span className="text-slate-400">Total Questions:</span>
            <span className="font-semibold text-white">{questions.length} Questions</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Time Limit:</span>
            <span className="font-semibold text-white">15 Minutes</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Section Categories:</span>
            <span className="font-semibold text-white text-right">Quant, Logic, Verbal, Data</span>
          </div>
        </div>

        {questions.length === 0 ? (
          <p className="text-xs text-rose-300 font-semibold">No questions found in database. Seed quiz bank first.</p>
        ) : (
          <div className="pt-4">
            <button
              onClick={handleStartQuiz}
              className="flex items-center space-x-2 bg-brand hover:bg-brand-dark text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-brand-glow mx-auto"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Begin Assessment</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AptitudeQuiz;
