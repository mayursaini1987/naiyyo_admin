import React, { useEffect, useMemo, useState } from 'react';
import { getAdminRegistrationOtps } from '../api.js';
import { titleCase } from '../adminConfig.js';
import { Icon, StatusPill } from './UiParts.jsx';

function formatCountdown(seconds) {
  const total = Math.max(0, Number(seconds || 0));
  if (total <= 0) return 'Expired';
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s left` : `${secs}s left`;
}

export function RegistrationOtpsPage({
  token,
  data,
  error,
  loading,
  query,
  setQuery,
  onUpdateData,
  onSelect,
  onNotify,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [includePasswordReset, setIncludePasswordReset] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [tickNow, setTickNow] = useState(Date.now());
  const [loadedAt, setLoadedAt] = useState(Date.now());

  const items = Array.isArray(data?.items) ? data.items : [];
  const smtpConfigured = Boolean(data?.smtpConfigured);
  const mailDriver = data?.mailDriver || 'auto';

  const fetchLatest = async (purposeOverride = includePasswordReset ? 'all' : 'registration', silent = true) => {
    if (!token) return;
    setRefreshing(true);
    try {
      const next = await getAdminRegistrationOtps(token, {
        purpose: purposeOverride,
        limit: 200,
      });
      onUpdateData(next);
      setLoadedAt(Date.now());
      if (!silent) {
        onNotify('Registration OTP list refreshed.');
      }
    } catch (err) {
      if (!silent) {
        onNotify(err.message || 'Could not refresh registration OTPs.');
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoadedAt(Date.now());
  }, [data]);

  useEffect(() => {
    const timer = window.setInterval(() => setTickNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!autoRefresh || !token) return undefined;
    const poller = window.setInterval(() => {
      fetchLatest(includePasswordReset ? 'all' : 'registration', true);
    }, 10000);
    return () => window.clearInterval(poller);
  }, [autoRefresh, includePasswordReset, token]);

  const elapsedSinceLoad = Math.max(0, Math.floor((tickNow - loadedAt) / 1000));

  const enrichedItems = useMemo(() => {
    return items.map((item) => {
      const baseRemaining = Number(item.secondsRemaining || 0);
      const liveRemaining = item.status === 'active' ? Math.max(0, baseRemaining - elapsedSinceLoad) : 0;
      const liveStatus =
        item.status === 'consumed'
          ? 'consumed'
          : item.status === 'expired' || liveRemaining <= 0
            ? 'expired'
            : 'active';
      return {
        ...item,
        liveRemaining,
        liveStatus,
      };
    });
  }, [items, elapsedSinceLoad]);

  const filteredRows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const target = statusFilter.toLowerCase();
    return enrichedItems.filter((row) => {
      const matchesQuery =
        !needle ||
        String(row.destination || '').toLowerCase().includes(needle) ||
        String(row.code || '').toLowerCase().includes(needle) ||
        String(row.matchedAccounts || '').toLowerCase().includes(needle);
      if (!matchesQuery) return false;
      if (target === 'all') return true;
      if (target === 'email' || target === 'phone') return row.channel === target;
      return row.liveStatus === target;
    });
  }, [enrichedItems, query, statusFilter]);

  const activeCount = enrichedItems.filter((row) => row.liveStatus === 'active').length;

  const copyOtp = async (event, row) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(String(row.code || ''));
      setCopiedId(row.id);
      onNotify(`Copied OTP ${row.code} for ${row.destination}`);
      window.setTimeout(() => setCopiedId((prev) => (prev === row.id ? null : prev)), 2000);
    } catch {
      onNotify(`OTP for ${row.destination}: ${row.code}`);
    }
  };

  return (
    <>
      <div className="page-heading list-heading">
        <div>
          <div className="eyebrow">
            TEMPORARY SCREEN · NO SMTP <span className="eyebrow-line" />
          </div>
          <h1>
            Registration OTPs <span className="temp-badge">TEMP</span>
          </h1>
          <p>
            Share verification codes with users registering while SMTP email delivery is not configured.
          </p>
        </div>
        <div className="heading-actions">
          <button
            type="button"
            className={'button ' + (autoRefresh ? 'button-good' : 'button-light')}
            onClick={() => setAutoRefresh((v) => !v)}
          >
            <Icon name="clock" /> {autoRefresh ? 'Auto-refresh: ON (10s)' : 'Auto-refresh: OFF'}
          </button>
          <button
            type="button"
            className="button button-dark"
            onClick={() => fetchLatest(includePasswordReset ? 'all' : 'registration', false)}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing…' : 'Refresh OTPs'}
          </button>
        </div>
      </div>

      <div className={'scope-note temp-otp-banner ' + (smtpConfigured ? 'smtp-ready' : '')}>
        <Icon name="shield" />
        <div>
          {smtpConfigured ? (
            <>
              <strong>SMTP is now configured</strong> (<code>MAIL_DRIVER={mailDriver}</code>). Once email delivery is verified, this temporary OTP viewer can be removed.
            </>
          ) : (
            <>
              <strong>Temporary fallback active</strong> — SMTP is currently not configured (<code>MAIL_DRIVER={mailDriver}</code>). Registration OTPs are stored safely in the database so admins can view them here without exposing codes on public API responses.
            </>
          )}
        </div>
      </div>

      <div className="list-toolbar">
        <label className="table-search">
          <Icon name="search" />
          <input
            placeholder="Search email, phone, user name, or code..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>/</kbd>
        </label>
        <div className="toolbar-right">
          <label className="inline-toggle-pill">
            <input
              type="checkbox"
              checked={includePasswordReset}
              onChange={(event) => {
                const checked = event.target.checked;
                setIncludePasswordReset(checked);
                fetchLatest(checked ? 'all' : 'registration', true);
              }}
            />
            <span>Include password resets</span>
          </label>
          <div className="filter-select-wrap">
            <Icon name="filter" />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter registration OTPs"
            >
              {['All', 'Active', 'Email', 'Phone', 'Expired', 'Consumed'].map((opt) => (
                <option key={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <span className="result-count">
            {activeCount} active · {filteredRows.length} shown
          </span>
        </div>
      </div>

      <section className="panel records-panel">
        <div className="table-scroller">
          <table className="records-table">
            <thead>
              <tr>
                <th>DESTINATION</th>
                <th>OTP CODE</th>
                <th>ACCOUNT</th>
                <th>CHANNEL / PURPOSE</th>
                <th>EXPIRES IN</th>
                <th>REQUESTED</th>
                <th>STATUS</th>
                <th aria-label="Details" />
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr
                  className="clickable-row"
                  key={row.id}
                  onClick={() =>
                    onSelect({
                      ...row,
                      name: row.destination,
                      status: titleCase(row.liveStatus),
                    })
                  }
                >
                  <td>
                    <strong className="plain-cell">{row.destination}</strong>
                  </td>
                  <td>
                    <div className="otp-code-cell">
                      <span
                        className={
                          'otp-code-pill ' + (row.liveStatus === 'active' ? 'otp-code-active' : 'otp-code-inactive')
                        }
                      >
                        {row.code}
                      </span>
                      <button
                        type="button"
                        className="otp-copy-btn"
                        onClick={(e) => copyOtp(e, row)}
                        title="Copy OTP code"
                      >
                        {copiedId === row.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </td>
                  <td>
                    {row.isNewSignup ? (
                      <span className="signup-tag">New registration</span>
                    ) : (
                      <span className="muted-cell">{row.matchedAccounts}</span>
                    )}
                  </td>
                  <td>
                    <span className="plain-cell">
                      {titleCase(row.channel)} · {titleCase(row.purpose)}
                    </span>
                  </td>
                  <td>
                    <span className="time-cell">
                      <Icon name="clock" />
                      {row.liveStatus === 'active'
                        ? formatCountdown(row.liveRemaining)
                        : row.liveStatus === 'consumed'
                          ? 'Used'
                          : 'Expired'}
                    </span>
                  </td>
                  <td>
                    <span className="muted-cell">{row.createdAt}</span>
                  </td>
                  <td>
                    <StatusPill value={titleCase(row.liveStatus)} />
                  </td>
                  <td className="row-chevron">
                    <Icon name="chevron" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filteredRows.length && (
            <div className="empty-state">
              <div className="empty-symbol">
                <Icon name={error ? 'shield' : 'key'} />
              </div>
              <h3>
                {error
                  ? 'Could not load registration OTPs'
                  : loading || refreshing
                    ? 'Checking for registration OTPs'
                    : query
                      ? 'No matching OTP records'
                      : 'No registration OTP requests yet'}
              </h3>
              <p>
                {error ||
                  'When a user enters their email or phone number to register in the app, their verification code will appear here.'}
              </p>
            </div>
          )}
        </div>
        <div className="table-footer">
          <span>
            Showing <strong>{filteredRows.length}</strong> of <strong>{enrichedItems.length}</strong> OTP records
          </span>
          <span className="footer-note">GET /admin/registration-otps · temporary screen until SMTP is enabled</span>
        </div>
      </section>
    </>
  );
}
