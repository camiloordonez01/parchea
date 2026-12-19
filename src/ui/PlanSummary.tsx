import type { ReactNode } from 'react';
import type { PreferenceDraft, SearchPreferences } from '../domain/model';
import { ageLabel, budgetLabel, companyLabels, conditionLabels, dateLabel, durationLabel, intentLabels, slotLabels } from './labels';

function PlanFact({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt>{label}</dt><dd>{children}</dd></div>;
}

export function PlanPreview({ draft }: { draft: PreferenceDraft }) {
  return <aside className="plan-preview" aria-labelledby="preview-title">
    <p className="eyebrow">Lo que llevas</p>
    <h3 id="preview-title">Tu parche va<br />tomando forma.</h3>
    <p className="preview-intro">Cada respuesta lo hace más tuyo.</p>
    <dl>
      <PlanFact label="Compañía">{draft.company ? companyLabels[draft.company] : 'Por elegir'}</PlanFact>
      <PlanFact label="Momento">{draft.selectedDate ? `${draft.selectedDate}${draft.dateMode === 'now' ? ' · Ahora' : draft.slot ? ` · ${slotLabels[draft.slot]}` : ''}` : 'Sin fecha fija'}</PlanFact>
      <PlanFact label="Tiempo disponible">{durationLabel(draft.maxDurationMinutes ?? null)}</PlanFact>
      <PlanFact label="Qué te provoca">{draft.intent ? intentLabels[draft.intent] : 'Variedad'}</PlanFact>
      <PlanFact label="Presupuesto">{draft.budget ? budgetLabel(draft.budget) : 'Sin definir'}</PlanFact>
    </dl>
    <p className="preview-note">Podrás editar tus preferencias también desde los resultados.</p>
  </aside>;
}

export function PlanSummary({ preferences: p, referenceInstant, onEdit }: { preferences: SearchPreferences; referenceInstant: string; onEdit: () => void }) {
  return <section aria-labelledby="summary-title" className="summary">
    <div className="summary-heading"><h2 id="summary-title">Tu plan en Cartago</h2><button className="secondary" type="button" onClick={onEdit}>Editar preferencias</button></div>
    <dl>
      <PlanFact label="Compañía y tamaño">{companyLabels[p.company]} · {p.groupSize} {p.groupSize === 1 ? 'persona' : 'personas'}</PlanFact>
      <PlanFact label="Edades">{ageLabel(p.age)}</PlanFact>
      <PlanFact label="Fecha y franja">{dateLabel(p, referenceInstant)}</PlanFact>
      <PlanFact label="Tiempo disponible">{durationLabel(p.maxDurationMinutes)}</PlanFact>
      <PlanFact label="Intención">{intentLabels[p.intent]}{p.preferredEnergy === 'high' && ' · Activarme, energía alta'}{p.adultChoice && ' · Todos adultos confirmados'}</PlanFact>
      <PlanFact label="Presupuesto">{budgetLabel(p.budget)}</PlanFact>
      <PlanFact label="Condiciones vigentes">{p.requiredConditions.length ? p.requiredConditions.map(c => conditionLabels[c]).join(' · ') : 'Sin preferencias adicionales'}</PlanFact>
      <PlanFact label="Tipo">{p.experienceKind === 'all' ? 'Todos (actividades y eventos)' : p.experienceKind === 'event' ? 'Eventos' : 'Actividades'}</PlanFact>
    </dl>
  </section>;
}
