import React, { useState, useEffect, useCallback } from 'react'
import {
  Container,
  Box,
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
  Autocomplete,
  TextField,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Tooltip,
  Collapse,
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import Header from '../components/Header'
import BackButton from '../components/BackButton'
import { api, getCountryFlag } from '../services/api'

const ALL_COLUMNS = [
  { key: 'tag', label: 'Tag', unit: null, defaultOn: true },
  { key: 'project', label: 'Project', unit: null, defaultOn: true },
  { key: 'model', label: 'Model', unit: null, defaultOn: false },
  {
    key: 'min_bearing_clearance',
    label: 'Min Bearing Clearance',
    unit: 'µm',
    defaultOn: true,
  },
  {
    key: 'mean_bearing_clearance',
    label: 'Mean Bearing Clearance',
    unit: 'µm',
    defaultOn: false,
  },
  {
    key: 'max_bearing_clearance',
    label: 'Max Bearing Clearance',
    unit: 'µm',
    defaultOn: true,
  },
  {
    key: 'min_pad_clearance',
    label: 'Min Pad Clearance',
    unit: 'µm',
    defaultOn: false,
  },
  {
    key: 'mean_pad_clearance',
    label: 'Mean Pad Clearance',
    unit: 'µm',
    defaultOn: false,
  },
  {
    key: 'max_pad_clearance',
    label: 'Max Pad Clearance',
    unit: 'µm',
    defaultOn: false,
  },
  {
    key: 'min_oil_temperature',
    label: 'Min Oil Temperature',
    unit: '°C',
    defaultOn: true,
  },
  {
    key: 'mean_oil_temperature',
    label: 'Mean Oil Temperature',
    unit: '°C',
    defaultOn: false,
  },
  {
    key: 'max_oil_temperature',
    label: 'Max Oil Temperature',
    unit: '°C',
    defaultOn: true,
  },
  {
    key: 'min_oil_pressure',
    label: 'Min Oil Pressure',
    unit: 'bar',
    defaultOn: false,
  },
  {
    key: 'mean_oil_pressure',
    label: 'Mean Oil Pressure',
    unit: 'bar',
    defaultOn: false,
  },
  {
    key: 'max_oil_pressure',
    label: 'Max Oil Pressure',
    unit: 'bar',
    defaultOn: false,
  },
  {
    key: 'min_oil_flow',
    label: 'Min Oil Flow',
    unit: 'l/min',
    defaultOn: false,
  },
  {
    key: 'mean_oil_flow',
    label: 'Mean Oil Flow',
    unit: 'l/min',
    defaultOn: false,
  },
  {
    key: 'max_oil_flow',
    label: 'Max Oil Flow',
    unit: 'l/min',
    defaultOn: false,
  },
  {
    key: 'lateral_analysis_unbalance',
    label: 'Lateral Analysis Unbalance',
    unit: 'g·mm',
    defaultOn: true,
  },
  {
    key: 'api_unbalance',
    label: 'API Unbalance',
    unit: 'g·mm',
    defaultOn: false,
  },
  {
    key: 'maximum_continuous_speed',
    label: 'Maximum Continuous Speed',
    unit: 'rpm',
    defaultOn: false,
  },
  {
    key: 'min_critical_speed',
    label: 'Min Critical Speed',
    unit: 'rpm',
    defaultOn: true,
  },
  {
    key: 'mean_critical_speed',
    label: 'Mean Critical Speed',
    unit: 'rpm',
    defaultOn: false,
  },
  {
    key: 'max_critical_speed',
    label: 'Max Critical Speed',
    unit: 'rpm',
    defaultOn: true,
  },
  {
    key: 'de_model_critical_speed',
    label: 'DE Model Critical Speed',
    unit: 'rpm',
    defaultOn: false,
  },
  {
    key: 'nde_model_critical_speed',
    label: 'NDE Model Critical Speed',
    unit: 'rpm',
    defaultOn: false,
  },
  {
    key: 'de_current_bearing_clearance',
    label: 'DE Current Bearing Clearance',
    unit: 'µm',
    defaultOn: true,
  },
  {
    key: 'nde_current_bearing_clearance',
    label: 'NDE Current Bearing Clearance',
    unit: 'µm',
    defaultOn: true,
  },
  {
    key: 'de_current_pad_clearance',
    label: 'DE Current Pad Clearance',
    unit: 'µm',
    defaultOn: false,
  },
  {
    key: 'nde_current_pad_clearance',
    label: 'NDE Current Pad Clearance',
    unit: 'µm',
    defaultOn: false,
  },
  {
    key: 'oil_inlet_temperature',
    label: 'Oil Inlet Temperature',
    unit: '°C',
    defaultOn: false,
  },
  {
    key: 'oil_inlet_pressure',
    label: 'Oil Inlet Pressure',
    unit: 'bar',
    defaultOn: false,
  },
  {
    key: 'de_oil_inlet_flow',
    label: 'DE Oil Inlet Flow',
    unit: 'l/min',
    defaultOn: false,
  },
  {
    key: 'nde_oil_inlet_flow',
    label: 'NDE Oil Inlet Flow',
    unit: 'l/min',
    defaultOn: false,
  },
  { key: 'tag_de_x', label: 'Tag DE-X', unit: null, defaultOn: false },
  { key: 'tag_de_y', label: 'Tag DE-Y', unit: null, defaultOn: false },
  { key: 'tag_nde_x', label: 'Tag NDE-X', unit: null, defaultOn: false },
  { key: 'tag_nde_y', label: 'Tag NDE-Y', unit: null, defaultOn: false },
  {
    key: 'test_unbalance',
    label: 'Test Unbalance',
    unit: 'g·mm',
    defaultOn: false,
  },
  {
    key: 'de_critical_speed',
    label: 'DE Critical Speed',
    unit: 'rpm',
    defaultOn: false,
  },
  {
    key: 'nde_critical_speed',
    label: 'NDE Critical Speed',
    unit: 'rpm',
    defaultOn: false,
  },
  { key: 'rotation', label: 'Rotation', unit: null, defaultOn: false },
  { key: 'country', label: 'Country', unit: null, defaultOn: true },
  { key: 'flag', label: 'Flag', unit: null, defaultOn: true },
  { key: 'test_approval', label: 'Approval', unit: null, defaultOn: true },
  { key: 'comments', label: 'Comments', unit: null, defaultOn: true },
]

const DEFAULT_VISIBLE = ALL_COLUMNS.filter((c) => c.defaultOn).map((c) => c.key)

const ApprovalCell = ({ value }) => {
  if (value === 'approved')
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <CheckCircleIcon sx={{ color: '#4CAF50', fontSize: 18 }} />
        <Typography
          variant="body2"
          sx={{ color: '#4CAF50', fontWeight: 'bold' }}
        >
          Approved
        </Typography>
      </Box>
    )
  if (value === 'rejected')
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <CancelIcon sx={{ color: '#F44336', fontSize: 18 }} />
        <Typography
          variant="body2"
          sx={{ color: '#F44336', fontWeight: 'bold' }}
        >
          Rejected
        </Typography>
      </Box>
    )
  return (
    <Typography variant="body2" color="textSecondary">
      —
    </Typography>
  )
}

const SearchTestData = () => {
  const [searchTag, setSearchTag] = useState('')
  const [searchProject, setSearchProject] = useState('')
  const [allTags, setAllTags] = useState([])
  const [allProjects, setAllProjects] = useState([])
  const [filteredTags, setFilteredTags] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [tableData, setTableData] = useState([])
  const [loading, setLoading] = useState(false)
  const [flags, setFlags] = useState({})
  const [visibleCols, setVisibleCols] = useState(DEFAULT_VISIBLE)
  const [colPanelOpen, setColPanelOpen] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [tags, projects] = await Promise.all([
          api.getTags(),
          api.getProjects(),
        ])
        setAllTags(tags || [])
        setAllProjects(projects || [])
        setFilteredTags(tags || [])
        setFilteredProjects(projects || [])
      } catch (e) {
        console.error(e)
      }
    }
    load()
  }, [])

  const handleTagChange = useCallback(
    async (val) => {
      setSearchTag(val)
      if (val) {
        try {
          setFilteredProjects((await api.getProjectsByTag(val)) || [])
        } catch {
          setFilteredProjects(allProjects)
        }
      } else {
        setFilteredProjects(allProjects)
      }
    },
    [allProjects],
  )

  const handleProjectChange = useCallback(
    async (val) => {
      setSearchProject(val)
      if (val) {
        try {
          setFilteredTags((await api.getTagsByProject(val)) || [])
        } catch {
          setFilteredTags(allTags)
        }
      } else {
        setFilteredTags(allTags)
      }
    },
    [allTags],
  )

  const loadFlags = useCallback(
    async (data) => {
      const unique = [
        ...new Set(data.map((r) => r.country).filter((c) => c && !flags[c])),
      ]
      const results = await Promise.all(
        unique.map(async (c) => ({ country: c, url: await getCountryFlag(c) })),
      )
      const newFlags = {}
      results.forEach(({ country, url }) => {
        if (url) newFlags[country] = url
      })
      setFlags((prev) => ({ ...prev, ...newFlags }))
    },
    [flags],
  )

  const handleSearchAll = async () => {
    setLoading(true)
    try {
      const data = await api.getAllUnbalanceReponseTests()
      const arr = Array.isArray(data) ? data : []
      setTableData(arr)
      await loadFlags(arr)
    } catch (e) {
      console.error(e)
      setTableData([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchTag && !searchProject) {
      alert('Please enter at least a Tag or Project to search.')
      return
    }
    setLoading(true)
    try {
      const data = await api.getURTFiltered(searchTag, searchProject)
      const arr = Array.isArray(data) ? data : [data]
      setTableData(arr)
      await loadFlags(arr)
    } catch (e) {
      console.error(e)
      setTableData([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (tag, project) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return
    try {
      await api.deleteTestData(tag, project)
      setTableData((prev) =>
        prev.filter((r) => !(r.tag === tag && r.project === project)),
      )
    } catch {
      alert('Failed to delete record.')
    }
  }

  const toggleColumn = (key) => {
    setVisibleCols((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    )
  }

  const visibleDefs = ALL_COLUMNS.filter((c) => visibleCols.includes(c.key))

  const renderCell = (row, col) => {
    const val = row[col.key]
    if (col.key === 'flag') {
      const url = flags[row.country]
      return url ? (
        <img
          src={url}
          alt={row.country}
          style={{ width: 30, height: 20, borderRadius: 3, objectFit: 'cover' }}
        />
      ) : (
        <span>🏳️</span>
      )
    }
    if (col.key === 'test_approval') return <ApprovalCell value={val} />
    if (val === null || val === undefined || val === '')
      return (
        <Typography variant="body2" color="textSecondary">
          —
        </Typography>
      )
    return <Typography variant="body2">{val ?? '—'}</Typography>
  }

  return (
    <>
      <Box sx={{ mt: 17 }}>
        <Header pageTitle="Search Test General Data" />
        <Container maxWidth="xl" sx={{ py: 3 }}>
          {/* ── Search row ────────────────────────────────────────────── */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="body1"
                  sx={{ minWidth: 45, flexShrink: 0 }}
                >
                  Tag:
                </Typography>
                <Autocomplete
                  freeSolo
                  fullWidth
                  options={filteredTags}
                  value={searchTag}
                  onInputChange={(_, val) => handleTagChange(val)}
                  onChange={(_, val) => handleTagChange(val || '')}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      sx={{ maxWidth: 260 }}
                    />
                  )}
                />
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="body1"
                  sx={{ minWidth: 60, flexShrink: 0 }}
                >
                  Project:
                </Typography>
                <Autocomplete
                  freeSolo
                  fullWidth
                  options={filteredProjects}
                  value={searchProject}
                  onInputChange={(_, val) => handleProjectChange(val)}
                  onChange={(_, val) => handleProjectChange(val || '')}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      sx={{ maxWidth: 260 }}
                    />
                  )}
                />
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  onClick={handleSearchAll}
                  disabled={loading}
                  sx={{
                    backgroundColor: '#3F51B5',
                    '&:hover': { backgroundColor: '#1a237e' },
                    minWidth: 90,
                    maxWidth: 110,
                    height: 40,
                  }}
                >
                  List All
                </Button>
                <Button
                  variant="contained"
                  onClick={handleSearch}
                  disabled={loading}
                  sx={{
                    backgroundColor: '#9370DB',
                    '&:hover': { backgroundColor: '#DDA0DD' },
                    minWidth: 90,
                    maxWidth: 110,
                    height: 40,
                  }}
                >
                  Search
                </Button>
              </Box>
            </Grid>
          </Grid>

          {/* ── Column selector ────────────────────────────────────────── */}
          <Box sx={{ mb: 2 }}>
            <Button
              size="small"
              variant="outlined"
              onClick={() => setColPanelOpen((p) => !p)}
              endIcon={colPanelOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              sx={{ mb: 1 }}
            >
              Choose Columns
            </Button>
            <Collapse in={colPanelOpen}>
              <Paper sx={{ p: 2, border: '1px solid #e0e0e0' }}>
                <FormGroup row sx={{ flexWrap: 'wrap' }}>
                  {ALL_COLUMNS.map((col) => (
                    <FormControlLabel
                      key={col.key}
                      control={
                        <Checkbox
                          size="small"
                          checked={visibleCols.includes(col.key)}
                          onChange={() => toggleColumn(col.key)}
                        />
                      }
                      label={
                        <Typography variant="caption">
                          {col.label},
                          {col.unit && (
                            <Typography
                              component="span"
                              variant="caption"
                              sx={{ ml: 0.5, color: '#555' }}
                            >
                              {'(' + col.unit + ')'}
                            </Typography>
                          )}
                        </Typography>
                      }
                      sx={{ width: { xs: '50%', sm: '33%', md: '25%' }, mr: 0 }}
                    />
                  ))}
                </FormGroup>
              </Paper>
            </Collapse>
          </Box>

          {/* ── Results table ─────────────────────────────────────────── */}
          {tableData.length > 0 && (
            <TableContainer
              component={Paper}
              sx={{ maxHeight: 600, overflowX: 'auto' }}
            >
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    {visibleDefs.map((col) => (
                      <TableCell
                        key={col.key}
                        sx={{
                          backgroundColor: '#cdb58e',
                          fontWeight: 'bold',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {col.label}
                        {col.unit && (
                          <Typography
                            component="span"
                            variant="caption"
                            sx={{ ml: 0.5, color: '#555' }}
                          >
                            {'(' + col.unit + ')'}
                          </Typography>
                        )}
                      </TableCell>
                    ))}
                    <TableCell sx={{ backgroundColor: '#cdb58e' }}>
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/126/126468.png"
                        width="15"
                        height="15"
                        alt="delete"
                      />
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tableData.map((row, idx) => (
                    <TableRow
                      key={idx}
                      hover
                      sx={{
                        '&:nth-of-type(odd)': { backgroundColor: '#eee' },
                        '&:hover': { backgroundColor: '#c8c7c7' },
                      }}
                    >
                      {visibleDefs.map((col) => (
                        <TableCell key={col.key} sx={{ whiteSpace: 'nowrap' }}>
                          {renderCell(row, col)}
                        </TableCell>
                      ))}
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(row.tag, row.project)}
                          sx={{ '&:hover': { color: '#f44336' } }}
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
              <Typography color="textSecondary">
                No data found. Use the search buttons above to load data.
              </Typography>
            </Box>
          )}
          {loading && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography>Loading...</Typography>
            </Box>
          )}
        </Container>
      </Box>
      <BackButton />
    </>
  )
}

export default SearchTestData
