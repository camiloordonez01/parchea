import { useEffect, useRef } from 'react';
import type { Experience, Recommendation } from '../domain/model';
import { companyLabels } from './labels';
import { ExperienceFacts } from './ExperienceFacts';

export function ExperienceDetail({ experience, item, onBack, onChoose }: { experience: Experience; item: Recommendation; onBack: () => void; onChoose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [experience.id]);
  return <section aria-labelledby="detail-title">
    <p className="eyebrow">Detalle · {experience.kind === 'event' ? 'Evento' : 'Actividad recurrente'} · {experience.category} · Ilustrativo</p>
    <h2 id="detail-title" tabIndex={-1} ref={heading}>{experience.title}</h2>
    <p>{experience.description}</p>
    <ExperienceFacts experience={experience} item={item} />
    <dl>
      <dt>Compañías admitidas</dt><dd>{experience.companies?.map(company => companyLabels[company]).join(', ') ?? 'Dato no informado'}</dd>
      <dt>Tamaño del grupo</dt><dd>{experience.groupMin ?? 'Dato no informado'} a {experience.groupMax ?? 'Dato no informado'} personas</dd>
      <dt>Edad mínima de acceso</dt><dd>{experience.minAge === null ? 'Dato no informado' : `${experience.minAge} años`}</dd>
    </dl>
    <div className="actions">
      <button type="button" onClick={onChoose}>Elegir este parche</button>
      <button type="button" className="secondary" onClick={onBack}>Volver a las opciones</button>
    </div>
  </section>;
}
