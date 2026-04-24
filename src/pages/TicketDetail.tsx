import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { addReply, changeTicketStatus, generateReply, getTicketDetail, listAgents, reassignTicket } from '../api/agent';
import Alert from '../components/Alert';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuthStore } from '../stores/auth';
import { useTicketsStore } from '../stores/tickets';
import { Agent, Event as TicketEvent, Reply, TicketStatus } from '../types';

const TicketDetail: React.FC = () => {
  const { ticketId: ticketMongoId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useAuthStore();
  const {
    currentTicket,
    setCurrentTicket,
    timeline,
    setTimeline,
    detailLoading,
    setDetailLoading,
    replyLoading,
    setReplyLoading,
    statusChanging,
    setStatusChanging,
    error,
    setError,
  } = useTicketsStore();

  const [newReply, setNewReply] = useState('');
  const [generatingReply, setGeneratingReply] = useState(false);
  const [newStatus, setNewStatus] = useState<TicketStatus | ''>('');
  const [availableAgents, setAvailableAgents] = useState<Agent[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [reassignLoading, setReassignLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchTicketDetail = async () => {
      if (!ticketMongoId) return;
      setDetailLoading(true);
      setError('');

      try {
        const response = await getTicketDetail(ticketMongoId);
        if (response.success && response.data) {
          setCurrentTicket(response.data.ticket);
          setTimeline(response.data.timeline);
          setNewStatus(response.data.ticket.status);
        } else {
          setError(response.error?.message || 'Failed to load ticket');
        }
      } catch (err: any) {
        setError(err.response?.data?.error?.message || 'An error occurred');
      } finally {
        setDetailLoading(false);
      }
    };

    fetchTicketDetail();
  }, [ticketMongoId, setCurrentTicket, setDetailLoading, setError, setTimeline]);

  useEffect(() => {
    const fetchAgents = async () => {
      if (!isAdmin()) return;

      try {
        const response = await listAgents();
        if (response.success && response.data) {
          setAvailableAgents(response.data.agents);
        }
      } catch {
        // Keep the ticket page usable even if the agent list fails to load.
      }
    };

    fetchAgents();
  }, [isAdmin]);

  useEffect(() => {
    if (currentTicket?.assignedAgentId && typeof currentTicket.assignedAgentId !== 'string') {
      setSelectedAgentId(currentTicket.assignedAgentId._id);
      return;
    }

    setSelectedAgentId('');
  }, [currentTicket]);

  const handleStatusChange = async () => {
    if (!currentTicket || !newStatus) return;
    setStatusChanging(true);
    setError('');

    try {
      const response = await changeTicketStatus(currentTicket._id, newStatus as TicketStatus);
      if (response.success && response.data) {
        setCurrentTicket({
          ...response.data.ticket,
          assignedAgentId: currentTicket.assignedAgentId,
        });
        setSuccessMessage('Ticket status updated.');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.error?.message || 'Failed to update status');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'An error occurred');
    } finally {
      setStatusChanging(false);
    }
  };

  const handleAddReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentTicket || !newReply.trim()) return;
    setReplyLoading(true);
    setError('');

    try {
      const response = await addReply(currentTicket._id, newReply);
      if (response.success) {
        const detailResponse = await getTicketDetail(currentTicket._id);
        if (detailResponse.success && detailResponse.data) {
          setCurrentTicket(detailResponse.data.ticket);
          setTimeline(detailResponse.data.timeline);
        }
        setNewReply('');
        setSuccessMessage('Reply added.');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.error?.message || 'Failed to add reply');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'An error occurred');
    } finally {
      setReplyLoading(false);
    }
  };

  const handleGenerateReply = async () => {
    if (!currentTicket) return;
    setGeneratingReply(true);
    setError('');

    try {
      const response = await generateReply(currentTicket._id, newReply.trim() || undefined);
      if (response.success && response.data) {
        setNewReply(response.data.generatedReply);
        setSuccessMessage(
          newReply.trim()
            ? 'Draft polished with AI. Review before sending.'
            : 'Draft reply generated. Review before sending.'
        );
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.error?.message || 'Failed to generate reply draft');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to generate reply draft');
    } finally {
      setGeneratingReply(false);
    }
  };

  const handleReassign = async () => {
    if (!currentTicket || !selectedAgentId) return;

    setReassignLoading(true);
    setError('');

    try {
      const response = await reassignTicket(currentTicket._id, selectedAgentId);
      if (response.success && response.data) {
        const detailResponse = await getTicketDetail(currentTicket._id);
        if (detailResponse.success && detailResponse.data) {
          setCurrentTicket(detailResponse.data.ticket);
          setTimeline(detailResponse.data.timeline);
        }
        setSuccessMessage('Assigned agent updated.');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.error?.message || 'Failed to update assigned agent');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to update assigned agent');
    } finally {
      setReassignLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) {
      return 'Time unavailable';
    }

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
      return 'Time unavailable';
    }

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getReplyAuthorName = (reply: Reply) =>
    typeof reply.agentId === 'string' ? 'Support Agent' : reply.agentId?.name || 'Support Agent';

  const getAssignedAgentName = () =>
    currentTicket?.assignedAgentId && typeof currentTicket.assignedAgentId !== 'string'
      ? currentTicket.assignedAgentId.name
      : 'Unassigned';

  const canReassignTicket =
    isAdmin() && currentTicket?.status === TicketStatus.OPEN && availableAgents.length > 0;

  const getEventLabel = (event: TicketEvent) => {
    if (event.type === 'assigned') {
      const agentName = typeof event.data?.assignedAgentName === 'string' ? event.data.assignedAgentName : null;
      return agentName ? `Assigned to ${agentName}` : 'Ticket assigned';
    }

    if (event.type === 'reassigned') {
      return 'Ticket reassigned';
    }

    return event.type.replace(/_/g, ' ').toUpperCase();
  };

  const sortedTimeline = timeline
    ? [
        ...timeline.events.map((entry) => ({ itemType: 'event' as const, entry })),
        ...timeline.replies.map((entry) => ({ itemType: 'reply' as const, entry })),
      ].sort((a, b) => {
        const first = a.entry.createdAt ? new Date(a.entry.createdAt).getTime() : 0;
        const second = b.entry.createdAt ? new Date(b.entry.createdAt).getTime() : 0;
        return first - second;
      })
    : [];

  if (detailLoading) return <LoadingSpinner message="Loading ticket details..." />;

  if (!currentTicket) return <Alert type="error" message="Ticket not found" />;

  return (
    <div>
      <div className="mb-4">
        <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {successMessage && <Alert type="success" message={successMessage} onClose={() => setSuccessMessage('')} />}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-light p-4">
              <div className="mb-3">
                <h4 className="mb-2 fw-bold">{currentTicket.subject}</h4>
                <div className="d-flex gap-2">
                  <StatusBadge status={currentTicket.status} />
                  <PriorityBadge priority={currentTicket.priority} />
                </div>
              </div>
              <div className="row mt-3 text-muted small">
                <div className="col-md-3">
                  <strong>Ticket ID</strong>
                  <div>
                    <code>{currentTicket.ticketId}</code>
                  </div>
                </div>
                <div className="col-md-3">
                  <strong>Customer</strong>
                  <div>{currentTicket.customerName}</div>
                </div>
                <div className="col-md-3">
                  <strong>Email</strong>
                  <div>{currentTicket.customerEmail}</div>
                </div>
                <div className="col-md-3">
                  <strong>Created</strong>
                  <div>{formatDate(currentTicket.createdAt)}</div>
                </div>
                <div className="col-md-3 mt-3 mt-md-0">
                  <strong>Assigned Agent</strong>
                  <div>{getAssignedAgentName()}</div>
                </div>
              </div>
            </div>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">Ticket Description</h6>
              <p className="mb-0">{currentTicket.body}</p>
            </div>
          </div>

          <div className="card shadow-sm border-0">
            <div className="card-header bg-light p-4">
              <h6 className="mb-0 fw-bold">Timeline and Replies</h6>
            </div>
            <div className="card-body p-4">
              {sortedTimeline.length === 0 ? (
                <p className="text-muted text-center mb-0">No activity yet</p>
              ) : (
                <div className="timeline">
                  {sortedTimeline.map((item, index) => (
                    <div
                      key={index}
                      className="mb-4 pb-4"
                      style={{ borderBottom: index < sortedTimeline.length - 1 ? '1px solid #e9ecef' : 'none' }}
                    >
                      {item.itemType === 'event' ? (
                        <div>
                          <small className="text-muted">{formatDate((item.entry as TicketEvent).createdAt)}</small>
                          <p className="mb-0 small">
                            <strong>{getEventLabel(item.entry as TicketEvent)}</strong>
                          </p>
                        </div>
                      ) : (
                        <div>
                          <small className="text-muted">{formatDate((item.entry as Reply).createdAt)}</small>
                          <div className="p-3 bg-light rounded mt-2">
                            <strong>{getReplyAuthorName(item.entry as Reply)}</strong>
                            <p className="mb-0 mt-2">{(item.entry as Reply).body}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card shadow-sm border-0 mt-4">
            <div className="card-header bg-light p-4">
              <h6 className="mb-0 fw-bold">Add Reply</h6>
            </div>
            <form onSubmit={handleAddReply} className="card-body p-4">
              <div className="mb-3">
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Type your response here..."
                  value={newReply}
                  onChange={(e) => setNewReply(e.target.value)}
                  disabled={replyLoading || generatingReply}
                />
              </div>
              <div className="d-flex flex-column flex-md-row gap-2 align-items-start">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleGenerateReply}
                  disabled={replyLoading || generatingReply}
                >
                  {generatingReply
                    ? 'Generating...'
                    : newReply.trim()
                    ? 'Professionalize with AI'
                    : 'Generate draft'}
                </button>
                <button type="submit" className="btn btn-primary" disabled={replyLoading || generatingReply || !newReply.trim()}>
                  {replyLoading ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
              {generatingReply ? (
                <p className="mt-3 text-muted">
                  {newReply.trim()
                    ? 'Improving your draft with AI...'
                    : 'Generating an AI draft reply based on ticket details...'}
                </p>
              ) : null}
            </form>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-light p-4">
              <h6 className="mb-0 fw-bold">Change Status</h6>
            </div>
            <div className="card-body p-4">
              <select
                className="form-select mb-3"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as TicketStatus)}
                disabled={statusChanging}
              >
                <option value={TicketStatus.OPEN}>Open</option>
                <option value={TicketStatus.IN_PROGRESS}>In Progress</option>
                <option value={TicketStatus.RESOLVED}>Resolved</option>
                <option value={TicketStatus.CLOSED}>Closed</option>
              </select>
              <button
                className="btn btn-sm btn-outline-primary w-100"
                onClick={handleStatusChange}
                disabled={statusChanging || newStatus === currentTicket.status}
              >
                {statusChanging ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>

          {isAdmin() ? (
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-light p-4">
                <h6 className="mb-0 fw-bold">Assigned Agent</h6>
              </div>
              <div className="card-body p-4">
                <div className="mb-3">
                  <small className="text-muted d-block mb-2">Current assignment</small>
                  <p className="mb-0 fw-semibold">{getAssignedAgentName()}</p>
                </div>

                <div className="mb-3">
                  <label className="form-label">Update assigned agent</label>
                  <select
                    className="form-select"
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    disabled={!canReassignTicket || reassignLoading}
                  >
                    <option value="">Select an agent</option>
                    {availableAgents.map((agent) => (
                      <option key={agent._id} value={agent._id}>
                        {agent.name} ({agent.email})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  className="btn btn-sm btn-outline-primary w-100"
                  onClick={handleReassign}
                  disabled={
                    !canReassignTicket ||
                    reassignLoading ||
                    !selectedAgentId ||
                    selectedAgentId ===
                      (currentTicket?.assignedAgentId && typeof currentTicket.assignedAgentId !== 'string'
                        ? currentTicket.assignedAgentId._id
                        : '')
                  }
                >
                  {reassignLoading ? 'Updating...' : 'Update Assigned Agent'}
                </button>

                {!canReassignTicket ? (
                  <small className="text-muted d-block mt-2">
                    Only admins can change assignment, and only while the ticket is still open.
                  </small>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="card shadow-sm border-0">
            <div className="card-header bg-light p-4">
              <h6 className="mb-0 fw-bold">Info</h6>
            </div>
            <div className="card-body p-4">
              <div className="mb-3">
                <small className="text-muted d-block mb-1">Current Status</small>
                <div>
                  <StatusBadge status={currentTicket.status} />
                </div>
              </div>
              <div className="mb-3">
                <small className="text-muted d-block mb-1">Priority</small>
                <div>
                  <PriorityBadge priority={currentTicket.priority} />
                </div>
              </div>
              <div className="mb-3">
                <small className="text-muted d-block mb-1">Assigned Agent</small>
                <p className="mb-0">{getAssignedAgentName()}</p>
              </div>
              <div>
                <small className="text-muted d-block mb-1">Replies</small>
                <p className="mb-0">{timeline?.replies.length || 0}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
