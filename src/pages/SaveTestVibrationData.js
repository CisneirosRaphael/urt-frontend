import React, { useState, useEffect, useCallback } from 'react'
import {
  Container,
  Box,
  Button,
  Grid,
  Typography,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Alert,
  CircularProgress,
  Autocomplete,
  TextField,
} from '@mui/material'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import Header from '../components/Header'
import BackButton from '../components/BackButton'
import { api } from '../services/api'

const AMPLITUDE_UNITS = ['µm', 'mm', 'mil']
const PHASE_UNITS = ['°', 'rad']
const ROTATION_OPTIONS = ['counterclockwise', 'clockwise']

const SaveTestVibrationData = () => {
  const [tag, setTag] = useState('')
  const [project, setProject] = useState('')

  const [allTags, setAllTags] = useState([])
  const [allProjects, setAllProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])

  const [amplitudeUnit, setAmplitudeUnit] = useState('µm')
  const [phaseUnit, setPhaseUnit] = useState('°')
  const [rotation, setRotation] = useState('counterclockwise')

  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  // Load tags and projects on mount
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const [tagsData, projectsData] = await Promise.all([
          api.getTags(),
          api.getProjects(),
        ])
        setAllTags(tagsData || [])
        setAllProjects(projectsData || [])
        setFilteredProjects(projectsData || [])
      } catch {
        setMessage({ type: 'error', text: 'Failed to load tags and projects.' })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // When tag changes, filter projects and load rotation from DB
  const handleTagChange = useCallback(
    async (val) => {
      setTag(val)
      setProject('')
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

  // When project changes, load rotation from existing URT record
  const handleProjectChange = useCallback(
    async (val) => {
      setProject(val)
      if (tag && val) {
        try {
          const data = await api.getUnbalanceResponseTest(tag, val)
          if (data && data.rotation) {
            setRotation(data.rotation)
          } else {
            setRotation('counterclockwise')
          }
        } catch {
          setRotation('counterclockwise')
        }
      } else {
        setRotation('counterclockwise')
      }
    },
    [tag],
  )

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setMessage({ type: 'error', text: 'Only CSV files are allowed.' })
      setSelectedFile(null)
      return
    }
    setSelectedFile(file)
    setMessage({ type: '', text: '' })
  }

  const handleSubmit = async () => {
    if (!tag) {
      setMessage({ type: 'error', text: 'Please select a Tag.' })
      return
    }
    if (!project) {
      setMessage({ type: 'error', text: 'Please select a Project.' })
      return
    }
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'Please select a CSV file.' })
      return
    }

    // Check if data already exists for this tag+project
    try {
      const existing1x = await api.checkVibrationDataExists(tag, project)
      if (existing1x) {
        const confirmed = window.confirm(
          'The new .csv will overwrite the existing database records for this Tag and Project. Do you still confirm it?',
        )
        if (!confirmed) return
      }
    } catch {
      // No existing data — proceed
    }

    try {
      setLoading(true)
      const response = await api.uploadVibrationData(
        tag,
        project,
        selectedFile,
        amplitudeUnit,
        phaseUnit,
      )
      setMessage({
        type: 'success',
        text:
          'Vibration data successfully saved! ' +
          response.records_processed +
          ' records processed.',
      })
      setSelectedFile(null)
      const fileInput = document.getElementById('file-input')
      if (fileInput) fileInput.value = ''
    } catch (e) {
      setMessage({
        type: 'error',
        text: e.message || 'Failed to upload vibration data.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Box sx={{ mt: 17 }}>
        <Header pageTitle="Save Test Vibration Data" />
        <Container maxWidth="md" sx={{ py: 6 }}>
          {message.text && (
            <Alert
              severity={message.type}
              sx={{ mb: 3 }}
              onClose={() => setMessage({ type: '', text: '' })}
            >
              {message.text}
            </Alert>
          )}

          {/* ── Tag and Project ────────────────────────────────────────── */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body1" sx={{ minWidth: 55 }}>
                  Tag:
                </Typography>
                <Autocomplete
                  freeSolo
                  options={allTags}
                  value={tag}
                  onInputChange={(_, val) => handleTagChange(val)}
                  onChange={(_, val) => handleTagChange(val || '')}
                  disabled={loading}
                  renderInput={(params) => (
                    <TextField {...params} size="small" sx={{ width: 240 }} />
                  )}
                />
              </Box>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body1" sx={{ minWidth: 65 }}>
                  Project:
                </Typography>
                <Autocomplete
                  freeSolo
                  options={filteredProjects}
                  value={project}
                  onInputChange={(_, val) => handleProjectChange(val)}
                  onChange={(_, val) => handleProjectChange(val || '')}
                  disabled={loading}
                  renderInput={(params) => (
                    <TextField {...params} size="small" sx={{ width: 240 }} />
                  )}
                />
              </Box>
            </Grid>
          </Grid>

          {/* ── Units and Rotation ────────────────────────────────────── */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 100 }}>
                  Amplitude unit:
                </Typography>
                <Select
                  value={amplitudeUnit}
                  onChange={(e) => setAmplitudeUnit(e.target.value)}
                  size="small"
                  disabled={loading}
                  sx={{ minWidth: 80 }}
                >
                  {AMPLITUDE_UNITS.map((u) => (
                    <MenuItem key={u} value={u}>
                      {u}
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 80 }}>
                  Phase unit:
                </Typography>
                <Select
                  value={phaseUnit}
                  onChange={(e) => setPhaseUnit(e.target.value)}
                  size="small"
                  disabled={loading}
                  sx={{ minWidth: 80 }}
                >
                  {PHASE_UNITS.map((u) => (
                    <MenuItem key={u} value={u}>
                      {u}
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 75 }}>
                  Rotation:
                </Typography>
                <Select
                  value={rotation}
                  onChange={(e) => setRotation(e.target.value)}
                  size="small"
                  disabled={loading}
                  sx={{ minWidth: 160 }}
                >
                  {ROTATION_OPTIONS.map((r) => (
                    <MenuItem key={r} value={r}>
                      {r}
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </Grid>
          </Grid>

          {/* ── CSV info box ──────────────────────────────────────────── */}
          <Box
            sx={{
              mb: 3,
              p: 2,
              backgroundColor: '#f0f4ff',
              borderRadius: 2,
              border: '1px solid #c5cae9',
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
              Expected CSV format:
            </Typography>
            <Typography variant="body2" color="textSecondary">
              The .csv file must contain: speed, 4 channels (DE and NDE, x and
              y) with 1x amplitude and 1x phase.
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
              The channels names must be the same as the ones saved in the
              database.
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
              The .csv file must be similar to an export file from an ADRE
              software.
            </Typography>
          </Box>

          {/* ── File upload area ──────────────────────────────────────── */}
          <Box
            sx={{
              border: '2px dashed #3F51B5',
              borderRadius: '8px',
              padding: '32px',
              textAlign: 'center',
              backgroundColor: '#f5f5f5',
              mb: 4,
            }}
          >
            <input
              id="file-input"
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
              disabled={loading}
            />
            <CloudUploadIcon sx={{ fontSize: 48, color: '#3F51B5', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              {selectedFile ? selectedFile.name : 'No file selected'}
            </Typography>
            <Button
              variant="contained"
              startIcon={<CloudUploadIcon />}
              onClick={() => document.getElementById('file-input').click()}
              disabled={loading}
              sx={{
                backgroundColor: '#3F51B5',
                '&:hover': { backgroundColor: '#1a237e' },
              }}
            >
              {loading ? <CircularProgress size={24} /> : 'Browse'}
            </Button>
          </Box>

          {/* ── Save button ───────────────────────────────────────────── */}
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading}
              sx={{
                py: 1.5,
                px: 6,
                backgroundColor: '#4CAF50',
                '&:hover': { backgroundColor: '#388E3C' },
              }}
            >
              {loading ? <CircularProgress size={24} /> : 'Save'}
            </Button>
          </Box>
        </Container>
      </Box>
      <BackButton />
    </>
  )
}

export default SaveTestVibrationData
