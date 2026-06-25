import React from 'react'
import { AppBar, Toolbar, Typography, Box } from '@mui/material'

const Header = ({ pageTitle }) => {
  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: ' #E8E8E8',
          height: 200,
        }}
      >
        <Toolbar
          sx={{
            display: 'flex',
            alignItems: 'center',
            height: '100%',
            minHeight: 120,
            position: 'relative',
          }}
        >
          <Box
            component="img"
            src="/images/logo.png"
            alt="Logo"
            sx={{
              height: 100,
              position: 'absolute',
              left: 'calc(50% - 380px)',
            }}
          />
          <Typography
            variant="h4"
            component="div"
            sx={{
              color: '#1a237e',
              fontWeight: 'bold',
              width: '100%',
              textAlign: 'center',
            }}
          >
            URT - Unbalance Response Test
          </Typography>
        </Toolbar>
      </AppBar>
      <Toolbar sx={{ minHeight: 120 }} />
      <Box
        sx={{
          textAlign: 'center',
          py: 1,
          backgroundColor: '#f5f5f5',
          borderBottom: '1px solid #ddd',
        }}
      >
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{
            color: '#000000ff',
            fontWeight: 'bold',
          }}
        >
          {pageTitle}
        </Typography>
      </Box>
    </>
  )
}

export default Header
