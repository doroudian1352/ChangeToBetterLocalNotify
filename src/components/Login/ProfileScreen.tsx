// screens/ProfileScreen.tsx
import { useEffect, useState } from "react";
import { Box, Typography, Button } from "@mui/material";
import { getUserProfile, clearUserProfile } from "../../operations/utils/storage";
import { useNavigate } from "react-router-dom";

const ProfileScreen = () => {
  const [profile, setProfile] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadProfile = async () => {
      const user = await getUserProfile();
      setProfile(user);
    };
    loadProfile();
  }, []);

  const handleLogout = async () => {
    await clearUserProfile();
    navigate("/login");
  };

  if (!profile) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ p: 2 }}>
      <Typography>User ID: {profile.userId}</Typography>
      <Typography>Name: {profile.name}</Typography>
      <Typography>Email: {profile.email}</Typography>
      <Button variant="contained" onClick={handleLogout}>
        Logout
      </Button>
    </Box>
  );
};

export default ProfileScreen;
