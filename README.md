# AI Benchmark Pro - Backend Server

Node.js/Express backend API for AI Benchmark Pro application with MongoDB database.

## Features

- RESTful API for AI model data
- CSV file upload for bulk data import
- MongoDB database integration
- CORS enabled for frontend integration
- Comprehensive filtering and sorting
- Statistics and analytics endpoints

## Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas account or local MongoDB instance
- npm or yarn package manager

## Installation

1. Navigate to the server directory:

```bash
cd server
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

4. Update the `.env` file with your MongoDB connection string:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
CLIENT_URL=http://localhost:5173
```

## Running the Server

### Development Mode (with auto-reload):

```bash
npm run dev
```

### Production Mode:

```bash
npm start
```

The server will start on `http://localhost:5000` (or the PORT specified in .env)

## API Endpoints

### Models

- `GET /api/models` - Get all models with filtering and pagination
  - Query params: `page`, `limit`, `sortBy`, `order`, `modelType`, `organization`, `openSource`, `search`, `minScore`, `maxScore`
- `GET /api/models/leaderboard` - Get top models
  - Query params: `limit` (default: 50)
- `GET /api/models/featured` - Get featured models (top 6)

- `GET /api/models/types` - Get all unique model types

- `GET /api/models/organizations` - Get all unique organizations

- `GET /api/models/:id` - Get single model by ID

- `POST /api/models` - Create new model

- `PUT /api/models/:id` - Update model

- `DELETE /api/models/:id` - Delete model

- `GET /api/models/stats/overview` - Get statistics overview

### Upload

- `POST /api/upload/upload-csv` - Upload CSV file to populate database
  - Accepts: `multipart/form-data` with file field named `file`
  - File must be CSV format
  - Will clear existing data and replace with new data from CSV

### Health Check

- `GET /api/health` - Check API and database status

## Initial Data Setup

To populate the database with initial data:

1. Ensure the server is running
2. Use the CSV upload endpoint with the provided `ai-bench-static-data.csv` file:

```bash
curl -X POST -F "file=@ai-bench-static-data.csv" http://localhost:5000/api/upload/upload-csv
```

Or use a tool like Postman/Insomnia to upload the CSV file.

## Project Structure

```
server/
├── config/
│   └── db.js              # MongoDB connection configuration
├── models/
│   └── AIModel.js         # Mongoose schema for AI models
├── routes/
│   ├── models.js          # Model CRUD and query routes
│   └── upload.js          # CSV upload route
├── uploads/               # Temporary storage for uploaded files
├── .env                   # Environment variables (not in git)
├── .env.example           # Environment variables template
├── .gitignore            # Git ignore file
├── package.json          # Dependencies and scripts
└── server.js             # Main Express application
```

## Environment Variables

- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `CLIENT_URL` - Frontend URL for CORS (default: http://localhost:5173)

## Database Schema

The AI Model schema includes comprehensive fields for:

- Basic info (name, organization, release date, parameters)
- Benchmark scores (MMLU, HumanEval, GSM8K, etc.)
- Capabilities and features
- Technical specifications
- Community metrics
- Safety scores
- Platform support
- Documentation links
- Rankings and verification data

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message",
  "details": "Detailed error information"
}
```

## Development

- Uses ES modules (type: "module" in package.json)
- Mongoose for MongoDB ODM
- Express for HTTP server
- Multer for file uploads
- CSV-Parser for parsing CSV files
- CORS for cross-origin requests
- Dotenv for environment configuration

## License

MIT
