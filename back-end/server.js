import express from "express";
import cors from "cors";
import bodyParser from "body-parser";

import timesheetRoutes from "./routes/index.js";

const app = express();

app.use(cors());
app.use(bodyParser.json());

app.use("/api/timesheet", timesheetRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => console.log(`Server running on the port ${PORT}`));
