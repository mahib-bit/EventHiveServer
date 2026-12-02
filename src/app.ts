import express from 'express';
import authRouter from './modules/auth/auth.route';
import errorMiddleware from './middleware/error.middleware';
import eventRoute from './modules/event/event.route'

const app = express();

app.use(express.json());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/events', eventRoute)

app.use(errorMiddleware);

export default app;