import type { ReactNode } from 'react';
import type { Experience, Reason, Recommendation } from '../domain/model';
import { conditionLabels, intentLabels, money } from './labels';

function reasonText(reason: Reason): string {
  if (reason.code === 'primary-intent' || reason.code === 'secondary-intent') return `Coincide con tu intención: ${intentLabels[reason.facts.intent as keyof typeof intentLabels]}.`;
  if (reason.code === 'duration-fits') return reason.facts.maxDurationMinutes == null ? `Duración orientativa: ${reason.facts.durationMinutes} minutos.` : `Sus ${reason.facts.durationMinutes} minutos caben en tus ${reason.facts.maxDurationMinutes} minutos disponibles.`;
  return ({ energy: 'Su energía coincide con la que elegiste.', interaction: 'Su interacción coincide con la que elegiste.', audience: 'Tu banda de edad aparece en su público orientativo.', compatible: 'Cumple las restricciones verificadas de tu búsqueda.' } as Record<string, string>)[reason.code] ?? 'Otra opción compatible con tus condiciones.';
}
export function priceRange(min: number | null, max: number | null): string {
  if (min === 0 && max === 0) return 'Gratis';
  if (min === null && max === null) return 'Precio desconocido';
  if (min === null) return `Mínimo desconocido; máximo ${money(max!)}`;
  if (max === null) return `Desde ${money(min)}; máximo desconocido`;
  return min === max ? money(max) : `${money(min)} a ${money(max)}`;
}
const clock = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
const localInstant = (instant: string) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(instant));
const unknownLabels: Record<string, string> = {
  participantAges: 'Edades no indicadas; verifica los requisitos de edad',
  ...conditionLabels, companies: 'Compañías admitidas', groupMin: 'Tamaño mínimo del grupo', groupMax: 'Tamaño máximo del grupo', minAge: 'Edad mínima', primaryIntent: 'Intención principal', secondaryIntents: 'Otras intenciones', energy: 'Energía', interaction: 'Interacción', durationMinutes: 'Duración', priceMin: 'Precio mínimo', priceMax: 'Precio máximo', currency: 'Moneda', priceBasis: 'Base del precio', audienceAgeBands: 'Público orientativo', status: 'Estado de la actividad',
};
export function ExperienceFacts({ experience: e, item, compact = false, children }: { experience: Experience; item: Recommendation; compact?: boolean; children?: ReactNode }) {
  const schedule = e.schedule;
  const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const supportingFacts = <>
    <p>Lugar de muestra: {e.locationLabel}</p>
    <p>Ambiente: energía {e.energy === null ? 'desconocida' : ({ low: 'baja', medium: 'media', high: 'alta' })[e.energy]}; interacción {e.interaction === null ? 'desconocida' : ({ independent: 'independiente', group: 'grupal', activity: 'en la actividad' })[e.interaction]}.</p>
    <p>{schedule.kind === 'recurring' ? `Actividad recurrente · Horario ilustrativo: ${schedule.weekdays?.map(day => days[day]).join(', ') ?? 'Días no informados'} · ${schedule.opensMinute === null ? 'Apertura desconocida' : clock(schedule.opensMinute)}–${schedule.closesMinute === null ? 'Cierre desconocido' : clock(schedule.closesMinute)}` : `Evento · Fecha y horario ilustrativos: ${schedule.startsAt === null ? 'Inicio desconocido' : localInstant(schedule.startsAt)} a ${schedule.endsAt === null ? 'Fin desconocido' : localInstant(schedule.endsAt)}`}</p>
    <p>Precio del catálogo: {priceRange(e.priceMin, e.priceMax)} {e.priceBasis === 'group' ? 'por grupo' : e.priceBasis === 'person' ? 'por persona' : '· base desconocida'} (COP)</p>
    <dl>{Object.entries(conditionLabels).map(([field, label]) => <div key={field}><dt>{label}</dt><dd>{e[field as keyof typeof conditionLabels] === true ? 'Sí, según el catálogo ilustrativo' : e[field as keyof typeof conditionLabels] === false ? 'No' : 'Desconocido · Dato no informado'}</dd></div>)}</dl>
    {item.unknownFields.length > 0 && <><p>Datos desconocidos; no confirman condiciones:</p><ul aria-label="Datos desconocidos">{item.unknownFields.map(field => <li key={field}>{unknownLabels[field] ?? 'Dato del catálogo'}: Dato no informado</li>)}</ul></>}
  </>;
  return <div className={`experience-facts${compact ? ' compact' : ''}`}>
    <div className="facts-essentials">
      <p>Duración: <strong>{e.durationMinutes === null ? 'Dato no informado' : `${e.durationMinutes} minutos`}</strong></p>
      <p>Intervalo propuesto: <strong>{item.proposedStart.slice(0, 10)} · {item.proposedStart.slice(11, 19).endsWith(':00') && item.proposedEnd.slice(11, 19).endsWith(':00') ? `${item.proposedStart.slice(11, 16)}–${item.proposedEnd.slice(11, 16)}` : `${item.proposedStart.slice(11, 19)}–${item.proposedEnd.slice(11, 19)}`} (Cartago)</strong></p>
      <p className="fact-price">Por persona: <strong>{priceRange(item.pricePerPersonMin, item.pricePerPerson)}</strong></p>
      <p>Total del grupo: <strong>{priceRange(item.groupTotalMin, item.groupTotal)}</strong></p>
    </div>
    <ul className="fit-reasons" aria-label="Razones de encaje">{item.reasons.map(reason => <li key={reason.code}>{reasonText(reason)}</li>)}</ul>
    {children}
    {compact ? <details className="facts-extra"><summary>Horario, lugar y condiciones{item.unknownFields.length > 0 && <span>Hay datos sin confirmar</span>}</summary>{supportingFacts}</details> : supportingFacts}
    <p className="notice">Precios y horarios ilustrativos. No confirman disponibilidad real ni cupo.</p>
  </div>;
}
