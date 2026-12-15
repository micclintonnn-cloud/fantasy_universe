'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Award, Download, Anchor } from 'lucide-react';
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

export const VisaCardCanvas: React.FC<{ visa: VisaCardData }> = ({ visa }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const appUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://lorvia.in';
    const targetUrl = `${appUrl}/guild?explorerId=${encodeURIComponent(visa.explorerId)}`;
    QRCode.toDataURL(targetUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#0B2339', light: '#EDE2C8' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [visa.explorerId]);

  const handleDownloadPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Ocean Navy outer frame
    ctx.fillStyle = '#0B2339';
    ctx.fillRect(0, 0, 1200, 760);

    // Gold outer border
    ctx.strokeStyle = '#C6A15B';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 1160, 720);

    // Header
    ctx.fillStyle = '#C6A15B';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE KINGDOM OF LORVIA', 600, 68);

    ctx.fillStyle = '#EDE2C8';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Leave Better Horizons', 1140, 68);

    // Ancient Parchment inner certificate
    ctx.fillStyle = '#EDE2C8';
    ctx.fillRect(60, 100, 1080, 560);
    ctx.strokeStyle = '#C6A15B';
    ctx.lineWidth = 3;
    ctx.strokeRect(60, 100, 1080, 560);

    ctx.fillStyle = '#0B2339';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('VISA TO LORVIA', 600, 165);

    ctx.fillStyle = '#175B61';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(
      visa.foundingNumber
        ? 'EXPLORER VISA — THE FIRST 100 EXPLORERS'
        : 'EXPLORER VISA — LORVIA EXPLORERS GUILD',
      600,
      198
    );

    ctx.strokeStyle = '#C6A15B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(120, 222);
    ctx.lineTo(1080, 222);
    ctx.stroke();

    // Explorer Fields
    ctx.textAlign = 'left';
    ctx.fillStyle = '#293238';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('EXPLORER NAME', 110, 275);
    ctx.fillStyle = '#0B2339';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(visa.displayName, 110, 315);

    ctx.fillStyle = '#293238';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('EXPLORER ID', 110, 380);
    ctx.fillStyle = '#0B2339';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(visa.explorerId, 110, 415);

    if (visa.foundingNumber) {
      ctx.fillStyle = '#293238';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('FOUNDING NUMBER', 470, 380);
      ctx.fillStyle = '#175B61';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(visa.foundingNumber, 470, 415);
    }

    ctx.fillStyle = '#293238';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('VISA SERIAL', 110, 475);
    ctx.fillStyle = '#0B2339';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(visa.visaSerial, 110, 508);

    ctx.fillStyle = '#293238';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('ARRIVAL PORT', 110, 570);
    ctx.fillStyle = '#175B61';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(visa.arrivalPort, 110, 602);

    ctx.fillStyle = '#293238';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('ISSUED ON', 470, 570);
    ctx.fillStyle = '#0B2339';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(visa.issuedOnDisplay, 470, 602);

    // Dawnreach Harbour Stamp
    ctx.save();
    ctx.translate(930, 355);
    ctx.rotate(-0.12);
    ctx.strokeStyle = '#8B2E2E';
    ctx.lineWidth = 4;
    ctx.strokeRect(-115, -55, 230, 110);
    ctx.fillStyle = '#8B2E2E';
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('DAWNREACH HARBOUR', 0, -16);
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText('ARRIVED', 0, 24);
    ctx.restore();

    // Draw QR code if ready
    if (qrDataUrl) {
      await new Promise<void>((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          ctx.drawImage(img, 960, 485, 130, 130);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = qrDataUrl;
      });
    }

    // Bottom LGL-004 Disclaimer
    ctx.fillStyle = '#EDE2C8';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      'A FICTIONAL COLLECTIBLE FOR THE KINGDOM OF LORVIA  •  NOT A REAL TRAVEL DOCUMENT',
      600,
      705
    );

    const link = document.createElement('a');
    link.download = `lorvia-explorer-visa-${visa.explorerId.toLowerCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    analytics.track('visa_exported', { format: 'png' });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-lorvia-navyDeep border-2 border-lorvia-gold p-4 sm:p-6 shadow-abyss-depth">
        <div className="flex items-center justify-between text-xs font-mono text-lorvia-gold mb-3">
          <span>THE KINGDOM OF LORVIA</span>
          <span className="px-2.5 py-0.5 rounded-full bg-lorvia-teal/40 border border-lorvia-stormlight/40 text-lorvia-stormlight uppercase">
            {visa.foundingNumber ? 'First 100 Explorer' : 'Verified Explorer'}
          </span>
        </div>

        <div className="rounded-xl bg-lorvia-parchment text-lorvia-charcoal border-2 border-lorvia-gold p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-lorvia-gold/40 pb-4">
            <div>
              <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-lorvia-navy tracking-wide">
                VISA TO LORVIA
              </h3>
              <p className="text-xs font-mono uppercase tracking-widest text-lorvia-teal">
                Explorer Visa &bull; Fictional Collectible
              </p>
            </div>
            <Award className="w-9 h-9 text-lorvia-goldDark flex-shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase text-lorvia-charcoal/70">
                Explorer Name
              </p>
              <p className="font-serif text-2xl font-bold text-lorvia-navy">
                {visa.displayName}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase text-lorvia-charcoal/70">
                Explorer ID
              </p>
              <p className="font-mono text-base sm:text-lg font-semibold text-lorvia-navy">
                {visa.explorerId}
              </p>
            </div>

            {visa.foundingNumber && (
              <div>
                <p className="text-[11px] font-mono uppercase text-lorvia-charcoal/70">
                  Founding Number
                </p>
                <p className="font-mono text-base sm:text-lg font-bold text-lorvia-teal">
                  {visa.foundingNumber}
                </p>
              </div>
            )}

            <div>
              <p className="text-[11px] font-mono uppercase text-lorvia-charcoal/70">
                Visa Serial
              </p>
              <p className="font-mono text-sm font-semibold text-lorvia-navy">
                {visa.visaSerial}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase text-lorvia-charcoal/70">
                Arrival Port
              </p>
              <p className="font-serif text-lg font-bold text-lorvia-navy">
                {visa.arrivalPort}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase text-lorvia-charcoal/70">
                Issued On
              </p>
              <p className="font-serif text-lg font-bold text-lorvia-navy">
                {visa.issuedOnDisplay}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-lorvia-gold/40">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 border-rose-900/70 text-rose-900 font-mono text-xs font-bold">
              <Anchor className="w-3.5 h-3.5" />
              <span>DAWNREACH HARBOUR &bull; ARRIVED</span>
            </div>

            {qrDataUrl && (
              <div className="flex items-center gap-2">
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${visa.explorerId}`}
                  className="w-16 h-16 rounded border border-lorvia-gold/60"
                />
                <span className="text-[10px] font-mono uppercase text-lorvia-charcoal/75 max-w-[80px]">
                  Discover Lorvia
                </span>
              </div>
            )}
          </div>
        </div>

        <p className="mt-3 text-[11px] font-mono text-center text-lorvia-parchment/85 tracking-wider uppercase">
          A FICTIONAL COLLECTIBLE FOR THE KINGDOM OF LORVIA &bull; NOT A REAL TRAVEL DOCUMENT
        </p>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="btn-cinematic-primary gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Download Visa PNG</span>
        </button>
      </div>
    </div>
  );
};
