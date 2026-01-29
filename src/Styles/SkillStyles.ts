// SkillScreenStyles.ts
import { styled } from "@mui/material/styles";
import {
  Box,
  Typography,
  Card,
  IconButton,
  List,
  ListItem,
} from "@mui/material";

export const Container = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(6),
  padding: theme.spacing(0, 2),
}));

export const GreenIconButton = styled(IconButton)(() => ({
  color: "green",
  "&:hover": {
    color: "#2e7d32", // darker green on hover
  },
}));

export const SectionTitle = styled(Typography)(({ theme }) => ({
  color: "orange",
  fontWeight: 700,
  fontSize: "1.75rem",
  marginBottom: theme.spacing(2),
  paddingBottom: theme.spacing(1),
  textTransform: "uppercase",
  borderBottom: "2px solid #d6cdbe",
  boxShadow: "4px 4px 4px -4px rgba(255, 165, 0, 0.5)", // subtle shadow just under border
}));

export const GridContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(2),
}));

export const StyledCard = styled(Card)(({ theme }) => ({
  width: "100%",
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(2),
  backgroundColor: theme.palette.background.paper,
  transition: "transform 0.2s ease-in-out",
  "&:hover": {
    transform: "scale(1.02)",
    boxShadow: theme.shadows[4],
  },
}));

export const CardTitle = styled(Typography)(({ theme }) => ({
  fontSize: "1.25rem",
  fontWeight: 600,
  color: theme.palette.primary.main,
  marginBottom: theme.spacing(1),
}));

export const VideoContainer = styled(Box)(({ theme }) => ({
  width: "100%",
  height: 200,
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.common.black,
}));

export const ExperienceBox = styled(Box)(({ theme }) => ({
  backgroundColor: "rgba(25, 118, 210, 0.08)", // Light blue with white tint
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(1.5),
  marginBottom: theme.spacing(0.5),
  transition: "all 0.2s ease",
  overflow: "hidden", // Ensure content doesn't overflow
  position: "relative", // For proper border containment
  "&:hover": {
    backgroundColor: "rgba(25, 118, 210, 0.12)",
    transform: "translateX(2px)",
  },
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    border: `1px solid rgba(25, 118, 210, 0.2)`,
    borderRadius: theme.shape.borderRadius,
    pointerEvents: "none", // Ensure the border doesn't interfere with interactions
  },
}));

export const ExperienceListItem = styled(ListItem)(({ theme }) => ({
  backgroundColor: "transparent",
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(1),
  position: "relative", // For proper stacking context
  zIndex: 1, // Ensure content stays above the border
  "&:hover": {
    backgroundColor: "transparent",
    "& .MuiListItemText-primary": {
      color: theme.palette.primary.dark,
    },
    "& .MuiListItemText-secondary": {
      color: theme.palette.primary.main,
    },
  },
}));

export const ExperienceList = styled(List)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(1.5),
  boxShadow: theme.shadows[1],
}));
