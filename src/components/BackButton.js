import React from 'react';
import { Fab, Typography, Box } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';

const BackButton = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/');
  };

  return (
    <Fab
      variant="extended"
      onClick={handleBack}
      sx={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        backgroundColor: '#f5f5f5',
        '&:hover': {
          backgroundColor: '#e0e0e0',
        },
      }}
    >
      <Typography sx={{ mr: 1 }}>Back</Typography>
      <ArrowBackIcon />
    </Fab>
  );
};

export default BackButton;
