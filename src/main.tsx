import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import QueryProvider from './providers/query-provider';
import ThemeProvider from './providers/theme-provider';

import './index.css';

const savedTheme = localStorage.getItem('ecommerce-dashboard-theme');

if (savedTheme === 'dark') {
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.classList.remove('dark');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <QueryProvider>
        <App />
      </QueryProvider>
    </ThemeProvider>
  </StrictMode>
);
