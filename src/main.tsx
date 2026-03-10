
document.title = import.meta.env.VITE_APP_TITLE || "App";

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom';
import {routerConfig} from './routes/routerConfig'
import ErrorBoundary from './components/molecules/ErrorBoundary';
import './index.css'



createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider router={routerConfig} />
    </ErrorBoundary>
  </StrictMode>
);
