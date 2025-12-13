import React from 'react';
import { Container, Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const StartPage = () => {
  const navigate = useNavigate();

  return (
    <>
    <Box sx={{ mt: 17 }}>
      <Header pageTitle="Start Page" />
        <Container maxWidth="sm">
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '70vh',
              gap: 5,
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, width: '80%' }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/save')}
                sx={{ 
                  py: 2,
                  backgroundColor: '#3F51B5',
                  '&:hover': { backgroundColor: ' #1a237e' }
                }}
              >
                Save Test General Data
              </Button>

              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/search')}
                sx={{ 
                  py: 2,
                  backgroundColor: '#3F51B5',
                  '&:hover': { backgroundColor: ' #1a237e' }
                }}
              >
                Search Test General Data
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default StartPage;



