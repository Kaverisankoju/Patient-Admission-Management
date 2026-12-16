import axios from "axios";

const api = axios.create({
  baseURL: "https://patient-admission-management-7nti.onrender.com",
});

export default api;
