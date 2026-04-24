import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listTickets } from '../api/agent';
import Alert from '../components/Alert';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuthStore } from '../stores/auth';
import { useTicketsStore } from '../stores/tickets';
import { Ticket, TicketPriority, TicketStatus } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    tickets,
    setTickets,
    listLoading,
    setListLoading,
    error,
    setError,
    currentPage,
    setCurrentPage,
    totalPages,
    setTotalPages,
    totalTickets,
    setTotalTickets,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    searchQuery,
    setSearchQuery,
  } = useTicketsStore();

  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, setCurrentPage]);

  useEffect(() => {
    const fetchTickets = async () => {
      setListLoading(true);
      setError('');

      try {
        const response = await listTickets({
          page: currentPage,
          limit: 10,
          status: statusFilter as TicketStatus | undefined,
          priority: priorityFilter as TicketPriority | undefined,
          search: debouncedSearch,
        });

        if (response.success && response.data) {
          setTickets(response.data.tickets);
          setTotalPages(response.data.pagination.pages);
          setTotalTickets(response.data.pagination.total);
        } else {
          setError(response.error?.message || 'Failed to load tickets');
        }
      } catch (err: any) {
        setError(err.response?.data?.error?.message || 'An error occurred');
      } finally {
        setListLoading(false);
      }
    };

    fetchTickets();
  }, [
    currentPage,
    statusFilter,
    priorityFilter,
    debouncedSearch,
    setTickets,
    setTotalPages,
    setTotalTickets,
    setListLoading,
    setError,
  ]);

  const handleRowClick = (ticketId: string) => {
    navigate(`/tickets/${ticketId}`);
  };

  const getAssignedAgentName = (ticket: Ticket) =>
    ticket.assignedAgentId && typeof ticket.assignedAgentId !== 'string'
      ? ticket.assignedAgentId.name
      : 'Unassigned';

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const openCount = tickets.filter((ticket) => ticket.status === TicketStatus.OPEN).length;
  const inProgressCount = tickets.filter((ticket) => ticket.status === TicketStatus.IN_PROGRESS).length;
  const resolvedCount = tickets.filter((ticket) => ticket.status === TicketStatus.RESOLVED).length;
  const urgentCount = tickets.filter((ticket) => ticket.priority === TicketPriority.URGENT).length;

  return (
    <div className="d-grid gap-4 gap-lg-5">
      <section className="dashboard-hero rounded-5 overflow-hidden">
        <div className="row g-4 align-items-center">
          <div className="col-xl-7">
            <p className="eyebrow">Operations Overview</p>
            <h1 className="display-6 fw-semibold text-white mb-3">Support Dashboard</h1>
            <p className="hero-copy mb-4">
              Welcome back, <strong>{user?.name}</strong>. Monitor ticket flow, focus the queue,
              and move customer issues forward from one clean internal workspace.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <span className="hero-chip text-capitalize">{user?.role}</span>
              <span className="hero-chip">{totalTickets} total tickets</span>
              <span className="hero-chip">{totalPages} pages available</span>
            </div>
          </div>

          <div className="col-xl-5">
            <div className="dashboard-focus-card rounded-5">
              <small>Current focus</small>
              <h2 className="h4 mb-3">Queue health at a glance</h2>
              <div className="dashboard-mini-stats">
                <div>
                  <span>Open</span>
                  <strong>{openCount}</strong>
                </div>
                <div>
                  <span>In progress</span>
                  <strong>{inProgressCount}</strong>
                </div>
                <div>
                  <span>Urgent</span>
                  <strong>{urgentCount}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="dashboard-stat-card h-100">
            <span>Total Tickets</span>
            <strong>{totalTickets}</strong>
            <small>Across the current filtered dataset</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="dashboard-stat-card h-100">
            <span>Open</span>
            <strong>{openCount}</strong>
            <small>Needs first action or follow-up</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="dashboard-stat-card h-100">
            <span>In Progress</span>
            <strong>{inProgressCount}</strong>
            <small>Already being handled by the team</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="dashboard-stat-card h-100">
            <span>Resolved</span>
            <strong>{resolvedCount}</strong>
            <small>Completed in the current view</small>
          </div>
        </div>
      </section>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <section className="card border-0 shadow-sm rounded-5 overflow-hidden portal-surface">
        <div className="card-body p-4 p-lg-5">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
            <div>
              <p className="eyebrow mb-2">Search and Filter</p>
              <h2 className="h3 mb-1">Refine the queue</h2>
              <p className="text-secondary mb-0">
                Search by issue text, then narrow by status or priority to find the next best action.
              </p>
            </div>
            <div className="dashboard-filter-summary">
              <span>{tickets.length} visible</span>
              <span className="text-capitalize">{statusFilter || 'all statuses'}</span>
              <span className="text-capitalize">{priorityFilter || 'all priorities'}</span>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-lg-5">
              <label className="form-label">Search</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Search subject, body, customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={listLoading}
              />
            </div>
            <div className="col-md-6 col-lg-3">
              <label className="form-label">Status</label>
              <select
                className="form-select form-select-lg"
                value={statusFilter || ''}
                onChange={(e) => {
                  setStatusFilter(e.target.value || null);
                  setCurrentPage(1);
                }}
                disabled={listLoading}
              >
                <option value="">All Statuses</option>
                <option value={TicketStatus.OPEN}>Open</option>
                <option value={TicketStatus.IN_PROGRESS}>In Progress</option>
                <option value={TicketStatus.RESOLVED}>Resolved</option>
                <option value={TicketStatus.CLOSED}>Closed</option>
              </select>
            </div>
            <div className="col-md-6 col-lg-3">
              <label className="form-label">Priority</label>
              <select
                className="form-select form-select-lg"
                value={priorityFilter || ''}
                onChange={(e) => {
                  setPriorityFilter(e.target.value || null);
                  setCurrentPage(1);
                }}
                disabled={listLoading}
              >
                <option value="">All Priorities</option>
                <option value={TicketPriority.LOW}>Low</option>
                <option value={TicketPriority.MEDIUM}>Medium</option>
                <option value={TicketPriority.HIGH}>High</option>
                <option value={TicketPriority.URGENT}>Urgent</option>
              </select>
            </div>
            <div className="col-lg-1 d-grid">
              <button
                type="button"
                className="btn btn-outline-dark btn-lg rounded-pill"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter(null);
                  setPriorityFilter(null);
                  setCurrentPage(1);
                }}
                disabled={listLoading || (!searchQuery && !statusFilter && !priorityFilter)}
                title="Clear filters"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      {listLoading && <LoadingSpinner message="Loading tickets..." />}

      {!listLoading && tickets.length === 0 && (
        <EmptyState icon="Inbox" title="No Tickets Found" message="No tickets match your current filters." />
      )}

      {!listLoading && tickets.length > 0 && (
        <section className="card border-0 shadow-sm rounded-5 overflow-hidden portal-surface">
          <div className="card-body p-0">
            <div className="dashboard-table-header px-4 px-lg-5 py-4">
              <div>
                <p className="eyebrow mb-2">Ticket Queue</p>
                <h2 className="h3 mb-1">Active tickets</h2>
                <p className="text-secondary mb-0">Select a row to open the full ticket workspace.</p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 dashboard-table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Subject</th>
                    <th>Customer</th>
                    <th>Assigned Agent</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket: Ticket) => (
                    <tr
                      key={ticket._id}
                      className="table-row-link"
                      onClick={() => handleRowClick(ticket._id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <code className="dashboard-code">{ticket.ticketId.slice(0, 8)}</code>
                      </td>
                      <td>
                        <div className="dashboard-subject">
                          <strong>{ticket.subject}</strong>
                          <small>
                            {ticket.body.slice(0, 72)}
                            {ticket.body.length > 72 ? '...' : ''}
                          </small>
                        </div>
                      </td>
                      <td>
                        <div className="dashboard-customer">
                          <strong>{ticket.customerName}</strong>
                          <small>{ticket.customerEmail}</small>
                        </div>
                      </td>
                      <td>
                        <div className="dashboard-customer">
                          <strong>{getAssignedAgentName(ticket)}</strong>
                          <small>
                            {ticket.assignedAgentId && typeof ticket.assignedAgentId !== 'string'
                              ? ticket.assignedAgentId.email
                              : 'Not assigned yet'}
                          </small>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td>
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td>{formatDate(ticket.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {!listLoading && tickets.length > 0 && totalPages > 1 && (
        <nav className="d-flex justify-content-center">
          <ul className="pagination dashboard-pagination">
            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
            </li>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                <button className="page-link" onClick={() => setCurrentPage(page)}>
                  {page}
                </button>
              </li>
            ))}
            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
};

export default Dashboard;
