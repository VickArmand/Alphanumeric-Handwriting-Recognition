import axios from "axios";

const api_url = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export const apiget = async (endpoint: String) => {
    let resp = null;
    await axios.get(`${api_url}/${endpoint}`).then((response) => {
        resp = response;
    }).catch(
        (error) => console.log(error)
    ).finally();
    return resp;
}
export const apipost = async (endpoint: String, data: Object) => {
    let resp = null;
    await axios.post(`${api_url}/${endpoint}`, data).then(
        (response) => resp = response
    ).catch(
        (error) => console.log(error)
    ).finally(() => console.log("Request complete"));
    return resp;
}
export const apiput = async (endpoint: String, data: Object) => {
    let resp = null;
    await axios.put(`${api_url}/${endpoint}`, data).then(
        (response) => resp = response
    ).catch(
        (error) => console.log(error)
    ).finally(() => console.log("Request complete"));
    return resp;
}
export const apidelete = async (endpoint: String, data: Object) => {
    let resp = null;
    await axios.delete(`${api_url}/${endpoint}`).then((response) => resp = response).catch((error) => console.log(error)).finally(() => console.log("Request complete"));  
    return resp;
}

// export default {apiget, apipost, apiput, apidelete};