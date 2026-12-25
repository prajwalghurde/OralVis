import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../../api/axios";
import { resolveAssetUrl } from "../../api/config";
import { toast } from "react-toastify";
import AnnotationCanvas from "../../components/AnnotationCanvas";
import PageHeader from "../../components/PageHeader";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

const sections = [
  { key: "upper", label: "Upper teeth" },
  { key: "front", label: "Front teeth" },
  { key: "lower", label: "Lower teeth" },
];

const ReviewPage = () => {
  const { id } = useParams();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    API.get(`/admin/submission/${id}`)
      .then(({ data }) => {
        if (active) setSubmission(data);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "We couldn’t load this case. Please try again."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const handleSaveAnnotation = async (section, json, dataUrl) => {
    try {
      const formData = new FormData();
      formData.append("annotationJson", JSON.stringify(json || {}));
      formData.append("section", section);

      if (dataUrl) {
        const response = await fetch(dataUrl);
        if (!response.ok) throw new Error("Failed to prepare the annotated image.");
        const blob = await response.blob();
        formData.append("annotatedImage", blob, `${section}-annotated.png`);
      } else {
        toast.info("Image export was unavailable; saving annotation data only.");
      }

      const { data } = await API.post(`/admin/annotate/${id}`, formData);
      setSubmission(data);
      toast.success(`${sections.find((item) => item.key === section)?.label || section} annotation saved.`);
      return true;
    } catch (saveError) {
      toast.error(
        saveError.response?.data?.message ||
          `Unable to save the ${section} annotation. Please try again.`
      );
      return false;
    }
  };

  const handleGeneratePDF = async () => {
    setGeneratingPdf(true);
    try {
      const { data } = await API.post(`/admin/generate-pdf/${id}`);
      setSubmission((current) => ({ ...current, pdfUrl: data.pdfUrl, status: "reported" }));
      toast.success("The screening report is ready.");
    } catch (requestError) {
      toast.error(
        requestError.response?.data?.message ||
          "Unable to generate the report. Please try again."
      );
    } finally {
      setGeneratingPdf(false);
    }
  };

  if (loading) {
    return (
      <Box role="status" sx={{ display: "grid", flex: 1, placeItems: "center", py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !submission) {
    return (
      <Container maxWidth="md" sx={{ flex: 1, py: 4 }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => setReloadKey((key) => key + 1)}>
              Retry
            </Button>
          }
        >
          {error || "This submission could not be found."}
        </Alert>
        <Button component={Link} to="/admin/dashboard" sx={{ mt: 2 }}>
          Back to dashboard
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ flex: 1, py: { xs: 2.5, md: 4 } }}>
      <Button component={Link} to="/admin/dashboard" size="small" sx={{ mb: 1, px: 0 }}>
        Back to dashboard
      </Button>
      <PageHeader
        eyebrow="Case review"
        title={submission.name || submission.patient?.name || "Patient submission"}
        icon={<RateReviewOutlinedIcon />}
        description={`${submission.email || submission.patient?.email || "Email unavailable"}${submission.note ? ` · ${submission.note}` : ""}`}
        actions={
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
          {submission.pdfUrl && (
            <Button
              component="a"
              href={resolveAssetUrl(submission.pdfUrl)}
              target="_blank"
              rel="noreferrer"
              variant="outlined"
            >
              Open report
            </Button>
          )}
          <Button
            variant="contained"
            color="secondary"
            onClick={handleGeneratePDF}
            disabled={generatingPdf}
          >
            {generatingPdf ? <CircularProgress size={22} color="inherit" /> : "Generate report"}
          </Button>
          </Stack>
        }
      />

      <Grid container spacing={1.5}>
        {sections.map(({ key, label }) => {
          const imageUrl =
            submission[`${key}ImageUrl`] || submission[`${key}AnnotatedUrl`];

          return (
            <Grid size={{ xs: 12, lg: 4 }} key={key}>
              <Card className="ui-card ui-card--enter" sx={{ height: "100%" }}>
                <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 700 }}>
                    {label}
                  </Typography>
                  {imageUrl ? (
                    <AnnotationCanvas
                      imageUrl={resolveAssetUrl(imageUrl)}
                      initialAnnotations={submission.annotationJson?.[key]}
                      onSave={(json, image) => handleSaveAnnotation(key, json, image)}
                    />
                  ) : (
                    <Alert severity="warning">No image was provided for this view.</Alert>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
};

export default ReviewPage;
