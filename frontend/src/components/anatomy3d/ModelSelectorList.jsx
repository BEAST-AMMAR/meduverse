import { List, ListItemButton, ListItemText, ListSubheader, Collapse, useTheme } from "@mui/material";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { useState } from "react";
import { ANATOMY_MODEL_CATEGORIES } from "../../data/anatomyModelRegistry";

export default function ModelSelectorList({ selectedModelId, onSelect }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  
  // Track open state for categories
  const [openCategories, setOpenCategories] = useState(
    ANATOMY_MODEL_CATEGORIES.reduce((acc, cat) => ({ ...acc, [cat.id]: true }), {})
  );

  const handleToggle = (categoryId) => {
    setOpenCategories((prev) => ({ ...prev, [categoryId]: !prev[categoryId] }));
  };

  return (
    <List
      sx={{
        width: "100%",
        bgcolor: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
        borderRadius: "12px",
        overflow: "hidden",
      }}
      component="nav"
      subheader={<li />}
    >
      {ANATOMY_MODEL_CATEGORIES.map((category) => (
        <li key={category.id}>
          <ul style={{ padding: 0 }}>
            <ListItemButton
              onClick={() => handleToggle(category.id)}
              sx={{
                bgcolor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
                "&:hover": { bgcolor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" },
              }}
            >
              <ListItemText
                primary={category.label}
                primaryTypographyProps={{ fontWeight: 800, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 1 }}
              />
              {openCategories[category.id] ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
            </ListItemButton>
            <Collapse in={openCategories[category.id]} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {category.models.map((model) => {
                  const isSelected = selectedModelId === model.id;
                  return (
                    <ListItemButton
                      key={model.id}
                      selected={isSelected}
                      onClick={() => onSelect(model.id)}
                      sx={{
                        pl: 4,
                        py: 1,
                        borderLeft: isSelected ? `4px solid ${theme.palette.primary.main}` : "4px solid transparent",
                        bgcolor: isSelected ? (isDark ? "rgba(66,165,245,0.1)" : "rgba(21,101,192,0.08)") : "transparent",
                        "&:hover": {
                          bgcolor: isSelected
                            ? (isDark ? "rgba(66,165,245,0.15)" : "rgba(21,101,192,0.12)")
                            : (isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"),
                        },
                      }}
                    >
                      <ListItemText
                        primary={model.name}
                        primaryTypographyProps={{
                          fontWeight: isSelected ? 700 : 500,
                          fontSize: "0.9rem",
                          color: isSelected ? theme.palette.primary.main : (isDark ? "#E2E8F0" : "#1E293B"),
                        }}
                      />
                    </ListItemButton>
                  );
                })}
              </List>
            </Collapse>
          </ul>
        </li>
      ))}
    </List>
  );
}
