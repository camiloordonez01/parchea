import { useEffect, useRef } from 'react';
import type { Experience, Recommendation } from '../domain/model';
import { ExperienceFacts } from './ExperienceFacts';

interface Props {
  experience: Experience;
  item: Recommendation;
  onBack: () => void;
  onNewSearch: () => void;
}

/** A local, reversible confirmation of the option selected in the demo. */
export function ChoiceConfirmation({ experience, item, onBack, onNewSearch }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [experience.id]);
  return <section aria-labelledby="choice-title">
    <p className="progress">Cierre de demostración</p>
    <h2 id="choice-title" tabIndex={-1} ref={heading}>Elegiste {experience.title}</h2>
    <p>Cartago · Catálogo ilustrativo.</p>
    <p>Elección de demostración: no se realizó una reserva.</p>
    <ExperienceFacts experience={experience} item={item} />
    <p className="notice">Precios, horarios, disponibilidad y cupo son datos de muestra. Esta elección no realiza pagos, reservas ni contacto.</p>
    <div className="actions">
      <button type="button" className="secondary" onClick={onBack}>Volver a resultados</button>
      <button type="button" onClick={onNewSearch}>Nueva búsqueda</button>
    </div>
  </section>;
}
