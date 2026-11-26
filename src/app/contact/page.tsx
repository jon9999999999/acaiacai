'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import '../contact.css';

const VALID_SUBJECTS = ['general', 'franchise', 'wholesale', 'careers', 'feedback'];

const subjectLabels: Record<string, string> = {
  general: 'General Inquiry',
  franchise: 'Franchise',
  wholesale: 'Wholesale',
  careers: 'Careers',
  feedback: 'Feedback',
};

export default function ContactPage() {
  return (
    <div className="container contact-page">
      <div className="contact-layout">
        <div className="contact-info">
          <span className="tag">Connect</span>
          <h1 className="hero-title" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)', marginTop: '0.5rem', textTransform: 'none', transform: 'none' }}>Say Hello</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.2rem', lineHeight: 1.6, marginBottom: '2.2rem', maxWidth: '450px' }}>
            Whether you&apos;re looking to partner with us on wholesale Brazilian açaí distribution, explore franchise opportunities, apply for a store role, or just want to share your açaí story, we&apos;d love to hear from you.
          </p>

          <div style={{ marginBottom: '1.5rem' }}>
            <p className="tag">Direct</p>
            <p style={{ fontSize: '1.2rem' }}>theacaiclub.info@gmail.com</p>
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <p className="tag">Phone</p>
            <p style={{ fontSize: '1.2rem' }}>+355 69 5100 504</p>
          </div>
          <div>
            <p className="tag">Flagship Store</p>
            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
              Rruga Lidhja e Prizrenit, Tiranë 1016, Albania · Open Mon–Sun, 10:00–23:00
            </p>
          </div>
        </div>

        <Suspense fallback={null}>
          <ContactForm />
        </Suspense>
      </div>
    </div>
  );
}

function ContactForm() {
  const requested = useSearchParams().get('subject') || '';
  return <InquiryForm key={requested} initialSubject={VALID_SUBJECTS.includes(requested) ? requested : ''} />;
}

function InquiryForm({ initialSubject }: { initialSubject: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [subject, setSubject] = useState(initialSubject);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      const response = await fetch('https://formsubmit.co/ajax/theacaiclub.info@gmail.com', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(e.currentTarget),
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') throw new Error('Submission failed');
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="contact-form-container">
          {status !== 'done' ? (
              <form
                className="contact-form"
                onSubmit={handleSubmit}
                toolname="submit_contact_inquiry"
                tooldescription="Submit a general, wholesale, franchise, careers, or feedback inquiry to The Açaí Club"
              >
                <input type="hidden" name="_captcha" value="false" />
                <input type="text" name="_honey" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />

                <div className="input-group">
                  <input type="text" id="name" name="name" className="input-field" placeholder=" " required maxLength={100} pattern="[\p{L}\s\-']+" title="Only letters, spaces, hyphens, and apostrophes are allowed." />
                  <label htmlFor="name" className="input-label">Name</label>
                  <div className="input-focus-line"></div>
                </div>

                <div className="input-group">
                  <input type="email" id="email" name="email" className="input-field" placeholder=" " required maxLength={254} />
                  <label htmlFor="email" className="input-label">Email Address</label>
                  <div className="input-focus-line"></div>
                </div>

                <div className="input-group">
                  <select id="subject" name="subject" className="input-field" value={subject} onChange={e => setSubject(e.target.value)} required>
                    <option value="" disabled>Select a subject</option>
                    {Object.entries(subjectLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  <label htmlFor="subject" className="input-label">Subject</label>
                </div>

                <div className="input-group">
                  <textarea id="message" name="message" className="input-field" placeholder=" " required maxLength={2000}></textarea>
                  <label htmlFor="message" className="input-label">How can we help?</label>
                  <div className="input-focus-line"></div>
                </div>

                {status === 'error' && <p role="alert">Your message could not be sent. Please try again.</p>}
                <button disabled={status === 'sending'} type="submit" className="btn" style={{
                  width: '100%',
                  marginTop: '1.5rem',
                  padding: '1.2rem',
                  background: 'var(--color-linen)',
                  color: 'var(--color-dolphin)',
                  fontSize: '1rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}>
                  {status === 'sending' ? 'Sending…' : 'Send Message'}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17l9.2-9.2M17 17V7H7" />
                  </svg>
                </button>
              </form>
              ) : (
              <div role="status" className="success-message">
                <div className="success-icon">✓</div>
                <h2 style={{ marginBottom: '1rem', fontSize: '2rem' }}>Sent.</h2>
                <p style={{ color: 'var(--color-text-muted)', maxWidth: '280px' }}>
                  We&apos;ve received your message and will respond within 24 hours.
                </p>
                <a href={`https://wa.me/355695100504?text=${encodeURIComponent(`Hi, I just sent a "${subjectLabels[subject]}" inquiry through the website contact form.`)}`} target="_blank" rel="noopener noreferrer">Follow up on WhatsApp</a>
              </div>
          )}
    </div>
  );
}
