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
  role: string;
}
