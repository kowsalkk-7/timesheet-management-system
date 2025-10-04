import db from "../config/database.js";

export default class TimesheetService {
  static async createTimesheet(data) {
    const query = `
      INSERT INTO timesheets (name, company, punch_in, punch_out, total_hours, date)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const values = [
      data.name,
      data.company,
      data.punch_in,
      data.punch_out,
      data.total_hours,
      data.date,
    ];
    await db.execute(query, values);
  }

  static async getTimesheets(filters) {
    const name = filters.name || null;
    const company = filters.company || null;
    const date = filters.date || null;

    const [rows] = await db.execute("CALL proc_get_timesheets(?, ?, ?)", [
      name,
      company,
      date,
    ]);

    return rows[0]; // actual data
  }

  static async updateTimesheet(id, data) {
    const query = `
      UPDATE timesheets 
      SET name=?, company=?, punch_in=?, punch_out=?, total_hours=?, date=? 
      WHERE id=?
    `;
    const values = [
      data.name,
      data.company,
      data.punch_in,
      data.punch_out,
      data.total_hours,
      data.date,
      id,
    ];
    await db.execute(query, values);
  }

  static async deleteTimesheet(id) {
    const query = "DELETE FROM timesheets WHERE id = ?";
    await db.execute(query, [id]);
  }
}
