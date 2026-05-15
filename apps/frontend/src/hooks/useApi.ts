import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { dashboardApi, manufacturersApi, enquiriesApi, industriesApi, categoriesApi, capabilitiesApi, notificationsApi, usersApi, quotesApi, messagesApi, ticketsApi, shipmentsApi, auditLogsApi, buyerProfileApi, adminUsersApi, supplierApi, logisticsApi, systemApi, analyticsApi, searchApi } from '@/lib/api';

export const useSearch = (q: string, location?: string) => useQuery({
  queryKey: ['search', q, location],
  queryFn: () => searchApi.search(q, location),
  enabled: q.length >= 2,
});

export const useSearchSuggestions = (q: string) => useQuery({
  queryKey: ['search-suggestions', q],
  queryFn: () => searchApi.getSuggestions(q),
  enabled: q.length >= 2,
  staleTime: 1000 * 60 * 5, // 5 mins cache
});

export const useDashboard = () => useQuery({ queryKey: ['dashboard'], queryFn: () => dashboardApi.get() });

export const useManufacturers = (p?: any) => useQuery({ queryKey: ['manufacturers', p], queryFn: () => manufacturersApi.getAll(p) });
export const useManufacturer = (id: string) => useQuery({ queryKey: ['manufacturer', id], queryFn: () => manufacturersApi.getOne(id), enabled: !!id });
export const useManufacturerStatusCounts = () => useQuery({ queryKey: ['mfg-counts'], queryFn: () => manufacturersApi.getStatusCounts() });

export const useApproveManufacturer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => manufacturersApi.approve(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['manufacturers'] }); qc.invalidateQueries({ queryKey: ['manufacturer'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); qc.invalidateQueries({ queryKey: ['mfg-counts'] }); },
  });
};

export const useRejectManufacturer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => manufacturersApi.reject(id, reason),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['manufacturers'] }); qc.invalidateQueries({ queryKey: ['manufacturer'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); qc.invalidateQueries({ queryKey: ['mfg-counts'] }); },
  });
};

export const useEnquiries = (p?: any) => useQuery({ queryKey: ['enquiries', p], queryFn: () => enquiriesApi.getAll(p) });
export const useEnquiry = (id: string) => useQuery({ queryKey: ['enquiry', id], queryFn: () => enquiriesApi.getOne(id), enabled: !!id });
export const useEnquiryStatusCounts = () => useQuery({ queryKey: ['enq-counts'], queryFn: () => enquiriesApi.getStatusCounts() });

// STEP 1: Hero form creates draft
export const useCreateDraftEnquiry = () => {
  return useMutation({ mutationFn: enquiriesApi.createDraft });
};

// STEP 2: Full form completes draft
export const useCompleteEnquiry = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => enquiriesApi.complete(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enquiries'] }),
  });
};

export const useUpdateEnquiryStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => enquiriesApi.updateStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['enquiries'] }); qc.invalidateQueries({ queryKey: ['enquiry'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); },
  });
};

export const useIndustries = () => useQuery({ queryKey: ['industries'], queryFn: () => industriesApi.getAll() });
export const useCreateIndustry = () => { const qc = useQueryClient(); return useMutation({ mutationFn: (name: string) => industriesApi.create(name), onSuccess: () => qc.invalidateQueries({ queryKey: ['industries'] }) }); };
export const useUpdateIndustry = () => { const qc = useQueryClient(); return useMutation({ mutationFn: ({ id, name }: { id: string; name: string }) => industriesApi.update(id, name), onSuccess: () => qc.invalidateQueries({ queryKey: ['industries'] }) }); };
export const useDeleteIndustry = () => { const qc = useQueryClient(); return useMutation({ mutationFn: (id: string) => industriesApi.remove(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['industries'] }) }); };

// Categories: only fetch when industryId is provided to avoid pre-population
export const useCategories = (industryId?: string) => useQuery({
  queryKey: ['categories', industryId],
  queryFn: () => categoriesApi.getAll(industryId),
  enabled: !!industryId, // KEY FIX: don't fetch until industry is selected
});
export const useAllCategories = () => useQuery({ queryKey: ['categories', 'all'], queryFn: () => categoriesApi.getAll() });
export const useCreateCategory = () => { const qc = useQueryClient(); return useMutation({ mutationFn: categoriesApi.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) }); };
export const useUpdateCategory = () => { const qc = useQueryClient(); return useMutation({ mutationFn: ({ id, data }: { id: string; data: any }) => categoriesApi.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) }); };
export const useDeleteCategory = () => { const qc = useQueryClient(); return useMutation({ mutationFn: (id: string) => categoriesApi.remove(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) }); };

// Capabilities: only fetch when categoryId is provided
export const useCapabilities = (categoryId?: string) => useQuery({
  queryKey: ['capabilities', categoryId],
  queryFn: () => capabilitiesApi.getAll(categoryId),
  enabled: !!categoryId, // KEY FIX: don't fetch until category is selected
});
export const useCreateCapability = () => { const qc = useQueryClient(); return useMutation({ mutationFn: capabilitiesApi.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['capabilities'] }) }); };
export const useUpdateCapability = () => { const qc = useQueryClient(); return useMutation({ mutationFn: ({ id, data }: { id: string; data: any }) => capabilitiesApi.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['capabilities'] }) }); };
export const useDeleteCapability = () => { const qc = useQueryClient(); return useMutation({ mutationFn: (id: string) => capabilitiesApi.remove(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['capabilities'] }) }); };

export const useUpdateProfile = () => useMutation({ mutationFn: usersApi.updateProfile });
export const useUpdatePassword = () => useMutation({ mutationFn: usersApi.updatePassword });

// Real notifications with polling
export const useNotifications = (enabled = true) => useQuery({
  queryKey: ['notifications'],
  queryFn: () => notificationsApi.getAll(),
  enabled,
  refetchInterval: 30000, // poll every 30s
});

export const useUnreadCount = (enabled = true) => useQuery({
  queryKey: ['notif-count'],
  queryFn: () => notificationsApi.getUnreadCount(),
  enabled,
  refetchInterval: 15000, // poll every 15s for bell icon
});

export const useMarkReadNotification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notifications'] }); qc.invalidateQueries({ queryKey: ['notif-count'] }); },
  });
};

export const useMarkAllRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notifications'] }); qc.invalidateQueries({ queryKey: ['notif-count'] }); },
  });
};

// Quotes
export const useQuotes = (p?: any) => useQuery({ queryKey: ['quotes', p], queryFn: () => quotesApi.getAll(p), enabled: !!p?.enquiryId || p?.enquiryId === undefined });
export const useCreateQuote = () => { const qc = useQueryClient(); return useMutation({ mutationFn: quotesApi.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['quotes'] }) }); };
export const useUpdateQuoteStatus = () => { const qc = useQueryClient(); return useMutation({ mutationFn: ({ id, status }: { id: string; status: string }) => quotesApi.updateStatus(id, status), onSuccess: () => qc.invalidateQueries({ queryKey: ['quotes'] }) }); };

// Messages
export const useConversations = () => useQuery({ queryKey: ['conversations'], queryFn: () => messagesApi.getConversations(), refetchInterval: 10000 });
export const useConversation = (id: string) => useQuery({ queryKey: ['conversation', id], queryFn: () => messagesApi.getConversation(id), enabled: !!id, refetchInterval: 5000 });
export const useMessages = (convId: string) => useQuery({ queryKey: ['messages', convId], queryFn: () => messagesApi.getMessages(convId), enabled: !!convId, refetchInterval: 3000 });
export const useCreateConversation = () => { const qc = useQueryClient(); return useMutation({ mutationFn: messagesApi.createConversation, onSuccess: () => qc.invalidateQueries({ queryKey: ['conversations'] }) }); };
export const useSendMessage = (convId: string) => { 
  const qc = useQueryClient(); 
  return useMutation({ 
    mutationFn: (data: { content: string; type?: string; metadata?: any }) => messagesApi.sendMessage(convId, data.content, data.type, data.metadata), 
    onSuccess: () => qc.invalidateQueries({ queryKey: ['messages', convId] }) 
  }); 
};
export const useHandleBusinessAction = (convId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ action, data }: { action: string; data?: any }) => messagesApi.handleAction(convId, action, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['conversation', convId] });
      qc.invalidateQueries({ queryKey: ['messages', convId] });
      qc.invalidateQueries({ queryKey: ['quotes'] });
      qc.invalidateQueries({ queryKey: ['enquiry'] });
    }
  });
};

// Tickets
export const useTickets = (p?: any) => useQuery({ queryKey: ['tickets', p], queryFn: () => ticketsApi.getAll(p) });
export const useTicket = (id: string) => useQuery({ queryKey: ['ticket', id], queryFn: () => ticketsApi.getOne(id), enabled: !!id });
export const useCreateTicket = () => { const qc = useQueryClient(); return useMutation({ mutationFn: ticketsApi.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['tickets'] }) }); };
export const useUpdateTicketStatus = () => { const qc = useQueryClient(); return useMutation({ mutationFn: ({ id, status }: { id: string; status: string }) => ticketsApi.updateStatus(id, status), onSuccess: () => { qc.invalidateQueries({ queryKey: ['tickets'] }); qc.invalidateQueries({ queryKey: ['ticket'] }); } }); };
export const useRespondToTicket = (id: string) => { const qc = useQueryClient(); return useMutation({ mutationFn: (message: string) => ticketsApi.respond(id, message), onSuccess: () => qc.invalidateQueries({ queryKey: ['ticket', id] }) }); };

// Shipments
export const useShipments = () => useQuery({ queryKey: ['shipments'], queryFn: () => shipmentsApi.getAll() });
export const useShipment = (id: string) => useQuery({ queryKey: ['shipment', id], queryFn: () => shipmentsApi.getOne(id), enabled: !!id });
export const useCreateShipment = () => { const qc = useQueryClient(); return useMutation({ mutationFn: shipmentsApi.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['shipments'] }) }); };

// Audit Logs
export const useAuditLogs = (p?: any) => useQuery({ queryKey: ['audit-logs', p], queryFn: () => auditLogsApi.getAll(p) });

// Buyer Profile
export const useBuyerProfile = () => useQuery({ queryKey: ['buyer-profile'], queryFn: () => buyerProfileApi.getProfile() });
export const useUpdateBuyerProfile = () => { const qc = useQueryClient(); return useMutation({ mutationFn: buyerProfileApi.updateProfile, onSuccess: () => qc.invalidateQueries({ queryKey: ['buyer-profile'] }) }); };
export const useBuyerNotifSettings = () => useQuery({ queryKey: ['buyer-notif-settings'], queryFn: () => buyerProfileApi.getNotifSettings() });
export const useUpdateBuyerNotifSettings = () => { const qc = useQueryClient(); return useMutation({ mutationFn: buyerProfileApi.updateNotifSettings, onSuccess: () => qc.invalidateQueries({ queryKey: ['buyer-notif-settings'] }) }); };

// ── Missing hooks needed by ported gullyhub2 pages ──────────────────────────

// Transport quotes (logistics)
export const useCreateTransportQuote = (shipmentId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => shipmentsApi.createTransportQuote(shipmentId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shipment', shipmentId] }),
  });
};

export const useUpdateShipmentStatus = (shipmentId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { status: string; location?: string; notes?: string }) =>
      shipmentsApi.updateStatus(shipmentId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shipment', shipmentId] }),
  });
};

// Admin users
export const useUsers = (p?: any) => useQuery({ queryKey: ['users', p], queryFn: () => adminUsersApi.getAll(p) });
export const useToggleUserActive = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => adminUsersApi.toggleActive(id, isActive),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
};

// My manufacturer profile (uses /manufacturers/me endpoint - authenticated)
export const useMyManufacturerProfile = () => useQuery({
  queryKey: ['my-manufacturer-profile'],
  queryFn: () => manufacturersApi.getMyProfile(),
});

export const useUpdateMyManufacturerProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => manufacturersApi.updateMyProfile(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-manufacturer-profile'] }),
  });
};

// Book a shipment transport quote
export const useBookShipmentQuote = (shipmentId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (quoteId: string) => shipmentsApi.bookQuote(shipmentId, quoteId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shipment', shipmentId] }),
  });
};

// Logistics portal hooks (named for clarity)
export const useLogisticsDashboard = () => useQuery({ queryKey: ['logistics-dashboard'], queryFn: () => logisticsApi.dashboard(), retry: 1 });
export const useAvailableShipments = (page = 1) => useQuery({ queryKey: ['logistics-available', page], queryFn: () => logisticsApi.availableShipments(page) });
export const useMyLogisticsShipments = (page = 1) => useQuery({ queryKey: ['logistics-mine', page], queryFn: () => logisticsApi.myShipments(page) });
export const useSubmitLogisticsQuote = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ shipmentId, data }: { shipmentId: string; data: any }) => logisticsApi.submitQuote(shipmentId, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['logistics-available'] }); qc.invalidateQueries({ queryKey: ['logistics-mine'] }); },
  });
};
export const useUpdateTracking = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ shipmentId, data }: { shipmentId: string; data: any }) => logisticsApi.updateTracking(shipmentId, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['logistics-mine'] }); qc.invalidateQueries({ queryKey: ['logistics-available'] }); },
  });
};

export const useSystemHealth = () => useQuery({ 
  queryKey: ['system-health'], 
  queryFn: () => systemApi.getHealth(),
  refetchInterval: 5000, // Real-time polling every 5s
});

export const useCategoryPerformance = () => useQuery({
  queryKey: ['category-performance'],
  queryFn: () => analyticsApi.getCategoryPerformance(),
  refetchInterval: 60000, // Auto refresh every 60s as requested
});
