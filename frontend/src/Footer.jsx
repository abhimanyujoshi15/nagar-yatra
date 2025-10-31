import * as React from 'react';
import Box from '@mui/material/Box';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import "./Footer.css";
import XIcon from '@mui/icons-material/X';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';

export default function SimpleBottomNavigation() {
  const [value, setValue] = React.useState(0);

  return (
    <Box  sx={{
        width: "100%",           // Full width
        position: "fixed",       // Stick to bottom
        bottom: 0,
        left: 0,
        zIndex: 1000,            // Stay on top of other elements
        boxShadow: "0 -1px 5px rgba(0,0,0,0.1)",
      }} >
      <BottomNavigation
        showLabels
        value={value}
        onChange={(event, newValue) => {
          setValue(newValue);
        }}
        className="mainbox"
      >
        <BottomNavigationAction icon={<XIcon></XIcon>}/>
        <BottomNavigationAction icon={<FacebookIcon color="primary"></FacebookIcon>} />
        <BottomNavigationAction icon={<InstagramIcon color="primary"></InstagramIcon>} />
      </BottomNavigation>
    </Box>
  );
}