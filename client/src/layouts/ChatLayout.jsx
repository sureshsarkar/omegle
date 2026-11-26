import { Outlet } from 'react-router-dom';

/** Full-viewport layout with no site chrome, so the call UI owns the screen. */
export default function ChatLayout() {
  return (
    <div className="h-dvh-safe w-full overflow-hidden bg-bg">
      <Outlet />
    </div>
  );
}
