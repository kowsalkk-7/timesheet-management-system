import express from "express";
import TimesheetController from "../controller/timesheetController.js";

const router = express.Router();

router.post("/create", TimesheetController.createTimesheet);
router.get("/listing", TimesheetController.getTimesheets);
router.put("/:id", TimesheetController.updateTimesheet);
router.delete("/:id", TimesheetController.deleteTimesheet);

export default router;
