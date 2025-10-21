# EMS Sensor System Backend

This is the backend for the EMS Sensor System, which provides APIs for sensor data and statistics.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory with your Firebase configuration:
```
# Firebase Configuration
FIREBASE_API_KEY=your-api-key
FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
FIREBASE_APP_ID=your-app-id
FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com

# Server Configuration
PORT=5000
NODE_ENV=development
```

3. Build the TypeScript code:
```bash
npm run build
```

4. Start the server:
```bash
npm start
```

For development with hot-reloading:
```bash
npm run dev
```

## API Endpoints

### Card Passes

- **GET /api/stats/cards**
  - Query parameters:
    - `page` (optional): Page number for pagination (default: 1)
    - `limit` (optional): Number of items per page (default: 8)
    - `line` (optional): Line number to filter by (e.g., "1", "2")
  - Returns: Paginated list of card passes with their details

### Hourly Statistics

- **GET /api/stats/hourly**
  - Query parameters:
    - `timeRange` (optional): Time range for data ("today", "yesterday", "week") (default: "today")
    - `line` (optional): Line number to filter by (e.g., "1", "2")
  - Returns: Hourly statistics for the specified time range and line

### Daily Statistics

- **GET /api/stats/daily**
  - Query parameters:
    - `timeRange` (optional): Time range for data ("week", "month", "quarter") (default: "week")
    - `line` (optional): Line number to filter by (e.g., "1", "2")
  - Returns: Daily statistics for the specified time range and line

## Processing Time Calculation

The processing time for a card is calculated as the time difference between when it's detected at the entry sensor (L*E) and the sortie sensor (L*S) of the same line. For example, if a card is detected at L1E at time T1 and then at L1S at time T2, the processing time is T2-T1.

The system pairs entry and sortie readings based on timestamps and calculates average processing times for hourly and daily statistics.