import { Box, Typography, Link, useTheme } from "@mui/material";
import { InfoOutlined } from "@mui/icons-material";
import { MODEL_ATTRIBUTIONS } from "../../data/attributions";

export default function AttributionBadge({ folder }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const attribution = MODEL_ATTRIBUTIONS[folder];

  if (!attribution) return null;

  return (
    <Box
      sx={{
        position: "absolute",
        bottom: 16,
        right: 16,
        display: "flex",
        alignItems: "center",
        gap: 1,
        bgcolor: isDark ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.8)",
        backdropFilter: "blur(8px)",
        px: 2,
        py: 1,
        borderRadius: "12px",
        border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        zIndex: 10,
        maxWidth: "300px",
      }}
    >
      <InfoOutlined sx={{ fontSize: 18, color: isDark ? "#94A3B8" : "#64748B" }} />
      <Typography variant="caption" sx={{ color: isDark ? "#E2E8F0" : "#334155", fontSize: "0.7rem", lineHeight: 1.2 }}>
        <strong>{attribution.title}</strong> by{" "}
        <Link href={attribution.authorUrl} target="_blank" rel="noopener" color="primary" underline="hover">
          {attribution.author}
        </Link>{" "}
        —{" "}
        <Link href={attribution.licenseUrl} target="_blank" rel="noopener" color="inherit" underline="always">
          {attribution.license}
        </Link>
      </Typography>
    </Box>
  );
}
