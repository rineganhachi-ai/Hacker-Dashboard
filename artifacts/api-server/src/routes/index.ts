import { Router, type IRouter } from "express";
import healthRouter from "./health";
import notesRouter from "./notes";
import librariesRouter from "./libraries";

const router: IRouter = Router();

router.use(healthRouter);
router.use(notesRouter);
router.use(librariesRouter);

export default router;
