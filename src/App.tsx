import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorkbenchProvider } from './context/WorkbenchContext';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { DownloadPage } from './pages/DownloadPage';
import { ScanReportPage } from './pages/ScanReportPage';
import { ComparePage } from './pages/ComparePage';
import { KeyboardTestPage } from './pages/KeyboardTestPage';
import { DisplayTestPage } from './pages/DisplayTestPage';
import { AudioTestPage } from './pages/AudioTestPage';
import { WebcamTestPage } from './pages/WebcamTestPage';
import { MouseTestPage } from './pages/MouseTestPage';
import { WindowsGuidePage } from './pages/WindowsGuidePage';

export default function App() {
  return (
    <WorkbenchProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/download" element={<DownloadPage />} />
            <Route path="/report" element={<ScanReportPage />} />
            <Route path="/report/:scanId" element={<ScanReportPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/keyboard-test" element={<KeyboardTestPage />} />
            <Route path="/tests/display" element={<DisplayTestPage />} />
            <Route path="/tests/audio" element={<AudioTestPage />} />
            <Route path="/tests/webcam" element={<WebcamTestPage />} />
            <Route path="/tests/mouse" element={<MouseTestPage />} />
            <Route path="/guide" element={<WindowsGuidePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WorkbenchProvider>
  );
}
