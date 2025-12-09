import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/marketing/LandingPage';
import SubscriptionReturn from './pages/SubscriptionReturn';
import ShellApp from './ShellApp';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/app/assinatura/retorno" element={<SubscriptionReturn />} />
      <Route path="/app/configuracoes" element={<ShellApp initialPage="settings" />} />
      <Route path="/app/*" element={<ShellApp />} />
    </Routes>
  );
}

export default App;
