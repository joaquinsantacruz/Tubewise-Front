import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import SimpleSuspenseLoader from "../components/atoms/Loaders/SimpleSuspenseLoader";

const SimpleLayout = lazy(() => import("../layouts/Simple/SimpleLayout"));
const Init = lazy(() => import("../pages/init/Init"));
const GoogleLinkRedirect = lazy(
  () => import("../pages/google-link-account/GoogleLinkRedirect")
);
const YouTubeLinkCallback = lazy(
  () => import("../pages/google-link-account/GoogleLinkCallback")
);
const YouTubeReLinkCallback = lazy(
  () => import("../pages/google-link-account/GoogleReLinkCallback")
);
export const simpleRoutes: RouteObject = {
  element: <SimpleLayout />,
  children: [
    {
      path: "/",
      element: (
        <Suspense fallback={<SimpleSuspenseLoader />}>
          <Init />
        </Suspense>
      ),
    },
    {
      path: "/workspace-channels/link-youtube-channel/callback",
      element: (
        <Suspense fallback={<SimpleSuspenseLoader />}>
          <YouTubeLinkCallback />
        </Suspense>
      ),
    },
    {
      path: "/workspace-channels/relink-youtube-channel/callback",
      element: (
        <Suspense fallback={<SimpleSuspenseLoader />}>
          <YouTubeReLinkCallback />
        </Suspense>
      ),
    },
    {
      path: "/link/google/redirect",
      element: (
        <Suspense fallback={<SimpleSuspenseLoader />}>
          <GoogleLinkRedirect />
        </Suspense>
      ),
    },
  ],
};
