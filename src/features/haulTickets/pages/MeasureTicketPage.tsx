import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  Link,
  MenuItem,
  Slider,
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
import { LocationPicker } from '../../../components/LocationPicker';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { queryKeys } from '../../../lib/queryKeys';
import { getDebrisTypes, getSites } from '../../setup/api';
import { getTrucks } from '../../trucks/api';
import { findTicketAwaitingMeasure, submitMeasure } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { hasPermission } from '../../../lib/roles';
import { useScopedProjects } from '../../../lib/useScopedProjects';
import { useCurrentLocation } from '../../../lib/useCurrentLocation';
import { useAddressAutofill } from '../../../lib/useAddressAutofill';
import { submitOrQueue } from '../../../lib/offlineSim';
import { DEFAULT_FULL_PERCENT } from '../../../lib/constants';
import type { Photo } from '../../../types/domain';
import type { HaulTicket } from '../types';

export function MeasureTicketPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { projects } = useScopedProjects();
  const { location: geoLocation } = useCurrentLocation();
  const { data: trucks = [] } = useQuery({ queryKey: queryKeys.trucks, queryFn: getTrucks });
  const { data: debrisTypes = [] } = useQuery({
    queryKey: queryKeys.debrisTypes,
    queryFn: getDebrisTypes,
  });
  const { data: sites = [] } = useQuery({ queryKey: queryKeys.sites, queryFn: getSites });

  const [projectId, setProjectId] = useState('');
  const [barcode, setBarcode] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [lookupDone, setLookupDone] = useState(false);
  const [foundTicket, setFoundTicket] = useState<HaulTicket | undefined>(undefined);
  const [fullPercent, setFullPercent] = useState<number>(DEFAULT_FULL_PERCENT);
  const [dumpSiteId, setDumpSiteId] = useState('');
  const [lat, setLat] = useState(0);
  const [lng, setLng] = useState(0);
  const [address, setAddress] = useState('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [signature, setSignature] = useState<string | null>(null);

  useEffect(() => {
    if (geoLocation && lat === 0 && lng === 0) {
      setLat(geoLocation.lat);
      setLng(geoLocation.lng);
    }
  }, [geoLocation, lat, lng]);

  const { markUserEdited } = useAddressAutofill(lat, lng, setAddress);

  const projectDumpSites = sites.filter((s) => s.projectId === projectId && s.type === 'DumpSite');

  const lookupMutation = useMutation({
    mutationFn: findTicketAwaitingMeasure,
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

  const submitMutation = useMutation({
    mutationFn: () =>
      submitOrQueue('Measure Ticket', () =>
        submitMeasure(barcode, {
          projectId,
          fullPercent,
          location: lat || lng ? { lat, lng, address: address || undefined } : undefined,
          dumpSiteId: dumpSiteId || undefined,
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

  const truck = foundTicket?.loadSection ? trucks.find((t) => t.id === foundTicket.loadSection?.truckId) : undefined;
  const debrisTypeName = foundTicket?.loadSection
    ? debrisTypes.find((d) => d.id === foundTicket.loadSection?.debrisTypeId)?.name
    : undefined;

  const canSubmit = Boolean(projectId && barcode && photos.length > 0 && signature);

  if (submitMutation.isSuccess) {
    if (submitMutation.data.queued) {
      return (
        <QueuedOfflineNotice
          title="Measure Ticket"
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
            Attached to ticket {ticket.paperTicketBarcode} — the load and measure halves are now
            joined.
          </Alert>
        ) : (
          <Alert severity="warning">
            No matching Load record found for "{ticket.paperTicketBarcode}" yet. It'll join
            automatically the moment a Load is submitted with this exact number — otherwise a
            manager can find and join it by hand from Reconciliation.
          </Alert>
        )}

        {user && hasPermission(user.role, 'tickets:createDisposal') && (
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/field/haul/disposal', { state: { barcode: ticket.paperTicketBarcode } })}
          >
            Continue to Disposal for this ticket
          </Button>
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
            Measure another ticket
          </Link>
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <Stack spacing={0.25}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Haul Ticket — Part 2 of 3: Measure
        </Typography>
        <Typography variant="body2" color="text.secondary">
          At the dump site — scan the same paper ticket the driver was given at the roadside.
        </Typography>
      </Stack>

      <ProjectField
        projects={projects}
        value={projectId}
        onChange={(id) => {
          setProjectId(id);
          setDumpSiteId('');
        }}
      />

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
          No ticket found awaiting Measure for this barcode yet. You can still submit — it'll join
          automatically once a matching Load arrives, or a manager can match it by hand from
          Reconciliation.
        </Alert>
      )}

      {foundTicket?.loadSection && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              Load on file
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', mb: 1.5 }}>
              <Chip size="small" label={`Truck: ${truck?.barcode ?? foundTicket.loadSection.truckId}`} />
              <Chip size="small" label={`Debris: ${debrisTypeName ?? '—'}`} />
              <Chip size="small" label={`Monitor: ${foundTicket.loadSection.monitor}`} />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Roadside photos
            </Typography>
            <PhotoGallery photos={foundTicket.loadSection.photos} />
          </CardContent>
        </Card>
      )}

      <TextField
        select
        label="Dump site"
        value={dumpSiteId}
        onChange={(e) => setDumpSiteId(e.target.value)}
        disabled={!projectId}
        fullWidth
      >
        {projectDumpSites.map((s) => (
          <MenuItem key={s.id} value={s.id}>
            {s.name}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Address (optional)"
        value={address}
        onChange={(e) => {
          markUserEdited();
          setAddress(e.target.value);
        }}
        helperText="Filled automatically from GPS — edit if it's wrong."
        fullWidth
      />
      <LocationPicker
        lat={lat}
        lng={lng}
        defaultCenter={geoLocation ?? { lat: 39.8283, lng: -98.5795 }}
        onChange={(newLat, newLng) => {
          setLat(newLat);
          setLng(newLng);
        }}
      />

      <Stack spacing={0.5}>
        <Typography variant="body2">How full is the truck? {fullPercent}%</Typography>
        <Slider
          value={fullPercent}
          onChange={(_e, value) => setFullPercent(value as number)}
          min={0}
          max={100}
          step={5}
          marks
          valueLabelDisplay="auto"
        />
      </Stack>

      <PhotoCapture label="Truck bed photos" multiple photos={photos} onChange={setPhotos} />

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
        Submit Measure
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
