'use client';

import React, { useState } from 'react';
import { Mail, ShieldAlert, CheckCircle2, FileText } from 'lucide-react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import { LEGAL_CONFIG, UNIVERSE_NAME } from '@/config/site';
import type { GrievanceCaseRecord } from '@/lib/lorviaServer';

const GRIEVANCE_STAGES = [
  { step: 'Receive', desc: 'Member submits a complaint or privacy request.' },
  { step: 'Register', desc: 'Create a unique case reference and record the issue.' },
  { step: 'Investigate', desc: 'Assign the matter to an authorised responsible person.' },
  { step: 'Respond', desc: 'Communicate the findings and proposed resolution.' },
  { step: 'Escalate', desc: 'Provide further review or applicable statutory remedies.' },
  { step: 'Close', desc: 'Record the outcome and retain necessary evidence.' },
];

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('General Inquiry');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registeredCase, setRegisteredCase] = useState<GrievanceCaseRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/grievance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, category, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not register your request.');
      } else {
        setRegisteredCase(data.grievance as GrievanceCaseRecord);
        setName('');
        setEmail('');
        setDescription('');
      }
    } catch {
      setErrorMessage('Network error while submitting request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <CinematicNavbar />

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-lorvia-gold">
            Join the Adventure &bull; Support &amp; Grievance Redressal
          </p>
          <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-lorvia-parchment">
            Contact {UNIVERSE_NAME}
          </h1>
          <p className="text-sm sm:text-base text-lorvia-parchment/85">
            Submit general inquiries, privacy requests, or grievances. Corporate and Grievance
            Officer details below are draft placeholders pending verification before publication.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Corporate Placeholders & Grievance Stages */}
          <div className="lg:col-span-5 space-y-6">
            <div className="lorvia-card p-6 rounded-2xl space-y-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-lorvia-gold">
                <Mail className="w-4 h-4" />
                <h2 className="font-cinzel text-lg font-bold text-white">
                  Operator &amp; Contact Details (Draft)
                </h2>
              </div>
              <p>
                <span className="text-lorvia-parchment/65">Proposed Contact:</span>{' '}
                <span className="font-mono text-lorvia-stormlight">{LEGAL_CONFIG.contactEmail}</span>
              </p>
              <p>
                <span className="text-lorvia-parchment/65">Proposed Operator:</span>{' '}
                {LEGAL_CONFIG.operatorName}
              </p>
              <p>
                <span className="text-lorvia-parchment/65">Registered Office:</span>{' '}
                <span className="text-amber-200/90">{LEGAL_CONFIG.registeredOffice}</span>
              </p>
              <p>
                <span className="text-lorvia-parchment/65">Corporate ID:</span>{' '}
                <span className="text-amber-200/90">{LEGAL_CONFIG.corporateId}</span>
              </p>
              <p>
                <span className="text-lorvia-parchment/65">Grievance Officer:</span>{' '}
                <span className="text-amber-200/90">{LEGAL_CONFIG.grievanceOfficer}</span>
              </p>
            </div>

            <div className="lorvia-card p-6 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-lorvia-stormlight">
                <FileText className="w-4 h-4" />
                <h2 className="font-cinzel text-lg font-bold text-white">
                  Grievance Redressal Procedure
                </h2>
              </div>
              <ol className="space-y-3">
                {GRIEVANCE_STAGES.map((item, idx) => (
                  <li key={item.step} className="flex items-start gap-3 text-xs sm:text-sm">
                    <span className="w-6 h-6 rounded-full bg-lorvia-navyDeep border border-lorvia-gold/50 text-lorvia-gold font-mono text-xs flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-white">{item.step}</p>
                      <p className="text-lorvia-parchment/75">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Grievance / Contact Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-lorvia-navyDeep border border-lorvia-gold/30 shadow-abyss-depth">
            {registeredCase ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-lorvia-teal/30 border border-lorvia-stormlight/40 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-lorvia-gold flex-shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs sm:text-sm">
                    <p className="font-bold text-white">
                      Case Registered: <span className="font-mono text-lorvia-gold">{registeredCase.caseReference}</span>
                    </p>
                    <p className="text-lorvia-parchment/85">
                      Category: {registeredCase.category} &bull; Status: {registeredCase.status}
                    </p>
                    <p className="text-lorvia-parchment/75">{registeredCase.notice}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRegisteredCase(null)}
                  className="btn-cinematic-secondary"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2 text-lorvia-gold mb-2">
                  <ShieldAlert className="w-5 h-5" />
                  <h2 className="font-cinzel text-xl font-bold text-white">
                    Submit a Complaint, Privacy Request, or Inquiry
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      minLength={2}
                      placeholder="Full name"
                      className="w-full px-4 py-3 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/35 text-white text-sm focus:outline-none focus:border-lorvia-gold"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/35 text-white text-sm focus:outline-none focus:border-lorvia-gold"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-category" className="block text-xs font-semibold mb-1.5">
                    Category
                  </label>
                  <select
                    id="contact-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/35 text-white text-sm focus:outline-none focus:border-lorvia-gold"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Privacy Request">Privacy Request / Account Erasure</option>
                    <option value="Complaint">Complaint / Grievance</option>
                    <option value="Intellectual Property">Intellectual Property Notice</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-description" className="block text-xs font-semibold mb-1.5">
                    Details (minimum 15 characters)
                  </label>
                  <textarea
                    id="contact-description"
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    minLength={15}
                    maxLength={2000}
                    placeholder="Describe your inquiry, privacy request, or grievance..."
                    className="w-full px-4 py-3 rounded-lg bg-lorvia-navy border border-lorvia-gold/35 text-white text-sm focus:outline-none focus:border-lorvia-gold"
                  />
                </div>

                {errorMessage && (
                  <p role="alert" className="text-xs text-amber-300">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-cinematic-primary w-full disabled:opacity-60"
                >
                  {isSubmitting ? 'Registering Case...' : 'Receive & Register Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <CinematicFooter />
    </main>
  );
}
