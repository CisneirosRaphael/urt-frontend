const API_BASE_URL = 'http://127.0.0.1:5000'

// ── Country flag ──────────────────────────────────────────────────────────────
export const getCountryFlag = async (countryName) => {
  try {
    const country = countryName.trim()
    const url =
      'https://restcountries.com/v3.1/name/' +
      country +
      '?fields=flags&fullText=false'
    const response = await fetch(url)
    if (!response.ok) return null
    const data = await response.json()
    return data[0]?.flags?.png || null
  } catch {
    return null
  }
}

// ── Check PK ──────────────────────────────────────────────────────────────────
export const checkPk = async (tag, project) => {
  try {
    const response = await fetch(
      API_BASE_URL +
        '/unbalance_response_test?tag=' +
        encodeURIComponent(tag) +
        '&project=' +
        encodeURIComponent(project) +
        '&_=' +
        Date.now(),
    )
    return response.status === 200 ? 1 : 0
  } catch {
    return null
  }
}

export const api = {
  // ── URT CRUD ────────────────────────────────────────────────────────────────

  getAllUnbalanceReponseTests: async () => {
    const response = await fetch(
      API_BASE_URL + '/unbalance_response_tests?_=' + Date.now(),
    )
    if (!response.ok) throw new Error('Failed to fetch data')
    const data = await response.json()
    return data.UnbalanceResponseTests || []
  },

  getUnbalanceResponseTest: async (tag, project) => {
    const url =
      API_BASE_URL +
      '/unbalance_response_test?tag=' +
      encodeURIComponent(tag) +
      '&project=' +
      encodeURIComponent(project) +
      '&_=' +
      Date.now()
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch data')
    return await response.json()
  },

  getURTFiltered: async (tag, project) => {
    const params = new URLSearchParams()
    if (tag) params.append('tag', tag)
    if (project) params.append('project', project)
    params.append('_', Date.now())
    const response = await fetch(
      API_BASE_URL + '/unbalance_response_tests/filter?' + params,
    )
    if (!response.ok) throw new Error('Failed to fetch filtered data')
    const data = await response.json()
    return data.UnbalanceResponseTests || []
  },

  addTestData: async (formData) => {
    const response = await fetch(API_BASE_URL + '/unbalance_response_test', {
      method: 'POST',
      body: formData,
    })
    if (!response.ok) throw new Error('Failed to add data')
    return await response.json()
  },

  updateTestData: async (tag, project, formData) => {
    const url =
      API_BASE_URL +
      '/unbalance_response_test?tag=' +
      encodeURIComponent(tag) +
      '&project=' +
      encodeURIComponent(project)
    const response = await fetch(url, { method: 'PUT', body: formData })
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Tag and Project not found. Use Add instead.')
      }
      throw new Error('Update failed. Please try again.')
    }
    return await response.json()
  },

  deleteTestData: async (tag, project) => {
    const url =
      API_BASE_URL +
      '/unbalance_response_test?tag=' +
      encodeURIComponent(tag) +
      '&project=' +
      encodeURIComponent(project)
    const response = await fetch(url, { method: 'DELETE' })
    if (!response.ok) throw new Error('Failed to delete data')
    return await response.json()
  },

  setApproval: async (tag, project, approval, reason) => {
    const url =
      API_BASE_URL +
      '/urt_approval?tag=' +
      encodeURIComponent(tag) +
      '&project=' +
      encodeURIComponent(project)
    const fd = new FormData()
    fd.append('approval', approval)
    if (reason) fd.append('reason', reason)
    const response = await fetch(url, { method: 'PUT', body: fd })
    if (!response.ok) throw new Error('Failed to set approval')
    return await response.json()
  },

  // ── Tags and Projects ────────────────────────────────────────────────────────

  getTags: async () => {
    const response = await fetch(API_BASE_URL + '/tags?_=' + Date.now())
    if (!response.ok) throw new Error('Failed to fetch tags')
    const data = await response.json()
    return data.tags || []
  },

  getProjects: async () => {
    const response = await fetch(API_BASE_URL + '/projects?_=' + Date.now())
    if (!response.ok) throw new Error('Failed to fetch projects')
    const data = await response.json()
    return data.projects || []
  },

  getProjectsByTag: async (tag) => {
    const url =
      API_BASE_URL +
      '/projects_by_tag?tag=' +
      encodeURIComponent(tag) +
      '&project=_&_=' +
      Date.now()
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch projects by tag')
    const data = await response.json()
    return data.projects || []
  },

  getTagsByProject: async (project) => {
    const url =
      API_BASE_URL +
      '/tags_by_project?tag=_&project=' +
      encodeURIComponent(project) +
      '&_=' +
      Date.now()
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch tags by project')
    const data = await response.json()
    return data.tags || []
  },

  calculateAPIUnbalance: async (
    tag,
    project,
    couplingHalfWeight,
    weightUnit,
    apiUnbalanceUnit,
    maxContinuousSpeed,
    maxContinuousSpeedUnit,
  ) => {
    const fd = new FormData()
    fd.append('tag', tag.toUpperCase())
    fd.append('project', project.toUpperCase())
    fd.append('coupling_half_weight', couplingHalfWeight)
    fd.append('coupling_half_weight_unit', weightUnit || 'kg') // ← unidade de peso
    fd.append('api_unbalance_unit', apiUnbalanceUnit || 'g·mm')
    fd.append('max_continuous_speed', maxContinuousSpeed)
    fd.append('max_continuous_speed_unit', maxContinuousSpeedUnit || 'rpm')

    const response = await fetch(API_BASE_URL + '/calculate_api_unbalance', {
      method: 'POST',
      body: fd,
    })

    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.message || 'Failed to calculate API unbalance')
    }
    return await response.json()
  },

  // ── Vibration data ───────────────────────────────────────────────────────────

  checkVibrationDataExists: async (tag, project) => {
    try {
      const url =
        API_BASE_URL +
        '/vibration_data_1x_exists?tag=' +
        encodeURIComponent(tag) +
        '&project=' +
        encodeURIComponent(project) +
        '&_=' +
        Date.now()
      const response = await fetch(url)
      if (!response.ok) return false
      const data = await response.json()
      return data.exists === true
    } catch {
      return false
    }
  },

  uploadVibrationData: async (tag, project, file, amplitudeUnit, phaseUnit) => {
    const formData = new FormData()
    formData.append('tag', tag.toUpperCase())
    formData.append('project', project.toUpperCase())
    formData.append('file', file)
    formData.append('amplitude_unit', amplitudeUnit || 'µm')
    formData.append('phase_unit', phaseUnit || '°')

    const response = await fetch(API_BASE_URL + '/vibration_test', {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.message || 'Failed to upload vibration data')
    }
    return await response.json()
  },

  getVibrationTests: async () => {
    const response = await fetch(
      API_BASE_URL + '/vibration_tests?_=' + Date.now(),
    )
    if (!response.ok) throw new Error('Failed to fetch vibration tests')
    const data = await response.json()
    return data.VibrationTests || []
  },

  // ── URT Figures ──────────────────────────────────────────────────────────────

  uploadURTFigures: async (
    tag,
    project,
    deFigure,
    ndeFigure,
    clearanceType,
  ) => {
    const formData = new FormData()
    formData.append('tag', tag.toUpperCase())
    formData.append('project', project.toUpperCase())
    formData.append('clearance_type', clearanceType || 'current')

    if (deFigure.file) {
      formData.append('de_file', deFigure.file)
      formData.append('de_x_min', deFigure.x_min)
      formData.append('de_x_max', deFigure.x_max)
      formData.append('de_y_min', deFigure.y_min)
      formData.append('de_y_max', deFigure.y_max)
      formData.append('de_x_unit', deFigure.x_unit || 'rpm')
      formData.append('de_y_unit', deFigure.y_unit || 'µm')
    }

    if (ndeFigure.file) {
      formData.append('nde_file', ndeFigure.file)
      formData.append('nde_x_min', ndeFigure.x_min)
      formData.append('nde_x_max', ndeFigure.x_max)
      formData.append('nde_y_min', ndeFigure.y_min)
      formData.append('nde_y_max', ndeFigure.y_max)
      formData.append('nde_x_unit', ndeFigure.x_unit || 'rpm')
      formData.append('nde_y_unit', ndeFigure.y_unit || 'µm')
    }

    const response = await fetch(API_BASE_URL + '/urt_figures', {
      method: 'POST',
      body: formData,
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.message || 'Failed to upload figures')
    }
    return await response.json()
  },

  getURTFigures: async (tag, project) => {
    const url =
      API_BASE_URL +
      '/urt_figures?tag=' +
      encodeURIComponent(tag) +
      '&project=' +
      encodeURIComponent(project) +
      '&_=' +
      Date.now()
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch figure config')
    return await response.json()
  },

  // ── URT Plot ─────────────────────────────────────────────────────────────────

  getURTPlot: async (tag, project, params) => {
    let url =
      API_BASE_URL +
      '/urt_plot?tag=' +
      encodeURIComponent(tag) +
      '&project=' +
      encodeURIComponent(project) +
      '&_=' +
      Date.now()

    const append = (key, val) => {
      if (val !== null && val !== undefined && val !== '') {
        url = url + '&' + key + '=' + encodeURIComponent(val)
      }
    }

    append('correct_data', params.correctData)
    append('major_axis', params.majorAxis)
    append('clearance_type', params.clearanceType)
    append('test_unbalance', params.testUnbalance)
    append('de_critical_speed', params.deCriticalSpeed)
    append('nde_critical_speed', params.ndeCriticalSpeed)
    append('de_x_min', params.de_x_min)
    append('de_x_max', params.de_x_max)
    append('de_y_min', params.de_y_min)
    append('de_y_max', params.de_y_max)
    append('nde_x_min', params.nde_x_min)
    append('nde_x_max', params.nde_x_max)
    append('nde_y_min', params.nde_y_min)
    append('nde_y_max', params.nde_y_max)
    append('plot_amplitude_unit', params.plotAmplitudeUnit)
    append('plot_speed_unit', params.plotSpeedUnit)

    const response = await fetch(url)
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.message || 'Failed to generate plot')
    }
    return await response.json()
  },

  // ── Unit lists ───────────────────────────────────────────────────────────────

  getUnitLists: async () => {
    const response = await fetch(API_BASE_URL + '/unit_lists?_=' + Date.now())
    if (!response.ok) throw new Error('Failed to fetch unit lists')
    return await response.json()
  },
}
