import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { demoContext } from './app/demo-context';
import generatedCatalog from './catalog/generated/catalog.json';
import type { CatalogSnapshot } from './domain/model';
import './styles.css';

const root = document.getElementById('root');

if (root === null) {
  throw new Error('No se encontró el elemento raíz de Parchea.');
}

createRoot(root).render(
  <StrictMode>
    <App catalog={generatedCatalog as CatalogSnapshot} context={demoContext} />
  </StrictMode>,
);
