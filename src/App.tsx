import AppRouter from './routes/app-router';
import AuthInitializer from './features/auth/components/auth-initializer';

export default function App() {
  return (
    <AuthInitializer>
      <AppRouter />
    </AuthInitializer>
  );
}
