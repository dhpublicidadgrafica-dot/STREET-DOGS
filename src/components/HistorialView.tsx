import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  History,
  Info,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { HistoryRecord } from '../types/pos';
import { buildShiftSummaryText, formatCOP } from '../utils/formatters';

interface HistorialViewProps {
  history: HistoryRecord[];
  expandedHistoryId: string | null;
  isLoading?: boolean;
  isRemoteConnected?: boolean;
  onToggleExpand: (id: string) => void;
  onSeedSamples: () => void;
  onExportCSV: () => void;
  onRequestDeleteRecord: (record: HistoryRecord) => void;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

type StatusFilter = 'todos' | 'cuadrados' | 'diferencia';

export function HistorialView({
  history,
  expandedHistoryId,
  isLoading = false,
  isRemoteConnected = false,
  onToggleExpand,
  onSeedSamples,
  onExportCSV,
  onRequestDeleteRecord,
  onNotify,
}: HistorialViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      const matchesQuery =
        !q ||
        item.empleado.toLowerCase().includes(q) ||
        item.fecha.includes(q) ||
        (item.notas || '').toLowerCase().includes(q);

      const diff = item.caja.diferenciaCaja;
      const matchesStatus =
        statusFilter === 'todos' ||
        (statusFilter === 'cuadrados' && diff === 0) ||
        (statusFilter === 'diferencia' && diff !== 0);

      return matchesQuery && matchesStatus;
    });
  }, [history, searchQuery, statusFilter]);

  const totals = useMemo(() => {
    return filteredHistory.reduce(
      (acc, item) => {
        const bruta = item.calculos.ventaBrutaTotal ?? 0;
        const nomina = item.nomina?.monto ?? 0;
        const gastos = item.caja.gastosExtras ?? 0;
        const neta = item.calculos.ventaNetaTotal ?? bruta - nomina - gastos;
        return {
          brutas: acc.brutas + bruta,
          nomina: acc.nomina + nomina,
          netas: acc.netas + neta,
          perros: acc.perros + (item.calculos.perrosVendidos ?? 0),
        };
      },
      { brutas: 0, nomina: 0, netas: 0, perros: 0 }
    );
  }, [filteredHistory]);

  const handleCopySummary = (item: HistoryRecord) => {
    const text = buildShiftSummaryText(item);
    navigator.clipboard?.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === item.id ? null : prev));
    }, 2000);
    onNotify('Resumen del turno copiado para WhatsApp o reporte.');
  };

  return (
    <section className="space-y-6">
      {/* Encabezado y acciones principales */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#FACC15]">Registro operativo</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Historial de Cierres
          </h1>
          <p className="text-sm text-zinc-400">
            {history.length} {history.length === 1 ? 'turno registrado' : 'turnos registrados'}{' '}
            {isRemoteConnected ? 'en Supabase' : 'en modo local'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {history.length === 0 && (
            <button
              type="button"
              onClick={onSeedSamples}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#141418] border border-[#FACC15]/50 text-[#FACC15] text-sm font-semibold hover:bg-[#FACC15]/10 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              Cargar ejemplos
            </button>
          )}

          <button
            type="button"
            onClick={onExportCSV}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] text-sm font-bold transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 stroke-[2.25]" />
            Exportar .CSV
          </button>
        </div>
      </div>

      {/* Tira acumulada de KPIs */}
      {history.length > 0 && (
        <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <p className="text-xs text-zinc-400">Ventas brutas acumuladas</p>
            <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-white">
              {formatCOP(totals.brutas)}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Nómina descontada</p>
            <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#EF4444]">
              - {formatCOP(totals.nomina)}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Ventas netas reales</p>
            <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#FACC15]">
              {formatCOP(totals.netas)}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Perritos vendidos</p>
            <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-white">
              {totals.perros.toLocaleString('es-CO')} und
            </p>
          </div>
        </div>
      )}

      {/* Barra de búsqueda y filtro por estado de caja */}
      {history.length > 0 && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Buscar por empleado, fecha o nota..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-[#141418] border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
          </div>

          <div className="inline-flex items-center p-1 bg-[#141418] border border-zinc-800 rounded-xl self-start sm:self-auto">
            {(
              [
                { id: 'todos', label: 'Todos' },
                { id: 'cuadrados', label: 'Cuadrados' },
                { id: 'diferencia', label: 'Con diferencia' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === opt.id
                    ? 'bg-[#FACC15] text-[#0B0B0D]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Estado de carga, vacío o lista de cierres */}
      {isLoading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Cargando historial">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 flex items-center justify-between gap-4 animate-pulse"
            >
              <div className="space-y-2.5 flex-1">
                <div className="h-4 w-44 bg-zinc-800 rounded" />
                <div className="h-3 w-64 bg-zinc-800/80 rounded" />
              </div>
              <div className="space-y-2 text-right">
                <div className="h-5 w-24 bg-zinc-800 rounded ml-auto" />
                <div className="h-3 w-28 bg-zinc-800/80 rounded ml-auto" />
              </div>
            </div>
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#0B0B0D] border border-zinc-800 mx-auto flex items-center justify-center text-[#FACC15]">
            <History className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-bold text-white text-lg">Sin cierres registrados aún</h2>
            <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
              Al cerrar un turno verás aquí el detalle de ventas brutas, nómina descontada, ventas netas, auditoría de panes y cuadre físico de caja.
            </p>
          </div>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-8 text-center space-y-2">
          <p className="font-semibold text-white text-sm">
            No se encontraron cierres con los filtros actuales.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('todos');
            }}
            className="text-xs font-semibold text-[#FACC15] hover:underline"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item) => {
            const isExpanded = expandedHistoryId === item.id;
            const diff = item.caja.diferenciaCaja;
            const diffPanes = item.calculos.diferenciaPanes ?? 0;
            const ventaBruta = item.calculos.ventaBrutaTotal ?? 0;
            const nominaMonto = item.nomina?.monto ?? 0;
            const gastosMonto = item.caja.gastosExtras ?? 0;
            const ventaNeta =
              item.calculos.ventaNetaTotal ?? ventaBruta - nominaMonto - gastosMonto;
            const hasMermas =
              (item.mermas?.salchichas ?? 0) +
                (item.mermas?.panes ?? 0) +
                (item.mermas?.gaseosas ?? 0) +
                (item.mermas?.quesos ?? 0) >
              0;

            return (
              <article
                key={item.id}
                className="bg-[#141418] border border-zinc-800 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onToggleExpand(item.id)}
                  className="w-full p-5 text-left hover:bg-zinc-800/30 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-mono tabular-nums font-bold text-white">
                          {item.fecha}
                        </span>
                        <span aria-hidden="true" className="text-zinc-600">
                          ·
                        </span>
                        <span className="font-bold text-[#FACC15] truncate">{item.empleado}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-400 font-mono tabular-nums">
                        <span>{item.calculos.perrosVendidos} perros</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.calculos.gaseosasVendidas} gaseosas</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.calculos.adicionesQuesoVendidas} quesos</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#EF4444]">
                          Nómina -{formatCOP(nominaMonto)}
                        </span>
                      </div>

                      {diffPanes !== 0 && (
                        <div className="text-xs font-medium text-[#FACC15] inline-flex items-center gap-1.5 pt-0.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Auditoría panes:{' '}
                            {diffPanes > 0
                              ? `Faltaron ${diffPanes}`
                              : `Sobraron ${Math.abs(diffPanes)}`}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="sm:text-right">
                        <p className="text-[11px] text-zinc-400">Ventas Netas</p>
                        <p className="font-mono tabular-nums font-bold text-lg text-[#FACC15]">
                          {formatCOP(ventaNeta)}
                        </p>
                        <p
                          className={`mt-0.5 inline-flex items-center gap-1 text-xs font-semibold font-mono tabular-nums ${
                            diff === 0
                              ? 'text-[#10B981]'
                              : diff < 0
                              ? 'text-[#EF4444]'
                              : 'text-[#FACC15]'
                          }`}
                        >
                          {diff === 0 ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Caja: $ 0 (Cuadrado)
                            </>
                          ) : diff < 0 ? (
                            <>
                              <AlertCircle className="w-3.5 h-3.5" />
                              Caja: {formatCOP(diff)} (Faltan)
                            </>
                          ) : (
                            <>
                              <Info className="w-3.5 h-3.5" />
                              Caja: +{formatCOP(diff)} (Sobran)
                            </>
                          )}
                        </p>
                      </div>

                      <div className="text-zinc-500">
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </div>
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-zinc-800 bg-[#0B0B0D]/60 space-y-5 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Desglose financiero */}
                      <div className="space-y-2.5">
                        <p className="font-bold text-zinc-200">Desglose financiero (COP)</p>
                        <div className="divide-y divide-zinc-800/80">
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="text-zinc-400">Ventas totales brutas</span>
                            <span className="font-mono tabular-nums font-bold text-white">
                              {formatCOP(ventaBruta)}
                            </span>
                          </div>
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="text-zinc-400">
                              (-) Nómina ({item.nomina?.pagadaDeCaja ? 'efectivo caja' : 'por fuera'})
                            </span>
                            <span className="font-mono tabular-nums font-bold text-[#EF4444]">
                              - {formatCOP(nominaMonto)}
                            </span>
                          </div>
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="text-zinc-400">(-) Otros gastos de caja</span>
                            <span className="font-mono tabular-nums font-bold text-[#EF4444]">
                              - {formatCOP(gastosMonto)}
                            </span>
                          </div>
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="text-zinc-200 font-semibold">(=) Ventas netas reales</span>
                            <span className="font-mono tabular-nums font-bold text-[#FACC15]">
                              {formatCOP(ventaNeta)}
                            </span>
                          </div>
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="text-zinc-400">Efectivo neto de ventas</span>
                            <span className="font-mono tabular-nums font-semibold text-[#10B981]">
                              {formatCOP(item.caja.efectivoNetoVentas)}
                            </span>
                          </div>
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="text-zinc-400">Transferencias</span>
                            <span className="font-mono tabular-nums font-semibold text-sky-400">
                              {formatCOP(item.caja.transferencias)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Movimiento de inventario */}
                      <div className="space-y-2.5">
                        <p className="font-bold text-zinc-200">
                          Inventario (Inicial + Surtido → Sobrante)
                        </p>
                        <div className="divide-y divide-zinc-800/80 font-mono tabular-nums">
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="font-sans text-zinc-400">Salchichas</span>
                            <span className="inline-flex items-center gap-1.5 text-zinc-200">
                              {item.inicial.salchichas}
                              {(item.totalesSurtidos?.salchichas ?? 0) > 0 && (
                                <span className="text-[#FACC15]">
                                  +{item.totalesSurtidos.salchichas}
                                </span>
                              )}
                              <ArrowRight className="w-3 h-3 text-zinc-500" />
                              {item.sobrantes.salchichas}
                            </span>
                          </div>
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="font-sans text-zinc-400">Panes</span>
                            <span className="inline-flex items-center gap-1.5 text-zinc-200">
                              {item.inicial.panes}
                              {(item.totalesSurtidos?.panes ?? 0) > 0 && (
                                <span className="text-[#FACC15]">
                                  +{item.totalesSurtidos.panes}
                                </span>
                              )}
                              <ArrowRight className="w-3 h-3 text-zinc-500" />
                              {item.sobrantes.panes}
                            </span>
                          </div>
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="font-sans text-zinc-400">Gaseosas</span>
                            <span className="inline-flex items-center gap-1.5 text-zinc-200">
                              {item.inicial.gaseosas}
                              {(item.totalesSurtidos?.gaseosas ?? 0) > 0 && (
                                <span className="text-[#FACC15]">
                                  +{item.totalesSurtidos.gaseosas}
                                </span>
                              )}
                              <ArrowRight className="w-3 h-3 text-zinc-500" />
                              {item.sobrantes.gaseosas}
                            </span>
                          </div>
                          <div className="py-1.5 flex justify-between gap-2">
                            <span className="font-sans text-zinc-400">Quesos</span>
                            <span className="inline-flex items-center gap-1.5 text-zinc-200">
                              {item.inicial.quesos}
                              {(item.totalesSurtidos?.quesos ?? 0) > 0 && (
                                <span className="text-[#FACC15]">
                                  +{item.totalesSurtidos.quesos}
                                </span>
                              )}
                              <ArrowRight className="w-3 h-3 text-zinc-500" />
                              {item.sobrantes.quesos}
                            </span>
                          </div>
                        </div>

                        {hasMermas && (
                          <p className="text-zinc-400 pt-1">
                            Mermas reportadas: {item.mermas.salchichas} salch. · {item.mermas.panes}{' '}
                            panes · {item.mermas.gaseosas} gas. · {item.mermas.quesos} quesos
                          </p>
                        )}
                      </div>
                    </div>

                    {item.notas && (
                      <p className="text-zinc-300 italic pt-3 border-t border-zinc-800/80">
                        “{item.notas}”
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-zinc-800/80">
                      <button
                        type="button"
                        onClick={() => handleCopySummary(item)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-700 text-zinc-200 hover:bg-zinc-800 font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#10B981]" />
                            Resumen copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copiar resumen
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRequestDeleteRecord(item)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[#EF4444] hover:bg-red-950/60 border border-red-900/60 font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Eliminar registro
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
