import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Checkbox,
  CircularProgress,
  Container,
  FormControlLabel,
  Grid,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PhotoCameraBackOutlinedIcon from "@mui/icons-material/PhotoCameraBackOutlined";
import API from "../../api/axios";
import PageHeader from "../../components/PageHeader";
import "./UploadForm.css";

const imageFields = [
  { key: "upperImage", label: "Upper teeth" },
  { key: "frontImage", label: "Front teeth" },
  { key: "lowerImage", label: "Lower teeth" },
];

const ImageUploadField = ({ field, file, disabled, onSelect, onRemove }) => {
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <Card
      className="ui-card ui-card--hoverable"
      variant="outlined"
      sx={{
        height: "100%",
        overflow: "hidden",
        borderColor: file ? "primary.main" : "divider",
        bgcolor: dragging ? "rgba(8,126,139,0.05)" : "background.paper",
        transition: "border-color 160ms ease, box-shadow 160ms ease",
        "&:hover": { boxShadow: "0 8px 22px rgba(23, 49, 58, 0.08)" },
      }}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (disabled) return;
        const droppedFile = event.dataTransfer.files?.[0];
        if (!droppedFile) return;
        if (!droppedFile.type.startsWith("image/")) {
          toast.error("Choose an image file for this view.");
          return;
        }
        onSelect(droppedFile);
      }}
      aria-label={`${field.label} image drop area`}
    >
      <Box
        sx={{
          display: "grid",
          aspectRatio: "16 / 10",
          placeItems: "center",
          overflow: "hidden",
          bgcolor: "action.hover",
        }}
      >
        {previewUrl ? (
          <Box
            component="img"
            src={previewUrl}
            alt={`${field.label} selected preview`}
            sx={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Stack alignItems="center" spacing={0.5} color={dragging ? "primary.main" : "text.secondary"}>
            <AddPhotoAlternateOutlinedIcon fontSize="large" />
            <Typography variant="caption">
              {dragging ? "Drop your photo" : "Drop here or choose a photo"}
            </Typography>
          </Stack>
        )}
      </Box>

      <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.25 }}>
          {file && <CheckCircleRoundedIcon color="success" fontSize="small" />}
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
            {field.label}
          </Typography>
          <Typography variant="caption" color="error.main" sx={{ ml: "auto !important" }}>
            Required
          </Typography>
        </Stack>
        <Typography
          variant="caption"
          color="text.secondary"
          title={file?.name || undefined}
          sx={{ display: "block", minHeight: 20, mb: 1.25, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
          aria-live="polite"
        >
          {file?.name || "One clear photo · JPG, PNG, or HEIC"}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            component="label"
            variant={file ? "outlined" : "contained"}
            size="small"
            fullWidth
            disabled={disabled}
          >
            {file ? "Change photo" : "Choose photo"}
            <input
              hidden
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(event) => {
                const selectedFile = event.currentTarget.files?.[0];
                if (selectedFile) onSelect(selectedFile);
                event.currentTarget.value = "";
              }}
            />
          </Button>
          {file && (
            <Button
              color="error"
              size="small"
              aria-label={`Remove ${field.label} photo`}
              disabled={disabled}
              onClick={onRemove}
              sx={{ minWidth: 42, px: 1 }}
            >
              <DeleteOutlineRoundedIcon fontSize="small" />
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

const SelectedPhotoPreview = ({ file, label }) => {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <Box
      sx={{
        overflow: "hidden",
        aspectRatio: "16 / 10",
        borderRadius: 2,
        bgcolor: "action.hover",
      }}
    >
      {previewUrl && (
        <Box
          component="img"
          src={previewUrl}
          alt={`${label} review`}
          sx={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
        />
      )}
    </Box>
  );
};

const UploadForm = () => {
  const [form, setForm] = useState({ name: "", email: "", note: "" });
  const [files, setFiles] = useState({
    upperImage: null,
    frontImage: null,
    lowerImage: null,
  });
  const [uploading, setUploading] = useState(false);
  const [step, setStep] = useState(0);
  const [consent, setConsent] = useState(false);

  const handleChange = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleFileChange = (key, file) => {
    setFiles((current) => ({ ...current, [key]: file || null }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (imageFields.some(({ key }) => !files[key])) {
      toast.error("Please choose all three dental images before uploading.");
      return;
    }

    if (step === 0) {
      setConsent(false);
      setStep(1);
      return;
    }
    if (!consent) {
      toast.error("Confirm that you have permission to share these images.");
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    imageFields.forEach(({ key }) => data.append(key, files[key]));

    setUploading(true);
    try {
      await API.post("/submission", data);
      toast.success("Your images were submitted for review.");
      setForm({ name: "", email: "", note: "" });
      setFiles({ upperImage: null, frontImage: null, lowerImage: null });
      setConsent(false);
      setStep(0);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to upload your submission. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const selectedCount = imageFields.filter(({ key }) => files[key]).length;

  return (
    <Container maxWidth="lg" sx={{ flex: 1, py: { xs: 2.5, md: 4 } }}>
      <PageHeader
        eyebrow="Patient workspace"
        title="Submit dental images"
        icon={<PhotoCameraBackOutlinedIcon />}
        description={
          <>
            Share three clear views for review. Track progress from{" "}
            <Box
              component={Link}
              to="/my-submissions"
              sx={{ color: "primary.main", fontWeight: 700, textDecoration: "none" }}
            >
              My submissions
            </Box>
            .
          </>
        }
        actions={
          <Chip
            size="small"
            color={selectedCount === 3 ? "success" : "default"}
            label={`${selectedCount} of 3 photos selected`}
          />
        }
      />

      <Box component="form" onSubmit={handleSubmit} className="upload-flow">
        <Stepper activeStep={step} alternativeLabel className="upload-stepper">
          <Step>
            <StepLabel>Details &amp; photos</StepLabel>
          </Step>
          <Step>
            <StepLabel>Review &amp; confirm</StepLabel>
          </Step>
        </Stepper>

        <Box
          className={step === 0 ? "upload-layout" : "upload-step-hidden"}
          aria-hidden={step !== 0}
        >
          <Card className="ui-card upload-details-card">
            <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Typography variant="h6" sx={{ mb: 0.5 }}>
                Your details
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Who is this submission for?
              </Typography>
              <Stack spacing={1.25}>
                <TextField
                  fullWidth
                  label="Full name"
                  name="name"
                  autoComplete="name"
                  required
                  disabled={step !== 0}
                  value={form.name}
                  onChange={handleChange}
                />
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={step !== 0}
                  value={form.email}
                  onChange={handleChange}
                />
                <TextField
                  fullWidth
                  label="Note for the reviewer (optional)"
                  name="note"
                  multiline
                  minRows={3}
                  disabled={step !== 0}
                  value={form.note}
                  onChange={handleChange}
                />
              </Stack>
            </CardContent>
          </Card>

          <Card className="ui-card upload-photos-card">
            <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
                sx={{ mb: 1.5 }}
              >
                <Box>
                  <Typography variant="h6">Add three image views</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    Choose or drop one clear photo for each view.
                  </Typography>
                </Box>
                <PhotoCameraBackOutlinedIcon color="primary" />
              </Stack>

              <Grid container spacing={1.25}>
                {imageFields.map((field) => (
                  <Grid size={{ xs: 12, sm: 4 }} key={field.key}>
                    <ImageUploadField
                      field={field}
                      file={files[field.key]}
                      disabled={uploading || step !== 0}
                      onSelect={(file) => handleFileChange(field.key, file)}
                      onRemove={() => handleFileChange(field.key, null)}
                    />
                  </Grid>
                ))}
              </Grid>

              <Alert severity="info" sx={{ mt: 1.5, py: 0.25 }}>
                Use a well-lit, in-focus image.
              </Alert>
            </CardContent>
          </Card>
          <Button
            type="submit"
            variant="contained"
            disabled={uploading}
            endIcon={<ArrowForwardRoundedIcon />}
            className="upload-next-action"
          >
            Review submission
          </Button>
        </Box>

        <Card
          className={step === 1 ? "ui-card ui-card--enter upload-review-card" : "upload-step-hidden"}
          aria-hidden={step !== 1}
        >
          <CardContent sx={{ p: { xs: 2, sm: 2.75 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6">Review your submission</Typography>
                <Typography variant="body2" color="text.secondary">
                  Check the details and all three photos before sending.
                </Typography>
              </Box>
              <Button type="button" size="small" onClick={() => {
                setConsent(false);
                setStep(0);
              }}>
                Edit details or photos
              </Button>
            </Stack>

            <Grid container spacing={1.5} sx={{ mb: 2 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box className="upload-review-detail">
                  <Typography variant="caption" color="text.secondary">Patient</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{form.name}</Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box className="upload-review-detail">
                  <Typography variant="caption" color="text.secondary">Email</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{form.email}</Typography>
                </Box>
              </Grid>
              {form.note && (
                <Grid size={12}>
                  <Box className="upload-review-detail">
                    <Typography variant="caption" color="text.secondary">Reviewer note</Typography>
                    <Typography variant="body2">{form.note}</Typography>
                  </Box>
                </Grid>
              )}
            </Grid>

            <Grid container spacing={1.25}>
              {imageFields.map((field) => (
                <Grid size={{ xs: 12, sm: 4 }} key={field.key}>
                  <SelectedPhotoPreview file={files[field.key]} label={field.label} />
                  <Typography variant="caption" sx={{ display: "block", mt: 0.5, fontWeight: 600 }}>
                    {field.label}
                  </Typography>
                </Grid>
              ))}
            </Grid>

            <Alert severity="info" sx={{ mt: 2 }}>
              Reviewers can view images attached to this case. Keep image and report links private; anyone with a link may be able to open that file.
            </Alert>
            <FormControlLabel
              sx={{ mt: 0.5, alignItems: "flex-start" }}
              control={
                <Checkbox
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  required={step === 1}
                  size="small"
                />
              }
              label="I have permission to share these images and understand that reviewers can view them."
            />
            <Stack direction={{ xs: "column-reverse", sm: "row" }} justifyContent="flex-end" spacing={1.25} sx={{ mt: 1.5 }}>
              <Button
                type="button"
                variant="outlined"
                disabled={uploading}
                onClick={() => {
                  setConsent(false);
                  setStep(0);
                }}
              >
                Back to edit
              </Button>
              <Button type="submit" variant="contained" disabled={uploading} sx={{ minWidth: 190 }}>
                {uploading ? (
                  <CircularProgress size={22} color="inherit" />
                ) : (
                  "Confirm and submit"
                )}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default UploadForm;
