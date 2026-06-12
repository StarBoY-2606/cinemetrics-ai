/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewTab from './components/OverviewTab';
import ExplorationTab from './components/ExplorationTab';
import ModelPerformanceTab from './components/ModelPerformanceTab';
import RecommendationsTab from './components/RecommendationsTab';
import RepositoryTab from './components/RepositoryTab';
import { Tab } from './types';
import { recommenderInstance } from './utils/recommender';
import { Cpu, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [activeModel, setActiveModel] = useState<'SVD' | 'CF'>('SVD');
  const [searchQuery, setSearchQuery] = useState('');
  const [datasetLoaded, setDatasetLoaded] = useState(false);
  const [ratingCount, setRatingCount] = useState(0);
  const [movieCount, setMovieCount] = useState(100);
  const [userCount, setUserCount] = useState(350);

  useEffect(() => {
    // Ingest and train initial recommendations in memory
    recommenderInstance.loadDataset().then(() => {
      setRatingCount(recommenderInstance.ratings.length);
      setMovieCount(recommenderInstance.movies.length);
      setUserCount(Object.keys(recommenderInstance.userMeanRatings).length);
      setDatasetLoaded(true);
    });
  }, []);

  const handleRegenerateSubset = (newSize: number, newMovies?: number, newUsers?: number) => {
    recommenderInstance.regenerateSubset(newSize, newMovies, newUsers);
    setRatingCount(recommenderInstance.ratings.length);
    setMovieCount(recommenderInstance.movies.length);
    setUserCount(Object.keys(recommenderInstance.userMeanRatings).length);
  };

  const toggleModel = () => {
    setActiveModel((prev) => (prev === 'SVD' ? 'CF' : 'SVD'));
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewTab 
            onNavigation={(tab) => setActiveTab(tab)} 
            ratingCount={ratingCount} 
            movieCount={movieCount}
            userCount={userCount}
            onRegenerateSubset={handleRegenerateSubset} 
          />
        );
      case 'exploration':
        return (
          <ExplorationTab 
            ratingCount={ratingCount} 
            movieCount={movieCount}
            userCount={userCount}
            onRegenerateSubset={handleRegenerateSubset} 
          />
        );
      case 'performance':
        return (
          <ModelPerformanceTab 
            ratingCount={ratingCount} 
            movieCount={movieCount}
            userCount={userCount}
            onRegenerateSubset={handleRegenerateSubset} 
          />
        );
      case 'recommendations':
        return <RecommendationsTab />;
      case 'repository':
        return <RepositoryTab />;
      default:
        return (
          <OverviewTab 
            onNavigation={(tab) => setActiveTab(tab)} 
            ratingCount={ratingCount} 
            movieCount={movieCount}
            userCount={userCount}
            onRegenerateSubset={handleRegenerateSubset} 
          />
        );
    }
  };

  if (!datasetLoaded) {
    return (
      <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] flex flex-col justify-center items-center p-6 selection:bg-[#8083ff]/30">
        <div className="fixed top-[15%] left-[20%] w-[350px] h-[350px] bg-[#8083ff]/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="fixed bottom-[15%] right-[20%] w-[350px] h-[350px] bg-[#7c03d3]/5 blur-[130px] rounded-full pointer-events-none" />
        
        <div className="max-w-md w-full text-center space-y-6 bg-[#131b2e]/60 border border-[#8083ff]/20 p-8 rounded-3xl backdrop-blur-xl shadow-2xl shadow-[#02050c]/80 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#8083ff] to-transparent animate-pulse" />
          
          <div className="flex justify-center mb-2">
            <div className="relative p-4 bg-[#8083ff]/10 rounded-2xl border border-[#8083ff]/30 animate-pulse">
              <Cpu className="w-8 h-8 text-[#8083ff]" />
              <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#131b2e]" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-xl font-bold tracking-tight text-[#dae2fd] flex items-center justify-center gap-1.5 font-sans">
              <Sparkles className="w-4 h-4 text-[#ddb8ff]" /> CineMetrics Neural Engine
            </h1>
            <p className="text-xs text-[#c7c4d7]/70 font-mono">Initializing Matrix Ingest...</p>
          </div>

          <div className="p-4 bg-[#0a0f1d] border border-[#464554]/20 rounded-2xl text-[11px] text-[#c0c1ff] font-mono leading-relaxed text-left space-y-1">
            <p className="text-[#c7c4d7]/40">&gt; npm run load-dataset</p>
            <p className="text-emerald-400">&gt; Parsing movie_titles.csv [100 titles] ...</p>
            <p className="text-emerald-400">&gt; Streaming cleaned_ratings.csv [8,000+ reviews] ...</p>
            <p className="text-yellow-400 animate-pulse">&gt; Commencing in-memory latent factor SVD training...</p>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-32 h-1 bg-[#20293d] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#8083ff] to-[#ddb8ff] rounded-full animate-progress" />
            </div>
            <span className="text-[9px] text-[#c7c4d7]/50 uppercase tracking-widest font-bold">Please wait</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] font-sans selection:bg-[#8083ff]/30 selection:text-white">
      {/* Sidebar Section */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        activeModel={activeModel} 
        toggleModel={toggleModel} 
      />

      {/* Main content wrapper */}
      <div className="ml-[280px] min-h-screen relative flex flex-col">
        {/* Background ambient lighting */}
        <div className="fixed top-[-15%] right-[-10%] w-[600px] h-[600px] bg-[#8083ff]/10 blur-[150px] rounded-full pointer-events-none -z-10 animate-pulse" />
        <div className="fixed bottom-[-10%] left-[10%] w-[500px] h-[500px] bg-[#7c03d3]/5 blur-[120px] rounded-full pointer-events-none -z-10" />

        {/* Top Header */}
        <Header 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
          title="Production Nerve Center" 
          subtitle="Real-time model performance and consumption metrics" 
        />

        {/* Content Body */}
        <main className="flex-1 pt-24 px-8 pb-12 overflow-y-auto max-w-7xl w-full mx-auto animate-fadeIn">
          {renderActiveTab()}
        </main>
      </div>
    </div>
  );
}
