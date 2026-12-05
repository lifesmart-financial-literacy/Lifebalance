import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './styles/LifeBalance.css';
import './styles/buttons.css';
import WelcomePage from './pages/WelcomePage';
import Page2 from './pages/Page2';
import Page3 from './pages/Page3';
import Page4 from './pages/Page4';
import Page5 from './pages/Page5';
import LifeBalanceHeader from './components/LifeBalanceHeader';
import { track } from '../lib/lifesmart-analytics';
import {
  maybeRecordClassLaunch,
  recordFirstPartyEvents,
  resolveToolEntry,
} from '../firstPartyAnalytics';
import { LIFE_AREAS } from './lifeAreas';
import { clearSession, readSession, writeSession } from './session';


const EMPTY_SESSION = {
  currentPage: 1,
  baseScores: [],
  cashScores: [],
  timeScores: [],
};

const LifeBalance = () => {
  const saved = useRef(readSession());
  const [currentPage, setCurrentPage] = useState(saved.current?.currentPage || 1);
  const [baseScores, setBaseScores] = useState(saved.current?.baseScores || []); // Page 2
  const [cashScores, setCashScores] = useState(saved.current?.cashScores || []); // Page 3
  const [timeScores, setTimeScores] = useState(saved.current?.timeScores || []); // Page 4
  const [page2Step, setPage2Step] = useState(1); // For progressive reveal
  const [page3Step, setPage3Step] = useState(1); // For progressive reveal on Page 3
  const [page4Step, setPage4Step] = useState(1); // For progressive reveal on Page 4
  const navigate = useNavigate();
  const startedAt = useRef(null);

  useEffect(() => {
    writeSession({ currentPage, baseScores, cashScores, timeScores });
  }, [currentPage, baseScores, cashScores, timeScores]);

  // Scroll to top when page changes
  useEffect(() => {
    // Immediate scroll to top for better UX
    window.scrollTo(0, 0);
    
    // Smooth scroll to top for visual effect
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }, 100);
  }, [currentPage]);

  // First-party class launch counter (LifeSmart.live iframe / ?from=lesson).
  useEffect(() => {
    maybeRecordClassLaunch();
  }, []);

  // Navigation handlers. Catalogue events only - no PII (scores/labels never sent).
  const TOOL = 'life-balance';
  const handleWelcomeNext = () => {
    startedAt.current = Date.now();
    const entry = resolveToolEntry();
    track('tool_started', { tool: TOOL, entry });
    recordFirstPartyEvents([{ name: 'tool_started', entry }]);
    setCurrentPage(2);
  };
  const handlePage2Submit = (scores) => {
    track('tool_step_completed', { tool: TOOL, step: 1, step_count: 3 });
    recordFirstPartyEvents([{ name: 'tool_step_completed' }]);
    setBaseScores(scores);
    setCurrentPage(3);
  };
  const handlePage3Submit = (scores) => {
    track('tool_step_completed', { tool: TOOL, step: 2, step_count: 3 });
    recordFirstPartyEvents([{ name: 'tool_step_completed' }]);
    setCashScores(scores);
    setCurrentPage(4);
  };
  const handlePage4Submit = (scores) => {
    track('tool_step_completed', { tool: TOOL, step: 3, step_count: 3 });
    track('tool_completed', {
      tool: TOOL,
      duration_s: startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : undefined,
      steps: 3,
    });
    track('feature_used', { feature: 'snapshot', action: 'view' });
    recordFirstPartyEvents([
      { name: 'tool_step_completed' },
      { name: 'tool_completed' },
      { name: 'feature_used' },
    ]);
    setTimeScores(scores);
    setCurrentPage(5);
  };
  const handleRestart = () => {
    clearSession();
    setBaseScores(EMPTY_SESSION.baseScores);
    setCashScores(EMPTY_SESSION.cashScores);
    setTimeScores(EMPTY_SESSION.timeScores);
    setPage2Step(1);
    setPage3Step(1);
    setPage4Step(1);
    startedAt.current = null;
    setCurrentPage(1);
    navigate('/');
  };

  // Calculate averages
  const avg = arr => arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : '-';
  const averages = {
    now: avg(baseScores),
    money: avg(cashScores),
    time: avg(timeScores),
  };

  // Calculate biggest jumps
  let biggestMoney = { area: '', value: 0 };
  let biggestTime = { area: '', value: 0 };
  if (baseScores.length && cashScores.length) {
    let maxDiff = -Infinity;
    LIFE_AREAS.forEach((area, i) => {
      const diff = cashScores[i] - baseScores[i];
      if (diff > maxDiff) {
        maxDiff = diff;
        biggestMoney = { id: area.id, area: area.label, value: +(diff.toFixed(1)) };
      }
    });
  }
  if (baseScores.length && timeScores.length) {
    let maxDiff = -Infinity;
    LIFE_AREAS.forEach((area, i) => {
      const diff = timeScores[i] - baseScores[i];
      if (diff > maxDiff) {
        maxDiff = diff;
        biggestTime = { id: area.id, area: area.label, value: +(diff.toFixed(1)) };
      }
    });
  }

  // Add action text for biggest jumps (optional: could be dynamic)
  const moneyActions = {
    'Housing, Safety & Security': 'Build or top-up an emergency fund (3-6 months expenses) or pay down high-interest debt. This single move reduces financial anxiety quickly.',
    // ...add more if you want custom actions
  };
  const timeActions = {
    'Family & Connections': 'Schedule a weekly device-free meal or call with loved ones. Consistency matters more than extravagant plans.',
    // ...add more if you want custom actions
  };
  biggestMoney.action = moneyActions[biggestMoney.area] || '';
  biggestTime.action = timeActions[biggestTime.area] || '';

  // Area counter for the rating steps only. Welcome and the snapshot
  // are not questions, and each rating step names itself so the count
  // restarting at 1 is not mistaken for the start of the whole journey.
  let stageLabel = null;
  let currentStep = 1;
  const totalSteps = 7;
  if (currentPage === 2) {
    stageLabel = 'Now';
    currentStep = page2Step;
  } else if (currentPage === 3) {
    stageLabel = 'Money';
    currentStep = page3Step;
  } else if (currentPage === 4) {
    stageLabel = 'Time';
    currentStep = page4Step;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 1:
        return <WelcomePage onNext={handleWelcomeNext} />;
      case 2:
        return <Page2 onSubmit={handlePage2Submit} onStepChange={setPage2Step} />;
      case 3:
        return <Page3 baseScores={baseScores} onSubmit={handlePage3Submit} onStepChange={setPage3Step} />;
      case 4:
        return <Page4 baseScores={baseScores} onFinish={handlePage4Submit} onStepChange={setPage4Step} />;
      case 5:
        return <Page5 averages={averages} biggestMoney={biggestMoney} biggestTime={biggestTime} onRestart={handleRestart} />;
      default:
        return <WelcomePage onNext={handleWelcomeNext} />;
    }
  };

  return (
    <div className="lifebalance-container">
      <LifeBalanceHeader stageLabel={stageLabel} currentStep={currentStep} totalSteps={totalSteps} />
      <div className="lifebalance-content">
        {renderPage()}
      </div>
    </div>
  );
};

export default LifeBalance; 