import { createBrowserRouter, replace, type RouteObject } from 'react-router';
import { RootError } from './components/RootError.tsx';
import { RootLayout } from './components/RootLayout.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { CatalogError } from './pages/CatalogError.tsx';
import { CatalogFallback } from './pages/CatalogFallback.tsx';
import { catalogLoader } from './pages/catalogLoader.ts';
import { CatalogPage } from './pages/CatalogPage.tsx';
import { DetailError } from './pages/DetailError.tsx';
import { detailLoader } from './pages/detailLoader.ts';
import { DetailPanel } from './pages/DetailPanel.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RootError />,
    children: [
      { index: true, loader: () => replace('/1'), HydrateFallback: CatalogFallback },
      {
        path: ':page',
        loader: catalogLoader,
        element: <CatalogPage />,
        errorElement: <CatalogError />,
        HydrateFallback: CatalogFallback,
        children: [
          {
            path: ':id',
            loader: detailLoader,
            element: <DetailPanel />,
            errorElement: <DetailError />,
          },
        ],
      },
      { path: 'about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
