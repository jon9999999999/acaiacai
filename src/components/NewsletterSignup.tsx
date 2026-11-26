'use client';

import { useState } from 'react';

export default function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || status === 'submitting') return;

    setStatus('submitting');

    try {
      const response = await fetch('https://formsubmit.co/ajax/theacaiclub.info@gmail.com', {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _subject: 'New Newsletter Signup',
          email,
        }),
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') throw new Error('Signup failed');
      setStatus('done');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'done') {
    return (
      <p role="status" className="newsletter-success">You&apos;re on the list — thanks for signing up.</p>
    );
  }

  return (
    <>
    <form className="newsletter-form" onSubmit={handleSubmit}>
      <input
        type="email"
        name="email"
        required
        placeholder="Your email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="newsletter-input"
        aria-label="Email address"
        suppressHydrationWarning
      />
      <button type="submit" className="newsletter-btn" disabled={status === 'submitting'} suppressHydrationWarning>
        {status === 'submitting' ? 'Joining…' : 'Join'}
      </button>
    </form>
    {status === 'error' && <p role="alert">Signup failed. Please try again.</p>}
    </>
  );
}
