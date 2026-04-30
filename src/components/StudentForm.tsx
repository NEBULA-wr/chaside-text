import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GraduationCap, ArrowRight } from 'lucide-react';

interface StudentFormProps {
  onComplete: (data: StudentData) => void;
}

export interface StudentData {
  nombre: string;
  apellido: string;
  curso: string;
  seccion: string;
}

export default function StudentForm({ onComplete }: StudentFormProps) {
  const [formData, setFormData] = useState<StudentData>({
    nombre: '',
    apellido: '',
    curso: '',
    seccion: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isComplete = Object.values(formData).every(val => typeof val === 'string' && val.trim() !== '');
    if (isComplete) {
      onComplete(formData);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-600 rounded-lg text-white">
          <GraduationCap size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">Test CHASIDE</h1>
          <p className="text-sm text-slate-500">Orientación Vocacional</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Nombre</label>
            <input
              required
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="Ej. Juan"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Apellido</label>
            <input
              required
              type="text"
              value={formData.apellido}
              onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="Ej. Perez"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Curso</label>
            <input
              required
              type="text"
              value={formData.curso}
              onChange={(e) => setFormData({ ...formData, curso: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="Ej. 6to"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Sección</label>
            <input
              required
              type="text"
              value={formData.seccion}
              onChange={(e) => setFormData({ ...formData, seccion: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="Ej. A"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all group lg:mt-4"
        >
          Comenzar Test
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </form>
    </motion.div>
  );
}
