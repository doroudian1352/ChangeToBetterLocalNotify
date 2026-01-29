import { styled } from "@mui/material/styles";
import { Box, DialogContent, Grid, Typography } from "@mui/material";

export const GridItem = styled(Grid)({
  flexBasis: "100%",
  "@media (min-width: 900px)": {
    flexBasis: "33.33%",
  },
});

export const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: theme.spacing(3),
}));

export const DialogTitleBox = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.divider}`,
  backgroundColor: "#f5f5f5",
}));

export const DialogFooter = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-around",
  padding: theme.spacing(2),
  borderTop: `1px solid ${theme.palette.divider}`,
  backgroundColor: "#fafafa",
}));
export const Container = styled(Box)({
  border: "2px solid orange",
  backgroundColor: "white",
  padding: 16,
  borderRadius: 8,
  marginBottom: 16,
});
export const BoxContainer = styled(Box)({
  border: "2px solid orange",
  backgroundColor: "white",
  padding: 16,
  borderRadius: 8,
  marginBottom: 16,
});
export const Title = styled(Typography)({
  color: "orange",
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 8,
});

export const Description = styled(Typography)({
  color: "black",
  fontSize: 14,
});
