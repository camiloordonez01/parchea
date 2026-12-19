import { useEffect, useRef, useState } from 'react';
import type { CatalogSnapshot, Feedback, PreferenceDraft, Recommendation, SearchOutcome } from '../domain/model';
import { errorMessages, fieldLabels } from './labels';
import { ExperienceCard } from './ExperienceCard';

const exclusionText: Record<string, string> = {
  budget: 'El precio máximo supera el presupuesto o no está informado.', 'required-condition': 'Una condición requerida no está confirmada en el catálogo.',
  'minimum-age': 'La edad mínima de acceso no permite confirmar compatibilidad con el grupo.', 'group-size': 'El tamaño del grupo no coincide con los límites de la actividad.',
  company: 'La compañía elegida no está admitida.', 'adult-authorization': 'Esta opción requiere una rama adulta y su confirmación específica.',
  'duration-unavailable': 'La duración supera tu tiempo disponible o no está informada.', 'experience-kind': 'El tipo de experiencia no coincide con el elegido.',
  'unknown-billing': 'Faltan datos para calcular el precio.', 'closed-day': 'La actividad no abre en la fecha elegida.',
  'outside-opening': 'El intervalo no cabe en el horario de apertura.', 'interval-does-not-fit': 'El horario no cabe en la fecha, franja o tiempo elegidos.',
  'event-start-mismatch': 'El inicio del evento no coincide con la hora elegida.', 'unknown-schedule': 'Faltan datos de horario para verificar el intervalo.',
  inactive: 'Hay actividades canceladas o sin estado confirmado.', 'unsupported-catalog': 'Hay datos fuera del catálogo ilustrativo de Cartago.',
};
const editLabels: Record<string, string> = { budget: 'Revisar presupuesto', maxDurationMinutes: 'Revisar tiempo disponible', requiredConditions: 'Revisar condiciones', selectedDate: 'Revisar fecha', slot: 'Revisar franja', exactStartMinute: 'Revisar hora exacta', experienceKind: 'Revisar tipo de experiencia', company: 'Revisar compañía', groupSize: 'Revisar tamaño del grupo', age: 'Revisar edades', intent: 'Revisar intención', adultChoice: 'Revisar confirmación adulta' };
const feedbackLabels: Record<Feedback['reason'], { label: string; field: string }> = {
  price: { label: 'Precio', field: 'budget' }, ambience: { label: 'Ambiente', field: 'intent' }, category: { label: 'Tipo de actividad', field: 'experienceKind' }, schedule: { label: 'Horario', field: 'slot' },
};

interface Props {
  outcome: SearchOutcome; currentResults: Recommendation[]; catalog: CatalogSnapshot; rejectedCategories: string[]; feedback: Feedback[];
  onEdit: (field?: string) => void; onDetail: (id: string) => void; onDisplayed: (ids: string[]) => void;
  onRefine: (patch: PreferenceDraft) => void; onFeedback: (reason: Feedback['reason']) => void;
  onRejectCategory: (category: string) => void; onRestoreCategory: (category: string) => void; onDifferent: () => void;
  onRestorePrevious: () => void; onNewSearch: () => void;
}

export function Results({ outcome, currentResults, catalog, rejectedCategories, feedback, onEdit, onDetail, onDisplayed, onRefine, onFeedback, onRejectCategory, onRestoreCategory, onDifferent, onRestorePrevious, onNewSearch }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [feedbackReason, setFeedbackReason] = useState<Feedback['reason'] | null>(null);
  useEffect(() => { ref.current?.focus(); }, [outcome]);
  useEffect(() => { if (feedback.length) setFeedbackReason(feedback[feedback.length - 1]!.reason); }, [feedback]);
  useEffect(() => { if (outcome.status === 'results') onDisplayed(outcome.recommendations.filter(item => catalog.experiences.some(experience => experience.id === item.experienceId)).map(item => item.experienceId)); }, [catalog, outcome, onDisplayed]);
  const displayItems = outcome.status === 'results' || outcome.status === 'unchanged' ? (outcome.status === 'results' ? outcome.recommendations : currentResults) : [];
  const count = displayItems.length;
  const editFields = outcome.status === 'no-matches' ? [...new Set(outcome.reasons.flatMap(reason => reason.fields))].filter(field => editLabels[field]) : [];
  const feedbackEntry = feedbackReason ? feedbackLabels[feedbackReason] : null;
  return <section aria-labelledby="results-title">
    <h2 id="results-title" ref={ref} tabIndex={-1}>Opciones para tu plan</h2>
    {displayItems.length > 0 && <p className="field-help">Fotos de ambiente orientativas; no representan los lugares del catálogo.</p>}
    <p role="status">{outcome.status === 'results' ? `${count} ${count === 1 ? 'opción compatible' : 'opciones compatibles'}. ${outcome.hasMore ? 'Hay más alternativas elegibles.' : 'Estas son las opciones elegibles disponibles.'}` : outcome.status === 'unchanged' ? 'Tus criterios cambiaron, pero las opciones más afines siguen siendo las mismas.' : 'No hay opciones para mostrar.'}</p>
    {outcome.status === 'empty-catalog' && <><p>{outcome.diagnostics.length ? 'No hay registros utilizables: hay datos del catálogo por corregir.' : 'El catálogo de demostración está vacío.'}</p><p>Cambiar tus restricciones no agrega datos. Es necesario preparar un catálogo de muestra con registros válidos.</p></>}
    {outcome.status === 'no-matches' && <>
      <p>Ninguna experiencia cumple todas tus restricciones vigentes. Tus criterios se mantienen sin cambios.</p>
      <ul aria-label="Restricciones que impiden coincidencias">{[...new Set(outcome.reasons.map(reason => exclusionText[reason.code] ?? 'No se pudo verificar la compatibilidad con todas tus restricciones.'))].map(text => <li key={text}>{text}</li>)}</ul>
      <p>Puedes aumentar el presupuesto o el tiempo, elegir otra fecha o franja, o retirar una condición opcional. Revisa el campo y confirma tu cambio antes de volver a buscar.</p>
      <div className="actions">{editFields.map(field => <button className="secondary" key={field} type="button" onClick={() => onEdit(field)}>{editLabels[field]}</button>)}</div>
      {editFields.length === 0 && <button type="button" onClick={() => onEdit()}>Revisar mis criterios</button>}
    </>}
    {outcome.status === 'exhausted' && <><p>Ya viste todas las opciones compatibles. Revisa tus criterios o vuelve a las opciones anteriores.</p><button type="button" onClick={onRestorePrevious}>Volver a opciones anteriores</button><button className="secondary" type="button" onClick={() => onEdit()}>Revisar mis criterios</button></>}
    {outcome.status === 'invalid-input' && <><p>Corrige tus respuestas antes de buscar.</p><ul>{outcome.errors.map(error => <li key={`${error.field}-${error.code}`}>{fieldLabels[error.field] ?? 'Respuesta'}: {errorMessages[error.code] ?? 'Revisa esta respuesta.'}</li>)}</ul><button type="button" onClick={() => onEdit()}>Corregir respuestas</button></>}
    {rejectedCategories.length > 0 && <p role="status">Exclusiones activas: {rejectedCategories.map(category => <span key={category}> <button type="button" className="secondary" onClick={() => onRestoreCategory(category)}>Retirar rechazo de {category}</button></span>)}</p>}
    {displayItems.length > 0 && <div className="results-list">{displayItems.map(item => {
      const experience = catalog.experiences.find(e => e.id === item.experienceId);
      if (!experience) return null;
      return <ExperienceCard key={item.experienceId} experience={experience} item={item} onDetail={onDetail} onRejectCategory={onRejectCategory} />;
    })}</div>}
    {displayItems.length > 0 && <>
      <fieldset aria-label="Afinar resultados"><legend>Afinar sin reiniciar</legend>
        <p>Conservamos compañía, edades, horario, presupuesto y condiciones. Estas preferencias solo ordenan opciones compatibles.</p>
        <div className="actions"><button type="button" className="secondary" onClick={() => onRefine({ preferredEnergy: 'low' })}>Más tranquilo</button><button type="button" className="secondary" onClick={() => onRefine({ preferredEnergy: 'high' })}>Más animado</button></div>
        <p>Afinar la experiencia</p><div className="actions"><button type="button" className="secondary" onClick={() => onRefine({ preferredInteraction: 'independent' })}>Por mi cuenta</button><button type="button" className="secondary" onClick={() => onRefine({ preferredInteraction: 'activity' })}>Interactuar durante la actividad</button><button type="button" className="secondary" onClick={() => onRefine({ intent: 'romantico' })}>Un momento romántico</button></div>
      </fieldset>
      <fieldset aria-label="Qué no te convenció"><legend>Qué no te convenció</legend>
        <p>Indica un motivo para revisar el criterio relacionado. Ningún filtro se relaja automáticamente.</p>
        <div className="actions">{(Object.keys(feedbackLabels) as Feedback['reason'][]).map(reason => <button type="button" className="secondary" key={reason} onClick={() => { setFeedbackReason(reason); onFeedback(reason); }}>{feedbackLabels[reason].label}</button>)}</div>
        {feedbackEntry && <p role="status">Guardado: {feedbackEntry.label}. Puedes <button type="button" className="secondary" onClick={() => onEdit(feedbackEntry.field)}>{editLabels[feedbackEntry.field] ?? 'revisar el criterio relacionado'}</button>.</p>}
      </fieldset>
      <div className="actions"><button type="button" onClick={onDifferent}>Algo diferente</button><button type="button" className="secondary" onClick={onNewSearch}>Nueva búsqueda</button></div>
    </>}
  </section>;
}
