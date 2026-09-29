import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { publicApi } from './api/publicApi';
import { adminApi } from './api/adminApi';
import { authApi } from './api/authApi';
import { propertiesApi } from './api/propertiesApi';
import { clientsApi } from './api/clientsApi';
import { tenantsApi } from './api/tenantsApi';
import { usersApi } from './api/usersApi';
import { agenciesApi } from './api/agenciesApi';
import { serviceRequestsApi } from './api/serviceRequestsApi';
import { invoicesApi } from './api/invoicesApi';
import { leadsApi } from './api/leadsApi';
import { notificationsApi } from './api/notificationsApi';
import { paymentsApi } from './api/paymentsApi';
import { leasesApi } from './api/leasesApi';
import { documentsApi } from './api/documentsApi';
import { mandatesApi } from './api/mandatesApi';
import { activitiesApi } from './api/activitiesApi';
import { calendarApi } from './api/calendarApi';
import { subscriptionApi } from './api/subscriptionApi';

export const store = configureStore({
  reducer: {
    // Add the RTK Query API reducers
    [publicApi.reducerPath]: publicApi.reducer,
    [adminApi.reducerPath]: adminApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [propertiesApi.reducerPath]: propertiesApi.reducer,
    [clientsApi.reducerPath]: clientsApi.reducer,
    [tenantsApi.reducerPath]: tenantsApi.reducer,
    [usersApi.reducerPath]: usersApi.reducer,
    [agenciesApi.reducerPath]: agenciesApi.reducer,
    [serviceRequestsApi.reducerPath]: serviceRequestsApi.reducer,
    [invoicesApi.reducerPath]: invoicesApi.reducer,
    [leadsApi.reducerPath]: leadsApi.reducer,
    [notificationsApi.reducerPath]: notificationsApi.reducer,
    [paymentsApi.reducerPath]: paymentsApi.reducer,
    [leasesApi.reducerPath]: leasesApi.reducer,
    [documentsApi.reducerPath]: documentsApi.reducer,
    [mandatesApi.reducerPath]: mandatesApi.reducer,
    [activitiesApi.reducerPath]: activitiesApi.reducer,
    [calendarApi.reducerPath]: calendarApi.reducer,
    [subscriptionApi.reducerPath]: subscriptionApi.reducer,
  },
  // Add the RTK Query middleware
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      publicApi.middleware,
      adminApi.middleware,
      authApi.middleware,
      propertiesApi.middleware,
      clientsApi.middleware,
      tenantsApi.middleware,
      usersApi.middleware,
      agenciesApi.middleware,
      serviceRequestsApi.middleware,
      invoicesApi.middleware,
      leadsApi.middleware,
      notificationsApi.middleware,
      paymentsApi.middleware,
      leasesApi.middleware,
      documentsApi.middleware,
      mandatesApi.middleware,
      activitiesApi.middleware,
      calendarApi.middleware,
      subscriptionApi.middleware
    ),
});

// Enable refetchOnFocus and refetchOnReconnect behaviors
setupListeners(store.dispatch);

// Export types for TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
