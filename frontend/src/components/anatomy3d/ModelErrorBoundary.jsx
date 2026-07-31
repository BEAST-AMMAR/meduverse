import { Component } from "react";
import { Box, Typography } from "@mui/material";

export default class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Anatomy model failed to load:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 3, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", bgcolor: "rgba(255,0,0,0.05)" }}>
          <Typography color="error" variant="h6">Failed to Load Model</Typography>
          <Typography variant="body2" color="text.secondary">
            Sorry — this 3D model couldn't be loaded. Please try selecting a different model.
          </Typography>
        </Box>
      );
    }
    return this.props.children;
  }
}
