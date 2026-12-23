import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Link, RouterProvider } from 'react-router-dom';

import { manifest } from './index';

const router = createBrowserRouter([
  ...manifest.routes,
  {
    path: '*',
    element: (
      <main className="finwise">
        <h1>Страница FinWise не найдена</h1>
        <Link className="fh-nav-item" to="/">
          На панель управления
        </Link>
      </main>
    ),
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
