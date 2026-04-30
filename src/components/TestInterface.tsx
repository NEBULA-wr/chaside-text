import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QUESTIONS, Question } from '../data/testData';
import { Check, X, ShieldAlert, Send } from 'lucide-react';
import { cn } from '../lib/utils';

interface TestInterfaceProps {
  onComplete: (answers: Record<number, boolean>) => void;
}

export default function TestInterface({ onComplete }: TestInterfaceProps) {
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleToggle = (id: number, value: boolean) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  const progress = Math.round((Object.keys(answers).length / QUESTIONS.length) * 100);
  const isFinished = Object.keys(answers).length === QUESTIONS.length;

  const handleSubmit = async () => {
    if (isFinished) {
      setIsSubmitting(true);
      try {
        await onComplete(answers);
      } catch (error) {
        console.error("Submission failed", error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const fillRandomly = () => {
    const randomAnswers: Record<number, boolean> = {};
    QUESTIONS.forEach(q => {
      randomAnswers[q.id] = Math.random() > 0.7; // 30% "Sí"
    });
    setAnswers(randomAnswers);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Sticky Header with Progress */}
      <div className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur-md py-4 border-b border-slate-200 -mx-4 px-4 sm:mx-0 sm:rounded-b-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-display font-semibold">Progreso del Test</h2>
            <span className="text-sm font-mono text-blue-600 font-bold">{progress}%</span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-blue-600 transition-all duration-300"
            />
          </div>
        </div>
        
        <button
          onClick={fillRandomly}
          className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-all whitespace-nowrap self-end sm:self-center"
        >
          Prueba (Aleatorio)
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 bg-slate-50 border-b border-slate-200">
          <h3 className="font-display font-bold text-lg">Instrucciones</h3>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            Lee atentamente cada pregunta y contesta <span className="font-bold text-slate-800">Sí</span> o <span className="font-bold text-slate-800">No</span>. 
            No omitas ninguna respuesta. Piensa en el tipo de profesión o en la actitud que implica cada una.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {QUESTIONS.map((q) => (
            <div key={q.id} className="p-6 hover:bg-slate-50/50 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex gap-4 items-start">
                  <span className="text-sm font-mono font-bold text-slate-400 mt-1">{q.id.toString().padStart(2, '0')}</span>
                  <p className="text-slate-800 font-medium leading-normal">{q.text}</p>
                </div>
                
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleToggle(q.id, true)}
                    className={cn(
                      "flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all border",
                      answers[q.id] === true 
                        ? "bg-green-600 text-white border-green-600 shadow-lg shadow-green-200" 
                        : "bg-white text-slate-600 border-slate-200 hover:border-green-300 hover:text-green-600"
                    )}
                  >
                    {answers[q.id] === true && <Check size={14} />}
                    Sí
                  </button>
                  <button
                    onClick={() => handleToggle(q.id, false)}
                    className={cn(
                      "flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all border",
                      answers[q.id] === false 
                        ? "bg-red-600 text-white border-red-600 shadow-lg shadow-red-200" 
                        : "bg-white text-slate-600 border-slate-200 hover:border-red-300 hover:text-red-600"
                    )}
                  >
                    {answers[q.id] === false && <Check size={14} />}
                    No
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center pb-12">
        <button
          onClick={handleSubmit}
          disabled={!isFinished || isSubmitting}
          className={cn(
            "flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-lg transition-all",
            isFinished && !isSubmitting
              ? "bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-200"
              : "bg-slate-200 text-slate-400 cursor-not-allowed"
          )}
        >
          {isSubmitting ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
            />
          ) : (
            <>
              <Send size={20} />
              Finalizar y Guardar
            </>
          )}
        </button>
      </div>

      {!isFinished && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20">
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-2 bg-slate-900/90 backdrop-blur text-white px-6 py-3 rounded-full border border-white/10 shadow-2xl"
          >
            <ShieldAlert size={18} className="text-yellow-400" />
            <span className="text-sm">Faltan {QUESTIONS.length - Object.keys(answers).length} preguntas por responder</span>
          </motion.div>
        </div>
      )}
    </div>
  );
}
