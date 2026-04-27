import axios from "axios";

const API = "http://localhost:8001/api";

// ── Legacy (extension + simulations — keep working) ──────────────────────────
export const getUserData   = (uid = 1) => axios.get(`${API}/user-data`,   { params: { user_id: uid } });
export const logEvent      = (event, url = "", uid = 1) => axios.post(`${API}/log-event`, null, { params: { user_id: uid, event, url } });
export const createUser    = (email) => axios.post(`${API}/create-user`,  null, { params: { email } });
export const resetSession  = (uid = 1) => axios.post(`${API}/reset-session`, null, { params: { user_id: uid } });
export const getTopDomains = (uid = 1) => axios.get(`${API}/top-domains`, { params: { user_id: uid } });
export const getHeatmap    = (uid = 1) => axios.get(`${API}/heatmap`,     { params: { user_id: uid } });
export const getSimStats   = (uid = 1) => axios.get(`${API}/sim-stats`,   { params: { user_id: uid } });
export const healthCheck   = ()        => axios.get(`${API}/health`,      { timeout: 3000 });
export const getProfile    = (uid = 1) => axios.get(`${API}/profile`,     { params: { user_id: uid } });
export const updateProfile = (uid = 1, data) => axios.put(`${API}/profile`, data, { params: { user_id: uid } });

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authMe     = ()                => axios.get(`${API}/auth/me`);

// ── Users (RBAC) ──────────────────────────────────────────────────────────────
export const listUsers       = (dept)    => axios.get(`${API}/users`,          { params: dept ? { dept } : {} });
export const getUser         = (id)      => axios.get(`${API}/users/${id}`);
export const updateUser      = (id, data)=> axios.put(`${API}/users/${id}`,    data);
export const listDepartments = ()        => axios.get(`${API}/users/departments`);

// ── Campaigns ─────────────────────────────────────────────────────────────────
export const listCampaigns   = ()        => axios.get(`${API}/campaigns`);
export const getCampaign     = (id)      => axios.get(`${API}/campaigns/${id}`);
export const createCampaign  = (data)    => axios.post(`${API}/campaigns`,     data);
export const deleteCampaign  = (id)      => axios.delete(`${API}/campaigns/${id}`);
export const recordCampaignResult = (id, data) => axios.post(`${API}/campaigns/${id}/result`, data);

// ── Training ──────────────────────────────────────────────────────────────────
export const listModules     = ()        => axios.get(`${API}/training/modules`);
export const myTraining      = ()        => axios.get(`${API}/training/my`);
export const trainingOverview= ()        => axios.get(`${API}/training/overview`);
export const assignTraining  = (uid, mid, trigger) => axios.post(`${API}/training/assign`, null, { params: { user_id: uid, module_id: mid, trigger } });
export const completeTraining= (aid, score) => axios.post(`${API}/training/${aid}/complete`, null, { params: { score } });

// ── Incidents ─────────────────────────────────────────────────────────────────
export const listIncidents   = (params)  => axios.get(`${API}/incidents`,      { params });
export const getIncident     = (id)      => axios.get(`${API}/incidents/${id}`);
export const updateIncident  = (id, data)=> axios.put(`${API}/incidents/${id}`, data);

// ── Reports ───────────────────────────────────────────────────────────────────
export const getOrgOverview  = ()        => axios.get(`${API}/reports/overview`);
export const exportUsersCSV  = ()        => window.open(`${API}/reports/export/users`);
export const exportCampaignsCSV = ()     => window.open(`${API}/reports/export/campaigns`);
