import React, { useMemo } from 'react';
import { Market } from '../types';

interface Props {
  markets: Market[];
  loading: boolean;
}

export const MarketStatistics: React.FC<Props> = ({ markets, loading }) => {
  const stats = useMemo(() => {
    const suspended = markets.filter((market) => market.is_suspended).length;
    const released = markets.filter((market) => !market.is_suspended).length;

    return {
      total: markets.length,
      released,
      suspended
    };
  }, [markets]);

  if (loading) {
    return (
      <div className="stats-container">
        <h3 className="stats-title">Market Statistics</h3>
        <div className="loading-container">Loading statistics...</div>
      </div>
    );
  }

  return (
    <div className="stats-container">
      <h3 className="stats-title">Market Statistics</h3>
      {loading ? (
        <div className="loading-container">Loading statistics...</div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Released</span>
            <span className="stat-value stat-released">{stats.released}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Suspended</span>
            <span className="stat-value stat-suspended">{stats.suspended}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Markets</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
      )}
    </div>
  );
};
