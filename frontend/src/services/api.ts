import axios from 'axios';
import { Meeting, MeetingDetail, ActionItem } from '@/types';
import { getApiBaseUrl } from '@/lib/config';

const api = axios.create({
  baseURL: `${getApiBaseUrl()}/api`,
});

export interface MeetingFilters {
  favorites?: boolean;
  sort_by?: string;
  date_filter?: string;
  duration_filter?: string;
  participant?: string;
  title?: string;
}

export const getMeetings = async (filters?: MeetingFilters): Promise<Meeting[]> => {
  const { data } = await api.get('/meetings', { params: filters });
  return data;
};

export const searchMeetings = async (q: string): Promise<Meeting[]> => {
  if (!q) return getMeetings();
  const { data } = await api.get('/meetings/search', { params: { q } });
  return data;
};

export const createMeeting = async (meeting: Partial<Meeting>): Promise<Meeting> => {
  const { data } = await api.post('/meetings', meeting);
  return data;
};

export const uploadFile = async (file: File): Promise<Meeting> => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post('/meetings/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return data;
};

export const getMeeting = async (id: string): Promise<MeetingDetail> => {
  const { data } = await api.get(`/meetings/${id}`);
  return data;
};

export const updateActionItem = async (id: string, update: Partial<ActionItem>): Promise<ActionItem> => {
  const { data } = await api.put(`/action-items/${id}`, update);
  return data;
};

export const updateMeeting = async (id: string, update: Partial<MeetingDetail>): Promise<MeetingDetail> => {
  const { data } = await api.put(`/meetings/${id}`, update);
  return data;
};

export const deleteMeeting = async (id: string): Promise<void> => {
  await api.delete(`/meetings/${id}`);
};

export const createActionItem = async (meetingId: string, item: Partial<ActionItem>): Promise<ActionItem> => {
  const { data } = await api.post('/action-items', item, {
    params: { meeting_id: meetingId }
  });
  return data;
};

export const deleteActionItem = async (id: string): Promise<void> => {
  await api.delete(`/action-items/${id}`);
};
