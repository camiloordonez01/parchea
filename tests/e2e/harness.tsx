import { createRoot } from 'react-dom/client';
import { App } from '../../src/app/App';
import { catalogFixtures, contextFixtures, searchFixtures } from '../fixtures/scenarios';
import { createSession, explorationReducer } from '../../src/app/exploration-reducer';
import '../../src/styles.css';

if (!import.meta.env.DEV || import.meta.env.MODE !== 'e2e') throw new Error('Harness exclusivo de pruebas locales.');
const query = new URLSearchParams(location.search);
const fixture = query.get('fixture') ?? 'base', context = query.get('context') ?? 'demo';
const search = query.get('search');
const root = document.getElementById('root');
if (root === null) throw new Error('Falta la raíz del harness.');
if (!Object.hasOwn(catalogFixtures, fixture) || !Object.hasOwn(contextFixtures, context) || (search !== null && !Object.hasOwn(searchFixtures, search))) {
  root.textContent = 'Fixture o contexto de prueba desconocido.';
} else {
  const catalog = catalogFixtures[fixture as keyof typeof catalogFixtures];
  root.dataset.catalogSize = String(catalog.experiences.length);
  const temporalContext = contextFixtures[context as keyof typeof contextFixtures];
  const initialSession = search === null ? undefined : explorationReducer(temporalContext)({ ...createSession(), draft: searchFixtures[search as keyof typeof searchFixtures] }, { type: 'review' });
  // Deliberately ignores abort so stale responses exercise the real session guards.
  const assistantInterpreter = query.get('assistant') === 'late' ? () => new Promise(resolve => setTimeout(() => resolve({ kind: 'proposed_patch', patch: { company: 'pareja' } }), 16000))
    : query.get('assistant') === 'reject' ? () => Promise.reject(new Error('private provider details')) : undefined;
  createRoot(root).render(<App catalog={catalog} context={temporalContext} initialSession={initialSession} assistantInterpreter={assistantInterpreter} />);
}
