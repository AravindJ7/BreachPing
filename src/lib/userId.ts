const STORAGE_KEY = 'breachping_uid';

function generateRandomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `bp_${crypto.randomUUID()}`;
  }
  const randomPart = Math.random().toString(36).substring(2, 10);
  const timePart = Date.now().toString(36);
  return `bp_${timePart}_${randomPart}`;
}

/**
 * Retrieves the stable random user ID from localStorage under 'breachping_uid',
 * generating and persisting one on first load.
 */
export function getOrCreateUserId(): string {
  try {
    const existingId = localStorage.getItem(STORAGE_KEY);
    if (existingId && existingId.trim() !== '') {
      return existingId;
    }
    const newId = generateRandomId();
    localStorage.setItem(STORAGE_KEY, newId);
    return newId;
  } catch {
    // In restricted or private browsing modes where localStorage may throw
    return generateRandomId();
  }
}
