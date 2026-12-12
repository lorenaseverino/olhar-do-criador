import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * Persists structured Zampri workspace modules in Supabase (`zampri_workspace_state`)
 * with instant localStorage fallback so edits work immediately even before SQL migration
 * and sync seamlessly across Lorena, Matheus and Fernanda once migrated.
 */
export function useZampriStore<T>(
  clientId: number,
  stateKey: string,
  initialValue: T
): [T, (updater: T | ((prev: T) => T)) => void, { saving: boolean; syncedCloud: boolean }] {
  const lsKey = `zampri_state_${clientId}_${stateKey}`;

  const [value, setValue] = useState<T>(() => {
    try {
      const cached = window.localStorage.getItem(lsKey);
      if (cached) return JSON.parse(cached) as T;
    } catch {
      // ignore storage errors
    }
    return initialValue;
  });

  const [saving, setSaving] = useState(false);
  const [syncedCloud, setSyncedCloud] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('zampri_workspace_state')
          .select('payload')
          .eq('client_id', clientId)
          .eq('state_key', stateKey)
          .maybeSingle();

        if (!active) return;
        if (!error) {
          setSyncedCloud(true);
          if (data && data.payload !== undefined && data.payload !== null) {
            setValue(data.payload as T);
            try {
              window.localStorage.setItem(lsKey, JSON.stringify(data.payload));
            } catch {
              // ignore
            }
          }
        }
      } catch {
        // Table not migrated yet — fallback stays active silently
      }
    })();
    return () => {
      active = false;
    };
  }, [clientId, stateKey, lsKey]);

  const updateValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next = typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater;
        try {
          window.localStorage.setItem(lsKey, JSON.stringify(next));
        } catch {
          // ignore
        }

        void (async () => {
          setSaving(true);
          try {
            const { error } = await supabase.from('zampri_workspace_state').upsert(
              {
                client_id: clientId,
                state_key: stateKey,
                payload: next,
              },
              { onConflict: 'client_id,state_key' }
            );
            if (!error) setSyncedCloud(true);
          } catch {
            // graceful local fallback
          } finally {
            setSaving(false);
          }
        })();

        return next;
      });
    },
    [clientId, stateKey, lsKey]
  );

  return [value, updateValue, { saving, syncedCloud }];
}
