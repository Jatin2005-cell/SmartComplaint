import api, { pickList } from './api';

export const getStaffComplaints = async () => pickList((await api.get('/staff/complaints')).data);
// Not wired to the UI yet: the request body and an endpoint listing eligible staff are unconfirmed.
export const assignComplaint = async (id, body) => (await api.post(`/staff/complaints/${id}/assign`, body)).data;
