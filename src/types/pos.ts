export type TabId = 'apertura' | 'cierre' | 'historial' | 'precios';

export interface PosSettings {
  precioPerro: number;
  precioGaseosa: number;
  precioAdicionQueso: number;
  sueldoDiario: number;
}

export interface InventoryQuantities {
  salchichas: number;
  panes: number;
  gaseosas: number;
  quesos: number;
}

export interface RestockEntry extends InventoryQuantities {
  id: string;
  hora: string;
  nota: string;
}

export interface ActiveShift extends InventoryQuantities {
  id: string;
  startedAt: string;
  fecha: string;
  empleado: string;
  baseInicial: number;
  surtidos: RestockEntry[];
}

export interface OpenShiftFormState {
  fecha: string;
  empleado: string;
  baseInicial: number;
  salchichas: number | '';
  panes: number | '';
  gaseosas: number | '';
  quesos: number | '';
}

export interface RestockFormState {
  salchichas: number | '';
  panes: number | '';
  gaseosas: number | '';
  quesos: number | '';
  nota: string;
}

export interface CloseFormState {
  salchichasSobrantes: number | '';
  panesSobrantes: number | '';
  gaseosasSobrantes: number | '';
  quesosSobrantes: number | '';
  mermasSalchichas: number;
  mermasPanes: number;
  mermasGaseosas: number;
  mermasQuesos: number;
  nominaMonto: number;
  nominaDeCaja: boolean;
  efectivoContadoTotal: number;
  transferencias: number;
  gastosExtras: number;
  notas: string;
}

export interface InventoryTotals {
  inicial: InventoryQuantities;
  surtidoSum: InventoryQuantities;
  disponible: InventoryQuantities;
  surtidosList: RestockEntry[];
}

export interface ClosingMath {
  perrosVendidos: number;
  panesConsumidos: number;
  gaseosasVendidas: number;
  adicionesQuesoVendidas: number;
  diferenciaPanes: number;
  ventaPerros: number;
  ventaGaseosas: number;
  ventaAdiciones: number;
  ventaBrutaTotal: number;
  nominaMonto: number;
  nominaDeCaja: boolean;
  nominaRestadaDeCaja: number;
  gastosExtras: number;
  ventaNetaTotal: number;
  baseInicial: number;
  efectivoContadoTotal: number;
  efectivoNetoVentas: number;
  transferencias: number;
  efectivoEsperadoEnCaja: number;
  efectivoTotalEsperadoConBase: number;
  totalReportado: number;
  dineroEsperadoNetoCaja: number;
  diferenciaCaja: number;
  erroresInventario: string[];
}

export interface HistoryRecord {
  id: string;
  fecha: string;
  empleado: string;
  baseInicial: number;
  inicial: InventoryQuantities;
  surtidos: RestockEntry[];
  totalesSurtidos: InventoryQuantities;
  disponible: InventoryQuantities;
  sobrantes: InventoryQuantities;
  mermas: InventoryQuantities;
  calculos: {
    perrosVendidos: number;
    gaseosasVendidas: number;
    adicionesQuesoVendidas: number;
    panesConsumidos: number;
    diferenciaPanes: number;
    ventaPerros: number;
    ventaGaseosas: number;
    ventaAdiciones: number;
    ventaBrutaTotal: number;
    ventaNetaTotal: number;
  };
  nomina: {
    monto: number;
    pagadaDeCaja: boolean;
  };
  caja: {
    efectivoContadoTotal: number;
    efectivoNetoVentas: number;
    efectivoEsperadoEnCaja: number;
    transferencias: number;
    gastosExtras: number;
    diferenciaCaja: number;
  };
  notas: string;
  closedAt: string;
}

export interface ToastMessage {
  message: string;
  type: 'success' | 'error';
}

export interface ConfirmModalState {
  title: string;
  body: string;
  confirmText: string;
  danger: boolean;
  onConfirm: () => void;
}
