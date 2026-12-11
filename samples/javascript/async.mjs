// Load and format member records from an API endpoint.
import { formatMembers } from './core.js';

export async function loadMembers(url, { signal } = {}) {
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const members = await response.json();
    return formatMembers(members);
  } catch (error) {
    console.error('Cannot load members:', error);
    throw error;
  } finally {
    console.debug('Request finished');
  }
}

export const describe = async ({ name = 'guest', ...details } = {}) => ({
  name,
  message: `Welcome ${name.toUpperCase()} — ${Object.keys(details).length} fields`
});
