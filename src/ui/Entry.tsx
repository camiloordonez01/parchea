import { useEffect, useRef } from 'react';
import type { FieldError } from '../domain/model';
import { errorMessages } from './labels';

interface Props { confirmed: boolean; errors: FieldError[]; onConfirm: (confirmed: boolean) => void; onContinue: () => void }
export function Entry({ confirmed, errors, onConfirm, onContinue }: Props) {
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (errors.length) errorRef.current?.focus(); }, [errors]);
  return <section className="entry-layout" aria-labelledby="entry-title">
    <div className="entry-copy">
    <p className="progress">Paso 1 de 3 · Entrada</p>
    <h2 id="entry-title">Encuentra tu <em>próximo parche</em></h2>
    <p className="entry-description">Un rato libre. Buena compañía. Un plan que sí va contigo. Cuéntanos qué te provoca y descubre opciones en Cartago.</p>
    <form className="entry-form" onSubmit={event => { event.preventDefault(); onContinue(); }} noValidate>
      <label className="choice"><input id="organizerAdultConfirmed" type="checkbox" checked={confirmed} onChange={event => onConfirm(event.target.checked)} aria-invalid={errors.length > 0} aria-describedby={errors.length ? 'entry-error' : 'entry-help'} />Tengo 18 años o más</label>
      <p id="entry-help">Esta declaración habilita la exploración. Las opciones para adultos requieren una confirmación adicional.</p>
      {errors.length > 0 && <p id="entry-error" role="alert" tabIndex={-1} ref={errorRef}>{errorMessages['adult-entry-required']}</p>}
      <button type="submit">Continuar</button>
    </form>
    <p className="session-note">Sin crear una cuenta. Tus respuestas se quedan en esta sesión; recargar empieza de nuevo.</p>
    </div>
    <aside className="parche-ticket" aria-labelledby="ticket-title">
      <div className="ticket-top"><span className="eyebrow">Se arma un buen plan</span><span className="ticket-sun" aria-hidden="true">↗</span></div>
      <h3 id="ticket-title">Menos vueltas.<br />Más parche.</h3>
      <p>El mejor punto de partida eres tú.</p>
      <ol className="ticket-route">
        <li><span aria-hidden="true">01</span><div><strong>Tu gente</strong><p>A solas, en pareja o con el grupo.</p></div></li>
        <li><span aria-hidden="true">02</span><div><strong>Tu momento</strong><p>El tiempo que tienes para disfrutar.</p></div></li>
        <li><span aria-hidden="true">03</span><div><strong>A tu medida</strong><p>Lo que te gusta y lo que quieres gastar.</p></div></li>
      </ol>
      <div className="ticket-bottom"><span>Cartago, Valle</span><span aria-hidden="true">Nos vemos afuera ↗</span></div>
    </aside>
  </section>;
}
