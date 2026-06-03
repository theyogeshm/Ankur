export interface Child {
  id: string;
  name: string;
  age: number;
  status: 'On Track' | 'Monitor' | 'Needs Attention';
  lastCheckedLabel: string;
  idLabel: string;
  avatar: string;
  description: string;
  milestones: {
    language: { score: number; description: string; status: 'Needs Attention' | 'On Track' | 'Monitor' };
    physical: { score: number; description: string; status: 'Needs Attention' | 'On Track' | 'Monitor' };
    cognitive: { score: number; description: string; status: 'Needs Attention' | 'On Track' | 'Monitor' };
    social: { score: number; description: string; status: 'Needs Attention' | 'On Track' | 'Monitor' };
  };
}

export interface ObservationEvent {
  id: string;
  date: string;
  type: 'Growth Monitoring' | 'Drawing Skills' | 'Immunization Update' | 'Observer Entry';
  title: string;
  description: string;
  icon: string;
}

export interface EarlyAlert {
  childId: string;
  title: string;
  risk: 'High' | 'Medium' | 'Low';
  description: string;
  trendValue: string;
  whyFlagged: string[];
  suggestedSupport: string;
}

export interface ActivityGuide {
  childId: string;
  title: string;
  subtitle: string;
  image: string;
  duration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  steps: {
    unit: string;
    title: string;
    description: string;
    icon: string;
  }[];
}

export interface AIAnalysisResult {
  cognitive?: {
    approved: boolean;
    confidence: number;
    description: string;
  };
  socioEmotional?: {
    approved: boolean;
    confidence: number;
    description: string;
  };
  physical?: {
    approved: boolean;
    confidence: number;
    description: string;
  };
}
