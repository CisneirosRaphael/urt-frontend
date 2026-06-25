import React, { useState, useEffect, useCallback } from 'react'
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
  Autocomplete,
  Alert,
} from '@mui/material'
import Header from '../components/Header'
import BackButton from '../components/BackButton'
import { api } from '../services/api'

const PROBE_PLACEHOLDER = 'Probe Tag name saved on vibration analysis software'

const INITIAL_FORM = {
  tag: '',
  project: '',
  model: '',
  country: '',
  min_bearing_clearance: '',
  mean_bearing_clearance: '',
  max_bearing_clearance: '',
  min_pad_clearance: '',
  mean_pad_clearance: '',
  max_pad_clearance: '',
  min_oil_temperature: '',
  mean_oil_temperature: '',
  max_oil_temperature: '',
  min_oil_pressure: '',
  mean_oil_pressure: '',
  max_oil_pressure: '',
  min_oil_flow: '',
  mean_oil_flow: '',
  max_oil_flow: '',
  lateral_analysis_unbalance: '',
  min_critical_speed: '',
  mean_critical_speed: '',
  max_critical_speed: '',
  de_model_critical_speed: '',
  nde_model_critical_speed: '',
  de_current_bearing_clearance: '',
  nde_current_bearing_clearance: '',
  de_current_pad_clearance: '',
  nde_current_pad_clearance: '',
  oil_inlet_temperature: '',
  oil_inlet_pressure: '',
  de_oil_inlet_flow: '',
  nde_oil_inlet_flow: '',
  tag_de_x: '',
  tag_de_y: '',
  tag_nde_x: '',
  tag_nde_y: '',
}

const INITIAL_UNITS = {
  clearance: 'µm',
  pad_clearance: 'µm',
  temperature: '°C',
  pressure: 'bar',
  flow: 'l/min',
  unbalance: 'g·mm',
  speed: 'rpm',
}

const FIELD_UNIT_MAP = {
  min_bearing_clearance: 'clearance',
  mean_bearing_clearance: 'clearance',
  max_bearing_clearance: 'clearance',
  min_pad_clearance: 'pad_clearance',
  mean_pad_clearance: 'pad_clearance',
  max_pad_clearance: 'pad_clearance',
  min_oil_temperature: 'temperature',
  mean_oil_temperature: 'temperature',
  max_oil_temperature: 'temperature',
  min_oil_pressure: 'pressure',
  mean_oil_pressure: 'pressure',
  max_oil_pressure: 'pressure',
  min_oil_flow: 'flow',
  mean_oil_flow: 'flow',
  max_oil_flow: 'flow',
  lateral_analysis_unbalance: 'unbalance',
  min_critical_speed: 'speed',
  mean_critical_speed: 'speed',
  max_critical_speed: 'speed',
  de_model_critical_speed: 'speed',
  nde_model_critical_speed: 'speed',
  de_current_bearing_clearance: 'clearance',
  nde_current_bearing_clearance: 'clearance',
  de_current_pad_clearance: 'pad_clearance',
  nde_current_pad_clearance: 'pad_clearance',
  oil_inlet_temperature: 'temperature',
  oil_inlet_pressure: 'pressure',
  de_oil_inlet_flow: 'flow',
  nde_oil_inlet_flow: 'flow',
}

// Largura fixa da coluna de input + unidade
const COL_WIDTH = 280
const INPUT_WIDTH = 160
const UNIT_WIDTH = 76

const UnitSelect = ({ value, options, onChange, disabled }) => (
  <Select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    size="small"
    disabled={disabled}
    sx={{ width: UNIT_WIDTH, minWidth: UNIT_WIDTH, fontSize: '0.72rem' }}
  >
    {options.map((u) => (
      <MenuItem key={u} value={u} sx={{ fontSize: '0.72rem' }}>
        {u}
      </MenuItem>
    ))}
  </Select>
)

const FieldRow = ({
  label,
  name,
  value,
  onChange,
  required,
  unitValue,
  unitOptions,
  onUnitChange,
  tooltip,
  disabled,
}) => {
  const hasValue = value !== '' && value !== null && value !== undefined
  const isOptional = !required

  return (
    <Box sx={{ mb: 1.5, width: COL_WIDTH }}>
      <Tooltip title={tooltip || label} placement="left">
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mb: 0.3,
            color: isOptional && !hasValue ? '#bbb' : '#444',
            fontStyle: isOptional && !hasValue ? 'italic' : 'normal',
          }}
        >
          {label},{required ? ' *' : ''}
        </Typography>
      </Tooltip>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <TextField
          name={name}
          value={value}
          onChange={onChange}
          size="small"
          disabled={disabled}
          inputProps={{ inputMode: 'decimal' }}
          sx={{
            width:
              unitOptions && unitOptions.length > 0 ? INPUT_WIDTH : COL_WIDTH,
            '& .MuiInputBase-input': {
              color: isOptional && !hasValue ? '#bbb' : 'inherit',
              fontSize: '0.82rem',
            },
            '& .MuiOutlinedInput-root fieldset': {
              borderColor: isOptional && !hasValue ? '#ddd' : undefined,
            },
          }}
        />
        {unitOptions && unitOptions.length > 0 && (
          <UnitSelect
            value={unitValue}
            options={unitOptions}
            onChange={onUnitChange}
            disabled={disabled}
          />
        )}
      </Box>
    </Box>
  )
}

const SectionHeader = ({ title }) => (
  <Box
    sx={{
      mb: 1,
      mt: 2,
      pb: 0.5,
      borderBottom: '2px solid #3F51B5',
      width: COL_WIDTH,
    }}
  >
    <Typography
      variant="subtitle2"
      sx={{ fontWeight: 'bold', color: '#3F51B5' }}
    >
      {title}
    </Typography>
  </Box>
)

const SaveTestData = () => {
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [units, setUnits] = useState(INITIAL_UNITS)
  const [countries, setCountries] = useState([])
  const [allTags, setAllTags] = useState([])
  const [allProjects, setAllProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [unitLists, setUnitLists] = useState({
    length: ['µm', 'mm', 'm', 'in', 'mil'],
    temperature: ['°C', '°F', 'K'],
    pressure: ['bar', 'psi', 'Pa', 'MPa'],
    flow: ['l/min', 'l/s', 'gal/min'],
    unbalance: ['g·mm', 'kg·m', 'g·m', 'kg·mm'],
    speed: ['rpm', 'rad/s', 'Hz'],
  })
  const [message, setMessage] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [tags, projects, unitData] = await Promise.all([
          api.getTags(),
          api.getProjects(),
          api.getUnitLists(),
        ])
        setAllTags(tags || [])
        setAllProjects(projects || [])
        setFilteredProjects(projects || [])
        if (unitData) {
          setUnitLists((prev) => ({
            ...prev,
            length: unitData.length || prev.length,
            temperature: unitData.temperature || prev.temperature,
            pressure: unitData.pressure || prev.pressure,
            flow: unitData.flow || prev.flow,
            unbalance: unitData.unbalance || prev.unbalance,
            speed: unitData.speed || prev.speed,
          }))
        }
      } catch (e) {
        console.error('Error loading reference data:', e)
      }
    }

    fetch('https://restcountries.com/v3.1/all?fields=name')
      .then((r) => r.json())
      .then((d) =>
        setCountries(
          d
            .map((c) => c.name?.common)
            .filter(Boolean)
            .sort(),
        ),
      )
      .catch(console.error)

    load()
  }, [])

  const handleTagChange = useCallback(
    async (val) => {
      setFormData((prev) => ({ ...prev, tag: val, project: '' }))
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
      setFormData((prev) => ({ ...prev, project: val }))
      const tag = formData.tag
      if (tag && val) {
        try {
          const data = await api.getUnbalanceResponseTest(tag, val)
          if (data && data.tag) {
            const filled = { ...INITIAL_FORM }
            Object.keys(INITIAL_FORM).forEach((k) => {
              filled[k] = data[k] != null ? String(data[k]) : ''
            })
            setFormData(filled)
            setMessage({
              type: 'info',
              text: 'Existing record loaded. Use Update to modify.',
            })
          }
        } catch {
          /* no existing record */
        }
      }
    },
    [formData.tag],
  )

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleUnitChange = (category, value) => {
    setUnits((prev) => ({ ...prev, [category]: value }))
  }

  const clearForm = () => {
    setFormData(INITIAL_FORM)
    setUnits(INITIAL_UNITS)
    setFilteredProjects(allProjects)
    setMessage({ type: '', text: '' })
  }

  const validateForm = () => {
    const numericOnly = /^\d+(\.\d+)?\$/
    if (!formData.tag.trim()) return 'Tag is required.'
    if (!formData.project.trim()) return 'Project is required.'
    if (formData.lateral_analysis_unbalance === '')
      return 'Lateral Analysis Unbalance is required.'
    if (isNaN(Number(formData.lateral_analysis_unbalance)))
      return 'Lateral Analysis Unbalance must be a number.'
    if (
      !formData.tag_de_x.trim() ||
      !formData.tag_de_y.trim() ||
      !formData.tag_nde_x.trim() ||
      !formData.tag_nde_y.trim()
    )
      return 'All four probe tags (DE-X, DE-Y, NDE-X, NDE-Y) are required.'
    if (formData.model && numericOnly.test(formData.model.trim()))
      return 'The "Model" field must contain letters, not just numbers (e.g. "BCL-406").'
    if (formData.country && numericOnly.test(formData.country.trim()))
      return 'The "Country" field must be a country name, not just numbers (e.g. "Germany").'
    return null
  }

  const buildFormData = () => {
    const fd = new FormData()
    fd.append('tag', formData.tag.trim().toUpperCase())
    fd.append('project', formData.project.trim().toUpperCase())
    if (formData.model) fd.append('model', formData.model.trim().toUpperCase())
    if (formData.country) fd.append('country', formData.country.trim())
    ;['tag_de_x', 'tag_de_y', 'tag_nde_x', 'tag_nde_y'].forEach((f) => {
      if (formData[f]) fd.append(f, formData[f].trim().toUpperCase())
    })
    Object.keys(FIELD_UNIT_MAP).forEach((field) => {
      const val = formData[field]
      if (val === '' || val === null || val === undefined) return
      const normalized = String(val).replace(',', '.')
      if (isNaN(parseFloat(normalized))) return
      fd.append(field, normalized)
      const uCategory = FIELD_UNIT_MAP[field]
      if (uCategory && units[uCategory]) {
        fd.append(field + '_unit', units[uCategory])
      }
    })
    return fd
  }

  const handleAdd = async () => {
    const err = validateForm()
    if (err) {
      setMessage({ type: 'error', text: err })
      return
    }
    try {
      setLoading(true)
      await api.getUnbalanceResponseTest(
        formData.tag.trim().toUpperCase(),
        formData.project.trim().toUpperCase(),
      )
      setMessage({
        type: 'error',
        text: 'The pair Tag + Project already exists. Use Update instead.',
      })
      return
    } catch {
      /* 404 expected */
    }
    try {
      const result = await api.addTestData(buildFormData())
      let msg = 'Unbalance Response Test added successfully!'
      if (result._warnings && result._warnings.length > 0)
        msg +=
          ' Warning — test marked as REJECTED: ' + result._warnings.join(' ')
      setMessage({ type: result._warnings ? 'warning' : 'success', text: msg })
      clearForm()
    } catch (e) {
      setMessage({ type: 'error', text: e.message || 'Failed to add record.' })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    const numericOnly = /^\d+(\.\d+)?\$/
    if (formData.model && numericOnly.test(formData.model.trim())) {
      setMessage({
        type: 'error',
        text: 'The "Model" field must contain letters, not just numbers.',
      })
      return
    }
    if (!formData.tag.trim() || !formData.project.trim()) {
      setMessage({
        type: 'error',
        text: 'Tag and Project are required for update.',
      })
      return
    }
    try {
      setLoading(true)
      const result = await api.updateTestData(
        formData.tag.trim().toUpperCase(),
        formData.project.trim().toUpperCase(),
        buildFormData(),
      )
      let msg = 'Record updated successfully!'
      if (result._warnings && result._warnings.length > 0)
        msg +=
          ' Warning — test marked as REJECTED: ' + result._warnings.join(' ')
      setMessage({ type: result._warnings ? 'warning' : 'success', text: msg })
    } catch (e) {
      setMessage({
        type: 'error',
        text: e.message || 'Failed to update record.',
      })
    } finally {
      setLoading(false)
    }
  }

  const designRows = (fields) =>
    fields.map(([label, field, uCat]) => (
      <FieldRow
        key={field}
        label={label}
        name={field}
        value={formData[field]}
        onChange={handleInputChange}
        unitValue={units[uCat || FIELD_UNIT_MAP[field]]}
        unitOptions={
          (uCat || FIELD_UNIT_MAP[field]) === 'temperature'
            ? unitLists.temperature
            : (uCat || FIELD_UNIT_MAP[field]) === 'pressure'
              ? unitLists.pressure
              : (uCat || FIELD_UNIT_MAP[field]) === 'flow'
                ? unitLists.flow
                : (uCat || FIELD_UNIT_MAP[field]) === 'unbalance'
                  ? unitLists.unbalance
                  : (uCat || FIELD_UNIT_MAP[field]) === 'speed'
                    ? unitLists.speed
                    : unitLists.length
        }
        onUnitChange={(v) => handleUnitChange(uCat || FIELD_UNIT_MAP[field], v)}
        disabled={loading}
      />
    ))

  // Largura real de cada coluna = COL_WIDTH + padding
  const COL_MIN = COL_WIDTH + 32

  return (
    <>
      <Box sx={{ mt: 17 }}>
        <Header pageTitle="Save Test General Data" />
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

          {/* ── Row 1: Tag + Project + Buttons ──────────────────────────── */}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'center',
              mb: 2,
            }}
          >
            {/* Tag */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ minWidth: 45, flexShrink: 0 }}>
                Tag:
              </Typography>
              <Autocomplete
                freeSolo
                options={allTags}
                value={formData.tag}
                onInputChange={(_, val) => handleTagChange(val)}
                onChange={(_, val) => handleTagChange(val || '')}
                sx={{ width: 220 }}
                renderInput={(params) => <TextField {...params} size="small" />}
              />
            </Box>

            {/* Project */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ minWidth: 60, flexShrink: 0 }}>
                Project:
              </Typography>
              <Autocomplete
                freeSolo
                options={filteredProjects}
                value={formData.project}
                onInputChange={(_, val) => handleProjectChange(val)}
                onChange={(_, val) => handleProjectChange(val || '')}
                sx={{ width: 220 }}
                renderInput={(params) => <TextField {...params} size="small" />}
              />
            </Box>

            {/* Buttons */}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                onClick={handleAdd}
                disabled={loading}
                sx={{
                  backgroundColor: '#3F51B5',
                  '&:hover': { backgroundColor: '#1a237e' },
                  width: 90,
                }}
              >
                Add
              </Button>
              <Button
                variant="contained"
                onClick={handleUpdate}
                disabled={loading}
                sx={{
                  backgroundColor: '#9370DB',
                  '&:hover': { backgroundColor: '#DDA0DD' },
                  width: 100,
                }}
              >
                Update
              </Button>
              <Button
                variant="outlined"
                onClick={clearForm}
                disabled={loading}
                sx={{ color: '#F44336', borderColor: '#F44336', width: 90 }}
              >
                Clear
              </Button>
            </Box>
          </Box>

          {/* ── Three columns — scroll horizontal quando necessário ──────── */}
          <Box sx={{ overflowX: 'auto' }}>
            <Box
              sx={{
                display: 'flex',
                gap: 15,
                minWidth: COL_MIN * 3,
                alignItems: 'flex-start',
              }}
            >
              {/* ── Column 1: Equipment and OEM ─────────────────────────── */}
              <Box sx={{ width: COL_MIN, flexShrink: 0 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 'bold',
                    textAlign: 'center',
                    mb: 2,
                    fontSize: '0.95rem',
                  }}
                >
                  Equipment and OEM
                </Typography>

                <Box sx={{ mb: 1.5 }}>
                  <Typography
                    variant="caption"
                    sx={{ display: 'block', mb: 0.3, color: '#444' }}
                  >
                    Model:
                  </Typography>
                  <TextField
                    name="model"
                    value={formData.model}
                    onChange={handleInputChange}
                    size="small"
                    sx={{ width: COL_WIDTH }}
                  />
                </Box>

                <Box sx={{ mb: 1.5 }}>
                  <Typography
                    variant="caption"
                    sx={{ display: 'block', mb: 0.3, color: '#444' }}
                  >
                    Country:
                  </Typography>
                  <Autocomplete
                    freeSolo
                    options={countries}
                    value={formData.country}
                    onInputChange={(_, val) =>
                      setFormData((prev) => ({ ...prev, country: val }))
                    }
                    onChange={(_, val) =>
                      setFormData((prev) => ({ ...prev, country: val || '' }))
                    }
                    sx={{ width: COL_WIDTH }}
                    renderInput={(params) => (
                      <TextField {...params} size="small" />
                    )}
                  />
                </Box>
              </Box>

              {/* ── Column 2: Design Parameters ─────────────────────────── */}
              <Box sx={{ width: COL_MIN, flexShrink: 0 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 'bold',
                    textAlign: 'center',
                    mb: 2,
                    fontSize: '0.95rem',
                  }}
                >
                  Design Parameters
                </Typography>

                <SectionHeader title="Bearing Clearance" />
                {designRows([
                  ['Minimum Bearing Clearance:', 'min_bearing_clearance'],
                  ['Mean Bearing Clearance:', 'mean_bearing_clearance'],
                  ['Maximum Bearing Clearance:', 'max_bearing_clearance'],
                ])}

                <SectionHeader title="Pad Clearance" />
                {designRows([
                  ['Minimum Pad Clearance:', 'min_pad_clearance'],
                  ['Mean Pad Clearance:', 'mean_pad_clearance'],
                  ['Maximum Pad Clearance:', 'max_pad_clearance'],
                ])}

                <SectionHeader title="Oil Inlet Temperature" />
                {designRows([
                  ['Minimum Temperature:', 'min_oil_temperature'],
                  ['Mean Temperature:', 'mean_oil_temperature'],
                  ['Maximum Temperature:', 'max_oil_temperature'],
                ])}

                <SectionHeader title="Oil Inlet Pressure (gauge)" />
                {designRows([
                  ['Minimum Pressure:', 'min_oil_pressure'],
                  ['Mean Pressure:', 'mean_oil_pressure'],
                  ['Maximum Pressure:', 'max_oil_pressure'],
                ])}

                <SectionHeader title="Oil Inlet Flow" />
                {designRows([
                  ['Minimum Flow:', 'min_oil_flow'],
                  ['Mean Flow:', 'mean_oil_flow'],
                  ['Maximum Flow:', 'max_oil_flow'],
                ])}

                <SectionHeader title="Unbalance" />
                <FieldRow
                  label="Lateral Analysis Unbalance:"
                  required
                  name="lateral_analysis_unbalance"
                  value={formData.lateral_analysis_unbalance}
                  onChange={handleInputChange}
                  unitValue={units.unbalance}
                  unitOptions={unitLists.unbalance}
                  onUnitChange={(v) => handleUnitChange('unbalance', v)}
                  disabled={loading}
                />

                <SectionHeader title="Critical Speed" />
                {designRows([
                  ['Minimum Critical Speed:', 'min_critical_speed'],
                  ['Mean Critical Speed:', 'mean_critical_speed'],
                  ['Maximum Critical Speed:', 'max_critical_speed'],
                  [
                    'DE Current Clearance Model Cr. Speed:',
                    'de_model_critical_speed',
                  ],
                  [
                    'NDE Current Clearance Model Cr. Speed:',
                    'nde_model_critical_speed',
                  ],
                ])}
              </Box>

              {/* ── Column 3: Test Parameters ────────────────────────────── */}
              <Box sx={{ width: COL_MIN, flexShrink: 0 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 'bold',
                    textAlign: 'center',
                    mb: 2,
                    fontSize: '0.95rem',
                  }}
                >
                  Test Parameters
                </Typography>

                <SectionHeader title="Current Bearing Clearance" />
                {designRows([
                  [
                    'DE Current Bearing Clearance:',
                    'de_current_bearing_clearance',
                  ],
                  [
                    'NDE Current Bearing Clearance:',
                    'nde_current_bearing_clearance',
                  ],
                ])}

                <SectionHeader title="Current Pad Clearance" />
                {designRows([
                  ['DE Current Pad Clearance:', 'de_current_pad_clearance'],
                  ['NDE Current Pad Clearance:', 'nde_current_pad_clearance'],
                ])}

                <SectionHeader title="Oil Inlet Conditions" />
                {designRows([
                  [
                    'Oil Inlet Temperature:',
                    'oil_inlet_temperature',
                    'temperature',
                  ],
                  ['Oil Inlet Pressure:', 'oil_inlet_pressure', 'pressure'],
                  ['DE Oil Inlet Flow:', 'de_oil_inlet_flow', 'flow'],
                  ['NDE Oil Inlet Flow:', 'nde_oil_inlet_flow', 'flow'],
                ])}

                <SectionHeader title="Vibration Probes" />
                {['tag_de_x', 'tag_de_y', 'tag_nde_x', 'tag_nde_y'].map(
                  (field, i) => {
                    const labels = [
                      'Tag - DE-x: *',
                      'Tag - DE-y: *',
                      'Tag - NDE-x: *',
                      'Tag - NDE-y: *',
                    ]
                    return (
                      <Box key={field} sx={{ mb: 1.5, width: COL_WIDTH }}>
                        <Tooltip title={PROBE_PLACEHOLDER} placement="left">
                          <Typography
                            variant="caption"
                            sx={{ display: 'block', mb: 0.3, color: '#444' }}
                          >
                            {labels[i]}
                          </Typography>
                        </Tooltip>
                        <TextField
                          name={field}
                          value={formData[field]}
                          onChange={handleInputChange}
                          size="small"
                          sx={{ width: COL_WIDTH }}
                          placeholder={PROBE_PLACEHOLDER}
                          inputProps={{
                            style: { fontSize: '0.82rem' },
                          }}
                          InputProps={{
                            sx: {
                              '& input::placeholder': {
                                color: '#bbb',
                                fontSize: '0.68rem',
                              },
                            },
                          }}
                        />
                      </Box>
                    )
                  },
                )}
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>
      <BackButton />
    </>
  )
}

export default SaveTestData
