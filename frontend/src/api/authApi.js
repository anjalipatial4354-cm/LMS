import axios from "./axiosInstance";

export const loginRequest = (data) => axios.post("/auth/login", data);
export const getMe = () => axios.get("/auth/me");
