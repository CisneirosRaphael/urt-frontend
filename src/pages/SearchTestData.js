import React, { useState } from 'react';
import {
  Container,
  Box,
  TextField,
  Button,
  Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import Header from '../components/Header';
import BackButton from '../components/BackButton';
import { api, getCountryFlag } from '../services/api';

const SearchTestData = () => {
  const [searchParams, setSearchParams] = useState({
    tag: '',
    project: '',
  });

  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [flags, setFlags] = useState({});

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const loadFlags = async (data) => {
    const flagPromises = data.map(async (item) => {
      if (item.country && !flags[item.country]) {
        const flagUrl = await getCountryFlag(item.country);
        return { country: item.country, flagUrl };
      }
      return null;
    });

    const flagResults = await Promise.all(flagPromises);
    const newFlags = {};

    flagResults.forEach(result => {
      if (result) {
        newFlags[result.country] = result.flagUrl;
      }
    });

    setFlags(prev => ({ ...prev, ...newFlags }));
  };

  const handleSearchAll = async () => {
    setLoading(true);
    try {
      const data = await api.getAllUnbalanceReponseTests();
      setTableData(Array.isArray(data) ? data : []);
      await loadFlags(data);
    } catch (error) {
      console.error('Error:', error);
      setTableData([]);
    }
    setLoading(false);
  };

  const handleSearchSpecific = async () => {
    if (!searchParams.tag && !searchParams.project) {
      alert('Please enter at least Tag or Project to search');
      return;
    }

    setLoading(true);
    try {
      const data = await api.getUnbalanceResponseTest(searchParams.tag, searchParams.project);
      const resultArray = Array.isArray(data) ? data : [data];
      setTableData(resultArray);
      await loadFlags(resultArray);
    } catch (error) {
      console.error('Error:', error);
      setTableData([]);
    }
    setLoading(false);
  };

  const handleDelete = async (tag, project) => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.deleteTestData(tag, project);
        alert('Deleted!');

        // Remove from current table data
        setTableData(prev => prev.filter(item => 
          !(item.tag === tag && item.project === project)
        ));

      } catch (error) {
        console.error('Error:', error);
        alert('Failed to delete!');
      }
    }
  };

  const renderFlag = (country) => {
    const flagUrl = flags[country];

    if (flagUrl) {
      return (
        <img
          src={flagUrl}
          alt={`Flag of ${country}`}
          style={{
            width: '30px',
            height: '20px',
            borderRadius: '3px',
            objectFit: 'cover'
          }}
        />
      );
    } else {
      return <span>🏳️</span>;
    }
  };

  return (
    <>
      <Box sx={{ mt: 17 }}>
      <Header pageTitle="Search Test General Data" />
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Search Form */}
        <Box sx={{ mb: 4 }}>
          <Grid container spacing={2} alignItems="center">
              <Grid item xs={6} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body1" sx={{ minWidth: '60px', textAlign: 'center' }}>
                  Tag:
                </Typography>
                <TextField
                  fullWidth
                  name="tag"
                  value={searchParams.tag}
                  onChange={handleInputChange}
                  sx={{ 
                    // minWidth: '240px', 
                    maxWidth: '240px',
                    // width: '100%'
                  }}
                />
              </Box>
            </Grid>
              <Grid item xs={6} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body1" sx={{ minWidth: '70px', textAlign: 'center' }}>
                  Project:
                </Typography>
                <TextField
                  fullWidth
                  name="project"
                  value={searchParams.project}
                  onChange={handleInputChange}
                  sx={{ 
                      // minWidth: '240px', 
                      maxWidth: '240px',
                      // width: '100%'
                    }}
                />
              </Box>
            </Grid>
              <Grid item xs={6} md={5.5}>
              <Box sx={{ display: 'flex', 
                gap: 1 }}>
                <Button
                  variant="contained"
                  onClick={handleSearchAll}
                  disabled={loading}
                  fullWidth
                  sx={{ 
                    backgroundColor: '#3F51B5',
                    '&:hover': { backgroundColor: '#1a237e' },
                      maxWidth: '95px',
                      flex: '0 0 auto',
                      height: '49px'
                  }}
                >
                  List All
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleSearchSpecific}
                  disabled={loading}
                  fullWidth
                  sx={{ 
                      backgroundColor: '#9370DB',
                      color: 'white',
                      '&:hover': { backgroundColor: '#DDA0DD' },
                      maxWidth: '100px',
                      flex: '0 0 auto',
                      height: '49px'
                  }}
                >
                  Search Specific
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Results Table - Same structure as original HTML table */}
        {tableData.length > 0 && (
          <TableContainer component={Paper} sx={{ maxHeight: 600, overflowX: 'auto' }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>Tag</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>Project</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>Model</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>
                    Clearance-DE<br/>(μm)
                  </TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>
                    Clearance-NDE<br/>(μm)
                  </TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>
                    Unbalance<br/>(g.mm)
                  </TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>
                    Oil temp.<br/>(°C)
                  </TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>TAG-DE-X</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>TAG-DE-Y</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>TAG-NDE-X</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>TAG-NDE-Y</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>Country</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>Flag</TableCell>
                  <TableCell sx={{ backgroundColor: '#cdb58e', fontWeight: 'bold' }}>
                    <img src="https://cdn-icons-png.flaticon.com/512/126/126468.png" width="15px" height="15px" alt="delete" />
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tableData.map((row, index) => (
                  <TableRow 
                    key={index} 
                    hover
                    sx={{
                      '&:nth-of-type(odd)': { backgroundColor: '#eee' },
                      '&:hover': { backgroundColor: '#c8c7c7' }
                    }}
                  >
                    <TableCell>{row.tag || 'N/A'}</TableCell>
                    <TableCell>{row.project || 'N/A'}</TableCell>
                    <TableCell>{row.model || 'N/A'}</TableCell>
                    <TableCell>{row.clearance_de || 'N/A'}</TableCell>
                    <TableCell>{row.clearance_nde || 'N/A'}</TableCell>
                    <TableCell>{row.unbalance || 'N/A'}</TableCell>
                    <TableCell>{row.oil_temperature || 'N/A'}</TableCell>
                    <TableCell>{row.tag_de_x || 'N/A'}</TableCell>
                    <TableCell>{row.tag_de_y || 'N/A'}</TableCell>
                    <TableCell>{row.tag_nde_x || 'N/A'}</TableCell>
                    <TableCell>{row.tag_nde_y || 'N/A'}</TableCell>
                    <TableCell>{row.country || 'N/A'}</TableCell>
                    <TableCell>{renderFlag(row.country)}</TableCell>
                    <TableCell>
                      <IconButton
                        onClick={() => handleDelete(row.tag, row.project)}
                        size="small"
                        sx={{ 
                          color: '#000',
                          '&:hover': { color: '#f44336', fontWeight: 'bolder' }
                        }}
                      >
                        ×
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {tableData.length === 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              No data found. Use the search buttons above to load data.
            </Typography>
          </Box>
        )}

        {loading && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1">Loading...</Typography>
          </Box>
        )}
      </Container>
      </Box>

      <BackButton />
    </>
  );
};

export default SearchTestData;

