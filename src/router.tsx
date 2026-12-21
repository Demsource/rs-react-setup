import { createBrowserRouter, type RouteObject } from 'react-router';
import { RootLayout } from './components/RootLayout.tsx';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    children: [{ index: true, element: <h1>Character Catalog</h1> }],
  },
];

export const router = createBrowserRouter(routes);
