import { createBrowserRouter } from "react-router-dom"
import {authRoutes} from './authRoutes'
import {appRoutes} from './appRoutes'
import {simpleRoutes} from './simpleRoutes'


export const routerConfig = createBrowserRouter([
    authRoutes,
    simpleRoutes,
    appRoutes
])

