import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import { getApiErrorMessage } from "../../api/errors";
import { toast } from "react-toastify";
import {
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from "@mui/material";
import AuthPageLayout from "../../components/AuthPageLayout";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await API.post("/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      toast.success("Login successful");
      navigate(data.role === "patient" ? "/upload" : "/admin/dashboard");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to sign in. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthPageLayout
      eyebrow="Welcome back"
      title="Sign in to OralVis"
      description="Continue to your patient or reviewer workspace."
      panelHeading="Your case, all in one place."
      panelDescription="Share dental images, follow the review, and find your report in one organized workflow."
      footer={
        <Typography variant="body2" color="text.secondary" align="center">
          New to OralVis?{" "}
          <Box
            component={Link}
            to="/register"
            sx={{ color: "primary.main", fontWeight: 700, textDecoration: "none" }}
          >
            Create a patient account
          </Box>
        </Typography>
      }
    >
      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          fullWidth
          margin="dense"
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={handleChange}
        />
        <TextField
          fullWidth
          type="password"
          margin="dense"
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={handleChange}
        />
        <Button
          fullWidth
          type="submit"
          variant="contained"
          disabled={submitting}
          sx={{ mt: 1.5, minHeight: 46 }}
        >
          {submitting ? <CircularProgress size={22} color="inherit" /> : "Sign in"}
        </Button>
      </Box>
    </AuthPageLayout>
  );
};

export default Login;
