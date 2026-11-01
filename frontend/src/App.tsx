import { BrowserRouter } from 'react-router';
import { AppRouter } from './router/AppRouter';

// Providers (auth, cart, toasts) will wrap the router here later
export function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}
