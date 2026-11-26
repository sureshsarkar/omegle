import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ChatLayout from './layouts/ChatLayout';
import Home from './pages/Home';
import Toast from './components/Toast';

const Chat = lazy(() => import('./pages/Chat'));

const Fallback = () => (
  <div className="grid h-full min-h-[50vh] place-items-center">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-brand" />
  </div>
);

export default function App() {
  return (
    <>
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
          </Route>
          <Route element={<ChatLayout />}>
            <Route path="/chat" element={<Chat />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toast />
    </>
  );
}
