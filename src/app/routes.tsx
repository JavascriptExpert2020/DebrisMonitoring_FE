import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../auth/LoginPage';
import { RequireRole } from '../auth/RequireRole';
import { DefaultRedirect } from '../auth/DefaultRedirect';
import { DashboardLayout } from '../layout/DashboardLayout';
import { MobileAppShell } from '../layout/MobileAppShell';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { SetupLayout } from '../features/setup/pages/SetupLayout';
import { ProjectsPage } from '../features/setup/pages/ProjectsPage';
import { ProjectDetailPage } from '../features/setup/pages/ProjectDetailPage';
import { DebrisTypesPage } from '../features/setup/pages/DebrisTypesPage';
import { SitesPage } from '../features/setup/pages/SitesPage';
import { UsersPage } from '../features/setup/pages/UsersPage';
import { TrucksPage } from '../features/trucks/pages/TrucksPage';
import { TruckDetailPage } from '../features/trucks/pages/TruckDetailPage';
import { HaulTicketsPage } from '../features/haulTickets/pages/HaulTicketsPage';
import { HaulTicketDetailPage } from '../features/haulTickets/pages/HaulTicketDetailPage';
import { ReconciliationPage } from '../features/haulTickets/pages/ReconciliationPage';
import { HtsTicketsPage } from '../features/htsTickets/pages/HtsTicketsPage';
import { HtsTicketDetailPage } from '../features/htsTickets/pages/HtsTicketDetailPage';
import { ReviewQueuePage } from '../features/review/pages/ReviewQueuePage';
import { ReportsLayout } from '../features/reports/pages/ReportsLayout';
import { ProductionReportPage } from '../features/reports/pages/ProductionReportPage';
import { InvoiceReportPage } from '../features/reports/pages/InvoiceReportPage';
import { ReimbursementExportPage } from '../features/reports/pages/ReimbursementExportPage';
import { FieldHomePage } from '../features/fieldHome/FieldHomePage';
import { MyTicketsPage } from '../features/fieldHome/MyTicketsPage';
import { CertifyTruckPage } from '../features/trucks/pages/CertifyTruckPage';
import { NewLoadTicketPage } from '../features/haulTickets/pages/NewLoadTicketPage';
import { MeasureTicketPage } from '../features/haulTickets/pages/MeasureTicketPage';
import { DisposalTicketPage } from '../features/haulTickets/pages/DisposalTicketPage';
import { NewHtsTicketPage } from '../features/htsTickets/pages/NewHtsTicketPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Office dashboard — Administrator / Project Manager / Client Viewer */}
      <Route element={<DashboardLayout />}>
        <Route
          path="/"
          element={
            <RequireRole permission="dashboard:view">
              <DashboardPage />
            </RequireRole>
          }
        />

        <Route
          path="/setup"
          element={
            <RequireRole permission="setup:view">
              <SetupLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="projects" replace />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="debris-types" element={<DebrisTypesPage />} />
          <Route path="sites" element={<SitesPage />} />
          <Route path="users" element={<UsersPage />} />
        </Route>

        <Route
          path="/trucks"
          element={
            <RequireRole permission="trucks:view">
              <TrucksPage />
            </RequireRole>
          }
        />
        <Route
          path="/trucks/:truckId"
          element={
            <RequireRole
              permission={[
                'trucks:view',
                'trucks:certify',
                'tickets:createLoad',
                'tickets:createMeasure',
                'tickets:createDisposal',
              ]}
            >
              <TruckDetailPage />
            </RequireRole>
          }
        />

        <Route
          path="/haul-tickets"
          element={
            <RequireRole permission="tickets:view">
              <HaulTicketsPage />
            </RequireRole>
          }
        />
        <Route
          path="/haul-tickets/:ticketId"
          element={
            <RequireRole
              permission={['tickets:view', 'tickets:createLoad', 'tickets:createMeasure', 'tickets:createDisposal']}
            >
              <HaulTicketDetailPage />
            </RequireRole>
          }
        />

        <Route
          path="/hts-tickets"
          element={
            <RequireRole permission="tickets:view">
              <HtsTicketsPage />
            </RequireRole>
          }
        />
        <Route
          path="/hts-tickets/:ticketId"
          element={
            <RequireRole permission={['tickets:view', 'hts:create']}>
              <HtsTicketDetailPage />
            </RequireRole>
          }
        />

        <Route
          path="/review"
          element={
            <RequireRole permission="review:act">
              <ReviewQueuePage />
            </RequireRole>
          }
        />

        <Route
          path="/reconciliation"
          element={
            <RequireRole permission="reconciliation:act">
              <ReconciliationPage />
            </RequireRole>
          }
        />

        <Route
          path="/reports"
          element={
            <RequireRole permission="reports:view">
              <ReportsLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="production" replace />} />
          <Route path="production" element={<ProductionReportPage />} />
          <Route path="invoice" element={<InvoiceReportPage />} />
          <Route path="export" element={<ReimbursementExportPage />} />
        </Route>
      </Route>

      {/* Field app — Truck Certifier / Field Monitor / Tower Monitor / HTS Monitor.
          Presented as its own phone-framed shell, never the office dashboard. */}
      <Route element={<MobileAppShell />}>
        <Route
          path="/field"
          element={
            <RequireRole>
              <FieldHomePage />
            </RequireRole>
          }
        />
        <Route
          path="/field/history"
          element={
            <RequireRole>
              <MyTicketsPage />
            </RequireRole>
          }
        />
        <Route
          path="/field/certify-truck"
          element={
            <RequireRole permission="trucks:certify">
              <CertifyTruckPage />
            </RequireRole>
          }
        />
        <Route
          path="/field/haul/load"
          element={
            <RequireRole permission="tickets:createLoad">
              <NewLoadTicketPage />
            </RequireRole>
          }
        />
        <Route
          path="/field/haul/measure"
          element={
            <RequireRole permission="tickets:createMeasure">
              <MeasureTicketPage />
            </RequireRole>
          }
        />
        <Route
          path="/field/haul/disposal"
          element={
            <RequireRole permission="tickets:createDisposal">
              <DisposalTicketPage />
            </RequireRole>
          }
        />
        <Route
          path="/field/hts/new"
          element={
            <RequireRole permission="hts:create">
              <NewHtsTicketPage />
            </RequireRole>
          }
        />
      </Route>

      <Route path="*" element={<DefaultRedirect />} />
    </Routes>
  );
}
