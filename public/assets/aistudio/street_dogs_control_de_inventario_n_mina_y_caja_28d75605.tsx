import React, { useState, useEffect, useMemo } from 'react';
import {
  ClipboardList,
  Calculator,
  History,
  Settings,
  Database,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  DollarSign,
  Smartphone,
  Wallet,
  Plus,
  Minus,
  Download,
  Trash2,
  User,
  Calendar,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Receipt,
  Info,
  Copy,
  Check,
  X,
  PackagePlus,
  Clock,
  BadgeDollarSign,
  Flame,
  ArrowRight,
  Eye
} from 'lucide-react';

// ============================================================================
// CAPA DE PERSISTENCIA (localStorage, lista para conectar a Supabase)
// ============================================================================
const STORAGE_KEYS = {
  SETTINGS: 'streetdogs_pos_settings_v5',
  ACTIVE_SHIFT: 'streetdogs_pos_active_shift_v5',
  HISTORY: 'streetdogs_pos_history_v5',
};

const DEFAULT_SETTINGS = {
  precioPerro: 7000,
  precioGaseosa: 3000,
  precioAdicionQueso: 2000,
  sueldoDiario: 50000,
};

const storageService = {
  getSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return settings;
  },

  getActiveShift() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_SHIFT);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveActiveShift(shiftData) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SHIFT, JSON.stringify(shiftData));
    return shiftData;
  },

  cancelActiveShift() {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_SHIFT);
  },

  getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  closeAndSaveShift(closedRecord) {
    const history = this.getHistory();
    const updated = [closedRecord, ...history];
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_SHIFT);
    return updated;
  },

  deleteHistoryRecord(id) {
    const history = this.getHistory();
    const updated = history.filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  },

  seedSampleHistory(settings) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    // Ejemplo 1: Turno cuadrado exactamente ($0 diferencia) con surtido y nómina pagada desde caja
    const v1Perros = 50 * settings.precioPerro;
    const v1Gaseosas = 40 * settings.precioGaseosa;
    const v1Queso = 15 * settings.precioAdicionQueso;
    const v1Bruta = v1Perros + v1Gaseosas + v1Queso; // $500.000 con defaults
    const nomina1 = settings.sueldoDiario; // $50.000
    const v1Neta = v1Bruta - nomina1; // $450.000
    const trans1 = 150000;
    const efecEsp1 = v1Bruta - trans1 - nomina1; // $300.000

    // Ejemplo 2: Turno con nómina pagada por fuera y novedad de panes
    const v2Perros = 42 * settings.precioPerro;
    const v2Gaseosas = 30 * settings.precioGaseosa;
    const v2Queso = 10 * settings.precioAdicionQueso;
    const v2Bruta = v2Perros + v2Gaseosas + v2Queso;
    const nomina2 = settings.sueldoDiario;
    const gastos2 = 10000;
    const v2Neta = v2Bruta - nomina2 - gastos2;
    const trans2 = 180000;
    const efecEsp2 = v2Bruta - trans2 - gastos2;

    const samples = [
      {
        id: `demo_${Date.now()}_1`,
        fecha: yesterday.toISOString().split('T')[0],
        empleado: 'Gloria Restrepo',
        baseInicial: 50000,
        inicial: { salchichas: 40, panes: 40, gaseosas: 36, quesos: 15 },
        surtidos: [
          {
            id: 'sup_1',
            hora: '08:40 p. m.',
            salchichas: 15,
            panes: 15,
            gaseosas: 12,
            quesos: 5,
            nota: 'Pedido extra noche',
          },
        ],
        totalesSurtidos: { salchichas: 15, panes: 15, gaseosas: 12, quesos: 5 },
        disponible: { salchichas: 55, panes: 55, gaseosas: 48, quesos: 20 },
        sobrantes: { salchichas: 5, panes: 5, gaseosas: 8, quesos: 5 },
        mermas: { salchichas: 0, panes: 0, gaseosas: 0, quesos: 0 },
        calculos: {
          perrosVendidos: 50,
          gaseosasVendidas: 40,
          adicionesQuesoVendidas: 15,
          panesConsumidos: 50,
          diferenciaPanes: 0,
          ventaPerros: v1Perros,
          ventaGaseosas: v1Gaseosas,
          ventaAdiciones: v1Queso,
          ventaBrutaTotal: v1Bruta,
          ventaNetaTotal: v1Neta,
        },
        nomina: {
          monto: nomina1,
          pagadaDeCaja: true,
        },
        caja: {
          efectivoContadoTotal: 50000 + efecEsp1,
          efectivoNetoVentas: efecEsp1,
          efectivoEsperadoEnCaja: efecEsp1,
          transferencias: trans1,
          gastosExtras: 0,
          diferenciaCaja: 0,
        },
        notas: 'Se surtió en la noche y se pagó el día con efectivo de caja. Cuadre exacto en $0.',
        closedAt: yesterday.toISOString(),
      },
      {
        id: `demo_${Date.now()}_2`,
        fecha: twoDaysAgo.toISOString().split('T')[0],
        empleado: 'Carlos Andrés',
        baseInicial: 50000,
        inicial: { salchichas: 50, panes: 50, gaseosas: 36, quesos: 20 },
        surtidos: [],
        totalesSurtidos: { salchichas: 0, panes: 0, gaseosas: 0, quesos: 0 },
        disponible: { salchichas: 50, panes: 50, gaseosas: 36, quesos: 20 },
        sobrantes: { salchichas: 8, panes: 6, gaseosas: 6, quesos: 10 },
        mermas: { salchichas: 0, panes: 0, gaseosas: 0, quesos: 0 },
        calculos: {
          perrosVendidos: 42,
          gaseosasVendidas: 30,
          adicionesQuesoVendidas: 10,
          panesConsumidos: 44,
          diferenciaPanes: 2,
          ventaPerros: v2Perros,
          ventaGaseosas: v2Gaseosas,
          ventaAdiciones: v2Queso,
          ventaBrutaTotal: v2Bruta,
          ventaNetaTotal: v2Neta,
        },
        nomina: {
          monto: nomina2,
          pagadaDeCaja: false,
        },
        caja: {
          efectivoContadoTotal: 50000 + (efecEsp2 - 4000),
          efectivoNetoVentas: efecEsp2 - 4000,
          efectivoEsperadoEnCaja: efecEsp2,
          transferencias: trans2,
          gastosExtras: gastos2,
          diferenciaCaja: -4000,
        },
        notas: 'Nómina pagada por transferencia externa. Se compró hielo ($10.000). Faltaron 2 panes.',
        closedAt: twoDaysAgo.toISOString(),
      },
    ];

    const current = this.getHistory();
    const merged = [...samples, ...current];
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(merged));
    return merged;
  },
};

// ============================================================================
// UTILIDADES DE FORMATO Y SQL SUPABASE
// ============================================================================
const formatCOP = (value) => {
  const num = Number(value) || 0;
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(Math.round(num));
  return `${sign}$ ${abs.toLocaleString('es-CO')}`;
};

const getTodayISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
};

const getCurrentTimeFormatted = () => {
  return new Date().toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const SUPABASE_SQL_SCHEMA = `-- Ejecuta este script en el SQL Editor de Supabase (STREET DOGS):

create table if not exists public.configuracion (
  id int primary key default 1,
  precio_perro numeric not null default 7000,
  precio_gaseosa numeric not null default 3000,
  precio_adicion_queso numeric not null default 2000,
  sueldo_diario numeric not null default 50000,
  updated_at timestamptz default now()
);

insert into public.configuracion (id, precio_perro, precio_gaseosa, precio_adicion_queso, sueldo_diario)
values (1, 7000, 3000, 2000, 50000)
on conflict (id) do nothing;

create table if not exists public.turnos (
  id uuid default gen_random_uuid() primary key,
  fecha date not null default current_date,
  empleado text not null,
  estado text not null default 'cerrado',
  base_inicial numeric not null default 0,

  -- Inventario Inicial
  salchichas_inicial int not null default 0,
  panes_inicial int not null default 0,
  gaseosas_inicial int not null default 0,
  quesos_inicial int not null default 0,

  -- Surtimiento durante el turno
  surtido_salchichas int not null default 0,
  surtido_panes int not null default 0,
  surtido_gaseosas int not null default 0,
  surtido_quesos int not null default 0,
  surtidos jsonb default '[]'::jsonb,

  -- Sobrantes y Mermas al Cierre
  salchichas_sobrantes int default 0,
  panes_sobrantes int default 0,
  gaseosas_sobrantes int default 0,
  quesos_sobrantes int default 0,
  mermas jsonb default '{"salchichas":0,"panes":0,"gaseosas":0,"quesos":0}'::jsonb,

  -- Resultados Calculados
  perros_vendidos int default 0,
  gaseosas_vendidas int default 0,
  adiciones_queso_vendidas int default 0,
  panes_consumidos int default 0,
  diferencia_panes int default 0,

  -- Nómina Diaria (siempre se resta de las ventas brutas para obtener ventas netas)
  nomina_pagada numeric default 0,
  pago_desde_caja boolean default true,

  -- Ventas Brutas, Ventas Netas y Cuadre Físico de Caja (COP)
  ventas_brutas numeric default 0,
  gastos_caja numeric default 0,
  ventas_netas numeric default 0,
  efectivo_contado numeric default 0,
  efectivo_neto_ventas numeric default 0,
  efectivo_esperado_caja numeric default 0,
  transferencias numeric default 0,
  diferencia_caja numeric default 0,
  notas text,
  created_at timestamptz default now()
);`;

// ============================================================================
// COMPONENTES DE INPUT REUTILIZABLES (ESTÉTICA URBANA #0B0B0D / #141418)
// ============================================================================
function StepperInput({ label, subtitle, value, onChange, min = 0, max = 9999, icon, compact = false }) {
  const handleStep = (delta) => {
    const next = Math.max(min, Math.min(max, (Number(value) || 0) + delta));
    onChange(next);
  };

  return (
    <div
      className={`bg-[#141418] border border-zinc-800/90 rounded-xl shadow-sm flex items-center justify-between gap-2.5 ${
        compact ? 'p-2.5' : 'p-3.5'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && (
          <div
            className={`${
              compact ? 'w-8 h-8 text-base' : 'w-10 h-10 text-xl'
            } rounded-lg bg-[#0B0B0D] border border-[#FACC15]/30 flex items-center justify-center shrink-0`}
          >
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <p className="font-bold text-zinc-100 text-sm leading-tight truncate">{label}</p>
          {subtitle && <p className="text-xs text-zinc-400 mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label={`Disminuir ${label}`}
          className={`${
            compact ? 'w-8 h-8' : 'w-10 h-10'
          } rounded-lg bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 text-zinc-200 border border-zinc-700 flex items-center justify-center transition-colors`}
        >
          <Minus className="w-4 h-4" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value === '' ? '' : value}
          onChange={(e) => {
            const val = e.target.value;
            if (val === '') {
              onChange('');
            } else {
              onChange(Math.max(min, parseInt(val, 10) || 0));
            }
          }}
          onBlur={() => {
            if (value === '') onChange(0);
          }}
          className={`${
            compact ? 'w-14 h-8 text-sm' : 'w-16 h-10 text-base'
          } text-center font-extrabold text-[#FACC15] bg-[#0B0B0D] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-[#FACC15]`}
        />
        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label={`Aumentar ${label}`}
          className={`${
            compact ? 'w-8 h-8' : 'w-10 h-10'
          } rounded-lg bg-[#FACC15] hover:bg-yellow-300 active:bg-yellow-500 text-[#0B0B0D] font-bold flex items-center justify-center transition-colors shadow-sm`}
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}

function CurrencyInput({ label, helper, value, onChange, icon: Icon, accentColor = 'yellow' }) {
  const ringMap = {
    yellow: 'focus:ring-[#FACC15] focus:border-[#FACC15]',
    emerald: 'focus:ring-[#10B981] focus:border-[#10B981]',
    red: 'focus:ring-[#EF4444] focus:border-[#EF4444]',
  };

  return (
    <div className="bg-[#141418] border border-zinc-800/90 rounded-xl p-3.5 shadow-sm">
      <label className="block text-sm font-bold text-zinc-100 mb-1">{label}</label>
      {helper && <p className="text-xs text-zinc-400 mb-2.5 leading-relaxed">{helper}</p>}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#FACC15]">
          {Icon ? <Icon className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
        </div>
        <input
          type="number"
          inputMode="numeric"
          min="0"
          step="500"
          placeholder="0"
          value={value === 0 ? '' : value}
          onChange={(e) => {
            const num = parseInt(e.target.value, 10);
            onChange(isNaN(num) ? 0 : Math.max(0, num));
          }}
          className={`w-full pl-10 pr-4 py-2.5 bg-[#0B0B0D] border border-zinc-700 rounded-lg font-extrabold text-white text-base focus:outline-none focus:ring-2 ${ringMap[accentColor]}`}
        />
        <div className="mt-1.5 flex items-center justify-between text-xs text-zinc-400">
          <span>Valor formateado (COP):</span>
          <span className="font-bold text-[#FACC15]">{formatCOP(value)}</span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL: STREET DOGS
// ============================================================================
export default function App() {
  const [activeTab, setActiveTab] = useState('apertura');

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [activeShift, setActiveShift] = useState(null);
  const [history, setHistory] = useState([]);
  const [toast, setToast] = useState(null);

  // Formulario: Apertura de Turno
  const [openForm, setOpenForm] = useState({
    fecha: getTodayISO(),
    empleado: '',
    baseInicial: 50000,
    salchichas: 50,
    panes: 50,
    gaseosas: 36,
    quesos: 20,
  });

  // Formulario: Surtimiento durante el turno activo
  const [restockForm, setRestockForm] = useState({
    salchichas: 0,
    panes: 0,
    gaseosas: 0,
    quesos: 0,
    nota: '',
  });
  const [showRestockPanel, setShowRestockPanel] = useState(true);

  // Formulario: Cierre de Turno y Nómina Diaria
  const [closeForm, setCloseForm] = useState({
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
  const [showMermas, setShowMermas] = useState(false);

  // UI Auxiliar
  const [confirmModal, setConfirmModal] = useState(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);
  const [settingsDraft, setSettingsDraft] = useState(DEFAULT_SETTINGS);
  const [copiedSql, setCopiedSql] = useState(false);

  const showNotification = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    const loadedSettings = storageService.getSettings();
    const loadedShift = storageService.getActiveShift();
    const loadedHistory = storageService.getHistory();

    setSettings(loadedSettings);
    setSettingsDraft(loadedSettings);
    setActiveShift(loadedShift);
    setHistory(loadedHistory);

    if (loadedShift) {
      setActiveTab('cierre');
      setCloseForm((prev) => ({
        ...prev,
        nominaMonto: loadedSettings.sueldoDiario,
        efectivoContadoTotal: loadedShift.baseInicial || 0,
      }));
    } else {
      setCloseForm((prev) => ({
        ...prev,
        nominaMonto: loadedSettings.sueldoDiario,
      }));
    }
  }, []);

  // ==========================================================================
  // CÁLCULO DE INVENTARIO DISPONIBLE (INICIAL + SURTIDO)
  // ==========================================================================
  const inventoryTotals = useMemo(() => {
    if (!activeShift) return null;

    const surtidosList = activeShift.surtidos || [];
    const surtidoSum = surtidosList.reduce(
      (acc, item) => ({
        salchichas: acc.salchichas + (Number(item.salchichas) || 0),
        panes: acc.panes + (Number(item.panes) || 0),
        gaseosas: acc.gaseosas + (Number(item.gaseosas) || 0),
        quesos: acc.quesos + (Number(item.quesos) || 0),
      }),
      { salchichas: 0, panes: 0, gaseosas: 0, quesos: 0 }
    );

    const inicial = {
      salchichas: Number(activeShift.salchichas) || 0,
      panes: Number(activeShift.panes) || 0,
      gaseosas: Number(activeShift.gaseosas) || 0,
      quesos: Number(activeShift.quesos) || 0,
    };

    const disponible = {
      salchichas: inicial.salchichas + surtidoSum.salchichas,
      panes: inicial.panes + surtidoSum.panes,
      gaseosas: inicial.gaseosas + surtidoSum.gaseosas,
      quesos: inicial.quesos + surtidoSum.quesos,
    };

    return { inicial, surtidoSum, disponible, surtidosList };
  }, [activeShift]);

  // ==========================================================================
  // CÁLCULOS EN TIEMPO REAL DEL CIERRE, NÓMINA Y CUADRE FÍSICO DE CAJA
  // ==========================================================================
  const closingMath = useMemo(() => {
    if (!activeShift || !inventoryTotals) return null;

    const { disponible } = inventoryTotals;

    const sSob = Number(closeForm.salchichasSobrantes) || 0;
    const pSob = Number(closeForm.panesSobrantes) || 0;
    const gSob = Number(closeForm.gaseosasSobrantes) || 0;
    const qSob = Number(closeForm.quesosSobrantes) || 0;

    const sMer = Number(closeForm.mermasSalchichas) || 0;
    const pMer = Number(closeForm.mermasPanes) || 0;
    const gMer = Number(closeForm.mermasGaseosas) || 0;
    const qMer = Number(closeForm.mermasQuesos) || 0;

    // 1. Unidades vendidas
    const perrosVendidos = Math.max(0, disponible.salchichas - sSob - sMer);
    const panesConsumidos = Math.max(0, disponible.panes - pSob - pMer);
    const gaseosasVendidas = Math.max(0, disponible.gaseosas - gSob - gMer);
    const adicionesQuesoVendidas = Math.max(0, disponible.quesos - qSob - qMer);

    // 2. Auditoría cruzada de panes vs perros vendidos (salchichas)
    const diferenciaPanes = panesConsumidos - perrosVendidos;

    // 3. Ventas Totales Brutas del Día (COP)
    const ventaPerros = perrosVendidos * (Number(settings.precioPerro) || 0);
    const ventaGaseosas = gaseosasVendidas * (Number(settings.precioGaseosa) || 0);
    const ventaAdiciones = adicionesQuesoVendidas * (Number(settings.precioAdicionQueso) || 0);
    const ventaBrutaTotal = ventaPerros + ventaGaseosas + ventaAdiciones;

    // 4. Nómina Diaria y Otros Gastos (siempre se restan de las Ventas Totales Brutas)
    const nominaMonto = Math.max(0, Number(closeForm.nominaMonto) || 0);
    const nominaDeCaja = Boolean(closeForm.nominaDeCaja);
    const nominaRestadaDeCaja = nominaDeCaja ? nominaMonto : 0;
    const gastosExtras = Math.max(0, Number(closeForm.gastosExtras) || 0);

    // Ventas Netas Reales del Día = Ventas Totales Brutas - Nómina Diaria - Otros Gastos
    const ventaNetaTotal = ventaBrutaTotal - nominaMonto - gastosExtras;

    // 5. Cuadre Físico de Caja con guía en vivo
    const baseInicial = Number(activeShift.baseInicial) || 0;
    const efectivoContadoTotal = Number(closeForm.efectivoContadoTotal) || 0;
    const efectivoNetoVentas = efectivoContadoTotal - baseInicial;
    const transferencias = Number(closeForm.transferencias) || 0;

    // Efectivo físico esperado en caja (sin contar la base inicial)
    const efectivoEsperadoEnCaja =
      ventaBrutaTotal - transferencias - nominaRestadaDeCaja - gastosExtras;

    // Total efectivo físico esperado incluyendo la base inicial
    const efectivoTotalEsperadoConBase = baseInicial + efectivoEsperadoEnCaja;

    // Dinero total reportado recibido (Efectivo neto + Transferencias)
    const totalReportado = efectivoNetoVentas + transferencias;

    // Dinero esperado a quedar después de descontar salidas de caja
    const dineroEsperadoNetoCaja = ventaBrutaTotal - nominaRestadaDeCaja - gastosExtras;

    // Diferencia de Caja: $0 cuando coincide exactamente
    const diferenciaCaja = totalReportado - dineroEsperadoNetoCaja;

    const erroresInventario = [];
    if (sSob + sMer > disponible.salchichas)
      erroresInventario.push('Salchichas sobrantes + mermas superan el total disponible');
    if (pSob + pMer > disponible.panes)
      erroresInventario.push('Panes sobrantes + mermas superan el total disponible');
    if (gSob + gMer > disponible.gaseosas)
      erroresInventario.push('Gaseosas sobrantes + mermas superan el total disponible');
    if (qSob + qMer > disponible.quesos)
      erroresInventario.push('Quesos sobrantes + mermas superan el total disponible');

    return {
      perrosVendidos,
      panesConsumidos,
      gaseosasVendidas,
      adicionesQuesoVendidas,
      diferenciaPanes,
      ventaPerros,
      ventaGaseosas,
      ventaAdiciones,
      ventaBrutaTotal,
      nominaMonto,
      nominaDeCaja,
      nominaRestadaDeCaja,
      gastosExtras,
      ventaNetaTotal,
      baseInicial,
      efectivoContadoTotal,
      efectivoNetoVentas,
      transferencias,
      efectivoEsperadoEnCaja,
      efectivoTotalEsperadoConBase,
      totalReportado,
      dineroEsperadoNetoCaja,
      diferenciaCaja,
      erroresInventario,
    };
  }, [activeShift, inventoryTotals, closeForm, settings]);

  // ==========================================================================
  // ACCIONES DE TURNO Y SURTIMIENTO
  // ==========================================================================
  const handleStartShift = (e) => {
    e.preventDefault();
    if (!openForm.empleado.trim()) {
      showNotification('Escribe el nombre del empleado encargado.', 'error');
      return;
    }

    const newShift = {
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
    showNotification('¡Turno STREET DOGS iniciado!');
  };

  const handleAddRestock = (e) => {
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

    const newRestockEntry = {
      id: `surtido_${Date.now()}`,
      hora: getCurrentTimeFormatted(),
      salchichas: s,
      panes: p,
      gaseosas: g,
      quesos: q,
      nota: restockForm.nota.trim(),
    };

    const updatedShift = {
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

  const handleDeleteRestock = (restockId) => {
    if (!activeShift) return;
    const updatedShift = {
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

  const handleConfirmCloseShift = () => {
    if (!activeShift || !inventoryTotals || !closingMath) return;

    if (closingMath.erroresInventario.length > 0) {
      showNotification(closingMath.erroresInventario[0], 'error');
      setConfirmModal(null);
      return;
    }

    const closedRecord = {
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

    const updatedHistory = storageService.closeAndSaveShift(closedRecord);
    setHistory(updatedHistory);
    setActiveShift(null);
    setConfirmModal(null);
    setActiveTab('historial');
    setExpandedHistoryId(closedRecord.id);
    showNotification('¡Turno cerrado y guardado en el historial!');
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const cleaned = {
      precioPerro: Math.max(0, Number(settingsDraft.precioPerro) || 0),
      precioGaseosa: Math.max(0, Number(settingsDraft.precioGaseosa) || 0),
      precioAdicionQueso: Math.max(0, Number(settingsDraft.precioAdicionQueso) || 0),
      sueldoDiario: Math.max(0, Number(settingsDraft.sueldoDiario) || 0),
    };
    const saved = storageService.saveSettings(cleaned);
    setSettings(saved);
    setSettingsDraft(saved);
    setCloseForm((prev) => ({
      ...prev,
      nominaMonto: saved.sueldoDiario,
    }));
    showNotification('Precios y sueldo diario actualizados.');
  };

  const handleExportCSV = () => {
    if (history.length === 0) {
      showNotification('No hay cierres en el historial para exportar.', 'error');
      return;
    }

    const headers = [
      'Fecha',
      'Empleado',
      'Perros Vendidos (Salchichas)',
      'Gaseosas Vendidas',
      'Adiciones Queso',
      'Panes Consumidos',
      'Diferencia Panes',
      'Ventas Brutas Totales (COP)',
      '(-) Nomina Diaria Restada (COP)',
      'Metodo Pago Nomina',
      '(-) Otros Gastos Caja (COP)',
      '(=) Ventas Netas Reales (COP)',
      'Base Inicial (COP)',
      'Efectivo Contado Total (COP)',
      'Efectivo Neto Ventas (COP)',
      'Efectivo Esperado Caja (COP)',
      'Transferencias (COP)',
      'Diferencia Cuadre Caja (COP)',
      'Notas',
    ];

    const rows = history.map((h) => {
      const ventaBruta = h.calculos.ventaBrutaTotal ?? 0;
      const nominaMonto = h.nomina?.monto ?? 0;
      const gastos = h.caja.gastosExtras ?? 0;
      const ventaNeta = h.calculos.ventaNetaTotal ?? ventaBruta - nominaMonto - gastos;

      return [
        h.fecha,
        `"${(h.empleado || '').replace(/"/g, '""')}"`,
        h.calculos.perrosVendidos,
        h.calculos.gaseosasVendidas,
        h.calculos.adicionesQuesoVendidas,
        h.calculos.panesConsumidos ?? h.calculos.perrosVendidos,
        h.calculos.diferenciaPanes ?? 0,
        ventaBruta,
        nominaMonto,
        h.nomina?.pagadaDeCaja ? 'Pagada en efectivo de la caja' : 'Pagada por fuera / transferencia',
        gastos,
        ventaNeta,
        h.baseInicial,
        h.caja.efectivoContadoTotal,
        h.caja.efectivoNetoVentas,
        h.caja.efectivoEsperadoEnCaja ?? 0,
        h.caja.transferencias,
        h.caja.diferenciaCaja,
        `"${(h.notas || '').replace(/"/g, '""')}"`,
      ];
    });

    const csvContent =
      '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `streetdogs_cierres_${getTodayISO()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotification('Archivo CSV descargado para Excel.');
  };

  const handleCopySql = () => {
    navigator.clipboard?.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
    showNotification('Script SQL copiado al portapapeles.');
  };

  // ==========================================================================
  // INTERFAZ PRINCIPAL (#0B0B0D, #141418, #FACC15, #EF4444, #10B981)
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-zinc-100 flex flex-col font-sans pb-24 selection:bg-[#FACC15] selection:text-[#0B0B0D]">
      {/* CABECERA SUPERIOR */}
      <header className="bg-[#0B0B0D]/95 backdrop-blur-md border-b border-zinc-800/90 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EF4444] via-red-600 to-[#FACC15] flex items-center justify-center text-2xl shadow-md shadow-red-950/60 shrink-0">
              🌭
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-black text-base sm:text-lg leading-none tracking-wider text-white uppercase">
                  STREET <span className="text-[#FACC15]">DOGS</span>
                </h1>
                <Flame className="w-4 h-4 text-[#EF4444] fill-[#EF4444]" />
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                Control de Inventario, Nómina y Caja
              </p>
            </div>
          </div>

          {activeShift ? (
            <button
              type="button"
              onClick={() => setActiveTab('cierre')}
              className="flex items-center gap-1.5 bg-[#FACC15]/15 border border-[#FACC15]/50 text-[#FACC15] px-3 py-1.5 rounded-full text-xs font-bold hover:bg-[#FACC15]/25 transition"
            >
              <span className="w-2 h-2 rounded-full bg-[#FACC15] animate-ping" />
              Turno Activo
            </button>
          ) : (
            <span className="bg-[#141418] border border-zinc-800 text-zinc-400 px-3 py-1.5 rounded-full text-xs font-semibold">
              Punto Cerrado
            </span>
          )}
        </div>
      </header>

      {/* NOTIFICACIÓN FLOTANTE */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md">
          <div
            className={`px-4 py-3 rounded-xl shadow-2xl border flex items-center gap-2.5 text-sm font-bold ${
              toast.type === 'error'
                ? 'bg-red-950 text-red-100 border-[#EF4444]'
                : 'bg-[#141418] text-[#FACC15] border-[#FACC15]/60'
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
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-5 space-y-5">
        {/* ====================================================================
            PESTAÑA 1: APERTURA DE TURNO
           ==================================================================== */}
        {activeTab === 'apertura' && (
          <section className="space-y-4">
            {activeShift && inventoryTotals ? (
              <div className="bg-[#141418] border-2 border-[#FACC15]/50 rounded-2xl p-5 space-y-4 shadow-lg">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/40 flex items-center justify-center text-[#FACC15] shrink-0">
                    <Flame className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#FACC15]">
                      Turno en Curso · Apertura Bloqueada
                    </span>
                    <h2 className="text-lg font-extrabold text-white mt-0.5">
                      {activeShift.empleado} · {activeShift.fecha}
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      Base inicial:{' '}
                      <strong className="text-[#FACC15]">{formatCOP(activeShift.baseInicial)}</strong>.
                      Para abrir un nuevo turno primero debes cerrar o cancelar el turno activo en{' '}
                      <strong className="text-[#FACC15]">Cierre</strong>.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 bg-[#0B0B0D] p-3 rounded-xl border border-zinc-800 text-center">
                  <div>
                    <span className="text-[11px] text-zinc-400 block">🌭 Salchichas</span>
                    <span className="font-black text-base text-white">
                      {inventoryTotals.disponible.salchichas}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-400 block">🥖 Panes</span>
                    <span className="font-black text-base text-white">
                      {inventoryTotals.disponible.panes}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-400 block">🥤 Gaseosas</span>
                    <span className="font-black text-base text-white">
                      {inventoryTotals.disponible.gaseosas}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-400 block">🧀 Quesos</span>
                    <span className="font-black text-base text-white">
                      {inventoryTotals.disponible.quesos}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('cierre')}
                    className="flex-1 bg-gradient-to-r from-[#EF4444] to-[#FACC15] hover:opacity-95 text-[#0B0B0D] font-black py-3.5 px-5 rounded-xl shadow-md flex items-center justify-center gap-2 text-sm uppercase tracking-wide transition"
                  >
                    <Calculator className="w-5 h-5" />
                    Ir al Cierre / Surtir
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmModal({
                        title: '¿Cancelar turno activo?',
                        body: 'Se eliminará este turno abierto sin guardar datos en el historial.',
                        confirmText: 'Sí, cancelar turno',
                        danger: true,
                        onConfirm: () => {
                          storageService.cancelActiveShift();
                          setActiveShift(null);
                          setConfirmModal(null);
                          showNotification('Turno cancelado.');
                        },
                      })
                    }
                    className="sm:w-auto bg-[#0B0B0D] hover:bg-red-950/60 text-[#EF4444] border border-red-800/70 font-bold py-3.5 px-4 rounded-xl text-xs uppercase tracking-wide transition"
                  >
                    Cancelar Turno
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleStartShift} className="space-y-4">
                <div className="bg-[#141418] rounded-2xl p-4 sm:p-5 border border-zinc-800/90 space-y-4">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-widest text-[#EF4444]">
                      Inicio de Jornada
                    </span>
                    <h2 className="text-lg font-extrabold text-white">Apertura de Turno</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Ingresa la base de dinero y los insumos iniciales entregados al empleado.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                        Fecha del turno
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#FACC15] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="date"
                          required
                          value={openForm.fecha}
                          onChange={(e) => setOpenForm({ ...openForm, fecha: e.target.value })}
                          className="w-full pl-9 pr-3 py-2.5 bg-[#0B0B0D] border border-zinc-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                        Nombre del empleado
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#FACC15] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="Ej. Gloria Restrepo"
                          value={openForm.empleado}
                          onChange={(e) => setOpenForm({ ...openForm, empleado: e.target.value })}
                          className="w-full pl-9 pr-3 py-2.5 bg-[#0B0B0D] border border-zinc-700 rounded-xl text-sm font-bold text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <CurrencyInput
                  label="Base de caja inicial (Sencillo en efectivo)"
                  helper="Se descuenta automáticamente del efectivo contado al final del turno."
                  value={openForm.baseInicial}
                  onChange={(val) => setOpenForm({ ...openForm, baseInicial: val })}
                  icon={Wallet}
                />

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xs font-extrabold text-[#FACC15] uppercase tracking-wider">
                      Insumos Iniciales Entregados
                    </h3>
                    <span className="text-xs text-zinc-500">Podrás surtir más en Cierre</span>
                  </div>

                  <StepperInput
                    icon="🌭"
                    label="Salchichas iniciales"
                    subtitle="Base para calcular perros vendidos"
                    value={openForm.salchichas}
                    onChange={(val) => setOpenForm({ ...openForm, salchichas: val })}
                  />

                  <StepperInput
                    icon="🥖"
                    label="Panes iniciales"
                    subtitle="Auditoría cruzada contra salchichas"
                    value={openForm.panes}
                    onChange={(val) => setOpenForm({ ...openForm, panes: val })}
                  />

                  <StepperInput
                    icon="🥤"
                    label="Gaseosas iniciales"
                    subtitle="Unidades entregadas"
                    value={openForm.gaseosas}
                    onChange={(val) => setOpenForm({ ...openForm, gaseosas: val })}
                  />

                  <StepperInput
                    icon="🧀"
                    label="Porciones de queso iniciales"
                    subtitle="Adiciones independientes (no se restan por perro)"
                    value={openForm.quesos}
                    onChange={(val) => setOpenForm({ ...openForm, quesos: val })}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#EF4444] via-red-600 to-[#FACC15] hover:opacity-95 text-[#0B0B0D] font-black py-4 px-5 rounded-xl shadow-lg shadow-red-950/40 flex items-center justify-center gap-2 text-base uppercase tracking-wide transition active:scale-[0.99]"
                >
                  <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                  Iniciar Turno STREET DOGS
                </button>
              </form>
            )}
          </section>
        )}

        {/* ====================================================================
            PESTAÑA 2: CIERRE (SURTIMIENTO + SOBRANTES + NÓMINA + CUADRE)
           ==================================================================== */}
        {activeTab === 'cierre' && (
          <section className="space-y-4">
            {!activeShift || !inventoryTotals || !closingMath ? (
              <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#0B0B0D] border border-zinc-800 mx-auto flex items-center justify-center text-3xl">
                  🌭
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-extrabold text-white">No hay turno abierto</h2>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                    Primero debes registrar la apertura del día con los insumos iniciales y la base de caja.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('apertura')}
                  className="inline-flex items-center gap-2 bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] font-black px-5 py-3 rounded-xl text-sm uppercase tracking-wide transition"
                >
                  <ClipboardList className="w-4 h-4" />
                  Ir a Apertura de Turno
                </button>
              </div>
            ) : (
              <>
                {/* 1. RESUMEN DE INVENTARIO DISPONIBLE DEL TURNO */}
                <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#FACC15] font-black">
                        Turno Activo · {activeShift.fecha}
                      </span>
                      <h2 className="font-extrabold text-base text-white">
                        Empleado: {activeShift.empleado}
                      </h2>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Base inicial:{' '}
                        <strong className="text-[#FACC15]">{formatCOP(activeShift.baseInicial)}</strong>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmModal({
                          title: '¿Cancelar turno activo?',
                          body: 'Se descartarán los datos de apertura y surtidos sin guardar en el historial.',
                          confirmText: 'Sí, cancelar',
                          danger: true,
                          onConfirm: () => {
                            storageService.cancelActiveShift();
                            setActiveShift(null);
                            setConfirmModal(null);
                            setActiveTab('apertura');
                            showNotification('Turno cancelado.');
                          },
                        })
                      }
                      className="text-xs font-bold text-[#EF4444] hover:text-red-300 bg-red-950/60 border border-red-800/70 px-3 py-1.5 rounded-lg transition"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2 bg-[#0B0B0D] rounded-xl p-2.5 text-center border border-zinc-800">
                    <div>
                      <span className="text-[11px] text-zinc-400 block">🌭 Salchichas</span>
                      <span className="font-black text-base text-white">
                        {inventoryTotals.disponible.salchichas}
                      </span>
                      <span className="block text-[10px] text-zinc-500">
                        {inventoryTotals.inicial.salchichas}
                        {inventoryTotals.surtidoSum.salchichas > 0 && (
                          <span className="text-[#FACC15] font-bold">
                            +{inventoryTotals.surtidoSum.salchichas}
                          </span>
                        )}
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-zinc-400 block">🥖 Panes</span>
                      <span className="font-black text-base text-white">
                        {inventoryTotals.disponible.panes}
                      </span>
                      <span className="block text-[10px] text-zinc-500">
                        {inventoryTotals.inicial.panes}
                        {inventoryTotals.surtidoSum.panes > 0 && (
                          <span className="text-[#FACC15] font-bold">
                            +{inventoryTotals.surtidoSum.panes}
                          </span>
                        )}
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-zinc-400 block">🥤 Gaseosas</span>
                      <span className="font-black text-base text-white">
                        {inventoryTotals.disponible.gaseosas}
                      </span>
                      <span className="block text-[10px] text-zinc-500">
                        {inventoryTotals.inicial.gaseosas}
                        {inventoryTotals.surtidoSum.gaseosas > 0 && (
                          <span className="text-[#FACC15] font-bold">
                            +{inventoryTotals.surtidoSum.gaseosas}
                          </span>
                        )}
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-zinc-400 block">🧀 Quesos</span>
                      <span className="font-black text-base text-white">
                        {inventoryTotals.disponible.quesos}
                      </span>
                      <span className="block text-[10px] text-zinc-500">
                        {inventoryTotals.inicial.quesos}
                        {inventoryTotals.surtidoSum.quesos > 0 && (
                          <span className="text-[#FACC15] font-bold">
                            +{inventoryTotals.surtidoSum.quesos}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. SURTIMIENTO / AGREGAR INSUMOS DURANTE EL TURNO */}
                <div className="bg-[#141418] border border-[#FACC15]/40 rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowRestockPanel(!showRestockPanel)}
                    className="w-full p-4 bg-[#FACC15]/10 flex items-center justify-between text-left hover:bg-[#FACC15]/15 transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#FACC15] text-[#0B0B0D] flex items-center justify-center shrink-0">
                        <PackagePlus className="w-5 h-5 stroke-[2.5]" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-white">
                          Surtimiento / Agregar Insumos en el Turno
                        </h3>
                        <p className="text-xs text-[#FACC15]/80">
                          Suma reposiciones de salchichas, panes, gaseosas o queso.
                        </p>
                      </div>
                    </div>
                    {showRestockPanel ? (
                      <ChevronUp className="w-4 h-4 text-[#FACC15] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#FACC15] shrink-0" />
                    )}
                  </button>

                  {showRestockPanel && (
                    <div className="p-4 space-y-3 border-t border-zinc-800">
                      <form onSubmit={handleAddRestock} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <StepperInput
                            compact
                            icon="🌭"
                            label="+ Salchichas"
                            value={restockForm.salchichas}
                            onChange={(val) => setRestockForm({ ...restockForm, salchichas: val })}
                          />
                          <StepperInput
                            compact
                            icon="🥖"
                            label="+ Panes"
                            value={restockForm.panes}
                            onChange={(val) => setRestockForm({ ...restockForm, panes: val })}
                          />
                          <StepperInput
                            compact
                            icon="🥤"
                            label="+ Gaseosas"
                            value={restockForm.gaseosas}
                            onChange={(val) => setRestockForm({ ...restockForm, gaseosas: val })}
                          />
                          <StepperInput
                            compact
                            icon="🧀"
                            label="+ Quesos"
                            value={restockForm.quesos}
                            onChange={(val) => setRestockForm({ ...restockForm, quesos: val })}
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            placeholder="Nota opcional (ej. Pedido extra 9pm)"
                            value={restockForm.nota}
                            onChange={(e) => setRestockForm({ ...restockForm, nota: e.target.value })}
                            className="flex-1 px-3 py-2.5 bg-[#0B0B0D] border border-zinc-700 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                          />
                          <button
                            type="submit"
                            className="bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 transition shrink-0"
                          >
                            <Plus className="w-4 h-4 stroke-[2.5]" />
                            Sumar al Inventario
                          </button>
                        </div>
                      </form>

                      {inventoryTotals.surtidosList.length > 0 && (
                        <div className="pt-2 border-t border-zinc-800 space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                            Historial de surtidos del turno ({inventoryTotals.surtidosList.length})
                          </p>
                          <div className="space-y-1.5">
                            {inventoryTotals.surtidosList.map((mov) => (
                              <div
                                key={mov.id}
                                className="flex items-center justify-between gap-2 bg-[#0B0B0D] border border-zinc-800 rounded-xl px-3 py-2 text-xs"
                              >
                                <div className="space-y-0.5 min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5 font-bold text-zinc-100">
                                    <span className="inline-flex items-center gap-1 text-zinc-400 font-normal">
                                      <Clock className="w-3 h-3" /> {mov.hora}
                                    </span>
                                    {mov.salchichas > 0 && (
                                      <span className="bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30 px-1.5 py-0.5 rounded">
                                        +{mov.salchichas} 🌭
                                      </span>
                                    )}
                                    {mov.panes > 0 && (
                                      <span className="bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30 px-1.5 py-0.5 rounded">
                                        +{mov.panes} 🥖
                                      </span>
                                    )}
                                    {mov.gaseosas > 0 && (
                                      <span className="bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30 px-1.5 py-0.5 rounded">
                                        +{mov.gaseosas} 🥤
                                      </span>
                                    )}
                                    {mov.quesos > 0 && (
                                      <span className="bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30 px-1.5 py-0.5 rounded">
                                        +{mov.quesos} 🧀
                                      </span>
                                    )}
                                  </div>
                                  {mov.nota && (
                                    <p className="text-zinc-400 truncate">Nota: {mov.nota}</p>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteRestock(mov.id)}
                                  title="Eliminar surtido"
                                  className="p-1.5 text-zinc-500 hover:text-[#EF4444] hover:bg-red-950/50 rounded-lg transition shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 3. CONTEO DE SOBRANTES Y MERMAS AL CIERRE */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xs font-extrabold text-[#FACC15] uppercase tracking-wider">
                      1. Sobrantes y Mermas al Cierre
                    </h3>
                    <span className="text-xs text-zinc-500">Sobre total disponible</span>
                  </div>

                  <StepperInput
                    icon="🌭"
                    label="Salchichas sobrantes"
                    subtitle={`Disponible: ${inventoryTotals.disponible.salchichas} → Perros vendidos: ${closingMath.perrosVendidos}`}
                    value={closeForm.salchichasSobrantes}
                    max={inventoryTotals.disponible.salchichas}
                    onChange={(val) => setCloseForm({ ...closeForm, salchichasSobrantes: val })}
                  />

                  <StepperInput
                    icon="🥖"
                    label="Panes sobrantes"
                    subtitle={`Disponible: ${inventoryTotals.disponible.panes} → Consumidos: ${closingMath.panesConsumidos}`}
                    value={closeForm.panesSobrantes}
                    max={inventoryTotals.disponible.panes}
                    onChange={(val) => setCloseForm({ ...closeForm, panesSobrantes: val })}
                  />

                  <StepperInput
                    icon="🥤"
                    label="Gaseosas sobrantes"
                    subtitle={`Disponible: ${inventoryTotals.disponible.gaseosas} → Vendidas: ${closingMath.gaseosasVendidas}`}
                    value={closeForm.gaseosasSobrantes}
                    max={inventoryTotals.disponible.gaseosas}
                    onChange={(val) => setCloseForm({ ...closeForm, gaseosasSobrantes: val })}
                  />

                  <StepperInput
                    icon="🧀"
                    label="Quesos sobrantes (porciones)"
                    subtitle={`Disponible: ${inventoryTotals.disponible.quesos} → Adiciones vendidas: ${closingMath.adicionesQuesoVendidas}`}
                    value={closeForm.quesosSobrantes}
                    max={inventoryTotals.disponible.quesos}
                    onChange={(val) => setCloseForm({ ...closeForm, quesosSobrantes: val })}
                  />

                  {/* Acordeón Opcional de Mermas */}
                  <div className="bg-[#141418] border border-zinc-800 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowMermas(!showMermas)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold text-zinc-300 hover:bg-zinc-800/60 transition"
                    >
                      <span className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
                        Reportar Mermas / Dañados (Opcional)
                      </span>
                      {showMermas ? (
                        <ChevronUp className="w-4 h-4 text-zinc-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-400" />
                      )}
                    </button>

                    {showMermas && (
                      <div className="p-3.5 pt-2 border-t border-zinc-800 bg-[#0B0B0D]/70 space-y-2.5">
                        <p className="text-xs text-zinc-400">
                          Las unidades dañadas o caídas se descuentan del inventario sin cobrarse como venta.
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-xs font-bold text-zinc-300 block mb-1">
                              🌭 Salchichas dañadas
                            </label>
                            <input
                              type="number"
                              min="0"
                              max={inventoryTotals.disponible.salchichas}
                              value={closeForm.mermasSalchichas}
                              onChange={(e) =>
                                setCloseForm({
                                  ...closeForm,
                                  mermasSalchichas: Math.max(0, parseInt(e.target.value, 10) || 0),
                                })
                              }
                              className="w-full px-3 py-2 bg-[#141418] border border-zinc-700 rounded-lg text-sm font-bold text-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-zinc-300 block mb-1">
                              🥖 Panes dañados
                            </label>
                            <input
                              type="number"
                              min="0"
                              max={inventoryTotals.disponible.panes}
                              value={closeForm.mermasPanes}
                              onChange={(e) =>
                                setCloseForm({
                                  ...closeForm,
                                  mermasPanes: Math.max(0, parseInt(e.target.value, 10) || 0),
                                })
                              }
                              className="w-full px-3 py-2 bg-[#141418] border border-zinc-700 rounded-lg text-sm font-bold text-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-zinc-300 block mb-1">
                              🥤 Gaseosas dañadas
                            </label>
                            <input
                              type="number"
                              min="0"
                              max={inventoryTotals.disponible.gaseosas}
                              value={closeForm.mermasGaseosas}
                              onChange={(e) =>
                                setCloseForm({
                                  ...closeForm,
                                  mermasGaseosas: Math.max(0, parseInt(e.target.value, 10) || 0),
                                })
                              }
                              className="w-full px-3 py-2 bg-[#141418] border border-zinc-700 rounded-lg text-sm font-bold text-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-zinc-300 block mb-1">
                              🧀 Quesos dañados
                            </label>
                            <input
                              type="number"
                              min="0"
                              max={inventoryTotals.disponible.quesos}
                              value={closeForm.mermasQuesos}
                              onChange={(e) =>
                                setCloseForm({
                                  ...closeForm,
                                  mermasQuesos: Math.max(0, parseInt(e.target.value, 10) || 0),
                                })
                              }
                              className="w-full px-3 py-2 bg-[#141418] border border-zinc-700 rounded-lg text-sm font-bold text-white"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ALERTAS DE INVENTARIO Y AUDITORÍA CRUZADA DE PANES */}
                {closingMath.erroresInventario.length > 0 && (
                  <div className="bg-red-950 border border-[#EF4444] rounded-xl p-3.5 text-red-100 text-xs font-bold flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                    <div>{closingMath.erroresInventario.join('. ')}</div>
                  </div>
                )}

                {closingMath.diferenciaPanes !== 0 && (
                  <div className="bg-red-950/90 border-2 border-[#EF4444] rounded-xl p-3.5 flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" />
                    <div className="text-xs text-red-100">
                      <p className="font-black text-sm text-[#FACC15]">
                        ⚠️ Auditoría Cruzada de Panes
                      </p>
                      <p className="mt-1 leading-relaxed">
                        Se vendieron <strong>{closingMath.perrosVendidos} perritos (salchichas)</strong>, pero se consumieron{' '}
                        <strong>{closingMath.panesConsumidos} panes</strong>.{' '}
                        {closingMath.diferenciaPanes > 0 ? (
                          <span>
                            Faltan <strong className="text-[#FACC15]">{closingMath.diferenciaPanes} pan(es)</strong> frente a las salchichas vendidas.
                          </span>
                        ) : (
                          <span>
                            Sobran <strong className="text-[#FACC15]">{Math.abs(closingMath.diferenciaPanes)} pan(es)</strong> frente a las salchichas vendidas.
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {/* 4. DESGLOSE DE VENTAS TOTALES BRUTAS */}
                <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-[#FACC15] uppercase tracking-wider">
                      2. Ventas Calculadas por Inventario
                    </h3>
                    <Receipt className="w-4 h-4 text-[#EF4444]" />
                  </div>

                  <div className="divide-y divide-zinc-800 text-sm">
                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white">
                          🌭 Perritos Calientes ({closingMath.perrosVendidos} und)
                        </span>
                        <span className="block text-xs text-zinc-400">
                          Por salchichas · {closingMath.perrosVendidos} × {formatCOP(settings.precioPerro)}
                        </span>
                      </div>
                      <span className="font-extrabold text-white">
                        {formatCOP(closingMath.ventaPerros)}
                      </span>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white">
                          🥤 Gaseosas ({closingMath.gaseosasVendidas} und)
                        </span>
                        <span className="block text-xs text-zinc-400">
                          {closingMath.gaseosasVendidas} × {formatCOP(settings.precioGaseosa)}
                        </span>
                      </div>
                      <span className="font-extrabold text-white">
                        {formatCOP(closingMath.ventaGaseosas)}
                      </span>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white">
                          🧀 Adiciones de Queso ({closingMath.adicionesQuesoVendidas} und)
                        </span>
                        <span className="block text-xs text-zinc-400">
                          Independiente · {closingMath.adicionesQuesoVendidas} × {formatCOP(settings.precioAdicionQueso)}
                        </span>
                      </div>
                      <span className="font-extrabold text-white">
                        {formatCOP(closingMath.ventaAdiciones)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#0B0B0D] border border-[#FACC15]/40 rounded-xl p-3.5 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-zinc-400 block">
                        Ventas Totales Brutas ($)
                      </span>
                      <span className="text-[11px] text-[#FACC15] font-semibold">
                        Antes de restar nómina y gastos
                      </span>
                    </div>
                    <span className="text-xl font-black text-[#FACC15]">
                      {formatCOP(closingMath.ventaBrutaTotal)}
                    </span>
                  </div>
                </div>

                {/* 5. MÓDULO DE NÓMINA DIARIA DEL EMPLEADO */}
                <div className="bg-[#141418] border-2 border-[#EF4444]/60 rounded-2xl p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#EF4444] text-white flex items-center justify-center shrink-0">
                      <BadgeDollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">
                        3. Nómina Diaria del Empleado ({activeShift.empleado})
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Se resta de las Ventas Totales Brutas para obtener Ventas Netas Reales
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#FACC15]">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1000"
                      value={closeForm.nominaMonto === 0 ? '' : closeForm.nominaMonto}
                      onChange={(e) => {
                        const num = parseInt(e.target.value, 10);
                        setCloseForm({
                          ...closeForm,
                          nominaMonto: isNaN(num) ? 0 : Math.max(0, num),
                        });
                      }}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0D] border border-zinc-700 rounded-xl font-extrabold text-white text-base focus:outline-none focus:ring-2 focus:ring-[#EF4444]"
                    />
                    <div className="mt-1 flex justify-between text-xs text-zinc-400">
                      <span>Valor nómina a restar:</span>
                      <span className="font-bold text-[#EF4444]">
                        - {formatCOP(closeForm.nominaMonto)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-bold text-zinc-200">
                      ¿Cómo se pagó la nómina de este turno?
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCloseForm({ ...closeForm, nominaDeCaja: true })}
                        className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 ${
                          closeForm.nominaDeCaja
                            ? 'bg-[#EF4444]/20 border-[#EF4444] text-white'
                            : 'bg-[#0B0B0D] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${
                            closeForm.nominaDeCaja
                              ? 'border-[#FACC15] bg-[#FACC15]'
                              : 'border-zinc-600'
                          }`}
                        >
                          {closeForm.nominaDeCaja && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0B0B0D]" />
                          )}
                        </div>
                        <div>
                          <span className="text-xs font-extrabold block">
                            Pagada en efectivo de la caja
                          </span>
                          <span className="text-[11px] opacity-80 block mt-0.5">
                            Resta de ventas netas y descuenta el efectivo físico esperado en caja.
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCloseForm({ ...closeForm, nominaDeCaja: false })}
                        className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 ${
                          !closeForm.nominaDeCaja
                            ? 'bg-[#FACC15]/15 border-[#FACC15] text-white'
                            : 'bg-[#0B0B0D] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${
                            !closeForm.nominaDeCaja
                              ? 'border-[#FACC15] bg-[#FACC15]'
                              : 'border-zinc-600'
                          }`}
                        >
                          {!closeForm.nominaDeCaja && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0B0B0D]" />
                          )}
                        </div>
                        <div>
                          <span className="text-xs font-extrabold block">
                            Pagada por fuera / transferencia
                          </span>
                          <span className="text-[11px] opacity-80 block mt-0.5">
                            Resta de ventas netas sin descontar efectivo físico de la caja.
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 6. TARJETA DE VENTAS NETAS REALES DEL DÍA */}
                <div className="bg-[#141418] border-2 border-[#FACC15] rounded-2xl p-4 sm:p-5 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-[#FACC15]">
                      Ventas Netas Reales del Día
                    </span>
                    <BadgeDollarSign className="w-5 h-5 text-[#FACC15]" />
                  </div>

                  <div className="space-y-2 text-sm border-y border-zinc-800 py-3">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-200 font-semibold">
                        Ventas Totales Brutas ($):
                      </span>
                      <span className="font-extrabold text-white">
                        {formatCOP(closingMath.ventaBrutaTotal)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[#EF4444]">
                      <span>
                        (-) Nómina Diaria{' '}
                        <span className="text-[11px] text-zinc-400">
                          ({closingMath.nominaDeCaja ? 'efectivo de caja' : 'por fuera / transf.'})
                        </span>
                        :
                      </span>
                      <span className="font-extrabold">
                        - {formatCOP(closingMath.nominaMonto)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[#EF4444]">
                      <span>(-) Otros Gastos Operativos ($):</span>
                      <span className="font-extrabold">
                        - {formatCOP(closingMath.gastosExtras)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-0.5">
                    <div>
                      <span className="font-black text-sm sm:text-base text-white block">
                        (=) Ventas Netas Reales:
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        Utilidad neta tras descontar nómina y gastos
                      </span>
                    </div>
                    <span
                      className={`text-2xl font-black ${
                        closingMath.ventaNetaTotal >= 0 ? 'text-[#FACC15]' : 'text-[#EF4444]'
                      }`}
                    >
                      {formatCOP(closingMath.ventaNetaTotal)}
                    </span>
                  </div>
                </div>

                {/* 7. INGRESO DE DINERO RECIBIDO + GUÍA VISUAL EN VIVO */}
                <div className="space-y-3">
                  <h3 className="text-xs font-extrabold text-[#FACC15] uppercase tracking-wider px-1">
                    4. Dinero Recibido y Gastos de Caja (COP)
                  </h3>

                  <CurrencyInput
                    label="Total Transferencias (Nequi / Bancolombia / Daviplata)"
                    helper="Suma de pagos digitales recibidos durante el turno."
                    value={closeForm.transferencias}
                    onChange={(val) => setCloseForm({ ...closeForm, transferencias: val })}
                    icon={Smartphone}
                    accentColor="yellow"
                  />

                  <CurrencyInput
                    label="Otros Gastos Operativos pagados de caja (Opcional)"
                    helper="Ej. hielo, servilletas o bolsas pagadas con efectivo de caja."
                    value={closeForm.gastosExtras}
                    onChange={(val) => setCloseForm({ ...closeForm, gastosExtras: val })}
                    icon={DollarSign}
                    accentColor="red"
                  />

                  {/* GUÍA VISUAL EN VIVO ANTES DE CONTAR EL EFECTIVO */}
                  <div className="bg-[#141418] border border-[#10B981]/50 rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-[#10B981] shrink-0" />
                        <span className="text-xs font-black uppercase tracking-wider text-[#10B981]">
                          Guía en Vivo · Efectivo Esperado
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyExactCash}
                        className="text-[11px] font-black bg-[#10B981]/20 hover:bg-[#10B981]/30 text-[#10B981] border border-[#10B981]/40 px-2.5 py-1 rounded-lg transition"
                      >
                        Aplicar Exacto
                      </button>
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed">
                      Con las ventas, transferencias y salidas registradas, en la caja física debería quedar:
                    </p>

                    <div className="grid grid-cols-2 gap-2 bg-[#0B0B0D] p-3 rounded-xl border border-zinc-800 text-xs">
                      <div>
                        <span className="text-zinc-400 block">Efectivo físico de ventas:</span>
                        <span className="font-black text-base text-[#10B981]">
                          {formatCOP(closingMath.efectivoEsperadoEnCaja)}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block">Total en caja (con base):</span>
                        <span className="font-black text-base text-white">
                          {formatCOP(closingMath.efectivoTotalEsperadoConBase)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <CurrencyInput
                    label="Efectivo Total Contado en Caja (incluyendo base inicial)"
                    helper={`Base inicial (${formatCOP(closingMath.baseInicial)}) se descuenta sola → Efectivo Neto de Ventas: ${formatCOP(closingMath.efectivoNetoVentas)}`}
                    value={closeForm.efectivoContadoTotal}
                    onChange={(val) => setCloseForm({ ...closeForm, efectivoContadoTotal: val })}
                    icon={Wallet}
                    accentColor="emerald"
                  />

                  <div className="bg-[#141418] border border-zinc-800 rounded-xl p-3.5">
                    <label className="block text-sm font-bold text-zinc-100 mb-1.5">
                      Observaciones del cierre (Opcional)
                    </label>
                    <textarea
                      rows="2"
                      placeholder="Ej. Todo cuadrado en $0, sobraron 5 panes frescos..."
                      value={closeForm.notas}
                      onChange={(e) => setCloseForm({ ...closeForm, notas: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0B0B0D] border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                    />
                  </div>
                </div>

                {/* 8. TARJETA CUADRE FÍSICO DE CAJA */}
                <div
                  className={`rounded-2xl p-5 border-2 shadow-xl space-y-3 transition-colors ${
                    closingMath.diferenciaCaja === 0
                      ? 'bg-emerald-950/90 border-[#10B981] text-emerald-50'
                      : closingMath.diferenciaCaja < 0
                      ? 'bg-red-950/90 border-[#EF4444] text-red-50'
                      : 'bg-amber-950/85 border-[#FACC15] text-amber-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider opacity-90">
                      Cuadre Físico de Caja
                    </span>
                    {closingMath.diferenciaCaja === 0 ? (
                      <span className="inline-flex items-center gap-1 bg-[#10B981] text-[#0B0B0D] text-xs font-black px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" /> $ 0 (Cuadrado)
                      </span>
                    ) : closingMath.diferenciaCaja < 0 ? (
                      <span className="inline-flex items-center gap-1 bg-[#EF4444] text-white text-xs font-black px-3 py-1 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" /> Faltan {formatCOP(Math.abs(closingMath.diferenciaCaja))}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-[#FACC15] text-[#0B0B0D] text-xs font-black px-3 py-1 rounded-full">
                        <Info className="w-3.5 h-3.5" /> Sobran +{formatCOP(closingMath.diferenciaCaja)}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs sm:text-sm border-y border-white/15 py-3">
                    <div className="flex justify-between">
                      <span>Dinero Reportado (Efectivo Neto + Transf.):</span>
                      <span className="font-bold">
                        {formatCOP(closingMath.totalReportado)}
                      </span>
                    </div>
                    <div className="flex justify-between opacity-90">
                      <span>Dinero Esperado tras salidas de caja:</span>
                      <span className="font-bold">
                        {formatCOP(closingMath.dineroEsperadoNetoCaja)}
                      </span>
                    </div>
                    <div className="flex justify-between opacity-80">
                      <span>Efectivo físico esperado en caja (sin base):</span>
                      <span className="font-bold">
                        {formatCOP(closingMath.efectivoEsperadoEnCaja)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-0.5">
                    <span className="font-extrabold text-base">Diferencia de Caja:</span>
                    <span
                      className={`text-2xl font-black ${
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
                </div>

                {/* BOTÓN CERRAR TURNO Y GUARDAR EN HISTORIAL */}
                <button
                  type="button"
                  onClick={() =>
                    setConfirmModal({
                      title: '¿Cerrar Turno y Guardar en Historial?',
                      body: `Ventas brutas: ${formatCOP(
                        closingMath.ventaBrutaTotal
                      )} · Nómina restada: -${formatCOP(
                        closingMath.nominaMonto
                      )} · Ventas netas: ${formatCOP(
                        closingMath.ventaNetaTotal
                      )} · Diferencia de caja: ${
                        closingMath.diferenciaCaja === 0
                          ? '$ 0 (Cuadrado)'
                          : formatCOP(closingMath.diferenciaCaja)
                      }.`,
                      confirmText: 'Sí, Cerrar Turno',
                      danger: false,
                      onConfirm: handleConfirmCloseShift,
                    })
                  }
                  className="w-full bg-gradient-to-r from-[#EF4444] via-red-600 to-[#FACC15] hover:opacity-95 text-[#0B0B0D] font-black py-4 px-5 rounded-xl shadow-lg flex items-center justify-center gap-2 text-base uppercase tracking-wide transition active:scale-[0.99]"
                >
                  <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                  Cerrar Turno y Guardar en Historial
                </button>
              </>
            )}
          </section>
        )}

        {/* ====================================================================
            PESTAÑA 3: HISTORIAL DE CIERRES
           ==================================================================== */}
        {activeTab === 'historial' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#141418] p-4 rounded-2xl border border-zinc-800">
              <div>
                <h2 className="text-lg font-extrabold text-white">Historial de Cierres</h2>
                <p className="text-xs text-zinc-400">
                  {history.length} {history.length === 1 ? 'turno cerrado' : 'turnos cerrados'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {history.length === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const seeded = storageService.seedSampleHistory(settings);
                      setHistory(seeded);
                      showNotification('Se cargaron 2 turnos de ejemplo.');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15] text-xs font-bold hover:bg-[#FACC15]/25 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Cargar Ejemplos
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] text-xs font-black uppercase tracking-wide transition"
                >
                  <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                  Exportar .CSV
                </button>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-8 text-center space-y-2">
                <p className="text-3xl">🌭</p>
                <h3 className="font-bold text-white">Sin cierres registrados aún</h3>
                <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                  Al cerrar un turno o cargar datos de ejemplo verás el detalle de ventas brutas, nómina restada, ventas netas y cuadre aquí.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => {
                  const isExpanded = expandedHistoryId === item.id;
                  const diff = item.caja.diferenciaCaja;
                  const diffPanes = item.calculos.diferenciaPanes ?? 0;
                  const ventaBruta = item.calculos.ventaBrutaTotal ?? 0;
                  const nominaMonto = item.nomina?.monto ?? 0;
                  const gastosMonto = item.caja.gastosExtras ?? 0;
                  const ventaNeta =
                    item.calculos.ventaNetaTotal ?? ventaBruta - nominaMonto - gastosMonto;

                  return (
                    <div
                      key={item.id}
                      className="bg-[#141418] border border-zinc-800 rounded-2xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedHistoryId(isExpanded ? null : item.id)}
                        className="w-full p-4 text-left hover:bg-zinc-800/40 transition space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-white text-sm">{item.fecha}</span>
                              <span className="text-xs text-zinc-600">•</span>
                              <span className="text-xs font-bold text-[#FACC15]">
                                {item.empleado}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-xs text-zinc-300">
                              <span className="bg-[#0B0B0D] border border-zinc-800 px-2 py-0.5 rounded-md font-semibold">
                                🌭 {item.calculos.perrosVendidos}
                              </span>
                              <span className="bg-[#0B0B0D] border border-zinc-800 px-2 py-0.5 rounded-md font-semibold">
                                🥤 {item.calculos.gaseosasVendidas}
                              </span>
                              <span className="bg-[#0B0B0D] border border-zinc-800 px-2 py-0.5 rounded-md font-semibold">
                                🧀 {item.calculos.adicionesQuesoVendidas}
                              </span>
                              <span className="bg-red-950/70 border border-red-800/60 text-red-200 px-2 py-0.5 rounded-md font-semibold">
                                💵 Nómina: -{formatCOP(nominaMonto)}
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">
                              Ventas Netas
                            </span>
                            <span className="block font-black text-[#FACC15] text-sm">
                              {formatCOP(ventaNeta)}
                            </span>
                            {diff === 0 ? (
                              <span className="inline-block mt-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40">
                                Diferencia de Caja: $ 0 (Cuadrado)
                              </span>
                            ) : (
                              <span className="inline-block mt-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40">
                                {diff > 0
                                  ? `Diferencia: +${formatCOP(diff)} (Sobran)`
                                  : `Diferencia: ${formatCOP(diff)} (Faltan)`}
                              </span>
                            )}
                          </div>
                        </div>

                        {diffPanes !== 0 && (
                          <div className="text-[11px] font-bold text-[#FACC15] bg-[#FACC15]/10 border border-[#FACC15]/30 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-[#FACC15]" />
                            Auditoría panes:{' '}
                            {diffPanes > 0
                              ? `Faltaron ${diffPanes}`
                              : `Sobraron ${Math.abs(diffPanes)}`}
                          </div>
                        )}
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-4 pt-2 border-t border-zinc-800 bg-[#0B0B0D]/80 space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-2.5 bg-[#141418] p-3 rounded-xl border border-zinc-800">
                            <div>
                              <span className="text-zinc-400 block">Ventas Totales Brutas:</span>
                              <span className="font-extrabold text-white text-sm">
                                {formatCOP(ventaBruta)}
                              </span>
                            </div>
                            <div>
                              <span className="text-zinc-400 block">
                                Ventas Netas Reales:
                              </span>
                              <span className="font-extrabold text-[#FACC15] text-sm">
                                {formatCOP(ventaNeta)}
                              </span>
                            </div>
                            <div>
                              <span className="text-zinc-400 block">Efectivo Neto Ventas:</span>
                              <span className="font-bold text-[#10B981]">
                                {formatCOP(item.caja.efectivoNetoVentas)}
                              </span>
                            </div>
                            <div>
                              <span className="text-zinc-400 block">Transferencias:</span>
                              <span className="font-bold text-sky-400">
                                {formatCOP(item.caja.transferencias)}
                              </span>
                            </div>
                            <div className="col-span-2 pt-1.5 border-t border-zinc-800 flex items-center justify-between">
                              <span className="text-zinc-400">(-) Nómina diaria restada:</span>
                              <span className="font-bold text-[#EF4444]">
                                - {formatCOP(nominaMonto)} (
                                {item.nomina?.pagadaDeCaja
                                  ? 'Pagada en efectivo de la caja'
                                  : 'Pagada por fuera / transf.'}
                                )
                              </span>
                            </div>
                          </div>

                          <div className="bg-[#141418] p-3 rounded-xl border border-zinc-800 space-y-1.5">
                            <p className="font-bold text-[#FACC15]">
                              Inventario (Inicial + Surtido → Sobrante):
                            </p>
                            <div className="grid grid-cols-2 gap-1.5 text-zinc-300">
                              <span className="inline-flex items-center gap-1">
                                🌭 Salchichas: {item.inicial.salchichas}
                                {(item.totalesSurtidos?.salchichas ?? 0) > 0 &&
                                  `+${item.totalesSurtidos.salchichas}`}{' '}
                                <ArrowRight className="w-3 h-3 text-zinc-500" /> {item.sobrantes.salchichas}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                🥖 Panes: {item.inicial.panes}
                                {(item.totalesSurtidos?.panes ?? 0) > 0 &&
                                  `+${item.totalesSurtidos.panes}`}{' '}
                                <ArrowRight className="w-3 h-3 text-zinc-500" /> {item.sobrantes.panes}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                🥤 Gaseosas: {item.inicial.gaseosas}
                                {(item.totalesSurtidos?.gaseosas ?? 0) > 0 &&
                                  `+${item.totalesSurtidos.gaseosas}`}{' '}
                                <ArrowRight className="w-3 h-3 text-zinc-500" /> {item.sobrantes.gaseosas}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                🧀 Quesos: {item.inicial.quesos}
                                {(item.totalesSurtidos?.quesos ?? 0) > 0 &&
                                  `+${item.totalesSurtidos.quesos}`}{' '}
                                <ArrowRight className="w-3 h-3 text-zinc-500" /> {item.sobrantes.quesos}
                              </span>
                            </div>
                          </div>

                          {item.notas && (
                            <p className="text-zinc-300 italic bg-[#141418] p-2.5 rounded-lg border border-zinc-800">
                              “{item.notas}”
                            </p>
                          )}

                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmModal({
                                  title: '¿Eliminar este registro?',
                                  body: `Se borrará permanentemente el cierre del ${item.fecha} (${item.empleado}).`,
                                  confirmText: 'Eliminar',
                                  danger: true,
                                  onConfirm: () => {
                                    const updated = storageService.deleteHistoryRecord(item.id);
                                    setHistory(updated);
                                    setConfirmModal(null);
                                    showNotification('Registro eliminado.');
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 text-[#EF4444] hover:text-red-300 font-bold px-2.5 py-1.5 rounded-lg hover:bg-red-950/60 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Eliminar registro
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ====================================================================
            PESTAÑA 4: PRECIOS Y SUELDO DIARIO
           ==================================================================== */}
        {activeTab === 'precios' && (
          <section className="space-y-4">
            <form
              onSubmit={handleSaveSettings}
              className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4"
            >
              <div>
                <span className="text-[11px] font-black uppercase tracking-widest text-[#FACC15]">
                  Tarifas STREET DOGS
                </span>
                <h2 className="text-lg font-extrabold text-white">Precios y Sueldo Diario (COP)</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Configura los precios de venta y el sueldo diario base del empleado.
                </p>
              </div>

              <div className="space-y-3">
                <CurrencyInput
                  label="🌭 Precio Perrito Caliente"
                  helper="Perro sencillo (se calcula por salchicha vendida)."
                  value={settingsDraft.precioPerro}
                  onChange={(val) => setSettingsDraft({ ...settingsDraft, precioPerro: val })}
                />

                <CurrencyInput
                  label="🥤 Precio Gaseosa"
                  helper="Valor de venta unitario de cada gaseosa."
                  value={settingsDraft.precioGaseosa}
                  onChange={(val) => setSettingsDraft({ ...settingsDraft, precioGaseosa: val })}
                />

                <CurrencyInput
                  label="🧀 Precio Adición de Queso"
                  helper="Valor por cada porción adicional de queso independiente."
                  value={settingsDraft.precioAdicionQueso}
                  onChange={(val) =>
                    setSettingsDraft({ ...settingsDraft, precioAdicionQueso: val })
                  }
                />

                <CurrencyInput
                  label="💵 Sueldo Diario Empleado / Nómina por día"
                  helper="Valor base de nómina diaria que se resta de las ventas totales del día."
                  value={settingsDraft.sueldoDiario}
                  onChange={(val) => setSettingsDraft({ ...settingsDraft, sueldoDiario: val })}
                  icon={BadgeDollarSign}
                  accentColor="red"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#EF4444] to-[#FACC15] hover:opacity-95 text-[#0B0B0D] font-black py-3.5 px-4 rounded-xl shadow-md uppercase tracking-wide text-sm transition"
              >
                Guardar Precios y Sueldo
              </button>
            </form>
          </section>
        )}

        {/* ====================================================================
            PESTAÑA 5: SUPABASE SQL
           ==================================================================== */}
        {activeTab === 'sql' && (
          <section className="space-y-4">
            <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15] flex items-center justify-center shrink-0">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-white">Esquema SQL Supabase</h2>
                    <p className="text-xs text-zinc-400">
                      Tablas <code>configuracion</code> y <code>turnos</code> completas.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopySql}
                  className="bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D] px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition"
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 stroke-[2.5]" /> Copiar SQL
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">
                Copia y ejecuta este script en el <strong className="text-white">SQL Editor</strong> de{' '}
                <strong className="text-[#FACC15]">Supabase</strong> para crear tu base de datos en producción:
              </p>

              <pre className="bg-[#0B0B0D] border border-zinc-800 text-[#FACC15] p-3.5 rounded-xl overflow-x-auto text-[11px] leading-relaxed font-mono">
                {SUPABASE_SQL_SCHEMA}
              </pre>
            </div>
          </section>
        )}
      </main>

      {/* MODAL DE CONFIRMACIÓN */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#141418] rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-zinc-700 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-extrabold text-white text-base">{confirmModal.title}</h3>
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">{confirmModal.body}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2.5 rounded-xl border border-zinc-700 text-zinc-300 font-bold text-sm hover:bg-zinc-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className={`px-4 py-2.5 rounded-xl font-black text-sm shadow-sm ${
                  confirmModal.danger
                    ? 'bg-[#EF4444] hover:bg-red-400 text-white'
                    : 'bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D]'
                }`}
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BARRA DE NAVEGACIÓN INFERIOR FIJA (5 PESTAÑAS) */}
      <nav className="fixed bottom-0 inset-x-0 bg-[#0B0B0D]/95 backdrop-blur-md border-t border-zinc-800 z-30">
        <div className="max-w-2xl mx-auto grid grid-cols-5 h-16">
          <button
            type="button"
            onClick={() => setActiveTab('apertura')}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition ${
              activeTab === 'apertura' ? 'text-[#FACC15]' : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span>Apertura</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cierre')}
            className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition ${
              activeTab === 'cierre' ? 'text-[#FACC15]' : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            {activeShift && (
              <span className="absolute top-2.5 right-1/3 w-2 h-2 rounded-full bg-[#EF4444]" />
            )}
            <Calculator className="w-5 h-5" />
            <span>Cierre</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('historial')}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition ${
              activeTab === 'historial' ? 'text-[#FACC15]' : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            <History className="w-5 h-5" />
            <span>Historial</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('precios')}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition ${
              activeTab === 'precios' ? 'text-[#FACC15]' : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>Precios</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sql')}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition ${
              activeTab === 'sql' ? 'text-[#FACC15]' : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            <Database className="w-5 h-5" />
            <span>SQL</span>
          </button>
        </div>
      </nav>
    </div>
  );
}