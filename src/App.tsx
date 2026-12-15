import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Cloud,
  CloudOff,
  History,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { AperturaView } from './components/AperturaView';
import { BrandMark } from './components/BrandMark';
import { CierreView } from './components/CierreView';
import { ConfirmModal } from './components/ConfirmModal';
import { HistorialView } from './components/HistorialView';
import { PreciosView } from './components/PreciosView';
import {
  DEFAULT_SETTINGS,
  storageService,
  SupabaseConnectionStatus,
} from './services/storage';
import {
  ActiveShift,
  CloseFormState,
  ConfirmModalState,
  HistoryRecord,
  OpenShiftFormState,
  PosSettings,
  RestockEntry,
  RestockFormState,
  TabId,
  ToastMessage,
} from './types/pos';
import { calculateClosingMath, calculateInventoryTotals } from './utils/calculations';
import {
  exportHistoryToCSV,
  formatCOP,
  getCurrentTimeFormatted,
  getTodayISO,
} from './utils/formatters';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'apertura', label: 'Apertura', icon: ClipboardList },
  { id: 'cierre', label: 'Cierre', icon: Calculator },
  { id: 'historial', label: 'Historial', icon: History },
  { id: 'precios', label: 'Precios', icon: Settings },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('apertura');

  const [settings, setSettings] = useState<PosSettings>(DEFAULT_SETTINGS);
  const [settingsDraft, setSettingsDraft] = useState<PosSettings>(DEFAULT_SETTINGS);
  const [activeShift, setActiveShift] = useState<ActiveShift | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseConnectionStatus>('checking');
  const [supabaseErrorDetail, setSupabaseErrorDetail] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(true);
  const [isSavingSettings, setIsSavingSettings] = useState<boolean>(false);

  const [openForm, setOpenForm] = useState<OpenShiftFormState>({
    fecha: getTodayISO(),
    empleado: '',
    baseInicial: 50000,
    salchichas: 50,
    panes: 50,
    gaseosas: 36,
    quesos: 20,
  });

  const [restockForm, setRestockForm] = useState<RestockFormState>({
    salchichas: 0,
    panes: 0,
    gaseosas: 0,
    quesos: 0,
    nota: '',
  });

  const [closeForm, setCloseForm] = useState<CloseFormState>({
    salchichasSobrantes: 0,
    panesSobrantes: 0,
    gaseosasSobrantes: 0,
    quesosSobrantes: 0,
    mermasSalchichas: 0,
    mermasPanes: 0,
    mermasGaseosas: 0,
    mermasQuesos: 0,
    nominaMonto: DEFAULT_SETTINGS.sueldoDiario,
    nominaDeCaja: true,
    efectivoContadoTotal: 0,
    transferencias: 0,
    gastosExtras: 0,
    notas: '',
  });

  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  const showNotification = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  }, []);

  const syncWithSupabase = useCallback(
    async (notifyUser = false) => {
      setSupabaseStatus('checking');
      setSupabaseErrorDetail(null);
      setIsLoadingHistory(true);

      const loadedShift = storageService.getActiveShift();
      setActiveShift(loadedShift);

      const connection = await storageService.checkConnection();
      setSupabaseStatus(connection.status);
      setSupabaseErrorDetail(connection.error ?? null);

      const settingsResult = await storageService.getSettings();
      const loadedSettings = settingsResult.data;
      setSettings(loadedSettings);
      setSettingsDraft(loadedSettings);

      if (loadedShift) {
        setCloseForm((prev) => ({
          ...prev,
          nominaMonto: loadedSettings.sueldoDiario,
          efectivoContadoTotal:
            prev.efectivoContadoTotal > 0 ? prev.efectivoContadoTotal : loadedShift.baseInicial || 0,
        }));
      } else {
        setCloseForm((prev) => ({
          ...prev,
          nominaMonto: loadedSettings.sueldoDiario,
        }));
      }

      const historyResult = await storageService.getHistory(loadedSettings);
      setHistory(historyResult.data);
      setIsLoadingHistory(false);

      if (settingsResult.error || historyResult.error) {
        setSupabaseStatus('error');
        const errText = settingsResult.error || historyResult.error || 'Error de conexión';
        setSupabaseErrorDetail(errText);
        if (notifyUser) {
          showNotification(`Error con Supabase: ${errText}`, 'error');
        }
        return loadedShift;
      }

      if (notifyUser) {
        if (connection.status === 'connected') {
          showNotification('Conexión con Supabase activa y datos sincronizados.');
        } else if (connection.status === 'unconfigured') {
          showNotification(
            'Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY (o edita src/lib/supabase.ts).',
            'error'
          );
        }
      }

      return loadedShift;
    },
    [showNotification]
  );

  useEffect(() => {
    let active = true;
    syncWithSupabase(false).then((loadedShift) => {
      if (active && loadedShift) {
        setActiveTab('cierre');
      }
    });
    return () => {
      active = false;
    };
  }, [syncWithSupabase]);

  const inventoryTotals = useMemo(
    () => calculateInventoryTotals(activeShift),
    [activeShift]
  );

  const closingMath = useMemo(
    () => calculateClosingMath(activeShift, inventoryTotals, closeForm, settings),
    [activeShift, inventoryTotals, closeForm, settings]
  );

  // ==========================================================================
  // ACCIONES DE TURNO Y SURTIMIENTO
  // ==========================================================================
  const handleStartShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!openForm.empleado.trim()) {
      showNotification('Escribe el nombre del empleado encargado.', 'error');
      return;
    }

    const newShift: ActiveShift = {
      id: `turno_${Date.now()}`,
      startedAt: new Date().toISOString(),
      fecha: openForm.fecha,
      empleado: openForm.empleado.trim(),
      baseInicial: Number(openForm.baseInicial) || 0,
      salchichas: Number(openForm.salchichas) || 0,
      panes: Number(openForm.panes) || 0,
      gaseosas: Number(openForm.gaseosas) || 0,
      quesos: Number(openForm.quesos) || 0,
      surtidos: [],
    };

    storageService.saveActiveShift(newShift);
    setActiveShift(newShift);
    setCloseForm({
      salchichasSobrantes: 0,
      panesSobrantes: 0,
      gaseosasSobrantes: 0,
      quesosSobrantes: 0,
      mermasSalchichas: 0,
      mermasPanes: 0,
      mermasGaseosas: 0,
      mermasQuesos: 0,
      nominaMonto: settings.sueldoDiario,
      nominaDeCaja: true,
      efectivoContadoTotal: newShift.baseInicial,
      transferencias: 0,
      gastosExtras: 0,
      notas: '',
    });
    setActiveTab('cierre');
    showNotification('Turno STREET DOGS iniciado correctamente.');
  };

  const handleRequestCancelShift = () => {
    setConfirmModal({
      title: '¿Cancelar turno activo?',
      body: 'Se descartarán los datos de apertura y surtidos sin guardar en el historial.',
      confirmText: 'Sí, cancelar turno',
      danger: true,
      onConfirm: () => {
        storageService.cancelActiveShift();
        setActiveShift(null);
        setConfirmModal(null);
        setActiveTab('apertura');
        showNotification('Turno cancelado.');
      },
    });
  };

  const handleAddRestock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;

    const s = Number(restockForm.salchichas) || 0;
    const p = Number(restockForm.panes) || 0;
    const g = Number(restockForm.gaseosas) || 0;
    const q = Number(restockForm.quesos) || 0;

    if (s + p + g + q <= 0) {
      showNotification('Agrega al menos 1 unidad para registrar el surtido.', 'error');
      return;
    }

    const newRestockEntry: RestockEntry = {
      id: `surtido_${Date.now()}`,
      hora: getCurrentTimeFormatted(),
      salchichas: s,
      panes: p,
      gaseosas: g,
      quesos: q,
      nota: restockForm.nota.trim(),
    };

    const updatedShift: ActiveShift = {
      ...activeShift,
      surtidos: [...(activeShift.surtidos || []), newRestockEntry],
    };

    storageService.saveActiveShift(updatedShift);
    setActiveShift(updatedShift);
    setRestockForm({
      salchichas: 0,
      panes: 0,
      gaseosas: 0,
      quesos: 0,
      nota: '',
    });
    showNotification('Insumos sumados al inventario disponible.');
  };

  const handleDeleteRestock = (restockId: string) => {
    if (!activeShift) return;
    const updatedShift: ActiveShift = {
      ...activeShift,
      surtidos: (activeShift.surtidos || []).filter((item) => item.id !== restockId),
    };
    storageService.saveActiveShift(updatedShift);
    setActiveShift(updatedShift);
    showNotification('Movimiento de surtido eliminado.');
  };

  const handleApplyExactCash = () => {
    if (!closingMath) return;
    setCloseForm((prev) => ({
      ...prev,
      efectivoContadoTotal: Math.max(0, closingMath.efectivoTotalEsperadoConBase),
    }));
    showNotification('Efectivo exacto esperado aplicado al conteo.');
  };

  const handleConfirmCloseShift = async () => {
    if (!activeShift || !inventoryTotals || !closingMath) return;

    if (closingMath.erroresInventario.length > 0) {
      showNotification(closingMath.erroresInventario[0], 'error');
      setConfirmModal(null);
      return;
    }

    const closedRecord: HistoryRecord = {
      id: activeShift.id,
      fecha: activeShift.fecha,
      empleado: activeShift.empleado,
      baseInicial: activeShift.baseInicial,
      inicial: inventoryTotals.inicial,
      surtidos: inventoryTotals.surtidosList,
      totalesSurtidos: inventoryTotals.surtidoSum,
      disponible: inventoryTotals.disponible,
      sobrantes: {
        salchichas: Number(closeForm.salchichasSobrantes) || 0,
        panes: Number(closeForm.panesSobrantes) || 0,
        gaseosas: Number(closeForm.gaseosasSobrantes) || 0,
        quesos: Number(closeForm.quesosSobrantes) || 0,
      },
      mermas: {
        salchichas: Number(closeForm.mermasSalchichas) || 0,
        panes: Number(closeForm.mermasPanes) || 0,
        gaseosas: Number(closeForm.mermasGaseosas) || 0,
        quesos: Number(closeForm.mermasQuesos) || 0,
      },
      calculos: {
        perrosVendidos: closingMath.perrosVendidos,
        gaseosasVendidas: closingMath.gaseosasVendidas,
        adicionesQuesoVendidas: closingMath.adicionesQuesoVendidas,
        panesConsumidos: closingMath.panesConsumidos,
        diferenciaPanes: closingMath.diferenciaPanes,
        ventaPerros: closingMath.ventaPerros,
        ventaGaseosas: closingMath.ventaGaseosas,
        ventaAdiciones: closingMath.ventaAdiciones,
        ventaBrutaTotal: closingMath.ventaBrutaTotal,
        ventaNetaTotal: closingMath.ventaNetaTotal,
      },
      nomina: {
        monto: closingMath.nominaMonto,
        pagadaDeCaja: closingMath.nominaDeCaja,
      },
      caja: {
        efectivoContadoTotal: closingMath.efectivoContadoTotal,
        efectivoNetoVentas: closingMath.efectivoNetoVentas,
        efectivoEsperadoEnCaja: closingMath.efectivoEsperadoEnCaja,
        transferencias: closingMath.transferencias,
        gastosExtras: closingMath.gastosExtras,
        diferenciaCaja: closingMath.diferenciaCaja,
      },
      notas: closeForm.notas.trim(),
      closedAt: new Date().toISOString(),
    };

    const result = await storageService.closeAndSaveShift(closedRecord, settings);

    if (result.error) {
      setSupabaseStatus('error');
      setSupabaseErrorDetail(result.error);
      setConfirmModal(null);
      showNotification(`No se pudo guardar en Supabase: ${result.error}`, 'error');
      return;
    }

    if (result.remote) {
      setSupabaseStatus('connected');
      const refreshed = await storageService.getHistory(settings);
      setHistory(refreshed.data);
    } else {
      setHistory((prev) => [result.savedRecord, ...prev]);
    }

    setActiveShift(null);
    setConfirmModal(null);
    setActiveTab('historial');
    setExpandedHistoryId(result.savedRecord.id);
    showNotification(
      result.remote
        ? 'Turno cerrado y guardado en Supabase.'
        : 'Turno cerrado y guardado localmente (Supabase pendiente).'
    );
  };

  const handleRequestCloseShift = () => {
    if (!closingMath) return;
    setConfirmModal({
      title: '¿Cerrar turno y guardar en historial?',
      body: `Ventas brutas: ${formatCOP(
        closingMath.ventaBrutaTotal
      )} · Nómina descontada: -${formatCOP(
        closingMath.nominaMonto
      )} · Ventas netas: ${formatCOP(
        closingMath.ventaNetaTotal
      )} · Diferencia de caja: ${
        closingMath.diferenciaCaja === 0
          ? '$ 0 (Cuadrado)'
          : formatCOP(closingMath.diferenciaCaja)
      }.`,
      confirmText: 'Sí, cerrar turno',
      danger: false,
      onConfirm: () => {
        void handleConfirmCloseShift();
      },
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: PosSettings = {
      precioPerro: Math.max(0, Number(settingsDraft.precioPerro) || 0),
      precioGaseosa: Math.max(0, Number(settingsDraft.precioGaseosa) || 0),
      precioAdicionQueso: Math.max(0, Number(settingsDraft.precioAdicionQueso) || 0),
      sueldoDiario: Math.max(0, Number(settingsDraft.sueldoDiario) || 0),
    };

    setIsSavingSettings(true);
    const result = await storageService.saveSettings(cleaned);
    setIsSavingSettings(false);

    if (result.error) {
      setSupabaseStatus('error');
      setSupabaseErrorDetail(result.error);
      showNotification(`Error al actualizar en Supabase: ${result.error}`, 'error');
      return;
    }

    if (result.remote) {
      setSupabaseStatus('connected');
    }

    setSettings(result.data);
    setSettingsDraft(result.data);
    setCloseForm((prev) => ({
      ...prev,
      nominaMonto: result.data.sueldoDiario,
    }));
    showNotification(
      result.remote
        ? 'Precios y sueldo diario actualizados en Supabase.'
        : 'Precios y sueldo diario guardados localmente (Supabase pendiente).'
    );
  };

  const handleExportCSV = () => {
    if (history.length === 0) {
      showNotification('No hay cierres en el historial para exportar.', 'error');
      return;
    }
    exportHistoryToCSV(history);
    showNotification('Archivo CSV descargado para Excel.');
  };

  const handleSeedSamples = async () => {
    setIsLoadingHistory(true);
    const result = await storageService.seedSampleHistory(settings);
    setIsLoadingHistory(false);

    if (result.error) {
      setSupabaseStatus('error');
      setSupabaseErrorDetail(result.error);
      showNotification(`No se pudieron insertar los ejemplos: ${result.error}`, 'error');
      return;
    }

    if (result.remote) {
      setSupabaseStatus('connected');
    }

    setHistory(result.data);
    setExpandedHistoryId(result.data[0]?.id ?? null);
    showNotification(
      result.remote
        ? 'Se insertaron 2 turnos de ejemplo en Supabase.'
        : 'Se cargaron 2 turnos de ejemplo en modo local.'
    );
  };

  const handleRequestDeleteRecord = (record: HistoryRecord) => {
    setConfirmModal({
      title: '¿Eliminar este registro?',
      body: `Se borrará permanentemente el cierre del ${record.fecha} (${record.empleado}).`,
      confirmText: 'Eliminar',
      danger: true,
      onConfirm: async () => {
        const result = await storageService.deleteHistoryRecord(record.id);
        setConfirmModal(null);

        if (result.error) {
          setSupabaseStatus('error');
          setSupabaseErrorDetail(result.error);
          showNotification(`No se pudo eliminar en Supabase: ${result.error}`, 'error');
          return;
        }

        if (result.remote) {
          setSupabaseStatus('connected');
        }

        setHistory((prev) => prev.filter((item) => item.id !== record.id));
        showNotification(
          result.remote
            ? 'Registro eliminado de Supabase.'
            : 'Registro eliminado del historial.'
        );
      },
    });
  };

  const connectionMeta = useMemo(() => {
    switch (supabaseStatus) {
      case 'connected':
        return {
          label: 'Supabase activo',
          shortLabel: 'Supabase',
          title: 'Conexión activa con Supabase. Haz clic para sincronizar.',
          icon: Cloud,
          className: 'text-[#10B981] hover:text-emerald-300',
        };
      case 'checking':
        return {
          label: 'Conectando...',
          shortLabel: 'Conectando',
          title: 'Verificando conexión con Supabase...',
          icon: RefreshCw,
          className: 'text-zinc-400',
        };
      case 'error':
        return {
          label: 'Supabase sin conexión',
          shortLabel: 'Sin conexión',
          title: supabaseErrorDetail
            ? `Error de Supabase: ${supabaseErrorDetail}. Haz clic para reintentar.`
            : 'Error de conexión con Supabase. Haz clic para reintentar.',
          icon: CloudOff,
          className: 'text-[#EF4444] hover:text-red-300',
        };
      default:
        return {
          label: 'Supabase pendiente',
          shortLabel: 'Pendiente',
          title:
            'Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY (o edita src/lib/supabase.ts) para conectar.',
          icon: CloudOff,
          className: 'text-[#FACC15] hover:text-yellow-300',
        };
    }
  }, [supabaseStatus, supabaseErrorDetail]);

  const ConnectionIcon = connectionMeta.icon;

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-zinc-100 flex flex-col pb-20 md:pb-12">
      {/* BARRA SUPERIOR */}
      <header className="sticky top-0 z-30 bg-[#0B0B0D]/95 backdrop-blur-md border-b border-zinc-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zona 1: Wordmark limpio de una línea */}
          <button
            type="button"
            onClick={() => setActiveTab(activeShift ? 'cierre' : 'apertura')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FACC15] rounded-lg"
          >
            <BrandMark className="w-14 h-9 sm:w-16 sm:h-11 shrink-0" />
            <span className="font-display text-lg sm:text-xl font-bold tracking-wider uppercase text-white">
              STREET <span className="text-[#FACC15]">DOGS</span>
            </span>
          </button>

          {/* Zona 2: Navegación principal (Desktop) */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#FACC15] font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#FACC15]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: Indicador de conexión Supabase + Acción contextual */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => void syncWithSupabase(true)}
              title={connectionMeta.title}
              aria-label={connectionMeta.label}
              className={`min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${connectionMeta.className}`}
            >
              <ConnectionIcon
                className={`w-4 h-4 shrink-0 ${
                  supabaseStatus === 'checking' ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden sm:inline">{connectionMeta.label}</span>
              <span className="sm:hidden">{connectionMeta.shortLabel}</span>
            </button>

            {activeShift ? (
              <button
                type="button"
                onClick={() => setActiveTab('cierre')}
                className="min-h-[38px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                Turno activo
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('apertura')}
                className="min-h-[38px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#141418] hover:bg-zinc-800 border border-zinc-700 text-zinc-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Abrir turno
              </button>
            )}
          </div>
        </div>
      </header>

      {/* NOTIFICACIÓN FLOTANTE */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 md:top-20 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md"
        >
          <div
            className={`px-4 py-3 rounded-xl shadow-2xl border flex items-center gap-2.5 text-sm font-semibold ${
              toast.type === 'error'
                ? 'bg-red-950 text-red-100 border-[#EF4444]'
                : 'bg-[#141418] text-zinc-100 border-[#FACC15]/60'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {activeTab === 'apertura' && (
          <AperturaView
            activeShift={activeShift}
            inventoryTotals={inventoryTotals}
            openForm={openForm}
            settings={settings}
            onChangeOpenForm={setOpenForm}
            onStartShift={handleStartShift}
            onGoToCierre={() => setActiveTab('cierre')}
            onRequestCancelShift={handleRequestCancelShift}
          />
        )}

        {activeTab === 'cierre' && (
          <CierreView
            activeShift={activeShift}
            inventoryTotals={inventoryTotals}
            closingMath={closingMath}
            settings={settings}
            restockForm={restockForm}
            closeForm={closeForm}
            onChangeRestockForm={setRestockForm}
            onAddRestock={handleAddRestock}
            onDeleteRestock={handleDeleteRestock}
            onChangeCloseForm={setCloseForm}
            onApplyExactCash={handleApplyExactCash}
            onRequestCloseShift={handleRequestCloseShift}
            onRequestCancelShift={handleRequestCancelShift}
            onGoToApertura={() => setActiveTab('apertura')}
          />
        )}

        {activeTab === 'historial' && (
          <HistorialView
            history={history}
            expandedHistoryId={expandedHistoryId}
            isLoading={isLoadingHistory}
            isRemoteConnected={supabaseStatus === 'connected'}
            onToggleExpand={(id) =>
              setExpandedHistoryId((prev) => (prev === id ? null : id))
            }
            onSeedSamples={() => void handleSeedSamples()}
            onExportCSV={handleExportCSV}
            onRequestDeleteRecord={handleRequestDeleteRecord}
            onNotify={showNotification}
          />
        )}

        {activeTab === 'precios' && (
          <PreciosView
            settings={settings}
            settingsDraft={settingsDraft}
            isSaving={isSavingSettings}
            onChangeDraft={setSettingsDraft}
            onSaveSettings={(e) => void handleSaveSettings(e)}
          />
        )}
      </main>

      {/* MODAL DE CONFIRMACIÓN */}
      <ConfirmModal modal={confirmModal} onClose={() => setConfirmModal(null)} />

      {/* BARRA DE NAVEGACIÓN INFERIOR FIJA (SOLO MÓVIL < md) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 bg-[#0B0B0D]/95 backdrop-blur-md border-t border-zinc-800 z-30 pb-safe"
      >
        <div className="grid grid-cols-4 h-15">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#FACC15] font-semibold' : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
