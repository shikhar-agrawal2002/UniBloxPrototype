export interface TargetField {
  id: string;
  label: string;
  required: boolean;
  type: 'string' | 'date' | 'number' | 'boolean' | 'enum';
  description: string;
}

export interface SourceColumn {
  id: string;
  header: string;
  sampleValues: string[];
}

export interface MappingProposal {
  sourceColumnId: string;
  targetFieldId: string | null;
  confidence: number;
  reasoning: string;
  layer: 'Exact' | 'Synonym' | 'Fuzzy' | 'Semantic' | 'Manual';
  isConfirmed: boolean; // For low confidence overrides
}

export type MappingState = 'upload' | 'analyzing' | 'review' | 'success';

export interface AuditLogEntry {
  timestamp: string;
  action: string;
  details: string;
}