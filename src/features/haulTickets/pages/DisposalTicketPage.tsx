import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';
import { PhotoCapture } from '../../../components/PhotoCapture';
import { PhotoGallery } from '../../../components/PhotoGallery';
import { SignaturePad } from '../../../components/SignaturePad';
import { QueuedOfflineNotice } from '../../../components/QueuedOfflineNotice';
import { QrScannerDialog } from '../../../components/QrScannerDialog';
import { ProjectField } from '../../../components/ProjectField';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { queryKeys } from '../../../lib/queryKeys';
import { getTrucks } from '../../trucks/api';
import { findTicketAwaitingDisposal, submitDisposal } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { useScopedProjects } from '../../../lib/useScopedProjects';
import { submitOrQueue } from '../../../lib/offlineSim';
import type { Photo } from '../../../types/domain';
import type { HaulTicket } from '../types';

export function DisposalTicketPage() {
  const { user } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();

  const { projects } = useScopedProjects();
  const { data: trucks = [] } = useQuery({ queryKey: queryKeys.trucks, queryFn: getTrucks });

  const [projectId, setProjectId] = useState('');
  const [barcode, setBarcode] = useState(
    () => (location.state as { barcode?: string } | null)?.barcode ?? '',
  );
  const [scannerOpen, setScannerOpen] = useState(false);
  const [lookupDone, setLookupDone] = useState(false);
  const [foundTicket, setFoundTicket] = useState<HaulTicket | undefined>(undefined);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [signature, setSignature] = useState<string | null>(null);
  const [autoLookedUp, setAutoLookedUp] = useState(false);

  const lookupMutation = useMutation({
    mutationFn: findTicketAwaitingDisposal,
    onSuccess: (ticket) => {
      setFoundTicket(ticket);
      setLookupDone(true);
    },
  });

  const handleScan = (scanned: string) => {
    setScannerOpen(false);
    setBarcode(scanned);
    setLookupDone(false);
    lookupMutation.mutate(scanned);
  };

  useEffect(() => {
    if (barcode && !autoLookedUp) {
      setAutoLookedUp(true);
      lookupMutation.mutate(barcode);
    }
  }, [barcode, autoLookedUp, lookupMutation]);

  const submitMutation = useMutation({
    mutationFn: () =>
      submitOrQueue('Disposal', () =>
        submitDisposal(barcode, {
          projectId,
          monitor: user?.name ?? 'Unknown',
          photos,
          signature: signature ?? '',
        }),
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.haulTickets });
      queryClient.invalidateQueries({ queryKey: queryKeys.reconciliationItems });
    },
  });

  const truck = foundTicket?.loadSection
    ? trucks.find((t) => t.id === foundTicket.loadSection?.truckId)
    : undefined;

  const canSubmit = Boolean(projectId && barcode && photos.length > 0 && signature);

  if (submitMutation.isSuccess) {
    if (submitMutation.data.queued) {
      return (
        <QueuedOfflineNotice
          title="Disposal"
          onDone={() => {
            setBarcode('');
            setLookupDone(false);
            setFoundTicket(undefined);
            setPhotos([]);
            setSignature(null);
            submitMutation.reset();
          }}
        />
      );
    }
    const { matched, ticket } = submitMutation.data.result;
    return (
      <Stack spacing={2}>
        {matched ? (
          <Alert severity="success">
            Ticket {ticket.paperTicketBarcode} is now complete — load, measure, and disposal are
            all on file.
          </Alert>
        ) : (
          <Alert severity="warning">
            No matching Load/Measure record found for "{ticket.paperTicketBarcode}". Sent to the
            Reconciliation queue for a manager to join by hand.
          </Alert>
        )}
        <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
          <Link component={RouterLink} to={`/haul-tickets/${ticket.id}`}>
            View ticket
          </Link>
          {!matched && (
            <Link component={RouterLink} to="/reconciliation">
              Go to Reconciliation
            </Link>
          )}
          <Link
            component="button"
            onClick={() => {
              setBarcode('');
              setLookupDone(false);
              setFoundTicket(undefined);
              setPhotos([]);
              setSignature(null);
              submitMutation.reset();
            }}
          >
            Record another disposal
          </Link>
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <Stack spacing={0.25}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Haul Ticket — Part 3 of 3: Disposal
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Leaving the dump site — the truck has been unloaded and is ready to go.
        </Typography>
      </Stack>

      <ProjectField projects={projects} value={projectId} onChange={setProjectId} />

      <Button
        variant="outlined"
        size="large"
        startIcon={<QrCodeScannerOutlinedIcon />}
        onClick={() => setScannerOpen(true)}
      >
        Scan Paper Ticket
      </Button>

      <Stack direction="row" spacing={1.5}>
        <TextField
          label="...or enter code manually"
          value={barcode}
          onChange={(e) => {
            setBarcode(e.target.value);
            setLookupDone(false);
          }}
          fullWidth
          size="small"
        />
        <Button
          variant="text"
          disabled={!barcode || lookupMutation.isPending}
          onClick={() => lookupMutation.mutate(barcode)}
          sx={{ whiteSpace: 'nowrap' }}
        >
          Look Up
        </Button>
      </Stack>

      <ErrorAlert error={lookupMutation.error} />

      {lookupDone && !foundTicket && (
        <Alert severity="warning">
          No ticket found awaiting Disposal for this barcode. You can still submit — it'll be sent
          to Reconciliation for a manager to match by hand.
        </Alert>
      )}

      {foundTicket?.loadSection && foundTicket.measureSection && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              On file
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', mb: 1.5 }}>
              <Chip size="small" label={`Truck: ${truck?.barcode ?? foundTicket.loadSection.truckId}`} />
              <Chip size="small" label={`Full: ${foundTicket.measureSection.fullPercent}%`} />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Roadside &amp; measure photos
            </Typography>
            <PhotoGallery photos={[...foundTicket.loadSection.photos, ...foundTicket.measureSection.photos]} />
          </CardContent>
        </Card>
      )}

      <PhotoCapture label="Empty bed photos" multiple photos={photos} onChange={setPhotos} />

      <SignaturePad
        label="Tower Monitor signature"
        onChange={setSignature}
        savedValue={user?.signatureDataUrl}
      />

      <ErrorAlert error={submitMutation.error} />

      <Button
        variant="contained"
        size="large"
        disabled={!canSubmit || submitMutation.isPending}
        onClick={() => submitMutation.mutate()}
      >
        Submit Disposal
      </Button>

      <QrScannerDialog
        open={scannerOpen}
        title="Scan Paper Ticket"
        onClose={() => setScannerOpen(false)}
        onScan={handleScan}
      />
    </Stack>
  );
}
