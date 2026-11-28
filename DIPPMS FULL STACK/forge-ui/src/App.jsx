import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { AssetsProvider } from './context/AssetsContext';
import AnimatedBackground from './components/AnimatedBackground';
import ParticleField from './components/ParticleField';
import AIAssistantDock from './components/AIAssistantDock';
import PageTransition from './components/PageTransition';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import About from './pages/About';
import FAQ from './pages/FAQ';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import Security from './pages/Security';
import ClientRequests from './pages/ClientRequests';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AssetsProvider>
          <BrowserRouter>
            <AnimatedBackground />
            <ParticleField />
            <Navbar />
            <PageTransition>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login/admin" element={<AdminLogin />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portfolio"
                  element={
                    <ProtectedRoute>
                      <Portfolio />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/requests"
                  element={
                    <ProtectedRoute>
                      <ClientRequests />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/security"
                  element={
                    <ProtectedRoute>
                      <Security />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </PageTransition>
            <Footer />
            <AIAssistantDock />
          </BrowserRouter>
        </AssetsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
