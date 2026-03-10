import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import AuthSuspenseLoader from "../components/atoms/Loaders/AuthSuspenseLoader";

const AuthLayout = lazy(() => import("../layouts/Auth/AuthLayout"));
const ForgotPassword = lazy(
  () => import("../pages/forgot-password/ForgotPassword")
);
const Login = lazy(() => import("../pages/login/Login"));
const GoogleCallback = lazy(() => import("../pages/login/GoogleCallback"));
const ResetPassword = lazy(() => import("../pages/reset-password/ResetPassword"));
const Register = lazy(() => import("../pages/register/Register"));

export const authRoutes: RouteObject = {
  element: <AuthLayout />,
  children: [
    {
      path: "/login",
      element: (
        <Suspense fallback={<AuthSuspenseLoader />}>
          <Login />
        </Suspense>
      ),
    },
    {
      path: "/register",
      element: (
        <Suspense fallback={<AuthSuspenseLoader />}>
          <Register />
        </Suspense>
      ),
    },
    {
      path: "/forgot-password",
      element: (
        <Suspense fallback={<AuthSuspenseLoader />}>
          <ForgotPassword />
        </Suspense>
      ),
    },
    {
      path: "/reset-password",
      element: (
        <Suspense fallback={<AuthSuspenseLoader />}>
          <ResetPassword />
        </Suspense>
      ),
    },
    {
      path: "/auth/callback/google",
      element: (
        <Suspense fallback={<AuthSuspenseLoader />}>
          <GoogleCallback />
        </Suspense>
      ),
    },
  ],
};
