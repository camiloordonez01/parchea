import type { Budget, SearchPreferences } from '../domain/model';

export const companyLabels = { solo: 'Solo/a', pareja: 'En pareja', amigos: 'Con amigos', familia: 'En familia' };
export const ageLabels = { '18_24': '18–24', '25_34': '25–34', '35_49': '35–49', '50_64': '50–64', '65_plus': '65+', 'no-indicado': 'Prefiero no indicar mi edad' };
export const intentLabels = { desconectarme: 'Desconectarme', comer: 'Comer algo rico', divertirme: 'Divertirme', descubrir: 'Descubrir algo', aprender: 'Aprender o crear', compartir: 'Compartir y conversar', romantico: 'Un momento romántico', adult: 'Un plan picante (18+)', unsure: 'No sé todavía', intimidad: 'Intimidad con mi pareja', conocer_personas: 'Conocer personas y coquetear', variety: 'Variedad' };
export const slotLabels = { morning: 'Mañana (06:00–12:00)', afternoon: 'Tarde (12:00–18:00)', night: 'Noche (18:00–24:00)' };
export const cartagoClock = (instant: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(new Date(instant));
export const conditionLabels = { noAlcohol: 'Sin alcohol', stepFree: 'Acceso sin escalones', indoors: 'Bajo techo' };
export const money = (amount: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 2 }).format(amount);
export const budgetLabel = (budget: Budget) => budget === 'free' ? 'Solo gratis' : budget === 'unlimited' ? 'Sin tope definido' : `Hasta ${money(budget.cap)} por persona`;
export const ageLabel = (age: SearchPreferences['age']) => age === null ? 'Edad no indicada' : typeof age === 'number' ? `${age} años` : typeof age === 'string' ? ageLabels[age] : `${age.menor}–${age.mayor} años (rango colectivo)`;
export const durationLabel = (duration: SearchPreferences['maxDurationMinutes']) => duration == null ? 'Sin límite de tiempo' : `Hasta ${duration} minutos`;
export function dateLabel(preferences: SearchPreferences, referenceInstant: string) {
  if (preferences.dateMode === 'any') return 'Sin fecha fija · Próximos siete días';
  const time = preferences.dateMode === 'now' ? `Ahora · ${cartagoClock(referenceInstant)}` : preferences.slot ? slotLabels[preferences.slot] : 'Cualquier franja';
  const exact = preferences.dateMode !== 'now' && preferences.exactStartMinute !== null ? ` · ${String(Math.floor(preferences.exactStartMinute / 60)).padStart(2, '0')}:${String(preferences.exactStartMinute % 60).padStart(2, '0')}` : '';
  return `${preferences.selectedDate} · ${time}${exact} (Cartago)`;
}
export const fieldLabels: Record<string, string> = { organizerAdultConfirmed: 'Confirmación adulta', company: 'Compañía', groupSize: 'Tamaño del grupo', age: 'Edades', intent: 'Intención', adultChoice: 'Rama y confirmación adulta', dateMode: 'Cuándo', selectedDate: 'Fecha', slot: 'Franja', exactStartMinute: 'Hora exacta', maxDurationMinutes: 'Tiempo disponible', budget: 'Presupuesto', requiredConditions: 'Condiciones', experienceKind: 'Tipo', context: 'Reloj de demo' };
export const errorMessages: Record<string, string> = {
  'adult-entry-required': 'Confirma que tienes 18 años o más para continuar.', 'required-company': 'Elige con quién vas.',
  'invalid-group-size': 'Indica un número entero de 2 a 12 personas.', 'required-solo-age': 'Indica una edad entera entre 18 y 120 años, o deja el campo vacío.',
  'invalid-collective-age': 'Indica la edad menor y la mayor, hasta 120 años, o deja ambas vacías. La persona mayor debe tener al menos 18 años.',
  'required-intent': 'Revisa la intención elegida o déjala vacía para ver variedad.',
  'adult-choice-required': 'Elige una rama compatible y confirma que todos son adultos. Intimidad requiere pareja de dos sin menores.',
  'required-date-mode': 'Revisa cuándo quieres ir, o elige sin fecha fija.', 'date-out-of-window': 'Corrige la fecha: debe corresponder a tu elección y estar entre hoy y los próximos 7 días de la demo.',
  'required-slot': 'Revisa la franja elegida o deja cualquier franja.', 'invalid-time': 'Corrige o retira la hora exacta: debe pertenecer a la franja y no estar en el pasado de la demo.',
  'required-duration': 'Elige una, dos o tres horas, o sin límite de tiempo.', 'invalid-budget': 'Revisa el presupuesto por persona, o déjalo sin definir.',
  'invalid-conditions': 'Revisa las condiciones seleccionadas o déjalas todas vacías.', 'invalid-kind': 'Elige un tipo de experiencia.',
  'invalid-context': 'El reloj de demo no es válido. Revisa la configuración local.',
};
