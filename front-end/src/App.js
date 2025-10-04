import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Timesheet from './components/Timesheet';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Timesheet />} />
      </Routes>
    </Router>
  );
}

export default App;
