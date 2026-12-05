import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/cafe.css';
import './styles/reader.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
