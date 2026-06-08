import { useState, useEffect, useRef } from 'react';
import { Market, Filters } from '../types';
import { api } from '../services/api';

export const useMarkets = () => {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingIds, setUpdatingIds] = useState<Set<number>>(new Set());
  const updatingIdsRef = useRef<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const syncUpdatingIds = () => {
    setUpdatingIds(new Set(updatingIdsRef.current));
  };

  const fetchMarkets = async (filters?: Partial<Filters>) => {
    try {
      setLoading(true);
      setError(null);

      // Remove empty filter values
      const cleanFilters = filters
        ? Object.fromEntries(Object.entries(filters).filter(([_, value]) => value && value !== ''))
        : {};

      const result = await api.getMarkets(cleanFilters);
      setMarkets(result.data);
    } catch (err) {
      console.error('Error fetching markets:', err);
      setError('Failed to fetch markets');
    } finally {
      setLoading(false);
    }
  };

  // Handle manual suspension override toggle
  const toggleSuspension = async (marketId: number) => {
    if (updatingIdsRef.current.has(marketId)) return;

    const market = markets.find((m) => m.id === marketId);
    if (!market) return;

    const snapshot = {
      manual_suspension: market.manual_suspension,
      is_suspended: market.is_suspended
    };
    const newManualSuspension = market.is_suspended ? 0 : 1;
    const newSuspendedState = !market.is_suspended;

    updatingIdsRef.current.add(marketId);
    syncUpdatingIds();

    try {
      await api.updateManualSuspension(marketId, Boolean(newManualSuspension));
      setMarkets((prevMarkets) =>
        prevMarkets.map((m) =>
          m.id === marketId
            ? {
                ...m,
                manual_suspension: newManualSuspension,
                is_suspended: newSuspendedState
              }
            : m
        )
      );
    } catch (err) {
      console.error('Error updating manual override:', err);
      // Revert optimistic update on error
      setMarkets((prevMarkets) =>
        prevMarkets.map((m) =>
          m.id === marketId
            ? {
                ...m,
                manual_suspension: snapshot.manual_suspension,
                is_suspended: snapshot.is_suspended
              }
            : m
        )
      );
    } finally {
      updatingIdsRef.current.delete(marketId);
      syncUpdatingIds();
    }
  };

  useEffect(() => {
    fetchMarkets();
  }, []);

  return {
    markets,
    loading,
    updatingIds,
    error,
    fetchMarkets,
    toggleSuspension
  };
};
