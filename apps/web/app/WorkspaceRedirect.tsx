'use client';

import { useEffect } from 'react';

export function WorkspaceRedirect() {
  useEffect(() => {
    const { hash, search } = window.location;
    if (new URLSearchParams(hash.slice(1)).has('invite') || new URLSearchParams(search).has('zendesk_connection')) {
      window.location.replace('/workspace' + search + hash);
    }
  }, []);
  return null;
}
