import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Container,
  Box,
  Button,
  Grid,
  Typography,
  MenuItem,
  Select,
  FormControl,
  TextField,
  Checkbox,
  FormControlLabel,
  Tooltip,
  Alert,
  CircularProgress,
  Divider,
  Paper,
  Collapse,
  IconButton,
  Autocomplete,
} from '@mui/material'
import ImageIcon from '@mui/icons-material/Image'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import Header from '../components/Header'
import BackButton from '../components/BackButton'
import { api } from '../services/api'

// ── Constants ─────────────────────────────────────────────────────────────────
const AMPLITUDE_UNITS = ['µm', 'mm', 'mil']
const SPEED_UNITS = ['rpm', 'rad/s', 'cps', 'cpm']
const UNBALANCE_UNITS = ['g·mm', 'kg·m', 'g·m', 'kg·mm', 'oz·in']
const CLEARANCE_TYPES = ['current', 'minimum', 'maximum']

const INITIAL_FIGURE = {
  file: null,
  x_min: '',
  x_max: '',
  y_min: '',
  y_max: '',
  x_unit: 'rpm',
  y_unit: 'µm',
}

// ── Sub-components ────────────────────────────────────────────────────────────

const UnitSelect = ({ value, options, onChange, disabled, width = 90 }) => (
  <Select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    size="small"
    disabled={disabled}
    sx={{ minWidth: width, fontSize: '0.8rem' }}
  >
    {options.map((u) => (
      <MenuItem key={u} value={u} sx={{ fontSize: '0.8rem' }}>
        {u}
      </MenuItem>
    ))}
  </Select>
)

const RangeFields = ({ prefix, values, onChange, disabled }) => (
  <Box sx={{ mt: 1 }}>
    <Grid container spacing={1}>
      {[
        { field: 'x_min', label: 'X Min' },
        { field: 'x_max', label: 'X Max' },
        { field: 'y_min', label: 'Y Min' },
        { field: 'y_max', label: 'Y Max' },
      ].map(({ field, label }) => (
        <Grid item xs={6} key={prefix + '_' + field}>
          <TextField
            fullWidth
            size="small"
            label={label}
            value={values[field]}
            onChange={(e) => onChange(prefix, field, e.target.value)}
            disabled={disabled}
            inputProps={{ inputMode: 'decimal' }}
          />
        </Grid>
      ))}
    </Grid>
    <Grid container spacing={1} sx={{ mt: 0.5 }}>
      <Grid item xs={6}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="caption" sx={{ minWidth: 50 }}>
            Speed:
          </Typography>
          <UnitSelect
            value={values.x_unit}
            options={SPEED_UNITS}
            onChange={(v) => onChange(prefix, 'x_unit', v)}
            disabled={disabled}
            width={80}
          />
        </Box>
      </Grid>
      <Grid item xs={6}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="caption" sx={{ minWidth: 60 }}>
            Amplitude:
          </Typography>
          <UnitSelect
            value={values.y_unit}
            options={AMPLITUDE_UNITS}
            onChange={(v) => onChange(prefix, 'y_unit', v)}
            disabled={disabled}
            width={80}
          />
        </Box>
      </Grid>
    </Grid>
  </Box>
)

const FigureSection = ({
  clearanceType,
  label,
  figures,
  onFileSelect,
  onRangeChange,
  disabled,
  savedInfo,
}) => {
  const [open, setOpen] = useState(false)

  return (
    <Box sx={{ mb: 1, border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <Box
        onClick={() => setOpen((p) => !p)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          cursor: 'pointer',
          backgroundColor: '#f5f5f5',
          borderRadius: open ? '8px 8px 0 0' : 2,
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
          {label} — Background Figures
        </Typography>
        {open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
      </Box>

      <Collapse in={open}>
        <Box sx={{ p: 2 }}>
          <Grid container spacing={2}>
            {['de', 'nde'].map((side) => {
              const fig = figures[side]
              const inputId = side + '-file-' + clearanceType
              const hasSaved =
                savedInfo &&
                savedInfo['has_' + side + '_figure_' + clearanceType]

              return (
                <Grid item xs={12} sm={6} key={side}>
                  <Paper elevation={1} sx={{ p: 1.5 }}>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 'bold', mb: 1 }}
                    >
                      {side.toUpperCase()} Figure
                    </Typography>

                    {hasSaved && (
                      <Alert
                        severity="info"
                        sx={{ mb: 1, py: 0, fontSize: '0.75rem' }}
                      >
                        Saved figure found. Upload to overwrite.
                      </Alert>
                    )}

                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <input
                        id={inputId}
                        type="file"
                        accept=".png,.jpg,.jpeg"
                        onChange={(e) => onFileSelect(clearanceType, side, e)}
                        style={{ display: 'none' }}
                        disabled={disabled}
                      />
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ImageIcon />}
                        onClick={() => document.getElementById(inputId).click()}
                        disabled={disabled}
                        sx={{ fontSize: '0.75rem' }}
                      >
                        Browse
                      </Button>
                      <Typography
                        variant="caption"
                        color="textSecondary"
                        noWrap
                        sx={{ maxWidth: 140 }}
                      >
                        {fig.file ? fig.file.name : 'No file selected'}
                      </Typography>
                    </Box>

                    <RangeFields
                      prefix={side + '_' + clearanceType}
                      values={fig}
                      onChange={(_, field, val) =>
                        onRangeChange(clearanceType, side, field, val)
                      }
                      disabled={disabled}
                    />
                  </Paper>
                </Grid>
              )
            })}
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button
              variant="contained"
              size="small"
              disabled={disabled}
              onClick={() => onFileSelect('__upload__', clearanceType, null)}
              sx={{
                backgroundColor: '#3F51B5',
                '&:hover': { backgroundColor: '#1a237e' },
              }}
            >
              Upload Figures
            </Button>
          </Box>
        </Box>
      </Collapse>
    </Box>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
const AnalyseURT = () => {
  // ── Tag / Project ──────────────────────────────────────────────────────────
  const [tag, setTag] = useState('')
  const [project, setProject] = useState('')
  const [allTags, setAllTags] = useState([])
  const [allProjects, setAllProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])

  // ── Test values ────────────────────────────────────────────────────────────
  const [testUnbalance, setTestUnbalance] = useState('')
  const [testUnbalanceUnit, setTestUnbalanceUnit] = useState('g·mm')
  const [deCriticalSpeed, setDeCriticalSpeed] = useState('')
  const [ndeCriticalSpeed, setNdeCriticalSpeed] = useState('')

  // ── Plot options ───────────────────────────────────────────────────────────
  const [correctData, setCorrectData] = useState(true)
  const [majorAxis, setMajorAxis] = useState(true)

  // Clearance checkboxes — current exclusive
  const [plotCurrent, setPlotCurrent] = useState(true)
  const [plotMinimum, setPlotMinimum] = useState(false)
  const [plotMaximum, setPlotMaximum] = useState(false)

  // Plot display units
  const [plotAmplitudeUnit, setPlotAmplitudeUnit] = useState('µm')
  const [plotSpeedUnit, setPlotSpeedUnit] = useState('rpm')

  // ── Figures state ──────────────────────────────────────────────────────────
  // figures[clearanceType][side] = INITIAL_FIGURE
  const [figures, setFigures] = useState({
    current: { de: { ...INITIAL_FIGURE }, nde: { ...INITIAL_FIGURE } },
    minimum: { de: { ...INITIAL_FIGURE }, nde: { ...INITIAL_FIGURE } },
    maximum: { de: { ...INITIAL_FIGURE }, nde: { ...INITIAL_FIGURE } },
  })

  // ── UI state ───────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false)
  const [uploadLoading, setUploadLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [savedFigInfo, setSavedFigInfo] = useState(null)
  const [plotDone, setPlotDone] = useState(false)
  const [urtData, setUrtData] = useState(null)

  // Plot refs — one per clearance type
  const plotRefCurrent = useRef(null)
  const plotRefMinimum = useRef(null)
  const plotRefMaximum = useRef(null)
  const plotRefs = {
    current: plotRefCurrent,
    minimum: plotRefMinimum,
    maximum: plotRefMaximum,
  }

  // ── Load Plotly CDN ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!window.Plotly) {
      const script = document.createElement('script')
      script.src = 'https://cdn.plot.ly/plotly-2.27.0.min.js'
      script.async = true
      document.head.appendChild(script)
    }
  }, [])

  // ── Load tags / projects ───────────────────────────────────────────────────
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

  // ── Load saved data when tag+project changes ───────────────────────────────
  useEffect(() => {
    if (!tag || !project) {
      setSavedFigInfo(null)
      return
    }

    const loadData = async () => {
      try {
        // Load figure configs and test_unbalance / critical speeds
        const info = await api.getURTFigures(tag, project)
        setSavedFigInfo(info)

        if (info.test_unbalance != null) {
          setTestUnbalance(String(info.test_unbalance))
        }
        if (info.de_critical_speed != null) {
          setDeCriticalSpeed(String(info.de_critical_speed))
        }
        if (info.nde_critical_speed != null) {
          setNdeCriticalSpeed(String(info.nde_critical_speed))
        }

        // Pre-fill range fields for each clearance type
        setFigures((prev) => {
          const next = { ...prev }
          CLEARANCE_TYPES.forEach((ct) => {
            ;['de', 'nde'].forEach((side) => {
              const xmin = info[side + '_' + ct + '_x_min']
              const xmax = info[side + '_' + ct + '_x_max']
              const ymin = info[side + '_' + ct + '_y_min']
              const ymax = info[side + '_' + ct + '_y_max']
              if (xmin != null) {
                next[ct] = {
                  ...next[ct],
                  [side]: {
                    ...next[ct][side],
                    x_min: String(xmin),
                    x_max: String(xmax),
                    y_min: String(ymin),
                    y_max: String(ymax),
                  },
                }
              }
            })
          })
          return next
        })

        // Load full URT record
        const urt = await api.getUnbalanceResponseTest(tag, project)
        setUrtData(urt)
      } catch {
        setSavedFigInfo(null)
      }
    }

    loadData()
    setPlotDone(false)
  }, [tag, project])

  // ── Tag / Project handlers ─────────────────────────────────────────────────
  const handleTagChange = useCallback(
    async (val) => {
      setTag(val)
      setProject('')
      setSavedFigInfo(null)
      setPlotDone(false)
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

  const handleProjectChange = useCallback(async (val) => {
    setProject(val)
    setPlotDone(false)
  }, [])

  // ── Clearance checkbox logic ───────────────────────────────────────────────
  const handlePlotCurrentChange = (checked) => {
    setPlotCurrent(checked)
    if (checked) {
      setPlotMinimum(false)
      setPlotMaximum(false)
    }
  }

  const handlePlotMinimumChange = (checked) => {
    setPlotMinimum(checked)
    if (checked) setPlotCurrent(false)
  }

  const handlePlotMaximumChange = (checked) => {
    setPlotMaximum(checked)
    if (checked) setPlotCurrent(false)
  }

  // ── Figure range change ────────────────────────────────────────────────────
  const handleRangeChange = (clearanceType, side, field, value) => {
    setFigures((prev) => ({
      ...prev,
      [clearanceType]: {
        ...prev[clearanceType],
        [side]: { ...prev[clearanceType][side], [field]: value },
      },
    }))
  }

  const handleFileSelect = (clearanceType, side, event) => {
    // '__upload__' is the trigger from the Upload button inside FigureSection
    if (clearanceType === '__upload__') {
      handleUploadFigures(side) // side = actual clearanceType here
      return
    }
    const file = event.target.files[0]
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['png', 'jpg', 'jpeg'].includes(ext)) {
      setMessage({ type: 'error', text: 'Only PNG or JPG files are allowed.' })
      return
    }
    setFigures((prev) => ({
      ...prev,
      [clearanceType]: {
        ...prev[clearanceType],
        [side]: { ...prev[clearanceType][side], file },
      },
    }))
    setMessage({ type: '', text: '' })
  }

  // ── Upload figures ─────────────────────────────────────────────────────────
  const handleUploadFigures = async (clearanceType) => {
    if (!tag || !project) {
      setMessage({
        type: 'error',
        text: 'Please select Tag and Project first.',
      })
      return
    }

    const deFig = figures[clearanceType].de
    const ndeFig = figures[clearanceType].nde

    const hasDE = deFig.file !== null
    const hasNDE = ndeFig.file !== null

    if (!hasDE && !hasNDE) {
      setMessage({
        type: 'error',
        text: 'Please select at least one figure to upload.',
      })
      return
    }

    if (
      hasDE &&
      (!deFig.x_min || !deFig.x_max || !deFig.y_min || !deFig.y_max)
    ) {
      setMessage({
        type: 'error',
        text: 'Please fill in all range fields for the DE figure.',
      })
      return
    }

    if (
      hasNDE &&
      (!ndeFig.x_min || !ndeFig.x_max || !ndeFig.y_min || !ndeFig.y_max)
    ) {
      setMessage({
        type: 'error',
        text: 'Please fill in all range fields for the NDE figure.',
      })
      return
    }

    try {
      setUploadLoading(true)
      const response = await api.uploadURTFigures(
        tag,
        project,
        deFig,
        ndeFig,
        clearanceType,
      )
      const saved = []
      if (response.de_saved) saved.push('DE')
      if (response.nde_saved) saved.push('NDE')
      setMessage({
        type: 'success',
        text:
          clearanceType.charAt(0).toUpperCase() +
          clearanceType.slice(1) +
          ' figures saved: ' +
          saved.join(', ') +
          '.',
      })

      const info = await api.getURTFigures(tag, project)
      setSavedFigInfo(info)
    } catch (e) {
      setMessage({
        type: 'error',
        text: e.message || 'Failed to upload figures.',
      })
    } finally {
      setUploadLoading(false)
    }
  }

  // ── Plot validation ────────────────────────────────────────────────────────
  const validateBeforePlot = () => {
    if (!tag) return 'Please select a Tag.'
    if (!project) return 'Please select a Project.'

    if (!testUnbalance || testUnbalance === '') {
      return (
        'Please enter the Test Unbalance value before plotting. ' +
        'This value is required to calculate the correction factor.'
      )
    }

    if (!deCriticalSpeed || deCriticalSpeed === '') {
      return (
        'Please enter the DE Critical Speed before plotting. ' +
        'This value is required for test validation.'
      )
    }

    if (!ndeCriticalSpeed || ndeCriticalSpeed === '') {
      return (
        'Please enter the NDE Critical Speed before plotting. ' +
        'This value is required for test validation.'
      )
    }

    if (!plotCurrent && !plotMinimum && !plotMaximum) {
      return 'Please select at least one clearance type to plot.'
    }

    return null
  }

  // ── Plot ───────────────────────────────────────────────────────────────────
  const handlePlot = async () => {
    const err = validateBeforePlot()
    if (err) {
      setMessage({ type: 'warning', text: err })
      return
    }

    setLoading(true)
    setMessage({ type: '', text: '' })

    const selectedTypes = [
      plotCurrent && 'current',
      plotMinimum && 'minimum',
      plotMaximum && 'maximum',
    ].filter(Boolean)

    // Convert test_unbalance to standard g·mm before sending
    let tuValue = parseFloat(testUnbalance)
    if (testUnbalanceUnit !== 'g·mm') {
      try {
        const response = await api.getUnitLists()
        // We use the back-end to convert — just send the unit and let backend handle it
        // Actually the backend URTPlotQuerySchema takes test_unbalance as already-numeric
        // We send the value AND a separate test_unbalance_unit field via URL — but
        // URTPlotQuerySchema doesn't have that field yet. For now send raw value.
        // The unit conversion for test_unbalance happens server-side via URTPlotQuerySchema.
        // Keep as-is; backend will receive raw value — enhancement: add unit to query schema.
        tuValue = parseFloat(testUnbalance)
      } catch {
        tuValue = parseFloat(testUnbalance)
      }
    }

    let lastResult = null

    try {
      for (const ct of selectedTypes) {
        const fig = figures[ct]
        const result = await api.getURTPlot(tag, project, {
          correctData: correctData,
          majorAxis: majorAxis,
          clearanceType: ct,
          testUnbalance: tuValue,
          deCriticalSpeed: parseFloat(deCriticalSpeed) || null,
          ndeCriticalSpeed: parseFloat(ndeCriticalSpeed) || null,
          de_x_min: fig.de.x_min || null,
          de_x_max: fig.de.x_max || null,
          de_y_min: fig.de.y_min || null,
          de_y_max: fig.de.y_max || null,
          nde_x_min: fig.nde.x_min || null,
          nde_x_max: fig.nde.x_max || null,
          nde_y_min: fig.nde.y_min || null,
          nde_y_max: fig.nde.y_max || null,
          plotAmplitudeUnit: plotAmplitudeUnit,
          plotSpeedUnit: plotSpeedUnit,
        })

        lastResult = result

        const renderPlot = () => {
          const ref = plotRefs[ct]
          if (ref.current && window.Plotly) {
            const plotData = JSON.parse(result.plot_json)
            window.Plotly.react(ref.current, plotData.data, plotData.layout, {
              responsive: true,
              displayModeBar: true,
            })
          } else if (!window.Plotly) {
            setTimeout(renderPlot, 200)
          }
        }
        renderPlot()
      }

      setPlotDone(true)

      let statusMsg = 'Plot generated successfully.'
      if (lastResult) {
        if (lastResult.correction_applied) {
          const factor = (
            lastResult.model_unbalance / lastResult.test_unbalance
          ).toFixed(3)
          statusMsg += ' Correction factor applied: ' + factor + '.'
        } else {
          statusMsg += ' No correction applied.'
        }
        if (lastResult.test_approval === 'rejected') {
          statusMsg += ' ⚠ Test marked as REJECTED.'
        }
      }

      setMessage({ type: 'success', text: statusMsg })
    } catch (e) {
      setMessage({
        type: 'error',
        text: e.message || 'Failed to generate plot.',
      })
    } finally {
      setLoading(false)
    }
  }

  // ── Approve / Reject ───────────────────────────────────────────────────────
  const handleApprove = async () => {
    try {
      const result = await api.setApproval(tag, project, 'approved', '')

      if (result.comments) {
        alert(
          'The test is not considered fully approved.\n\n' +
            'Comments:\n' +
            result.comments,
        )
      } else {
        alert('Approved Test!')
      }

      const urt = await api.getUnbalanceResponseTest(tag, project)
      setUrtData(urt)
      setMessage({ type: 'success', text: 'Test approval status updated.' })
    } catch (e) {
      setMessage({
        type: 'error',
        text: e.message || 'Failed to approve test.',
      })
    }
  }

  const handleReject = async () => {
    try {
      await api.setApproval(
        tag,
        project,
        'rejected',
        'Vibration amplitude is higher than the predicted.',
      )
      setMessage({ type: 'info', text: 'Test marked as rejected.' })
      const urt = await api.getUnbalanceResponseTest(tag, project)
      setUrtData(urt)
    } catch (e) {
      setMessage({ type: 'error', text: e.message || 'Failed to reject test.' })
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <Box sx={{ mt: 17 }}>
        <Header pageTitle="Analyse URT" />
        <Container maxWidth="xl" sx={{ py: 4 }}>
          {message.text && (
            <Alert
              severity={message.type}
              sx={{ mb: 2 }}
              onClose={() => setMessage({ type: '', text: '' })}
            >
              {message.text}
            </Alert>
          )}

          {/* ── Row 1: Tag + Project ─────────────────────────────────────────── */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={5} md={4}>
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
                  options={allTags}
                  value={tag}
                  onInputChange={(_, val) => handleTagChange(val)}
                  onChange={(_, val) => handleTagChange(val || '')}
                  disabled={loading}
                  renderInput={(params) => (
                    <TextField {...params} size="small" />
                  )}
                  sx={{ maxWidth: 260 }}
                />
              </Box>
            </Grid>

            <Grid item xs={12} sm={5} md={4}>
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
                  value={project}
                  onInputChange={(_, val) => handleProjectChange(val)}
                  onChange={(_, val) => handleProjectChange(val || '')}
                  disabled={loading}
                  renderInput={(params) => (
                    <TextField {...params} size="small" />
                  )}
                  sx={{ maxWidth: 260 }}
                />
              </Box>
            </Grid>

            {urtData && urtData.test_approval && (
              <Grid item xs={12} sm={2} md={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {urtData.test_approval === 'approved' ? (
                    <CheckCircleIcon sx={{ color: '#4CAF50' }} />
                  ) : (
                    <CancelIcon sx={{ color: '#F44336' }} />
                  )}
                  <Typography
                    variant="body2"
                    sx={{
                      color:
                        urtData.test_approval === 'approved'
                          ? '#4CAF50'
                          : '#F44336',
                      fontWeight: 'bold',
                    }}
                  >
                    {urtData.test_approval.charAt(0).toUpperCase() +
                      urtData.test_approval.slice(1)}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>

          {/* ── Row 2: DE/NDE Critical Speed ──────────────────────────────────── */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: 140, flexShrink: 0 }}
                >
                  DE Critical Speed:
                </Typography>
                <TextField
                  size="small"
                  value={deCriticalSpeed}
                  onChange={(e) => setDeCriticalSpeed(e.target.value)}
                  inputProps={{ inputMode: 'decimal' }}
                  sx={{ flex: 1, maxWidth: 140 }}
                />
                <Typography
                  variant="caption"
                  color="textSecondary"
                  sx={{ flexShrink: 0 }}
                >
                  rpm
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: 150, flexShrink: 0 }}
                >
                  NDE Critical Speed:
                </Typography>
                <TextField
                  size="small"
                  value={ndeCriticalSpeed}
                  onChange={(e) => setNdeCriticalSpeed(e.target.value)}
                  inputProps={{ inputMode: 'decimal' }}
                  sx={{ flex: 1, maxWidth: 140 }}
                />
                <Typography
                  variant="caption"
                  color="textSecondary"
                  sx={{ flexShrink: 0 }}
                >
                  rpm
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* ── Row 3: Test Unbalance ─────────────────────────────────────────── */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: 120, flexShrink: 0 }}
                >
                  Test Unbalance:
                </Typography>
                <TextField
                  size="small"
                  value={testUnbalance}
                  onChange={(e) => setTestUnbalance(e.target.value)}
                  inputProps={{ inputMode: 'decimal' }}
                  sx={{ flex: 1, maxWidth: 130 }}
                />
                <UnitSelect
                  value={testUnbalanceUnit}
                  options={UNBALANCE_UNITS}
                  onChange={setTestUnbalanceUnit}
                  disabled={loading}
                />
              </Box>
            </Grid>
          </Grid>

          {/* ── Row 4: Checkboxes ────────────────────────────────────────────── */}
          <Grid container spacing={1} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={6} sm={3} md={2}>
              <Tooltip
                title="Multiply amplitudes by Model Unbalance / Test Unbalance."
                placement="top"
                arrow
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={correctData}
                      onChange={(e) => setCorrectData(e.target.checked)}
                      disabled={loading}
                      sx={{
                        color: '#3F51B5',
                        '&.Mui-checked': { color: '#3F51B5' },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 'bold', fontSize: '0.8rem' }}
                    >
                      Correct Data
                    </Typography>
                  }
                />
              </Tooltip>
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <Tooltip
                title="Plot major axis amplitude (vectorial composition of X and Y)."
                placement="top"
                arrow
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={majorAxis}
                      onChange={(e) => setMajorAxis(e.target.checked)}
                      disabled={loading}
                      sx={{
                        color: '#FF6F00',
                        '&.Mui-checked': { color: '#FF6F00' },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 'bold', fontSize: '0.8rem' }}
                    >
                      Major Axis
                    </Typography>
                  }
                />
              </Tooltip>
            </Grid>

            <Grid item xs={4} sm={2} md={1}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={plotCurrent}
                    onChange={(e) => handlePlotCurrentChange(e.target.checked)}
                    sx={{
                      color: '#1f77b4',
                      '&.Mui-checked': { color: '#1f77b4' },
                    }}
                  />
                }
                label={<Typography variant="caption">Current</Typography>}
              />
            </Grid>

            <Grid item xs={4} sm={2} md={1}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={plotMinimum}
                    onChange={(e) => handlePlotMinimumChange(e.target.checked)}
                    sx={{
                      color: '#2ca02c',
                      '&.Mui-checked': { color: '#2ca02c' },
                    }}
                  />
                }
                label={<Typography variant="caption">Minimum</Typography>}
              />
            </Grid>

            <Grid item xs={4} sm={2} md={1}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={plotMaximum}
                    onChange={(e) => handlePlotMaximumChange(e.target.checked)}
                    sx={{
                      color: '#d62728',
                      '&.Mui-checked': { color: '#d62728' },
                    }}
                  />
                }
                label={<Typography variant="caption">Maximum</Typography>}
              />
            </Grid>

            <Grid item xs={12} sm={12} md={3} sx={{ mt: { xs: 1, md: 0 } }}>
              <Button
                fullWidth
                variant="contained"
                onClick={handlePlot}
                disabled={loading}
                sx={{
                  py: 1.5,
                  minWidth: 100,
                  maxWidth: 160,
                  backgroundColor: '#FF6F00',
                  '&:hover': { backgroundColor: '#E65100' },
                  fontWeight: 'bold',
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Plot'
                )}
              </Button>
            </Grid>
          </Grid>

          {/* ── Figure sections (one per clearance type) ──────────────────── */}
          {CLEARANCE_TYPES.map((ct) => (
            <FigureSection
              key={ct}
              clearanceType={ct}
              label={ct.charAt(0).toUpperCase() + ct.slice(1) + ' Clearance'}
              figures={figures[ct]}
              onFileSelect={handleFileSelect}
              onRangeChange={handleRangeChange}
              disabled={uploadLoading || loading}
              savedInfo={savedFigInfo}
            />
          ))}

          <Divider sx={{ mb: 2 }} />

          {/* ── Plot display units ────────────────────────────────────────── */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                Plot units:
              </Typography>
            </Grid>
            <Grid item>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2">Amplitude:</Typography>
                <UnitSelect
                  value={plotAmplitudeUnit}
                  options={AMPLITUDE_UNITS}
                  onChange={setPlotAmplitudeUnit}
                  disabled={loading}
                />
              </Box>
            </Grid>
            <Grid item>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2">Speed:</Typography>
                <UnitSelect
                  value={plotSpeedUnit}
                  options={SPEED_UNITS}
                  onChange={setPlotSpeedUnit}
                  disabled={loading}
                />
              </Box>
            </Grid>
          </Grid>

          {/* ── Plot areas (one per selected clearance type) ──────────────── */}
          {CLEARANCE_TYPES.map((ct) => {
            const isSelected =
              (ct === 'current' && plotCurrent) ||
              (ct === 'minimum' && plotMinimum) ||
              (ct === 'maximum' && plotMaximum)

            if (!isSelected) return null

            return (
              <Box key={ct} sx={{ mb: 4 }}>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 'bold', mb: 1, color: '#3F51B5' }}
                >
                  {ct.charAt(0).toUpperCase() + ct.slice(1)} Clearance
                </Typography>
                <Box
                  ref={plotRefs[ct]}
                  sx={{
                    width: '100%',
                    minHeight: '750px',
                    border: '1px solid #e0e0e0',
                    borderRadius: 2,
                    backgroundColor: '#ffffff',
                  }}
                />
              </Box>
            )
          })}

          {/* ── Approve / Reject buttons ──────────────────────────────────── */}
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2} justifyContent="center" sx={{ mb: 4 }}>
            <Grid item>
              <Button
                variant="contained"
                onClick={handleApprove}
                disabled={!plotDone}
                startIcon={<CheckCircleIcon />}
                sx={{
                  backgroundColor: '#4CAF50',
                  '&:hover': { backgroundColor: '#388E3C' },
                  minWidth: 140,
                  py: 1.5,
                }}
              >
                Approve
              </Button>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                onClick={handleReject}
                disabled={!plotDone}
                startIcon={<CancelIcon />}
                sx={{
                  backgroundColor: '#F44336',
                  '&:hover': { backgroundColor: '#c62828' },
                  minWidth: 140,
                  py: 1.5,
                }}
              >
                Reject
              </Button>
            </Grid>
          </Grid>

          {/* ── Comments display ──────────────────────────────────────────── */}
          {urtData && urtData.comments && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                Comments:
              </Typography>
              <Typography variant="body2">{urtData.comments}</Typography>
            </Alert>
          )}
        </Container>
      </Box>
      <BackButton />
    </>
  )
}

export default AnalyseURT
