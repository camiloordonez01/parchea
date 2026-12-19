import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { validateInterpretation, type AssistantSession } from '../assistant/model';
import type { CatalogSnapshot, TemporalContext } from '../domain/model';
import type { EntrySession } from '../app/exploration-reducer';
import { beginAssistantTurn, changeAssistantDraft, completeAssistantTurn, failAssistantTurn, prepareProposal, restartAssistant, runAssistantTurn, type AssistantInterpreter } from '../assistant/session';
import { interpretLocal, nextQuestion, questionText } from '../assistant/local-interpreter';
import { validatePreferences } from '../domain/validate-preferences';
import { Preferences } from './Preferences';
import { AssistantReview } from './AssistantReview';

const localInterpreter: AssistantInterpreter = (text, signal) => new Promise(resolve => {
  const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve(interpretLocal(text)); }, 80);
  const cancel = () => clearTimeout(timer);
  signal.addEventListener('abort', cancel, { once: true });
});

export function AssistantPanel({ session, exploration, catalog, context, onSessionChange, onClose, onApply, onForm, interpreter = localInterpreter }: {
  session: AssistantSession; exploration: EntrySession; catalog: CatalogSnapshot; context: TemporalContext;
  onSessionChange: Dispatch<SetStateAction<AssistantSession>>; onClose: () => void; onApply: () => void; onForm: () => void;
  interpreter?: AssistantInterpreter | undefined;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const [nativeField, setNativeField] = useState<string | null>(null);
  const requestId = session.activeRequestId;
  const epoch = session.conversationEpoch;
  const revision = session.baseExplorationRevision;
  const submitted = session.messages.findLast(message => message.role === 'user')?.text ?? '';
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    document.getElementById('assistant-title')?.focus();
    const viewport = window.visualViewport;
    const resize = () => {
      const scale = element && element.offsetWidth ? element.getBoundingClientRect().width / element.offsetWidth : 1;
      element?.style.setProperty('--assistant-viewport-height', `${(viewport?.height ?? window.innerHeight) / scale}px`);
      element?.style.setProperty('--assistant-viewport-top', `${(viewport?.offsetTop ?? 0) / scale}px`);
      if (element?.contains(document.activeElement)) (document.activeElement as HTMLElement).scrollIntoView({ block: 'nearest' });
    };
    resize();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => { viewport?.removeEventListener('resize', resize); viewport?.removeEventListener('scroll', resize); element?.close(); };
  }, []);
  useEffect(() => {
    if (!requestId) return;
    const turn = { activeRequestId: requestId, conversationEpoch: epoch, baseExplorationRevision: revision };
    return runAssistantTurn(submitted, interpreter, result => {
      if (validateInterpretation(result, context) && result.kind === 'native_control') {
        setNativeField(result.control === 'age' ? 'age' : result.control === 'adult_branch' ? 'adultChoice' : 'organizerAdultConfirmed');
      }
      onSessionChange(current => completeAssistantTurn(current, turn, result, context));
    }, code => onSessionChange(current => failAssistantTurn(current, turn, code)));
  }, [requestId, epoch, revision, submitted, context, onSessionChange, interpreter]);
  useEffect(() => {
    if (session.phase === 'reviewing') dialog.current?.querySelector<HTMLElement>('.assistant-review h3')?.focus();
  }, [session.phase]);
  const send = (response: string) => { onSessionChange(current => beginAssistantTurn(current, response)); };
  const validation = validatePreferences(session.draft, context);
  const errors = validation.valid ? [] : validation.errors;
  const busy = session.phase === 'interpreting';
  const limited = session.sendCount >= 20;
  const question = nextQuestion(session.draft, context);
  const control = nativeField ?? (question?.kind === 'native_control' ? question.control === 'age' ? 'age' : 'adultChoice' : null);
  const errorText = session.error ? {
    empty: 'Escribe una respuesta o usa los controles.', too_long: 'Usa hasta 1.000 caracteres.', limit: 'Llegaste a 20 envíos. Reinicia la conversación o continúa en el formulario.',
    invalid_response: 'No pudimos usar esa respuesta. Reintenta o usa el formulario.', invalid_draft: 'Corrige las respuestas antes de confirmar.', stale: 'El plan cambió. Vuelve a revisarlo antes de confirmar.',
    timeout: 'La respuesta tardó más de 15 segundos. Reintenta o continúa en el formulario.', unavailable: 'No pudimos preparar la respuesta. Reintenta o continúa en el formulario.', cancelled: 'Turno cancelado. Tu plan sigue igual. Puedes reintentar o usar el formulario.',
  }[session.error.code] : null;
  const review = () => onSessionChange(current => prepareProposal(current, exploration, catalog, context));
  return <dialog className="assistant-panel" ref={dialog} aria-labelledby="assistant-title" aria-describedby="assistant-mode" onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={event => {
    if (event.key !== 'Tab') return;
    const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], summary, [tabindex]:not([tabindex="-1"])')].filter(element => !element.matches(':disabled') && element.getClientRects().length > 0);
    const first = controls[0], last = controls.at(-1);
    if (!first || !last) return;
    if (!controls.includes(document.activeElement as HTMLElement) || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }}>
    <div className="assistant-heading"><h2 id="assistant-title" tabIndex={-1}>Ayúdame a elegir</h2><button type="button" className="secondary" onClick={onClose} aria-label="Cerrar asistente">Cerrar</button></div>
    <p id="assistant-mode">Guía local · Respuestas predefinidas. Sin envío externo.</p>
    <p>Prueba «pareja», «comer», «mañana» o «noche». Para otras respuestas, usa los controles del plan.</p>
    <ol className="assistant-messages" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversación">{session.messages.map((message, index) => <li key={index}><strong>{message.role === 'user' ? 'Tú' : 'Guía'}:</strong> {message.text}</li>)}</ol>
    <p role="status" aria-atomic="true">{busy ? 'Preparando tu respuesta…' : questionText(question)}</p>
    {errorText && <p role="alert">{errorText}</p>}
    {limited && session.error?.code !== 'limit' && <p role="status">Llegaste a 20 envíos. Reinicia la conversación o continúa en el formulario.</p>}
    <form onSubmit={event => { event.preventDefault(); send(text); }}>
      <label htmlFor="assistant-message">Tu respuesta</label>
      <textarea id="assistant-message" value={text} maxLength={1001} onChange={event => setText(event.target.value)} aria-describedby="assistant-message-limit" aria-invalid={session.error?.code === 'too_long' || session.error?.code === 'empty'} readOnly={busy || limited} />
      <p id="assistant-message-limit">Hasta 1.000 caracteres · {session.sendCount}/20 envíos.</p>
      <button type="submit" disabled={busy || limited}>Enviar respuesta</button>
    </form>
    {busy && <button type="button" className="secondary" onClick={() => onSessionChange(current => failAssistantTurn(current, current, 'cancelled'))}>Cancelar turno</button>}
    {session.error?.retryable && !limited && <button type="button" onClick={() => send(submitted)}>Reintentar respuesta (consume 1 envío)</button>}
    {session.phase === 'reviewing' && session.proposal ? <AssistantReview proposal={session.proposal} referenceInstant={context.referenceInstant}
      onCorrect={() => onSessionChange(current => ({ ...current, phase: 'collecting', proposal: null }))} onCancel={onClose} onConfirm={onApply} /> : <fieldset disabled={busy} className="assistant-controls">
      <legend>Controles del plan</legend>
      {control && <button type="button" className="secondary" onClick={() => {
        if (control === 'organizerAdultConfirmed') { onForm(); return; }
        setNativeField(control);
        requestAnimationFrame(() => document.getElementById(control)?.focus());
      }}>{control === 'age' ? 'Ir al control de edades' : 'Ir a los controles de autorización'}</button>}
      <Preferences key={`${epoch}:${nativeField ?? 'plan'}`} draft={session.draft} errors={session.error?.code === 'invalid_draft' ? errors : []} context={context} focusField={nativeField}
        onChange={patch => onSessionChange(current => changeAssistantDraft(current, patch, context))}
        onSearch={review} submitLabel="Revisar plan" onBack={onClose} />
      <button type="button" className="secondary" onClick={review}>Revisar propuesta</button>
    </fieldset>}
    <div className="assistant-actions">
      <button type="button" className="secondary" onClick={() => { onSessionChange(current => restartAssistant(current, exploration)); setText(''); setNativeField(null); requestAnimationFrame(() => document.getElementById('assistant-title')?.focus()); }}>Reiniciar conversación</button>
      <button type="button" className="secondary" onClick={onForm}>Continuar en el formulario</button>
    </div>
  </dialog>;
}
