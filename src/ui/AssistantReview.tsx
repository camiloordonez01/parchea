import type { PreparedSearchProposal } from '../assistant/model';
import { PlanSummary } from './PlanSummary';
import { fieldLabels } from './labels';

export function AssistantReview({ proposal, referenceInstant, onCorrect, onCancel, onConfirm }: {
  proposal: PreparedSearchProposal; referenceInstant: string; onCorrect: () => void; onCancel: () => void; onConfirm: () => void;
}) {
  return <section className="assistant-review" aria-label="Revisión del asistente">
    <h3 tabIndex={-1}>Revisa antes de buscar</h3>
    {proposal.preferences ? <>
      <PlanSummary preferences={proposal.preferences} referenceInstant={referenceInstant} onEdit={onCorrect} />
      <p>Energía: {proposal.preferences.preferredEnergy === 'low' ? 'baja' : proposal.preferences.preferredEnergy === 'high' ? 'alta' : proposal.preferences.preferredEnergy === 'medium' ? 'media' : 'sin preferencia'}. Interacción: {proposal.preferences.preferredInteraction === 'activity' ? 'durante la actividad' : proposal.preferences.preferredInteraction === 'independent' ? 'por mi cuenta' : 'sin preferencia'}.</p>
      <p>Acceso de persona organizadora adulta confirmado desde el control de entrada.</p>
    </> : <p role="alert">Hay respuestas pendientes o inválidas. Corrige el plan antes de mostrar resultados.</p>}
    <p>Cambios: {proposal.changedFields.length ? proposal.changedFields.map(field => fieldLabels[field] ?? ({ preferredEnergy: 'Energía', preferredInteraction: 'Interacción', rescue: 'Orientación' }[field] ?? 'Preferencia')).join(', ') : 'Sin cambios en las preferencias'}.</p>
    <div className="actions">
      <button type="button" className="secondary" onClick={onCorrect}>Corregir plan</button>
      <button type="button" className="secondary" onClick={onCancel}>Cancelar</button>
      <button type="button" disabled={!proposal.preferences} onClick={onConfirm}>Mostrar resultados</button>
    </div>
  </section>;
}
