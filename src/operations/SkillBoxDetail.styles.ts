import { Grid, Card, CardContent, Typography, colors } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Theme } from "@mui/material/styles";

export const GridItem = styled(Grid)({
  flexBasis: "100%",
  "@media (min-width: 900px)": {
    flexBasis: "33.33%",
  },
});

export const StyledCard = styled(Card)(({ theme }) => ({
  height: "100%",
  display: "flex",
  flexDirection: "column",
  transition: "transform 0.2s ease-in-out",
  "&:hover": {
    transform: "scale(1.02)",
    boxShadow: theme.shadows[4],
  },
}));

export const StyledCardContent = styled(CardContent)(({ theme }) => ({
  flexGrow: 1,
  padding: theme.spacing(2),
}));

export const TitleTypography = styled(Typography)(({ theme }) => ({
  color: theme.palette.primary.main,
  fontWeight: 600,
  marginBottom: theme.spacing(2),
}));

export const Container = styled("div")({
  color: colors.orange[500],
  fontWeight: 600,
  marginBottom: 16,
});
