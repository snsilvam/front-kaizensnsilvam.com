import type { Dashboard } from '../types/dashboard';

/**
 * Datos de desarrollo. Solo se usan cuando VITE_USE_MOCK === 'true',
 * para poder ver la UI antes de que exista GET /dashboard.
 * En build de produccion (sin la variable) esta rama se elimina.
 * Borrar este archivo cuando el endpoint este disponible.
 */
export const MOCK_DASHBOARD: Dashboard = {
  availableMoney: 1250000,
  availableAfterCommitments: -70000,
  currency: 'COP',
  nextIncome: {
    amount: 3200000,
    date: '2026-08-15T00:00:00Z',
    source: 'Nomina',
    daysRemaining: 6,
  },
  planStatus: 'at_risk',
  pending: [
    { id: 'p1', title: 'Pagar arriendo', amount: 900000, dueDate: '2026-08-05T00:00:00Z' },
    { id: 'p2', title: 'Tarjeta de credito', amount: 420000, dueDate: '2026-08-12T00:00:00Z' },
    { id: 'p3', title: 'Revisar presupuesto del mes' },
  ],
  closedDays: [
    { date: '2026-08-04', planStatus: 'on_track', availableAfterCommitments: 410000 },
    { date: '2026-08-05', planStatus: 'at_risk', availableAfterCommitments: -20000 },
    { date: '2026-08-06', planStatus: 'on_track', availableAfterCommitments: 35000 },
    { date: '2026-08-07', planStatus: 'on_track', availableAfterCommitments: 60000 },
    { date: '2026-08-08', planStatus: 'on_track', availableAfterCommitments: 15000 },
  ],
  onTrackStreak: 3,
};
