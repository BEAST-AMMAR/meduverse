import { useState } from "react";
import { Box, Card, Grid, Typography, useTheme } from "@mui/material";
import { ViewInAr, ThreeDRotation, TouchApp } from "@mui/icons-material";
import ModelSelectorList from "./ModelSelectorList";
import ModelScene from "./ModelScene";
import { ANATOMY_MODELS_FLAT } from "../../data/anatomyModelRegistry";

export default function AnatomyModelViewer() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [selectedModelId, setSelectedModelId] = useState(ANATOMY_MODELS_FLAT[0]?.id);

  return (
    <Grid container spacing={4} sx={{ mt: 2 }}>
      {/* Sidebar: Selector */}
      <Grid size={{ xs: 12, md: 4, lg: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Model Library
        </Typography>
        <Box sx={{ height: "600px", overflowY: "auto", pr: 1 }}>
          <ModelSelectorList selectedModelId={selectedModelId} onSelect={setSelectedModelId} />
        </Box>
      </Grid>

      {/* Main Viewport: 3D Canvas */}
      <Grid size={{ xs: 12, md: 8, lg: 9 }}>
        <Card
          sx={{
            borderRadius: "24px",
            height: "600px",
            display: "flex",
            flexDirection: "column",
            background: isDark
              ? "radial-gradient(circle at 50% 50%, #1A2942 0%, #0B1120 100%)"
              : "radial-gradient(circle at 50% 50%, #F1F5F9 0%, #E2E8F0 100%)",
            border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
            boxShadow: isDark
              ? "0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)"
              : "0 20px 60px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              px: 2.5,
              py: 1.5,
              bgcolor: isDark ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.7)",
              backdropFilter: "blur(10px)",
              borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
              display: "flex",
              alignItems: "center",
              gap: 1,
              zIndex: 10,
            }}
          >
            <ViewInAr sx={{ color: theme.palette.primary.main }} />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                fontSize: "0.75rem",
                color: isDark ? "#E2E8F0" : "#334155",
                letterSpacing: "0.5px",
              }}
            >
              INTERACTIVE 3D VIEWER
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Box sx={{ display: "flex", gap: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <ThreeDRotation sx={{ fontSize: 14, color: isDark ? "#64748B" : "#94A3B8" }} />
                <Typography variant="caption" sx={{ fontSize: "0.7rem", fontWeight: 600, color: isDark ? "#94A3B8" : "#64748B" }}>
                  Drag to rotate
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <TouchApp sx={{ fontSize: 14, color: isDark ? "#64748B" : "#94A3B8" }} />
                <Typography variant="caption" sx={{ fontSize: "0.7rem", fontWeight: 600, color: isDark ? "#94A3B8" : "#64748B" }}>
                  Scroll to zoom
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* 3D Scene */}
          <Box sx={{ flex: 1, position: "relative" }}>
            {selectedModelId ? (
              <ModelScene modelId={selectedModelId} />
            ) : (
              <Box sx={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">Select a model from the library to view</Typography>
              </Box>
            )}
          </Box>
        </Card>
      </Grid>
    </Grid>
  );
}
