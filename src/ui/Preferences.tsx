import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { AdultChoice, Budget, Company, Condition, FieldError, PreferenceDraft, Rescue, Slot, TemporalContext } from '../domain/model';
import { demoDates, validatePreferences } from '../domain/validate-preferences';
import { cartagoClock, companyLabels, conditionLabels, errorMessages, fieldLabels, intentLabels, slotLabels } from './labels';
import { PlanPreview } from './PlanSummary';

interface Props { draft: PreferenceDraft; errors: FieldError[]; context: TemporalContext; focusField: string | null; onChange: (patch: PreferenceDraft) => void; onSearch: () => void; submitLabel?: string; onBack: () => void }
const questions = ['Compañía', 'Momento', 'Tu idea', 'Ajustes', 'Extras'];
const fields = [['company', 'groupSize', 'age'], ['dateMode', 'selectedDate', 'slot', 'exactStartMinute'], ['intent', 'adultChoice'], ['budget', 'maxDurationMinutes'], ['requiredConditions', 'experienceKind']];
const questionFor = (field: string | null) => Math.max(0, fields.findIndex(group => field !== null && group.includes(field)));
const numberValue = (value: string) => value === '' ? undefined : Number(value);
function OptionalLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return <div className="field-label"><label htmlFor={htmlFor}>{children}</label><span className="optional-label">Opcional</span></div>;
}

export function Preferences({ draft, errors, context, focusField, onChange, onSearch, onBack, submitLabel = 'Buscar opciones' }: Props) {
  const [question, setQuestion] = useState(() => questionFor(focusField));
  const [localErrors, setLocalErrors] = useState<FieldError[]>([]);
  const [showSchedule, setShowSchedule] = useState(!!draft.dateMode && draft.dateMode !== 'any');
  const [timeView, setTimeView] = useState(focusField === 'slot' || focusField === 'exactStartMinute');
  const [ageView, setAgeView] = useState(focusField === 'age' && draft.company !== 'solo');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const previousQuestion = useRef(`${question}:${timeView}:${ageView}`);
  useEffect(() => { headingRef.current?.focus(); }, []);
  useEffect(() => {
    const current = `${question}:${timeView}:${ageView}`;
    if (previousQuestion.current !== current) { questionRef.current?.focus(); previousQuestion.current = current; }
  }, [question, timeView, ageView]);
  useEffect(() => {
    if (errors.length) { const field = errors[0]!.field; setQuestion(questionFor(field)); setTimeView(field === 'slot' || field === 'exactStartMinute'); setAgeView(field === 'age' && draft.company !== 'solo'); errorRef.current?.focus(); }
  }, [errors]);
  useEffect(() => { if (localErrors.length) errorRef.current?.focus(); }, [localErrors]);
  useEffect(() => {
    if (focusField && fields[question]?.includes(focusField)) document.getElementById(focusField)?.focus();
  }, [focusField, question]);
  const dates = demoDates(context);
  const age = draft.age !== null && typeof draft.age === 'object' ? draft.age : {};
  const displayedErrors = localErrors.length ? localErrors : errors;
  const error = (field: string) => displayedErrors.find(item => item.field === field);
  const attrs = (field: string) => ({ id: field, 'aria-invalid': !!error(field), 'aria-describedby': error(field) ? `${field}-error` : undefined });
  const inline = (field: string) => { const item = error(field); return item && <p className="error" id={`${field}-error`}>{errorMessages[item.code] ?? 'Revisa esta respuesta.'}</p>; };
  const change = (patch: PreferenceDraft) => { setLocalErrors([]); onChange(patch); };
  const changeGroupAge = (field: 'menor' | 'mayor', value: string) => {
    const next = { ...age };
    const numeric = numberValue(value);
    if (numeric === undefined) delete next[field]; else next[field] = numeric;
    change({ age: Object.keys(next).length ? next : null });
  };
  const advance = () => {
    const validation = validatePreferences(draft, context);
    const currentFields = question === 0 && ageView ? ['age'] : question === 1 ? timeView ? ['slot', 'exactStartMinute'] : ['dateMode', 'selectedDate'] : fields[question]!;
    const currentErrors = validation.valid ? [] : validation.errors.filter(item => currentFields.includes(item.field));
    if (currentErrors.length) { if (currentErrors.some(item => item.field === 'age') && draft.company !== 'solo') setAgeView(true); setLocalErrors(currentErrors); return; }
    if (question === 1 && showSchedule && draft.dateMode && !['any', 'now'].includes(draft.dateMode) && !timeView) { setTimeView(true); return; }
    if (question < questions.length - 1) { setTimeView(false); setAgeView(false); setQuestion(question + 1); }
    else onSearch();
  };
  const intent = draft.intent === 'intimidad' || draft.intent === 'conocer_personas' ? 'adult' : draft.intent === 'variety' ? 'unsure' : draft.intent ?? '';
  return <section className="preferences-page" aria-labelledby="preferences-title">
    <p className="progress">Paso 2 de 3 · Tus preferencias</p>
    <h2 id="preferences-title" tabIndex={-1} ref={headingRef}>Dale forma a tu plan</h2>
    <p className="section-intro">A tu ritmo. Puedes dejar las preferencias opcionales para después.</p>
    <div className="preferences-workspace">
      <form className="preferences-wizard" noValidate onSubmit={event => { event.preventDefault(); advance(); }}>
        <nav className="wizard-progress" aria-label="Preguntas de preferencias"><ol>{questions.map((label, index) => <li key={label} aria-current={index === question ? 'step' : undefined} data-complete={index < question}><span aria-hidden="true">{index < question ? '✓' : index + 1}</span>{label}</li>)}</ol></nav>
        {displayedErrors.length > 0 && <div className="error-summary" role="alert" tabIndex={-1} ref={errorRef} aria-labelledby="error-title">
          <h3 id="error-title">Revisa estas respuestas</h3><ul>{displayedErrors.map(item => <li key={item.field}><a href={`#${item.field}`} onClick={() => setQuestion(questionFor(item.field))}>{fieldLabels[item.field] ?? item.field}: {errorMessages[item.code] ?? 'Corrige el valor.'}</a></li>)}</ul>
        </div>}
        <div className="wizard-card">
          <p className="question-count">Pregunta {question + 1} de {questions.length}{question === 1 && timeView ? ' · Horario opcional' : ''}</p>
          <h3 ref={questionRef} tabIndex={-1}>{question === 0 && ageView ? '¿Qué edades tiene el grupo?' : question === 1 && timeView ? '¿Tienes un horario en mente?' : question === 1 && showSchedule ? '¿Qué día te viene bien?' : ['¿Con quién vas?', '¿Sabes cuándo quieres salir?', '¿Qué te provoca?', '¿Lo ajustamos a ti?', '¿Alguna condición importante?'][question]}</h3>
          {question === 0 && !ageView && <div className="question-fields">
            <label htmlFor="company">Compañía</label><select {...attrs('company')} value={draft.company ?? ''} onChange={e => change({ company: e.target.value as Company })}><option value="" disabled>Elige compañía</option>{Object.entries(companyLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{inline('company')}
            {draft.company === 'solo' && <><OptionalLabel htmlFor="age">Tu edad</OptionalLabel><input {...attrs('age')} type="number" inputMode="numeric" min="18" max="120" step="1" placeholder="Ej. 28" value={typeof draft.age === 'number' ? draft.age : ''} onChange={e => change({ age: numberValue(e.target.value) ?? null })} /><p className="field-help">Puedes continuar sin compartirla.</p></>}
            {draft.company === 'pareja' && <p className="field-help">El plan será para dos personas.</p>}
            {(draft.company === 'amigos' || draft.company === 'familia') && <><label htmlFor="groupSize">Tamaño del grupo (incluyéndote)</label><input {...attrs('groupSize')} type="number" inputMode="numeric" min="2" max="12" step="1" value={draft.groupSize ?? ''} onChange={e => change({ groupSize: numberValue(e.target.value) })} />{inline('groupSize')}</>}
            {draft.company && draft.company !== 'solo' && <button type="button" className="text-button" onClick={() => setAgeView(true)}>Edades del grupo <span className="optional-label">Opcional</span></button>}{inline('age')}
          </div>}
          {question === 0 && ageView && <div className="question-fields" id="age" tabIndex={-1}>
            <p className="field-help">Esto es opcional. Si indicas las edades, revisamos que el plan sea adecuado para todo el grupo.</p><div className="fields-row">
              <div><label htmlFor="age-min">Edad de la persona menor</label><input id="age-min" type="number" inputMode="numeric" min="0" max="120" aria-invalid={!!error('age')} aria-describedby={error('age') ? 'age-error' : undefined} value={age.menor ?? ''} onChange={e => changeGroupAge('menor', e.target.value)} /></div>
              <div><label htmlFor="age-max">Edad de la persona mayor</label><input id="age-max" type="number" inputMode="numeric" min="18" max="120" aria-invalid={!!error('age')} aria-describedby={error('age') ? 'age-error' : undefined} value={age.mayor ?? ''} onChange={e => changeGroupAge('mayor', e.target.value)} /></div>
            </div><button type="button" className="text-button" onClick={() => { change({ age: null }); setAgeView(false); }}>Omitir edades</button>{inline('age')}
          </div>}
          {question === 1 && !timeView && <div className="question-fields">
            {!showSchedule && <><p className="field-help">Si no lo tienes claro, exploramos opciones para los próximos siete días.</p>
            <div className="schedule-choice" aria-label="Elegir si deseas indicar cuándo"><button type="button" className="secondary" onClick={() => setShowSchedule(true)}>Sí, quiero elegir</button><button type="button" onClick={() => change({ dateMode: 'any', selectedDate: null, slot: null, exactStartMinute: null })}>Aún no lo sé</button></div></>}
            {showSchedule && <>
              <OptionalLabel htmlFor="dateMode">Cuándo</OptionalLabel><select {...attrs('dateMode')} value={draft.dateMode === 'any' ? '' : draft.dateMode ?? ''} onChange={e => change({ dateMode: e.target.value ? e.target.value as NonNullable<PreferenceDraft['dateMode']> : 'any' })}><option value="">Sin fecha fija</option><option value="today">Hoy</option><option value="tomorrow">Mañana</option><option value="pick">Elegir día</option><option value="now">Ahora</option></select>{inline('dateMode')}
              <div className="fields-row">
                {draft.dateMode === 'pick' && <div><label htmlFor="selectedDate">Fecha del plan</label><input {...attrs('selectedDate')} type="date" min={dates?.today} max={dates?.last} value={draft.selectedDate ?? ''} onChange={e => change({ selectedDate: e.target.value })} />{inline('selectedDate')}</div>}
              </div>
              {draft.dateMode === 'now' && <p className="field-help">Usamos las {cartagoClock(context.referenceInstant)} del {dates?.today}, según el reloj de la demo.</p>}
              <button type="button" className="text-button" onClick={() => { setShowSchedule(false); change({ dateMode: 'any', selectedDate: null, slot: null, exactStartMinute: null }); }}>Aún no lo sé</button>
            </>}
          </div>}
          {question === 1 && timeView && <div className="question-fields">
            <p className="field-help">Puedes dejar ambos campos vacíos. Buscaremos un horario disponible.</p>
            <OptionalLabel htmlFor="slot">Franja del día</OptionalLabel><select {...attrs('slot')} value={draft.slot ?? ''} onChange={e => change({ slot: e.target.value ? e.target.value as Slot : null })}><option value="">Cualquier franja</option>{Object.entries(slotLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{inline('slot')}
            <label htmlFor="exactStartMinute">Hora exacta (opcional)</label><input {...attrs('exactStartMinute')} type="time" step="60" value={draft.exactStartMinute == null ? '' : `${String(Math.floor(draft.exactStartMinute / 60)).padStart(2, '0')}:${String(draft.exactStartMinute % 60).padStart(2, '0')}`} onChange={e => { const [hours, minutes] = e.target.value.split(':').map(Number); change({ exactStartMinute: e.target.value ? hours! * 60 + minutes! : null }); }} />{draft.exactStartMinute != null && <button type="button" className="text-button" onClick={() => change({ exactStartMinute: null })}>Retirar hora exacta</button>}{inline('exactStartMinute')}
          </div>}
          {question === 2 && <div className="question-fields">
            <p className="field-help">Elige lo que te llama hoy, o déjate sorprender.</p>
            <OptionalLabel htmlFor="intent">Intención</OptionalLabel><select {...attrs('intent')} value={intent} onChange={e => change({ intent: e.target.value ? e.target.value as PreferenceDraft['intent'] : undefined })}><option value="">Muéstrame variedad</option>{Object.entries(intentLabels).filter(([key]) => !['intimidad', 'conocer_personas', 'variety'].includes(key)).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{inline('intent')}
            {intent === 'unsure' && <><OptionalLabel htmlFor="rescue">Podemos empezar por…</OptionalLabel><select id="rescue" value={draft.rescue ?? (draft.intent === 'variety' ? 'variety' : '')} onChange={e => change({ rescue: e.target.value ? e.target.value as Rescue : undefined })}><option value="">Un poco de todo</option><option value="rest">Descansar</option><option value="activate">Activarme</option><option value="new">Probar algo nuevo</option><option value="variety">Variedad</option></select></>}
            {intent === 'adult' && <fieldset {...attrs('adultChoice')} tabIndex={-1}><legend>Plan picante (18+)</legend><label htmlFor="adult-branch">Rama adulta</label><select id="adult-branch" value={draft.adultChoice?.branch ?? ''} onChange={e => change({ adultChoice: { branch: e.target.value as NonNullable<AdultChoice>['branch'], everyoneAdultConfirmed: false } })}><option value="" disabled>Elige una rama</option><option value="intimidad">Intimidad con mi pareja</option><option value="coqueteo">Conocer personas y coquetear</option></select><label className="choice"><input type="checkbox" checked={draft.adultChoice?.everyoneAdultConfirmed ?? false} disabled={!draft.adultChoice?.branch} onChange={e => { if (draft.adultChoice) change({ adultChoice: { ...draft.adultChoice, everyoneAdultConfirmed: e.target.checked } }); }} />Confirmo que todas las personas tienen 18 años o más</label><p className="field-help">Intimidad requiere pareja de dos. No se promete contacto ni reciprocidad.</p>{inline('adultChoice')}</fieldset>}
          </div>}
          {question === 3 && <div className="question-fields">
            <div className="fields-row"><div><OptionalLabel htmlFor="budget">Presupuesto por persona</OptionalLabel><select {...attrs('budget')} value={typeof draft.budget === 'object' ? String(draft.budget.cap) : draft.budget ?? ''} onChange={e => change({ budget: !e.target.value ? undefined : e.target.value === 'free' || e.target.value === 'unlimited' ? e.target.value : { cap: Number(e.target.value) as 20000 | 40000 | 70000 } as Budget })}><option value="">Sin definir</option><option value="free">Solo gratis</option><option value="20000">Hasta $20.000</option><option value="40000">Hasta $40.000</option><option value="70000">Hasta $70.000</option><option value="unlimited">Sin tope definido</option></select>{inline('budget')}</div>
              <div><OptionalLabel htmlFor="maxDurationMinutes">Tiempo disponible</OptionalLabel><select {...attrs('maxDurationMinutes')} value={draft.maxDurationMinutes ?? ''} onChange={e => change({ maxDurationMinutes: e.target.value ? Number(e.target.value) as 60 | 120 | 180 : null })}><option value="">Sin límite de tiempo</option><option value="60">Una hora</option><option value="120">Dos horas</option><option value="180">Tres horas</option></select>{inline('maxDurationMinutes')}</div></div>
          </div>}
          {question === 4 && <div className="question-fields">
            <fieldset className="optional-conditions"><legend>Condiciones <span className="optional-label" aria-hidden="true">Opcional</span></legend><p className="field-help">Marca solo las que necesites. Puedes dejarlas todas vacías.</p>{Object.entries(conditionLabels).map(([value, label]) => <label className="choice" key={value}><input type="checkbox" checked={draft.requiredConditions?.includes(value as Condition) ?? false} onChange={e => change({ requiredConditions: e.target.checked ? [...(draft.requiredConditions ?? []), value as Condition] : (draft.requiredConditions ?? []).filter(c => c !== value) })} />{label}</label>)}{inline('requiredConditions')}</fieldset>
            <OptionalLabel htmlFor="experienceKind">Tipo de experiencia</OptionalLabel><select {...attrs('experienceKind')} value={draft.experienceKind ?? 'all'} onChange={e => change({ experienceKind: e.target.value as NonNullable<PreferenceDraft['experienceKind']> })}><option value="all">Todos</option><option value="recurring">Actividades</option><option value="event">Eventos</option></select>{inline('experienceKind')}
          </div>}
        </div>
        <div className="wizard-actions"><button type="button" className="secondary" onClick={() => { setLocalErrors([]); if (ageView) setAgeView(false); else if (question === 1 && timeView) setTimeView(false); else if (question === 0) onBack(); else { setTimeView(false); setQuestion(question - 1); } }}>{question === 0 && !ageView ? 'Volver a entrada' : 'Atrás'}</button><div>{question < questions.length - 1 && <button type="button" className="text-button" onClick={onSearch}>{submitLabel}</button>}<button type="submit">{question === questions.length - 1 ? submitLabel : 'Siguiente'}</button></div></div>
      </form>
      <PlanPreview draft={draft} />
    </div>
  </section>;
}
