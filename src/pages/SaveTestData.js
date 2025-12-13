// SaveTestData.js
import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  TextField,
  Button,
  Grid,
  Typography,
  Tooltip,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
} from '@mui/material';
import Header from '../components/Header';
import BackButton from '../components/BackButton';
import { api, checkPk } from '../services/api';

const SaveTestData = () => {
  const [formData, setFormData] = useState({
    tag: '',
    project: '',
    model: '',
    clearance_de: '',
    clearance_nde: '',
    unbalance: '',
    oil_temperature: '',
    tag_de_x: '',
    tag_de_y: '',
    tag_nde_x: '',
    tag_nde_y: '',
    country: '',
  });

  const [countries, setCountries] = useState([]); // hold country list

  useEffect(() => {
    // Fetch countries from API on mount
    fetch('https://restcountries.com/v3.1/all?fields=name')
      .then(res => res.json())
      .then(data => {
        const countryNames = data
          .map(c => c.name?.common)
          .filter(Boolean)
          .sort();
        setCountries(countryNames);
      })
      .catch(err => {
        console.error('Error fetching countries:', err);
      });
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearForm = () => {
    setFormData({
      tag: '',
      project: '',
      model: '',
      clearance_de: '',
      clearance_nde: '',
      unbalance: '',
      oil_temperature: '',
      tag_de_x: '',
      tag_de_y: '',
      tag_nde_x: '',
      tag_nde_y: '',
      country: '',
    });
  };

  const createFormData = (data) => {
    const formDataObj = new FormData();

    Object.keys(data).forEach(key => {
      if (data[key] !== '') {
        formDataObj.append(key, data[key]);
      }
    });

    return formDataObj;
  };

  const handleAdd = async () => {
    try {
      const processedData = {
        tag: formData.tag.toUpperCase(),
        project: formData.project.toUpperCase(),
        model: formData.model.toUpperCase(),
        clearance_de: formData.clearance_de.toUpperCase(),
        clearance_nde: formData.clearance_nde.toUpperCase(),
        unbalance: formData.unbalance.toUpperCase(),
        oil_temperature: formData.oil_temperature.toUpperCase(),
        tag_de_x: formData.tag_de_x.toUpperCase(),
        tag_de_y: formData.tag_de_y.toUpperCase(),
        tag_nde_x: formData.tag_nde_x.toUpperCase(),
        tag_nde_y: formData.tag_nde_y.toUpperCase(),
        country: formData.country.charAt(0).toUpperCase() + formData.country.slice(1).toLowerCase(),
      };

      const pkRepeat = await checkPk(processedData.tag, processedData.project);

      if (pkRepeat > 0) {
        alert("The pair Tag and Project already exist in the database!");
        return;
      } else if (processedData.tag === '') {
        alert("Write a Tag number!");
        return;
      } else if (processedData.project === '') {
        alert("Write the Project name!");
        return;
      } else if (processedData.model === '') {
        alert("Write the Model!");
        return;
      } else if (!isNaN(+processedData.tag) || !isNaN(+processedData.project) || !isNaN(+processedData.model)) {
        alert("Tag, Project and Model must not be numbers!");
        return;
      } else if (isNaN(processedData.clearance_de) || isNaN(processedData.clearance_nde) || 
                 isNaN(processedData.unbalance) || isNaN(processedData.oil_temperature)) {
        alert("Clearances, Unbalance mass and oil Temperatures must be numbers!");
        return;
      } else if (!(isNaN(processedData.tag_de_x) && isNaN(processedData.tag_de_y) &&
                   isNaN(processedData.tag_nde_x) && isNaN(processedData.tag_nde_y))) {
        alert("Tags for DE-x/y and NDE-x/y must not be numbers and must be filled in!");
        return;
      }

      const formDataToSend = createFormData(processedData);
      await api.addTestData(formDataToSend);

      alert("Unbalance Response Test added!");
      clearForm();

    } catch (error) {
      console.error('Error adding data:', error);
      alert("Failed to add data!");
    }
  };

  const handleUpdate = async () => {
    const processedData = {
      tag: formData.tag.toUpperCase(),
      project: formData.project.toUpperCase(),
      model: formData.model.toUpperCase(),
      clearance_de: formData.clearance_de.toUpperCase(),
      clearance_nde: formData.clearance_nde.toUpperCase(),
      unbalance: formData.unbalance.toUpperCase(),
      oil_temperature: formData.oil_temperature.toUpperCase(),
      tag_de_x: formData.tag_de_x.toUpperCase(),
      tag_de_y: formData.tag_de_y.toUpperCase(),
      tag_nde_x: formData.tag_nde_x.toUpperCase(),
      tag_nde_y: formData.tag_nde_y.toUpperCase(),
      country: formData.country.charAt(0).toUpperCase() + formData.country.slice(1).toLowerCase(),
    };

    if (processedData.tag === '' || processedData.project === '') {
      alert("Tag and Project are required for update!");
      return;
    }

    try {
      const formDataToSend = new FormData();

      if (processedData.model !== '') formDataToSend.append('model', processedData.model);
      if (processedData.clearance_de !== '') formDataToSend.append('clearance_de', processedData.clearance_de);
      if (processedData.clearance_nde !== '') formDataToSend.append('clearance_nde', processedData.clearance_nde);
      if (processedData.unbalance !== '') formDataToSend.append('unbalance', processedData.unbalance);
      if (processedData.oil_temperature !== '') formDataToSend.append('oil_temperature', processedData.oil_temperature);
      if (processedData.tag_de_x !== '') formDataToSend.append('tag_de_x', processedData.tag_de_x);
      if (processedData.tag_de_y !== '') formDataToSend.append('tag_de_y', processedData.tag_de_y);
      if (processedData.tag_nde_x !== '') formDataToSend.append('tag_nde_x', processedData.tag_nde_x);
      if (processedData.tag_nde_y !== '') formDataToSend.append('tag_nde_y', processedData.tag_nde_y);
      if (processedData.country !== '') formDataToSend.append('country', processedData.country);

      await api.updateTestData(processedData.tag, processedData.project, formDataToSend);

      alert("Update successful!");
      clearForm();

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <>
      <Box sx={{ mt: 17 }}>
        <Header pageTitle="Save Test General Data" />
        <Container maxWidth="xl" sx={{ py: 6 }}>
          <Box component="form" sx={{ flexGrow: 1 }}>
            <Grid 
              container 
              spacing={3}
              sx={{ justifyContent: "flex-start", alignItems: "baseline" }}
            >

              {/* Firs line: Tag, Project and buttons vertically aligned */}
              <Grid item xs={6} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="body1" sx={{ minWidth: '60px', textAlign: 'center' }}>
                    Tag:
                  </Typography>
                  <Tooltip title="Compressor Tag number">
                    <TextField
                      fullWidth
                      name="tag"
                      value={formData.tag}
                      onChange={handleInputChange}
                      required
                      sx={{ maxWidth: '240px' }}
                    />
                  </Tooltip>
                </Box>
              </Grid>

              <Grid item xs={6} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="body1" sx={{ minWidth: '70px', textAlign: 'center' }}>
                    Project:
                  </Typography>
                  <Tooltip title="Project name">
                    <TextField
                      fullWidth
                      name="project"
                      value={formData.project}
                      onChange={handleInputChange}
                      required
                      sx={{ maxWidth: '240px' }}
                    />
                  </Tooltip>
                </Box>
              </Grid>

              <Grid item xs={6} md={5.5}>
                <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    onClick={handleAdd}
                    sx={{ backgroundColor: '#3F51B5', '&:hover': { backgroundColor: ' #1a237e' }, minWidth: '80px', flex: '0 0 auto' }}
                  >
                    Add
                  </Button>

                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleUpdate}
                    sx={{ backgroundColor: '#9370DB', '&:hover': { backgroundColor: '#DDA0DD' }, minWidth: '100px', flex: '0 0 auto' }}
                  >
                    Update
                  </Button>
                </Box>
              </Grid>

              {/* Container with horizonal scroll bar for the three columns */}
              <Grid item xs={12} sx={{ mt: 3 }}>
                <Box sx={{ overflowX: 'auto', minWidth: '900px' }}>
                  <Grid container spacing={3} sx={{ minWidth: '900px' }}>

                    {/* First Column: Equipment and OEM Information */}
                    <Grid item xs={4} sm={3} minWidth={'400px'}>
                      <Box sx={{ mb: 3, minHeight: '80px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', textAlign: 'center', marginLeft: '25px' }}>
                          Equipment and
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', textAlign: 'center', marginLeft: '25px' }}>
                          OEM Information
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Typography variant="body1" sx={{ minWidth: '60px', textAlign: 'center' }}>
                          Model:
                        </Typography>
                        <Tooltip title="Compressor model">
                          <TextField
                            fullWidth
                            name="model"
                            value={formData.model}
                            onChange={handleInputChange}
                            sx={{ width: '240px' }}
                          />
                        </Tooltip>
                      </Box>

                      {/* Country dropdown using MUI Select */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="body1" sx={{ minWidth: '60px', textAlign: 'center' }}>
                          Country:
                        </Typography>
                        <Tooltip title="Country where the Test Bench is located">
                          <FormControl sx={{ width: '240px' }}>
                            <InputLabel id="country-label">Country</InputLabel>
                            <Select
                              labelId="country-label"
                              name="country"
                              value={formData.country}
                              label="Country"
                              onChange={handleInputChange}
                            >
                              {countries.map((country) => (
                                <MenuItem key={country} value={country}>
                                  {country}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Tooltip>
                      </Box>
                    </Grid>

                    {/* Second Column: Bearings and Test Parameters */}
                    <Grid item xs={4} sm={3} minWidth={'400px'}>
                      <Box sx={{ mb: 3, minHeight: '80px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', textAlign: 'center', marginLeft: '180px' }}>
                          Bearings and
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', textAlign: 'center', marginLeft: '180px' }}>
                          Test Parameters
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: -2, mb: 2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <Typography variant="body2" sx={{ minWidth: '180px', textAlign: 'flex-end' }}>
                            Bearing
                          </Typography>
                          <Typography variant="body2" sx={{ minWidth: '180px', textAlign: 'flex-end' }}>
                            clearance DE (μm):
                          </Typography>
                        </Box>
                        <Tooltip title="Bearing diametral Clearance - DE (μm)">
                          <TextField
                            fullWidth
                            name="clearance_de"
                            type="number"
                            value={formData.clearance_de}
                            onChange={handleInputChange}
                            sx={{ width: '240px' }}
                          />
                        </Tooltip>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: -2, mb: 2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <Typography variant="body2" sx={{ minWidth: '180px', textAlign: 'flex-end' }}>
                            Bearing 
                          </Typography>
                          <Typography variant="body2" sx={{ minWidth: '180px', textAlign: 'flex-end' }}>
                            Clearance NDE (μm):
                          </Typography>
                        </Box>
                        <Tooltip title="Bearing diametral Clearance - NDE (μm)">
                          <TextField
                            fullWidth
                            name="clearance_nde"
                            type="number"
                            value={formData.clearance_nde}
                            onChange={handleInputChange}
                            sx={{ width: '480px' }}
                          />
                        </Tooltip>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: -2, mb: 2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <Typography variant="body2" sx={{ minWidth: '180px', textAlign: 'flex-end' }}>
                            Oil inlet 
                          </Typography>
                          <Typography variant="body2" sx={{ minWidth: '180px', textAlign: 'flex-end' }}>
                            Temperature (°C):
                          </Typography>
                        </Box>
                        <Tooltip title="Oil inlet Temperature (°C)">
                          <TextField
                            fullWidth
                            name="oil_temperature"
                            type="number"
                            value={formData.oil_temperature}
                            onChange={handleInputChange}
                          />
                        </Tooltip>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: -2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <Typography variant="body2" sx={{ minWidth: '180px', textAlign: 'flex-end' }}>
                            Model Unbalance (g.mm):
                          </Typography>
                          <Typography variant="body2" sx={{ minWidth: '180px', textAlign: 'flex-end' }}>
                          </Typography>
                        </Box>
                        <Tooltip title="Unbalance mass (g.mm)">
                          <TextField
                            fullWidth
                            name="unbalance"
                            type="number"
                            value={formData.unbalance}
                            onChange={handleInputChange}
                          />
                        </Tooltip>
                      </Box>
                    </Grid>

                    {/* Third Column: Vibration probes */}
                    <Grid item xs={4} sm={3} minWidth={'400px'}>
                      <Box sx={{ mb: 3, minHeight: '80px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', textAlign: 'center', marginLeft: '90px' }}>
                          Vibration probes
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Typography variant="body2" sx={{ minWidth: '100px', textAlign: 'center' }}>
                          TAG - DE-x:
                        </Typography>
                        <Tooltip title="Tag - DE X-axis probe">
                          <TextField
                            fullWidth
                            name="tag_de_x"
                            value={formData.tag_de_x}
                            onChange={handleInputChange}
                          />
                        </Tooltip>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Typography variant="body2" sx={{ minWidth: '100px', textAlign: 'center' }}>
                          TAG - DE-y:
                        </Typography>
                        <Tooltip title="Tag - DE Y-axis probe">
                          <TextField
                            fullWidth
                            name="tag_de_y"
                            value={formData.tag_de_y}
                            onChange={handleInputChange}
                          />
                        </Tooltip>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Typography variant="body2" sx={{ minWidth: '100px', textAlign: 'center' }}>
                          TAG - NDE-x:
                        </Typography>
                        <Tooltip title="Tag - NDE X-axis probe">
                          <TextField
                            fullWidth
                            name="tag_nde_x"
                            value={formData.tag_nde_x}
                            onChange={handleInputChange}
                          />
                        </Tooltip>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="body2" sx={{ minWidth: '100px', textAlign: 'center' }}>
                          TAG - NDE-y:
                        </Typography>
                        <Tooltip title="Tag - NDE Y-axis probe">
                          <TextField
                            fullWidth
                            name="tag_nde_y"
                            value={formData.tag_nde_y}
                            onChange={handleInputChange}
                          />
                        </Tooltip>
                      </Box>
                    </Grid>

                  </Grid>
                </Box>
              </Grid>

            </Grid>
          </Box>
        </Container>
      </Box>

      <BackButton />
    </>
  );
};

export default SaveTestData;





