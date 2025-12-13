import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import theme from './theme';
import StartPage from './pages/StartPage';
import SaveTestData from './pages/SaveTestData';
import SearchTestData from './pages/SearchTestData';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<StartPage />} />
          <Route path="/save" element={<SaveTestData />} />
          <Route path="/search" element={<SearchTestData />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;

