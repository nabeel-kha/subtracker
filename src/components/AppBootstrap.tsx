import { useEffect, useRef } from 'react';

import { reconcileOnLaunch } from '@/lib/reminders';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectSubscriptions } from '@/store/subscriptionsSlice';

/**
 * Runs one-time launch reconciliation: rolls any past-due renewal dates forward
 * to their next occurrence and reschedules reminders. Renders nothing.
 */
export function AppBootstrap() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectSubscriptions);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    reconcileOnLaunch(items, dispatch);
    // Intentionally run only once on mount, after store rehydration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
