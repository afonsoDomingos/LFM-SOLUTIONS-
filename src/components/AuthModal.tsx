import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck } from 'lucide-react';
import { apiUrl } from '../lib/api';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthSuccess: (user: { name: string; email: string; role: 'admin' | 'buyer' }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erro ao autenticar');
      } else {
        onAuthSuccess(data.user);
        onClose();
      }
    } catch {
      setError('Sem ligação ao servidor. Verifique se o backend está ativo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {mode === 'login' ? 'Entrar na LFM Solutions' : 'Criar Conta Importador'}
              </h3>
              <p className="text-[11px] text-slate-500">
                Acesso para Compradores & Administradores
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome completo ou Empresa"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#059669]"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (ex: admin@lfmsolutions.co.mz)"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#059669]"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#059669]"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm transition cursor-pointer disabled:opacity-50"
          >
            {loading ? 'A verificar...' : mode === 'login' ? 'Entrar' : 'Criar Conta'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
          {mode === 'login' ? (
            <>
              Ainda não tem conta?{' '}
              <button
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="text-[#059669] font-bold hover:underline cursor-pointer"
              >
                Registar-se
              </button>
            </>
          ) : (
            <>
              Já tem conta?{' '}
              <button
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="text-[#059669] font-bold hover:underline cursor-pointer"
              >
                Iniciar Sessão
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
