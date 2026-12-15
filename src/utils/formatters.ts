import { HistoryRecord } from '../types/pos';

export function formatCOP(value: number | string): string {
  const num = Number(value) || 0;
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(Math.round(num));
  return `${sign}$ ${abs.toLocaleString('es-CO')}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
}

export function getCurrentTimeFormatted(): string {
  return new Date().toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function buildShiftSummaryText(item: HistoryRecord): string {
  const diff = item.caja.diferenciaCaja;
  const diffLabel =
    diff === 0
      ? '$ 0 (Cuadrado)'
      : diff > 0
      ? `+${formatCOP(diff)} (Sobran)`
      : `${formatCOP(diff)} (Faltan)`;

  const nominaMetodo = item.nomina?.pagadaDeCaja
    ? 'Pagada en efectivo de caja'
    : 'Pagada por fuera / transferencia';

  const lines = [
    `CIERRE STREET DOGS — ${item.fecha}`,
    `Empleado: ${item.empleado}`,
    `----------------------------`,
    `Perros vendidos: ${item.calculos.perrosVendidos}`,
    `Gaseosas vendidas: ${item.calculos.gaseosasVendidas}`,
    `Adiciones de queso: ${item.calculos.adicionesQuesoVendidas}`,
    `Panes consumidos: ${item.calculos.panesConsumidos} (Dif: ${item.calculos.diferenciaPanes})`,
    `----------------------------`,
    `Ventas Brutas: ${formatCOP(item.calculos.ventaBrutaTotal)}`,
    `(-) Nómina diaria: -${formatCOP(item.nomina.monto)} (${nominaMetodo})`,
    `(-) Otros gastos: -${formatCOP(item.caja.gastosExtras)}`,
    `(=) Ventas Netas Reales: ${formatCOP(item.calculos.ventaNetaTotal)}`,
    `----------------------------`,
    `Efectivo neto ventas: ${formatCOP(item.caja.efectivoNetoVentas)}`,
    `Transferencias: ${formatCOP(item.caja.transferencias)}`,
    `Diferencia de Caja: ${diffLabel}`,
  ];

  if (item.notas) {
    lines.push(`Notas: ${item.notas}`);
  }

  return lines.join('\n');
}

export function exportHistoryToCSV(history: HistoryRecord[]): void {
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

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `streetdogs_cierres_${getTodayISO()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const SUPABASE_SQL_SCHEMA = `-- Ejecuta este script en el SQL Editor de Supabase (STREET DOGS):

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
