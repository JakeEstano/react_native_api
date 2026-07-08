import axios from 'axios';
import { Alert } from 'react-native';   

const port = '3000';
const myIP = '10.0.202.80';

const baseURL = `http://${myIP}:${port}`;

const api = axios.create({
  baseURL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export default api;