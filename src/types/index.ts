export interface LessonPlan {
  id: string;
  subject: string;
  term: string;
  week: number;
  content: string;
}

export interface Signatory {
  id: string;
  name: string;
  title: string;
}

export interface SelectedSignatory {
  role: string;
  name: string;
  title: string;
}
