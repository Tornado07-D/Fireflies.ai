export interface Participant {
  id: string;
  meeting_id: string;
  name: string;
}

export interface TranscriptSegment {
  id: string;
  meeting_id: string;
  speaker: string;
  text: string;
  timestamp_seconds: number;
  timestamp_label: string;
}

export interface ActionItem {
  id: string;
  meeting_id: string;
  title: string;
  completed: boolean;
}

export interface Topic {
  id: string;
  meeting_id: string;
  title: string;
  start_timestamp: number;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  duration: number;
  summary: string;
  is_favorite: boolean;
  participants: Participant[];
  created_at: string;
  updated_at: string;
}

export interface MeetingDetail extends Meeting {
  participants: Participant[];
  transcript_segments: TranscriptSegment[];
  action_items: ActionItem[];
  topics: Topic[];
}
