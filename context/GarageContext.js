import React, { createContext, useContext, useMemo, useState } from 'react';

const initialAppointments = [
  {
    id: 'job-1042',
    customer: 'Arjun Mehta',
    phone: '+91 98765 43210',
    vehicle: 'Hyundai Creta',
    plate: 'KA 03 MN 4821',
    service: 'Periodic service · 30,000 km',
    time: '09:30 AM',
    status: 'In progress',
  },
  {
    id: 'job-1043',
    customer: 'Nisha Rao',
    phone: '+91 98450 21678',
    vehicle: 'Honda Activa 6G',
    plate: 'KA 05 JP 1084',
    service: 'Front brake inspection',
    time: '11:00 AM',
    status: 'Waiting',
  },
  {
    id: 'job-1044',
    customer: 'Dev Shah',
    phone: '+91 99002 55441',
    vehicle: 'Tata Nexon EV',
    plate: 'KA 51 EV 2210',
    service: 'Charging & battery check',
    time: '01:30 PM',
    status: 'Waiting',
  },
  {
    id: 'job-1045',
    customer: 'Priya Iyer',
    phone: '+91 98860 77332',
    vehicle: 'Maruti Baleno',
    plate: 'KA 04 AB 5702',
    service: 'Clutch replacement',
    time: '03:15 PM',
    status: 'Waiting',
  },
];

const initialRequests = [
  {
    id: 'request-2084',
    customer: 'Kavya Reddy',
    phone: '+91 98452 17042',
    vehicle: 'Royal Enfield Classic 350',
    plate: 'KA 03 HD 2904',
    issue: 'Engine is making a knocking sound',
    location: 'Indiranagar, Bengaluru',
    time: 'Today · 10:15 AM',
    preferredTime: 'Today, 02:30 PM',
    status: 'New',
  },
  {
    id: 'request-2083',
    customer: 'Rahul Nair',
    phone: '+91 99001 46118',
    vehicle: 'Toyota Innova Crysta',
    plate: 'KA 01 MH 7316',
    issue: 'Flat tyre and needs roadside assistance',
    location: 'Old Airport Road, Bengaluru',
    time: 'Today · 09:48 AM',
    preferredTime: 'Today, 12:00 PM',
    status: 'New',
  },
  {
    id: 'request-2082',
    customer: 'Sneha Kapoor',
    phone: '+91 98861 87209',
    vehicle: 'Mahindra XUV700',
    plate: 'KA 03 NC 6085',
    issue: 'AC not cooling; requests a workshop visit',
    location: 'Domlur, Bengaluru',
    time: 'Today · 08:55 AM',
    preferredTime: 'Today, 04:00 PM',
    status: 'Accepted',
  },
];

const initialParts = [
  { id: 'part-1', name: 'Oil filter · Hyundai / Kia', sku: 'OF-HK-204', stock: 3, minimum: 8, price: 420, supplier: 'Metro Auto Supply' },
  { id: 'part-2', name: 'Front brake pad set · Honda', sku: 'BP-HO-118', stock: 12, minimum: 5, price: 1850, supplier: 'Emecho Parts Hub' },
  { id: 'part-3', name: '10W-40 engine oil · 1L', sku: 'EO-1040-1L', stock: 5, minimum: 10, price: 590, supplier: 'Metro Auto Supply' },
  { id: 'part-4', name: 'Tubeless tyre repair kit', sku: 'TRK-009', stock: 18, minimum: 6, price: 275, supplier: 'Emecho Parts Hub' },
  { id: 'part-5', name: 'Cabin air filter · Tata', sku: 'AF-TA-077', stock: 2, minimum: 6, price: 680, supplier: 'Metro Auto Supply' },
];

const initialOrders = [
  {
    id: 'PO-1082',
    supplier: 'Metro Auto Supply',
    createdAt: 'Today · 08:40 AM',
    status: 'In transit',
    items: [{ id: 'part-3', name: '10W-40 engine oil · 1L', sku: 'EO-1040-1L', quantity: 12, price: 590 }],
  },
];

const GarageContext = createContext(null);

export function GarageProvider({ children }) {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [requests, setRequests] = useState(initialRequests);
  const [parts, setParts] = useState(initialParts);
  const [orders, setOrders] = useState(initialOrders);
  const [cart, setCart] = useState({});

  const acceptRequest = (requestId) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || request.status !== 'New') return;

    setRequests((current) =>
      current.map((item) => item.id === requestId ? { ...item, status: 'Accepted' } : item)
    );
    setAppointments((current) => [
      {
        id: `job-${request.id}`,
        customer: request.customer,
        phone: request.phone,
        vehicle: request.vehicle,
        plate: request.plate,
        service: request.issue,
        time: request.preferredTime.replace('Today, ', ''),
        status: 'Waiting',
      },
      ...current,
    ]);
  };

  const declineRequest = (requestId) => {
    setRequests((current) =>
      current.map((item) => item.id === requestId ? { ...item, status: 'Declined' } : item)
    );
  };

  const updateJobStatus = (jobId, status) => {
    setAppointments((current) =>
      current.map((item) => item.id === jobId ? { ...item, status } : item)
    );
  };

  const addAppointment = (appointment) => {
    setAppointments((current) => [
      { ...appointment, id: `job-${Date.now()}`, status: 'Waiting' },
      ...current,
    ]);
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

  const placeOrder = (supplier) => {
    const items = parts
      .filter((part) => cart[part.id])
      .map((part) => ({ ...part, quantity: cart[part.id] }));

    if (!items.length) return null;

    const orderNumber = 1083 + orders.length - 1;
    const order = {
      id: `PO-${orderNumber}`,
      supplier,
      createdAt: 'Just now',
      status: 'Awaiting confirmation',
      items,
    };
    setOrders((current) => [order, ...current]);
    setCart({});
    return order.id;
  };

  const receiveOrder = (orderId) => {
    const order = orders.find((item) => item.id === orderId);
    if (!order || order.status === 'Received') return;

    setOrders((current) =>
      current.map((item) => item.id === orderId ? { ...item, status: 'Received' } : item)
    );
    setParts((current) => current.map((part) => {
      const orderedItem = order.items.find((item) => item.id === part.id);
      return orderedItem ? { ...part, stock: part.stock + orderedItem.quantity } : part;
    }));
  };

  const value = useMemo(() => ({
    appointments,
    requests,
    parts,
    orders,
    cart,
    acceptRequest,
    declineRequest,
    updateJobStatus,
    addAppointment,
    setCartQuantity,
    placeOrder,
    receiveOrder,
  }), [appointments, requests, parts, orders, cart]);

  return <GarageContext.Provider value={value}>{children}</GarageContext.Provider>;
}

export function useGarage() {
  const context = useContext(GarageContext);
  if (!context) throw new Error('useGarage must be used inside GarageProvider');
  return context;
}
