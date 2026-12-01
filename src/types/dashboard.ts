// Contrato esperado de GET /dashboard.
// Si el backend usa otros nombres de campo, este archivo es el unico
// lugar que hay que ajustar.

export type PlanStatus = 'on_track' | 'at_risk' | 'off_track' | 'unknown';

export interface NextIncome {
  /** Monto del proximo ingreso. */
  amount: number;
  /** Fecha en ISO 8601 (ej: "2026-08-15T00:00:00Z"). */
  date: string;
  /** Origen del ingreso (nomina, cliente, etc.). Opcional. */
  source?: string;
  /** Dias que faltan para recibirlo, calculados por el backend (0 = hoy). */
  daysRemaining: number;
}

export interface PendingItem {
  id: string;
  title: string;
  /** Monto asociado al pendiente, si aplica. */
  amount?: number;
  /** Fecha limite en ISO 8601, si aplica. */
  dueDate?: string;
}

/**
 * Como termino un dia de Finanzas. Lo guarda cada noche el cierre del backend
 * y no cambia nunca (spec 006).
 */
export interface ClosedDay {
  /** Dia de Bogota que se cerro, "YYYY-MM-DD". Es un dia calendario: no pasarlo por `new Date`. */
  date: string;
  /** on_track = en verde (le alcanzaba para todos sus pendientes). */
  planStatus: PlanStatus;
  /** Lo que le quedaba libre si pagaba todo lo pendiente al cerrar ese dia. */
  availableAfterCommitments: number;
}

export interface Dashboard {
  /** Dinero disponible hoy. */
  availableMoney: number;
  /** Lo que queda de hoy despues de pagar todos los pendientes. Puede ser negativo. */
  availableAfterCommitments: number;
  /** Codigo ISO 4217 (ej: "USD", "COP"). */
  currency: string;
  /** null cuando no hay un proximo ingreso registrado. */
  nextIncome: NextIncome | null;
  planStatus: PlanStatus;
  pending: PendingItem[];
  /** Ultimos cierres (hasta 7), del mas antiguo al mas reciente. Hoy no esta. */
  closedDays: ClosedDay[];
  /** Cierres en verde seguidos hasta el ultimo cierre; 0 sin cierres. */
  onTrackStreak: number;
}
