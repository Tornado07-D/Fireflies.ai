const DEFAULT_API_URL = 'http://localhost:8000';

export const getApiBaseUrl = () => {
  const raw = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;
  return raw.replace(/\/$/, '');
};

export const getApiUrl = (path: string) => {
  const base = getApiBaseUrl();
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};

export const getAudioUrl = (meetingId: string) => {
  return `${getApiBaseUrl()}/audio/${meetingId}.mp3`;
};
