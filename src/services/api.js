const API_BASE_URL = 'http://127.0.0.1:5000';

// Function to fetch country flag using REST Countries API
export const getCountryFlag = async (countryName) => {
  try {
    const formattedCountry = countryName.trim();
    const response = await fetch(`https://restcountries.com/v3.1/name/${formattedCountry}?fields=flags`);
    
    if (!response.ok) {
      throw new Error('Country not found');
    }
    
    const countryData = await response.json();
    return countryData[0].flags.png;
  } catch (error) {
    console.error('Error fetching flag:', error);
    return null;
  }
};

// Function to check if the composite primary key already exists
export const checkPk = async (tag, project) => {
  try {
    const response = await fetch(`${API_BASE_URL}/unbalance_response_tests`, { method: 'GET' });
    const data = await response.json();
    let repeat = 0;
    
    data.UnbalanceResponseTests.forEach(test => {
      if (tag === test.tag && project === test.project) {
        repeat += 1;
      }
    });
    
    return repeat;
  } catch (error) {
    console.error('Error:', error);
    return null;
  }
};

export const api = {
  // Get all unbalance response tests
  getAllUnbalanceReponseTests: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/unbalance_response_tests`, { method: 'GET' });
      if (!response.ok) throw new Error('Failed to fetch data');
      const data = await response.json();
      return data.UnbalanceResponseTests || [];
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  },

  // Get specific unbalance response test
  getUnbalanceResponseTest: async (tag, project) => {
    try {
      const params = new URLSearchParams();
      if (tag) params.append('tag', tag);
      if (project) params.append('project', project);
      
      const response = await fetch(`${API_BASE_URL}/unbalance_response_test?${params}`);
      if (!response.ok) throw new Error('Failed to fetch data');
      return await response.json();
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  },

  // Add new test data using FormData (like original)
  addTestData: async (formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/unbalance_response_test`, {
        method: 'POST',
        body: formData
      });
      if (!response.ok) throw new Error('Failed to add data');
      return await response.json();
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  },

  // Update test data using FormData (like original)
  updateTestData: async (tag, project, formData) => {
    try {
      const url = `${API_BASE_URL}/unbalance_response_test?tag=${tag}&project=${project}`;
      const response = await fetch(url, {
        method: 'PUT',
        body: formData
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('The pair Tag and Project not found in the database! Use Add button instead.');
        } else {
          throw new Error('Update failed! Please try again.');
        }
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  },

  // Delete test data
  deleteTestData: async (tag, project) => {
    try {
      const url = `${API_BASE_URL}/unbalance_response_test?tag=${tag}&project=${project}`;
      const response = await fetch(url, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete data');
      return await response.json();
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  },
};
