
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import AIStylist from './components/AIStylist';
import SalonDiscovery from './components/SalonDiscovery';
import BridalPlanner from './components/BridalPlanner';
import Dashboard from './components/Dashboard';
import LeadCenter from './components/LeadCenter';
import Profile from './components/Profile';
import Onboarding from './components/Onboarding';
import { AppTab, UserProfile } from './types';
import { api } from './services/api';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.STYLING);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('zoonai_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoaded(true);
  }, []);

  const handleUpdateUser = async (updatedUser: UserProfile) => {
    setUser(updatedUser);
    localStorage.setItem('zoonai_user', JSON.stringify(updatedUser));
    
    // Sync profile to Supabase in the background
    try {
      await api.upsertProfile(updatedUser);
    } catch (err) {
      console.error("Profile sync failed:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('zoonai_user');
    setUser(null);
    setActiveTab(AppTab.STYLING);
  };

  if (!isLoaded) return null;
  if (!user) return <Onboarding onComplete={handleUpdateUser} />;

  const renderContent = () => {
    const isBride = user.type === 'Bride';

    switch (activeTab) {
      case AppTab.STYLING:
        return <AIStylist user={user} />;
      case AppTab.DISCOVERY:
        return isBride ? <SalonDiscovery user={user} updateUser={handleUpdateUser} /> : <LeadCenter user={user} />;
      case AppTab.PLANNER:
        return <BridalPlanner user={user} />;
      case AppTab.DASHBOARD:
        return <Dashboard user={user} />;
      case AppTab.PROFILE:
        return <Profile user={user} updateUser={handleUpdateUser} onLogout={handleLogout} />;
      default:
        return <AIStylist user={user} />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} user={user}>
      <div className="max-w-md mx-auto min-h-full">
        {renderContent()}
      </div>
    </Layout>
  );
};

export default App;
