export interface LessonPlan {
  id: string;
  created_at?: string;
  subject: string;
  term: string;
  week: number;
  content: any;
  status: 'draft' | 'finalized';
  signatories?: SelectedSignatory[];
}

export interface Signatory {
  id: string;
  name: string;
  title: string;
  created_at?: string;
}

export interface SelectedSignatory {
  role: string;
  name: string;
  title: string;
}

export interface AppSettings {
  id?: string;
  key: string;
  value: any;
}
