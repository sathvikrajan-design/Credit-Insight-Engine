import { Router, type IRouter } from "express";
import healthRouter from "./health";
import creditDefaultRouter from "./credit-default";
import fraudRouter from "./fraud";

const router: IRouter = Router();

router.use(healthRouter);
router.use(creditDefaultRouter);
router.use(fraudRouter);

export default router;
