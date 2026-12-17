import api, { pickItem, pickList } from './api';

export const getMyComplaints = async () => pickList((await api.get('/complaints')).data);
export const getComplaint = async (id) => pickItem((await api.get(`/complaints/${id}`)).data);
export const createComplaint = async ({ title, description }) => pickItem((await api.post('/complaints', { title, description })).data);
export const updateComplaintStatus = async (id, status, comment) =>
  (await api.patch(`/complaints/${id}/status`, comment ? { status, comment } : { status })).data;
