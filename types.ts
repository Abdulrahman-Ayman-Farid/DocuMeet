export interface AgendaItem {
  id: string;
  startTime: string;
  duration: string;
  topic: string;
  description: string;
  owner: string;
}

export interface Agenda {
  title: string;
  date: string;
  stakeholders: string[];
  items: AgendaItem[];
  summary: string;
}

export interface UploadedFile {
  name: string;
  type: string;
  data: string; // Base64 string
  mimeType: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
