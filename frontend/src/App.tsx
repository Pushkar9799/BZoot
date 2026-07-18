import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Index from "./pages/Index";
import Products from "./pages/Products";
import LuxuryCollection from "./pages/LuxuryCollection";
import ExclusiveDesigns from "./pages/ExclusiveDesigns";
import BudgetFriendly from "./pages/BudgetFriendly";
import LeatherBags from "./pages/LeatherBags";
import KolhapuriFootwear from "./pages/KolhapuriFootwear";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ProductPageWrapper from "./components/sections/ProductPageWrapper";
import NotFound from "./pages/NotFound";
import Login from "./pages/LuxuryLoginPage";
import Cart from "./pages/LuxuryCart";
import Address from "./pages/AddressPage";
import Profile from "./pages/Profile";
import Order from "./components/Order/OrderPage";

import DashboardPage from "./pages/Admin/DashboardPage";
import UsersPage from "./pages/Admin/UsersPage";
import OrdersPage from "./pages/Admin/OrdersPage";
import ProductsPage from "./pages/Admin/ProductsPage";
import CouponsPage from "./pages/Admin/CouponsPage";
import AnalyticsPage from "./pages/Admin/AnalyticsPage";
import AuditLogsPage from "./pages/Admin/AuditLogsPage";
import RefundsPage from "./pages/Admin/RefundsPage";
import AdminPanel from "./pages/AdminPanel";
import Navbar from "./components/layout/Navbar";
import General from "./pages/Collection";
import ChatBot from "./components/sections/Chatbot";

const queryClient = new QueryClient();

// ✅ ProtectedRoute wrapper
const ProtectedRoute = ({ children, isLoggedIn, role, requireAdmin = false }) => {
  if (isLoggedIn === null) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  if (requireAdmin && role !== "admin") {
    return <NotFound />;
  }
  return children;
};

const App = () => {
  const [role, setRole] = useState(null); // "admin" | "user" | "error"
  const [isLoggedIn, setIsLoggedIn] = useState(null); // null = loading, true = logged in, false = not logged in

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch("https://api.bzoot.com/api/user/profile", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (!response.ok) throw new Error("Unauthorized");

        const data = await response.json();
        console.log("Fetched role:", data?.data?.role);
        setRole(data?.data?.role || "user");
        setIsLoggedIn(true);
      } catch (error) {
        setRole("error");
        setIsLoggedIn(false);
      }
    }

    fetchUser();
  }, []);

  if (isLoggedIn === null) {
    return <div className="flex items-center justify-center h-screen">Loading user...</div>;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Navbar />

          <div className="pt-20">
            <AnimatePresence mode="wait">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Index />} />
                <Route path="/products" element={<Products />} />
                <Route path="/luxury" element={<LuxuryCollection />} />
                <Route path="/exclusive" element={<ExclusiveDesigns />} />
                <Route path="/budget" element={<BudgetFriendly />} />
                <Route path="/leather-bags" element={<LeatherBags />} />
                <Route path="/general" element={<General />} />
                <Route path="/kolhapuri-footwear" element={<KolhapuriFootwear />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/product/:id" element={<ProductPageWrapper />} />

                {/* User Routes (Protected → Just check login) */}
                <Route
                  path="/cart"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role}>
                      <Cart />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/address"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role}>
                      <Address />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role}>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role}>
                      <Order />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes (Protected → Must be admin) */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <AdminPanel />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <UsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <OrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/products"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <ProductsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/coupons"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <CouponsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/analytics"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <AnalyticsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/audit-logs"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <AuditLogsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/refunds"
                  element={
                    <ProtectedRoute isLoggedIn={isLoggedIn} role={role} requireAdmin>
                      <RefundsPage />
                    </ProtectedRoute>
                  }
                  
                />

                {/* Catch-all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              <ChatBot />
            </AnimatePresence>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
