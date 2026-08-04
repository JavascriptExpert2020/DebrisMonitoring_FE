import { Button } from '@mui/material';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';

export function PrintButton() {
  return (
    <Button
      className="no-print"
      variant="outlined"
      size="small"
      startIcon={<PrintOutlinedIcon />}
      onClick={() => window.print()}
    >
      Print
    </Button>
  );
}
