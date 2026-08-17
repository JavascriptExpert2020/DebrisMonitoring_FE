import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Chip, Link, MenuItem, Stack, TextField, Typography } from '@mui/material';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';
import { PhotoCapture } from '../../../components/PhotoCapture';
import { SignaturePad } from '../../../components/SignaturePad';
import { LocationPicker } from '../../../components/LocationPicker';
import { QueuedOfflineNotice } from '../../../components/QueuedOfflineNotice';
import { QrCodeDisplay } from '../../../components/QrCodeDisplay';
import { QrScannerDialog } from '../../../components/QrScannerDialog';
import { ScanTextField } from '../../../components/ScanTextField';
import { ProjectField } from '../../../components/ProjectField';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { useCurrentLocation } from '../../../lib/useCurrentLocation';
import { useAddressAutofill } from '../../../lib/useAddressAutofill';
import { useScopedProjects } from '../../../lib/useScopedProjects';
import { queryKeys } from '../../../lib/queryKeys';
import { getDebrisTypes } from '../../setup/api';
import { getTrucks } from '../../trucks/api';
import { getSuggestedPaperTicketBarcode, startLoad, type StartLoadInput } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { submitOrQueue } from '../../../lib/offlineSim';
import type { Photo } from '../../../types/domain';

export function NewLoadTicketPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { location: geoLocation } = useCurrentLocation();

  const { projects } = useScopedProjects();
  const { data: trucks = [] } = useQuery({ queryKey: queryKeys.trucks, queryFn: getTrucks });
  const { data: debrisTypes = [] } = useQuery({
    queryKey: queryKeys.debrisTypes,
    queryFn: getDebrisTypes,
  });
  const { data: suggestedBarcode } = useQuery({
    queryKey: queryKeys.suggestedHaulTicketBarcode,
    queryFn: getSuggestedPaperTicketBarcode,
  });

  const [projectId, setProjectId] = useState('');
  const [truckId, setTruckId] = useState('');
  const [truckScanError, setTruckScanError] = useState<string | null>(null);
  const [truckScannerOpen, setTruckScannerOpen] = useState(false);
  const [paperTicketBarcode, setPaperTicketBarcode] = useState('');

  useEffect(() => {
    if (suggestedBarcode && !paperTicketBarcode) setPaperTicketBarcode(suggestedBarcode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestedBarcode]);

  const nextSuggestedBarcode = async () => {
    setPaperTicketBarcode(await getSuggestedPaperTicketBarcode());
  };
  const [debrisTypeId, setDebrisTypeId] = useState('');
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

  const projectTrucks = trucks.filter((t) => t.projectId === projectId);
  const projectDebrisTypes = debrisTypes.filter((d) => d.projectId === projectId);
  const selectedTruck = projectTrucks.find((t) => t.id === truckId);

  const handleTruckScan = (scanned: string) => {
    setTruckScannerOpen(false);
    const match = projectTrucks.find((t) => t.barcode === scanned);
    if (match) {
      setTruckId(match.id);
      setTruckScanError(null);
    } else {
      setTruckScanError(`No truck with barcode "${scanned}" on this project.`);
    }
  };

  const startLoadMutation = useMutation({
    mutationFn: (input: StartLoadInput) => submitOrQueue('New Load Ticket', () => startLoad(input)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.haulTickets });
      queryClient.invalidateQueries({ queryKey: queryKeys.reviewQueue });
    },
  });

  const canSubmit = Boolean(
    projectId && truckId && paperTicketBarcode && debrisTypeId && photos.length > 0 && signature,
  );

  const handleSubmit = () => {
    if (!canSubmit || !signature) return;
    startLoadMutation.mutate({
      projectId,
      truckId,
      paperTicketBarcode,
      debrisTypeId,
      location: { lat, lng, address: address || undefined },
      monitor: user?.name ?? 'Unknown',
      photos,
      signature,
    });
  };

  if (startLoadMutation.isSuccess) {
    if (startLoadMutation.data.queued) {
      return (
        <QueuedOfflineNotice
          title="New Load Ticket"
          onDone={() => {
            nextSuggestedBarcode();
            setTruckId('');
            setPhotos([]);
            setSignature(null);
            startLoadMutation.reset();
          }}
        />
      );
    }
    const ticket = startLoadMutation.data.result;
    return (
      <Stack spacing={2.5} sx={{ alignItems: 'center', textAlign: 'center', pt: 2 }}>
        <Typography variant="h6">Load Recorded</Typography>
        <QrCodeDisplay value={ticket.paperTicketBarcode} size={180} />
        <Typography variant="body2" color="text.secondary">
          It'll show as Tower Pending until a Tower Monitor scans this same code to measure it at
          the dump site.
        </Typography>
        <Stack direction="row" spacing={2}>
          <Link component={RouterLink} to={`/haul-tickets/${ticket.id}`}>
            View ticket
          </Link>
          <Link
            component="button"
            onClick={() => {
              nextSuggestedBarcode();
              setTruckId('');
              setPhotos([]);
              setSignature(null);
              startLoadMutation.reset();
            }}
          >
            Start another load
          </Link>
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <Stack spacing={0.25}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Haul Ticket — Part 1 of 3: Load
        </Typography>
        <Typography variant="body2" color="text.secondary">
          At the roadside — scan the truck and a fresh paper ticket, pick the debris type.
          Location is captured automatically. A Tower Monitor completes Parts 2 and 3 at the dump
          site with this same ticket number.
        </Typography>
      </Stack>

      <ProjectField
        projects={projects}
        value={projectId}
        onChange={(id) => {
          setProjectId(id);
          setTruckId('');
          setDebrisTypeId('');
        }}
      />

      <Stack spacing={0.75}>
        <Button
          variant="outlined"
          size="large"
          startIcon={<QrCodeScannerOutlinedIcon />}
          disabled={!projectId}
          onClick={() => setTruckScannerOpen(true)}
        >
          Scan Truck
        </Button>
        {selectedTruck ? (
          <Chip
            label={`${selectedTruck.barcode} — ${selectedTruck.contractor} — ${selectedTruck.certifiedCapacityCyd} cyd`}
            color="success"
            variant="outlined"
          />
        ) : (
          <TextField
            select
            label="...or pick the truck"
            value={truckId}
            onChange={(e) => setTruckId(e.target.value)}
            disabled={!projectId}
            fullWidth
            size="small"
          >
            {projectTrucks.map((t) => (
              <MenuItem key={t.id} value={t.id}>
                {t.barcode} — {t.contractor}
              </MenuItem>
            ))}
          </TextField>
        )}
        {truckScanError && <Alert severity="warning">{truckScanError}</Alert>}
      </Stack>

      <ScanTextField
        label="Paper ticket barcode"
        value={paperTicketBarcode}
        onChange={setPaperTicketBarcode}
        helperText="Suggested next number — scan or edit if using a different physical ticket."
      />

      <TextField
        select
        label="Debris type"
        value={debrisTypeId}
        onChange={(e) => setDebrisTypeId(e.target.value)}
        disabled={!projectId}
        fullWidth
      >
        {projectDebrisTypes.map((d) => (
          <MenuItem key={d.id} value={d.id}>
            {d.name}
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

      <PhotoCapture label="Load photos" multiple photos={photos} onChange={setPhotos} />

      <SignaturePad
        label="Field Monitor signature"
        onChange={setSignature}
        savedValue={user?.signatureDataUrl}
      />

      <ErrorAlert error={startLoadMutation.error} />

      <Button
        variant="contained"
        size="large"
        disabled={!canSubmit || startLoadMutation.isPending}
        onClick={handleSubmit}
      >
        Submit Load
      </Button>

      <QrScannerDialog
        open={truckScannerOpen}
        title="Scan Truck Barcode"
        onClose={() => setTruckScannerOpen(false)}
        onScan={handleTruckScan}
      />
    </Stack>
  );
}
