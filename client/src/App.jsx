import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import EmployeeDashboard from "./pages/Employee";
import AdminDashboard from "./pages/Admin";
import UploadReceipt from "./pages/UploadReceipt";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/employee" element={<EmployeeDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/employee/upload" element={<UploadReceipt />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
