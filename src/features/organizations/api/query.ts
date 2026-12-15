import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MutationConfig, QueryConfigType } from '@/lib/react-query';
import { customQueryKey } from '@/shared/constants/query-keys';
import {
  organizationsService,
  organizationRecordsService,
  organizationAddressService,
  organizationDetailsService,
  organizationNotesService,
  organizationBankAccountService,
  organizationTransactionSeriesService,
  organizationsSubscriptionService,
} from './service';
import type { IGetOrganizationsFilter, IOrgRecordsFilter } from './types';

export function useGetOrganizations(
  filter?: IGetOrganizationsFilter,
  config?: QueryConfigType<typeof organizationsService.getAll>
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getAll, filter],
    queryFn: () => organizationsService.getAll(filter),
    ...config,
  });
}

export function useGetOrganizationById(
  id: string,
  config?: QueryConfigType<typeof organizationsService.getById>
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getById, id],
    queryFn: () => organizationsService.getById(id),
    enabled: !!id,
    ...config,
  });
}

/**
 * Everything on file about one organization. Always refetched on opening:
 * its parts (addresses, accounts, notes) are edited on other screens.
 */
export function useGetOrganizationDetails(
  id: string,
  config?: QueryConfigType<typeof organizationDetailsService.get>
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getDetails, id],
    queryFn: () => organizationDetailsService.get(id),
    enabled: !!id,
    staleTime: 0,
    ...config,
  });
}

export function useCreateOrganization(
  config?: MutationConfig<typeof organizationsService.create>
) {
  return useMutation({
    mutationFn: organizationsService.create,
    meta: {
      successMessage: 'Organization created successfully',
      invalidatesQuery: [customQueryKey.organizations.getAll],
    },
    ...config,
  });
}

export function useUpdateOrganization(
  config?: MutationConfig<typeof organizationsService.update>
) {
  return useMutation({
    mutationFn: organizationsService.update,
    meta: {
      successMessage: 'Organization updated successfully',
      invalidatesQuery: [customQueryKey.organizations.getAll],
    },
    ...config,
  });
}

/** Step 1 of deleting an organization: email the confirmation code. */
export function useRequestOrganizationDeletion(
  config?: MutationConfig<typeof organizationsService.requestDeletion>
) {
  return useMutation({
    mutationFn: organizationsService.requestDeletion,
    ...config,
  });
}

/**
 * Step 2: the irreversible delete. The organization disappears from every
 * cross-org view, so refresh those and drop its own cached queries.
 */
export function useConfirmOrganizationDeletion(
  config?: MutationConfig<typeof organizationsService.confirmDeletion>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: organizationsService.confirmDeletion,
    meta: { successMessage: 'Organization permanently deleted' },
    onSuccess: (_data, { id }) => {
      queryClient.removeQueries({
        queryKey: [customQueryKey.organizations.getById, id],
      });
      [
        customQueryKey.organizations.getAll,
        customQueryKey.subscriptions.getAll,
        customQueryKey.subscriptions.payments,
        customQueryKey.analytics.overview,
      ].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
    },
    ...config,
  });
}

/**
 * Invalidate both the list and any open detail query after a status/config
 * change so the header badge and the table row stay in sync.
 */
function useInvalidateOrganization() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({
      queryKey: [customQueryKey.organizations.getAll],
    });
    queryClient.invalidateQueries({
      queryKey: [customQueryKey.organizations.getById],
    });
  };
}

export function useActivateOrganization(
  config?: MutationConfig<typeof organizationsService.activate>
) {
  const invalidate = useInvalidateOrganization();
  return useMutation({
    mutationFn: organizationsService.activate,
    meta: { successMessage: 'Organization activated successfully' },
    onSuccess: invalidate,
    ...config,
  });
}

export function useDeactivateOrganization(
  config?: MutationConfig<typeof organizationsService.deactivate>
) {
  const invalidate = useInvalidateOrganization();
  return useMutation({
    mutationFn: organizationsService.deactivate,
    meta: { successMessage: 'Organization deactivated successfully' },
    onSuccess: invalidate,
    ...config,
  });
}

export function useUpdateOrganizationLogo(
  config?: MutationConfig<typeof organizationsService.updateLogo>
) {
  const invalidate = useInvalidateOrganization();
  return useMutation({
    mutationFn: organizationsService.updateLogo,
    meta: { successMessage: 'Logo updated successfully' },
    onSuccess: invalidate,
    ...config,
  });
}

export function useSeedOrganizationDefaults(
  config?: MutationConfig<typeof organizationsService.seedDefaults>
) {
  const invalidate = useInvalidateOrganization();
  return useMutation({
    mutationFn: organizationsService.seedDefaults,
    meta: { successMessage: 'Default configuration seeded successfully' },
    onSuccess: invalidate,
    ...config,
  });
}

/* ── Notes ─────────────────────────────────────────────────────────────── */

export function useGetOrganizationNotes(
  id: string,
  config?: QueryConfigType<typeof organizationNotesService.getAll>
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getNotes, id],
    queryFn: () => organizationNotesService.getAll(id),
    enabled: !!id,
    ...config,
  });
}

export function useCreateOrganizationNote(
  config?: MutationConfig<typeof organizationNotesService.create>
) {
  return useMutation({
    mutationFn: organizationNotesService.create,
    meta: {
      successMessage: 'Note added',
      invalidatesQuery: [customQueryKey.organizations.getNotes],
    },
    ...config,
  });
}

export function useUpdateOrganizationNote(
  config?: MutationConfig<typeof organizationNotesService.update>
) {
  return useMutation({
    mutationFn: organizationNotesService.update,
    meta: {
      successMessage: 'Note updated',
      invalidatesQuery: [customQueryKey.organizations.getNotes],
    },
    ...config,
  });
}

export function useDeleteOrganizationNote(
  config?: MutationConfig<typeof organizationNotesService.remove>
) {
  return useMutation({
    mutationFn: organizationNotesService.remove,
    meta: {
      successMessage: 'Note deleted',
      invalidatesQuery: [customQueryKey.organizations.getNotes],
    },
    ...config,
  });
}

/* ── Addresses ─────────────────────────────────────────────────────────── */

export function useGetOrganizationAddresses(
  id: string,
  config?: QueryConfigType<typeof organizationAddressService.getAll>
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getAddresses, id],
    queryFn: () => organizationAddressService.getAll(id),
    enabled: !!id,
    ...config,
  });
}

export function useCreateOrganizationAddress(
  config?: MutationConfig<typeof organizationAddressService.create>
) {
  return useMutation({
    mutationFn: organizationAddressService.create,
    meta: {
      successMessage: 'Address added successfully',
      invalidatesQuery: [customQueryKey.organizations.getAddresses],
    },
    ...config,
  });
}

export function useUpdateOrganizationAddress(
  config?: MutationConfig<typeof organizationAddressService.update>
) {
  return useMutation({
    mutationFn: organizationAddressService.update,
    meta: {
      successMessage: 'Address updated successfully',
      invalidatesQuery: [customQueryKey.organizations.getAddresses],
    },
    ...config,
  });
}

export function useDeleteOrganizationAddress(
  config?: MutationConfig<typeof organizationAddressService.remove>
) {
  return useMutation({
    mutationFn: organizationAddressService.remove,
    meta: {
      successMessage: 'Address removed successfully',
      invalidatesQuery: [customQueryKey.organizations.getAddresses],
    },
    ...config,
  });
}

export function useSetPrimaryOrganizationAddress(
  config?: MutationConfig<typeof organizationAddressService.setPrimary>
) {
  return useMutation({
    mutationFn: organizationAddressService.setPrimary,
    meta: {
      successMessage: 'Primary address updated',
      invalidatesQuery: [customQueryKey.organizations.getAddresses],
    },
    ...config,
  });
}

/* ── Bank accounts ─────────────────────────────────────────────────────── */

export function useGetOrganizationBankAccounts(
  id: string,
  config?: QueryConfigType<typeof organizationBankAccountService.getAll>
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getBankAccounts, id],
    queryFn: () => organizationBankAccountService.getAll(id),
    enabled: !!id,
    ...config,
  });
}

export function useCreateOrganizationBankAccount(
  config?: MutationConfig<typeof organizationBankAccountService.create>
) {
  return useMutation({
    mutationFn: organizationBankAccountService.create,
    meta: {
      successMessage: 'Bank account added successfully',
      invalidatesQuery: [customQueryKey.organizations.getBankAccounts],
    },
    ...config,
  });
}

export function useUpdateOrganizationBankAccount(
  config?: MutationConfig<typeof organizationBankAccountService.update>
) {
  return useMutation({
    mutationFn: organizationBankAccountService.update,
    meta: {
      successMessage: 'Bank account updated successfully',
      invalidatesQuery: [customQueryKey.organizations.getBankAccounts],
    },
    ...config,
  });
}

export function useDeleteOrganizationBankAccount(
  config?: MutationConfig<typeof organizationBankAccountService.remove>
) {
  return useMutation({
    mutationFn: organizationBankAccountService.remove,
    meta: {
      successMessage: 'Bank account removed successfully',
      invalidatesQuery: [customQueryKey.organizations.getBankAccounts],
    },
    ...config,
  });
}

export function useSetPrimaryOrganizationBankAccount(
  config?: MutationConfig<typeof organizationBankAccountService.setPrimary>
) {
  return useMutation({
    mutationFn: organizationBankAccountService.setPrimary,
    meta: {
      successMessage: 'Primary bank account updated',
      invalidatesQuery: [customQueryKey.organizations.getBankAccounts],
    },
    ...config,
  });
}

/* ── Transaction series ────────────────────────────────────────────────── */

export function useGetOrganizationTransactionSeries(
  id: string,
  config?: QueryConfigType<typeof organizationTransactionSeriesService.getAll>
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getTransactionSeries, id],
    queryFn: () => organizationTransactionSeriesService.getAll(id),
    enabled: !!id,
    ...config,
  });
}

export function useUpsertOrganizationTransactionSeries(
  config?: MutationConfig<typeof organizationTransactionSeriesService.upsert>
) {
  return useMutation({
    mutationFn: organizationTransactionSeriesService.upsert,
    meta: {
      successMessage: 'Transaction series saved successfully',
      invalidatesQuery: [customQueryKey.organizations.getTransactionSeries],
    },
    ...config,
  });
}

export function useDeleteOrganizationTransactionSeries(
  config?: MutationConfig<typeof organizationTransactionSeriesService.remove>
) {
  return useMutation({
    mutationFn: organizationTransactionSeriesService.remove,
    meta: {
      successMessage: 'Transaction series removed successfully',
      invalidatesQuery: [customQueryKey.organizations.getTransactionSeries],
    },
    ...config,
  });
}

/* ── Subscription & plans ──────────────────────────────────────────────── */

/** Per-org changes also show up in the billing page's list and ledger. */
function useInvalidateSubscription() {
  const queryClient = useQueryClient();
  return () =>
    [
      customQueryKey.subscriptions.getByOrg,
      customQueryKey.subscriptions.getAll,
      customQueryKey.subscriptions.payments,
      // A plan change can put agreed terms in or out of force.
      customQueryKey.subscriptions.entitlements,
      // A link paid, or one that a new plan makes impossible to pay.
      customQueryKey.subscriptions.payLinks,
    ].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
}

export function useGetPayLinks(
  id: string,
  config?: QueryConfigType<typeof organizationsSubscriptionService.getPayLinks>
) {
  return useQuery({
    queryKey: [customQueryKey.subscriptions.payLinks, id],
    queryFn: () => organizationsSubscriptionService.getPayLinks(id),
    enabled: !!id,
    ...config,
  });
}

export function useCreatePayLink(
  config?: MutationConfig<typeof organizationsSubscriptionService.createPayLink>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: organizationsSubscriptionService.createPayLink,
    meta: { successMessage: 'Payment link ready' },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [customQueryKey.subscriptions.payLinks],
      }),
    ...config,
  });
}

/** A payment confirmed here changes the plan, so refresh it all. */
export function useCheckPayLink(
  config?: MutationConfig<typeof organizationsSubscriptionService.checkPayLink>
) {
  const invalidate = useInvalidateSubscription();
  return useMutation({
    mutationFn: organizationsSubscriptionService.checkPayLink,
    onSuccess: invalidate,
    ...config,
  });
}

export function useCancelPayLink(
  config?: MutationConfig<typeof organizationsSubscriptionService.cancelPayLink>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: organizationsSubscriptionService.cancelPayLink,
    meta: { successMessage: 'Payment link cancelled' },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [customQueryKey.subscriptions.payLinks],
      }),
    ...config,
  });
}

export function useGetOrganizationSubscription(
  id: string,
  config?: QueryConfigType<
    typeof organizationsSubscriptionService.getSubscription
  >
) {
  return useQuery({
    queryKey: [customQueryKey.subscriptions.getByOrg, id],
    queryFn: () => organizationsSubscriptionService.getSubscription(id),
    enabled: !!id,
    ...config,
  });
}

export function useGetPlans(
  config?: QueryConfigType<typeof organizationsSubscriptionService.getPlans>
) {
  return useQuery({
    queryKey: [customQueryKey.plans.getAll],
    queryFn: () => organizationsSubscriptionService.getPlans(),
    ...config,
  });
}

export function useCreateManualSubscription(
  config?: MutationConfig<
    typeof organizationsSubscriptionService.createManualSubscription
  >
) {
  const invalidate = useInvalidateSubscription();
  return useMutation({
    mutationFn: organizationsSubscriptionService.createManualSubscription,
    meta: { successMessage: 'Payment recorded successfully' },
    onSuccess: invalidate,
    ...config,
  });
}

export function useCancelSubscription(
  config?: MutationConfig<
    typeof organizationsSubscriptionService.cancelSubscription
  >
) {
  const invalidate = useInvalidateSubscription();
  return useMutation({
    mutationFn: organizationsSubscriptionService.cancelSubscription,
    meta: { successMessage: 'Subscription cancelled' },
    onSuccess: invalidate,
    ...config,
  });
}

export function useReactivateSubscription(
  config?: MutationConfig<
    typeof organizationsSubscriptionService.reactivateCancelledSubscription
  >
) {
  const invalidate = useInvalidateSubscription();
  return useMutation({
    mutationFn:
      organizationsSubscriptionService.reactivateCancelledSubscription,
    meta: { successMessage: 'Subscription reactivated' },
    onSuccess: invalidate,
    ...config,
  });
}

export function useChangeSubscriptionPlan(
  config?: MutationConfig<typeof organizationsSubscriptionService.changePlan>
) {
  const invalidate = useInvalidateSubscription();
  return useMutation({
    mutationFn: organizationsSubscriptionService.changePlan,
    meta: { successMessage: 'Plan changed' },
    onSuccess: invalidate,
    ...config,
  });
}

export function useGetOrganizationEntitlements(
  id: string,
  config?: QueryConfigType<
    typeof organizationsSubscriptionService.getEntitlements
  >
) {
  return useQuery({
    queryKey: [customQueryKey.subscriptions.entitlements, id],
    queryFn: () => organizationsSubscriptionService.getEntitlements(id),
    enabled: !!id,
    ...config,
  });
}

export function useUpdateOrganizationEntitlements(
  config?: MutationConfig<
    typeof organizationsSubscriptionService.updateEntitlements
  >
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: organizationsSubscriptionService.updateEntitlements,
    meta: { successMessage: 'Terms saved' },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [customQueryKey.subscriptions.entitlements],
      }),
    ...config,
  });
}

export function useClearOrganizationEntitlements(
  config?: MutationConfig<
    typeof organizationsSubscriptionService.clearEntitlements
  >
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: organizationsSubscriptionService.clearEntitlements,
    meta: { successMessage: 'Terms removed' },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [customQueryKey.subscriptions.entitlements],
      }),
    ...config,
  });
}

/* ── One organization's records (back-office, cross-tenant endpoints) ───── */

export function useGetOrganizationInvoices(
  id: string,
  filter?: IOrgRecordsFilter,
  config?: QueryConfigType<typeof organizationRecordsService.getInvoices>
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getInvoices, id, filter],
    queryFn: () => organizationRecordsService.getInvoices(id, filter),
    enabled: !!id,
    ...config,
  });
}

export function useGetOrganizationPayments(
  id: string,
  filter?: IOrgRecordsFilter,
  config?: QueryConfigType<
    typeof organizationRecordsService.getPaymentsReceived
  >
) {
  return useQuery({
    queryKey: [customQueryKey.organizations.getPayments, id, filter],
    queryFn: () => organizationRecordsService.getPaymentsReceived(id, filter),
    enabled: !!id,
    ...config,
  });
}
