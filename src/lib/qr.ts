import 'server-only';
import QRCode from 'qrcode';

/** Renders an EMVCo QR string as a PNG data URL for checkout display. */
export function renderQrDataUrl(qrString: string): Promise<string> {
  return QRCode.toDataURL(qrString, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 560,
    color: { dark: '#1C1E1F', light: '#FFFFFF' },
  });
}
