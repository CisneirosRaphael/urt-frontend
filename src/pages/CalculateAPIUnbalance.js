import React, { useState, useEffect, useCallback } from 'react'
import {
  Container,
  Box,
  Button,
  Grid,
  Typography,
  MenuItem,
  Select,
  TextField,
  Alert,
  CircularProgress,
  Autocomplete,
  Paper,
  Divider,
} from '@mui/material'
import Header from '../components/Header'
import BackButton from '../components/BackButton'
import { api } from '../services/api'

const WEIGHT_UNITS = ['kg', 'g', 'lb', 'oz']
const UNBALANCE_UNITS = ['g·mm', 'kg·m', 'g·m', 'kg·mm']
const SPEED_UNITS = ['rpm', 'rad/s', 'Hz']

const UnitSelect = ({ value, options, onChange, disabled, width = 90 }) => (
  <Select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    size="small"
    disabled={disabled}
    sx={{ width, minWidth: width, fontSize: '0.8rem' }}
  >
    {options.map((u) => (
      <MenuItem key={u} value={u} sx={{ fontSize: '0.8rem' }}>
        {u}
      </MenuItem>
    ))}
  </Select>
)

const CalculateAPIUnbalance = () => {
  const [tag, setTag] = useState('')
  const [project, setProject] = useState('')

  const [allTags, setAllTags] = useState([])
  const [allProjects, setAllProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])

  const [couplingWeight, setCouplingWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState('kg')
  const [apiUnbalanceUnit, setApiUnbalanceUnit] = useState('g·mm')
  const [maxContinuousSpeed, setMaxContinuousSpeed] = useState('')
  const [maxContinuousSpeedUnit, setMaxContinuousSpeedUnit] = useState('rpm')

  const [result, setResult] = useState(null)
  const [urtData, setUrtData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  // Load tags and projects on mount
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const [tags, projects] = await Promise.all([
          api.getTags(),
          api.getProjects(),
        ])
        setAllTags(tags || [])
        setAllProjects(projects || [])
        setFilteredProjects(projects || [])
      } catch {
        setMessage({ type: 'error', text: 'Failed to load tags and projects.' })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Filter projects when tag changes
  const handleTagChange = useCallback(
    async (val) => {
      setTag(val)
      setProject('')
      setUrtData(null)
      setResult(null)
      if (val) {
        try {
          const projects = await api.getProjectsByTag(val)
          setFilteredProjects(projects || [])
        } catch {
          setFilteredProjects(allProjects)
        }
      } else {
        setFilteredProjects(allProjects)
      }
    },
    [allProjects],
  )

  // Load URT data when project is selected
  const handleProjectChange = useCallback(
    async (val) => {
      setProject(val)
      setResult(null)
      if (tag && val) {
        try {
          const data = await api.getUnbalanceResponseTest(tag, val)
          if (data && data.tag) {
            setUrtData(data)
            // Pre-fill coupling weight if already saved
            if (data.coupling_half_weight != null) {
              setCouplingWeight(String(data.coupling_half_weight))
            }
            if (data.max_continuous_speed != null) {
              setMaxContinuousSpeed(String(data.max_continuous_speed))
            }
          }
        } catch {
          setUrtData(null)
        }
      } else {
        setUrtData(null)
      }
    },
    [tag],
  )

  const handleCalculate = async () => {
    if (!tag) {
      setMessage({ type: 'error', text: 'Please select a Tag.' })
      return
    }
    if (!project) {
      setMessage({ type: 'error', text: 'Please select a Project.' })
      return
    }
    if (!couplingWeight || isNaN(parseFloat(couplingWeight))) {
      setMessage({
        type: 'error',
        text: 'Please enter a valid Coupling Half Weight.',
      })
      return
    }
    if (!maxContinuousSpeed || isNaN(parseFloat(maxContinuousSpeed))) {
      setMessage({
        type: 'error',
        text: 'Please enter a valid Maximum Continuous Speed.',
      })
      return
    }

    try {
      setLoading(true)
      setMessage({ type: '', text: '' })

      const res = await api.calculateAPIUnbalance(
        tag,
        project,
        parseFloat(couplingWeight),
        weightUnit,
        apiUnbalanceUnit,
        parseFloat(maxContinuousSpeed),
        maxContinuousSpeedUnit,
      )

      setResult(res)
      setMessage({
        type: 'success',
        text: 'API Unbalance calculated and saved successfully.',
      })

      const updated = await api.getUnbalanceResponseTest(tag, project)
      setUrtData(updated)
    } catch (e) {
      setMessage({ type: 'error', text: e.message || 'Failed to calculate.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Box sx={{ mt: 17 }}>
        <Header pageTitle="Calculate API Unbalance" />
        <Container maxWidth="sm" sx={{ py: 6 }}>
          {message.text && (
            <Alert
              severity={message.type}
              sx={{ mb: 3 }}
              onClose={() => setMessage({ type: '', text: '' })}
            >
              {message.text}
            </Alert>
          )}

          {/* ── Tag ─────────────────────────────────────────────────── */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant="body1" sx={{ minWidth: 60, flexShrink: 0 }}>
              Tag:
            </Typography>
            <Autocomplete
              freeSolo
              options={allTags}
              value={tag}
              onInputChange={(_, val) => handleTagChange(val)}
              onChange={(_, val) => handleTagChange(val || '')}
              disabled={loading}
              sx={{ width: 280 }}
              renderInput={(params) => <TextField {...params} size="small" />}
            />
          </Box>

          {/* ── Project ─────────────────────────────────────────────── */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <Typography variant="body1" sx={{ minWidth: 60, flexShrink: 0 }}>
              Project:
            </Typography>
            <Autocomplete
              freeSolo
              options={filteredProjects}
              value={project}
              onInputChange={(_, val) => handleProjectChange(val)}
              onChange={(_, val) => handleProjectChange(val || '')}
              disabled={loading}
              sx={{ width: 280 }}
              renderInput={(params) => <TextField {...params} size="small" />}
            />
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* ── Coupling Half Weight ─────────────────────────────────── */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant="body2" sx={{ minWidth: 180, flexShrink: 0 }}>
              Coupling half weight:
            </Typography>
            <TextField
              size="small"
              value={couplingWeight}
              onChange={(e) => setCouplingWeight(e.target.value)}
              disabled={loading}
              inputProps={{ inputMode: 'decimal' }}
              sx={{ width: 130 }}
            />
            <UnitSelect
              value={weightUnit}
              options={WEIGHT_UNITS}
              onChange={setWeightUnit}
              disabled={loading}
              width={80}
            />
          </Box>

          {/* Maximum Continuous Speed */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant="body2" sx={{ minWidth: 180, flexShrink: 0 }}>
              Maximum Continuous Speed:
            </Typography>
            <TextField
              size="small"
              value={maxContinuousSpeed}
              onChange={(e) => setMaxContinuousSpeed(e.target.value)}
              disabled={loading}
              inputProps={{ inputMode: 'decimal' }}
              sx={{ width: 130 }}
            />
            <UnitSelect
              value={maxContinuousSpeedUnit}
              options={SPEED_UNITS}
              onChange={setMaxContinuousSpeedUnit}
              disabled={loading}
              width={80}
            />
          </Box>

          {/* ── API Unbalance Unit ───────────────────────────────────── */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <Typography variant="body2" sx={{ minWidth: 180, flexShrink: 0 }}>
              API unbalance unit:
            </Typography>
            <UnitSelect
              value={apiUnbalanceUnit}
              options={UNBALANCE_UNITS}
              onChange={setApiUnbalanceUnit}
              disabled={loading}
              width={100}
            />

            {/* Calculate button — same row as unit */}
            <Button
              variant="contained"
              onClick={handleCalculate}
              disabled={loading}
              sx={{
                ml: 2,
                backgroundColor: '#E91E63',
                '&:hover': { backgroundColor: '#B71C1C' },
                minWidth: 120,
                fontWeight: 'bold',
              }}
            >
              {loading ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                'Calculate'
              )}
            </Button>
          </Box>

          {/* ── Result ──────────────────────────────────────────────── */}
          {result && (
            <Paper
              elevation={3}
              sx={{
                p: 3,
                mt: 2,
                backgroundColor: '#f9fbe7',
                border: '1px solid #cddc39',
                borderRadius: 2,
              }}
            >
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 'bold', mb: 2, color: '#33691e' }}
              >
                Result
              </Typography>

              <Grid container spacing={1}>
                <Grid item xs={8}>
                  <Typography variant="body2" color="textSecondary">
                    Coupling Half Weight (stored in kg):
                  </Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {result.coupling_half_weight.toFixed(4)} kg
                  </Typography>
                </Grid>

                <Grid item xs={8}>
                  <Typography variant="body2" color="textSecondary">
                    API Unbalance (standard g·mm):
                  </Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {result.api_unbalance_gmm.toFixed(4)} g·mm
                  </Typography>
                </Grid>

                <Grid item xs={8}>
                  <Typography variant="body2" color="textSecondary">
                    {'API Unbalance (' + result.api_unbalance_unit + '):'}
                  </Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 'bold', color: '#1565c0' }}
                  >
                    {result.api_unbalance_display.toFixed(4)}{' '}
                    {result.api_unbalance_unit}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />
              <Typography variant="caption" color="textSecondary">
                Formula: API Unbalance (g·mm) = Coupling Half Weight (g) × 0.1
                (mm)
              </Typography>
            </Paper>
          )}

          {/* ── Saved URT data summary ───────────────────────────────── */}
          {urtData &&
            (urtData.coupling_half_weight != null ||
              urtData.api_unbalance != null) && (
              <Paper
                elevation={1}
                sx={{
                  p: 2,
                  mt: 3,
                  backgroundColor: '#f5f5f5',
                  border: '1px solid #e0e0e0',
                  borderRadius: 2,
                }}
              >
                <Typography
                  variant="caption"
                  color="textSecondary"
                  sx={{ fontWeight: 'bold' }}
                >
                  Saved in database:
                </Typography>
                <Grid container spacing={1} sx={{ mt: 0.5 }}>
                  {urtData.coupling_half_weight != null && (
                    <>
                      <Grid item xs={8}>
                        <Typography variant="caption" color="textSecondary">
                          Coupling Half Weight:
                        </Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption">
                          {urtData.coupling_half_weight} kg
                        </Typography>
                      </Grid>
                    </>
                  )}
                  {urtData.api_unbalance != null && (
                    <>
                      <Grid item xs={8}>
                        <Typography variant="caption" color="textSecondary">
                          API Unbalance:
                        </Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption">
                          {urtData.api_unbalance} g·mm
                        </Typography>
                      </Grid>
                    </>
                  )}
                </Grid>
              </Paper>
            )}
        </Container>
      </Box>
      <BackButton />
    </>
  )
}

export default CalculateAPIUnbalance
