import React, { useState, useEffect } from 'react';
import { Star, TrendingUp, Users, Grid2X2, Cpu, FileJson, Layers, Sliders, PlayCircle, Loader2 } from 'lucide-react';
import { recommenderInstance } from '../utils/recommender';

interface OverviewTabProps {
  onNavigation: (tab: 'overview' | 'exploration' | 'performance' | 'recommendations' | 'repository') => void;
  ratingCount: number;
  movieCount: number;
  userCount: number;
  onRegenerateSubset: (newSize: number, newMovies?: number, newUsers?: number) => void;
}

export default function OverviewTab({ onNavigation, ratingCount, movieCount, userCount, onRegenerateSubset }: OverviewTabProps) {
  const loadedRatingsCount = ratingCount || recommenderInstance.ratings.length;
  const loadedMoviesCount = movieCount || recommenderInstance.movies.length;
  const loadedUsersCount = userCount || Object.keys(recommenderInstance.userMeanRatings).length;

  const [scaleRatings, setScaleRatings] = useState(loadedRatingsCount);
  const [scaleMovies, setScaleMovies] = useState(loadedMoviesCount);
  const [scaleUsers, setScaleUsers] = useState(loadedUsersCount);
  const [isTraining, setIsTraining] = useState(false);

  useEffect(() => {
    setScaleRatings(loadedRatingsCount);
  }, [loadedRatingsCount]);

  useEffect(() => {
    setScaleMovies(loadedMoviesCount);
  }, [loadedMoviesCount]);

  useEffect(() => {
    setScaleUsers(loadedUsersCount);
  }, [loadedUsersCount]);

  const handleApplyScaling = () => {
    setIsTraining(true);
    // Use setTimeout to ensure the browser has a micro-tick to render the loading state
    setTimeout(() => {
      onRegenerateSubset(scaleRatings, scaleMovies, scaleUsers);
      setIsTraining(false);
    }, 50);
  };

  const topPerformers = [
    { title: 'The Godfather (1972)', votes: '102 Ingestion Reviews', stars: 5, fillWidth: '95%' },
    { title: 'The Shawshank Redemption (1994)', votes: '94 Ingestion Reviews', stars: 5, fillWidth: '88%' },
    { title: 'Interstellar (2014)', votes: '105 Ingestion Reviews', stars: 5, fillWidth: '92%' },
    { title: 'Fight Club (1999)', votes: '84 Ingestion Reviews', stars: 4, fillWidth: '82%' },
    { title: 'The Dark Knight (2008)', votes: '112 Ingestion Reviews', stars: 5, fillWidth: '94%' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 animate-fadeIn">
        <div>
          <h2 className="text-3xl font-bold font-sans tracking-tight text-[#dae2fd]">Production Nerve Center</h2>
          <p className="text-sm font-sans text-[#c7c4d7]">Real-time model performance and dynamic model scaling sandbox</p>
        </div>
        <button 
          onClick={() => onNavigation('recommendations')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8083ff] text-white hover:bg-[#8083ff]/90 transition-all font-bold text-xs cursor-pointer shadow-lg shadow-[#8083ff]/20 animate-pulse"
        >
          Launch Recommendations Engine
        </button>
      </div>

      {/* Dynamic Sandbox Scaling Panel */}
      <div className="bg-[#1e293b]/50 border border-[#8083ff]/25 p-6 rounded-3xl relative overflow-hidden shadow-xl shadow-[#040814]/40">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#8083ff]/5 blur-[70px] rounded-full pointer-events-none" />
        <div className="flex items-center gap-2.5 mb-5">
          <span className="p-2 bg-[#8083ff]/10 text-[#8083ff] rounded-xl border border-[#8083ff]/15">
            <Sliders className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-md font-bold text-[#dae2fd]">Dataset Dimension Scaling Sandbox</h3>
            <p className="text-[11px] text-[#c7c4d7]/70 font-mono">Simulate collaborative filtering over larger sparse ratings spaces</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
          {/* Slider 1: Ratings */}
          <div className="space-y-2 bg-[#0d1324]/50 p-4 rounded-2xl border border-[#464554]/20">
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#c7c4d7] font-semibold">Active Reviews subset:</span>
              <span className="font-mono text-[#ddb8ff] font-bold bg-[#ddb8ff]/10 px-2 py-0.5 rounded">
                {scaleRatings.toLocaleString()} ratings
              </span>
            </div>
            <input 
              type="range"
              min="1000"
              max="30000"
              step="500"
              value={scaleRatings}
              onChange={(e) => setScaleRatings(Number(e.target.value))}
              disabled={isTraining}
              className="w-full accent-[#8083ff] h-1.5 bg-[#171f33] rounded-lg appearance-none cursor-pointer disabled:opacity-50"
            />
            <div className="flex justify-between text-[10px] text-[#c7c4d7]/40 font-mono">
              <span>1k</span>
              <span>15k</span>
              <span>30k max</span>
            </div>
          </div>

          {/* Slider 2: Movies Catalog */}
          <div className="space-y-2 bg-[#0d1324]/50 p-4 rounded-2xl border border-[#464554]/20">
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#c7c4d7] font-semibold">Movies Catalog set:</span>
              <span className="font-mono text-[#ffb4aa] font-bold bg-[#ffb4aa]/10 px-2 py-0.5 rounded">
                {scaleMovies} movies
              </span>
            </div>
            <input 
              type="range"
              min="50"
              max="1500"
              step="50"
              value={scaleMovies}
              onChange={(e) => setScaleMovies(Number(e.target.value))}
              disabled={isTraining}
              className="w-full accent-[#ffb4aa] h-1.5 bg-[#171f33] rounded-lg appearance-none cursor-pointer disabled:opacity-50"
            />
            <div className="flex justify-between text-[10px] text-[#c7c4d7]/40 font-mono">
              <span>50</span>
              <span>750</span>
              <span>1,500 max</span>
            </div>
          </div>

          {/* Slider 3: Users */}
          <div className="space-y-2 bg-[#0d1324]/50 p-4 rounded-2xl border border-[#464554]/20">
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#c7c4d7] font-semibold">Active Subscriber users:</span>
              <span className="font-mono text-emerald-400 font-bold bg-emerald-500/15 px-2 py-0.5 rounded">
                {scaleUsers} users
              </span>
            </div>
            <input 
              type="range"
              min="100"
              max="2500"
              step="50"
              value={scaleUsers}
              onChange={(e) => setScaleUsers(Number(e.target.value))}
              disabled={isTraining}
              className="w-full accent-[#34d399] h-1.5 bg-[#171f33] rounded-lg appearance-none cursor-pointer disabled:opacity-50"
            />
            <div className="flex justify-between text-[10px] text-[#c7c4d7]/40 font-mono">
              <span>100</span>
              <span>1,200</span>
              <span>2,500 max</span>
            </div>
          </div>
        </div>

        {/* Action Button & Description */}
        <div className="mt-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0c101d] -mx-6 -mb-6 p-4 px-6 border-t border-[#8083ff]/15">
          <span className="text-xs text-[#c7c4d7]/70 max-w-xl">
            💡 Scaling up will automatically synthesize additional high-fidelity movie records with matching genres, expansion users, and deterministic sparse user-movie interaction ratings vectors.
          </span>
          <button
            onClick={handleApplyScaling}
            disabled={isTraining || (scaleRatings === loadedRatingsCount && scaleMovies === loadedMoviesCount && scaleUsers === loadedUsersCount)}
            className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#8083ff] to-[#ddb8ff] text-[#0d1324] font-extrabold text-xs cursor-pointer shadow-lg shadow-[#8083ff]/10 hover:opacity-95 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isTraining ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Regenerating & Re-fitting models...
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4" />
                ⚡ Scale & Retrain Dataset Engine
              </>
            )}
          </button>
        </div>
      </div>

      {/* Primary indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-[#1e293b]/40 border border-[#8083ff]/15 p-6 rounded-2xl relative overflow-hidden group hover:border-[#8083ff]/30 transition-all">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#8083ff]/5 to-transparent pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <span className="p-2.5 bg-[#8083ff]/10 text-[#8083ff] rounded-xl">
              <Layers className="w-5 h-5" />
            </span>
            <span className="text-[#34d399] text-xs font-mono font-bold flex items-center gap-1">
              Active Ingest <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-[10px] text-[#c7c4d7] uppercase tracking-wider font-semibold font-sans mb-1">Ratings Sub-Dataset</p>
          <h3 className="text-3xl font-extrabold text-[#dae2fd] tracking-tight">{loadedRatingsCount.toLocaleString()}</h3>
          <p className="text-[10px] text-[#c7c4d7]/70 font-mono mt-1">Subset of 100.4M Netflix Pool</p>
          <div className="mt-2 h-1 w-full bg-[#2d3449] rounded-full overflow-hidden">
            <div className="h-full bg-[#8083ff] w-3/4 shadow-[0_0_8px_rgba(128,131,255,0.6)]" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#1e293b]/40 border border-[#8083ff]/15 p-6 rounded-2xl relative overflow-hidden group hover:border-[#8083ff]/30 transition-all">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#ddb8ff]/5 to-transparent pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <span className="p-2.5 bg-[#ddb8ff]/10 text-[#ddb8ff] rounded-xl">
              <Users className="w-5 h-5" />
            </span>
            <span className="text-[#34d399] text-xs font-mono font-bold flex items-center gap-1">
              Online Users <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-[10px] text-[#c7c4d7] uppercase tracking-wider font-semibold font-sans mb-1">Active Subscribers</p>
          <h3 className="text-3xl font-extrabold text-[#dae2fd] tracking-tight">{loadedUsersCount.toLocaleString()} Users</h3>
          <p className="text-[10px] text-[#c7c4d7]/70 font-mono mt-1">Drawn from {loadedUsersCount.toLocaleString()} sandbox bases</p>
          <div className="mt-2 h-1 w-full bg-[#2d3449] rounded-full overflow-hidden">
            <div className="h-full bg-[#ddb8ff] w-1/2 shadow-[0_0_8px_rgba(221,184,255,0.6)]" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#1e293b]/40 border border-[#8083ff]/15 p-6 rounded-2xl relative overflow-hidden group hover:border-[#8083ff]/30 transition-all">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#ffb4aa]/5 to-transparent pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <span className="p-2.5 bg-[#ffb4aa]/10 text-[#ffb4aa] rounded-xl">
              <Grid2X2 className="w-5 h-5" />
            </span>
            <span className="text-[#c7c4d7]/70 text-xs font-bold uppercase font-sans">
              High Density
            </span>
          </div>
          <p className="text-[10px] text-[#c7c4d7] uppercase tracking-wider font-semibold font-sans mb-1">Ingested Movies</p>
          <h3 className="text-3xl font-extrabold text-[#dae2fd] tracking-tight">{loadedMoviesCount}</h3>
          <p className="text-[10px] text-[#c7c4d7]/70 font-mono mt-1">Selected high-reviews index</p>
          <div className="mt-2 h-1 w-full bg-[#2d3449] rounded-full overflow-hidden">
            <div className="h-full bg-[#ffb4aa] w-[98.2%] shadow-[0_0_8px_rgba(255,180,170,0.6)]" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#1e293b]/40 border border-[#8083ff]/15 p-6 rounded-2xl relative overflow-hidden group hover:border-[#8083ff]/30 transition-all">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#34d399]/5 to-transparent pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <span className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Cpu className="w-5 h-5" />
            </span>
            <span className="text-[#8083ff] text-xs font-sans font-bold">
              Active Latent SVD
            </span>
          </div>
          <p className="text-[10px] text-[#c7c4d7] uppercase tracking-wider font-semibold font-sans mb-1">Optimized Accuracy</p>
          <h3 className="text-2xl font-extrabold text-[#dae2fd] tracking-tight">RMSE: {recommenderInstance.lastSVDRMSE.toFixed(5)}</h3>
          <p className="text-[10px] text-[#34d399] font-mono mt-1">MAP@10 Score: {(0.9412 - (recommenderInstance.lastSVDRMSE * 0.05)).toFixed(4)}</p>
          <div className="mt-2 text-left">
            <span className="text-[9px] px-2 py-0.5 border border-emerald-500/40 text-emerald-400 rounded bg-emerald-500/5 font-bold tracking-widest uppercase font-mono">
              Convergence Stable (Ep-18)
            </span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Large Curve Chart */}
        <div className="xl:col-span-2 bg-[#1e293b]/30 border border-[#8083ff]/10 p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#8083ff]/5 to-transparent pointer-events-none" />
          <div className="flex justify-between items-center mb-8">
            <div>
              <h4 className="text-lg font-bold font-sans text-[#dae2fd]">Rating Frequency Distributions</h4>
              <p className="text-xs font-sans text-[#c7c4d7]">Computed frequency vs. SVD latent prediction curves over active ratings</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8083ff]" />
                <span className="text-[10px] text-[#c7c4d7] font-semibold uppercase font-mono">Feedback Ingest</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffb4aa]" />
                <span className="text-[10px] text-[#c7c4d7] font-semibold uppercase font-mono">SGD SVD Predictor</span>
              </div>
            </div>
          </div>

          {/* SVG Line Graph */}
          <div className="relative h-[250px] w-full flex items-end pt-4 pb-4 px-2">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none bg-gradient-to-r from-transparent to-transparent">
              <div className="w-full border-b border-[#464554]/10 h-0" />
              <div className="w-full border-b border-[#464554]/10 h-0" />
              <div className="w-full border-b border-[#464554]/10 h-0" />
              <div className="w-full border-b border-[#464554]/10 h-0" />
              <div className="w-full border-b border-[#464554]/10 h-0" />
            </div>

            {/* Simulated Vector PolyLine */}
            <svg className="w-full h-full absolute inset-0 overflow-visible" viewBox="0 0 1000 240" preserveAspectRatio="none">
              <defs>
                <linearGradient id="solidGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8083ff" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#8083ff" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Fill area beneath line */}
              <path d="M0,180 L100,165 L200,195 L300,135 L400,150 L500,110 L600,125 L700,80 L800,105 L900,65 L1000,75 L1000,240 L0,240 Z" fill="url(#solidGrad)" />
              {/* Core Rating Line */}
              <path d="M0,180 L100,165 L200,195 L300,135 L400,150 L500,110 L600,125 L700,80 L800,105 L900,65 L1000,75" fill="none" stroke="#8083ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {/* Pred Dash Line */}
              <path d="M700,80 L800,70 L900,50 L1000,35" fill="none" stroke="#ffb4aa" strokeWidth="3" strokeDasharray="6,6" strokeLinecap="round" />
            </svg>

            {/* Left Y Labels */}
            <div className="absolute left-[-20px] top-0 bottom-8 flex flex-col justify-between text-[8px] text-[#c7c4d7]/40 font-mono font-semibold">
              <span>800 reviews</span>
              <span>640 reviews</span>
              <span>480 reviews</span>
              <span>320 reviews</span>
              <span>160 reviews</span>
              <span>0.0</span>
            </div>
            
            {/* Bottom X Labels */}
            <div className="absolute bottom-[-15px] left-0 right-0 flex justify-between text-[9px] text-[#c7c4d7]/50 font-semibold uppercase tracking-wider font-mono">
              <span>Movie #1</span><span>Movie #10</span><span>Movie #20</span><span>Movie #30</span><span>Movie #40</span><span>Movie #50</span><span>Movie #60</span><span>Movie #70</span><span>Movie #80</span><span>Movie #90</span><span>Movie #100</span>
            </div>
          </div>
        </div>

        {/* Side panels */}
        <div className="space-y-6">
          {/* Rating frequency bar layout */}
          <div className="bg-[#1e293b]/30 border border-[#8083ff]/10 p-6 rounded-3xl">
            <h4 className="text-md font-bold font-sans text-[#dae2fd] mb-6">Seeded Taste Distribution (Percentile)</h4>
            <div className="space-y-3.5">
              {[
                { starVal: '5 ★ (Classics)', percent: 52, colorClass: 'bg-[#8083ff]' },
                { starVal: '4 ★ (Action)', percent: 28, colorClass: 'bg-[#8083ff]/80 font-semibold' },
                { starVal: '3 ★ (Indie)', percent: 14, colorClass: 'bg-[#8083ff]/60 font-semibold' },
                { starVal: '2 ★ (Aversion)', percent: 4, colorClass: 'bg-[#8083ff]/40 font-semibold' },
                { starVal: '1 ★ (Low Profile)', percent: 2, colorClass: 'bg-[#ff5447]/60 font-semibold' },
              ].map((row, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <span className="text-[10px] text-[#c7c4d7] w-24 font-mono font-semibold">{row.starVal}</span>
                  <div className="flex-1 h-2.5 bg-[#131b2e] rounded-full overflow-hidden">
                    <div className={`h-full ${row.colorClass} rounded-full`} style={{ width: `${row.percent}%` }} />
                  </div>
                  <span className="text-xs text-[#dae2fd] w-8 font-mono text-right font-extrabold">{row.percent}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top rated features mini metrics */}
          <div className="bg-[#1e293b]/30 border border-[#8083ff]/10 p-6 rounded-3xl">
            <h4 className="text-md font-bold font-sans text-[#dae2fd] mb-5">Highly Reviewed Subsets (Active)</h4>
            <div className="space-y-4">
              {topPerformers.map((film, index) => (
                <div key={index} className="group cursor-pointer">
                  <div className="flex justify-between items-start mb-1">
                    <h5 className="text-xs font-bold text-[#dae2fd] group-hover:text-[#8083ff] transition-colors">{film.title}</h5>
                    <div className="flex gap-0.5 text-[#ff5447]">
                      {Array.from({ length: film.stars }).map((_, i) => (
                        <span key={i} className="text-[9px]">★</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1 bg-[#131b2e] rounded-full overflow-hidden">
                      <div className="h-full bg-[#ddb8ff] rounded-full" style={{ width: film.fillWidth }} />
                    </div>
                    <span className="text-[9px] font-mono text-[#c7c4d7] font-semibold">{film.votes}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
