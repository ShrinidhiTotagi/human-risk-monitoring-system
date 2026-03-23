import axios from "axios";

const API = "http://localhost:8000/api";

// 🔥 SAME USER ID AS EXTENSION
const USER_ID = 5;

export const getUserData = async () => {
  return axios.get(`${API}/user-data`, {
    params: { user_id: USER_ID }
  });
};

export const logEvent = async (event, url = "") => {
  return axios.post(`${API}/log-event`, null, {
    params: { user_id: USER_ID, event, url }
  });
};