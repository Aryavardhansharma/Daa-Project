import { useState, useEffect, useCallback } from 'react';
import './App.css';
import LoadingScreen from './components/LoadingScreen';
import Header from './components/Header';
import HomePage from './components/HomePage';
import TimetableWizard from './components/TimetableWizard';
import InputPanel from './components/InputPanel';
import AlgorithmPanel from './components/AlgorithmPanel';
import ResultsPanel from './components/ResultsPanel';
import AboutPanel from './components/AboutPanel';
import { buildConflictGraph, countEdges, greedyCliqueLowerBound } from './algorithms/graphBuilder';
import { dsaturColoring } from './algorithms/graphColoring';
import { ac3Propagation } from './algorithms/branchAndBound';

const DEFAULT_DATA = { useCaseId: 'task', activities: [], participants: [], slots: [] };
const LS_KEY = 'timetable_draft';

function loadDraft() {
  try { const r = localStorage.getItem(LS_KEY); return r ? JSON.parse(r) : null; } catch { return null; }
}
function saveDraft(d) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch {}
}

function runDSatur(data) {
  const { activities, participants, slots } = data;
  const adj      = buildConflictGraph(activities, participants);
  const edges    = countEdges(adj);
  const cliqueLB = greedyCliqueLowerBound(adj);
  const maxColors = slots.length;
  const t0       = performance.now();
  const res      = dsaturColoring(adj);
  const primary  = { ...res, time: performance.now() - t0, algorithm: 'DSatur' };
  const ac3      = ac3Propagation(adj, activities.length, maxColors);
  return {
    adj, edges, cliqueLB, activities, slots, participants,
    results: { dsatur: primary }, primary,
    feasible: primary.numColors <= maxColors,
    ac3, selectedAlgo: 'dsatur', useCaseId: data.useCaseId,
  };
}

export default function App() {
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [data, setData]         = useState(() => loadDraft() || DEFAULT_DATA);
  const [result, setResult]     = useState(null);

  useEffect(() => { saveDraft(data); }, [data]);

  const handleLoadDone = useCallback(() => setLoading(false), []);

  function handleWizardComplete(wizardData) {
    setData(wizardData);
    setResult(runDSatur(wizardData));
    setActiveTab('result');
  }

  function handleResult(res) { setResult(res); setActiveTab('result'); }

  function handleReset() {
    setData(DEFAULT_DATA);
    setResult(null);
    setActiveTab('home');
    try { localStorage.removeItem(LS_KEY); } catch {}
  }

  return (
    <>
      {loading && <LoadingScreen onDone={handleLoadDone} />}

      <div className="app-root">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />

        {activeTab === 'home' && (
          <HomePage
            onStart={() => setActiveTab('wizard')}
            onManual={() => setActiveTab('input')}
          />
        )}

        {activeTab !== 'home' && (
          <main className="app-main">
            {activeTab === 'wizard' && (
              <TimetableWizard onComplete={handleWizardComplete} />
            )}
            {activeTab === 'input' && (
              <InputPanel data={data} setData={setData} onNext={() => setActiveTab('run')} />
            )}
            {activeTab === 'run' && (
              <AlgorithmPanel data={data} onResult={handleResult} onBack={() => setActiveTab('wizard')} />
            )}
            {activeTab === 'result' && (
              <ResultsPanel result={result} onBack={() => setActiveTab('run')} onReset={handleReset} />
            )}
            {activeTab === 'about' && <AboutPanel />}
          </main>
        )}
      </div>
    </>
  );
}
