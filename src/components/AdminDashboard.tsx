import React, { useState, useEffect } from 'react';
import { getSupabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Search, Loader2, Database, UserCog, ArrowLeft, CheckCircle2, Trash2 } from 'lucide-react';
import { BRANCH_NAMES } from '../data/testData';

interface TestResult {
  id: number;
  created_at: string;
  nombre: string;
  apellido: string;
  curso: string;
  seccion: string;
  primary_areas: string[];
  approved: boolean;
}

interface AdminDashboardProps {
  onBack: () => void;
}

export default function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [results, setResults] = useState<TestResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'approved'>('pending');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'rosalia' && password === '3214') {
      setIsAuthenticated(true);
      fetchResults();
    } else {
      setError('Credenciales incorrectas');
    }
  };

  const fetchResults = async () => {
    setIsLoading(true);
    setError('');
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('test_results')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setResults(data || []);
    } catch (err: any) {
      console.error('Error fetching results:', err);
      setError('No se pudieron cargar los datos: ' + (err.message || String(err)));
    } finally {
      setIsLoading(false);
    }
  };

  const approveTest = async (id: number) => {
    try {
      const supabase = getSupabase();
      const { error } = await supabase
        .from('test_results')
        .update({ approved: true })
        .eq('id', id);

      if (error) throw error;
      setResults(prev => prev.map(r => r.id === id ? { ...r, approved: true } : r));
    } catch (err: any) {
      alert('Error al aprobar: ' + (err.message || String(err)));
    }
  };

  const deleteResult = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este resultado permanentemente?')) return;
    
    try {
      const supabase = getSupabase();
      const { error } = await supabase
        .from('test_results')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setResults(prev => prev.filter(r => r.id !== id));
    } catch (err: any) {
      alert('Error al eliminar: ' + (err.message || String(err)));
    }
  };

  const filteredResults = results.filter((r) => 
    (activeTab === 'approved' ? !!r.approved : !r.approved) &&
    (`${r.nombre} ${r.apellido}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.curso.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.seccion.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-12">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-8"
        >
          <ArrowLeft size={18} />
          Volver al inicio
        </button>

        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="p-4 bg-slate-900 rounded-2xl text-white mb-4">
              <UserCog size={32} />
            </div>
            <h2 className="text-2xl font-display font-bold">Panel de Administración</h2>
            <p className="text-sm text-slate-500 mt-1">Ingresa tus credenciales</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Usuario</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 outline-none"
                placeholder="Nombre de usuario"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 outline-none"
                placeholder="\u2022\u2022\u2022\u2022"
              />
            </div>
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-all"
            >
              <LogIn size={18} />
              Acceder
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Resultados del Test</h1>
          <p className="text-slate-500">Gestión de orientaciones vocacionales</p>
        </div>
        <button 
          onClick={() => setIsAuthenticated(false)}
          className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors"
        >
          Cerrar Sesión
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Tests</p>
          <p className="text-3xl font-display font-bold mt-1">{results.length}</p>
        </div>
        <div className="md:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-full pl-12 pr-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all"
            placeholder="Buscar por nombre, curso o sección..."
          />
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
        <button 
          onClick={() => setActiveTab('pending')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'pending' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
        >
          Pendientes ({results.filter(r => !r.approved).length})
        </button>
        <button 
          onClick={() => setActiveTab('approved')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'approved' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
        >
          Aprobados ({results.filter(r => r.approved).length})
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-sm font-bold text-slate-700 uppercase">Estudiante</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-700 uppercase">Curso / Sec</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-700 uppercase">Áreas Predominantes</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-700 uppercase text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    <Loader2 className="animate-spin mx-auto mb-2" />
                    Cargando registros...
                  </td>
                </tr>
              ) : filteredResults.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    No se encontraron {activeTab === 'pending' ? 'tests pendientes' : 'tests aprobados'}
                  </td>
                </tr>
              ) : (
                filteredResults.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 capitalize">{row.nombre} {row.apellido}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{new Date(row.created_at).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold ring-1 ring-blue-200">
                        {row.curso} - {row.seccion}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        {row.primary_areas.map((area) => (
                          <span key={area} className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md text-[10px] font-bold uppercase ring-1 ring-slate-200">
                            {BRANCH_NAMES[area] || area}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-3">
                        {!row.approved ? (
                          <button 
                            onClick={() => approveTest(row.id)}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-green-100 transition-all"
                          >
                            Aceptar
                          </button>
                        ) : (
                          <span className="text-green-600 flex items-center gap-1 text-xs font-bold">
                            <CheckCircle2 size={14} />
                            Aprobado
                          </span>
                        )}
                        <button 
                          onClick={() => deleteResult(row.id)}
                          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Eliminar registro"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
