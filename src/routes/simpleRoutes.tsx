import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';

const SimpleLayout = lazy(() => import('../layouts/Simple/SimpleLayout'));
const Init = lazy(() => import('../pages/init/Init'));
const GoogleLinkCallback = lazy(() => import('../pages/google-link-account/GoogleLinkCallback'));
const GoogleLinkRedirect = lazy(() => import('../pages/google-link-account/GoogleLinkRedirect'));

export const simpleRoutes: RouteObject = {
  element: <SimpleLayout />,
  children: [
    {
      path: '/',
      element: (
        <Suspense fallback={'Loader...'}>
          <Init />
        </Suspense>
      ),
    },
    {
      path: '/link/google/callback',
      element: (
        <Suspense fallback={'Loader...'}>
          <GoogleLinkCallback />
        </Suspense>
      ),
    },
    {
      path: '/link/google/redirect',
      element: (
        <Suspense fallback={'Loader...'}>
          <GoogleLinkRedirect />
        </Suspense>
      ),
    },
  ],
};
