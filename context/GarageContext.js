import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiRequest } from '../services/api';

const GarageContext = createContext(null);

function normalizeJob(item) {
  const statuses = {
    in_progress: 'In progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    waiting: 'Waiting',
    scheduled: 'Waiting',
  };
  return {
    ...item,
    customer: item.customerName || item.customer || 'Customer',
    time: item.time || 'TBD',
    status: statuses[item.status] || item.status || 'Waiting',
  };
}

function normalizeRequest(item) {
  const statuses = {
    new: 'New',
    accepted: 'Accepted',
    declined: 'Declined',
    quoted: 'Quoted',
    approved: 'Accepted',
    scheduled: 'Accepted',
    in_progress: 'In progress',
    parts_needed: 'In progress',
    awaiting_payment: 'Awaiting payment',
    completed: 'Completed',
    delivered: 'Completed',
    cancelled: 'Cancelled',
  };
  const preferred = [item.preferredDate, item.preferredTime].filter(Boolean).join(' · ');
  return {
    ...item,
    customer: item.customerName || item.customer || 'Customer',
    time: item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : item.time,
    preferredSlotTime: item.preferredTime,
    preferredTime: preferred || item.preferredTime || 'Time not set',
    status: statuses[item.status] || item.status || 'New',
  };
}

function normalizeOrder(order) {
  const statuses = {
    received: 'Received',
    awaiting_confirmation: 'Awaiting confirmation',
    in_transit: 'In transit',
    cancelled: 'Cancelled',
  };
  return {
    ...order,
    createdAt: order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : 'Just now',
    status: statuses[order.status] || order.status,
    items: (order.items || []).map((item) => ({
      id: item.partId || item.id,
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      price: item.price,
    })),
  };
}

export function GarageProvider({ children }) {
  const { token, user } = useAuth();
  const garageId = user.garageId;
  const [appointments, setAppointments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [parts, setParts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [garage, setGarage] = useState(null);
  const [resources, setResources] = useState({ technicians: [], bays: [] });
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState('');

  const callApi = (path, options) => apiRequest(path, token, options).catch((error) => {
    setSyncError(error.message);
    throw error;
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSyncError('');
    Promise.all([
      callApi('/api/state'),
      callApi(`/api/garages/${encodeURIComponent(garageId)}/resources`),
    ])
      .then(([data, resourceData]) => {
        if (!active) return;
        setAppointments((data.jobs || []).map(normalizeJob));
        setRequests((data.requests || []).map(normalizeRequest));
        setParts(data.parts || []);
        setOrders((data.orders || []).map(normalizeOrder));
        setNotifications((data.notifications || []).filter((item) => item.audience === 'garage'));
        setGarage((data.garages || [])[0] || null);
        setResources(resourceData);
      })
      .catch((error) => {
        if (active) setSyncError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, garageId]);

  const acceptRequest = (requestId, slot) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || request.status !== 'New') return Promise.resolve({ error: 'This request is no longer available to accept.' });

    return callApi(`/api/requests/${encodeURIComponent(requestId)}/accept`, {
      method: 'PATCH',
      body: { garageId, ...(slot || {}) },
    }).then(({ request: acceptedRequest, job }) => {
      setSyncError('');
      setRequests((current) => current.map((item) =>
        item.id === requestId ? normalizeRequest(acceptedRequest) : item
      ));
      setAppointments((current) => [
        normalizeJob(job),
        ...current.filter((item) => item.id !== job.id),
      ]);
      return { request: acceptedRequest, job };
    }).catch((error) => ({ error: error.message }));
  };

  const getAvailability = (date, durationMinutes = 60) => {
    const query = `date=${encodeURIComponent(date)}&durationMinutes=${encodeURIComponent(durationMinutes)}`;
    return callApi(`/api/availability?${query}`, {});
  };

  const declineRequest = (requestId) => {
    callApi(`/api/requests/${encodeURIComponent(requestId)}/decline`, {
      method: 'PATCH',
      body: { reason: 'Garage declined the request' },
    }).then((updated) => {
      setSyncError('');
      setRequests((current) => current.map((item) =>
        item.id === requestId ? normalizeRequest(updated) : item
      ));
    }).catch(() => {});
  };

  const updateJobStatus = (jobId, status) => {
    callApi(`/api/jobs/${encodeURIComponent(jobId)}/status`, {
      method: 'PATCH',
      body: { status: status.toLowerCase().replace(/ /g, '_') },
    }).then(async (updated) => {
      setSyncError('');
      setAppointments((current) => current.map((item) =>
        item.id === jobId ? normalizeJob(updated) : item
      ));
      if (updated.requestId) {
        const linkedRequest = await callApi(`/api/requests/${encodeURIComponent(updated.requestId)}`);
        setRequests((current) => current.map((item) =>
          item.id === linkedRequest.id ? normalizeRequest(linkedRequest) : item
        ));
      }
      if (['Completed', 'Cancelled'].includes(status)) {
        const freshParts = await callApi('/api/parts');
        setParts(freshParts || []);
      }
    }).catch(() => {});
  };

  const startRequestJob = (requestId) => {
    const job = appointments.find((item) => item.requestId === requestId);
    if (!job) {
      setSyncError('This request has no linked workshop job. Refresh the schedule before starting the repair.');
      return;
    }
    if (job.status !== 'Waiting') {
      setSyncError(`This repair cannot be started while its job is ${job.status.toLowerCase()}.`);
      return;
    }
    updateJobStatus(job.id, 'In progress');
  };

  const addAppointment = (appointment) => {
    return callApi('/api/jobs', {
      method: 'POST',
      body: {
        garageId,
        customerName: appointment.customer,
        phone: appointment.phone,
        vehicle: appointment.vehicle,
        plate: appointment.plate,
        service: appointment.service,
        date: appointment.date || new Date().toISOString().slice(0, 10),
        time: appointment.time,
        durationMinutes: appointment.durationMinutes,
      },
    }).then((created) => {
      setSyncError('');
      setAppointments((current) => [normalizeJob(created), ...current]);
      return created;
    });
  };

  const setCartQuantity = (partId, quantity) => {
    setCart((current) => {
      const next = { ...current };
      if (quantity <= 0) {
        delete next[partId];
      } else {
        next[partId] = quantity;
      }
      return next;
    });
  };

  const scanInventory = async (barcode, action, quantity) => {
    const result = await callApi('/api/inventory/scan', {
      method: 'POST',
      body: {
        barcode,
        action: action || 'lookup',
        quantity,
      },
    });
    setParts((current) => current.map((part) => part.id === result.part.id
      ? {
        ...part,
        stock: result.inventory.stock,
        reserved: result.inventory.reserved,
        available: result.inventory.available,
      }
      : part
    ));
    setSyncError('');
    return result;
  };

  const placeOrder = (supplier) => {
    const items = parts
      .filter((part) => cart[part.id])
      .map((part) => ({ ...part, quantity: cart[part.id] }));

    if (!items.length) return null;

    callApi('/api/orders', {
      method: 'POST',
      body: {
        garageId,
        supplier,
        items: items.map((item) => ({ partId: item.id, quantity: item.quantity })),
      },
    }).then((created) => {
      setSyncError('');
      setOrders((current) => [normalizeOrder(created), ...current]);
      setCart({});
    }).catch(() => {});
    return null;
  };

  const receiveOrder = (orderId) => {
    const order = orders.find((item) => item.id === orderId);
    if (!order || order.status === 'Received') return;

    callApi(`/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: { status: 'received' },
    }).then((updated) => {
      setSyncError('');
      setOrders((current) => current.map((item) =>
        item.id === orderId ? normalizeOrder(updated) : item
      ));
      setParts((current) => current.map((part) => {
        const orderedItem = order.items.find((item) => item.id === part.id);
        return orderedItem ? {
          ...part,
          stock: part.stock + orderedItem.quantity,
          available: (part.available == null ? part.stock : part.available) + orderedItem.quantity,
        } : part;
      }));
    }).catch(() => {});
  };

  const quoteRequest = (requestId) => {
    callApi(`/api/requests/${encodeURIComponent(requestId)}/quote`, {
      method: 'POST',
      body: {
        labour: 1200,
        tax: 0,
        discount: 0,
        items: [{ name: 'Inspection and diagnosis', quantity: 1, price: 800 }],
      },
    }).then((quote) => {
      setSyncError('');
      setRequests((current) => current.map((item) =>
        item.id === requestId ? { ...item, status: 'Quoted', quote } : item
      ));
    }).catch(() => {});
  };

  const invoiceRequest = (requestId) => {
    callApi(`/api/requests/${encodeURIComponent(requestId)}/invoice`, {
      method: 'POST',
      body: {},
    }).then((invoice) => {
      setSyncError('');
      setRequests((current) => current.map((item) =>
        item.id === requestId ? { ...item, status: 'Awaiting payment', invoice } : item
      ));
    }).catch(() => {});
  };

  const updateRequestStatus = (requestId, status, label) => {
    callApi(`/api/requests/${encodeURIComponent(requestId)}/status`, {
      method: 'PATCH',
      body: { status, label },
    }).then((updated) => {
      setSyncError('');
      setRequests((current) => current.map((item) =>
        item.id === requestId ? normalizeRequest(updated) : item
      ));
    }).catch(() => {});
  };

  const markNotificationRead = (notificationId) => {
    callApi(`/api/notifications/${encodeURIComponent(notificationId)}/read`, {
      method: 'PATCH',
      body: {},
    }).then((updated) => {
      setSyncError('');
      setNotifications((current) => current.map((item) =>
        item.id === notificationId ? updated : item
      ));
    }).catch(() => {});
  };

  const assignJobResources = (jobId, technicianId, bayId) => {
    callApi(`/api/jobs/${encodeURIComponent(jobId)}/resources`, {
      method: 'PATCH',
      body: { technicianId, bayId },
    }).then((updated) => {
      setSyncError('');
      setAppointments((current) => current.map((item) =>
        item.id === jobId ? normalizeJob(updated) : item
      ));
    }).catch(() => {});
  };

  const addJobPart = (jobId, partId, quantity) => {
    callApi(`/api/jobs/${encodeURIComponent(jobId)}/parts`, {
      method: 'POST',
      body: { partId, quantity },
    }).catch(() => {});
  };

  const markAllNotificationsRead = () => {
    callApi('/api/notifications/read-all?audience=garage', {
      method: 'PATCH',
    }).then(() => {
      setSyncError('');
      setNotifications((current) => current.map((item) => ({ ...item, read: true })));
    }).catch(() => {});
  };

  const value = useMemo(() => ({
    appointments,
    requests,
    parts,
    orders,
    cart,
    acceptRequest,
    getAvailability,
    declineRequest,
    updateJobStatus,
    addAppointment,
    setCartQuantity,
    scanInventory,
    placeOrder,
    receiveOrder,
    quoteRequest,
    invoiceRequest,
    updateRequestStatus,
    startRequestJob,
    notifications,
    resources,
    garage,
    loading,
    syncError,
    markNotificationRead,
    assignJobResources,
    addJobPart,
    markAllNotificationsRead,
  }), [appointments, requests, parts, orders, cart, notifications, resources, garage, loading, syncError, token, garageId]);

  return <GarageContext.Provider value={value}>{children}</GarageContext.Provider>;
}

export function useGarage() {
  const context = useContext(GarageContext);
  if (!context) throw new Error('useGarage must be used inside GarageProvider');
  return context;
}
