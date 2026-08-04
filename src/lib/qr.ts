import QRCode from 'qrcode';

/** Renders `text` (a truck or paper-ticket barcode) as a scannable QR code data URL. */
export function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, { margin: 1, width: 240, color: { dark: '#171A17', light: '#FFFFFF' } });
}
