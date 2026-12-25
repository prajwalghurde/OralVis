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

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post("/auth/register", form);
      toast.success("Registration successful");
      navigate("/login");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to create your account. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthPageLayout
      eyebrow="Get started"
      title="Create your patient account"
      description="Your account lets you submit images and follow the review status."
      panelHeading="Start with a clear picture."
      panelDescription="OralVis keeps each patient submission connected to its reviewer notes and final report."
      footer={
        <Typography variant="body2" color="text.secondary" align="center">
          Already registered?{" "}
          <Box
            component={Link}
            to="/login"
            sx={{ color: "primary.main", fontWeight: 700, textDecoration: "none" }}
          >
            Sign in
          </Box>
        </Typography>
      }
    >
      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          fullWidth
          margin="dense"
          label="Full name"
          name="name"
          autoComplete="name"
          required
          value={form.name}
          onChange={handleChange}
        />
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
          margin="dense"
          label="Phone (optional)"
          name="phone"
          type="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={handleChange}
        />
        <TextField
          fullWidth
          type="password"
          margin="dense"
          label="Password"
          name="password"
          autoComplete="new-password"
          inputProps={{ minLength: 8 }}
          helperText="Use at least 8 characters."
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
          {submitting ? <CircularProgress size={22} color="inherit" /> : "Create account"}
        </Button>
      </Box>
    </AuthPageLayout>
  );
};

export default Register;
