import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';

const DashboardLayout = lazy(() => import('../layouts/Dashboard/DashboardLayout'))
const Dashboard = lazy(() => import('../pages/dashboard/Dashboard'));
const Settings = lazy(() => import('../pages/settings/Settings'));
const Ideas = lazy(() => import('../pages/ideas/Ideas'));
const NotFound = lazy(() => import('../pages/NotFound'));

export const dashboardRoutes: RouteObject = {
    element: <DashboardLayout />,
        children: [
            {
                path: '/dashboard',
                element: (
                    <Suspense fallback={'Loader...'}>
                        <Dashboard />
                    </Suspense>
                ),
            },
            {
                path: '/dashboard/ideas',
                element: (
                    <Suspense fallback={'Loader...'}>
                        <Ideas />
                    </Suspense>
                ),
            },
            {
                path: '/dashboard/settings',
                element: (
                    <Suspense fallback={'Loader...'}>
                        <Settings />
                    </Suspense>
                ),
            },
            {
                path: '*',
                element: (
                    <Suspense fallback={'Loader...'}>
                        <NotFound />
                    </Suspense>
                ),
            },
        ],
}

