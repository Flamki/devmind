export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  files?: string[];
  timestamp: number;
}

export interface RepoInfo {
  id: string;
  url: string;
  name: string;
  chunksIndexed: number;
}

export interface EvalResult {
  questionId: number;
  question: string;
  category: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  answer?: string;
  score?: number;
  reason?: string;
}
