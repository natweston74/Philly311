import { useRef } from 'react';
import CesiumViewer from './components/CesiumViewer';
import Sidebar from './components/Sidebar';
import FilterBar from './components/FilterBar';
import TicketDetailPanel from './components/TicketDetailPanel';
import StatusBar from './components/StatusBar';
import './App.css';

export default function App() {
  // viewerRef lives at App level and is passed down — never re-created on re-render
  const viewerRef = useRef(null);

  return (
    <div className="app-root">
      {/* Full-screen 3D map */}
      <CesiumViewer viewerRef={viewerRef} />

      {/* UI Overlays */}
      <Sidebar />
      <FilterBar />
      <TicketDetailPanel />
      <StatusBar viewerRef={viewerRef} />
    </div>
  );
}
