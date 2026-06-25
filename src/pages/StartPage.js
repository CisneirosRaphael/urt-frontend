import React from 'react'
import { Container, Box, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'

const StartPage = () => {
  const navigate = useNavigate()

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
              gap: 4,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                width: '80%',
              }}
            >
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/save')}
                sx={{
                  py: 2,
                  backgroundColor: '#3F51B5',
                  '&:hover': { backgroundColor: '#1a237e' },
                }}
              >
                Save Test General Data
              </Button>

              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/calculate-api-unbalance')}
                sx={{
                  py: 2,
                  backgroundColor: '#E91E63',
                  '&:hover': { backgroundColor: '#B71C1C' },
                }}
              >
                Calculate API Unbalance
              </Button>

              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/search')}
                sx={{
                  py: 2,
                  backgroundColor: '#3F51B5',
                  '&:hover': { backgroundColor: '#1a237e' },
                }}
              >
                Search Test General Data
              </Button>

              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/save-vibration')}
                sx={{
                  py: 2,
                  backgroundColor: '#FF6F00',
                  '&:hover': { backgroundColor: '#E65100' },
                }}
              >
                Save Test Vibration Data
              </Button>

              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/analyse')}
                sx={{
                  py: 2,
                  backgroundColor: '#2E7D32',
                  '&:hover': { backgroundColor: '#1B5E20' },
                }}
              >
                Analyse URT
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </>
  )
}

export default StartPage

