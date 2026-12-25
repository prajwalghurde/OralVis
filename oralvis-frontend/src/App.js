import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import SiteFooter from "./components/SiteFooter";
import Home from "./pages/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import UploadForm from "./pages/Patient/UploadForm";
import MySubmissions from "./pages/Patient/MySubmissions";
import Dashboard from "./pages/Admin/Dashboard";
import ReviewPage from "./pages/Admin/ReviewPage";
import NotFound from "./pages/NotFound";
import PrivateRoute from "./components/PrivateRoute";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Box, CssBaseline, ThemeProvider } from "@mui/material";
import theme from "./theme";
import "./App.css";

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Box className="app-shell">
          <Navbar />
          <ToastContainer position="top-right" newestOnTop />
          <Box component="main" className="app-main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/upload"
                element={
                  <PrivateRoute role="patient">
                    <UploadForm />
                  </PrivateRoute>
                }
              />
              <Route
                path="/my-submissions"
                element={
                  <PrivateRoute role="patient">
                    <MySubmissions />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <PrivateRoute role="admin">
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/review/:id"
                element={
                  <PrivateRoute role="admin">
                    <ReviewPage />
                  </PrivateRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Box>
          <SiteFooter />
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
