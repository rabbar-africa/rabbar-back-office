import { axios } from '@/lib/axios';
import { type ApiResponse } from '@/shared/interface/api';
import type { IOrganization } from '@/shared/interface/common';
import type { IInvoiceResponse } from '@/shared/interface/invoice';
import type { IPaymentReceived } from '@/shared/interface/payment';
import type {
  IOrgAddress,
  IOrgBankAccount,
  CreateOrgAddressPayload,
  UpdateOrgAddressPayload,
  CreateOrgBankAccountPayload,
  IOrgTransactionSeries,
  UpsertOrgTransactionSeriesPayload,
  TxnSeriesModule,
} from '@/shared/interface/settings';
import { buildUrlWithQueryParams } from '@/utils/build-url-query';
import type {
  IOrganizationDetails,
  IOrganizationNote,
  CreateOrganizationPayload,
  UpdateOrganizationPayload,
  UpdateOrgBankAccountPayload,
  IGetOrganizationsFilter,
  IOrgRecordsFilter,
  IPlan,
  IOrganizationSubscription,
  CreateManualPaymentPayload,
  ChangePlanPayload,
  CreatePayLinkPayload,
  ICreatedPayLink,
  IPayLink,
  ConfirmOrganizationDeletionPayload,
  IOrganizationDeletionRequest,
  IOrganizationDeletionResult,
} from './types';
import type {
  IOrgEntitlements,
  UpdateOrgEntitlementsPayload,
} from '@/shared/interface/plan-entitlements';

const BASE_PATH = 'back-office/organizations';

export const organizationsService = {
  getAll: async (filter?: IGetOrganizationsFilter) => {
    const url = buildUrlWithQueryParams(BASE_PATH, filter);
    const response = await axios.get<ApiResponse<IOrganization[]>>(url);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await axios.get<ApiResponse<IOrganization>>(
      `${BASE_PATH}/${id}`
    );
    return response.data;
  },

  create: async (payload: CreateOrganizationPayload) => {
    const response = await axios.post<ApiResponse<IOrganization>>(
      BASE_PATH,
      payload
    );
    return response.data;
  },

  update: async ({
    id,
    ...payload
  }: UpdateOrganizationPayload & { id: string }) => {
    const response = await axios.patch<ApiResponse<IOrganization>>(
      `${BASE_PATH}/${id}`,
      payload
    );
    return response.data;
  },

  /**
   * Step 1 of permanently deleting an organization: emails a 6-digit code to
   * the requesting platform admin and returns what would be removed.
   */
  requestDeletion: async (id: string) => {
    const response = await axios.post<
      ApiResponse<IOrganizationDeletionRequest>
    >(`${BASE_PATH}/${id}/deletion-request`);
    return response.data;
  },

  /**
   * Step 2: HARD DELETE, irreversible. Needs the emailed code and the
   * organization's exact name.
   */
  confirmDeletion: async ({
    id,
    payload,
  }: {
    id: string;
    payload: ConfirmOrganizationDeletionPayload;
  }) => {
    const response = await axios.delete<
      ApiResponse<IOrganizationDeletionResult>
    >(`${BASE_PATH}/${id}`, { data: payload });
    return response.data;
  },

  activate: async (id: string) => {
    const response = await axios.patch<ApiResponse<IOrganization>>(
      `${BASE_PATH}/${id}/activate`
    );
    return response.data;
  },

  deactivate: async (id: string) => {
    const response = await axios.patch<ApiResponse<IOrganization>>(
      `${BASE_PATH}/${id}/deactivate`
    );
    return response.data;
  },

  updateLogo: async ({ id, file }: { id: string; file: File }) => {
    const formData = new FormData();
    formData.append('logo', file);
    const response = await axios.patch<ApiResponse<IOrganization>>(
      `${BASE_PATH}/${id}/logo`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  seedDefaults: async (id: string) => {
    const response = await axios.post<ApiResponse<IOrganization>>(
      `${BASE_PATH}/${id}/seed-defaults`
    );
    return response.data;
  },
};

export const organizationDetailsService = {
  /** The organization with every address, bank account and note, in one call. */
  get: async (id: string) => {
    const response = await axios.get<ApiResponse<IOrganizationDetails>>(
      `${BASE_PATH}/${id}/details`
    );
    return response.data;
  },
};

export const organizationNotesService = {
  getAll: async (id: string) => {
    const response = await axios.get<ApiResponse<IOrganizationNote[]>>(
      `${BASE_PATH}/${id}/notes`
    );
    return response.data;
  },

  create: async ({ id, note }: { id: string; note: string }) => {
    const response = await axios.post<ApiResponse<IOrganizationNote>>(
      `${BASE_PATH}/${id}/notes`,
      { note }
    );
    return response.data;
  },

  update: async ({
    id,
    noteId,
    note,
  }: {
    id: string;
    noteId: string;
    note: string;
  }) => {
    const response = await axios.patch<ApiResponse<IOrganizationNote>>(
      `${BASE_PATH}/${id}/notes/${noteId}`,
      { note }
    );
    return response.data;
  },

  remove: async ({ id, noteId }: { id: string; noteId: string }) => {
    const response = await axios.delete<ApiResponse<{ deleted: boolean }>>(
      `${BASE_PATH}/${id}/notes/${noteId}`
    );
    return response.data;
  },
};

export const organizationAddressService = {
  getAll: async (id: string) => {
    const response = await axios.get<ApiResponse<IOrgAddress[]>>(
      `${BASE_PATH}/${id}/addresses`
    );
    return response.data;
  },

  create: async ({
    id,
    payload,
  }: {
    id: string;
    payload: CreateOrgAddressPayload;
  }) => {
    const response = await axios.post<ApiResponse<IOrgAddress>>(
      `${BASE_PATH}/${id}/addresses`,
      payload
    );
    return response.data;
  },

  update: async ({
    id,
    addressId,
    payload,
  }: {
    id: string;
    addressId: string;
    payload: UpdateOrgAddressPayload;
  }) => {
    const response = await axios.patch<ApiResponse<IOrgAddress>>(
      `${BASE_PATH}/${id}/addresses/${addressId}`,
      payload
    );
    return response.data;
  },

  remove: async ({ id, addressId }: { id: string; addressId: string }) => {
    const response = await axios.delete<ApiResponse<null>>(
      `${BASE_PATH}/${id}/addresses/${addressId}`
    );
    return response.data;
  },

  setPrimary: async ({ id, addressId }: { id: string; addressId: string }) => {
    const response = await axios.patch<ApiResponse<IOrgAddress>>(
      `${BASE_PATH}/${id}/addresses/${addressId}/primary`
    );
    return response.data;
  },
};

export const organizationBankAccountService = {
  getAll: async (id: string) => {
    const response = await axios.get<ApiResponse<IOrgBankAccount[]>>(
      `${BASE_PATH}/${id}/bank-accounts`
    );
    return response.data;
  },

  create: async ({
    id,
    payload,
  }: {
    id: string;
    payload: CreateOrgBankAccountPayload;
  }) => {
    const response = await axios.post<ApiResponse<IOrgBankAccount>>(
      `${BASE_PATH}/${id}/bank-accounts`,
      payload
    );
    return response.data;
  },

  update: async ({
    id,
    accountId,
    payload,
  }: {
    id: string;
    accountId: string;
    payload: UpdateOrgBankAccountPayload;
  }) => {
    const response = await axios.patch<ApiResponse<IOrgBankAccount>>(
      `${BASE_PATH}/${id}/bank-accounts/${accountId}`,
      payload
    );
    return response.data;
  },

  remove: async ({ id, accountId }: { id: string; accountId: string }) => {
    const response = await axios.delete<ApiResponse<null>>(
      `${BASE_PATH}/${id}/bank-accounts/${accountId}`
    );
    return response.data;
  },

  setPrimary: async ({ id, accountId }: { id: string; accountId: string }) => {
    const response = await axios.patch<ApiResponse<IOrgBankAccount>>(
      `${BASE_PATH}/${id}/bank-accounts/${accountId}/primary`
    );
    return response.data;
  },
};

export const organizationTransactionSeriesService = {
  getAll: async (id: string) => {
    const response = await axios.get<ApiResponse<IOrgTransactionSeries[]>>(
      `${BASE_PATH}/${id}/transaction-series`
    );
    return response.data;
  },

  upsert: async ({
    id,
    module,
    payload,
  }: {
    id: string;
    module: TxnSeriesModule;
    payload: UpsertOrgTransactionSeriesPayload;
  }) => {
    const response = await axios.put<ApiResponse<IOrgTransactionSeries>>(
      `${BASE_PATH}/${id}/transaction-series/${module}`,
      payload
    );
    return response.data;
  },

  remove: async ({ id, module }: { id: string; module: TxnSeriesModule }) => {
    const response = await axios.delete<ApiResponse<null>>(
      `${BASE_PATH}/${id}/transaction-series/${module}`
    );
    return response.data;
  },
};

export const organizationsSubscriptionService = {
  getSubscription: async (id: string) => {
    const response = await axios.get<ApiResponse<IOrganizationSubscription>>(
      `back-office/subscriptions/${id}`
    );
    return response.data;
  },

  getPlans: async () => {
    const response = await axios.get<ApiResponse<IPlan[]>>('back-office/plans');
    return response.data;
  },

  cancelSubscription: async (id: string) => {
    const response = await axios.post<ApiResponse<IOrganizationSubscription>>(
      `back-office/subscriptions/${id}/cancel`
    );
    return response.data;
  },

  createManualSubscription: async (data: {
    id: string;
    payload: CreateManualPaymentPayload;
  }) => {
    const response = await axios.post<ApiResponse<IOrganizationSubscription>>(
      `back-office/subscriptions/${data.id}/payments`,
      data.payload
    );
    return response.data;
  },

  reactivateCancelledSubscription: async (id: string) => {
    const response = await axios.post<ApiResponse<IOrganizationSubscription>>(
      `back-office/subscriptions/${id}/reactivate`
    );
    return response.data;
  },

  /**
   * Switch the plan without recording a payment (a manual upgrade, or a
   * downgrade to Starter). Downgrading to Starter clears the paid period.
   */
  changePlan: async (data: { id: string; payload: ChangePlanPayload }) => {
    const response = await axios.patch<ApiResponse<IOrganizationSubscription>>(
      `back-office/subscriptions/${data.id}/plan`,
      data.payload
    );
    return response.data;
  },

  /**
   * A payment link for one plan, for a business that can't get through
   * checkout itself. Nothing is charged until they open it and pay.
   */
  createPayLink: async (data: {
    id: string;
    payload: CreatePayLinkPayload;
  }) => {
    const response = await axios.post<ApiResponse<ICreatedPayLink>>(
      `back-office/subscriptions/${data.id}/pay-links`,
      data.payload
    );
    return response.data;
  },

  /** The business's payment links, newest first, with each Paystack attempt. */
  getPayLinks: async (id: string) => {
    const response = await axios.get<ApiResponse<IPayLink[]>>(
      `back-office/subscriptions/${id}/pay-links`
    );
    return response.data;
  },

  /** "They say they've paid": ask Paystack about the link's payments. */
  checkPayLink: async (data: { id: string; linkId: string }) => {
    const response = await axios.post<
      ApiResponse<{ confirmed: number; link?: IPayLink }>
    >(`back-office/subscriptions/${data.id}/pay-links/${data.linkId}/check`);
    return response.data;
  },

  /** Stop a link working. A paid one can't be cancelled. */
  cancelPayLink: async (data: { id: string; linkId: string }) => {
    const response = await axios.delete<ApiResponse<IPayLink>>(
      `back-office/subscriptions/${data.id}/pay-links/${data.linkId}`
    );
    return response.data;
  },

  /** Terms agreed with this business, its plan, and what it can do now. */
  getEntitlements: async (id: string) => {
    const response = await axios.get<ApiResponse<IOrgEntitlements>>(
      `back-office/subscriptions/${id}/entitlements`
    );
    return response.data;
  },

  /** Only what changes; null puts one entry back to the plan's value. */
  updateEntitlements: async (data: {
    id: string;
    payload: UpdateOrgEntitlementsPayload;
  }) => {
    const response = await axios.patch<ApiResponse<IOrgEntitlements>>(
      `back-office/subscriptions/${data.id}/entitlements`,
      data.payload
    );
    return response.data;
  },

  /** Drop every term agreed with this business, and the note. */
  clearEntitlements: async (id: string) => {
    const response = await axios.delete<ApiResponse<IOrgEntitlements>>(
      `back-office/subscriptions/${id}/entitlements`
    );
    return response.data;
  },
};

/**
 * One organization's records, read through the back office's cross-tenant
 * endpoints.
 *
 * These must NOT go through the tenant-facing feature services (`/invoices`,
 * `/payments-received`, …): those take the organization from the caller's JWT
 * and ignore an `organizationId` query param entirely, so a platform admin —
 * who has no organizationId — gets every organization's records back
 * unfiltered. Only the `back-office/*` endpoints accept the organization
 * explicitly.
 *
 * Responses are list projections: a subset of each record's columns plus the
 * owning `organization`. Enough for the detail tabs; fetch the record itself
 * for anything more.
 */
export const organizationRecordsService = {
  getInvoices: async (id: string, filter?: IOrgRecordsFilter) => {
    const url = buildUrlWithQueryParams('back-office/invoices', {
      ...filter,
      organizationId: id,
    });
    const response = await axios.get<ApiResponse<IInvoiceResponse[]>>(url);
    return response.data;
  },

  getPaymentsReceived: async (id: string, filter?: IOrgRecordsFilter) => {
    const url = buildUrlWithQueryParams('back-office/payments-received', {
      ...filter,
      organizationId: id,
    });
    const response = await axios.get<ApiResponse<IPaymentReceived[]>>(url);
    return response.data;
  },
};
