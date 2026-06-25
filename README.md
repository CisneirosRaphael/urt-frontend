# Front-end - Unbalance Response Test

The Unbalance Response Test front-end is a React application built with Material-UI (MUI) components designed to interact with its corresponding Python back-end API. Its main purpose is to provide users with an intuitive interface to interact with the Unbalance Response Test API. This includes the ability to store test data in a SQLite database,
retrieve, update and delete records, upload vibration test data from
CSV files, calculate API minimum unbalance, and generate interactive
Bode-style charts overlaid with manufacturer reference figures.
For detailed information on the parameters that can be saved for each test, please refer to the API documentation available in the Swagger application.
The interaction between the front-end and the API is implemented through JavaScript using modern React hooks and Material-UI components for a professional user interface. 

The application also uses the REST Countries API to populate a dropdown list of countries for user selection https://restcountries.com/v3.1/all?fields=name and to retrieve a flag simbol by https://restcountries.com/v3.1/all?fields=name,flags. This API is Open Source and Free to use.

Technologies Used:

- React - JavaScript library for building user interfaces
- Material-UI (MUI) - React component library implementing Google's Material Design
- React Router - For navigation between pages
- JavaScript ES6+ - Modern JavaScript features
- Docker - For containerization


The front-end communicates with the REST Countries API and the Unbalance Response Test API via RESTful endpoints, while SQLite3 is used as the database. See the schematic below:
<p align="center">
<img src="mvp4-fluxograma-editado-1.jpg" alt="Descrição" width="400" />
</p>

## How to run locally

### Step 1: Set up the back-end

Install the necessary dependencies and run the back-end application. Refer to the link https://github.com/CisneirosRaphael/urt-backend.
Make sure it's correctly configured and running on your local machine or server.

### Step 2: Install Node.js and npm

Make sure you have Node.js (version 16 or higher) and npm installed on your system.

```bash
# Check Node.js version
node --version
# Check npm version
npm --version
```

### Step 3: Clone and setup the front-end

- Download or clone the front-end files to your computer.
- Navigate to the project directory:

```
cd urt-frontend
```

Install the project dependencies:
```
npm install
```

### Step 4: Configure the API connection
Make sure the API endpoints in your service files are pointing to your back-end server ( http://localhost:5000 for local development).

### Step 5: Start the development server

```
npm start
```

The application will open automatically in your browser at http://localhost:3000.

## How to run using Docker

### Step 1: Set up the back-end
Follow Step 1 from the local installation above.

### Step 2: Build the Docker image
Navigate to the project directory and build the Docker image:
```bash
docker build -t urt-frontend .
```
### Step 3: Run the Docker container
```
docker run -d -p 3000:80 --name urt-frontend urt-frontend
```

### Step 4: Access the application
Open your browser and navigate to:

http://localhost:3000

#### Troubleshooting

If you encounter `web-vitals` module not found error:
```bash
# Run this before docker build
npm install web-vitals
```

#### Docker Management Commands
```bash
# View running containers
docker ps

# Stop the container
docker stop urt-frontend

# Start the container again
docker start urt-frontend

# Remove the container
docker rm urt-frontend

# View container logs
docker logs urt-frontend

# Access container shell (for debugging)
docker exec -it urt-frontend sh
```

#### Available Features
- **Save Test General Data** — Store compressor test information including equipment details,
  design parameters (bearing clearance, pad clearance, oil conditions, critical speeds),
  test parameters (current clearances, oil inlet conditions, vibration probe tags) and
  approval status. All numeric inputs support unit selection with automatic conversion
  to standard units before storage.
- **Calculate API Unbalance** — Calculate the API 617 unbalance from coupling half
  weight and maximum continuous speed. Results are saved directly to the database.
- **Search Test General Data** — Query and retrieve stored test information with filtering
  by Tag and/or Project. Configurable column visibility with unit display in headers.
  Approval status shown with colour-coded icons.
- **Save Test Vibration Data** — Upload CSV files containing 1X vibration
  amplitude and phase data. Supports amplitude and phase unit selection, rotation
  direction (counterclockwise / clockwise), and overwrites previous data with
  confirmation prompt.
- **Analyse URT** — Generate interactive Plotly charts (Drive End and Non-Drive End)
  with optional background reference figures aligned to configurable axis ranges.
  Supports correction factor application (Model Unbalance / Test Unbalance),
  major axis plotting, three clearance cases (current, minimum, maximum) and
  test approval / rejection workflow with automatic critical speed validation.
- **Data Management** — Update existing records and delete obsolete data.
- **Responsive Design** — Horizontal scroll on wide tables; adaptive layout for
  different screen sizes.

