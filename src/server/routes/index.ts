import express from 'express';
import authRouter from './auth';
import produceRouter from './produce';
import demandsRouter from './demands';
import ordersRouter from './orders';
import logisticsRouter from './logistics';
import matchesRouter from './matches';
import adminRouter from './admin';
import notificationsRouter from './notifications';
import farmersRouter from './farmers';
import fpoRouter from './fpo';
import buyersRouter from './buyers';
import marketPricesRouter from './marketPrices';
import reviewsRouter from './reviews';
import appointmentsRouter from './appointments';
import pricingRouter from './pricing';
import usersRouter from './users';

const router = express.Router();

// Mount all v1 REST resources
router.use('/auth', authRouter);
router.use('/produce', produceRouter);
router.use('/demands', demandsRouter);
router.use('/orders', ordersRouter);
router.use('/logistics', logisticsRouter);
router.use('/deliveries', logisticsRouter);
router.use('/matches', matchesRouter);
router.use('/admin', adminRouter);
router.use('/notifications', notificationsRouter);
router.use('/farmers', farmersRouter);
router.use('/fpo', fpoRouter);
router.use('/fpos', fpoRouter);
router.use('/buyers', buyersRouter);
router.use('/market-prices', marketPricesRouter);
router.use('/marketPrices', marketPricesRouter);
router.use('/reviews', reviewsRouter);
router.use('/appointments', appointmentsRouter);
router.use('/pricing', pricingRouter);
router.use('/users', usersRouter);

export default router;
