import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Courses from "./components/Courses";
import Quiz from "./components/Quiz";
import Assignments from "./components/Assignments";
import Dashboard from "./components/Dashboard";
import Pricing from "./components/Pricing";
import Settings from "./components/Settings";
import Verify from "./components/Verify";
import "./lesson-responsive.css";

// "test" is PayPal's sandbox default. Set VITE_PAYPAL_CLIENT_ID in Vercel for real use.
const paypalOptions = {
  "client-id": import.meta.env.VITE_PAYPAL_CLIENT_ID || "test",
  currency: "USD",
  intent: "capture",
};
const guard = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <PayPalScriptProvider options={paypalOptions}>
      <AuthProvider>
        <Router>
          <ErrorBoundary>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/courses" element={<Courses />} />
                  <Route path="/quiz/:courseId/:lessonId" element={guard(<Quiz />)} />
                  <Route path="/assignments/:courseId/:lessonId" element={guard(<Assignments />)} />
                  <Route path="/dashboard" element={guard(<Dashboard />)} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/settings" element={guard(<Settings />)} />
                  <Route path="/verify/:id" element={<Verify />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </ErrorBoundary>
        </Router>
      </AuthProvider>
    </PayPalScriptProvider>
  );
}
