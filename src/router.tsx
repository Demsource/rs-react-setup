import { createBrowserRouter } from 'react-router';
import { RootLayout } from './components/RootLayout.tsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [{ index: true, element: <h1>Character Catalog</h1> }],
  },
]);
