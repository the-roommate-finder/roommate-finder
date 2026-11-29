// This hint selects a placeholder layout only. The member API verifies the session.
export function hasListerLayout(token?: string) {
  try {
    return JSON.parse(Buffer.from(token?.split('.')[1] || '', 'base64url').toString()).role === 'lister';
  } catch {
    return false;
  }
}
