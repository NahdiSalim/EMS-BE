import { database } from '../config/firebase';
import { ref, get } from 'firebase/database';

async function testProductionConnection() {
  try {
    console.log('=== Testing Production Firebase Connection ===');
    console.log('Database instance:', database ? 'connected' : 'not connected');
    
    if (!database) {
      throw new Error('Database instance is null or undefined');
    }
    
    const productionsRef = ref(database, 'productions');
    console.log('Reference created:', productionsRef);
    
    const snapshot = await get(productionsRef);
    console.log('Snapshot retrieved:', snapshot.exists());
    
    if (!snapshot.exists()) {
      console.log('No productions found in database - this is normal for a new setup');
    } else {
      const data = snapshot.val();
      console.log('Productions data:', data);
    }
    
    console.log('✅ Firebase connection test successful');
    return true;
  } catch (error) {
    console.error('❌ Firebase connection test failed:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    return false;
  }
}

// Run the test
testProductionConnection().then(success => {
  if (success) {
    console.log('Production connection test completed successfully');
    process.exit(0);
  } else {
    console.log('Production connection test failed');
    process.exit(1);
  }
});
