import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";

const AuthLayout = lazy(() => import("../layouts/Auth/AuthLayout"));
const ForgotPassword = lazy(
  () => import("../pages/forgot-password/ForgotPassword")
);
const Login = lazy(() => import("../pages/login/Login"));
const GoogleCallback = lazy(() => import("../pages/login/GoogleCallback"));
const ResetPassword = lazy(() => import("../pages/reset-password/ResetPassword"));

export const authRoutes: RouteObject = {
  element: <AuthLayout />,
  children: [
    {
      path: "/login",
      element: (
        <Suspense fallback={"Loader..."}>
          <Login />
        </Suspense>
      ),
    },
    {
      path: "/forgot-password",
      element: (
        <Suspense fallback={"Loader..."}>
          <ForgotPassword />
        </Suspense>
      ),
    },
    {
      path: "/reset-password",
      element: (
        <Suspense fallback={"Loader..."}>
          <ResetPassword />
        </Suspense>
      ),
    },
    {
      path: "/auth/callback/google",
      element: (
        <Suspense fallback={"Loader..."}>
          <GoogleCallback />
        </Suspense>
      ),
    },
  ],
};
