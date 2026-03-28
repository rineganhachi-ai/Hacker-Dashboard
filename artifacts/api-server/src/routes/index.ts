import { Router, type IRouter } from "express";
import healthRouter from "./health";
import notesRouter from "./notes";
import librariesRouter from "./libraries";
import filesRouter from "./files";

const router: IRouter = Router();

router.use(healthRouter);
router.use(notesRouter);
router.use(librariesRouter);
router.use(filesRouter);

export default router;
