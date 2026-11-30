import axios from "./axiosInstance";

export const getAllFaculty = () => axios.get("/faculty");
export const getFacultyById = (id) => axios.get(`/faculty/${id}`);
export const createFaculty = (data) => axios.post("/faculty", data);
export const updateFaculty = (id, data) => axios.put(`/faculty/${id}`, data);
export const deleteFaculty = (id) => axios.delete(`/faculty/${id}`);
