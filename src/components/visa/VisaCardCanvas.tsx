'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, RotateCcw } from 'lucide-react';
import { analytics } from '@/lib/analytics';

export interface VisaCardData {
  explorerId: string;
  foundingNumber: string | null;
  visaSerial: string;
  displayName: string;
  arrivalPort: string;
  issuedOnDisplay: string;
  status: string;
}

export interface VisaCardCanvasProps {
  visa: VisaCardData;
  isPreview?: boolean;
}

const TEMPLATE_SRC = '/images/visa-template.jpg';
const TEMPLATE_W = 853;
const TEMPLATE_H = 1280;

export const VisaCardCanvas: React.FC<VisaCardCanvasProps> = ({ visa, isPreview = false }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [hasDownloaded, setHasDownloaded] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  useEffect(() => {
    const appUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://lorvia.in';
    const targetUrl = `${appUrl}/guild?explorerId=${encodeURIComponent(visa.explorerId)}`;
    QRCode.toDataURL(targetUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#241407', light: '#EFE2C4' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [visa.explorerId]);

  const showDynamicOverlay =
    !isPreview || visa.displayName.trim() !== 'Sample Explorer';

  const handleDownloadPng = async () => {
    setIsDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = TEMPLATE_W;
      canvas.height = TEMPLATE_H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

    // 1. Draw the template image
    await new Promise<void>((resolve) => {
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.drawImage(img, 0, 0, TEMPLATE_W, TEMPLATE_H);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = TEMPLATE_SRC;
    });

    // 2. Patch over the baked-in sample values and draw dynamic explorer details
    const patchAndDraw = (
      x: number,
      y: number,
      w: number,
      h: number,
      text: string,
      font: string,
      color: string
    ) => {
      ctx.save();
      const grad = ctx.createLinearGradient(x, y, x + w, y);
      grad.addColorStop(0, 'rgba(239, 226, 196, 0.92)');
      grad.addColorStop(0.06, '#EFE2C4');
      grad.addColorStop(0.92, '#EDE0C2');
      grad.addColorStop(1, 'rgba(237, 224, 194, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(text, x + 6, y + h / 2 + 1, w - 16);
      ctx.restore();
    };

    patchAndDraw(318, 535, 310, 42, visa.displayName, 'italic bold 29px Georgia, serif', '#1E1208');
    patchAndDraw(318, 583, 300, 36, visa.explorerId, 'bold 21px "Courier New", monospace', '#1E1208');
    patchAndDraw(
      318,
      628,
      300,
      36,
      visa.foundingNumber || 'STANDARD COHORT',
      'bold 21px Georgia, serif',
      '#154F54'
    );
    patchAndDraw(318, 673, 310, 36, visa.visaSerial, 'bold 19px "Courier New", monospace', '#1E1208');
    patchAndDraw(318, 718, 320, 38, visa.arrivalPort, 'bold 22px Georgia, serif', '#154F54');
    patchAndDraw(318, 764, 340, 38, visa.issuedOnDisplay, '21px Georgia, serif', '#1E1208');

    // 3. Draw live QR code in bottom-left Registry Seal slot
    if (qrDataUrl) {
      await new Promise<void>((resolve) => {
        const qrImg = new window.Image();
        qrImg.onload = () => {
          ctx.fillStyle = '#EFE2C4';
          ctx.fillRect(52, 1024, 120, 120);
          ctx.drawImage(qrImg, 54, 1026, 116, 116);
          ctx.strokeStyle = '#5C3D20';
          ctx.lineWidth = 2;
          ctx.strokeRect(52, 1024, 120, 120);
          resolve();
        };
        qrImg.onerror = () => resolve();
        qrImg.src = qrDataUrl;
      });
    }

      const link = document.createElement('a');
      link.download = `lorvia-explorer-visa-${visa.explorerId.toLowerCase()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      analytics.track('visa_exported', { format: 'png' });
      setHasDownloaded(true);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="relative mx-auto w-full max-w-[520px] aspect-[853/1280] rounded-2xl overflow-hidden border-2 border-[#C6A15B]/80 shadow-[0_28px_65px_-15px_rgba(2,12,21,0.95),0_0_32px_rgba(56,226,216,0.18)] bg-[#041827]">
        {/* Template Image */}
        <img
          src={TEMPLATE_SRC}
          alt={`Visa to Lorvia — ${visa.displayName}`}
          className="w-full h-full object-cover select-none"
        />

        {/* Dynamic Field Overlays (positioned to match template rows) */}
        {showDynamicOverlay && (
          <>
            <div
              className="absolute flex items-center px-1.5 font-serif italic font-bold text-[#1E1208] truncate"
              style={{
                left: '37.3%',
                top: '41.8%',
                width: '36%',
                height: '3.2%',
                fontSize: 'clamp(11px, 2.3vw, 17px)',
                background: 'linear-gradient(90deg, #EFE2C4 0%, #EDE0C2 88%, transparent 100%)',
              }}
            >
              {visa.displayName}
            </div>

            <div
              className="absolute flex items-center px-1.5 font-mono font-bold text-[#1E1208] truncate"
              style={{
                left: '37.3%',
                top: '45.5%',
                width: '35%',
                height: '2.8%',
                fontSize: 'clamp(9px, 1.7vw, 13px)',
                background: 'linear-gradient(90deg, #EFE2C4 0%, #EDE0C2 88%, transparent 100%)',
              }}
            >
              {visa.explorerId}
            </div>

            <div
              className="absolute flex items-center px-1.5 font-serif font-bold text-[#154F54] truncate"
              style={{
                left: '37.3%',
                top: '49.0%',
                width: '35%',
                height: '2.8%',
                fontSize: 'clamp(9px, 1.7vw, 13px)',
                background: 'linear-gradient(90deg, #EFE2C4 0%, #EDE0C2 88%, transparent 100%)',
              }}
            >
              {visa.foundingNumber || 'STANDARD COHORT'}
            </div>

            <div
              className="absolute flex items-center px-1.5 font-mono font-bold text-[#1E1208] truncate"
              style={{
                left: '37.3%',
                top: '52.5%',
                width: '36%',
                height: '2.8%',
                fontSize: 'clamp(8px, 1.55vw, 12px)',
                background: 'linear-gradient(90deg, #EFE2C4 0%, #EDE0C2 88%, transparent 100%)',
              }}
            >
              {visa.visaSerial}
            </div>

            <div
              className="absolute flex items-center px-1.5 font-serif font-bold text-[#154F54] truncate"
              style={{
                left: '37.3%',
                top: '56.1%',
                width: '37%',
                height: '3.0%',
                fontSize: 'clamp(9px, 1.8vw, 14px)',
                background: 'linear-gradient(90deg, #EFE2C4 0%, #EDE0C2 88%, transparent 100%)',
              }}
            >
              {visa.arrivalPort}
            </div>

            <div
              className="absolute flex items-center px-1.5 font-serif text-[#1E1208] truncate"
              style={{
                left: '37.3%',
                top: '59.7%',
                width: '40%',
                height: '2.9%',
                fontSize: 'clamp(9px, 1.7vw, 13px)',
                background: 'linear-gradient(90deg, #EFE2C4 0%, #EDE0C2 88%, transparent 100%)',
              }}
            >
              {visa.issuedOnDisplay}
            </div>

            {/* Live QR Code Overlay */}
            {qrDataUrl && (
              <div
                className="absolute rounded-sm border border-[#5C3D20] bg-[#EFE2C4] p-0.5"
                style={{
                  left: '6.1%',
                  top: '80.0%',
                  width: '14.1%',
                  height: '9.4%',
                }}
              >
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${visa.explorerId}`}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </>
        )}
      </div>

      {!isPreview && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={isDownloading}
            className="btn-cinematic-primary gap-2 disabled:opacity-60"
          >
            {hasDownloaded ? (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>{isDownloading ? 'Preparing PNG...' : 'Redownload Visa PNG'}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>{isDownloading ? 'Preparing PNG...' : 'Download Visa PNG'}</span>
              </>
            )}
          </button>
          {hasDownloaded && (
            <p className="text-xs font-mono text-lorvia-gold">
              Visa downloaded. You can redownload it anytime.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
