import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Channels from './pages/Channels';
import ChannelConfig from './pages/ChannelConfig';
import ChannelDetail from './pages/ChannelDetail';
import Workflow from './pages/ContentWorkflow';
import ImageStyles from './pages/ImageStyles';
import ContentStructures from './pages/ContentStructures';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="channels" element={<Channels />} />
            <Route path="channels/new" element={<ChannelConfig />} />
            <Route path="channels/edit/:channelId" element={<ChannelConfig />} />
            <Route path="channels/:channelId" element={<ChannelDetail />} />
            <Route path="styles" element={<ImageStyles />} />
            <Route path="structures" element={<ContentStructures />} />
            <Route path="workflow/:contentId" element={<Workflow />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  );
};

export default App;