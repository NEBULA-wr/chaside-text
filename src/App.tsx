import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import StudentForm, { StudentData } from './components/StudentForm';
import TestInterface from './components/TestInterface';
import AdminDashboard from './components/AdminDashboard';
import PublicResultsTable from './components/PublicResultsTable';
import { SCORING_MAP } from './data/testData';
import { getSupabase } from './lib/supabase';
import { UserLock, CheckCircle2, GraduationCap } from 'lucide-react';

type View = 'form' | 'test' | 'done' | 'admin' | 'public';

export default function App() {
  const [view, setView] = useState<View>('form');
  const [student, setStudent] = useState<StudentData | null>(null);

  const calculateResults = async (answers: Record<number, boolean>) => {
    if (!student) return;

    const scores: Record<string, number> = { C: 0, H: 0, A: 0, S: 0, I: 0, D: 0, E: 0 };
    
    Object.keys(SCORING_MAP.interests).forEach((key) => {
      const interestsIndices = SCORING_MAP.interests[key as keyof typeof SCORING_MAP.interests];
      const aptitudesIndices = SCORING_MAP.aptitudes[key as keyof typeof SCORING_MAP.aptitudes];
      
      interestsIndices.forEach(idx => { if (answers[idx]) scores[key]++; });
      aptitudesIndices.forEach(idx => { if (answers[idx]) scores[key]++; });
    });

    const sortedAreas = Object.entries(scores)
      .sort(([, a], [, b]) => b - a)
      .filter(([_, score]) => score > 0);
    
    const topScore = sortedAreas[0]?.[1] || 0;
    const primaryAreas = sortedAreas
      .filter(([_, score]) => score === topScore || (topScore > 0 && score >= topScore - 1))
      .map(([area]) => area)
      .slice(0, 2);

    try {
      const supabase = getSupabase();
      const { error } = await supabase
        .from('test_results')
        .insert({
          nombre: student.nombre,
          apellido: student.apellido,
          curso: student.curso,
          seccion: student.seccion,
          scores: { total: scores },
          primary_areas: primaryAreas,
          answers: answers,
          approved: false
        });

      if (error) {
        console.error('Error saving to database:', error);
        alert('Error al guardar el test: ' + error.message + '\n\n¿Creaste la tabla en Supabase?');
        throw error;
      }
      setView('done');
    } catch (err: any) {
      console.error('Database reachable:', err);
      alert('Error: ' + (err.message || 'No se pudo conectar con Supabase. Revisa tus credenciales y si la tabla existe.'));
      throw err;
    }
  };

  return (
    <div className="min-h-screen font-sans">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('form')}>
            <GraduationCap className="text-blue-600" size={28} />
            <span className="font-display font-bold text-xl tracking-tight hidden sm:inline-block">CHASIDE</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView(view === 'public' ? 'form' : 'public')}
              className="px-4 py-2 text-slate-600 hover:text-blue-600 text-sm font-bold transition-all"
            >
              Ver Resultados
            </button>
            <button 
              onClick={() => setView(view === 'admin' ? 'form' : 'admin')}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-sm font-bold transition-all"
            >
              <UserLock size={16} />
              Admin
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {view === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="text-center mb-12">
                <h1 className="text-4xl font-display font-bold text-slate-900 mb-3">Descubre tu Vocación</h1>
                <p className="text-slate-500 max-w-lg mx-auto">Completa tus datos para iniciar el test de orientación vocacional CHASIDE.</p>
              </div>
              <StudentForm onComplete={(data) => {
                setStudent(data);
                setView('test');
              }} />
            </motion.div>
          )}

          {view === 'test' && (
            <motion.div
              key="test"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <TestInterface onComplete={calculateResults} />
            </motion.div>
          )}

          {view === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto text-center bg-white p-12 rounded-3xl shadow-xl border border-slate-100"
            >
              <div className="flex justify-center mb-6 text-green-500">
                <CheckCircle2 size={64} />
              </div>
              <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">¡Test Finalizado!</h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                Tus respuestas han sido enviadas correctamente. 
                Los resultados serán analizados por el departamento correspondiente.
              </p>
              <button
                onClick={() => {
                  setStudent(null);
                  setView('form');
                }}
                className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all"
              >
                Volver al Inicio
              </button>
            </motion.div>
          )}

          {view === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <AdminDashboard onBack={() => setView('form')} />
            </motion.div>
          )}

          {view === 'public' && (
            <motion.div
              key="public"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <PublicResultsTable />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-12 border-t border-slate-100 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} Orientación Vocacional CHASIDE</p>
      </footer>
    </div>
  );
}
