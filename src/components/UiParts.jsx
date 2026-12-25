import React from 'react';
import { initials, inr } from '../adminConfig.js';

export function Icon({ name }) {
  const glyphs = {
    grid: '▦',
    calendar: '▣',
    users: '♙',
    store: '▤',
    shield: '◇',
    wallet: '▱',
    scissors: '✂',
    badge: '✧',
    bell: '♧',
    key: '⌁',
    image: '▧',
    search: '⌕',
    download: '↓',
    chevron: '›',
    arrow: '↗',
    clock: '◷',
    filter: '≡',
    check: '✓',
    plus: '+',
  };
  return (
    <span className="icon-glyph" aria-hidden="true">
      {glyphs[name] || '•'}
    </span>
  );
}

export function StatusPill({ value = '' }) {
  const normalized = String(value).toLowerCase();
  let kind = 'neutral';
  if (
    ['verified', 'completed', 'active', 'on floor', 'read', 'paid', 'accepting', 'popular', 'id + selfie verified'].some((w) =>
      normalized.includes(w),
    )
  ) {
    kind = 'good';
  } else if (
    ['upcoming', 'pending', 'submitted', 'under review', 'unread', 'live', 'processing', 'draft'].some((w) =>
      normalized.includes(w),
    )
  ) {
    kind = 'waiting';
  } else if (
    ['cancelled', 'rejected', 'failed', 'inactive', 'off floor', 'incomplete', 'expired', 'paused', 'unverified'].some((w) =>
      normalized.includes(w),
    )
  ) {
    kind = 'bad';
  }
  return (
    <span className={'status-pill status-' + kind}>
      <i />
      {value}
    </span>
  );
}

export function Cell({ value, field, row }) {
  if (
    ['status', 'floor', 'verified', 'bookingState', 'popularLabel'].includes(field)
  ) {
    return <StatusPill value={value || '—'} />;
  }
  if (['name', 'customer', 'consumerName', 'merchantName'].includes(field)) {
    return (
      <div className="person-cell">
        <div className="avatar avatar-small avatar-lilac">{initials(value)}</div>
        <span>{value || '—'}</span>
      </div>
    );
  }
  if (['amount', 'price', 'monthlyPrice', 'annualPrice', 'savedThisMonth'].includes(field)) {
    return <span className="amount-cell">{value == null ? '—' : inr(value)}</span>;
  }
  if (field === 'rating') {
    return (
      <span className="rating-cell">
        <span>★</span> {value ?? '—'}
      </span>
    );
  }
  if (['message', 'roleDesignation', 'specialty', 'email', 'tagline', 'imageUrl'].includes(field)) {
    return <span className="muted-cell truncate-cell">{value || '—'}</span>;
  }
  if (
    ['time', 'expiresAt', 'createdAt', 'startsAt', 'endsAt'].includes(field)
  ) {
    return (
      <span className="time-cell">
        <Icon name="clock" />
        {value || '—'}
      </span>
    );
  }
  if (['studio', 'studioName', 'service', 'title', 'planName'].includes(field)) {
    return <strong className="plain-cell">{value || '—'}</strong>;
  }
  if (['bookingCount', 'studioCount', 'servicesCount', 'sortOrder'].includes(field)) {
    return <span className="count-cell">{value ?? 0}</span>;
  }
  return <span className="plain-cell">{value ?? row.id ?? '—'}</span>;
}
