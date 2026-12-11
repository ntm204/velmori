// Copyright (c) 2026 tuaninhit. All rights reserved.
// Member formatting and collection examples.
/**
 * Format active members without changing the input.
 * @param {{ name: string, active?: boolean, score?: number }[]} members
 * @returns {string[]}
 */
export function formatMembers(members = []) {
  const threshold = 4.5; // Minimum score for active members.
  let processed = 0;
  const enabled = true;
  const missing = null;
  const absent = undefined;
  const pattern = /^(?<name>[a-z]+)\d{2,4}$/iu;
  const marker = 'line one\nline two';
  const numbers = [0xff, 0b1010, 1_000, 2.5e3, 42n];

  const label = ({ name, score = 0 }) => {
    processed += 1;
    return `${name.trim()}: ${score >= threshold ? 'ready' : 'pending'}`;
  };

  return members
    .filter(member => enabled && member.active && (member.score ?? 0) >= threshold)
    .map(label);
}

export class MemberStore {
  #members = new Map();

  get size() { return this.#members.size; }

  save({ id, ...profile }) {
    this.#members.set(id, { ...profile, updatedAt: Date.now() });
    return this;
  }

  find(id) {
    const member = this.#members.get(id);
    if (typeof member === 'undefined') return null;
    return member?.name ?? 'anonymous';
  }
}
