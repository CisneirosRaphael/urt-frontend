import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import { CssBaseline } from '@mui/material'
import theme from './theme'
import StartPage from './pages/StartPage'
import SaveTestData from './pages/SaveTestData'
import SearchTestData from './pages/SearchTestData'
import SaveTestVibrationData from './pages/SaveTestVibrationData'
import AnalyseURT from './pages/AnalyseURT'
import CalculateAPIUnbalance from './pages/CalculateAPIUnbalance'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<StartPage />} />
          <Route path="/save" element={<SaveTestData />} />
          <Route
            path="/calculate-api-unbalance"
            element={<CalculateAPIUnbalance />}
          />
          <Route path="/search" element={<SearchTestData />} />
          <Route path="/save-vibration" element={<SaveTestVibrationData />} />
          <Route path="/analyse" element={<AnalyseURT />} />
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App
