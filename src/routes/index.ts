import { Router } from "express";
import authRouter from "../modules/auth/auth.route.ts";

const apiRouter = Router();

const globalRoutes: { path: string; route: Router }[] = [
    {
        path: '/auth',
        route: authRouter
    },

];

globalRoutes.forEach(({ path, route }) => {
    apiRouter.use(path, route)
});

export default apiRouter;