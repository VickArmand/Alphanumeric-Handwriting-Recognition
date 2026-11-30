import axios from "axios";

const api_url = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export const apiget = (endpoint: String) => {
    let resp = null;
    axios.get(`${api_url}/${endpoint}`).then((response) => {
        resp = response;
    }).catch(
        (error) => console.log(error)
    ).finally();
    return resp;
}
export const apipost = (endpoint: String, data: Object) => {
    let resp = null;
    axios.post(`${api_url}/${endpoint}`, data).then(
        (response) => resp = response
    ).catch(
        (error) => console.log(error)
    ).finally(() => console.log("Request complete"));
    return resp;
}
export const apiput = (endpoint: String, data: Object) => {
    let resp = null;
    axios.put(`${api_url}/${endpoint}`, data).then(
        (response) => resp = response
    ).catch(
        (error) => console.log(error)
    ).finally(() => console.log("Request complete"));
    return resp;
}
export const apidelete = (endpoint: String, data: Object) => {
    let resp = null;
    axios.delete(`${api_url}/${endpoint}`).then((response) => resp = response).catch((error) => console.log(error)).finally(() => console.log("Request complete"));  
    return resp;
}

// export default {apiget, apipost, apiput, apidelete};