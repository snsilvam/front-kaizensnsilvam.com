import { Check, Flame, X } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { formatMoney } from '../services/format';
import { WEEKDAY_LABELS, formatWeekdayDayMonth, shiftDay, todayKey, weekdayIndex } from '../lib/habitDates';
import type { Dashboard } from '../types/dashboard';

/** "Hoy" de Finanzas es el día de Bogotá, el mismo que cierra el backend. */
const FINANCE_TIMEZONE = 'America/Bogota';

/**
 * Pregunta 3 en el tiempo: ¿voy bien esta semana, no solo ahora? (spec 006)
 *
 * Cada punto es un día que el backend cerró a medianoche: verde si el dinero
 * alcanzaba para todos los pendientes, rojo si no. El último es hoy, todavía
 * en curso, con el color que lleva. Arriba, la racha y qué hacer hoy.
 */
export function PlanWeek({ data }: { data: Dashboard }) {
  const today = todayKey(FINANCE_TIMEZONE);
  const message = weekMessage(data, today);
  const onTrackToday = data.planStatus === 'on_track';

  return (
    <Card>
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 sm:max-w-md">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Flame aria-hidden="true" className={`size-4 ${data.onTrackStreak > 0 ? 'text-orange-500' : ''}`} />
            Tu racha en verde
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-foreground">{message.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{message.body}</p>
        </div>

        <div className="shrink-0">
          <ol className="m-0 flex list-none items-start gap-2 p-0" aria-label="Cómo cerraron tus últimos días">
            {data.closedDays.map((day) => (
              <DayDot
                key={day.date}
                label={WEEKDAY_LABELS[weekdayIndex(day.date)]}
                onTrack={day.planStatus === 'on_track'}
                description={`${capitalize(formatWeekdayDayMonth(day.date))}: ${
                  day.planStatus === 'on_track'
                    ? `en verde, te quedaban libres ${formatMoney(day.availableAfterCommitments, data.currency)}`
                    : `en rojo, ${redReason(day.availableAfterCommitments, data.currency)}`
                }`}
              />
            ))}
            <DayDot
              label="Hoy"
              onTrack={onTrackToday}
              inProgress
              description={`Hoy, en curso: vas ${onTrackToday ? 'en verde' : 'en rojo'}`}
            />
          </ol>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-right">
            Un día queda en verde si al cerrarlo, a medianoche, tu dinero alcanzaba para todos tus pagos pendientes.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function DayDot({
  label,
  onTrack,
  description,
  inProgress = false,
}: {
  label: string;
  onTrack: boolean;
  description: string;
  inProgress?: boolean;
}) {
  // Color e ícono a la vez: el estado no depende solo del color.
  const Icon = onTrack ? Check : X;
  const closed = onTrack ? 'bg-success text-white' : 'bg-destructive text-white';
  const open = onTrack
    ? 'border-2 border-dashed border-success bg-success-soft text-success'
    : 'border-2 border-dashed border-destructive bg-destructive-soft text-destructive';

  return (
    <li className="flex w-9 flex-col items-center gap-1.5" title={description}>
      <span aria-hidden="true" className={`grid size-9 place-items-center rounded-full ${inProgress ? open : closed}`}>
        <Icon className="size-4" strokeWidth={3} />
      </span>
      <span aria-hidden="true" className={`text-[11px] ${inProgress ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
        {label}
      </span>
      <span className="sr-only">{description}</span>
    </li>
  );
}

/**
 * Qué decirle a la persona: su racha y qué hacer hoy, antes de medianoche.
 *
 * Pagar un pendiente no cambia el color (la plata solo pasa de "pendiente" a
 * "pagado"), así que el consejo nunca es "paga": es registrar el dinero que
 * entró o revisar los compromisos.
 */
function weekMessage(data: Dashboard, today: string): { title: string; body: string } {
  const last = data.closedDays.at(-1);
  const streak = data.onTrackStreak;
  const onTrackToday = data.planStatus === 'on_track';
  const todayRed = redReason(data.availableAfterCommitments, data.currency);

  if (!last) {
    return {
      title: 'Tu primer cierre es esta noche',
      body: onTrackToday
        ? 'Hoy vas en verde. A medianoche guardamos cómo terminó tu día y empieza tu racha.'
        : `Hoy vas en rojo: ${todayRed}. A medianoche guardamos cómo terminó tu día.`,
    };
  }

  if (streak > 0) {
    return {
      title: streak === 1 ? '1 día en verde' : `${streak} días seguidos en verde`,
      body: onTrackToday
        ? `Hoy también vas en verde. Si cierras así, mañana serán ${streak + 1}.`
        : `Hoy vas en rojo: ${todayRed}. Si te entró dinero hoy, regístralo antes de medianoche para no perder tu racha.`,
    };
  }

  return {
    title: last.date === shiftDay(today, -1) ? 'Ayer cerraste en rojo' : 'Tu último cierre fue en rojo',
    body: onTrackToday
      ? 'Hoy ya vas en verde: si cierras así, empiezas una racha nueva.'
      : `${capitalize(todayRed)}. Vuelves al verde cuando registres un ingreso que los cubra.`,
  };
}

/** Por qué un día está en rojo, en palabras: lo libre es 0 o negativo. */
function redReason(free: number, currency: string): string {
  return free < 0
    ? `tus pendientes superan tu dinero por ${formatMoney(-free, currency)}`
    : 'tus pendientes se llevan todo tu dinero';
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
