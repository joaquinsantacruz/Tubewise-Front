import { createBrowserRouter } from "react-router-dom"
import {authRoutes} from './authRoutes'
import {dashboardRoutes} from './dashboardRoutes'
import {simpleRoutes} from './simpleRoutes'

export const routerConfig = createBrowserRouter([
    authRoutes,
    simpleRoutes,
    dashboardRoutes
])

