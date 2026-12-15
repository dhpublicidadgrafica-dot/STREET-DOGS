import React, { useState } from 'react';
import { Check, Copy, Database } from 'lucide-react';
import { SUPABASE_SQL_SCHEMA } from '../utils/formatters';

interface SqlViewProps {
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export function SqlView({ onNotify }: SqlViewProps) {
  const [copiedSql, setCopiedSql] = useState(false);

  const handleCopySql = () => {
    navigator.clipboard?.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
    onNotify('Script SQL copiado al portapapeles.');
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#FACC15]">Base de datos en producción</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Esquema SQL para Supabase
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl">
            Crea las tablas <code className="font-mono text-zinc-200">public.configuracion</code> y{' '}
            <code className="font-mono text-zinc-200">public.turnos</code> en tu proyecto de Supabase para sincronizar turnos, surtimientos, nómina y cierres en la nube.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopySql}
          className="self-start sm:self-auto min-h-[44px] bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          {copiedSql ? (
            <>
              <Check className="w-4 h-4 stroke-[2.5]" />
              Copiado
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 stroke-[2.25]" />
              Copiar SQL
            </>
          )}
        </button>
      </div>

      <div className="bg-[#141418] border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between gap-2 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
            <Database className="w-4 h-4 text-[#FACC15]" />
            schema_streetdogs_supabase.sql
          </span>
          <span>PostgreSQL · Supabase SQL Editor</span>
        </div>

        <pre className="p-5 bg-[#0B0B0D] text-[#FACC15] overflow-x-auto text-xs leading-relaxed font-mono">
          {SUPABASE_SQL_SCHEMA}
        </pre>
      </div>
    </section>
  );
}
