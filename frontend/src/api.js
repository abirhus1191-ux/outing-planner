import axios from "axios";
const API_BASE = process.env.REACT_APP_API_BASE || "";
const http = axios.create({ baseURL: API_BASE });
export async function login(name){ const res=await http.post(`/api/login`,{name}); return res.data; }
export async function getAvailability(){ const res=await http.get(`/api/availability`); return res.data; }
export async function toggleAvailability(name,date){ const res=await http.post(`/api/availability`,{name,date}); return res.data; }
