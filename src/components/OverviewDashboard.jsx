import React from 'react';
import { inr, titleCase } from '../adminConfig.js';
import { Icon, StatusPill } from './UiParts.jsx';

export function OverviewDashboard({
  overview,
  records,
  errors,
  loading,
  period,
  onChangePeriod,
  onNavigate,
  onSelectBooking,
  onExport,
  query,
}) {
  const summary = overview?.summary || {};
  const bookings = records.Bookings || [];
  const needle = query.trim().toLowerCase();

  const recentSource =
    Array.isArray(overview?.recentBookings) && overview.recentBookings.length > 0
      ? overview.recentBookings.map((row) => ({
          ...row,
          code: row.bookingCode || row.id,
          customer: row.customerName || '—',
          studio: row.studioName || 'Platform studio',
          service: row.serviceName || '—',
          staff: row.barberName || '—',
          time: row.timeLabel || row.dateTimeLabel || row.timeSlot || row.dateLabel || '—',
          amount: row.totalAmount ?? row.price ?? 0,
          rawStatus: row.status || 'upcoming',
          status: titleCase(row.status || 'unknown'),
          payment: row.isPrepaid ? 'Prepaid' : 'Pay at studio',
        }))
      : bookings;

  const recentBookings = recentSource
    .filter((booking) => !needle || JSON.stringify(booking).toLowerCase().includes(needle))
    .slice(0, 5);

  const breakdown = overview?.bookingStatusBreakdown || {
    upcoming: bookings.filter((b) => b.rawStatus === 'upcoming').length,
    live: bookings.filter((b) => b.rawStatus === 'live').length,
    completed: bookings.filter((b) => b.rawStatus === 'completed').length,
    cancelled: bookings.filter((b) => b.rawStatus === 'cancelled').length,
  };

  const statusCounts = [
    { label: 'Upcoming', count: Number(breakdown.upcoming || 0), color: 'lime' },
    { label: 'Live', count: Number(breakdown.live || 0), color: 'blue' },
    { label: 'Completed', count: Number(breakdown.completed || 0), color: 'dark' },
    { label: 'Cancelled', count: Number(breakdown.cancelled || 0), color: 'rose' },
  ];
  const maxStatusCount = Math.max(1, ...statusCounts.map((item) => item.count));

  const series = Array.isArray(overview?.revenueSeries) ? overview.revenueSeries : [];
  const maxSeriesRevenue = Math.max(1, ...series.map((pt) => Number(pt.revenue || 0)));

  const today = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const totalStudios = Number(summary.totalStudios ?? (records.Studios || []).length);
  const verifiedStudios = Number(summary.verifiedStudios ?? 0);
  const totalUsers = Number(summary.totalConsumers ?? 0) + Number(summary.totalMerchants ?? 0);

  const cards = [
    {
      label: 'Gross booking value',
      value: summary.grossBookingValue == null ? '—' : inr(summary.grossBookingValue),
      delta: summary.averageTicket != null ? `Avg ticket ${inr(summary.averageTicket)}` : 'Non-cancelled total',
      icon: 'wallet',
      tint: 'mint',
    },
    {
      label: 'Total bookings',
      value: summary.totalBookings ?? bookings.length,
      delta: `${summary.liveBookings ?? 0} live · ${summary.upcomingBookings ?? 0} upcoming`,
      icon: 'calendar',
      tint: 'lavender',
    },
    {
      label: 'Studios & verification',
      value: `${verifiedStudios} / ${totalStudios}`,
      delta: `${summary.pendingVerifications ?? 0} pending review`,
      icon: 'shield',
      tint: 'peach',
    },
    {
      label: 'Users & memberships',
      value: totalUsers || (records.Consumers || []).length + (records.Merchants || []).length,
      delta: `${summary.totalConsumers ?? 0} consumers · ${summary.activeMemberships ?? 0} active plans`,
      icon: 'users',
      tint: 'blue',
    },
  ];

  const verQueue = Array.isArray(overview?.pendingVerificationQueue) ? overview.pendingVerificationQueue : [];
  const payoutQueue = Array.isArray(overview?.pendingPayoutQueue) ? overview.pendingPayoutQueue : [];

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            {today.toUpperCase()} <span className="eyebrow-line" />
          </div>
          <h1>
            Platform overview <span className="wave">✳</span>
          </h1>
          <p>Real-time platform metrics, verification queues, payouts, and operational directories.</p>
        </div>
        <div className="heading-actions">
          <div className="period-pills" role="group" aria-label="Revenue series period">
            {['daily', 'weekly', 'monthly'].map((p) => (
              <button
                key={p}
                type="button"
                className={'period-pill ' + (period === p ? 'active' : '')}
                onClick={() => onChangePeriod(p)}
              >
                {titleCase(p)}
              </button>
            ))}
          </div>
          <button className="button button-light" onClick={onExport}>
            <Icon name="download" /> Export bookings
          </button>
        </div>
      </div>

      <section className="metric-grid" aria-label="Live admin metrics">
        {cards.map((card) => (
          <article className="metric-card" key={card.label}>
            <div className="metric-top">
              <span>{card.label}</span>
              <span className={'metric-icon ' + card.tint}>
                <Icon name={card.icon} />
              </span>
            </div>
            <div className="metric-value">{card.value}</div>
            <div className="metric-foot">
              <span className="trend-tag">LIVE</span>
              <span>{card.delta}</span>
            </div>
          </article>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Booking volume & revenue ({titleCase(period)})</h2>
              <p>Aggregated directly from platform booking timestamps</p>
            </div>
            <button className="select-button" onClick={() => onNavigate('Bookings')}>
              Bookings <Icon name="chevron" />
            </button>
          </div>
          <div className="activity-total">
            <strong>{summary.totalBookings ?? bookings.length}</strong>
            <span>total bookings</span>
            <span className="activity-period">{titleCase(period)}</span>
          </div>

          {series.length > 0 ? (
            <div className="bar-chart" aria-label="Revenue series">
              {series.map((pt) => (
                <div className="bar-row bar-row-wide" key={pt.key}>
                  <span className="bar-label">{pt.label}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill lime"
                      style={{
                        width: (pt.revenue > 0 ? Math.max((pt.revenue / maxSeriesRevenue) * 100, 6) : 0) + '%',
                      }}
                    />
                  </div>
                  <span className="bar-count bar-count-wide">
                    {inr(pt.revenue)} ({pt.bookingsCount})
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="bar-chart" aria-label="Loaded booking status distribution">
              {statusCounts.map((item) => (
                <div className="bar-row" key={item.label}>
                  <span className="bar-label">{item.label}</span>
                  <div className="bar-track">
                    <div
                      className={'bar-fill ' + item.color}
                      style={{ width: (item.count ? Math.max((item.count / maxStatusCount) * 100, 5) : 0) + '%' }}
                    />
                  </div>
                  <span className="bar-count">{item.count}</span>
                </div>
              ))}
            </div>
          )}

          <div className="chart-legend">
            <span>
              <i className="legend-dot lime" />
              Status split: {statusCounts.map((s) => `${s.label} ${s.count}`).join(' · ')}
            </span>
          </div>
          {errors.overview && <div className="inline-api-error">{errors.overview}</div>}
        </section>

        <section className="panel partner-panel">
          <div className="panel-heading">
            <div>
              <h2>Platform health & queues</h2>
              <p>Verification, payouts, catalog, and security overview</p>
            </div>
            <Icon name="store" />
          </div>
          <div className="health-score">
            <div className="health-ring">
              <span>{totalStudios > 0 ? Math.round((verifiedStudios / totalStudios) * 100) + '%' : '—'}</span>
            </div>
            <div>
              <strong>
                {verifiedStudios} of {totalStudios} studios verified
              </strong>
              <p>
                {summary.acceptingBookingsStudios ?? 0} accepting bookings · {summary.onFloorStaff ?? 0}/
                {summary.totalStaff ?? 0} staff on floor
              </p>
            </div>
          </div>
          <div className="health-divider" />
          <div className="api-summary-row">
            <span>Pending payouts</span>
            <strong>
              {summary.pendingPayoutsCount ?? 0} ({inr(summary.pendingPayoutsAmount ?? 0)})
            </strong>
          </div>
          <div className="api-summary-row">
            <span>Active services</span>
            <strong>
              {summary.activeServices ?? 0} / {summary.totalServices ?? 0}
            </strong>
          </div>
          <div className="api-summary-row">
            <span>Unread admin alerts / Active OTPs</span>
            <strong>
              {summary.unreadAdminNotifications ?? 0} alerts · {summary.activeOtps ?? 0} OTPs
            </strong>
          </div>
          <div className="queue-links">
            <button type="button" className="button button-light small-btn" onClick={() => onNavigate('Verification')}>
              Review verification ({verQueue.length})
            </button>
            <button type="button" className="button button-light small-btn" onClick={() => onNavigate('Payouts')}>
              Review payouts ({payoutQueue.length})
            </button>
            {summary.smtpConfigured === false && (
              <button type="button" className="button button-good small-btn" onClick={() => onNavigate('Registration OTPs')}>
                Registration OTPs ({summary.activeOtps ?? 0} active)
              </button>
            )}
          </div>
        </section>

        <section className="panel bookings-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent bookings</h2>
              <p>Latest bookings across all studios (click any row to manage)</p>
            </div>
            <button className="text-link" onClick={() => onNavigate('Bookings')}>
              View all <Icon name="arrow" />
            </button>
          </div>
          <div className="table-scroller">
            <table>
              <thead>
                <tr>
                  <th>BOOKING</th>
                  <th>CONSUMER</th>
                  <th>SALON & SERVICE</th>
                  <th>APPOINTMENT</th>
                  <th>VALUE</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr className="clickable-row" key={booking.id} onClick={() => onSelectBooking(booking)}>
                    <td>
                      <span className="mono-code">{booking.code}</span>
                    </td>
                    <td>{booking.customer}</td>
                    <td>
                      <div className="stack-cell">
                        <strong>{booking.studio}</strong>
                        <span>{booking.service}</span>
                      </div>
                    </td>
                    <td>
                      <div className="stack-cell">
                        <strong>{booking.time}</strong>
                        <span>{booking.staff}</span>
                      </div>
                    </td>
                    <td className="amount-cell">{inr(booking.amount)}</td>
                    <td>
                      <StatusPill value={booking.status} />
                    </td>
                  </tr>
                ))}
                {recentBookings.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty-table-cell">
                      {loading ? 'Loading live bookings…' : 'No bookings were returned by the API.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Admin directories & queues</h2>
              <p>Jump directly to platform management modules</p>
            </div>
            <span className="insight-spark">✳</span>
          </div>
          <div className="insight-list">
            <button onClick={() => onNavigate('Studios')}>
              <span className="insight-icon mint">
                <Icon name="store" />
              </span>
              <span>
                <strong>{(records.Studios || []).length} studios</strong>
                <small>Manage salons, chairs, and availability</small>
              </span>
              <Icon name="chevron" />
            </button>
            <button onClick={() => onNavigate('Consumers')}>
              <span className="insight-icon lavender">
                <Icon name="users" />
              </span>
              <span>
                <strong>
                  {(records.Consumers || []).length} consumers · {(records.Merchants || []).length} merchants
                </strong>
                <small>Manage accounts and onboarding</small>
              </span>
              <Icon name="chevron" />
            </button>
            <button onClick={() => onNavigate('Verification')}>
              <span className="insight-icon peach">
                <Icon name="shield" />
              </span>
              <span>
                <strong>{verQueue.length} studios in verification queue</strong>
                <small>Inspect Indian compliance & KYC docs</small>
              </span>
              <Icon name="chevron" />
            </button>
            <button onClick={() => onNavigate('Notifications')}>
              <span className="insight-icon blue">
                <Icon name="bell" />
              </span>
              <span>
                <strong>{(records.Notifications || []).length} notifications</strong>
                <small>Broadcast or manage alerts</small>
              </span>
              <Icon name="chevron" />
            </button>
          </div>
        </section>
      </div>
      <div className="dashboard-footnote">
        <Icon name="clock" /> Live platform overview powered by <code>GET /admin/overview</code>.
      </div>
    </>
  );
}
