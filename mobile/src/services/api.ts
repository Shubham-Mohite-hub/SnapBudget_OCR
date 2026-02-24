// mobile/src/services/api.ts
import axios from 'axios';

// ⚠️ IMPORTANT: Replace '192.168.X.X' with your actual Laptop IP Address
// Open CMD and type 'ipconfig' to find your IPv4 Address
const BASE_URL = 'http://192.168.1.5:5000'; 

export const testConnection = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/test`);
    return response.data;
  } catch (error) {
    console.error("Connection Error:", error);
    throw error;
  }
};