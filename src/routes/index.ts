import { Router } from "express";
import authRouter from "../modules/auth/auth.route.ts";
import eventRouter from '../modules/event/event.route.ts';
import bookingRouter from '../modules/booking/booking.route.ts';

const apiRouter = Router();

const globalRoutes: { path: string; route: Router }[] = [
    {
        path: '/auth',
        route: authRouter
    },
    {
        path: '/events',
        route: eventRouter
    },
    {
        path: '/bookings',
        route: bookingRouter
    },
];

// Mount all feature routers centrally
globalRoutes.forEach(({ path, route }) => {
    apiRouter.use(path, route)
});

export default apiRouter;