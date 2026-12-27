'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Anchor, Compass } from 'lucide-react';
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

/**
 * Copperplate-etched style Ancient Tall Sailing Ship SVG.
 */
const AncientShipIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 280 185"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sailShade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FBF3DF" />
        <stop offset="65%" stopColor="#EAD6AE" />
        <stop offset="100%" stopColor="#C9A875" />
      </linearGradient>
      <linearGradient id="hullWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5E3A1E" />
        <stop offset="50%" stopColor="#432813" />
        <stop offset="100%" stopColor="#261508" />
      </linearGradient>
    </defs>

    {/* Engraved Compass Halo & Rays */}
    <circle cx="142" cy="82" r="62" stroke="#7B592B" strokeWidth="0.9" strokeDasharray="2 3" opacity="0.45" />
    <circle cx="142" cy="82" r="49" stroke="#7B592B" strokeWidth="0.6" opacity="0.32" />
    <path d="M142 12 L142 22 M142 142 L142 152 M72 82 L82 82 M202 82 L212 82" stroke="#7B592B" strokeWidth="0.8" opacity="0.45" />

    {/* Shrouds & Ratlines (Rigging) */}
    <g stroke="#4A3018" strokeWidth="0.65" opacity="0.55">
      <line x1="92" y1="30" x2="72" y2="122" />
      <line x1="92" y1="30" x2="108" y2="122" />
      <line x1="140" y1="16" x2="116" y2="122" />
      <line x1="140" y1="16" x2="162" y2="122" />
      <line x1="186" y1="38" x2="168" y2="120" />
      <line x1="186" y1="38" x2="202" y2="118" />
      {/* Forestays */}
      <line x1="140" y1="18" x2="24" y2="104" />
      <line x1="92" y1="30" x2="24" y2="104" />
      <line x1="140" y1="18" x2="226" y2="116" />
    </g>

    {/* Masts & Crow's Nests */}
    <line x1="92" y1="28" x2="92" y2="124" stroke="#2F1C0C" strokeWidth="2.4" strokeLinecap="round" />
    <line x1="140" y1="14" x2="140" y2="124" stroke="#2F1C0C" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="186" y1="36" x2="186" y2="122" stroke="#2F1C0C" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="86" y="42" width="12" height="3.5" rx="1" fill="#3D2612" />
    <rect x="133" y="29" width="14" height="4" rx="1" fill="#3D2612" />
    <rect x="181" y="48" width="10" height="3" rx="1" fill="#3D2612" />

    {/* Pennant Flags */}
    <path d="M140 14 L168 18 L156 22 L166 25 L140 24 Z" fill="#7D2424" opacity="0.88" />
    <path d="M92 28 L112 31 L104 34 L92 35 Z" fill="#7D2424" opacity="0.8" />
    <path d="M186 36 L203 39 L196 42 L186 43 Z" fill="#7D2424" opacity="0.8" />

    {/* Foremast Sails */}
    <path
      d="M70 46 Q92 41 113 46 Q121 63 112 78 Q92 73 68 78 Q77 61 70 46 Z"
      fill="url(#sailShade)"
      stroke="#4A3018"
      strokeWidth="1.3"
    />
    <path
      d="M67 83 Q92 78 115 83 Q122 98 114 112 Q92 107 66 112 Q74 97 67 83 Z"
      fill="url(#sailShade)"
      stroke="#4A3018"
      strokeWidth="1.3"
    />

    {/* Mainmast Sails */}
    <path
      d="M117 32 Q140 26 163 32 Q172 52 161 68 Q140 62 115 68 Q125 50 117 32 Z"
      fill="url(#sailShade)"
      stroke="#4A3018"
      strokeWidth="1.4"
    />
    <path
      d="M113 73 Q140 67 167 73 Q176 95 165 115 Q140 109 111 115 Q122 94 113 73 Z"
      fill="url(#sailShade)"
      stroke="#4A3018"
      strokeWidth="1.4"
    />
    {/* Engraved Compass Star on Main Sail */}
    <path d="M140 81 L143 90 L152 93 L143 96 L140 105 L137 96 L128 93 L137 90 Z" fill="#7D2424" opacity="0.52" />

    {/* Mizzenmast Sail & Lateen */}
    <path
      d="M170 52 Q187 47 204 54 Q211 77 202 100 Q186 95 168 100 Q177 76 170 52 Z"
      fill="url(#sailShade)"
      stroke="#4A3018"
      strokeWidth="1.3"
    />

    {/* Jib Sails on Bowsprit */}
    <path
      d="M68 50 L26 102 L64 96 Z"
      fill="url(#sailShade)"
      stroke="#4A3018"
      strokeWidth="1.1"
      opacity="0.92"
    />

    {/* Bowsprit */}
    <line x1="64" y1="120" x2="20" y2="100" stroke="#2F1C0C" strokeWidth="2.8" strokeLinecap="round" />

    {/* Galleon Hull */}
    <path
      d="M54 118 L194 116 L220 101 L228 112 L212 142 Q136 150 66 141 L46 121 Z"
      fill="url(#hullWood)"
      stroke="#231206"
      strokeWidth="1.6"
    />
    {/* Quarterdeck / Stern Castle */}
    <path
      d="M188 104 L220 101 L217 116 L188 117 Z"
      fill="#4C2E16"
      stroke="#231206"
      strokeWidth="1.2"
    />
    {/* Stern Gallery Windows */}
    <rect x="196" y="107" width="4" height="5" fill="#DEC083" opacity="0.85" />
    <rect x="203" y="106.5" width="4" height="5" fill="#DEC083" opacity="0.85" />
    <rect x="210" y="106" width="4" height="5" fill="#DEC083" opacity="0.85" />

    {/* Hull Planking & Gold Trim */}
    <path d="M58 125 Q136 132 214 122" stroke="#C6A15B" strokeWidth="1.4" />
    <path d="M62 132 Q136 139 210 130" stroke="#231206" strokeWidth="0.9" opacity="0.7" />
    {/* Gunports */}
    <g fill="#231206" stroke="#C6A15B" strokeWidth="0.6">
      <rect x="86" y="128" width="4.5" height="4" rx="0.5" />
      <rect x="106" y="130" width="4.5" height="4" rx="0.5" />
      <rect x="126" y="131" width="4.5" height="4" rx="0.5" />
      <rect x="146" y="131" width="4.5" height="4" rx="0.5" />
      <rect x="166" y="129" width="4.5" height="4" rx="0.5" />
      <rect x="186" y="127" width="4.5" height="4" rx="0.5" />
    </g>

    {/* Layered Engraved Ocean Waves */}
    <path
      d="M14 149 Q34 140 54 149 T94 149 T134 149 T174 149 T214 149 T254 149"
      stroke="#154F54"
      strokeWidth="2.1"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M24 158 Q46 151 68 158 T112 158 T156 158 T200 158 T244 158"
      stroke="#154F54"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.65"
      fill="none"
    />
    <path
      d="M42 166 Q66 161 90 166 T138 166 T186 166 T230 166"
      stroke="#5C3D20"
      strokeWidth="0.9"
      strokeLinecap="round"
      opacity="0.35"
      fill="none"
    />
  </svg>
);

function drawAncientShipOnCanvas(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Dashed compass halo
  ctx.strokeStyle = 'rgba(123, 89, 43, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.arc(0, -10, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rigging lines
  ctx.strokeStyle = 'rgba(74, 48, 24, 0.45)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, -72);
  ctx.lineTo(-110, 10);
  ctx.moveTo(0, -72);
  ctx.lineTo(84, 22);
  ctx.moveTo(-46, -58);
  ctx.lineTo(-110, 10);
  ctx.stroke();

  // Masts
  ctx.strokeStyle = '#2F1C0C';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-46, -60);
  ctx.lineTo(-46, 30);
  ctx.moveTo(0, -74);
  ctx.lineTo(0, 30);
  ctx.moveTo(44, -52);
  ctx.lineTo(44, 28);
  ctx.stroke();

  // Pennants
  ctx.fillStyle = '#7D2424';
  ctx.beginPath();
  ctx.moveTo(0, -74);
  ctx.lineTo(26, -69);
  ctx.lineTo(0, -64);
  ctx.fill();

  const drawSail = (x: number, y: number, w: number, h: number) => {
    const grad = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y + h);
    grad.addColorStop(0, '#FBF3DF');
    grad.addColorStop(0.65, '#EAD6AE');
    grad.addColorStop(1, '#C9A875');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#4A3018';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x, y - 5, x + w / 2, y);
    ctx.quadraticCurveTo(x + w / 2 + 6, y + h / 2, x + w / 2, y + h);
    ctx.quadraticCurveTo(x, y + h - 4, x - w / 2, y + h);
    ctx.quadraticCurveTo(x - w / 2 + 5, y + h / 2, x - w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  drawSail(-46, -44, 38, 30);
  drawSail(-46, -8, 40, 26);
  drawSail(0, -58, 44, 34);
  drawSail(0, -18, 48, 38);
  drawSail(44, -38, 32, 44);

  // Bowsprit
  ctx.strokeStyle = '#2F1C0C';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-72, 26);
  ctx.lineTo(-110, 8);
  ctx.stroke();

  // Hull
  const hullGrad = ctx.createLinearGradient(0, 12, 0, 54);
  hullGrad.addColorStop(0, '#5E3A1E');
  hullGrad.addColorStop(1, '#261508');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = '#231206';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-80, 26);
  ctx.lineTo(66, 24);
  ctx.lineTo(82, 10);
  ctx.lineTo(88, 22);
  ctx.lineTo(72, 50);
  ctx.quadraticCurveTo(-2, 57, -68, 48);
  ctx.lineTo(-88, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold hull trim & gunports
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-76, 33);
  ctx.quadraticCurveTo(-2, 40, 74, 31);
  ctx.stroke();

  ctx.fillStyle = '#231206';
  for (let gx = -50; gx <= 46; gx += 18) {
    ctx.fillRect(gx, 36, 4.5, 4);
  }

  // Ocean waves
  ctx.strokeStyle = '#154F54';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  for (let wx = -115; wx <= 95; wx += 38) {
    ctx.moveTo(wx, 56);
    ctx.quadraticCurveTo(wx + 19, 48, wx + 38, 56);
  }
  ctx.stroke();

  ctx.restore();
}

export const VisaCardCanvas: React.FC<VisaCardCanvasProps> = ({ visa, isPreview = false }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const appUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://lorvia.in';
    const targetUrl = `${appUrl}/guild?explorerId=${encodeURIComponent(visa.explorerId)}`;
    QRCode.toDataURL(targetUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#2B1A0C', light: '#EFE0BE' },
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

    // Deep Ocean Frame
    ctx.fillStyle = '#041827';
    ctx.fillRect(0, 0, 1200, 760);

    // Antique Brass Outer Border
    ctx.strokeStyle = '#C6A15B';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 1160, 720);

    // Header
    ctx.fillStyle = '#DEC083';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE KINGDOM OF LORVIA', 600, 68);

    ctx.fillStyle = '#E4F6FA';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Leave Better Horizons', 1140, 68);

    // Aged Parchment Inner Certificate
    const parchGrad = ctx.createLinearGradient(60, 100, 1140, 660);
    parchGrad.addColorStop(0, '#F1E1BE');
    parchGrad.addColorStop(0.5, '#E4CC99');
    parchGrad.addColorStop(1, '#D1B174');
    ctx.fillStyle = parchGrad;
    ctx.fillRect(60, 100, 1080, 560);

    // Aged Edge Vignette on Parchment
    const edgeVig = ctx.createRadialGradient(600, 380, 280, 600, 380, 620);
    edgeVig.addColorStop(0, 'rgba(92, 61, 32, 0)');
    edgeVig.addColorStop(1, 'rgba(64, 38, 14, 0.34)');
    ctx.fillStyle = edgeVig;
    ctx.fillRect(60, 100, 1080, 560);

    // Subtle Paper Grain
    ctx.fillStyle = 'rgba(72, 42, 14, 0.045)';
    for (let i = 0; i < 2400; i++) {
      const gx = 65 + ((i * 73) % 1070);
      const gy = 105 + ((i * 137) % 550);
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }

    // Horizontal Fold Crease
    ctx.strokeStyle = 'rgba(64, 38, 14, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(60, 380);
    ctx.lineTo(1140, 380);
    ctx.stroke();

    // Double Filigree Inner Border
    ctx.strokeStyle = '#7B5724';
    ctx.lineWidth = 3;
    ctx.strokeRect(60, 100, 1080, 560);
    ctx.strokeStyle = 'rgba(123, 87, 36, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(72, 112, 1056, 536);

    // Sea-Chart Rhumb Lines Watermark
    ctx.save();
    ctx.strokeStyle = 'rgba(92, 61, 32, 0.09)';
    ctx.lineWidth = 1;
    for (let angle = 0; angle < Math.PI; angle += Math.PI / 6) {
      ctx.beginPath();
      ctx.moveTo(600 - Math.cos(angle) * 500, 380 - Math.sin(angle) * 260);
      ctx.lineTo(600 + Math.cos(angle) * 500, 380 + Math.sin(angle) * 260);
      ctx.stroke();
    }
    ctx.restore();

    // Ancient Sailing Ship Illustration
    drawAncientShipOnCanvas(ctx, 945, 250, 1.05);

    // Title
    ctx.fillStyle = '#241407';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('VISA TO LORVIA', 110, 170);

    ctx.fillStyle = '#154F54';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(
      visa.foundingNumber
        ? 'ANCIENT MARITIME CHARTER  •  THE FIRST 100 EXPLORERS'
        : 'ANCIENT MARITIME CHARTER  •  LORVIA EXPLORERS GUILD',
      110,
      202
    );

    ctx.strokeStyle = '#8F6A2E';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(110, 224);
    ctx.lineTo(780, 224);
    ctx.stroke();

    // Explorer Fields
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5C3D20';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('EXPLORER NAME', 110, 272);
    ctx.fillStyle = '#1E1208';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(visa.displayName, 110, 312);

    ctx.fillStyle = '#5C3D20';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('EXPLORER ID', 110, 372);
    ctx.fillStyle = '#1E1208';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(visa.explorerId, 110, 406);

    if (visa.foundingNumber) {
      ctx.fillStyle = '#5C3D20';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('FOUNDING NUMBER', 440, 372);
      ctx.fillStyle = '#154F54';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(visa.foundingNumber, 440, 406);
    }

    ctx.fillStyle = '#5C3D20';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('VISA SERIAL', 110, 468);
    ctx.fillStyle = '#1E1208';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(visa.visaSerial, 110, 500);

    ctx.fillStyle = '#5C3D20';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('ARRIVAL PORT', 110, 562);
    ctx.fillStyle = '#154F54';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(visa.arrivalPort, 110, 594);

    ctx.fillStyle = '#5C3D20';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('ISSUED ON', 440, 562);
    ctx.fillStyle = '#1E1208';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(visa.issuedOnDisplay, 440, 594);

    // 3D Crimson Wax Seal
    ctx.save();
    ctx.translate(805, 565);
    const waxGrad = ctx.createRadialGradient(-10, -10, 6, 0, 0, 44);
    waxGrad.addColorStop(0, '#B93B3B');
    waxGrad.addColorStop(0.6, '#842020');
    waxGrad.addColorStop(1, '#4A0D0D');
    ctx.fillStyle = waxGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 43, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(222, 192, 131, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#F7ECD2';
    ctx.textAlign = 'center';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText('LORVIA', 0, -4);
    ctx.fillText('SEALED', 0, 12);
    ctx.restore();

    // Circular Harbour Customs Stamp
    ctx.save();
    ctx.translate(960, 415);
    ctx.rotate(-0.14);
    ctx.strokeStyle = 'rgba(139, 36, 36, 0.82)';
    ctx.lineWidth = 3;
    ctx.strokeRect(-112, -46, 224, 92);
    ctx.lineWidth = 1;
    ctx.strokeRect(-106, -40, 212, 80);
    ctx.fillStyle = 'rgba(139, 36, 36, 0.85)';
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('DAWNREACH HARBOUR', 0, -10);
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('ARRIVED', 0, 24);
    ctx.restore();

    // Draw QR code if ready
    if (qrDataUrl) {
      await new Promise<void>((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          ctx.drawImage(img, 965, 505, 125, 125);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = qrDataUrl;
      });
    }

    // Bottom LGL-004 Disclaimer
    ctx.fillStyle = '#E4F6FA';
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
      {/* Outer Deep-Ocean & Antique Brass Frame */}
      <div className="rounded-2xl bg-[#041827] border-2 border-[#C6A15B]/85 p-4 sm:p-6 shadow-[0_28px_65px_-15px_rgba(2,12,21,0.95),0_0_32px_rgba(56,226,216,0.16)]">
        <div className="flex items-center justify-between text-xs font-mono text-[#DEC083] mb-3">
          <span className="inline-flex items-center gap-1.5 tracking-widest">
            <Compass className="w-3.5 h-3.5 text-[#38E2D8]" />
            <span>THE KINGDOM OF LORVIA</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#0D5E6B]/60 border border-[#38E2D8]/45 text-[#7FF6EE] uppercase">
            {isPreview
              ? 'Ancient Visa Preview'
              : visa.foundingNumber
              ? 'First 100 Explorer'
              : 'Verified Explorer'}
          </span>
        </div>

        {/* Realistic Aged Parchment Charter */}
        <div
          className="relative overflow-hidden rounded-xl text-[#241407] border-2 border-[#7B5724] p-5 sm:p-8 shadow-[0_14px_30px_rgba(0,0,0,0.45),inset_0_0_72px_rgba(72,42,14,0.42),inset_0_0_16px_rgba(40,22,6,0.35)]"
          style={{
            background:
              'radial-gradient(ellipse at 30% 25%, #F5E8C8 0%, #EAD4A4 48%, #D4B578 100%)',
          }}
        >
          {/* SVG Parchment Paper Grain Filter */}
          <svg className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.22] mix-blend-multiply" aria-hidden="true">
            <filter id="lorvia-parchment-grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="4" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#lorvia-parchment-grain)" />
          </svg>

          {/* Subtle Horizontal Paper Fold Crease */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-1/2 h-[2px] bg-gradient-to-r from-transparent via-[#4A2E10]/20 to-transparent shadow-[0_1px_2px_rgba(255,248,230,0.45)]"
          />

          {/* Double Engraved Border & Corner Rosettes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#7B5724]/60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 rounded border border-dashed border-[#7B5724]/35"
          />

          {/* Sea-Chart Compass & Rhumb Lines Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 78% 36%, transparent 34%, #5C3D20 35%, transparent 36%), radial-gradient(circle at 78% 36%, transparent 48%, #5C3D20 49%, transparent 50%), repeating-linear-gradient(30deg, transparent, transparent 48px, #5C3D20 49px, transparent 50px)',
            }}
          />

          <div className="relative z-10 space-y-5">
            {/* Top Header with Copperplate-Etched Tall Ship */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#7B5724]/50 pb-4">
              <div className="mix-blend-multiply">
                <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#5C3D20] mb-1">
                  Maritime Passage Charter &bull; Vessel: Stormrunner
                </p>
                <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-[#241407] tracking-wide">
                  VISA TO LORVIA
                </h3>
                <p className="text-xs font-mono uppercase tracking-widest text-[#154F54] mt-0.5">
                  Official Explorer Charter &bull; Fictional Collectible
                </p>
              </div>

              {/* Etched Tall Sailing Ship Crest */}
              <div className="flex-shrink-0 self-center md:self-auto mix-blend-multiply">
                <AncientShipIllustration className="w-48 sm:w-56 h-auto" />
              </div>
            </div>

            {/* Explorer Details Grid (Iron-Gall Ink Feel) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mix-blend-multiply">
              <div className="border-b border-[#7B5724]/25 pb-1.5">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#5C3D20]/85">
                  Bearer / Explorer Name
                </p>
                <p className="font-serif text-2xl font-bold text-[#1E1208] leading-snug">
                  {visa.displayName}
                </p>
              </div>

              <div className="border-b border-[#7B5724]/25 pb-1.5">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#5C3D20]/85">
                  Explorer Registry ID
                </p>
                <p className="font-mono text-base sm:text-lg font-semibold text-[#1E1208]">
                  {visa.explorerId}
                </p>
              </div>

              {visa.foundingNumber && (
                <div className="border-b border-[#7B5724]/25 pb-1.5">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#5C3D20]/85">
                    Founding Cohort Number
                  </p>
                  <p className="font-mono text-base sm:text-lg font-bold text-[#154F54]">
                    {visa.foundingNumber}
                  </p>
                </div>
              )}

              <div className="border-b border-[#7B5724]/25 pb-1.5">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#5C3D20]/85">
                  Charter Serial
                </p>
                <p className="font-mono text-sm font-semibold text-[#1E1208]">
                  {visa.visaSerial}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#5C3D20]/85">
                  Port of Arrival
                </p>
                <p className="font-serif text-lg font-bold text-[#154F54]">
                  {visa.arrivalPort}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#5C3D20]/85">
                  Date of Issue
                </p>
                <p className="font-serif text-lg font-bold text-[#1E1208]">
                  {visa.issuedOnDisplay}
                </p>
              </div>
            </div>

            {/* Bottom Row: Harbourmaster Signature, Ink Stamp, 3D Wax Seal & QR Code */}
            <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-[#7B5724]/50">
              <div className="flex flex-wrap items-center gap-4">
                {/* Harbourmaster Signature Block */}
                <div className="mix-blend-multiply pr-2">
                  <p className="font-serif italic text-lg text-[#241407]/90 border-b border-[#5C3D20]/45 px-2 pb-0.5">
                    Rilo &bull; Guild Harbourmaster
                  </p>
                  <p className="text-[9px] font-mono uppercase tracking-widest text-[#5C3D20]/80 mt-1">
                    Endorsed by Port Authority
                  </p>
                </div>

                {/* Weathered Harbour Customs Ink Stamp */}
                <div className="-rotate-3 mix-blend-multiply inline-flex items-center gap-2 px-3 py-1.5 rounded border-2 border-[#8B2424]/80 text-[#8B2424] font-mono text-[11px] font-bold tracking-wider shadow-[inset_0_0_0_1px_rgba(139,36,36,0.35)]">
                  <Anchor className="w-3.5 h-3.5" />
                  <span>
                    {isPreview ? 'DAWNREACH HARBOUR • PREVIEW' : 'DAWNREACH HARBOUR • ARRIVED'}
                  </span>
                </div>

                {/* Realistic 3D Crimson Wax Seal */}
                <div
                  aria-hidden="true"
                  className="relative w-16 h-16 rounded-full flex items-center justify-center shadow-[0_6px_14px_rgba(32,12,4,0.55),inset_0_2px_4px_rgba(255,180,180,0.28),inset_0_-4px_8px_rgba(45,6,6,0.75)]"
                  style={{
                    background:
                      'radial-gradient(circle at 32% 30%, #BD3B3B 0%, #871F1F 55%, #4A0D0D 100%)',
                  }}
                >
                  <div className="w-12 h-12 rounded-full border border-[#DEC083]/55 shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)] flex flex-col items-center justify-center text-[#F7ECD2] font-serif leading-tight">
                    <Anchor className="w-3.5 h-3.5 mb-0.5 opacity-90" />
                    <span className="text-[7px] font-bold tracking-widest">LORVIA</span>
                    <span className="text-[6px] uppercase tracking-wider opacity-85">
                      {isPreview ? 'Draft' : 'Sealed'}
                    </span>
                  </div>
                </div>
              </div>

              {qrDataUrl && (
                <div className="flex items-center gap-2.5 mix-blend-multiply">
                  <img
                    src={qrDataUrl}
                    alt={`QR code for ${visa.explorerId}`}
                    className="w-16 h-16 rounded border border-[#7B5724]/75 shadow-sm"
                  />
                  <span className="text-[10px] font-mono uppercase text-[#5C3D20]/90 max-w-[82px]">
                    Registry Seal
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="mt-3 text-[11px] font-mono text-center text-[#E4F6FA]/85 tracking-wider uppercase">
          A FICTIONAL COLLECTIBLE FOR THE KINGDOM OF LORVIA &bull; NOT A REAL TRAVEL DOCUMENT
        </p>
      </div>

      {!isPreview && (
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
      )}
    </div>
  );
};
