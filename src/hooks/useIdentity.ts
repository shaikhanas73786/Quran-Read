import { useCallback, useState } from 'react';

const IDENTITY_KEY = 'quran_read_my_person_id';

export function useIdentity() {
  const [myPersonId, setMyPersonId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(IDENTITY_KEY);
    } catch {
      return null;
    }
  });

  const selectIdentity = useCallback((personId: string) => {
    setMyPersonId(personId);
    try {
      localStorage.setItem(IDENTITY_KEY, personId);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const clearIdentity = useCallback(() => {
    setMyPersonId(null);
    try {
      localStorage.removeItem(IDENTITY_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return { myPersonId, selectIdentity, clearIdentity };
}
