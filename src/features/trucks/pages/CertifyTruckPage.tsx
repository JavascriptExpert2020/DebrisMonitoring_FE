import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { PhotoCapture } from '../../../components/PhotoCapture';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { SignaturePad } from '../../../components/SignaturePad';
import { QueuedOfflineNotice } from '../../../components/QueuedOfflineNotice';
import { QrCodeDisplay } from '../../../components/QrCodeDisplay';
import { ProjectField } from '../../../components/ProjectField';
import { certifyTruck } from '../api';
import type { Photo } from '../../../types/domain';
import { TRUCK_TYPES, type TruckReduction, type TruckType } from '../types';
import { useAuth } from '../../../auth/AuthContext';
import { useScopedProjects } from '../../../lib/useScopedProjects';
import { useCurrentLocation } from '../../../lib/useCurrentLocation';
import { submitOrQueue } from '../../../lib/offlineSim';

const SIDES = ['Front', 'Rear', 'Left Side', 'Right Side'] as const;

export function CertifyTruckPage() {
  const { user } = useAuth();
  const { projects } = useScopedProjects();
  const { location: geoLocation, loading: locationLoading } = useCurrentLocation();

  const [projectId, setProjectId] = useState('');
  const [contractId, setContractId] = useState('');
  const [truckType, setTruckType] = useState<TruckType>('Dump Truck');
  const [bedLengthFt, setBedLengthFt] = useState('');
  const [bedWidthFt, setBedWidthFt] = useState('');
  const [bedDepthFt, setBedDepthFt] = useState('');
  const [isIrregularBed, setIsIrregularBed] = useState(false);
  const [bedShapeNotes, setBedShapeNotes] = useState('');
  const [capacity, setCapacity] = useState('');
  const [noTailgate, setNoTailgate] = useState(false);
  const [handLoaded, setHandLoaded] = useState(false);
  const [otherReason, setOtherReason] = useState('');
  const [otherPercent, setOtherPercent] = useState('');
  const [photosBySide, setPhotosBySide] = useState<Record<string, Photo[]>>({});
  const [signature, setSignature] = useState<string | null>(null);

  const project = projects.find((p) => p.id === projectId);
  const contract = project?.contracts.find((c) => c.id === contractId);

  const suggestedCapacity =
    bedLengthFt && bedWidthFt && bedDepthFt
      ? (Number(bedLengthFt) * Number(bedWidthFt) * Number(bedDepthFt)) / 27
      : null;

  const certifyMutation = useMutation({
    mutationFn: (input: Parameters<typeof certifyTruck>[0]) =>
      submitOrQueue('Certify Truck', () => certifyTruck(input)),
  });

  const reductions: TruckReduction[] = [
    ...(noTailgate ? [{ reason: 'No tailgate', percent: 10 }] : []),
    ...(handLoaded ? [{ reason: 'Hand-loaded', percent: 15 }] : []),
    ...(otherReason && otherPercent ? [{ reason: otherReason, percent: Number(otherPercent) }] : []),
  ];

  const allPhotosPresent = SIDES.every((side) => (photosBySide[side]?.length ?? 0) > 0);
  const canSubmit = Boolean(
    project &&
      contract &&
      bedLengthFt &&
      bedWidthFt &&
      bedDepthFt &&
      capacity &&
      allPhotosPresent &&
      signature,
  );

  const handleSubmit = () => {
    if (!project || !contract || !signature) return;
    certifyMutation.mutate({
      projectId: project.id,
      contractor: contract.contractor,
      truckType,
      bedLengthFt: Number(bedLengthFt),
      bedWidthFt: Number(bedWidthFt),
      bedDepthFt: Number(bedDepthFt),
      isIrregularBed,
      bedShapeNotes: isIrregularBed ? bedShapeNotes || undefined : undefined,
      certifiedCapacityCyd: Number(capacity),
      reductions,
      photos: SIDES.flatMap((side) => photosBySide[side] ?? []),
      location: geoLocation ?? undefined,
      signature,
      certifiedBy: user?.name ?? 'Unknown',
    });
  };

  if (certifyMutation.isSuccess) {
    if (certifyMutation.data.queued) {
      return <QueuedOfflineNotice title="Certify Truck" onDone={() => certifyMutation.reset()} />;
    }
    const truck = certifyMutation.data.result;
    return (
      <Stack spacing={2.5} sx={{ alignItems: 'center', textAlign: 'center', pt: 2 }}>
        <Typography variant="h6">Truck Certified</Typography>
        <QrCodeDisplay value={truck.barcode} size={180} />
        <Typography variant="body2" color="text.secondary">
          Certified capacity: {truck.certifiedCapacityCyd} cyd. Print or show this code — it's
          scanned to identify the truck on every future haul ticket.
        </Typography>
        <Stack direction="row" spacing={2}>
          <Link component={RouterLink} to={`/trucks/${truck.id}`}>
            View truck
          </Link>
          <Link
            component="button"
            onClick={() => {
              setSignature(null);
              certifyMutation.reset();
            }}
          >
            Certify another
          </Link>
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        Measure the bed, photograph all four sides, apply any standard reductions.
      </Typography>

      <ProjectField
        projects={projects}
        value={projectId}
        onChange={(id) => {
          setProjectId(id);
          setContractId('');
        }}
      />

      <TextField
        select
        label="Contractor"
        value={contractId}
        onChange={(e) => setContractId(e.target.value)}
        disabled={!project}
        fullWidth
      >
        {(project?.contracts ?? []).map((c) => (
          <MenuItem key={c.id} value={c.id}>
            {c.contractor} ({c.contractNumber})
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Truck type"
        value={truckType}
        onChange={(e) => setTruckType(e.target.value as TruckType)}
        fullWidth
      >
        {TRUCK_TYPES.map((t) => (
          <MenuItem key={t} value={t}>
            {t}
          </MenuItem>
        ))}
      </TextField>

      <Stack spacing={1}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Bed dimensions
        </Typography>
        <Stack direction="row" spacing={1.5}>
          <TextField
            label="Length (ft)"
            type="number"
            value={bedLengthFt}
            onChange={(e) => setBedLengthFt(e.target.value)}
            fullWidth
          />
          <TextField
            label="Width (ft)"
            type="number"
            value={bedWidthFt}
            onChange={(e) => setBedWidthFt(e.target.value)}
            fullWidth
          />
          <TextField
            label="Depth (ft)"
            type="number"
            value={bedDepthFt}
            onChange={(e) => setBedDepthFt(e.target.value)}
            fullWidth
          />
        </Stack>
        <FormControlLabel
          control={
            <Checkbox checked={isIrregularBed} onChange={(e) => setIsIrregularBed(e.target.checked)} />
          }
          label="Odd-shaped bed (cone, angled sides — L×W×D won't be accurate)"
        />
        {isIrregularBed && (
          <TextField
            label="Bed shape notes"
            value={bedShapeNotes}
            onChange={(e) => setBedShapeNotes(e.target.value)}
            placeholder="Describe the shape and how capacity was actually determined"
            multiline
            minRows={2}
            fullWidth
          />
        )}
      </Stack>

      <Stack spacing={0.5}>
        <TextField
          label="Certified capacity (cyd)"
          type="number"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          fullWidth
        />
        {suggestedCapacity !== null && !isIrregularBed && (
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Suggested from dimensions: {suggestedCapacity.toFixed(1)} cyd
            </Typography>
            <Button size="small" onClick={() => setCapacity(suggestedCapacity.toFixed(1))}>
              Use suggested
            </Button>
          </Stack>
        )}
      </Stack>

      <Stack spacing={1}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Standard reductions
        </Typography>
        <FormControlLabel
          control={<Checkbox checked={noTailgate} onChange={(e) => setNoTailgate(e.target.checked)} />}
          label="No tailgate (−10%)"
        />
        <FormControlLabel
          control={<Checkbox checked={handLoaded} onChange={(e) => setHandLoaded(e.target.checked)} />}
          label="Hand-loaded (−15%)"
        />
        <Stack direction="row" spacing={1.5}>
          <TextField
            label="Other reason"
            value={otherReason}
            onChange={(e) => setOtherReason(e.target.value)}
            size="small"
            fullWidth
          />
          <TextField
            label="%"
            type="number"
            value={otherPercent}
            onChange={(e) => setOtherPercent(e.target.value)}
            size="small"
            sx={{ width: 90 }}
          />
        </Stack>
      </Stack>

      <Stack spacing={1.5}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Certification photos
        </Typography>
        {SIDES.map((side) => (
          <PhotoCapture
            key={side}
            label={side}
            photos={photosBySide[side] ?? []}
            onChange={(photos) => setPhotosBySide((prev) => ({ ...prev, [side]: photos }))}
          />
        ))}
      </Stack>

      <Typography variant="caption" color="text.secondary">
        {locationLoading
          ? 'Capturing yard location…'
          : geoLocation
            ? 'Yard location captured — recorded with this certification.'
            : 'Yard location unavailable — certification will proceed without it.'}
      </Typography>

      <SignaturePad
        label="Truck Certifier signature"
        onChange={setSignature}
        savedValue={user?.signatureDataUrl}
      />

      <ErrorAlert error={certifyMutation.error} />

      <Button
        variant="contained"
        size="large"
        disabled={!canSubmit || certifyMutation.isPending}
        onClick={handleSubmit}
      >
        Certify Truck
      </Button>
    </Stack>
  );
}
