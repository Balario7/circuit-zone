import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SellerDashboard from "./pages/SellerDashboard";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import ProductList from "./pages/ProductList";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import PaymentPage from "./pages/PaymentPage";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderTracking from "./pages/OrderTracking";
import EarningsDashboard from "./pages/EarningsDashboard";
import PayoutHistory from "./pages/PayoutHistory";
import ReturnRequestPage from "./pages/ReturnRequestPage";
import AdminDashboard from "./pages/AdminDashboard";
import SellerManagement from "./pages/SellerManagement";
import CommissionSettings from "./pages/CommissionSettings";
import SearchPage from "./pages/SearchPage";
import { useAuth } from "./context/AuthContext";
import { CartProvider, useCart } from "./context/CartContext";
import { Toaster } from "react-hot-toast";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};


// Navigation Component (Simple)
const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const cartCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${searchQuery.trim()}`);
    }
  };

  return (
    <nav className="p-4 bg-gray-900 text-white flex flex-col md:flex-row gap-4 justify-between items-center shadow-lg">
      <div className="flex items-center gap-6">
        <Link to="/" className="text-2xl font-extrabold tracking-tight text-blue-400">Circuit-Zone</Link>

        {/* Unified Search Bar for all roles */}
        {user && (
          <form onSubmit={handleSearch} className="relative group">
            <input
              type="text"
              placeholder={`Search ${user.role === 'customer' ? 'products, brands...' : user.role === 'seller' ? 'my products...' : 'sellers...'}`}
              className="bg-gray-800 text-sm px-4 py-2 rounded-full w-48 md:w-64 focus:w-80 transition-all duration-300 border border-gray-700 focus:border-blue-500 focus:outline-none placeholder-gray-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-3 top-2 text-gray-400 group-hover:text-blue-400 transition-colors">
              🔍
            </button>
          </form>
        )}
      </div>

      <div className="flex gap-6 items-center font-medium">
        {user ? (
          <>
            <div className="hidden lg:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
                {user.name.charAt(0)}
              </div>
              <span className="text-sm opacity-90">{user.name}</span>
            </div>

            {user.role === 'customer' && (
              <>
                <Link to="/track" className="hover:text-blue-400 transition-colors">Track Order</Link>

                <Link to="/cart" className="relative hover:text-blue-400 transition-colors">
                  <span className="text-xl">🛒</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-gray-900 shadow-md animate-bounce">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {user.role === 'seller' && (
              <Link to="/seller-dashboard" className="hover:text-blue-400 transition-colors">Dashboard</Link>
            )}

            {user.role === 'admin' && (
              <div className="flex gap-4">
                <Link to="/admin-dashboard" className="hover:text-blue-400 transition-colors">Admin Dashboard</Link>
              </div>
            )}

            <button onClick={logout} className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-1.5 rounded-full font-bold transition-all transform hover:scale-105 active:scale-95 shadow-md">
              Logout
            </button>
          </>
        ) : (
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-blue-400 transition-colors">Login</Link>
            <Link to="/register" className="bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded-full font-bold transition-all shadow-md">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

function App() {
  return (
    <CartProvider>
      <div>
        <Toaster position="top-right" />
        <Navbar />
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CartPage />
            </ProtectedRoute>
          } />

          <Route path="/checkout" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CheckoutPage />
            </ProtectedRoute>
          } />

          <Route path="/payment/:id" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <PaymentPage />
            </ProtectedRoute>
          } />

          <Route path="/order-confirmation/:id" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <OrderConfirmation />
            </ProtectedRoute>
          } />

          {/* Tracking Routes */}
          <Route path="/track/:trackingNumber" element={<OrderTracking />} />
          <Route path="/track" element={<OrderTracking />} />

          <Route path="/return-request/:orderId" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <ReturnRequestPage />
            </ProtectedRoute>
          } />

          <Route path="/seller-dashboard" element={
            <ProtectedRoute allowedRoles={['seller']}>
              <SellerDashboard />
            </ProtectedRoute>
          } />

          <Route path="/add-product" element={
            <ProtectedRoute allowedRoles={['seller']}>
              <AddProduct />
            </ProtectedRoute>
          } />

          <Route path="/edit-product/:id" element={
            <ProtectedRoute allowedRoles={['seller']}>
              <EditProduct />
            </ProtectedRoute>
          } />

          <Route path="/earnings" element={
            <ProtectedRoute allowedRoles={['seller']}>
              <EarningsDashboard />
            </ProtectedRoute>
          } />

          <Route path="/payout-history" element={
            <ProtectedRoute allowedRoles={['seller']}>
              <PayoutHistory />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin-dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/sellers" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <SellerManagement />
            </ProtectedRoute>
          } />
          <Route path="/admin/settings" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <CommissionSettings />
            </ProtectedRoute>
          } />

          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </div>
    </CartProvider>
  );
}

export default App;

