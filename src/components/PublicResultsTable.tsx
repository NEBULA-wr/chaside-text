import React, { useState, useEffect } from 'react';
import { getSupabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { Search, Loader2, Award, Briefcase, MousePointer2 } from 'lucide-react';
import { BRANCH_NAMES, BRANCH_DETAILS } from '../data/testData';

interface PublicResult {
  id: number;
  created_at: string;
  nombre: string;
  apellido: string;
  curso: string;
  seccion: string;
  primary_areas: string[];
}

export default function PublicResultsTable() {
  const [results, setResults] = useState<PublicResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchPublicResults = async () => {
      try {
        const supabase = getSupabase();
        const { data, error } = await supabase
          .from('test_results')
          .select('id, created_at, nombre, apellido, curso, seccion, primary_areas')
          .eq('approved', true) // ONLY APPROVED
          .order('created_at', { ascending: false });

        if (error) throw error;
        setResults(data || []);
      } catch (err) {
        console.error('Error fetching public results:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPublicResults();
  }, []);

  const filteredResults = results.filter((r) => 
    `${r.nombre} ${r.apellido}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.curso.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.seccion.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-display font-bold text-slate-900">Tabla de Resultados</h1>
        <p className="text-slate-500 italic">Resultados oficiales del Test Vocacional CHASIDE</p>
      </div>

      <div className="max-w-2xl mx-auto relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all shadow-sm"
          placeholder="Busca por estudiante, curso o sección..."
        />
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin mb-4" size={40} />
          <p className="font-medium">Cargando resultados públicos...</p>
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 italic text-slate-400">
          No hay resultados públicos todavía.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {filteredResults.map((row) => (
            <motion.div 
              key={row.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group"
            >
              <div className="p-1 sm:p-2 bg-slate-50 border-b border-slate-100 flex justify-between items-center px-6">
                <span className="text-[10px] font-mono text-slate-400">ID: {row.id} / {new Date(row.created_at).toLocaleDateString()}</span>
                <div className="flex gap-2">
                   <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-md text-[10px] font-bold uppercase">Curso: {row.curso}</span>
                   <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-md text-[10px] font-bold uppercase">Sec: {row.seccion}</span>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="md:w-1/3 text-center md:text-left">
                    <h3 className="text-3xl font-display font-black text-slate-900 capitalize mb-2">
                      {row.nombre} {row.apellido}
                    </h3>
                    <div className="flex justify-center md:justify-start">
                       <Award size={40} className="text-blue-500 opacity-20" />
                    </div>
                  </div>

                  <div className="md:w-2/3 space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                      {row.primary_areas.map((areaCode) => (
                        <div key={areaCode} className="space-y-4 bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                          <div className="flex items-center gap-3 text-blue-700 font-bold text-xl">
                            <Briefcase size={22} className="shrink-0" />
                            <span>Área {areaCode}: {BRANCH_NAMES[areaCode]}</span>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                <MousePointer2 size={12} /> Intereses
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {BRANCH_DETAILS[areaCode]?.intereses.map(int => (
                                  <span key={int} className="text-xs bg-white border border-slate-200 text-slate-600 px-3 py-1 rounded-xl shadow-sm">{int}</span>
                                ))}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                <Award size={12} /> Aptitudes
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {BRANCH_DETAILS[areaCode]?.aptitudes.map(apt => (
                                  <span key={apt} className="text-xs bg-white border border-slate-200 text-slate-600 px-3 py-1 rounded-xl shadow-sm">{apt}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
