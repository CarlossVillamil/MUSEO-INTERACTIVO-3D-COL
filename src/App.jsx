import { useEffect } from 'react';
import MuseumScene from './scene/MuseumScene';
import InspectionScene from './scene/InspectionScene';
import Interface from './components/ui/Interface';
import {
  isTestMode,
  startClickRecorder,
  startSessionRecorder,
} from './store/sessionRecorder';
import { startUsabilityRunner } from './store/useUsabilityTest';
import './App.css';

// Modo de prueba de usabilidad (`?prueba`): registra la sesión
const TEST_MODE = isTestMode();

export default function App() {
  useEffect(() => {
    if (!TEST_MODE) return undefined;
    const stopSession = startSessionRecorder();
    const stopClicks = startClickRecorder();
    const stopRunner = startUsabilityRunner();
    return () => {
      stopSession();
      stopClicks();
      stopRunner();
    };
  }, []);

  return (
    <main className="app">
      <MuseumScene />
      <InspectionScene />
      <Interface testMode={TEST_MODE} />
    </main>
  );
}
