import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Box, Tab, Tabs } from '@mui/material';

const TABS = [
  { label: 'Production', path: '/reports/production' },
  { label: 'Invoice Figures', path: '/reports/invoice' },
  { label: 'Reimbursement Export', path: '/reports/export' },
];

export function ReportsLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = TABS.find((t) => location.pathname.startsWith(t.path))?.path ?? TABS[0].path;

  return (
    <Box>
      <Tabs
        value={activeTab}
        onChange={(_e, value) => navigate(value)}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        {TABS.map((tab) => (
          <Tab key={tab.path} label={tab.label} value={tab.path} />
        ))}
      </Tabs>
      <Outlet />
    </Box>
  );
}
