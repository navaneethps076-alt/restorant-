'use client';

import React, { useState } from 'react';

export function AboutClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      if (res.ok) {
        setStatus('sent');
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  return (
    <main className="flex-1 flex flex-col gap-xl max-w-[1200px] w-full mx-auto px-lg lg:px-xl py-xl">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
        <div className="lg:col-span-6 flex flex-col gap-md">
          <span className="font-label text-label-md text-warm-gold">OUR STORY</span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-forest-ground">
            Rooted in Craft &amp; Warm Hospitality
          </h1>
          <p className="font-body text-body-lg text-on-forest-muted text-pretty">
            Founded in Kochi, Luvko brings together single-estate Indian coffee roasts, French-laminated viennoiserie, and quick-service bistro plates in a serene emerald-and-brass lounge.
          </p>
        </div>
        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-forest-outline">
          <img
            src="/images/hero-lounge.png"
            alt="Luvko Artisanal Cafe Lounge"
            className="w-full h-72 object-cover"
          />
        </div>
      </section>

      <section aria-label="Location, contact, and opening hours" className="grid grid-cols-1 md:grid-cols-3 gap-md items-stretch">
        <article className="h-full flex flex-col gap-sm p-lg rounded-xl bg-forest-surface border border-forest-outline">
          <span className="material-symbols-outlined text-headline-md text-warm-gold" aria-hidden="true">
            location_on
          </span>
          <h2 className="font-title text-title-lg text-on-forest-surface">Location</h2>
          <p className="font-body text-body-md text-on-forest-muted">
            14th Cross, Panampilly Nagar, Ernakulam, Kochi 682036
          </p>
        </article>

        <article className="h-full flex flex-col gap-sm p-lg rounded-xl bg-forest-surface border border-forest-outline">
          <span className="material-symbols-outlined text-headline-md text-warm-gold" aria-hidden="true">
            call
          </span>
          <h2 className="font-title text-title-lg text-on-forest-surface">Contact</h2>
          <p className="font-body text-body-md text-on-forest-muted">
            +91 484 231 8840 · hello@luvko.cafe
          </p>
        </article>

        <article className="h-full flex flex-col gap-sm p-lg rounded-xl bg-forest-surface border border-forest-outline">
          <span className="material-symbols-outlined text-headline-md text-warm-gold" aria-hidden="true">
            schedule
          </span>
          <h2 className="font-title text-title-lg text-on-forest-surface">Opening Hours</h2>
          <p className="font-body text-body-md text-on-forest-muted">
            Monday – Sunday · 7:30 AM to 11:00 PM
          </p>
        </article>
      </section>

      {/* Contact / Table Reservation Inquiry */}
      <section className="rounded-xl bg-forest-surface border border-forest-outline p-lg lg:p-xl">
        <div className="flex flex-col gap-xs mb-lg">
          <span className="font-label text-label-md text-warm-gold">CONCIERGE</span>
          <h2 className="font-headline text-headline-md text-on-forest-surface">
            Table Reservations &amp; Private Tastings
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-md">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-forest-muted">Your Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ananya Menon"
              className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-forest-muted">Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ananya@example.com"
              className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
            />
          </label>
          <label className="md:col-span-2 flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-forest-muted">Message or Table Request</span>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Let us know your preferred time, party size, or catering request..."
              className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
            />
          </label>
          <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-md">
            <div>
              {status === 'sent' && (
                <span className="font-label text-label-md text-warm-gold">
                  Thank you — our concierge has received your note.
                </span>
              )}
              {status === 'error' && (
                <span className="font-label text-label-md text-dark-error">
                  Could not send your message. Please try again.
                </span>
              )}
            </div>
            <button
              type="submit"
              disabled={status === 'sending'}
              className="inline-flex items-center justify-center px-xl py-sm rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90 font-label text-label-lg"
            >
              {status === 'sending' ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
