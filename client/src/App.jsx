import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import EmployeeDashboard from "./pages/Employee";
import AdminDashboard from "./pages/Admin";
import RegisterEmployee from "./pages/RegisterEmployee";
import RegisterOrganization from "./pages/RegisterOrganization";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/employee" element={<EmployeeDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/register-employee" element={<RegisterEmployee />} />
        <Route
          path="/register-organization"
          element={<RegisterOrganization />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
