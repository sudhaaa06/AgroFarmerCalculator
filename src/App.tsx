import React, { lazy, Suspense, useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { AuthModal } from './components/auth/AuthModal';
import { AppLayout } from './components/layout/AppLayout';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { Dashboard } from './components/Dashboard';
import { AllCalculators } from './components/AllCalculators';
import { SavedCalculationsPage } from './components/SavedCalculationsPage';
import { SettingsPage } from './components/SettingsPage';
import { AboutAppPage } from './components/AboutAppPage';

import { TractorCalculator } from './components/calculators/TractorCalculator';
import { JcbCalculator } from './components/calculators/JcbCalculator';
import { TractorAreaCalculator } from './components/calculators/TractorAreaCalculator';
import { GeneralExpensesCalculator } from './components/calculators/GeneralExpensesCalculator';
import { CropCalculator } from './components/calculators/CropCalculator';
import { CropExpensesCalculator } from './components/calculators/CropExpensesCalculator';
import { InterestCalculator } from './components/calculators/InterestCalculator';

// Code-split heavier chart & satellite map modules so mobile initial load is instant
const LandMeasurementCalculator = lazy(() =>
  import('./components/calculators/LandMeasurementCalculator').then((m) => ({
    default: m.LandMeasurementCalculator,
  }))
);
const EmiCalculator = lazy(() =>
  import('./components/calculators/EmiCalculator').then((m) => ({
    default: m.EmiCalculator,
  }))
);
const SipCalculator = lazy(() =>
  import('./components/calculators/SipCalculator').then((m) => ({
    default: m.SipCalculator,
  }))
);
const ExpenseHistoryPage = lazy(() =>
  import('./components/ExpenseHistoryPage').then((m) => ({
    default: m.ExpenseHistoryPage,
  }))
);
const AgriServicesHub = lazy(() =>
  import('./components/agri/AgriServicesHub').then((m) => ({
    default: m.AgriServicesHub,
  }))
);

const ModuleFallback: React.FC = () => <LoadingScreen inline />;

const MainView: React.FC = () => {
  const { activeCalculator, activePage } = useApp();

  if (activeCalculator) {
    switch (activeCalculator) {
      case 'tractor':
        return <TractorCalculator />;
      case 'land-measurement':
        return (
          <Suspense fallback={<ModuleFallback />}>
            <LandMeasurementCalculator />
          </Suspense>
        );
      case 'jcb':
        return <JcbCalculator />;
      case 'tractor-area':
        return <TractorAreaCalculator />;
      case 'general-expenses':
        return <GeneralExpensesCalculator />;
      case 'crop':
        return <CropCalculator />;
      case 'crop-expenses':
        return <CropExpensesCalculator />;
      case 'interest':
        return <InterestCalculator />;
      case 'emi':
        return (
          <Suspense fallback={<ModuleFallback />}>
            <EmiCalculator />
          </Suspense>
        );
      case 'sip':
        return (
          <Suspense fallback={<ModuleFallback />}>
            <SipCalculator />
          </Suspense>
        );
    }
  }

  switch (activePage) {
    case 'home':
      return <Dashboard />;
    case 'calculators':
      return <AllCalculators />;
    case 'agri-hub':
      return (
        <Suspense fallback={<ModuleFallback />}>
          <AgriServicesHub />
        </Suspense>
      );
    case 'saved':
      return <SavedCalculationsPage />;
    case 'expenses':
      return (
        <Suspense fallback={<ModuleFallback />}>
          <ExpenseHistoryPage />
        </Suspense>
      );
    case 'settings':
      return <SettingsPage />;
    case 'about':
      return <AboutAppPage />;
  }
};

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFadingOut(true), 5500);
    const removeTimer = window.setTimeout(() => setShowSplash(false), 5800);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <AppProvider>
      <AuthProvider>
        {showSplash && <LoadingScreen fadingOut={fadingOut} />}
        <AppLayout>
          <MainView />
        </AppLayout>
        <AuthModal />
      </AuthProvider>
    </AppProvider>
  );
}

export default App;
