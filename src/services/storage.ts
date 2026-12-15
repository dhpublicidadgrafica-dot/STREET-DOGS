import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  ActiveShift,
  HistoryRecord,
  InventoryQuantities,
  PosSettings,
  RestockEntry,
} from '../types/pos';

export type SupabaseConnectionStatus = 'checking' | 'connected' | 'unconfigured' | 'error';

export const STORAGE_KEYS = {
  SETTINGS: 'streetdogs_pos_settings_v5',
  ACTIVE_SHIFT: 'streetdogs_pos_active_shift_v5',
  HISTORY: 'streetdogs_pos_history_v5',
} as const;

export const DEFAULT_SETTINGS: PosSettings = {
  precioPerro: 7000,
  precioGaseosa: 3000,
  precioAdicionQueso: 2000,
  sueldoDiario: 50000,
};

interface ConfiguracionRow {
  id: number;
  precio_perro: number | string;
  precio_gaseosa: number | string;
  precio_adicion_queso: number | string;
  sueldo_diario: number | string;
  updated_at?: string;
}

interface TurnoRow {
  id: string;
  fecha: string;
  empleado: string;
  estado?: string;
  base_inicial: number | string;
  salchichas_inicial: number;
  panes_inicial: number;
  gaseosas_inicial: number;
  quesos_inicial: number;
  surtido_salchichas: number;
  surtido_panes: number;
  surtido_gaseosas: number;
  surtido_quesos: number;
  surtidos: RestockEntry[] | null;
  salchichas_sobrantes: number;
  panes_sobrantes: number;
  gaseosas_sobrantes: number;
  quesos_sobrantes: number;
  mermas: InventoryQuantities | null;
  perros_vendidos: number;
  gaseosas_vendidas: number;
  adiciones_queso_vendidas: number;
  panes_consumidos: number;
  diferencia_panes: number;
  nomina_pagada: number | string;
  pago_desde_caja: boolean;
  ventas_brutas: number | string;
  gastos_caja: number | string;
  ventas_netas: number | string;
  efectivo_contado: number | string;
  efectivo_neto_ventas: number | string;
  efectivo_esperado_caja: number | string;
  transferencias: number | string;
  diferencia_caja: number | string;
  notas: string | null;
  created_at: string;
}

function mapConfigRowToSettings(row: ConfiguracionRow): PosSettings {
  return {
    precioPerro: Number(row.precio_perro) || DEFAULT_SETTINGS.precioPerro,
    precioGaseosa: Number(row.precio_gaseosa) || DEFAULT_SETTINGS.precioGaseosa,
    precioAdicionQueso: Number(row.precio_adicion_queso) || DEFAULT_SETTINGS.precioAdicionQueso,
    sueldoDiario: Number(row.sueldo_diario) || DEFAULT_SETTINGS.sueldoDiario,
  };
}

function mapTurnoRowToHistoryRecord(row: TurnoRow, settings: PosSettings): HistoryRecord {
  const inicial: InventoryQuantities = {
    salchichas: Number(row.salchichas_inicial) || 0,
    panes: Number(row.panes_inicial) || 0,
    gaseosas: Number(row.gaseosas_inicial) || 0,
    quesos: Number(row.quesos_inicial) || 0,
  };

  const totalesSurtidos: InventoryQuantities = {
    salchichas: Number(row.surtido_salchichas) || 0,
    panes: Number(row.surtido_panes) || 0,
    gaseosas: Number(row.surtido_gaseosas) || 0,
    quesos: Number(row.surtido_quesos) || 0,
  };

  const disponible: InventoryQuantities = {
    salchichas: inicial.salchichas + totalesSurtidos.salchichas,
    panes: inicial.panes + totalesSurtidos.panes,
    gaseosas: inicial.gaseosas + totalesSurtidos.gaseosas,
    quesos: inicial.quesos + totalesSurtidos.quesos,
  };

  const sobrantes: InventoryQuantities = {
    salchichas: Number(row.salchichas_sobrantes) || 0,
    panes: Number(row.panes_sobrantes) || 0,
    gaseosas: Number(row.gaseosas_sobrantes) || 0,
    quesos: Number(row.quesos_sobrantes) || 0,
  };

  const mermas: InventoryQuantities = {
    salchichas: Number(row.mermas?.salchichas) || 0,
    panes: Number(row.mermas?.panes) || 0,
    gaseosas: Number(row.mermas?.gaseosas) || 0,
    quesos: Number(row.mermas?.quesos) || 0,
  };

  const perrosVendidos = Number(row.perros_vendidos) || 0;
  const gaseosasVendidas = Number(row.gaseosas_vendidas) || 0;
  const adicionesQuesoVendidas = Number(row.adiciones_queso_vendidas) || 0;

  return {
    id: row.id,
    fecha: row.fecha,
    empleado: row.empleado,
    baseInicial: Number(row.base_inicial) || 0,
    inicial,
    surtidos: Array.isArray(row.surtidos) ? row.surtidos : [],
    totalesSurtidos,
    disponible,
    sobrantes,
    mermas,
    calculos: {
      perrosVendidos,
      gaseosasVendidas,
      adicionesQuesoVendidas,
      panesConsumidos: Number(row.panes_consumidos) || 0,
      diferenciaPanes: Number(row.diferencia_panes) || 0,
      ventaPerros: perrosVendidos * settings.precioPerro,
      ventaGaseosas: gaseosasVendidas * settings.precioGaseosa,
      ventaAdiciones: adicionesQuesoVendidas * settings.precioAdicionQueso,
      ventaBrutaTotal: Number(row.ventas_brutas) || 0,
      ventaNetaTotal: Number(row.ventas_netas) || 0,
    },
    nomina: {
      monto: Number(row.nomina_pagada) || 0,
      pagadaDeCaja: Boolean(row.pago_desde_caja),
    },
    caja: {
      efectivoContadoTotal: Number(row.efectivo_contado) || 0,
      efectivoNetoVentas: Number(row.efectivo_neto_ventas) || 0,
      efectivoEsperadoEnCaja: Number(row.efectivo_esperado_caja) || 0,
      transferencias: Number(row.transferencias) || 0,
      gastosExtras: Number(row.gastos_caja) || 0,
      diferenciaCaja: Number(row.diferencia_caja) || 0,
    },
    notas: row.notas || '',
    closedAt: row.created_at || new Date().toISOString(),
  };
}

function mapHistoryRecordToInsertPayload(record: HistoryRecord) {
  return {
    fecha: record.fecha,
    empleado: record.empleado,
    estado: 'cerrado',
    base_inicial: record.baseInicial,
    salchichas_inicial: record.inicial.salchichas,
    panes_inicial: record.inicial.panes,
    gaseosas_inicial: record.inicial.gaseosas,
    quesos_inicial: record.inicial.quesos,
    surtido_salchichas: record.totalesSurtidos.salchichas,
    surtido_panes: record.totalesSurtidos.panes,
    surtido_gaseosas: record.totalesSurtidos.gaseosas,
    surtido_quesos: record.totalesSurtidos.quesos,
    surtidos: record.surtidos,
    salchichas_sobrantes: record.sobrantes.salchichas,
    panes_sobrantes: record.sobrantes.panes,
    gaseosas_sobrantes: record.sobrantes.gaseosas,
    quesos_sobrantes: record.sobrantes.quesos,
    mermas: record.mermas,
    perros_vendidos: record.calculos.perrosVendidos,
    gaseosas_vendidas: record.calculos.gaseosasVendidas,
    adiciones_queso_vendidas: record.calculos.adicionesQuesoVendidas,
    panes_consumidos: record.calculos.panesConsumidos,
    diferencia_panes: record.calculos.diferenciaPanes,
    nomina_pagada: record.nomina.monto,
    pago_desde_caja: record.nomina.pagadaDeCaja,
    ventas_brutas: record.calculos.ventaBrutaTotal,
    gastos_caja: record.caja.gastosExtras,
    ventas_netas: record.calculos.ventaNetaTotal,
    efectivo_contado: record.caja.efectivoContadoTotal,
    efectivo_neto_ventas: record.caja.efectivoNetoVentas,
    efectivo_esperado_caja: record.caja.efectivoEsperadoEnCaja,
    transferencias: record.caja.transferencias,
    diferencia_caja: record.caja.diferenciaCaja,
    notas: record.notas || null,
  };
}

function buildSampleRecords(settings: PosSettings): HistoryRecord[] {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

  const v1Perros = 50 * settings.precioPerro;
  const v1Gaseosas = 40 * settings.precioGaseosa;
  const v1Queso = 15 * settings.precioAdicionQueso;
  const v1Bruta = v1Perros + v1Gaseosas + v1Queso;
  const nomina1 = settings.sueldoDiario;
  const v1Neta = v1Bruta - nomina1;
  const trans1 = 150000;
  const efecEsp1 = v1Bruta - trans1 - nomina1;

  const v2Perros = 42 * settings.precioPerro;
  const v2Gaseosas = 30 * settings.precioGaseosa;
  const v2Queso = 10 * settings.precioAdicionQueso;
  const v2Bruta = v2Perros + v2Gaseosas + v2Queso;
  const nomina2 = settings.sueldoDiario;
  const gastos2 = 10000;
  const v2Neta = v2Bruta - nomina2 - gastos2;
  const trans2 = 180000;
  const efecEsp2 = v2Bruta - trans2 - gastos2;

  return [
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
      notas:
        'Nómina pagada por transferencia externa. Se compró hielo ($10.000). Faltaron 2 panes.',
      closedAt: twoDaysAgo.toISOString(),
    },
  ];
}

// ============================================================================
// CAPA DE PERSISTENCIA CON SUPABASE (+ BORRADOR LOCAL PARA TURNO ACTIVO)
// ============================================================================
export const storageService = {
  isRemoteEnabled(): boolean {
    return isSupabaseConfigured() && supabase !== null;
  },

  async checkConnection(): Promise<{ status: SupabaseConnectionStatus; error?: string }> {
    if (!supabase || !isSupabaseConfigured()) {
      return { status: 'unconfigured' };
    }

    try {
      const { error } = await supabase
        .from('configuracion')
        .select('id')
        .eq('id', 1)
        .maybeSingle();

      if (error) {
        return { status: 'error', error: error.message };
      }

      return { status: 'connected' };
    } catch (err) {
      return {
        status: 'error',
        error: err instanceof Error ? err.message : 'Error de red al conectar con Supabase',
      };
    }
  },

  // --- Configuración de Precios y Sueldo Diario (tabla configuracion, id = 1) ---
  getLocalSettings(): PosSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  async getSettings(): Promise<{ data: PosSettings; remote: boolean; error?: string }> {
    if (!supabase) {
      return { data: this.getLocalSettings(), remote: false };
    }

    try {
      const { data, error } = await supabase
        .from('configuracion')
        .select('*')
        .eq('id', 1)
        .maybeSingle<ConfiguracionRow>();

      if (error) {
        return { data: this.getLocalSettings(), remote: false, error: error.message };
      }

      if (!data) {
        // Inicializar fila id = 1 si la tabla está vacía
        const { data: inserted, error: insertError } = await supabase
          .from('configuracion')
          .upsert(
            {
              id: 1,
              precio_perro: DEFAULT_SETTINGS.precioPerro,
              precio_gaseosa: DEFAULT_SETTINGS.precioGaseosa,
              precio_adicion_queso: DEFAULT_SETTINGS.precioAdicionQueso,
              sueldo_diario: DEFAULT_SETTINGS.sueldoDiario,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
          )
          .select('*')
          .single<ConfiguracionRow>();

        if (insertError || !inserted) {
          return { data: DEFAULT_SETTINGS, remote: true };
        }
        return { data: mapConfigRowToSettings(inserted), remote: true };
      }

      return { data: mapConfigRowToSettings(data), remote: true };
    } catch (err) {
      return {
        data: this.getLocalSettings(),
        remote: false,
        error: err instanceof Error ? err.message : 'Error al leer configuración de Supabase',
      };
    }
  },

  async saveSettings(
    settings: PosSettings
  ): Promise<{ data: PosSettings; remote: boolean; error?: string }> {
    if (!supabase) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      return { data: settings, remote: false };
    }

    try {
      const { data, error } = await supabase
        .from('configuracion')
        .upsert(
          {
            id: 1,
            precio_perro: settings.precioPerro,
            precio_gaseosa: settings.precioGaseosa,
            precio_adicion_queso: settings.precioAdicionQueso,
            sueldo_diario: settings.sueldoDiario,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        )
        .select('*')
        .single<ConfiguracionRow>();

      if (error) {
        return { data: settings, remote: false, error: error.message };
      }

      return {
        data: data ? mapConfigRowToSettings(data) : settings,
        remote: true,
      };
    } catch (err) {
      return {
        data: settings,
        remote: false,
        error: err instanceof Error ? err.message : 'Error al guardar configuración en Supabase',
      };
    }
  },

  // --- Turno Activo en Curso (persistencia temporal en dispositivo hasta cerrar) ---
  getActiveShift(): ActiveShift | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_SHIFT);
      return raw ? (JSON.parse(raw) as ActiveShift) : null;
    } catch {
      return null;
    }
  },

  saveActiveShift(shiftData: ActiveShift): ActiveShift {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SHIFT, JSON.stringify(shiftData));
    return shiftData;
  },

  cancelActiveShift(): void {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_SHIFT);
  },

  // --- Historial de Turnos Cerrados (tabla turnos en Supabase) ---
  getLocalHistory(): HistoryRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return raw ? (JSON.parse(raw) as HistoryRecord[]) : [];
    } catch {
      return [];
    }
  },

  async getHistory(
    settings: PosSettings
  ): Promise<{ data: HistoryRecord[]; remote: boolean; error?: string }> {
    if (!supabase) {
      return { data: this.getLocalHistory(), remote: false };
    }

    try {
      const { data, error } = await supabase
        .from('turnos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return { data: this.getLocalHistory(), remote: false, error: error.message };
      }

      const mapped = ((data as TurnoRow[]) || []).map((row) =>
        mapTurnoRowToHistoryRecord(row, settings)
      );

      return { data: mapped, remote: true };
    } catch (err) {
      return {
        data: this.getLocalHistory(),
        remote: false,
        error: err instanceof Error ? err.message : 'Error al cargar historial desde Supabase',
      };
    }
  },

  async closeAndSaveShift(
    closedRecord: HistoryRecord,
    settings: PosSettings
  ): Promise<{ savedRecord: HistoryRecord; remote: boolean; error?: string }> {
    if (!supabase) {
      const history = this.getLocalHistory();
      const updated = [closedRecord, ...history];
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SHIFT);
      return { savedRecord: closedRecord, remote: false };
    }

    try {
      const payload = mapHistoryRecordToInsertPayload(closedRecord);
      const { data, error } = await supabase
        .from('turnos')
        .insert(payload)
        .select('*')
        .single<TurnoRow>();

      if (error || !data) {
        return {
          savedRecord: closedRecord,
          remote: false,
          error: error?.message || 'No se pudo guardar el cierre en Supabase',
        };
      }

      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SHIFT);
      return {
        savedRecord: mapTurnoRowToHistoryRecord(data, settings),
        remote: true,
      };
    } catch (err) {
      return {
        savedRecord: closedRecord,
        remote: false,
        error: err instanceof Error ? err.message : 'Error de conexión al insertar en turnos',
      };
    }
  },

  async deleteHistoryRecord(id: string): Promise<{ remote: boolean; error?: string }> {
    if (!supabase) {
      const history = this.getLocalHistory();
      const updated = history.filter((item) => item.id !== id);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
      return { remote: false };
    }

    try {
      const { error } = await supabase.from('turnos').delete().eq('id', id);

      if (error) {
        return { remote: false, error: error.message };
      }

      return { remote: true };
    } catch (err) {
      return {
        remote: false,
        error: err instanceof Error ? err.message : 'Error al eliminar registro en Supabase',
      };
    }
  },

  async seedSampleHistory(
    settings: PosSettings
  ): Promise<{ data: HistoryRecord[]; remote: boolean; error?: string }> {
    const samples = buildSampleRecords(settings);

    if (!supabase) {
      const current = this.getLocalHistory();
      const merged = [...samples, ...current];
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(merged));
      return { data: merged, remote: false };
    }

    try {
      const payloads = samples.map(mapHistoryRecordToInsertPayload);
      const { error } = await supabase.from('turnos').insert(payloads);

      if (error) {
        return { data: [], remote: false, error: error.message };
      }

      return this.getHistory(settings);
    } catch (err) {
      return {
        data: [],
        remote: false,
        error: err instanceof Error ? err.message : 'Error al insertar ejemplos en Supabase',
      };
    }
  },
};
