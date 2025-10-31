import * as React from "react";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

export default function HeroSection({user,onTrackClick}) {
  return (
    <React.Fragment>
      <CssBaseline />
      <Box
        sx={{
          width: "100vw", // force full viewport width
          height: "38rem",
          overflowX: "hidden",
          overflowY: "hidden",
          position: "relative",
          left: "50%",
          right: "50%",
          marginLeft: "-50vw", // remove container padding alignment issues
          marginRight: "-50vw",
          backgroundImage:
            "url('https://plus.unsplash.com/premium_photo-1664302152991-d013ff125f3f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8YnVzfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=1000')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
        }}
      >
        {/* Dark overlay */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
        />

        {/* Content inside */}
        <Container
          maxWidth="md"
          sx={{
            position: "relative",
            zIndex: 1,
            textAlign: "center",
            px: { xs: 2, sm: 4 },
          }}
        >
          <Typography
            variant="h2"
            fontWeight="bold"
            gutterBottom
            sx={{
              fontSize: { xs: "2.2rem", sm: "3rem", md: "3.5rem" },
            }}
          >
            NAGAR&nbsp;YATRA
          </Typography>
          <Typography
            variant="h5"
            sx={{
              mb: 4,
              fontSize: { xs: "1rem", sm: "1.25rem" },
            }}
          >
            Real-time city bus tracking made simple and fast.
          </Typography>
          {user ? <Button
            variant="contained"
            onClick={onTrackClick}
            size="large"
            sx={{
              backgroundColor: "#1976d2",
              fontWeight: "bold",
              "&:hover": { backgroundColor: "#115293" },
            }}
          >
            Track Bus
          </Button>: ""}
          
        </Container>
      </Box>
    </React.Fragment>
  );
}
