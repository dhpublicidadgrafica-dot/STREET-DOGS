import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BadgeDollarSign,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  DollarSign,
  Eye,
  Info,
  PackagePlus,
  Plus,
  Receipt,
  Smartphone,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  ActiveShift,
  CloseFormState,
  ClosingMath,
  InventoryTotals,
  PosSettings,
  RestockFormState,
} from '../types/pos';
import { formatCOP } from '../utils/formatters';
import { CurrencyInput, StepperInput } from './Inputs';

interface CierreViewProps {
  activeShift: ActiveShift | null;
  inventoryTotals: InventoryTotals | null;
  closingMath: ClosingMath | null;
  settings: PosSettings;
  restockForm: RestockFormState;
  closeForm: CloseFormState;
  onChangeRestockForm: (next: RestockFormState) => void;
  onAddRestock: (e: React.FormEvent) => void;
  onDeleteRestock: (restockId: string) => void;
  onChangeCloseForm: (next: CloseFormState) => void;
  onApplyExactCash: () => void;
  onRequestCloseShift: () => void;
  onRequestCancelShift: () => void;
  onGoToApertura: () => void;
}

export function CierreView({
  activeShift,
  inventoryTotals,
  closingMath,
  settings,
  restockForm,
  closeForm,
  onChangeRestockForm,
  onAddRestock,
  onDeleteRestock,
  onChangeCloseForm,
  onApplyExactCash,
  onRequestCloseShift,
  onRequestCancelShift,
  onGoToApertura,
}: CierreViewProps) {
  const [showRestockPanel, setShowRestockPanel] = useState(false);
  const [showMermas, setShowMermas] = useState(false);

  if (!activeShift || !inventoryTotals || !closingMath) {
    return (
      <section className="py-12">
        <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-8 sm:p-10 max-w-xl mx-auto text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#0B0B0D] border border-zinc-800 mx-auto flex items-center justify-center text-[#FACC15]">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              No hay turno abierto
            </h1>
            <p className="text-sm text-zinc-400 max-w-sm mx-auto leading-relaxed">
              Primero debes registrar la apertura del día con el responsable, los insumos iniciales y la base de caja.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToApertura}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
          >
            <ClipboardList className="w-4 h-4" />
            Ir a Apertura de Turno
          </button>
        </div>
      </section>
    );
  }

  const hasInventoryErrors = closingMath.erroresInventario.length > 0;

  return (
    <section className="space-y-6">
      {/* Encabezado del turno activo + tira de inventario disponible */}
      <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="font-semibold text-[#FACC15]">Turno en curso</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeShift.fecha}</span>
              <span aria-hidden="true">·</span>
              <span>
                Base inicial{' '}
                <strong className="font-mono tabular-nums text-zinc-100">
                  {formatCOP(activeShift.baseInicial)}
                </strong>
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Cierre de Turno — {activeShift.empleado}
            </h1>
          </div>

          <button
            type="button"
            onClick={onRequestCancelShift}
            className="self-start sm:self-auto min-h-[42px] px-4 py-2 text-xs font-semibold text-[#EF4444] hover:bg-red-950/60 border border-red-900/70 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            Cancelar turno
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          <div>
            <p className="text-xs text-zinc-400">Salchichas disponibles</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-white">
              {inventoryTotals.disponible.salchichas}
            </p>
            <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
              Inicial {inventoryTotals.inicial.salchichas}
              {inventoryTotals.surtidoSum.salchichas > 0 && (
                <span className="text-[#FACC15]"> +{inventoryTotals.surtidoSum.salchichas}</span>
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-zinc-400">Panes disponibles</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-white">
              {inventoryTotals.disponible.panes}
            </p>
            <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
              Inicial {inventoryTotals.inicial.panes}
              {inventoryTotals.surtidoSum.panes > 0 && (
                <span className="text-[#FACC15]"> +{inventoryTotals.surtidoSum.panes}</span>
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-zinc-400">Gaseosas disponibles</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-white">
              {inventoryTotals.disponible.gaseosas}
            </p>
            <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
              Inicial {inventoryTotals.inicial.gaseosas}
              {inventoryTotals.surtidoSum.gaseosas > 0 && (
                <span className="text-[#FACC15]"> +{inventoryTotals.surtidoSum.gaseosas}</span>
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-zinc-400">Quesos disponibles</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-white">
              {inventoryTotals.disponible.quesos}
            </p>
            <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
              Inicial {inventoryTotals.inicial.quesos}
              {inventoryTotals.surtidoSum.quesos > 0 && (
                <span className="text-[#FACC15]"> +{inventoryTotals.surtidoSum.quesos}</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Grilla operativa principal: Izquierda Entradas / Derecha Consola Financiera Sticky */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMNA IZQUIERDA (7 cols): Surtimiento, Sobrantes, Nómina y Dinero Recibido */}
        <div className="lg:col-span-7 space-y-6">
          {/* PANEL A: SURTIMIENTO / REPOSICIÓN DURANTE EL TURNO */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowRestockPanel(!showRestockPanel)}
              className="w-full p-5 flex items-center justify-between gap-3 text-left hover:bg-zinc-800/30 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/30 text-[#FACC15] flex items-center justify-center shrink-0">
                  <PackagePlus className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-bold text-sm sm:text-base text-white truncate">
                    Surtimiento / Agregar insumos en el turno
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {inventoryTotals.surtidosList.length > 0
                      ? `${inventoryTotals.surtidosList.length} reposición(es) registrada(s) hoy`
                      : 'Suma reposiciones de salchichas, panes, gaseosas o queso.'}
                  </p>
                </div>
              </div>
              {showRestockPanel ? (
                <ChevronUp className="w-5 h-5 text-zinc-400 shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-zinc-400 shrink-0" />
              )}
            </button>

            {showRestockPanel && (
              <div className="px-5 pb-5 pt-2 border-t border-zinc-800 space-y-4">
                <form onSubmit={onAddRestock} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 divide-zinc-800/70">
                    <StepperInput
                      compact
                      label="+ Salchichas"
                      value={restockForm.salchichas}
                      onChange={(val) => onChangeRestockForm({ ...restockForm, salchichas: val })}
                    />
                    <StepperInput
                      compact
                      label="+ Panes"
                      value={restockForm.panes}
                      onChange={(val) => onChangeRestockForm({ ...restockForm, panes: val })}
                    />
                    <StepperInput
                      compact
                      label="+ Gaseosas"
                      value={restockForm.gaseosas}
                      onChange={(val) => onChangeRestockForm({ ...restockForm, gaseosas: val })}
                    />
                    <StepperInput
                      compact
                      label="+ Quesos"
                      value={restockForm.quesos}
                      onChange={(val) => onChangeRestockForm({ ...restockForm, quesos: val })}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      placeholder="Nota opcional (ej. Pedido extra 9pm)"
                      value={restockForm.nota}
                      onChange={(e) => onChangeRestockForm({ ...restockForm, nota: e.target.value })}
                      className="flex-1 min-h-[44px] px-3.5 py-2 bg-[#0B0B0D] border border-zinc-700/90 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] font-bold px-5 py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      Sumar al inventario
                    </button>
                  </div>
                </form>

                {inventoryTotals.surtidosList.length > 0 && (
                  <div className="pt-4 border-t border-zinc-800 space-y-2">
                    <p className="text-xs font-semibold text-zinc-400">
                      Movimientos de surtido ({inventoryTotals.surtidosList.length})
                    </p>
                    <div className="divide-y divide-zinc-800/80">
                      {inventoryTotals.surtidosList.map((mov) => {
                        const parts: string[] = [];
                        if (mov.salchichas > 0) parts.push(`+${mov.salchichas} salchichas`);
                        if (mov.panes > 0) parts.push(`+${mov.panes} panes`);
                        if (mov.gaseosas > 0) parts.push(`+${mov.gaseosas} gaseosas`);
                        if (mov.quesos > 0) parts.push(`+${mov.quesos} quesos`);

                        return (
                          <div
                            key={mov.id}
                            className="py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 font-mono text-zinc-400">
                                  <Clock className="w-3.5 h-3.5" />
                                  {mov.hora}
                                </span>
                                <span aria-hidden="true" className="text-zinc-600">
                                  ·
                                </span>
                                <span className="font-semibold text-[#FACC15] font-mono tabular-nums">
                                  {parts.join(' · ')}
                                </span>
                              </div>
                              {mov.nota && (
                                <p className="text-zinc-400 truncate">Nota: {mov.nota}</p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => onDeleteRestock(mov.id)}
                              aria-label="Eliminar movimiento de surtido"
                              className="min-w-[38px] min-h-[38px] flex items-center justify-center text-zinc-500 hover:text-[#EF4444] hover:bg-red-950/50 rounded-lg transition-colors shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* PANEL B: SOBRANTES Y MERMAS AL CIERRE */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">
                  1. Sobrantes y mermas al cierre
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Cuenta las unidades físicas que quedaron sin vender al finalizar el turno.
                </p>
              </div>
              <span className="text-xs text-zinc-500 whitespace-nowrap">Sobre disponible</span>
            </div>

            <div className="divide-y divide-zinc-800/80">
              <StepperInput
                label="Salchichas sobrantes"
                subtitle={`Disponible: ${inventoryTotals.disponible.salchichas} · Perros vendidos: ${closingMath.perrosVendidos}`}
                value={closeForm.salchichasSobrantes}
                max={inventoryTotals.disponible.salchichas}
                onChange={(val) => onChangeCloseForm({ ...closeForm, salchichasSobrantes: val })}
              />

              <StepperInput
                label="Panes sobrantes"
                subtitle={`Disponible: ${inventoryTotals.disponible.panes} · Panes consumidos: ${closingMath.panesConsumidos}`}
                value={closeForm.panesSobrantes}
                max={inventoryTotals.disponible.panes}
                onChange={(val) => onChangeCloseForm({ ...closeForm, panesSobrantes: val })}
              />

              <StepperInput
                label="Gaseosas sobrantes"
                subtitle={`Disponible: ${inventoryTotals.disponible.gaseosas} · Gaseosas vendidas: ${closingMath.gaseosasVendidas}`}
                value={closeForm.gaseosasSobrantes}
                max={inventoryTotals.disponible.gaseosas}
                onChange={(val) => onChangeCloseForm({ ...closeForm, gaseosasSobrantes: val })}
              />

              <StepperInput
                label="Quesos sobrantes (porciones)"
                subtitle={`Disponible: ${inventoryTotals.disponible.quesos} · Adiciones vendidas: ${closingMath.adicionesQuesoVendidas}`}
                value={closeForm.quesosSobrantes}
                max={inventoryTotals.disponible.quesos}
                onChange={(val) => onChangeCloseForm({ ...closeForm, quesosSobrantes: val })}
              />
            </div>

            {/* Mermas opcionales */}
            <div className="pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setShowMermas(!showMermas)}
                className="w-full min-h-[44px] flex items-center justify-between text-left text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
                  Reportar mermas o dañados (opcional)
                </span>
                {showMermas ? (
                  <ChevronUp className="w-4 h-4 text-zinc-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-zinc-400" />
                )}
              </button>

              {showMermas && (
                <div className="pt-3 space-y-3">
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Las unidades dañadas o caídas se descuentan del inventario sin cobrarse como venta.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                        Salchichas
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max={inventoryTotals.disponible.salchichas}
                        value={closeForm.mermasSalchichas}
                        onChange={(e) =>
                          onChangeCloseForm({
                            ...closeForm,
                            mermasSalchichas: Math.max(0, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-full min-h-[42px] px-3 py-2 bg-[#0B0B0D] border border-zinc-700 rounded-lg text-sm font-mono tabular-nums font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#EF4444]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                        Panes
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max={inventoryTotals.disponible.panes}
                        value={closeForm.mermasPanes}
                        onChange={(e) =>
                          onChangeCloseForm({
                            ...closeForm,
                            mermasPanes: Math.max(0, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-full min-h-[42px] px-3 py-2 bg-[#0B0B0D] border border-zinc-700 rounded-lg text-sm font-mono tabular-nums font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#EF4444]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                        Gaseosas
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max={inventoryTotals.disponible.gaseosas}
                        value={closeForm.mermasGaseosas}
                        onChange={(e) =>
                          onChangeCloseForm({
                            ...closeForm,
                            mermasGaseosas: Math.max(0, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-full min-h-[42px] px-3 py-2 bg-[#0B0B0D] border border-zinc-700 rounded-lg text-sm font-mono tabular-nums font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#EF4444]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                        Quesos
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max={inventoryTotals.disponible.quesos}
                        value={closeForm.mermasQuesos}
                        onChange={(e) =>
                          onChangeCloseForm({
                            ...closeForm,
                            mermasQuesos: Math.max(0, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-full min-h-[42px] px-3 py-2 bg-[#0B0B0D] border border-zinc-700 rounded-lg text-sm font-mono tabular-nums font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#EF4444]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Alertas de validación y auditoría cruzada de panes */}
            {hasInventoryErrors && (
              <div className="bg-red-950/90 border border-[#EF4444] rounded-xl p-4 text-red-100 text-xs font-medium flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                <div>{closingMath.erroresInventario.join('. ')}.</div>
              </div>
            )}

            {closingMath.diferenciaPanes !== 0 && (
              <div className="bg-amber-950/50 border border-[#FACC15]/60 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-200 space-y-1">
                  <p className="font-bold text-sm text-[#FACC15]">
                    Auditoría cruzada de panes
                  </p>
                  <p className="leading-relaxed">
                    Se vendieron{' '}
                    <strong className="font-mono tabular-nums text-white">
                      {closingMath.perrosVendidos} perritos (salchichas)
                    </strong>
                    , pero se consumieron{' '}
                    <strong className="font-mono tabular-nums text-white">
                      {closingMath.panesConsumidos} panes
                    </strong>
                    .{' '}
                    {closingMath.diferenciaPanes > 0 ? (
                      <span>
                        Faltan{' '}
                        <strong className="font-mono tabular-nums text-[#FACC15]">
                          {closingMath.diferenciaPanes} pan(es)
                        </strong>{' '}
                        frente a las salchichas vendidas.
                      </span>
                    ) : (
                      <span>
                        Sobran{' '}
                        <strong className="font-mono tabular-nums text-[#FACC15]">
                          {Math.abs(closingMath.diferenciaPanes)} pan(es)
                        </strong>{' '}
                        frente a las salchichas vendidas.
                      </span>
                    )}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* PANEL C: NÓMINA DIARIA DEL EMPLEADO */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] flex items-center justify-center shrink-0">
                <BadgeDollarSign className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  2. Nómina diaria ({activeShift.empleado})
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Siempre se resta de las ventas brutas para obtener las ventas netas reales del día.
                </p>
              </div>
            </div>

            <CurrencyInput
              label="Valor de la nómina a descontar (COP)"
              helper="Valor prellenado con el sueldo diario configurado en Precios."
              value={closeForm.nominaMonto}
              onChange={(val) => onChangeCloseForm({ ...closeForm, nominaMonto: val })}
              icon={BadgeDollarSign}
              accentColor="red"
            />

            <div className="space-y-2">
              <p className="text-xs font-semibold text-zinc-300">
                ¿Cómo se pagó la nómina de este turno?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onChangeCloseForm({ ...closeForm, nominaDeCaja: true })}
                  className={`p-3.5 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                    closeForm.nominaDeCaja
                      ? 'bg-[#EF4444]/15 border-[#EF4444] text-white'
                      : 'bg-[#0B0B0D] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${
                      closeForm.nominaDeCaja ? 'border-[#FACC15] bg-[#FACC15]' : 'border-zinc-600'
                    }`}
                  >
                    {closeForm.nominaDeCaja && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0B0B0D]" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold block">
                      Pagada en efectivo de la caja
                    </span>
                    <span className="text-[11px] opacity-80 block mt-0.5 leading-snug">
                      Resta de ventas netas y descuenta el efectivo físico esperado en caja.
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeCloseForm({ ...closeForm, nominaDeCaja: false })}
                  className={`p-3.5 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                    !closeForm.nominaDeCaja
                      ? 'bg-[#FACC15]/15 border-[#FACC15] text-white'
                      : 'bg-[#0B0B0D] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${
                      !closeForm.nominaDeCaja ? 'border-[#FACC15] bg-[#FACC15]' : 'border-zinc-600'
                    }`}
                  >
                    {!closeForm.nominaDeCaja && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0B0B0D]" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold block">
                      Pagada por fuera / transferencia
                    </span>
                    <span className="text-[11px] opacity-80 block mt-0.5 leading-snug">
                      Resta de ventas netas sin descontar efectivo físico de la caja.
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* PANEL D: DINERO RECIBIDO, GASTOS Y OBSERVACIONES */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-white">
                3. Dinero recibido y gastos de caja (COP)
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Registra transferencias, otros gastos pagados de caja y el conteo físico final de efectivo.
              </p>
            </div>

            <div className="space-y-5">
              <CurrencyInput
                label="Total Transferencias (Nequi / Bancolombia / Daviplata)"
                helper="Suma de pagos digitales recibidos durante el turno."
                value={closeForm.transferencias}
                onChange={(val) => onChangeCloseForm({ ...closeForm, transferencias: val })}
                icon={Smartphone}
                accentColor="yellow"
              />

              <CurrencyInput
                label="Otros gastos operativos pagados de caja (opcional)"
                helper="Ej. hielo, servilletas o bolsas pagadas con efectivo de caja."
                value={closeForm.gastosExtras}
                onChange={(val) => onChangeCloseForm({ ...closeForm, gastosExtras: val })}
                icon={DollarSign}
                accentColor="red"
              />

              <div className="pt-4 border-t border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#10B981] flex items-center gap-1.5">
                    <Eye className="w-4 h-4" />
                    Esperado en caja (con base):{' '}
                    <strong className="font-mono tabular-nums text-white">
                      {formatCOP(closingMath.efectivoTotalEsperadoConBase)}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={onApplyExactCash}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-[#10B981]/15 hover:bg-[#10B981]/25 text-[#10B981] border border-[#10B981]/40 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                  >
                    Aplicar exacto
                  </button>
                </div>

                <CurrencyInput
                  label="Efectivo total contado en caja (incluyendo base inicial)"
                  helper={`Base inicial (${formatCOP(closingMath.baseInicial)}) se descuenta sola · Efectivo neto de ventas: ${formatCOP(closingMath.efectivoNetoVentas)}`}
                  value={closeForm.efectivoContadoTotal}
                  onChange={(val) => onChangeCloseForm({ ...closeForm, efectivoContadoTotal: val })}
                  icon={Wallet}
                  accentColor="emerald"
                />
              </div>

              <div className="pt-2">
                <label
                  htmlFor="cierre-notas"
                  className="block text-sm font-semibold text-zinc-100 mb-1.5"
                >
                  Observaciones del cierre (opcional)
                </label>
                <textarea
                  id="cierre-notas"
                  rows={2}
                  placeholder="Ej. Todo cuadrado en $0, sobraron 5 panes frescos..."
                  value={closeForm.notas}
                  onChange={(e) => onChangeCloseForm({ ...closeForm, notas: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#0B0B0D] border border-zinc-700/90 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA (5 cols, sticky en desktop): CONSOLA FINANCIERA EN VIVO */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
          {/* Resumen 1: Ventas Calculadas y Ventas Netas Reales */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Resumen financiero en vivo</h2>
              <Receipt className="w-4 h-4 text-[#FACC15]" />
            </div>

            <div className="divide-y divide-zinc-800/80 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-zinc-100">
                    Perritos Calientes ({closingMath.perrosVendidos})
                  </p>
                  <p className="text-xs text-zinc-500 font-mono tabular-nums">
                    {closingMath.perrosVendidos} × {formatCOP(settings.precioPerro)}
                  </p>
                </div>
                <span className="font-mono tabular-nums font-bold text-white">
                  {formatCOP(closingMath.ventaPerros)}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-zinc-100">
                    Gaseosas ({closingMath.gaseosasVendidas})
                  </p>
                  <p className="text-xs text-zinc-500 font-mono tabular-nums">
                    {closingMath.gaseosasVendidas} × {formatCOP(settings.precioGaseosa)}
                  </p>
                </div>
                <span className="font-mono tabular-nums font-bold text-white">
                  {formatCOP(closingMath.ventaGaseosas)}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-zinc-100">
                    Adiciones de Queso ({closingMath.adicionesQuesoVendidas})
                  </p>
                  <p className="text-xs text-zinc-500 font-mono tabular-nums">
                    {closingMath.adicionesQuesoVendidas} × {formatCOP(settings.precioAdicionQueso)}
                  </p>
                </div>
                <span className="font-mono tabular-nums font-bold text-white">
                  {formatCOP(closingMath.ventaAdiciones)}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-800 space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-zinc-300 font-semibold">Ventas Totales Brutas</span>
                <span className="font-mono tabular-nums font-bold text-white">
                  {formatCOP(closingMath.ventaBrutaTotal)}
                </span>
              </div>

              <div className="flex justify-between items-center text-[#EF4444]">
                <span>
                  (-) Nómina diaria{' '}
                  <span className="text-xs text-zinc-400">
                    ({closingMath.nominaDeCaja ? 'de caja' : 'por fuera'})
                  </span>
                </span>
                <span className="font-mono tabular-nums font-bold">
                  - {formatCOP(closingMath.nominaMonto)}
                </span>
              </div>

              <div className="flex justify-between items-center text-[#EF4444]">
                <span>(-) Otros gastos operativos</span>
                <span className="font-mono tabular-nums font-bold">
                  - {formatCOP(closingMath.gastosExtras)}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-700 flex items-baseline justify-between gap-2">
              <div>
                <p className="font-bold text-white text-sm">Ventas Netas Reales</p>
                <p className="text-xs text-zinc-400">Utilidad neta del turno</p>
              </div>
              <span
                className={`font-mono tabular-nums text-2xl font-bold ${
                  closingMath.ventaNetaTotal >= 0 ? 'text-[#FACC15]' : 'text-[#EF4444]'
                }`}
              >
                {formatCOP(closingMath.ventaNetaTotal)}
              </span>
            </div>
          </div>

          {/* Resumen 2: Cuadre Físico de Caja */}
          <div
            className={`rounded-2xl p-5 sm:p-6 border space-y-4 transition-colors ${
              closingMath.diferenciaCaja === 0
                ? 'bg-emerald-950/50 border-[#10B981]/70 text-emerald-50'
                : closingMath.diferenciaCaja < 0
                ? 'bg-red-950/60 border-[#EF4444]/80 text-red-50'
                : 'bg-amber-950/50 border-[#FACC15]/70 text-amber-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Cuadre físico de caja
              </h2>
              {closingMath.diferenciaCaja === 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981]">
                  <CheckCircle2 className="w-4 h-4" />
                  Cuadrado exacto
                </span>
              ) : closingMath.diferenciaCaja < 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EF4444]">
                  <AlertCircle className="w-4 h-4" />
                  Faltante en caja
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FACC15]">
                  <Info className="w-4 h-4" />
                  Sobrante en caja
                </span>
              )}
            </div>

            <div className="space-y-1.5 text-xs border-y border-white/10 py-3">
              <div className="flex justify-between gap-2">
                <span className="opacity-80">Efectivo físico esperado (sin base)</span>
                <span className="font-mono tabular-nums font-bold">
                  {formatCOP(closingMath.efectivoEsperadoEnCaja)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="opacity-80">Dinero reportado (Efectivo neto + Transf.)</span>
                <span className="font-mono tabular-nums font-bold">
                  {formatCOP(closingMath.totalReportado)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="opacity-80">Dinero esperado tras salidas de caja</span>
                <span className="font-mono tabular-nums font-bold">
                  {formatCOP(closingMath.dineroEsperadoNetoCaja)}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <span className="font-bold text-sm">Diferencia de Caja</span>
              <span
                className={`font-mono tabular-nums text-xl sm:text-2xl font-bold ${
                  closingMath.diferenciaCaja === 0
                    ? 'text-[#10B981]'
                    : closingMath.diferenciaCaja < 0
                    ? 'text-[#EF4444]'
                    : 'text-[#FACC15]'
                }`}
              >
                {closingMath.diferenciaCaja === 0
                  ? '$ 0 (Cuadrado)'
                  : closingMath.diferenciaCaja > 0
                  ? `+${formatCOP(closingMath.diferenciaCaja)} (Sobran)`
                  : `${formatCOP(closingMath.diferenciaCaja)} (Faltan)`}
              </span>
            </div>

            <button
              type="button"
              disabled={hasInventoryErrors}
              onClick={onRequestCloseShift}
              className="w-full min-h-[50px] bg-[#FACC15] hover:bg-yellow-300 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] text-[#0B0B0D] font-bold py-3.5 px-5 rounded-xl flex items-center justify-center gap-2 text-sm sm:text-base transition-all"
            >
              <CheckCircle2 className="w-5 h-5 stroke-[2.25]" />
              Cerrar Turno y Guardar en Historial
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
