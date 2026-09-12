import React from 'react'
import { Route, Routes} from 'react-router'
import Login from './pages/Login.jsx';
import { Toaster } from "react-hot-toast";
import Home from './pages/Home.jsx';
import EventDetail from './pages/EventDetail.jsx';
import CreateEvent from './pages/CreateEvent.jsx';
import Profile from './pages/Profile.jsx';
import SupportPage from './pages/Support.jsx';
import { ChatProvider } from './pages/ChatContext.jsx';
import ChatPage from './pages/ChatPage.jsx';
import AdminDashboard from './pages/Dashboard.jsx';
import UserDashboard from './pages/UserDashboard.jsx';
import 'leaflet/dist/leaflet.css';
import AllEventsPage from './pages/AllEvent.jsx';
import UserEventSchedule from './pages/UserEventSchedule.jsx';
import VolunteerManager from './components/UserDashboard/VolunteerManager.jsx';

const App = () => {
  return (
    <ChatProvider>
      <Toaster
        position="top-center"
        reverseOrder={false}
      />

      <Routes>
        <Route path="/" element={<Home />}/>
        <Route path="/authentication" element={<Login />}/>
        <Route path="/events" element={<AllEventsPage />}/>
        <Route path="/event/detail" element={<EventDetail />}/>
        <Route path="/event/volunteer/management" element={<VolunteerManager />}/>
        <Route path="/event/schedule" element={<UserEventSchedule />}/>
        <Route path="/profile" element={<Profile />}/>
        <Route path="/support" element={<SupportPage />}/>
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/admin" element={<AdminDashboard />}/>
        <Route path="/dashboard" element={<UserDashboard />}/>
      </Routes>

    </ChatProvider>
  );
}

export default App
