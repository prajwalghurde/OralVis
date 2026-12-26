import { useEffect, useRef, useState } from "react";
import { fabric } from "fabric";
import {
  Alert,
  Box,
  Button,
  Divider,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import UndoRoundedIcon from "@mui/icons-material/UndoRounded";
import RedoRoundedIcon from "@mui/icons-material/RedoRounded";
import ZoomInRoundedIcon from "@mui/icons-material/ZoomInRounded";
import ZoomOutRoundedIcon from "@mui/icons-material/ZoomOutRounded";
import PanToolAltRoundedIcon from "@mui/icons-material/PanToolAltRounded";

const CANVAS_WIDTH = 360;
const CANVAS_HEIGHT = 240;
const MAX_HISTORY = 40;

const createSnapshot = (canvas) =>
  JSON.stringify(canvas.getObjects().map((object) => object.toObject()));

const AnnotationCanvas = ({ imageUrl, initialAnnotations, onSave }) => {
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const initialAnnotationsRef = useRef(initialAnnotations);
  initialAnnotationsRef.current = initialAnnotations;
  const historyRef = useRef({
    current: "[]",
    past: [],
    future: [],
    restoring: false,
  });
  const panActiveRef = useRef(false);
  const dragRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isDrawing, setIsDrawing] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [, setHistoryVersion] = useState(0);

  useEffect(() => {
    if (!canvasRef.current) return undefined;

    let active = true;
    setLoading(true);
    setLoadError("");
    setIsDrawing(false);
    setIsPanning(false);
    setZoom(1);
    setSaved(false);
    panActiveRef.current = false;
    dragRef.current = null;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      preserveObjectStacking: true,
      selection: true,
    });
    fabricRef.current = canvas;
    historyRef.current = {
      current: "[]",
      past: [],
      future: [],
      restoring: false,
    };

    const recordHistory = () => {
      const history = historyRef.current;
      if (history.restoring || !fabricRef.current) return;
      const next = createSnapshot(canvas);
      if (next === history.current) return;

      history.past.push(history.current);
      if (history.past.length > MAX_HISTORY) history.past.shift();
      history.current = next;
      history.future = [];
      setSaved(false);
      setHistoryVersion((version) => version + 1);
    };

    canvas.on("object:added", recordHistory);
    canvas.on("object:modified", recordHistory);
    canvas.on("object:removed", recordHistory);

    canvas.on("mouse:down", (event) => {
      if (!panActiveRef.current || !event.e) return;
      event.e.preventDefault();
      dragRef.current = { x: event.e.clientX, y: event.e.clientY };
      canvas.setCursor("grabbing");
      canvas.discardActiveObject();
      canvas.requestRenderAll();
    });

    canvas.on("mouse:move", (event) => {
      if (!panActiveRef.current || !dragRef.current || !event.e) return;
      const viewport = canvas.viewportTransform;
      viewport[4] += event.e.clientX - dragRef.current.x;
      viewport[5] += event.e.clientY - dragRef.current.y;
      dragRef.current = { x: event.e.clientX, y: event.e.clientY };
      canvas.requestRenderAll();
    });

    canvas.on("mouse:up", () => {
      dragRef.current = null;
      canvas.setCursor(panActiveRef.current ? "grab" : "default");
    });

    fabric.Image.fromURL(
      imageUrl,
      (image) => {
        if (!active || !fabricRef.current) return;
        if (!image || !image.width || !image.height) {
          setLoadError("This image couldn’t be loaded. Check its access and try again.");
          setLoading(false);
          return;
        }

        const scale = Math.min(
          CANVAS_WIDTH / image.width,
          CANVAS_HEIGHT / image.height
        );
        image.set({
          left: (CANVAS_WIDTH - image.width * scale) / 2,
          top: (CANVAS_HEIGHT - image.height * scale) / 2,
          originX: "left",
          originY: "top",
          scaleX: scale,
          scaleY: scale,
          selectable: false,
          evented: false,
        });
        canvas.setBackgroundImage(image, () => {
          if (!active) return;
          const savedObjects = Array.isArray(initialAnnotationsRef.current?.objects)
            ? initialAnnotationsRef.current.objects
            : [];
          if (!savedObjects.length) {
            historyRef.current.current = createSnapshot(canvas);
            canvas.renderAll();
            setLoading(false);
            return;
          }

          historyRef.current.restoring = true;
          fabric.util.enlivenObjects(savedObjects, (objects) => {
            if (!active || !fabricRef.current) return;
            canvas.add(...objects);
            historyRef.current.current = createSnapshot(canvas);
            historyRef.current.past = [];
            historyRef.current.future = [];
            historyRef.current.restoring = false;
            setHistoryVersion((version) => version + 1);
            setSaved(true);
            canvas.renderAll();
            setLoading(false);
          });
        });
      },
      { crossOrigin: "anonymous" }
    );

    return () => {
      active = false;
      canvas.dispose();
      if (fabricRef.current === canvas) fabricRef.current = null;
    };
  }, [imageUrl]);

  const restoreSnapshot = (snapshot) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const history = historyRef.current;
    history.restoring = true;

    fabric.util.enlivenObjects(JSON.parse(snapshot), (objects) => {
      if (!fabricRef.current) return;
      canvas.getObjects().forEach((object) => canvas.remove(object));
      if (objects.length) canvas.add(...objects);
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      history.restoring = false;
      setHistoryVersion((version) => version + 1);
      setSaved(false);
    });
  };

  const undo = () => {
    const history = historyRef.current;
    if (!history.past.length) return;
    history.future.push(history.current);
    history.current = history.past.pop();
    restoreSnapshot(history.current);
  };

  const redo = () => {
    const history = historyRef.current;
    if (!history.future.length) return;
    history.past.push(history.current);
    history.current = history.future.pop();
    restoreSnapshot(history.current);
  };

  const setPanMode = (enabled) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    panActiveRef.current = enabled;
    dragRef.current = null;
    canvas.isDrawingMode = false;
    canvas.selection = !enabled;
    canvas.defaultCursor = enabled ? "grab" : "default";
    canvas.hoverCursor = enabled ? "grab" : "move";
    setIsDrawing(false);
    setIsPanning(enabled);
  };

  const addShape = (type) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    setPanMode(false);

    if (type === "rect") {
      canvas.add(
        new fabric.Rect({
          left: 45,
          top: 45,
          fill: "rgba(231, 81, 81, 0.2)",
          stroke: "#b94444",
          strokeWidth: 2,
          width: 90,
          height: 60,
        })
      );
    } else if (type === "circle") {
      canvas.add(
        new fabric.Circle({
          left: 120,
          top: 75,
          radius: 28,
          fill: "rgba(8, 126, 139, 0.18)",
          stroke: "#087e8b",
          strokeWidth: 2,
        })
      );
    } else if (type === "arrow") {
      canvas.add(
        new fabric.Group([
          new fabric.Line([45, 165, 190, 115], {
            stroke: "#087e8b",
            strokeWidth: 3,
            strokeLineCap: "round",
          }),
          new fabric.Triangle({
            left: 190,
            top: 115,
            originX: "center",
            originY: "center",
            width: 15,
            height: 18,
            angle: 72,
            fill: "#087e8b",
          }),
        ])
      );
    }
    canvas.renderAll();
  };

  const toggleFreeDraw = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    setPanMode(false);
    const nextDrawingState = !canvas.isDrawingMode;
    canvas.isDrawingMode = nextDrawingState;
    canvas.freeDrawingBrush.color = "#b94444";
    canvas.freeDrawingBrush.width = 3;
    setIsDrawing(nextDrawingState);
  };

  const changeZoom = (amount) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const nextZoom = Math.max(1, Math.min(3, Number((zoom + amount).toFixed(1))));
    if (nextZoom === zoom) return;
    canvas.zoomToPoint(new fabric.Point(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2), nextZoom);
    setZoom(nextZoom);
  };

  const removeSelected = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.getActiveObjects().forEach((object) => canvas.remove(object));
    canvas.discardActiveObject();
    canvas.requestRenderAll();
  };

  const handleSave = async () => {
    const canvas = fabricRef.current;
    if (!canvas || saving) return;
    setSaving(true);
    const json = canvas.toJSON();

    try {
      let dataUrl;
      try {
        dataUrl = canvas.toDataURL({ format: "png" });
      } catch (exportError) {
        console.error("Canvas image export failed; saving annotation data only.", exportError);
      }
      const result = await onSave(json, dataUrl || null);
      setSaved(result !== false);
    } finally {
      setSaving(false);
    }
  };

  const handleCanvasKeyDown = (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "z") return;
    event.preventDefault();
    if (event.shiftKey) redo();
    else undo();
  };

  const controlsDisabled = loading || Boolean(loadError) || saving;
  const canUndo = historyRef.current.past.length > 0;
  const canRedo = historyRef.current.future.length > 0;

  return (
    <Box sx={{ width: "100%" }}>
      <Stack
        component="section"
        aria-label="Annotation tools"
        direction="row"
        spacing={0.75}
        useFlexGap
        flexWrap="wrap"
        alignItems="center"
        sx={{ mb: 1 }}
      >
        <Tooltip title="Undo (Ctrl/Cmd+Z)">
          <span>
            <Button
              size="small"
              variant="outlined"
              startIcon={<UndoRoundedIcon />}
              aria-label="Undo annotation"
              onClick={undo}
              disabled={controlsDisabled || !canUndo}
            >
              Undo
            </Button>
          </span>
        </Tooltip>
        <Tooltip title="Redo (Ctrl/Cmd+Shift+Z)">
          <span>
            <Button
              size="small"
              variant="outlined"
              startIcon={<RedoRoundedIcon />}
              aria-label="Redo annotation"
              onClick={redo}
              disabled={controlsDisabled || !canRedo}
            >
              Redo
            </Button>
          </span>
        </Tooltip>
        <Button size="small" variant="outlined" disabled={controlsDisabled} onClick={() => addShape("rect")}>
          Rectangle
        </Button>
        <Button size="small" variant="outlined" disabled={controlsDisabled} onClick={() => addShape("circle")}>
          Circle
        </Button>
        <Button
          size="small"
          variant={isDrawing ? "contained" : "outlined"}
          disabled={controlsDisabled}
          aria-pressed={isDrawing}
          onClick={toggleFreeDraw}
        >
          {isDrawing ? "Stop drawing" : "Free draw"}
        </Button>
        <Button size="small" variant="outlined" disabled={controlsDisabled} onClick={() => addShape("arrow")}>
          Arrow
        </Button>
        <Button
          size="small"
          variant={isPanning ? "contained" : "outlined"}
          startIcon={<PanToolAltRoundedIcon />}
          disabled={controlsDisabled}
          aria-pressed={isPanning}
          onClick={() => setPanMode(!isPanning)}
        >
          Pan
        </Button>
        <Button size="small" variant="outlined" disabled={controlsDisabled} onClick={removeSelected}>
          Delete selected
        </Button>
      </Stack>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={0.75}
        sx={{ mb: 1 }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          useFlexGap
          flexWrap="wrap"
        >
          <Button
            size="small"
            aria-label="Zoom out"
            startIcon={<ZoomOutRoundedIcon />}
            disabled={controlsDisabled || zoom <= 1}
            onClick={() => changeZoom(-0.25)}
          >
            Zoom out
          </Button>
          <Typography variant="caption" color="text.secondary" aria-live="polite">
            {Math.round(zoom * 100)}%
          </Typography>
          <Button
            size="small"
            aria-label="Zoom in"
            startIcon={<ZoomInRoundedIcon />}
            disabled={controlsDisabled || zoom >= 3}
            onClick={() => changeZoom(0.25)}
          >
            Zoom in
          </Button>
          <Divider
            orientation="vertical"
            flexItem
            sx={{ mx: 0.5, display: { xs: "none", sm: "block" } }}
          />
          <Typography
            variant="caption"
            color={saved ? "success.main" : "text.secondary"}
            aria-live="polite"
          >
            {saving ? "Saving…" : saved ? "Saved" : "Changes not saved"}
          </Typography>
        </Stack>
        <Button
          size="small"
          variant="contained"
          disabled={controlsDisabled}
          onClick={handleSave}
          sx={{ ml: { sm: "auto" }, width: { xs: "100%", sm: "auto" } }}
        >
          {saving ? "Saving…" : "Save annotation"}
        </Button>
      </Stack>

      {loading && <Alert severity="info" sx={{ mb: 1 }}>Loading image…</Alert>}
      {loadError && <Alert severity="error" sx={{ mb: 1 }}>{loadError}</Alert>}
      <Box
        role="region"
        aria-label="Dental image annotation canvas. Use Ctrl or Command plus Z to undo, and Shift plus Z to redo."
        tabIndex={0}
        onKeyDown={handleCanvasKeyDown}
        sx={{
          maxWidth: "100%",
          overflow: "auto",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1.5,
          outline: "none",
          "&:focus-visible": { boxShadow: "0 0 0 3px rgba(8,126,139,0.24)" },
        }}
      >
        <canvas
          ref={canvasRef}
          aria-label="Dental image annotation canvas"
          style={{
            display: "block",
            maxWidth: "100%",
            height: "auto",
            background: "#f6f9fa",
          }}
        />
      </Box>
    </Box>
  );
};

export default AnnotationCanvas;
