export type Language = 'en' | 'fr';

export type EvidenceClassification =
  | 'documented'
  | 'established_physiology'
  | 'interpretation'
  | 'unknown'
  | 'simulation';

export interface EvidenceItem {
  id: string;
  claim: string;
  classification: EvidenceClassification;
  sourceRef: string;
  url?: string;
}

export interface StageCommitment {
  stageId: string;
  stageLabel: string;
  leadingHypothesis: string;
  dangerousAlternative: string;
  falsifyingFinding: string;
  confidence: number;
  skipped: boolean;
  submittedAt: string;
  documentedReality: string;
}

export interface IssueStorageState {
  schemaVersion: 1;
  issueNumber: string;
  commitments: Record<string, StageCommitment>;
}

export interface LabMetricMeta {
  key: string;
  label: string;
  unit: string;
  normalMin: number;
  normalMax: number;
  minDomain: number;
  maxDomain: number;
  decimals?: number;
}

export interface LabTimepoint {
  id: string;
  timeLabel: string;
  hoursFromPresentation: number;
  clinicalNote: string;
  intervention?: string;
  vitals: {
    hr?: number;
    bp?: string;
    rr?: number;
    tempC?: number;
    spo2?: number;
  };
  values: Record<string, number>;
}

export interface PhysiologyModelReadout {
  label: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: 'normal' | 'abnormal' | 'critical';
}

export interface ReplayStageConfig {
  stageId: string;
  stageLabel: string;
  documentedReality: string;
}
