import { Route, Routes } from "react-router-dom";
import QrLanding from "./pages/customer/QrLanding";
import LoginPage from "./pages/customer/LoginPage";
import MenuPage from "./pages/customer/MenuPage";
import CartPage from "./pages/customer/CartPage";
import BillPage from "./pages/customer/BillPage";
import OrdersPage from "./pages/customer/OrdersPage";
import PanelLogin from "./pages/panel/PanelLogin";
import KitchenPage from "./pages/panel/KitchenPage";
import AdminLayout from "./pages/panel/AdminLayout";
import DashboardPage from "./pages/panel/DashboardPage";
import TablesPage from "./pages/panel/TablesPage";
import AdminMenuPage from "./pages/panel/AdminMenuPage";
import AdminBillsPage from "./pages/panel/AdminBillsPage";
import { RequireRole } from "./components/RequireRole";

function App() {
  return (
    <Routes>
      <Route path="/" element={<QrLanding />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/bill" element={<BillPage />} />
      <Route path="/orders" element={<OrdersPage />} />

      <Route path="/admin-login" element={<PanelLogin />} />

      <Route
        path="/kitchen"
        element={
          <RequireRole role="kitchen">
            <KitchenPage />
          </RequireRole>
        }
      />

      <Route
        path="/admin"
        element={
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="tables" element={<TablesPage />} />
        <Route path="menu" element={<AdminMenuPage />} />
        <Route path="bills" element={<AdminBillsPage />} />
      </Route>
    </Routes>
  );
}

export default App;