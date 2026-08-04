import { useState } from 'react';
import { Box, Dialog, Stack, Typography } from '@mui/material';
import type { Photo } from '../types/domain';

interface PhotoGalleryProps {
  photos: Photo[];
}

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [openPhoto, setOpenPhoto] = useState<Photo | null>(null);

  if (photos.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No photos attached.
      </Typography>
    );
  }

  return (
    <>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {photos.map((photo) => (
          <Box
            key={photo.id}
            onClick={() => setOpenPhoto(photo)}
            sx={{
              width: 96,
              height: 72,
              borderRadius: 1,
              overflow: 'hidden',
              cursor: 'pointer',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': { opacity: 0.85 },
            }}
          >
            <Box
              component="img"
              src={photo.url}
              alt={photo.caption ?? 'Record photo'}
              sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Box>
        ))}
      </Stack>
      <Dialog open={Boolean(openPhoto)} onClose={() => setOpenPhoto(null)} maxWidth="sm">
        {openPhoto && (
          <Box sx={{ p: 2 }}>
            <Box component="img" src={openPhoto.url} alt={openPhoto.caption} sx={{ width: '100%' }} />
            <Typography variant="body2" sx={{ mt: 1 }}>
              {openPhoto.caption} — {new Date(openPhoto.takenAt).toLocaleString()}
            </Typography>
          </Box>
        )}
      </Dialog>
    </>
  );
}
