🕒 Timesheet Management System

A modern full-stack Timesheet Management System built using React, Redux Toolkit, Node.js, Express, and MySQL.
This system allows employees to record and view their working hours with support for CSV/Excel import, filters, and inline editable grids.

Front End URL : https://timesheet-management-system-ten.vercel.app/

Back End API URL : https://timesheet-management-system-4f7i.vercel.app/

🚀 Features

✅ Add / View Timesheets

✅ Company & Employee Dropdowns

✅ Auto Date Picker (defaults to today)

✅ CSV / Excel Upload with Validation

✅ Error Handling for Invalid Files

✅ Redux Toolkit for API State Management

✅ Beautiful UI using React-Bootstrap + MUI DataGrid

✅ Toast Notifications (react-toastify)

✅ Animated Add Modal using Framer Motion

🏗️ Tech Stack
Frontend:

React 18+

Redux Toolkit

React-Bootstrap

Material UI DataGrid

Framer Motion (animations)

React Toastify (notifications)

Axios

Backend:

Node.js + Express.js

MySQL (with connection pooling)

Stored Procedures for filtering

Validation and Error Handling


⚙️ Installation & Setup

1️⃣ Clone the repository

git clone https://github.com/yourusername/timesheet-management-system.git

cd timesheet-management-system

2️⃣ Setup backend
cd back-end
npm install


Start the backend server:

npm start

3️⃣ Setup frontend
cd ../front-end
npm install


Start the frontend app:

npm start


Open in browser → http://localhost:3000

🧠 API Endpoints

Method	Endpoint	Description

POST	/api/timesheets	Create new timesheet

GET	/api/timesheets	Fetch all timesheets or filter by name/company/date

PUT	/api/timesheets/:id	Update a timesheet record

DELETE	/api/timesheets/:id	Delete a timesheet

