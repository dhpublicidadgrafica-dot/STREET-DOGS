import React from 'react';
import { BadgeDollarSign, CheckCircle2 } from 'lucide-react';
import { PosSettings } from '../types/pos';
import { formatCOP } from '../utils/formatters';
import { CurrencyInput } from './Inputs';

interface PreciosViewProps {
  settings: PosSettings;
  settingsDraft: PosSettings;
  isSaving?: boolean;
  onChangeDraft: (next: PosSettings) => void;
  onSaveSettings: (e: React.FormEvent) => void;
}

export function PreciosView({
  settings,
  settingsDraft,
  isSaving = false,
  onChangeDraft,
  onSaveSettings,
}: PreciosViewProps) {
  const hasUnsavedChanges =
    settings.precioPerro !== settingsDraft.precioPerro ||
    settings.precioGaseosa !== settingsDraft.precioGaseosa ||
    settings.precioAdicionQueso !== settingsDraft.precioAdicionQueso ||
    settings.sueldoDiario !== settingsDraft.sueldoDiario;

  const comboCompleto =
    settingsDraft.precioPerro + settingsDraft.precioGaseosa + settingsDraft.precioAdicionQueso;
  const perrosParaCubrirNomina =
    settingsDraft.precioPerro > 0
      ? Math.ceil(settingsDraft.sueldoDiario / settingsDraft.precioPerro)
      : 0;

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#FACC15]">Tarifas STREET DOGS</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Precios y Sueldo Diario
        </h1>
        <p className="text-sm text-zinc-400">
          Configura los precios unitarios de venta en COP y el valor base de la nómina diaria del empleado.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={onSaveSettings}
          className="lg:col-span-7 bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-5">
            <CurrencyInput
              label="Precio Perrito Caliente"
              helper="Perro sencillo (se calcula automáticamente por salchicha vendida)."
              value={settingsDraft.precioPerro}
              onChange={(val) => onChangeDraft({ ...settingsDraft, precioPerro: val })}
              presets={[6000, 7000, 8000, 10000]}
            />

            <div className="pt-4 border-t border-zinc-800/80">
              <CurrencyInput
                label="Precio Gaseosa"
                helper="Valor de venta unitario por gaseosa vendida."
                value={settingsDraft.precioGaseosa}
                onChange={(val) => onChangeDraft({ ...settingsDraft, precioGaseosa: val })}
                presets={[2500, 3000, 3500, 4000]}
              />
            </div>

            <div className="pt-4 border-t border-zinc-800/80">
              <CurrencyInput
                label="Precio Adición de Queso"
                helper="Valor por cada porción adicional de queso independiente."
                value={settingsDraft.precioAdicionQueso}
                onChange={(val) => onChangeDraft({ ...settingsDraft, precioAdicionQueso: val })}
                presets={[1500, 2000, 2500, 3000]}
              />
            </div>

            <div className="pt-4 border-t border-zinc-800/80">
              <CurrencyInput
                label="Sueldo Diario Empleado / Nómina por día"
                helper="Valor base de nómina diaria que se descuenta de las ventas brutas para calcular las ventas netas."
                value={settingsDraft.sueldoDiario}
                onChange={(val) => onChangeDraft({ ...settingsDraft, sueldoDiario: val })}
                icon={BadgeDollarSign}
                accentColor="red"
                presets={[40000, 50000, 60000, 70000]}
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="w-full min-h-[50px] bg-[#FACC15] hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99] text-[#0B0B0D] font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-sm sm:text-base transition-all"
            >
              <CheckCircle2 className="w-5 h-5 stroke-[2.25]" />
              {isSaving
                ? 'Guardando en Supabase...'
                : hasUnsavedChanges
                ? 'Guardar cambios de precios y sueldo'
                : 'Guardar precios y sueldo'}
            </button>
          </div>
        </form>

        {/* Panel derecho: Vista previa de referencia operativa */}
        <aside className="lg:col-span-5 bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-white">Referencia rápida de tarifas</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Vista en vivo según los valores ingresados en el formulario.
            </p>
          </div>

          <div className="divide-y divide-zinc-800/80 text-sm">
            <div className="py-3 flex justify-between gap-2">
              <span className="text-zinc-400">Perro sencillo</span>
              <span className="font-mono tabular-nums font-bold text-white">
                {formatCOP(settingsDraft.precioPerro)}
              </span>
            </div>
            <div className="py-3 flex justify-between gap-2">
              <span className="text-zinc-400">Perro + Queso</span>
              <span className="font-mono tabular-nums font-bold text-white">
                {formatCOP(settingsDraft.precioPerro + settingsDraft.precioAdicionQueso)}
              </span>
            </div>
            <div className="py-3 flex justify-between gap-2">
              <span className="text-zinc-400">Perro + Gaseosa</span>
              <span className="font-mono tabular-nums font-bold text-white">
                {formatCOP(settingsDraft.precioPerro + settingsDraft.precioGaseosa)}
              </span>
            </div>
            <div className="py-3 flex justify-between gap-2">
              <span className="text-zinc-200 font-semibold">Combo completo (Perro + Queso + Gaseosa)</span>
              <span className="font-mono tabular-nums font-bold text-[#FACC15]">
                {formatCOP(comboCompleto)}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 space-y-1.5">
            <p className="text-xs text-zinc-400">Punto de equilibrio de nómina diaria</p>
            <p className="font-mono tabular-nums text-lg font-bold text-white">
              {perrosParaCubrirNomina} perros sencillos
            </p>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Equivalente en ventas brutas necesario para cubrir el sueldo diario de{' '}
              <span className="font-mono text-zinc-300">{formatCOP(settingsDraft.sueldoDiario)}</span>.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
