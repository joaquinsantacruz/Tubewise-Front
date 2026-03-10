document.title = import.meta.env.VITE_APP_TITLE || "App";
import "animate.css";
import { StrictMode } from "react"; 
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { routerConfig } from "./routes/routerConfig";
import ErrorBoundary from "./components/molecules/ErrorBoundary";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastProvider } from "./contexts/ToastContext";
import "./index.css";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ToastProvider>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
          <RouterProvider router={routerConfig} />
        </ErrorBoundary>
      </QueryClientProvider>
    </ToastProvider>
  </StrictMode>
);
