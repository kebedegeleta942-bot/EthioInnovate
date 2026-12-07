export type StakeholderType = 'innovator' | 'challenge_owner' | 'evaluator' | 'partner';

export type VerificationStatus = 'unverified' | 'pending' | 'verified';

export type InnovationStage = 'Idea' | 'Research' | 'Prototype' | 'Pilot Testing' | 'Implemented';

export type InnovationStatus =
  | 'draft'
  | 'submitted'
  | 'under_evaluation'
  | 'selected'
  | 'in_development'
  | 'implemented';

export type ChallengeStatus = 'open' | 'under_review' | 'closed';
export type ApprovalStatus = 'pending' | 'approved' | 'archived';

export type RecommendationType =
  | 'select_for_development'
  | 'revise_and_resubmit'
  | 'not_recommended';

export const INNOVATION_CATEGORIES = [
  'Agriculture and Food Security',
  'Education and Digital Learning',
  'Health and Healthcare Technology',
  'Artificial Intelligence and Data Science',
  'Software and Information Technology',
  'Engineering and Manufacturing',
  'Energy and Renewable Technology',
  'Environment and Climate Solutions',
  'Water and Sanitation',
  'Transportation and Smart Mobility',
  'Civic Technology and Digital Government',
  'Financial Technology',
  'Industry and Industrial Automation',
  'Science and Research',
  'Social Innovation and Community Development',
] as const;

export const ETHIOPIAN_REGIONS = [
  'Addis Ababa',
  'Oromia',
  'Amhara',
  'Sidama',
  'Tigray',
  'Somali',
  'South Ethiopia',
  'Central Ethiopia',
  'South West Ethiopia',
  'Afar',
  'Benishangul-Gumuz',
  'Gambela',
  'Harari',
  'Dire Dawa',
] as const;

export const SUBMISSION_TYPES = [
  'New Idea',
  'Research Finding',
  'Software Application',
  'Hardware Invention',
  'Engineering Solution',
  'Scientific Innovation',
  'Working Prototype',
  'Existing Technology',
] as const;

export const DEVELOPMENT_PHASES = [
  { index: 1, label: 'Idea Selected' },
  { index: 2, label: 'Initial Assessment' },
  { index: 3, label: 'Mentorship' },
  { index: 4, label: 'Technical Development' },
  { index: 5, label: 'Prototype Creation' },
  { index: 6, label: 'Testing and Validation' },
  { index: 7, label: 'Partnership Matching' },
  { index: 8, label: 'Implementation' },
  { index: 9, label: 'Impact Assessment' },
] as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  stakeholderType: StakeholderType;
  organization: string;
  region: string;
  bio?: string;
  skills?: string[];
  verificationStatus: VerificationStatus;
  hetriilAffiliated: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Challenge {
  id: string;
  title: string;
  organizationName: string;
  ownerId: string;
  category: string;
  region: string;
  problemDescription: string;
  backgroundContext?: string;
  expectedOutcomes?: string;
  requiredSkills?: string;
  eligibility?: string;
  availableSupport?: string;
  evaluationCriteria?: string;
  deadline: string;
  status: ChallengeStatus;
  approvalStatus: ApprovalStatus;
  programId?: string;
  submissionCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Innovation {
  id: string;
  title: string;
  executiveSummary: string;
  problemAddressed: string;
  proposedSolution: string;
  technicalExplanation?: string;
  category: string;
  submissionType: string;
  stage: InnovationStage;
  developmentPhase: number;
  potentialImpact?: string;
  requiredResources?: string;
  teamInfo?: string;
  authorId: string;
  authorName: string;
  institution: string;
  region: string;
  challengeId?: string;
  challengeTitle?: string;
  demoUrl?: string;
  imageUrl?: string;
  ipDeclaration: boolean;
  status: InnovationStatus;
  assignedEvaluatorIds: string[];
  beneficiariesReached: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Evaluation {
  id: string;
  innovationId: string;
  innovationAuthorId: string;
  challengeId?: string;
  evaluatorId: string;
  evaluatorName: string;
  conflictDeclared: boolean;
  conflictNotes?: string;
  originalityScore: number;
  feasibilityScore: number;
  relevanceScore: number;
  applicabilityScore: number;
  impactScore: number;
  scalabilityScore: number;
  readinessScore: number;
  totalScore: number;
  feedback: string;
  recommendation: RecommendationType;
  status: 'submitted' | 'finalized';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Program {
  id: string;
  title: string;
  programType: string;
  organizer: string;
  description: string;
  eligibility?: string;
  timeline: string;
  stages?: string;
  status: 'active' | 'upcoming' | 'completed';
  createdAt?: unknown;
}

export interface Milestone {
  id: string;
  innovationId: string;
  authorId: string;
  partnerId?: string;
  partnerName?: string;
  stageIndex: number;
  stageLabel: string;
  progressSummary: string;
  testingOutcome?: string;
  evidenceUrl?: string;
  beneficiariesReported: number;
  implementationStatus: 'planned' | 'in_progress' | 'validated' | 'deployed';
  isPublic: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Partnership {
  id: string;
  innovationId: string;
  innovationTitle: string;
  innovationAuthorId: string;
  partnerId: string;
  partnerName: string;
  partnerOrganization: string;
  supportType: string;
  message: string;
  status: 'proposed' | 'active' | 'completed' | 'declined';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface KnowledgeResource {
  id: string;
  title: string;
  resourceType: string;
  category: string;
  summary: string;
  content?: string;
  publisher: string;
  publishedDate: string;
  createdAt?: unknown;
}

export type PublicTab =
  | 'home'
  | 'directory'
  | 'challenges'
  | 'programs'
  | 'impact'
  | 'resources';

export type WorkspaceTab =
  | 'overview'
  | 'submit'
  | 'publish-challenge'
  | 'evaluate'
  | 'development'
  | 'admin';
