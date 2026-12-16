import type { IssueStorageState, StageCommitment } from './types';

export const COMMITMENTS_EVENT = 'tic:commitments-updated';

export function getStorageKey(issueNumber: string): string {
  return `tic_v1_issue_${issueNumber}`;
}

export function createEmptyState(issueNumber: string): IssueStorageState {
  return {
    schemaVersion: 1,
    issueNumber,
    commitments: {},
  };
}

export function readIssueStorage(issueNumber: string): IssueStorageState {
  if (typeof window === 'undefined') {
    return createEmptyState(issueNumber);
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey(issueNumber));
    if (!raw) return createEmptyState(issueNumber);
    const parsed = JSON.parse(raw) as Partial<IssueStorageState>;
    if (
      parsed &&
      parsed.schemaVersion === 1 &&
      parsed.issueNumber === issueNumber &&
      parsed.commitments &&
      typeof parsed.commitments === 'object'
    ) {
      return {
        schemaVersion: 1,
        issueNumber,
        commitments: parsed.commitments,
      };
    }
    return createEmptyState(issueNumber);
  } catch {
    return createEmptyState(issueNumber);
  }
}

export function saveStageCommitment(
  issueNumber: string,
  commitment: StageCommitment
): IssueStorageState {
  const current = readIssueStorage(issueNumber);
  const next: IssueStorageState = {
    schemaVersion: 1,
    issueNumber,
    commitments: {
      ...current.commitments,
      [commitment.stageId]: commitment,
    },
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(getStorageKey(issueNumber), JSON.stringify(next));
      window.dispatchEvent(
        new CustomEvent(COMMITMENTS_EVENT, { detail: { issueNumber } })
      );
    } catch {
      // Ignore storage quota or private-mode exceptions gracefully
    }
  }
  return next;
}

export function clearIssueStorage(issueNumber: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getStorageKey(issueNumber));
    window.dispatchEvent(
      new CustomEvent(COMMITMENTS_EVENT, { detail: { issueNumber } })
    );
  } catch {
    // Ignore storage access errors
  }
}

export function subscribeIssueStorage(
  issueNumber: string,
  onChange: (state: IssueStorageState) => void
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleCustom = (event: Event) => {
    const detail = (event as CustomEvent<{ issueNumber?: string }>).detail;
    if (!detail || detail.issueNumber === issueNumber) {
      onChange(readIssueStorage(issueNumber));
    }
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === getStorageKey(issueNumber)) {
      onChange(readIssueStorage(issueNumber));
    }
  };

  window.addEventListener(COMMITMENTS_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(COMMITMENTS_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}
