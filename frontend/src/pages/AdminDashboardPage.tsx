import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Ban,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileUp,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  RotateCw,
  Search,
  Shield,
  X,
  XCircle,
} from 'lucide-react';
import { ApiError, portfolioApi, setStoredAdminToken } from '../services/api';
import type {
  AdminContactMessage,
  AdminResumeRequestItem,
  AdminStats,
  AdminUser,
} from '../types';

type DashboardTab = 'requests' | 'contacts' | 'vault';

const LINK_STATUS_BADGE: Record<AdminResumeRequestItem['access_link_status'], string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REVOKED: 'bg-red-50 text-red-800 border-red-200',
  EXPIRED: 'bg-amber-50 text-amber-800 border-amber-200',
  NOT_ISSUED: 'bg-stone-100 text-stone-700 border-stone-200',
};

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [requests, setRequests] = useState<AdminResumeRequestItem[]>([]);
  const [contacts, setContacts] = useState<AdminContactMessage[]>([]);

  const [tab, setTab] = useState<DashboardTab>('requests');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Selected request for detail / event history / revocation / retry / re-issue modal
  const [selectedRequest, setSelectedRequest] = useState<AdminResumeRequestItem | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [ttlHours, setTtlHours] = useState(72);
  const [actionBusy, setActionBusy] = useState(false);

  // Vault upload
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const [me, statsRes, reqRes, contactsRes] = await Promise.all([
        portfolioApi.getAdminMe(),
        portfolioApi.getAdminStats(),
        portfolioApi.getAdminRequests(statusFilter, searchQuery),
        portfolioApi.getAdminContacts(),
      ]);
      setAdmin(me);
      setStats(statsRes);
      setRequests(reqRes.items);
      setContacts(contactsRes.items);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setStoredAdminToken(null);
        navigate('/admin/login', { replace: true });
        return;
      }
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Failed to load dashboard data.',
      });
    } finally {
      setLoading(false);
    }
  }, [navigate, statusFilter, searchQuery]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleLogout = async () => {
    try {
      await portfolioApi.adminLogout();
    } catch {
      // Ignore network issues on sign out
    }
    setStoredAdminToken(null);
    navigate('/admin/login', { replace: true });
  };

  const openInspect = (item: AdminResumeRequestItem) => {
    setSelectedRequest(item);
    setAdminNote(item.admin_note || '');
    setSendEmail(true);
    setTtlHours(72);
  };

  const handleReissue = async (item: AdminResumeRequestItem) => {
    setActionBusy(true);
    setBanner(null);
    try {
      const res = await portfolioApi.approveRequest(item.id, {
        admin_note: adminNote.trim() || undefined,
        send_email: sendEmail,
        ttl_hours: ttlHours,
      });
      setBanner({
        type: 'success',
        text: `${res.message} ${res.email_status_detail || ''}`.trim(),
      });
      setSelectedRequest(null);
      await loadDashboard();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Failed to issue resume access link.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async (item: AdminResumeRequestItem) => {
    setActionBusy(true);
    setBanner(null);
    try {
      const res = await portfolioApi.rejectRequest(item.id, {
        admin_note: adminNote.trim() || undefined,
        send_email: sendEmail,
      });
      setBanner({
        type: 'success',
        text: `${res.message} ${res.email_status_detail || ''}`.trim(),
      });
      setSelectedRequest(null);
      await loadDashboard();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Failed to reject request.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleRevoke = async (item: AdminResumeRequestItem) => {
    setActionBusy(true);
    setBanner(null);
    try {
      const res = await portfolioApi.revokeRequest(
        item.id,
        adminNote.trim() || 'Access revoked by administrator.'
      );
      setBanner({ type: 'success', text: res.message });
      setSelectedRequest(null);
      await loadDashboard();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Failed to revoke access.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleRetryEmails = async (item: AdminResumeRequestItem) => {
    setActionBusy(true);
    setBanner(null);
    try {
      const res = await portfolioApi.retryRequestEmails(item.id);
      setSelectedRequest(res.request);
      setBanner({ type: 'success', text: res.message });
      await loadDashboard();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Failed to retry email notifications.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleMarkContactRead = async (id: string) => {
    try {
      await portfolioApi.markContactRead(id);
      await loadDashboard();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Could not update message status.',
      });
    }
  };

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    setBanner(null);
    try {
      const res = await portfolioApi.uploadPrivateResume(file);
      setBanner({
        type: 'success',
        text: `${res.message} (${Math.round(res.bytes / 1024)} KB in ${res.storage_mode}).`,
      });
      await loadDashboard();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Resume upload failed.',
      });
    } finally {
      setUploadingPdf(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-ink flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-ivory/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl font-medium text-ink">Sakshi Gupta</span>
            <span className="px-2.5 py-0.5 rounded-full bg-lavender-tint text-accent-deep text-[10px] font-semibold uppercase tracking-[0.14em]">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {admin && <span className="hidden md:inline text-xs text-muted">{admin.email}</span>}
            <Link
              to="/"
              className="px-3.5 py-2 rounded-full border border-hairline bg-surface text-xs font-medium text-ink hover:border-ink transition-colors"
            >
              View Portfolio
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ink text-ivory text-xs font-medium hover:bg-accent-deep transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-8">
        {banner && (
          <div
            role="status"
            className={`p-4 rounded-xl border text-sm flex items-center justify-between gap-4 ${
              banner.type === 'success'
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <span>{banner.text}</span>
            <button type="button" onClick={() => setBanner(null)} aria-label="Dismiss notification">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Overview KPI Grid */}
        {stats && (
          <section
            aria-label="Dashboard Overview"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            <div className="bg-surface border border-hairline rounded-2xl p-4 sm:p-5 shadow-card">
              <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-light">
                Total Requests
              </p>
              <p className="mt-2 font-serif text-3xl font-medium text-ink">{stats.total_requests}</p>
              {stats.pending_requests > 0 && (
                <p className="mt-1 text-[11px] text-amber-700">{stats.pending_requests} pending</p>
              )}
            </div>

            <div className="bg-surface border border-hairline rounded-2xl p-4 sm:p-5 shadow-card">
              <p className="text-[10.5px] uppercase tracking-[0.14em] text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Active Links
              </p>
              <p className="mt-2 font-serif text-3xl font-medium text-ink">{stats.active_links}</p>
            </div>

            <div className="bg-surface border border-hairline rounded-2xl p-4 sm:p-5 shadow-card">
              <p className="text-[10.5px] uppercase tracking-[0.14em] text-red-700 flex items-center gap-1">
                <XCircle className="w-3.5 h-3.5" /> Revoked
              </p>
              <p className="mt-2 font-serif text-3xl font-medium text-ink">{stats.revoked_links}</p>
            </div>

            <div className="bg-surface border border-hairline rounded-2xl p-4 sm:p-5 shadow-card">
              <p className="text-[10.5px] uppercase tracking-[0.14em] text-amber-700 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Expired
              </p>
              <p className="mt-2 font-serif text-3xl font-medium text-ink">{stats.expired_links}</p>
            </div>

            <div className="bg-surface border border-hairline rounded-2xl p-4 sm:p-5 shadow-card">
              <p className="text-[10.5px] uppercase tracking-[0.14em] text-accent flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> Actual Views
              </p>
              <p className="mt-2 font-serif text-3xl font-medium text-ink">{stats.total_views}</p>
            </div>

            <div className="bg-surface border border-hairline rounded-2xl p-4 sm:p-5 shadow-card">
              <p className="text-[10.5px] uppercase tracking-[0.14em] text-accent-deep flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> Downloads
              </p>
              <p className="mt-2 font-serif text-3xl font-medium text-ink">
                {stats.total_downloads}
              </p>
            </div>
          </section>
        )}

        {/* Integration Status Bar & Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-hairline pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('requests')}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                tab === 'requests'
                  ? 'bg-ink text-ivory'
                  : 'bg-surface border border-hairline text-muted hover:text-ink'
              }`}
            >
              Resume Access Logs
            </button>
            <button
              type="button"
              onClick={() => setTab('contacts')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                tab === 'contacts'
                  ? 'bg-ink text-ivory'
                  : 'bg-surface border border-hairline text-muted hover:text-ink'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              Contact Inquiries ({stats?.total_contacts ?? contacts.length})
              {stats && stats.unread_contacts > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-accent text-ivory text-[10px]">
                  {stats.unread_contacts}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('vault')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                tab === 'vault'
                  ? 'bg-ink text-ivory'
                  : 'bg-surface border border-hairline text-muted hover:text-ink'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Private Resume Vault
            </button>
          </div>

          {stats && (
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted">
              <span>
                Storage:{' '}
                <strong className="text-ink">
                  {stats.storage_mode === 's3_private' ? 'Private S3' : 'Local Private Vault'}
                </strong>
              </span>
              <span>&middot;</span>
              <span>
                PDF:{' '}
                <strong className={stats.resume_available ? 'text-emerald-700' : 'text-red-700'}>
                  {stats.resume_available ? 'Ready' : 'Not Uploaded'}
                </strong>
              </span>
              <span>&middot;</span>
              <span>
                Resend:{' '}
                <strong className={stats.email_configured ? 'text-emerald-700' : 'text-amber-700'}>
                  {stats.email_configured
                    ? stats.sender_sandbox_mode
                      ? 'Active (Sandbox Sender)'
                      : 'Active'
                    : 'Not Configured'}
                </strong>
              </span>
              <span>&middot;</span>
              <span>
                Webhook:{' '}
                <strong className={stats.webhook_configured ? 'text-emerald-700' : 'text-muted'}>
                  {stats.webhook_configured ? 'Verified' : 'Optional'}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Tab 1: Resume Requests */}
        {tab === 'requests' && (
          <section className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full md:max-w-sm">
                <Search className="w-4 h-4 text-muted-light absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, company, ID..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-surface border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: 'ALL', label: 'All' },
                  { key: 'ACTIVE', label: 'Active' },
                  { key: 'REVOKED', label: 'Revoked' },
                  { key: 'EXPIRED', label: 'Expired' },
                  { key: 'PENDING', label: 'Pending' },
                ].map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setStatusFilter(st.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      statusFilter === st.key
                        ? 'bg-lavender-tint border-accent/40 text-accent-deep'
                        : 'bg-surface border-hairline text-muted hover:text-ink'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-surface border border-hairline rounded-2xl overflow-hidden shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-hairline bg-ivory-soft/60 text-[11px] uppercase tracking-[0.12em] text-muted">
                      <th className="py-3.5 px-4 font-medium">Visitor</th>
                      <th className="py-3.5 px-4 font-medium">Company &amp; Role</th>
                      <th className="py-3.5 px-4 font-medium">Purpose</th>
                      <th className="py-3.5 px-4 font-medium">Requested At</th>
                      <th className="py-3.5 px-4 font-medium">Link, Usage &amp; Emails</th>
                      <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline text-sm">
                    {requests.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-muted">
                          No resume requests match the current filter.
                        </td>
                      </tr>
                    ) : (
                      requests.map((item) => (
                        <tr key={item.id} className="hover:bg-ivory/50 transition-colors">
                          <td className="py-4 px-4 align-top">
                            <p className="font-medium text-ink">{item.full_name}</p>
                            <p className="text-xs text-muted">{item.email}</p>
                            <p className="mt-1 text-[11px] font-mono text-muted-light">
                              {item.request_code}
                            </p>
                          </td>
                          <td className="py-4 px-4 align-top">
                            <p className="text-ink-soft font-medium">{item.company}</p>
                            <p className="text-xs text-muted">{item.designation}</p>
                          </td>
                          <td className="py-4 px-4 align-top max-w-xs">
                            <p className="text-ink-soft line-clamp-2">{item.purpose}</p>
                          </td>
                          <td className="py-4 px-4 align-top whitespace-nowrap text-xs text-muted">
                            <span>{new Date(item.created_at).toLocaleDateString()}</span>
                            <span className="block text-[11px] text-muted-light">
                              {new Date(item.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </td>
                          <td className="py-4 px-4 align-top space-y-1">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${
                                LINK_STATUS_BADGE[item.access_link_status]
                              }`}
                            >
                              {item.access_link_status}
                            </span>
                            <p className="text-[11px] text-ink-soft">
                              {item.view_count} view(s) &middot; {item.download_count} download(s)
                            </p>
                            {item.last_accessed_at && (
                              <p className="text-[10.5px] text-muted-light">
                                Last access: {new Date(item.last_accessed_at).toLocaleString()}
                              </p>
                            )}
                            <p className="text-[10.5px] text-muted-light">
                              Emails: Visitor {item.visitor_email_sent ? '✓' : '✗'} &middot; Owner{' '}
                              {item.owner_email_sent ? '✓' : '✗'}
                            </p>
                          </td>
                          <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openInspect(item)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-hairline text-xs text-ink hover:border-ink transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Inspect
                              </button>
                              {item.access_link_status === 'ACTIVE' && (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => void handleRevoke(item)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-red-200 bg-red-50 text-red-800 text-xs hover:bg-red-100 disabled:opacity-60 transition-colors"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                  Revoke
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Tab 2: Contact Inquiries */}
        {tab === 'contacts' && (
          <section className="space-y-4">
            {contacts.length === 0 ? (
              <div className="bg-surface border border-hairline rounded-2xl p-10 text-center text-sm text-muted">
                No contact inquiries received yet.
              </div>
            ) : (
              contacts.map((msg) => (
                <article
                  key={msg.id}
                  className="bg-surface border border-hairline rounded-2xl p-6 shadow-card flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-lg font-medium text-ink">{msg.subject}</h3>
                      {!msg.is_read && (
                        <span className="px-2 py-0.5 rounded-full bg-lavender-tint text-accent-deep text-[10px] font-semibold uppercase">
                          Unread
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted flex flex-wrap items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-accent" />
                      <span className="font-medium text-ink">{msg.name}</span> &lt;{msg.email}&gt;
                      &middot; {new Date(msg.created_at).toLocaleString()}
                    </p>
                    <p className="pt-2 text-sm text-ink-soft whitespace-pre-wrap leading-relaxed">
                      {msg.message}
                    </p>
                    <p className="pt-1 text-[11px] text-muted-light">
                      Owner Email: {msg.owner_email_sent ? 'Delivered' : 'Not sent'} &middot; Visitor
                      Confirmation: {msg.visitor_email_sent ? 'Delivered' : 'Not sent'}
                    </p>
                  </div>
                  {!msg.is_read && (
                    <button
                      type="button"
                      onClick={() => void handleMarkContactRead(msg.id)}
                      className="shrink-0 px-4 py-2 rounded-full border border-hairline text-xs font-medium text-ink hover:border-ink transition-colors"
                    >
                      Mark Read
                    </button>
                  )}
                </article>
              ))
            )}
          </section>
        )}

        {/* Tab 3: Private Resume Vault */}
        {tab === 'vault' && (
          <section className="max-w-2xl bg-surface border border-hairline rounded-2xl p-6 sm:p-8 shadow-card space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-editorial text-accent font-medium">
                Private Storage
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-ink">
                Manage Private Resume PDF
              </h2>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Your resume is stored outside all public web directories. Visitors only receive expiring, revocable links after submitting their details.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-ivory-soft border border-hairline text-xs text-ink-soft space-y-1.5">
              <p>
                <strong>Active Storage Backend:</strong>{' '}
                {stats?.storage_mode === 's3_private'
                  ? 'Private S3-Compatible Object Storage'
                  : 'Local Private Backend Vault (non-public)'}
              </p>
              <p>
                <strong>Resume File Status:</strong>{' '}
                {stats?.resume_available
                  ? 'Uploaded and ready for authorized visitors'
                  : 'Missing — upload a PDF below'}
              </p>
            </div>

            <label className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.12em] uppercase hover:bg-accent-deep cursor-pointer transition-colors">
              {uploadingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
              {uploadingPdf ? 'Uploading PDF...' : 'Upload / Replace Resume PDF'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleResumeUpload}
                disabled={uploadingPdf}
                className="hidden"
              />
            </label>
          </section>
        )}
      </main>

      {/* Inspect / Event History / Retry / Revoke / Re-issue Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => !actionBusy && setSelectedRequest(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-ivory border border-hairline rounded-2xl shadow-editorial p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono text-accent">{selectedRequest.request_code}</p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-ink">
                  {selectedRequest.full_name}
                </h3>
                <p className="text-xs text-muted">
                  {selectedRequest.designation} at {selectedRequest.company}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !actionBusy && setSelectedRequest(null)}
                className="p-2 rounded-full border border-hairline bg-surface text-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-surface border border-hairline rounded-xl p-4 space-y-2 text-xs">
              <p>
                <span className="text-muted">Email:</span>{' '}
                <span className="font-medium text-ink">{selectedRequest.email}</span>
              </p>
              <p>
                <span className="text-muted">Purpose:</span>{' '}
                <span className="font-medium text-ink">{selectedRequest.purpose}</span>
              </p>
              <p>
                <span className="text-muted">Submitted:</span>{' '}
                <span className="font-medium text-ink">
                  {new Date(selectedRequest.created_at).toLocaleString()}
                </span>
              </p>
              <p>
                <span className="text-muted">Token Status:</span>{' '}
                <span className="font-medium text-ink">{selectedRequest.access_link_status}</span>
                {' · '}
                <span className="text-muted">
                  {selectedRequest.view_count} view(s), {selectedRequest.download_count} download(s)
                </span>
              </p>
              {selectedRequest.last_accessed_at && (
                <p>
                  <span className="text-muted">Last Accessed:</span>{' '}
                  <span className="font-medium text-ink">
                    {new Date(selectedRequest.last_accessed_at).toLocaleString()}
                  </span>
                </p>
              )}
              {selectedRequest.active_token_expires_at && (
                <p className="text-emerald-800">
                  Expires:{' '}
                  {new Date(selectedRequest.active_token_expires_at).toLocaleString()}
                </p>
              )}
              {selectedRequest.message && (
                <p className="pt-2 border-t border-hairline text-ink-soft whitespace-pre-wrap">
                  {selectedRequest.message}
                </p>
              )}
              <div className="pt-2 border-t border-hairline text-[11px] text-muted space-y-1">
                <p>
                  Visitor Email:{' '}
                  <strong className="text-ink">
                    {selectedRequest.visitor_email_sent ? 'Accepted by Resend' : 'Not Delivered'}
                  </strong>
                  {selectedRequest.visitor_email_status && ` — ${selectedRequest.visitor_email_status}`}
                </p>
                <p>
                  Owner Notification:{' '}
                  <strong className="text-ink">
                    {selectedRequest.owner_email_sent ? 'Accepted by Resend' : 'Not Delivered'}
                  </strong>
                  {selectedRequest.owner_email_status && ` — ${selectedRequest.owner_email_status}`}
                </p>
                {selectedRequest.webhook_delivery_status && (
                  <p>
                    Webhook Event:{' '}
                    <strong className="text-ink">{selectedRequest.webhook_delivery_status}</strong>
                  </p>
                )}
              </div>

              {(!selectedRequest.visitor_email_sent || !selectedRequest.owner_email_sent) && (
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handleRetryEmails(selectedRequest)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-lavender-tint text-accent-deep text-[11px] font-medium hover:bg-lavender-tint/80 disabled:opacity-60 transition-colors"
                  >
                    <RotateCw className="w-3 h-3" />
                    Retry Unsent Emails
                  </button>
                </div>
              )}
            </div>

            {/* Event History */}
            <div className="bg-surface border border-hairline rounded-xl p-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-accent font-semibold mb-2.5">
                Actual Access Event History
              </p>
              {selectedRequest.events.length === 0 ? (
                <p className="text-xs text-muted">
                  No view or download events recorded yet.
                </p>
              ) : (
                <ul className="space-y-2 text-xs max-h-40 overflow-y-auto">
                  {selectedRequest.events.map((ev) => (
                    <li
                      key={ev.id}
                      className="flex items-center justify-between gap-2 pb-1.5 border-b border-hairline/70 last:border-0 last:pb-0"
                    >
                      <div>
                        <span className="font-medium text-ink">{ev.event_type}</span>
                        {ev.ip_address && (
                          <span className="text-muted-light"> &middot; {ev.ip_address}</span>
                        )}
                      </div>
                      <span className="text-[11px] text-muted">
                        {new Date(ev.created_at).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="admin-note" className="block text-xs font-medium text-ink mb-1">
                  Optional Note / Revocation Reason
                </label>
                <textarea
                  id="admin-note"
                  rows={2}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Optional note for audit trail or re-issuance email..."
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-hairline text-xs text-ink focus:outline-none focus:border-accent resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <label className="inline-flex items-center gap-2 text-ink-soft cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendEmail}
                    onChange={(e) => setSendEmail(e.target.checked)}
                    className="rounded border-hairline text-accent focus:ring-accent"
                  />
                  Send email via Resend
                </label>

                <label className="inline-flex items-center gap-2 text-ink-soft">
                  <span>Link TTL (hrs):</span>
                  <input
                    type="number"
                    min={1}
                    max={720}
                    value={ttlHours}
                    onChange={(e) => setTtlHours(Number(e.target.value) || 72)}
                    className="w-20 px-2 py-1 rounded-md bg-surface border border-hairline text-xs text-ink"
                  />
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-end gap-3">
              {selectedRequest.access_link_status === 'ACTIVE' && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void handleRevoke(selectedRequest)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-red-200 bg-red-50 text-red-800 text-xs font-medium hover:bg-red-100 disabled:opacity-60 transition-colors"
                >
                  <Ban className="w-3.5 h-3.5" />
                  Revoke Access
                </button>
              )}

              {selectedRequest.status !== 'REJECTED' && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void handleReject(selectedRequest)}
                  className="px-4 py-2.5 rounded-full border border-hairline bg-surface text-ink text-xs font-medium hover:border-ink disabled:opacity-60 transition-colors"
                >
                  Reject &amp; Notify
                </button>
              )}

              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleReissue(selectedRequest)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-ink text-ivory text-xs font-medium hover:bg-accent-deep disabled:opacity-60 transition-colors"
              >
                {actionBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                Re-issue Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
