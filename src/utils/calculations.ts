import {
  ActiveShift,
  CloseFormState,
  ClosingMath,
  InventoryTotals,
  PosSettings,
} from '../types/pos';

export function calculateInventoryTotals(activeShift: ActiveShift | null): InventoryTotals | null {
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
}

export function calculateClosingMath(
  activeShift: ActiveShift | null,
  inventoryTotals: InventoryTotals | null,
  closeForm: CloseFormState,
  settings: PosSettings
): ClosingMath | null {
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

  const erroresInventario: string[] = [];
  if (sSob + sMer > disponible.salchichas) {
    erroresInventario.push('Salchichas sobrantes + mermas superan el total disponible');
  }
  if (pSob + pMer > disponible.panes) {
    erroresInventario.push('Panes sobrantes + mermas superan el total disponible');
  }
  if (gSob + gMer > disponible.gaseosas) {
    erroresInventario.push('Gaseosas sobrantes + mermas superan el total disponible');
  }
  if (qSob + qMer > disponible.quesos) {
    erroresInventario.push('Quesos sobrantes + mermas superan el total disponible');
  }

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
}
