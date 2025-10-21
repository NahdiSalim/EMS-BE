import { database, adminDb } from './firebase';
import { ref, get, query, orderByChild, equalTo } from 'firebase/database';

/**
 * Fetches all sensor data from Firebase
 */
export const fetchAllSensorData = async () => {
  try {
    const sensorsRef = ref(database, 'sensors');
    const snapshot = await get(sensorsRef);
    
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      console.log('No sensor data available');
      return {};
    }
  } catch (error) {
    console.error('Error fetching sensor data:', error);
    throw error;
  }
};

/**
 * Fetches sensor data filtered by sensor ID
 * @param sensorId - The ID of the sensor to filter by (e.g., 'L1E', 'L1S')
 */
export const fetchSensorDataBySensorId = async (sensorId: string) => {
  try {
    const sensorsRef = ref(database, 'sensors');
    // Use equalTo for more efficient querying
    const sensorQuery = query(sensorsRef, orderByChild('sensor_id'), equalTo(sensorId));
    const snapshot = await get(sensorQuery);
    
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      console.log(`No data available for sensor ID: ${sensorId}`);
      return {};
    }
  } catch (error) {
    console.error(`Error fetching data for sensor ID ${sensorId}:`, error);
    throw error;
  }
};

/**
 * Fetches sensor data for a specific line (both entry and sortie)
 * @param lineNumber - The line number to filter by (e.g., '1', '2')
 */
export const fetchSensorDataByLine = async (lineNumber: string) => {
  try {
    const entryId = `L${lineNumber}E`;
    const sortieId = `L${lineNumber}S`;
    
    const entryData = await fetchSensorDataBySensorId(entryId);
    const sortieData = await fetchSensorDataBySensorId(sortieId);
    
    return {
      entry: entryData,
      sortie: sortieData
    };
  } catch (error) {
    console.error(`Error fetching data for line ${lineNumber}:`, error);
    throw error;
  }
};

export default {
  fetchAllSensorData,
  fetchSensorDataBySensorId,
  fetchSensorDataByLine
};
