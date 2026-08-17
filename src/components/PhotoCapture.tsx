import { useRef, useState } from 'react';
import { Box, Button, CircularProgress, IconButton, Stack, Typography } from '@mui/material';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import type { Photo } from '../types/domain';
import { placeholderPhotoUrl } from '../lib/placeholderImage';
import { uploadPhotoFile } from '../lib/uploadApi';
import { ErrorAlert } from './ErrorAlert';

function makePhoto(url: string, caption: string): Photo {
  return { id: `photo-${Date.now()}-${Math.round(Math.random() * 1e6)}`, url, caption, takenAt: new Date().toISOString() };
}

interface PhotoCaptureProps {
  label: string;
  /** true = an open-ended gallery (e.g. load pile); false = one required shot (e.g. truck side, hazard). */
  multiple?: boolean;
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
}

export function PhotoCapture({ label, multiple = false, photos, onChange }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const addPhoto = (photo: Photo) => {
    onChange(multiple ? [...photos, photo] : [photo]);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setError(null);
    setUploading(true);
    try {
      const newPhotos = await Promise.all(
        files.map(async (file) => makePhoto(await uploadPhotoFile(file), file.name)),
      );
      onChange(multiple ? [...photos, ...newPhotos] : [newPhotos[0]]);
    } catch (err) {
      setError(err);
    } finally {
      setUploading(false);
    }
  };

  const useSample = () => {
    addPhoto(makePhoto(placeholderPhotoUrl(`${label}-${Date.now()}`, label), label));
  };

  const removePhoto = (id: string) => {
    onChange(photos.filter((p) => p.id !== id));
  };

  const showButtons = multiple || photos.length === 0;

  return (
    <Box>
      <Typography variant="body2" sx={{ mb: 0.5 }}>
        {label}
      </Typography>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', alignItems: 'center' }} useFlexGap>
        {photos.map((photo) => (
          <Box
            key={photo.id}
            sx={{
              position: 'relative',
              width: 96,
              height: 72,
              borderRadius: 1,
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box
              component="img"
              src={photo.url}
              alt={photo.caption}
              sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <IconButton
              size="small"
              onClick={() => removePhoto(photo.id)}
              sx={{
                position: 'absolute',
                top: 2,
                right: 2,
                bgcolor: 'rgba(0,0,0,0.55)',
                color: 'white',
                p: 0.25,
                '&:hover': { bgcolor: 'rgba(0,0,0,0.75)' },
              }}
            >
              <CloseOutlinedIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Box>
        ))}
        {showButtons && (
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={uploading ? <CircularProgress size={14} /> : <UploadFileOutlinedIcon />}
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? 'Uploading…' : 'Upload'}
            </Button>
            <Button
              size="small"
              variant="text"
              startIcon={<AutoAwesomeOutlinedIcon />}
              onClick={useSample}
              disabled={uploading}
            >
              Use sample photo
            </Button>
          </Stack>
        )}
      </Stack>
      <ErrorAlert error={error} sx={{ mt: 1 }} />
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => {
          void handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </Box>
  );
}
