import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import './styles/fonts.css';
import './styles/base.css';
import App from './App';

// The single-file build is opened straight from disk, where there is no server to
// answer /play. It keeps the route in memory instead of in the address bar.
const Router = import.meta.env.MODE === 'single' ? MemoryRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
);
