import React from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

// Pages
import LandingPage from "@/pages/LandingPage";
import AuthCallback from "@/pages/AuthCallback";
import Dashboard from "@/pages/Dashboard";
import MinigamesPage from "@/pages/MinigamesPage";
import ComingSoonPage from "@/pages/ComingSoonPage";
import PaymentSuccess from "@/pages/PaymentSuccess";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.defaults.withCredentials = true;

// Coming Soon wrapper components
const TerritoryComingSoon = ({ user }) => (
  <ComingSoonPage 
    user={user} 
    title="STAR MAP" 
    icon="🌍" 
    description="Explore the galaxy, claim territories, and discover the lost DOXA. The interactive star map is under development."
  />
);

const SeasonPassComingSoon = ({ user }) => (
  <ComingSoonPage 
    user={user} 
    title="EXPLORER PASS" 
    icon="⭐" 
    description="Unlock exclusive rewards, rare ships, and special missions. The Explorer Pass system is being prepared."
  />
);

const ShopComingSoon = ({ user }) => (
  <ComingSoonPage 
    user={user} 
    title="SHIPYARD" 
    icon="🚀" 
    description="Upgrade your ship, purchase modules, and acquire rare equipment. The Shipyard is under construction."
  />
);

function AppRouter() {
  const location = useLocation();
  
  // Synchronous check for session_id in URL fragment
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }
  
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/minigames" element={<ProtectedRoute><MinigamesPage /></ProtectedRoute>} />
      <Route path="/territory" element={<ProtectedRoute><TerritoryComingSoon /></ProtectedRoute>} />
      <Route path="/season-pass" element={<ProtectedRoute><SeasonPassComingSoon /></ProtectedRoute>} />
      <Route path="/shop" element={<ProtectedRoute><ShopComingSoon /></ProtectedRoute>} />
      <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function ProtectedRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [user, setUser] = useState(null);
  const location = useLocation();
  
  // If user data passed from AuthCallback, use it immediately
  useEffect(() => {
    if (location.state?.user) {
      setUser(location.state.user);
      setIsAuthenticated(true);
      return;
    }
    
    // Otherwise check auth status
    const checkAuth = async () => {
      try {
        const response = await axios.get(`${API}/auth/me`);
        setUser(response.data);
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      }
    };
    
    checkAuth();
  }, [location.state]);
  
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050508]">
        <div className="text-center">
          <div className="inline-block w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return React.cloneElement(children, { user, setUser });
}

function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;
