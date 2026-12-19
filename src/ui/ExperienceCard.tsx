import type { Experience, Recommendation } from '../domain/model';
import { priceRange } from './ExperienceFacts';
import { experiencePhoto } from './experience-images';

interface Props { experience: Experience; item: Recommendation; onDetail: (id: string) => void; onRejectCategory: (category: string) => void }
const shortDate = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'short' });

export function ExperienceCard({ experience, item, onDetail, onRejectCategory }: Props) {
  const photo = experiencePhoto(experience.category);
  return <article className="experience-card" data-experience-id={item.experienceId} data-category={experience.category} aria-labelledby={`title-${item.experienceId}`}>
    <div className="card-photo"><img src={photo.src} alt={photo.alt} width="960" height="600" loading="lazy" decoding="async" /><span className="card-kind">{experience.kind === 'event' ? 'Evento' : 'Actividad'} · Ilustrativo</span></div>
    <div className="card-body">
      <h3 id={`title-${item.experienceId}`}>{experience.title}</h3>
      <p className="card-meta"><span>{experience.durationMinutes === null ? 'Duración por confirmar' : `${experience.durationMinutes} min`}</span><span>{shortDate.format(new Date(item.proposedStart))} · {item.proposedStart.slice(11, 16)}</span></p>
      <p className="card-price"><strong>{priceRange(item.pricePerPersonMin, item.pricePerPerson)}</strong><span>por persona · COP</span></p>
      <div className="card-actions"><button type="button" aria-label={`Ver detalle de ${experience.title}`} onClick={() => onDetail(item.experienceId)}>Ver detalle <span aria-hidden="true">↗</span></button><button type="button" className="secondary" title="Descartar esta categoría" aria-label="No quiero esta categoría" onClick={() => onRejectCategory(experience.category)}>Descartar</button></div>
    </div>
  </article>;
}
