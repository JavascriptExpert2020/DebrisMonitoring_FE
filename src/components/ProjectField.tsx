import { useEffect } from 'react';
import { MenuItem, TextField } from '@mui/material';
import type { Project } from '../features/setup/types';

interface ProjectFieldProps {
  projects: Project[];
  value: string;
  onChange: (projectId: string) => void;
}

/** Auto-sets and locks to the project when the signed-in user only has one; otherwise a normal select. */
export function ProjectField({ projects, value, onChange }: ProjectFieldProps) {
  const single = projects.length === 1 ? projects[0] : null;

  useEffect(() => {
    if (single && value !== single.id) onChange(single.id);
  }, [single, value, onChange]);

  if (single) {
    return <TextField label="Project" value={single.name} fullWidth disabled />;
  }

  return (
    <TextField select label="Project" value={value} onChange={(e) => onChange(e.target.value)} fullWidth>
      {projects.map((p) => (
        <MenuItem key={p.id} value={p.id}>
          {p.name}
        </MenuItem>
      ))}
    </TextField>
  );
}
