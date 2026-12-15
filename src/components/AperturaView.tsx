import React from 'react';
import {
  Calculator,
  Calendar,
  CheckCircle2,
  Lock,
  Trash2,
  User,
  Wallet,
} from 'lucide-react';
import {
  ActiveShift,
  InventoryTotals,
  OpenShiftFormState,
  PosSettings,
} from '../types/pos';
import { formatCOP } from '../utils/formatters';
import { CurrencyInput, StepperInput } from './Inputs';

interface AperturaViewProps {
  activeShift: ActiveShift | null;
  inventoryTotals: InventoryTotals | null;
  openForm: OpenShiftFormState;
  settings: PosSettings;
  onChangeOpenForm: (next: OpenShiftFormState) => void;
  onStartShift: (e: React.FormEvent) => void;
  onGoToCierre: () => void;
  onRequestCancelShift: () => void;
}

export function AperturaView({
  activeShift,
  inventoryTotals,
  openForm,
  settings,
  onChangeOpenForm,
  onStartShift,
  onGoToCierre,
  onRequestCancelShift,
}: AperturaViewProps) {
  if (activeShift && inventoryTotals) {
    return (
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#FACC15]">Turno en curso</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Apertura bloqueada por turno activo
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl">
            Actualmente hay una jornada abierta. Para abrir un nuevo turno primero debes cerrar o cancelar el turno vigente desde el módulo de cierre.
          </p>
        </div>

        <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Lock className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>{activeShift.fecha}</span>
                <span aria-hidden="true">·</span>
                <span>Base inicial {formatCOP(activeShift.baseInicial)}</span>
              </div>
              <h2 className="text-xl font-bold text-white">{activeShift.empleado}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onGoToCierre}
                className="min-h-[44px] px-5 py-2.5 bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] font-bold rounded-xl flex items-center justify-center gap-2 text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <Calculator className="w-4 h-4" />
                Ir al Cierre y Surtimiento
              </button>

              <button
                type="button"
                onClick={onRequestCancelShift}
                className="min-h-[44px] px-4 py-2.5 bg-transparent hover:bg-red-950/60 text-[#EF4444] border border-red-900/80 font-semibold rounded-xl flex items-center justify-center gap-1.5 text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                Cancelar turno
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-zinc-400">Salchichas disponibles</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-white">
                {inventoryTotals.disponible.salchichas}
              </p>
              <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                Inicial {inventoryTotals.inicial.salchichas}
                {inventoryTotals.surtidoSum.salchichas > 0 &&
                  ` · +${inventoryTotals.surtidoSum.salchichas} surtido`}
              </p>
            </div>

            <div>
              <p className="text-xs text-zinc-400">Panes disponibles</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-white">
                {inventoryTotals.disponible.panes}
              </p>
              <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                Inicial {inventoryTotals.inicial.panes}
                {inventoryTotals.surtidoSum.panes > 0 &&
                  ` · +${inventoryTotals.surtidoSum.panes} surtido`}
              </p>
            </div>

            <div>
              <p className="text-xs text-zinc-400">Gaseosas disponibles</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-white">
                {inventoryTotals.disponible.gaseosas}
              </p>
              <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                Inicial {inventoryTotals.inicial.gaseosas}
                {inventoryTotals.surtidoSum.gaseosas > 0 &&
                  ` · +${inventoryTotals.surtidoSum.gaseosas} surtido`}
              </p>
            </div>

            <div>
              <p className="text-xs text-zinc-400">Porciones de queso</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-white">
                {inventoryTotals.disponible.quesos}
              </p>
              <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                Inicial {inventoryTotals.inicial.quesos}
                {inventoryTotals.surtidoSum.quesos > 0 &&
                  ` · +${inventoryTotals.surtidoSum.quesos} surtido`}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const potencialBruto =
    (Number(openForm.salchichas) || 0) * settings.precioPerro +
    (Number(openForm.gaseosas) || 0) * settings.precioGaseosa +
    (Number(openForm.quesos) || 0) * settings.precioAdicionQueso;

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#FACC15]">Inicio de jornada</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Apertura de Turno
          </h1>
          <p className="text-sm text-zinc-400">
            Registra el encargado, la base de efectivo en caja y los insumos entregados al punto.
          </p>
        </div>

        <div className="text-left md:text-right">
          <p className="text-xs text-zinc-400">Venta bruta potencial del inventario inicial</p>
          <p className="font-mono tabular-nums text-xl font-bold text-[#FACC15]">
            {formatCOP(potencialBruto)}
          </p>
        </div>
      </div>

      <form onSubmit={onStartShift} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda: Datos del turno y base de caja */}
        <div className="lg:col-span-5 bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-white">Datos de la jornada</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Responsable del turno y sencillo inicial entregado.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="apertura-fecha"
                className="block text-sm font-semibold text-zinc-200 mb-1.5"
              >
                Fecha del turno
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#FACC15] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="apertura-fecha"
                  type="date"
                  required
                  value={openForm.fecha}
                  onChange={(e) => onChangeOpenForm({ ...openForm, fecha: e.target.value })}
                  className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 bg-[#0B0B0D] border border-zinc-700/90 rounded-xl text-sm font-mono font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="apertura-empleado"
                className="block text-sm font-semibold text-zinc-200 mb-1.5"
              >
                Nombre del empleado
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#FACC15] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="apertura-empleado"
                  type="text"
                  required
                  placeholder="Ej. Gloria Restrepo"
                  value={openForm.empleado}
                  onChange={(e) => onChangeOpenForm({ ...openForm, empleado: e.target.value })}
                  className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 bg-[#0B0B0D] border border-zinc-700/90 rounded-xl text-sm font-semibold text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800/80">
              <CurrencyInput
                label="Base de caja inicial (Sencillo en efectivo)"
                helper="Se descuenta automáticamente del efectivo contado al cerrar el turno."
                value={openForm.baseInicial}
                onChange={(val) => onChangeOpenForm({ ...openForm, baseInicial: val })}
                icon={Wallet}
                presets={[30000, 50000, 80000, 100000]}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-800/80 text-xs text-zinc-400 flex items-center justify-between">
            <span>Tarifas vigentes: Perro {formatCOP(settings.precioPerro)} · Gaseosa {formatCOP(settings.precioGaseosa)} · Queso {formatCOP(settings.precioAdicionQueso)}</span>
          </div>
        </div>

        {/* Columna derecha: Insumos iniciales entregados */}
        <div className="lg:col-span-7 bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white">Insumos iniciales entregados</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Si necesitas reponer mercancía durante la noche, podrás registrarlo en Cierre.
              </p>
            </div>
            <span className="text-xs text-zinc-500">Unidades físicas</span>
          </div>

          <div className="divide-y divide-zinc-800/80">
            <StepperInput
              label="Salchichas iniciales"
              subtitle="Base para calcular perros vendidos"
              value={openForm.salchichas}
              quickStep={10}
              onChange={(val) => onChangeOpenForm({ ...openForm, salchichas: val })}
            />

            <StepperInput
              label="Panes iniciales"
              subtitle="Auditoría cruzada contra salchichas consumidas"
              value={openForm.panes}
              quickStep={10}
              onChange={(val) => onChangeOpenForm({ ...openForm, panes: val })}
            />

            <StepperInput
              label="Gaseosas iniciales"
              subtitle="Unidades entregadas en nevera"
              value={openForm.gaseosas}
              quickStep={6}
              onChange={(val) => onChangeOpenForm({ ...openForm, gaseosas: val })}
            />

            <StepperInput
              label="Porciones de queso iniciales"
              subtitle="Adiciones independientes (no se restan por perro)"
              value={openForm.quesos}
              quickStep={5}
              onChange={(val) => onChangeOpenForm({ ...openForm, quesos: val })}
            />
          </div>

          {Number(openForm.salchichas) !== Number(openForm.panes) && (
            <p className="text-xs text-[#FACC15] pt-1">
              Nota: Salchichas iniciales ({Number(openForm.salchichas) || 0}) y panes iniciales ({Number(openForm.panes) || 0}) son distintos. Verifica el conteo físico antes de abrir.
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="w-full min-h-[50px] bg-[#FACC15] hover:bg-yellow-300 active:scale-[0.99] text-[#0B0B0D] font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-sm sm:text-base transition-all"
            >
              <CheckCircle2 className="w-5 h-5 stroke-[2.25]" />
              Iniciar Turno STREET DOGS
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
