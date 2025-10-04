import TimesheetService from "../service/timesheetService.js";

export default class TimesheetController {
  static async createTimesheet(req, res) {
    try {
      await TimesheetService.createTimesheet(req.body);
      return res.status(200).json({ message: "Timesheet added successfully" });
    } catch (e) {
      console.error("TimesheetController.createTimesheet", e);
      return res.status(500).json({ error: e.message });
    }
  }

  static async getTimesheets(req, res) {
    try {
      const data = await TimesheetService.getTimesheets(req.query);
      return res.status(200).json(data);
    } catch (e) {
      console.error("TimesheetController.getTimesheets", e);
      return res.status(500).json({ error: e.message });
    }
  }

  static async updateTimesheet(req, res) {
    try {
      const { id } = req.params;
      await TimesheetService.updateTimesheet(id, req.body);
      return res
        .status(200)
        .json({ message: "Timesheet updated successfully" });
    } catch (e) {
      console.error("TimesheetController.updateTimesheet", e);
      return res.status(500).json({ error: e.message });
    }
  }

  static async deleteTimesheet(req, res) {
    try {
      const { id } = req.params;
      await TimesheetService.deleteTimesheet(id);
      return res
        .status(200)
        .json({ message: "Timesheet deleted successfully" });
    } catch (e) {
      console.error("TimesheetController.deleteTimesheet", e);
      return res.status(500).json({ error: e.message });
    }
  }
}
