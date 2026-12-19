import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSession, explorationReducer } from '../../src/app/exploration-reducer';
import { beginAssistantTurn, closeAssistant, completeAssistantTurn, createAssistantSession, failAssistantTurn, openAssistant, rebaseAssistant, restartAssistant, runAssistantTurn } from '../../src/assistant/session';
import { contextFixtures, searchFixtures } from '../fixtures/scenarios';

const context = contextFixtures.demo;
const exploration = createSession();
const opened = () => openAssistant(createAssistantSession(exploration), exploration);
const patch = { kind: 'proposed_patch', patch: { company: 'pareja' } } as const;
const start = (text = 'pareja') => beginAssistantTurn(opened(), text);
afterEach(() => vi.useRealTimers());

describe('vigencia y límites de los turnos del asistente', () => {
  it('descarta respuestas fuera de orden y duplicadas incluso con el panel reabierto', () => {
    const first = start();
    const closed = closeAssistant(first);
    expect(completeAssistantTurn(closed, first, patch, context)).toBe(closed);
    const second = beginAssistantTurn(openAssistant(closed, exploration), 'solo');
    expect(completeAssistantTurn(second, first, patch, context)).toBe(second);
    const settled = completeAssistantTurn(second, second, { kind: 'proposed_patch', patch: { company: 'solo' } }, context);
    expect(settled.draft.company).toBe('solo');
    expect(settled.activeRequestId).toBeNull();
    expect(completeAssistantTurn(settled, second, patch, context)).toBe(settled);
    expect(exploration).toEqual(createSession());
  });

  it('reiniciar borra mensajes, cuota y borrador provisional e invalida la época anterior', () => {
    const old = start();
    const restarted = restartAssistant(old, exploration);
    expect(restarted).toMatchObject({ panelOpen: true, messages: [], sendCount: 0, draft: exploration.draft, proposal: null, error: null });
    const next = beginAssistantTurn(restarted, 'solo');
    expect(next.conversationEpoch).toBeGreaterThan(old.conversationEpoch);
    expect(completeAssistantTurn(next, old, patch, context)).toBe(next);
  });

  it('una edición manual invalida el turno y su propuesta', () => {
    const old = start();
    const rebased = rebaseAssistant(old, { ...exploration, revision: 1 });
    expect(completeAssistantTurn(rebased, old, patch, context)).toBe(rebased);
    expect(rebased.proposal).toBeNull();
  });

  it('rechaza entradas vacías o largas sin consumir cuota y solo admite un turno activo', () => {
    expect(beginAssistantTurn(opened(), '  ')).toMatchObject({ sendCount: 0, error: { code: 'empty' } });
    expect(beginAssistantTurn(opened(), 'x'.repeat(1001))).toMatchObject({ sendCount: 0, error: { code: 'too_long' } });
    const boundary = start('x'.repeat(1000));
    expect(boundary).toMatchObject({ sendCount: 1, phase: 'interpreting', error: null });
    expect(beginAssistantTurn(boundary, 'solo')).toBe(boundary);
    expect(beginAssistantTurn(createAssistantSession(exploration), 'solo').sendCount).toBe(0);
  });

  it('el reintento consume un envío y el límite 20 conserva el borrador y la exploración', () => {
    let current = opened();
    for (let i = 0; i < 20; i++) {
      const pending = beginAssistantTurn(current, 'pareja');
      current = failAssistantTurn(pending, pending, 'timeout');
      expect(current.sendCount).toBe(i + 1);
    }
    const limited = beginAssistantTurn(current, 'pareja');
    expect(limited).toMatchObject({ sendCount: 20, phase: 'failed', error: { code: 'limit', retryable: false } });
    expect(limited.draft).toEqual(exploration.draft);
    expect(exploration).toEqual(createSession());
  });

  it('normaliza un fallo de intérprete y rechaza respuestas con autorizaciones', () => {
    const pending = start();
    const failed = failAssistantTurn(pending, pending, 'unavailable');
    expect(failed).toMatchObject({ activeRequestId: null, phase: 'failed', error: { code: 'unavailable', retryable: true } });
    expect(completeAssistantTurn(failed, pending, patch, context)).toBe(failed);
    const invalid = completeAssistantTurn(pending, pending, { kind: 'proposed_patch', patch: { organizerAdultConfirmed: true } }, context);
    expect(invalid).toMatchObject({ activeRequestId: null, error: { code: 'invalid_response' }, draft: exploration.draft });
  });

  it('el formulario recibe un borrador exacto sin conceder acceso ni aplicar resultados', () => {
    const reduce = explorationReducer(context);
    const previous = { ...createSession(), draft: { ...searchFixtures['adult-intimacy'], organizerAdultConfirmed: false } };
    const next = reduce(previous, { type: 'edit-draft', draft: { ...searchFixtures.standard, organizerAdultConfirmed: true }, field: 'age' });
    expect(next.draft.organizerAdultConfirmed).toBe(false);
    expect(next.draft.adultChoice).not.toEqual(previous.draft.adultChoice);
    expect(next).toMatchObject({ phase: 'preferences', editingField: 'age', revision: previous.revision + 1 });
    for (const field of ['preferences', 'outcome', 'currentResults', 'previousResults', 'criteriaKey', 'feedback', 'rejectedCategories'] as const) expect(next[field]).toBe(previous[field]);
  });
});

describe('cancelación y timeout del intérprete sustituible', () => {
  it('corta a los 15 segundos, aborta y descarta una resolución posterior', async () => {
    vi.useFakeTimers();
    let resolve!: (value: unknown) => void;
    let signal!: AbortSignal;
    const success = vi.fn();
    const failure = vi.fn();
    runAssistantTurn('pareja', (_text, currentSignal) => { signal = currentSignal; return new Promise(done => { resolve = done; }); }, success, failure);
    await vi.advanceTimersByTimeAsync(14999);
    expect(failure).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(signal.aborted).toBe(true);
    expect(failure).toHaveBeenCalledExactlyOnceWith('timeout');
    resolve(patch);
    await Promise.resolve();
    expect(success).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cancelar al cerrar o reiniciar aborta, libera el reloj y no publica callbacks', async () => {
    vi.useFakeTimers();
    let resolve!: (value: unknown) => void;
    let signal!: AbortSignal;
    const success = vi.fn();
    const failure = vi.fn();
    const cancel = runAssistantTurn('pareja', (_text, currentSignal) => { signal = currentSignal; return new Promise(done => { resolve = done; }); }, success, failure);
    await Promise.resolve();
    cancel();
    expect(signal.aborted).toBe(true);
    resolve(patch);
    await vi.advanceTimersByTimeAsync(15000);
    expect(success).not.toHaveBeenCalled();
    expect(failure).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('convierte rechazos y excepciones sincrónicas en un error recuperable sin detalles externos', async () => {
    for (const interpret of [() => { throw new Error('detalle privado'); }, () => Promise.reject(new Error('detalle privado'))]) {
      const failure = vi.fn();
      runAssistantTurn('pareja', interpret, vi.fn(), failure);
      await vi.waitFor(() => expect(failure).toHaveBeenCalledExactlyOnceWith('unavailable'));
    }
  });
});
