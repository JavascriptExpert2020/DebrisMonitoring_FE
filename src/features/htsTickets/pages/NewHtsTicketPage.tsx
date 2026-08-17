import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Link, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { PhotoCapture } from '../../../components/PhotoCapture';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { SignaturePad } from '../../../components/SignaturePad';
import { LocationPicker } from '../../../components/LocationPicker';
import { QueuedOfflineNotice } from '../../../components/QueuedOfflineNotice';
import { QrCodeDisplay } from '../../../components/QrCodeDisplay';
import { ScanTextField } from '../../../components/ScanTextField';
import { ProjectField } from '../../../components/ProjectField';
import { useCurrentLocation } from '../../../lib/useCurrentLocation';
import { useAddressAutofill } from '../../../lib/useAddressAutofill';
import { useScopedProjects } from '../../../lib/useScopedProjects';
import { queryKeys } from '../../../lib/queryKeys';
import { getDebrisTypes } from '../../setup/api';
import { createHtsTicket, getSuggestedHtsPaperTicketBarcode, type CreateHtsTicketInput } from '../api';
import { getSizeBracketLabel } from '../sizeBracket';
import { useAuth } from '../../../auth/AuthContext';
import { submitOrQueue } from '../../../lib/offlineSim';
import type { Photo } from '../../../types/domain';
import type { HtsTicketType } from '../types';
import type { DebrisCategory } from '../../../lib/constants';

const TYPE_LABELS: Record<HtsTicketType, string> = {
  HazardousTree: 'Hazardous Tree',
  Limb: 'Limb',
  Stump: 'Stump',
};

const TYPE_TO_CATEGORY: Record<HtsTicketType, DebrisCategory> = {
  HazardousTree: 'Hazardous Tree',
  Limb: 'Limb',
  Stump: 'Stump',
};

export function NewHtsTicketPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { location: geoLocation } = useCurrentLocation();

  const { projects } = useScopedProjects();
  const { data: debrisTypes = [] } = useQuery({
    queryKey: queryKeys.debrisTypes,
    queryFn: getDebrisTypes,
  });
  const { data: suggestedBarcode } = useQuery({
    queryKey: queryKeys.suggestedHtsTicketBarcode,
    queryFn: getSuggestedHtsPaperTicketBarcode,
  });

  const [projectId, setProjectId] = useState('');
  const [type, setType] = useState<HtsTicketType>('HazardousTree');
  const [paperTicketBarcode, setPaperTicketBarcode] = useState('');

  useEffect(() => {
    if (suggestedBarcode && !paperTicketBarcode) setPaperTicketBarcode(suggestedBarcode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestedBarcode]);

  const nextSuggestedBarcode = async () => {
    setPaperTicketBarcode(await getSuggestedHtsPaperTicketBarcode());
  };
  const [debrisTypeId, setDebrisTypeId] = useState('');
  const [diameterInches, setDiameterInches] = useState('');
  const [lat, setLat] = useState(0);
  const [lng, setLng] = useState(0);
  const [address, setAddress] = useState('');
  const [hazardPhoto, setHazardPhoto] = useState<Photo[]>([]);
  const [threatPhoto, setThreatPhoto] = useState<Photo[]>([]);
  const [sizePhoto, setSizePhoto] = useState<Photo[]>([]);
  const [signature, setSignature] = useState<string | null>(null);

  useEffect(() => {
    if (geoLocation && lat === 0 && lng === 0) {
      setLat(geoLocation.lat);
      setLng(geoLocation.lng);
    }
  }, [geoLocation, lat, lng]);

  const { markUserEdited } = useAddressAutofill(lat, lng, setAddress);

  const projectDebrisTypes = debrisTypes.filter(
    (d) => d.projectId === projectId && d.category === TYPE_TO_CATEGORY[type],
  );

  const createMutation = useMutation({
    mutationFn: (input: CreateHtsTicketInput) =>
      submitOrQueue('New HTS Ticket', () => createHtsTicket(input)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.htsTickets });
      queryClient.invalidateQueries({ queryKey: queryKeys.reviewQueue });
    },
  });

  const canSubmit = Boolean(
    projectId &&
      paperTicketBarcode &&
      debrisTypeId &&
      diameterInches &&
      hazardPhoto[0] &&
      threatPhoto[0] &&
      sizePhoto[0] &&
      signature,
  );

  const handleSubmit = () => {
    if (!canSubmit || !hazardPhoto[0] || !threatPhoto[0] || !sizePhoto[0] || !signature) return;
    createMutation.mutate({
      projectId,
      paperTicketBarcode,
      type,
      hazardPhoto: hazardPhoto[0],
      threatPhoto: threatPhoto[0],
      sizePhoto: sizePhoto[0],
      diameterInches: Number(diameterInches),
      location: { lat, lng, address: address || undefined },
      debrisTypeId,
      monitor: user?.name ?? 'Unknown',
      signature,
    });
  };

  if (createMutation.isSuccess) {
    if (createMutation.data.queued) {
      return (
        <QueuedOfflineNotice
          title="New HTS Ticket"
          onDone={() => {
            nextSuggestedBarcode();
            setDiameterInches('');
            setHazardPhoto([]);
            setThreatPhoto([]);
            setSizePhoto([]);
            setSignature(null);
            createMutation.reset();
          }}
        />
      );
    }
    const ticket = createMutation.data.result;
    return (
      <Stack spacing={2.5} sx={{ alignItems: 'center', textAlign: 'center', pt: 2 }}>
        <Typography variant="h6">Hazard Documented</Typography>
        <QrCodeDisplay value={ticket.paperTicketBarcode} size={180} />
        <Typography variant="body2" color="text.secondary">
          {TYPE_LABELS[ticket.type]} recorded at {ticket.sizeBracket}.
          {ticket.type === 'Stump' &&
            ' Once the stump is pulled and the hole filled, add the stump fill from the ticket detail page.'}
        </Typography>
        <Stack direction="row" spacing={2}>
          <Link component={RouterLink} to={`/hts-tickets/${ticket.id}`}>
            View ticket
          </Link>
          <Link
            component="button"
            onClick={() => {
              nextSuggestedBarcode();
              setDiameterInches('');
              setHazardPhoto([]);
              setThreatPhoto([]);
              setSignature(null);
              createMutation.reset();
            }}
          >
            Document another
          </Link>
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        Before the crew cuts — prove the hazard was real and what it threatened.
      </Typography>

      <ProjectField
        projects={projects}
        value={projectId}
        onChange={(id) => {
          setProjectId(id);
          setDebrisTypeId('');
        }}
      />

      <TextField
        select
        label="Type"
        value={type}
        onChange={(e) => {
          setType(e.target.value as HtsTicketType);
          setDebrisTypeId('');
        }}
        fullWidth
      >
        {(Object.keys(TYPE_LABELS) as HtsTicketType[]).map((t) => (
          <MenuItem key={t} value={t}>
            {TYPE_LABELS[t]}
          </MenuItem>
        ))}
      </TextField>

      <PhotoCapture label="Photo of the hazard" photos={hazardPhoto} onChange={setHazardPhoto} />
      <PhotoCapture label="Photo of what it threatens" photos={threatPhoto} onChange={setThreatPhoto} />

      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <TextField
          label={type === 'Limb' ? 'Limb diameter (in)' : 'Trunk diameter (in)'}
          type="number"
          value={diameterInches}
          onChange={(e) => setDiameterInches(e.target.value)}
          fullWidth
        />
        {diameterInches && (
          <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
            {getSizeBracketLabel(Number(diameterInches))}
          </Typography>
        )}
      </Stack>

      <PhotoCapture
        label="Photo showing the size measurement (tape against the trunk/limb)"
        photos={sizePhoto}
        onChange={setSizePhoto}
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

      <ScanTextField label="Paper ticket barcode" value={paperTicketBarcode} onChange={setPaperTicketBarcode} />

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

      <SignaturePad
        label="HTS Monitor signature"
        onChange={setSignature}
        savedValue={user?.signatureDataUrl}
      />

      <ErrorAlert error={createMutation.error} />

      <Button
        variant="contained"
        size="large"
        disabled={!canSubmit || createMutation.isPending}
        onClick={handleSubmit}
      >
        Submit
      </Button>
    </Stack>
  );
}
