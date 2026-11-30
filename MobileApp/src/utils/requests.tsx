import axios from "axios";

const api_url = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export const apiget = (endpoint) => {
    axios.get(`${api_url}/${endpoint}`).then().catch().finally();
}
export const apipost = (endpoint, data) => {
    axios.post(`${api_url}/${endpoint}`, data).then().catch().finally();
}
export const apiput = (endpoint, data) => {
    axios.put(`${api_url}/${endpoint}`, data).then().catch().finally();
 
}
export const apidelete = (endpoint, data) => {
    axios.delete(`${api_url}/${endpoint}`).then().catch().finally();  
}

// export default {apiget, apipost, apiput, apidelete};