import { useCallback, useEffect, useReducer, useState } from 'react';
import logoUrl from '../../logo.jpeg';
import type { CatalogSnapshot, Feedback, PreferenceDraft, SearchOutcome, TemporalContext } from '../domain/model';
import { recommend } from '../domain/recommend';
import { prepareSearch } from './prepare-search';
import { createSession, criteriaKey, explorationReducer, type EntrySession } from './exploration-reducer';
import { Entry } from '../ui/Entry';
import { Preferences } from '../ui/Preferences';
import { PlanSummary } from '../ui/PlanSummary';
import { Results } from '../ui/Results';
import { ExperienceDetail } from '../ui/ExperienceDetail';
import { ChoiceConfirmation } from '../ui/ChoiceConfirmation';
import { AssistantLauncher } from '../ui/AssistantLauncher';
import { AssistantPanel } from '../ui/AssistantPanel';
import { closeAssistant as closeAssistantSession, confirmProposal, createAssistantSession, openAssistant, rebaseAssistant, type AssistantInterpreter } from '../assistant/session';

export interface AppProps { catalog: CatalogSnapshot; context: TemporalContext; initialSession?: EntrySession | undefined; assistantInterpreter?: AssistantInterpreter | undefined }

/** Dependencies enter here; all recommendation decisions stay in the domain. */
export function App({ catalog, context: suppliedContext, initialSession, assistantInterpreter }: AppProps) {
  const [context] = useState(() => Object.freeze({ ...suppliedContext }));
  const [state, dispatch] = useReducer(explorationReducer(context), initialSession, (value): EntrySession => {
    const session = value ?? createSession();
    if (session.phase !== 'summary' || !session.preferences) return session;
    const outcome = recommend(catalog, session.preferences, context, session.rejectedCategories);
    return { ...session, phase: 'results', outcome, criteriaKey: criteriaKey(catalog, session.preferences, context, session.rejectedCategories), currentResults: outcome.status === 'results' ? outcome.recommendations : [] };
  });
  const [assistant, setAssistant] = useState(() => createAssistantSession(state));
  const [assistantRequested, setAssistantRequested] = useState(false);
  const [assistantAnnouncement, setAssistantAnnouncement] = useState('');
  useEffect(() => {
    setAssistant(current => current.baseExplorationRevision === state.revision ? current : rebaseAssistant(current, state));
  }, [state]);
  useEffect(() => {
    if (assistantRequested && state.draft.organizerAdultConfirmed === true) {
      setAssistant(current => openAssistant(current, state));
      setAssistantRequested(false);
      setAssistantAnnouncement('');
    }
  }, [assistantRequested, state]);
  const closeAssistant = () => {
    setAssistant(closeAssistantSession);
    requestAnimationFrame(() => document.getElementById('assistant-launcher')?.focus());
  };
  const continueInForm = () => {
    const validation = prepareSearch(assistant.draft, {}, context).validation;
    dispatch({ type: 'edit-draft', draft: assistant.draft, field: validation.valid ? undefined : validation.errors[0]?.field });
    setAssistant(current => ({ ...closeAssistantSession(current), proposal: null, phase: 'collecting' }));
    setAssistantAnnouncement('Borrador abierto en el formulario. Revisa y confirma para actualizar resultados.');
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.preferences-page h2')?.focus());
  };
  const newSearch = () => {
    dispatch({ type: 'new-search' });
    setAssistant(current => createAssistantSession({ ...createSession(), revision: state.revision + 1 }, current.conversationEpoch + 1));
    setAssistantRequested(false);
    setAssistantAnnouncement('');
  };
  const applyAssistant = () => {
    const handoff = confirmProposal(assistant, state, catalog, context);
    if (!handoff.valid) {
      setAssistant(current => ({ ...current, phase: 'failed', proposal: null, error: { code: handoff.code, retryable: true } }));
      return;
    }
    dispatch(handoff.action);
    setAssistant(current => ({ ...current, draft: structuredClone(handoff.action.preparedDraft), panelOpen: false, phase: 'collecting', proposal: null, baseExplorationRevision: state.revision + 1 }));
    setAssistantAnnouncement('Resultados actualizados con tu plan.');
  };
  useEffect(() => {
    if (assistantAnnouncement && !assistant.panelOpen && state.phase === 'results') document.getElementById('results-title')?.focus();
  }, [assistantAnnouncement, assistant.panelOpen]);
  const onDisplayed = useCallback((ids: string[]) => {
    if (state.criteriaKey !== null) dispatch({ type: 'displayed', criteriaKey: state.criteriaKey, ids });
  }, [state.criteriaKey]);
  const search = useCallback((preferences: typeof state.preferences, rejectedCategories: string[] = [], seenIds: string[] = []): { outcome: SearchOutcome; key: string } | null => {
    if (!preferences) return null;
    const key = criteriaKey(catalog, preferences, context, rejectedCategories);
    return { key, outcome: recommend(catalog, preferences, context, rejectedCategories, seenIds) };
  }, [catalog, context]);
  const applyRefinement = useCallback((patch: PreferenceDraft) => {
    const prepared = prepareSearch(state.draft, patch, context);
    const validation = prepared.validation;
    if (!validation.valid) { dispatch({ type: 'change', patch }); return; }
    const clearsCategories = prepared.clearsCategories;
    const rejected = clearsCategories ? [] : state.rejectedCategories;
    const result = search(validation.preferences, rejected);
    if (!result) return;
    const oldIds = state.currentResults.map(item => item.experienceId).join('|');
    const newIds = result.outcome.status === 'results' ? result.outcome.recommendations.map(item => item.experienceId).join('|') : '';
    const outcome = oldIds && oldIds === newIds ? { status: 'unchanged' as const } : result.outcome;
    dispatch({ type: 'refine', patch, preparedDraft: prepared.draft, preferences: validation.preferences, outcome, criteriaKey: result.key, rejectedCategories: rejected, clearFeedback: clearsCategories });
  }, [context, search, state.currentResults, state.draft, state.rejectedCategories]);
  const onFeedback = useCallback((reason: Feedback['reason']) => dispatch({ type: 'feedback', feedback: { reason } }), []);
  const onRejectCategory = useCallback((category: string) => {
    if (!state.preferences) return;
    const rejected = [...new Set([...state.rejectedCategories, category])].sort();
    const result = search(state.preferences, rejected);
    if (!result) return;
    dispatch({ type: 'refine', patch: {}, preferences: state.preferences, outcome: result.outcome, criteriaKey: result.key, rejectedCategories: rejected });
  }, [search, state.preferences, state.rejectedCategories]);
  const onRestoreCategory = useCallback((category: string) => {
    if (!state.preferences) return;
    const rejected = state.rejectedCategories.filter(item => item !== category);
    const result = search(state.preferences, rejected);
    if (!result) return;
    dispatch({ type: 'refine', patch: {}, preferences: state.preferences, outcome: result.outcome, criteriaKey: result.key, rejectedCategories: rejected });
  }, [search, state.preferences, state.rejectedCategories]);
  const onDifferent = useCallback(() => {
    if (!state.preferences || !state.criteriaKey) return;
    const result = search(state.preferences, state.rejectedCategories, state.seenIds);
    if (result) dispatch({ type: 'results', outcome: result.outcome, criteriaKey: result.key, preservePrevious: true });
  }, [search, state.criteriaKey, state.preferences, state.rejectedCategories, state.seenIds]);
  const activeItem = state.currentResults.find(item => item.experienceId === state.activeExperienceId);
  const activeExperience = catalog.experiences.find(item => item.id === state.activeExperienceId);
  const selectedItem = state.currentResults.find(item => item.experienceId === state.selectedExperienceId);
  const selectedExperience = catalog.experiences.find(item => item.id === state.selectedExperienceId);
  const referenceLabel = new Intl.DateTimeFormat('es-CO', {
    timeZone: context.timeZone, dateStyle: 'long', timeStyle: 'medium',
  }).format(new Date(context.referenceInstant));
  const findOptions = () => {
    const prepared = prepareSearch(state.draft, {}, context);
    if (!prepared.validation.valid) { dispatch({ type: 'review' }); return; }
    const preferences = prepared.validation.preferences;
    dispatch({ type: 'search', preferences, outcome: recommend(catalog, preferences, context, state.rejectedCategories), criteriaKey: criteriaKey(catalog, preferences, context, state.rejectedCategories) });
  };
  const step = state.phase === 'entry' ? 0 : state.phase === 'preferences' ? 1 : 2;
  const steps = ['Empezamos', 'Tu plan', 'A parchar'];
  const assistantLauncher = <AssistantLauncher onOpen={() => {
    setAssistantRequested(true);
    if (state.draft.organizerAdultConfirmed !== true) {
      dispatch({ type: 'continue' });
      setAssistantAnnouncement('Confirma que tienes 18 años o más en la entrada para usar la guía.');
    }
  }} />;
  return (
    <main aria-labelledby="app-title" data-phase={state.phase}>
      <aside className="app-rail" aria-label="Parchea y progreso de tu plan">
      <header className="app-header">
        <div className="brand">
          <h1 id="app-title" aria-label="Parchea">
            <svg className="brand-logo" viewBox="176 256 672 528" role="img" aria-label="Parchea · Fluye tu día">
              <image href={logoUrl} width="1024" height="1024" />
            </svg>
          </h1>
        </div>
        <p className="city-tag"><span aria-hidden="true">↗</span><span>{catalog.city} · <span className="demo-tag">Demo</span></span></p>
      </header>
      <nav className="journey" aria-label="Progreso de tu plan">
        <ol>{steps.map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined} data-complete={index < step}>
          <span className="step-number" aria-hidden="true">{index < step ? '✓' : `0${index + 1}`}</span><span>{label}</span>
        </li>)}</ol>
      </nav>
      {state.phase !== 'entry' && assistantLauncher}
      <div className="rail-note"><span className="route-dot" aria-hidden="true" /><p>Tu ciudad.<br />Tu gente.<br /><strong>Tu próximo parche.</strong></p><span>Fluye tu día ↗</span></div>
      </aside>
      <div id="journey-content" className="journey-content" tabIndex={-1}>
      {!assistant.panelOpen && <>
      {state.phase === 'entry' && <Entry confirmed={state.draft.organizerAdultConfirmed === true} errors={state.errors} onConfirm={value => dispatch({ type: 'change', patch: { organizerAdultConfirmed: value } })} onContinue={() => dispatch({ type: 'continue' })} />}
      {state.phase === 'preferences' && <Preferences draft={state.draft} errors={state.errors} context={context} focusField={state.editingField} onChange={patch => dispatch({ type: 'change', patch })} onSearch={findOptions} onBack={() => dispatch({ type: 'back-entry' })} />}
      {(state.phase === 'results' || state.phase === 'detail' || state.phase === 'chosen') && state.preferences && <>
        <p className="progress" aria-live="polite">Paso 3 de 3 · {state.phase === 'detail' ? 'Detalle del plan' : state.phase === 'chosen' ? 'Tu elección' : 'Resultados'}</p>
        <PlanSummary preferences={state.preferences} referenceInstant={context.referenceInstant} onEdit={() => dispatch({ type: 'edit' })} />
        {state.phase === 'results' && state.outcome && <Results outcome={state.outcome} currentResults={state.currentResults} catalog={catalog} rejectedCategories={state.rejectedCategories} feedback={state.feedback} onDisplayed={onDisplayed} onEdit={field => dispatch({ type: 'edit', field })} onDetail={experienceId => dispatch({ type: 'detail', experienceId })} onRefine={applyRefinement} onFeedback={onFeedback} onRejectCategory={onRejectCategory} onRestoreCategory={onRestoreCategory} onDifferent={onDifferent} onRestorePrevious={() => dispatch({ type: 'restore-previous' })} onNewSearch={newSearch} />}
        {state.phase === 'detail' && activeItem && activeExperience && <ExperienceDetail experience={activeExperience} item={activeItem} onBack={() => dispatch({ type: 'back-results' })} onChoose={() => dispatch({ type: 'choose', experienceId: activeExperience.id })} />}
        {state.phase === 'chosen' && selectedItem && selectedExperience && <ChoiceConfirmation experience={selectedExperience} item={selectedItem} onBack={() => dispatch({ type: 'back-results' })} onNewSearch={newSearch} />}
      </>}
      </>}
      </div>
      <p className="assistant-announcement" role="status">{assistantAnnouncement}</p>
      {state.phase === 'entry' && assistantLauncher}
      {assistant.panelOpen && <AssistantPanel session={assistant} exploration={state} catalog={catalog} context={context} onSessionChange={setAssistant} onClose={closeAssistant} onApply={applyAssistant} onForm={continueInForm} interpreter={assistantInterpreter} />}
      <footer className="app-footer">
        <p className="footer-note"><span className="route-dot" aria-hidden="true" />Fluye tu día. Encuentra tu parche.</p>
        <div className="demo-context"><p>Catálogo ilustrativo. Los precios, horarios y disponibilidad son ejemplos.</p><p>Fecha de la demo: <time dateTime={context.referenceInstant}>{referenceLabel}</time></p></div>
      </footer>
    </main>
  );
}
