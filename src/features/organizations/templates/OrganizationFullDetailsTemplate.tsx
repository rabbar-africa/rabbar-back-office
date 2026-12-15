import {
  Avatar,
  Badge,
  Box,
  Button,
  Center,
  Flex,
  Heading,
  Link as ChakraLink,
  SimpleGrid,
  Text,
} from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from '@/assets/custom';
import { RefreshButton } from '@/components/common/RefreshButton';
import SectionLoader from '@/components/common/SectionLoader';
import Status from '@/components/common/Status';
import { useBackToList } from '@/hooks/useBackToList';
import { customQueryKey } from '@/shared/constants/query-keys';
import { RouteConstants } from '@/shared/constants/routes';
import {
  subscriptionPaymentMethodLabel,
  subscriptionStatusLabel,
} from '@/shared/constants/subscription';
import { formatAmount } from '@/utils/format-number';
import { useGetOrganizationDetails } from '../api/query';
import type { IOrganizationDetails } from '../api/types';
import {
  DetailRows,
  DetailSection,
  DetailText,
  NothingOnFile,
} from '../components/details/DetailSection';
import {
  addressLines,
  expiryLabel,
  formatDay,
  formatDayTime,
  monthName,
  paymentTermsLabel,
  timeFormatLabel,
  websiteHref,
  yesNo,
} from '../data/details';

/** Everything on file about one organization, on one page. Read-only. */
export function OrganizationFullDetailsTemplate() {
  const { id = '' } = useParams<{ id: string }>();
  const goBack = useBackToList(
    RouteConstants.organizations.detail.generate({ id })
  );
  const { data, isPending, refetch } = useGetOrganizationDetails(id);
  const org = data?.data;

  if (isPending) return <SectionLoader />;

  return (
    <Flex direction="column" gap="1.5rem" pb="3rem">
      <Flex
        as="button"
        align="center"
        gap=".75rem"
        alignSelf="flex-start"
        cursor="pointer"
        onClick={goBack}
      >
        <ArrowLeft width="1.25rem" color="gray.500" />
        <Text fontSize=".875rem" color="gray.500">
          Back to Organization
        </Text>
      </Flex>

      {org ? (
        <>
          <Flex align="center" gap=".75rem" wrap="wrap">
            <Avatar.Root
              shape="rounded"
              size="lg"
              border="1px solid"
              borderColor="gray.75"
              bg="gray.50"
            >
              <Avatar.Fallback name={org.name} />
              <Avatar.Image src={org.logoUrl || ''} alt={`${org.name} logo`} />
            </Avatar.Root>
            <Heading fontSize="1.5rem" fontWeight="600">
              {org.name}
            </Heading>
            <Status name={org.isActive ? 'active' : 'inactive'} />
            <RefreshButton
              queryKeys={[[customQueryKey.organizations.getDetails, id]]}
              label="Reload details"
              ml="auto"
            />
          </Flex>

          <BusinessSection org={org} />
          <OwnerSection owner={org.owner} />
          <SubscriptionSection subscription={org.subscription} />
          <AddressesSection addresses={org.addresses} />
          <BankAccountsSection
            accounts={org.bankAccounts}
            currency={org.currency}
          />
          <SettingsSection org={org} />
          <NotesSection orgId={id} notes={org.notes} />
        </>
      ) : (
        <Center py="4rem" flexDirection="column" gap=".75rem">
          <Text textStyle="small-regular" color="gray.400">
            Could not load this organization's details.
          </Text>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </Center>
      )}
    </Flex>
  );
}

const emailLink = (email?: string | null) =>
  email ? (
    <ChakraLink variant="underline" href={`mailto:${email}`}>
      {email}
    </ChakraLink>
  ) : null;

function BusinessSection({ org }: { org: IOrganizationDetails }) {
  return (
    <DetailSection title="Business">
      <DetailRows
        rows={[
          { label: 'Name', value: org.name },
          { label: 'Email', value: emailLink(org.companyEmail) },
          { label: 'Phone', value: org.phone },
          { label: 'Second phone', value: org.phone2 },
          { label: 'Fax', value: org.fax },
          {
            label: 'Website',
            value: org.website && (
              <ChakraLink
                variant="underline"
                href={websiteHref(org.website)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {org.website}
              </ChakraLink>
            ),
          },
          { label: 'Industry', value: org.industry },
          { label: 'RC number', value: org.rcNumber },
          { label: 'Registration number', value: org.registrationNumber },
          { label: 'Tax ID', value: org.taxId },
          { label: 'Slug', value: org.slug },
          { label: 'Users', value: org._count?.users },
          {
            label: 'Signed up on',
            value:
              org.signupSource &&
              (org.signupSource === 'WHATSAPP' ? 'WhatsApp' : 'The web'),
          },
          { label: 'Created', value: formatDayTime(org.createdAt) },
          { label: 'Last updated', value: formatDayTime(org.updatedAt) },
          {
            label: 'Accepted terms',
            value:
              org.termsAcceptedAt &&
              [
                formatDayTime(org.termsAcceptedAt),
                org.termsVersion && `version ${org.termsVersion}`,
              ]
                .filter(Boolean)
                .join(' · '),
          },
          {
            label: 'First-invoice email sent',
            value: formatDayTime(org.activationEmailSentAt),
          },
        ]}
      />
      {org.description && (
        <DetailText label="Description" value={org.description} />
      )}
    </DetailSection>
  );
}

function OwnerSection({ owner }: { owner: IOrganizationDetails['owner'] }) {
  return (
    <DetailSection title="Owner">
      {owner ? (
        <DetailRows
          rows={[
            {
              label: 'Name',
              value: [owner.firstName, owner.lastName]
                .filter(Boolean)
                .join(' '),
            },
            { label: 'Email', value: emailLink(owner.email) },
            { label: 'Phone', value: owner.phoneNumber },
            { label: 'Joined', value: formatDay(owner.createdAt) },
          ]}
        />
      ) : (
        <NothingOnFile>No owner on file.</NothingOnFile>
      )}
    </DetailSection>
  );
}

function SubscriptionSection({
  subscription,
}: {
  subscription: IOrganizationDetails['subscription'];
}) {
  return (
    <DetailSection title="Subscription">
      {subscription ? (
        <DetailRows
          rows={[
            {
              label: 'Plan',
              value: subscription.plan?.name ?? subscription.plan?.tier,
            },
            {
              label: 'Status',
              value: (
                <Status name={subscriptionStatusLabel(subscription.status)} />
              ),
            },
            {
              label: 'Period started',
              value: formatDay(subscription.currentPeriodStart),
            },
            {
              label: 'Period ends',
              value: formatDay(subscription.currentPeriodEnd),
            },
            {
              label: subscription.isExpired ? 'Ended' : 'Time left',
              value: (
                <ExpiryText
                  text={expiryLabel(subscription)}
                  soon={subscription.isExpiringSoon}
                  ended={subscription.isExpired}
                />
              ),
            },
          ]}
        />
      ) : (
        <NothingOnFile>No subscription.</NothingOnFile>
      )}
    </DetailSection>
  );
}

function ExpiryText({
  text,
  soon,
  ended,
}: {
  text: string | null;
  soon: boolean;
  ended: boolean;
}) {
  if (!text) return <Text color="gray.300">—</Text>;
  return (
    <Text color={ended ? 'error.300' : soon ? 'warning.300' : undefined}>
      {text}
    </Text>
  );
}

const PrimaryBadge = () => (
  <Badge size="sm" variant="solid" colorPalette="blue">
    Primary
  </Badge>
);

function AddressesSection({
  addresses,
}: {
  addresses: IOrganizationDetails['addresses'];
}) {
  return (
    <DetailSection title="Addresses" count={addresses.length}>
      {addresses.length === 0 ? (
        <NothingOnFile>No addresses.</NothingOnFile>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="1rem">
          {addresses.map((address) => (
            <Box
              key={address.id}
              borderWidth="1px"
              borderColor="gray.75"
              rounded="lg"
              p="1rem"
            >
              <Flex align="center" gap=".5rem" wrap="wrap" mb=".5rem">
                <Text fontWeight="600" fontSize=".9375rem">
                  {address.label || 'Address'}
                </Text>
                <Badge size="sm" variant="subtle" textTransform="capitalize">
                  {address.type.toLowerCase()}
                </Badge>
                {address.isPrimary && <PrimaryBadge />}
                {!address.isActive && (
                  <Badge size="sm" variant="subtle" colorPalette="red">
                    Inactive
                  </Badge>
                )}
              </Flex>
              {address.attention && (
                <Text textStyle="small-regular">Attn: {address.attention}</Text>
              )}
              {addressLines(address).map((line) => (
                <Text key={line} textStyle="small-regular">
                  {line}
                </Text>
              ))}
              {address.phone && (
                <Text textStyle="small-regular" color="gray.400" mt=".25rem">
                  {address.phone}
                </Text>
              )}
            </Box>
          ))}
        </SimpleGrid>
      )}
    </DetailSection>
  );
}

function BankAccountsSection({
  accounts,
  currency,
}: {
  accounts: IOrganizationDetails['bankAccounts'];
  currency: string;
}) {
  return (
    <DetailSection title="Bank Accounts" count={accounts.length}>
      {accounts.length === 0 ? (
        <NothingOnFile>No bank accounts.</NothingOnFile>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="1rem">
          {accounts.map((account) => (
            <Box
              key={account.id}
              borderWidth="1px"
              borderColor="gray.75"
              rounded="lg"
              p="1rem"
            >
              <Flex align="center" gap=".5rem" wrap="wrap" mb=".5rem">
                <Text fontWeight="600" fontSize=".9375rem">
                  {account.bankName || 'Bank account'}
                </Text>
                {account.isPrimary && <PrimaryBadge />}
              </Flex>
              <Text textStyle="small-regular">{account.accountName}</Text>
              <Text fontWeight="500" letterSpacing="0.5px">
                {account.accountNumber || '—'}
              </Text>
              {account.bankCode && (
                <Text textStyle="tiny-regular" color="gray.300">
                  Bank code: {account.bankCode}
                </Text>
              )}
              {Number(account.openingBalance ?? 0) !== 0 && (
                <Text textStyle="small-regular" color="gray.400" mt=".25rem">
                  Opening balance{' '}
                  {formatAmount(Number(account.openingBalance), currency)}
                  {account.openingBalanceDate &&
                    ` on ${formatDay(account.openingBalanceDate)}`}
                </Text>
              )}
            </Box>
          ))}
        </SimpleGrid>
      )}
    </DetailSection>
  );
}

function SettingsSection({ org }: { org: IOrganizationDetails }) {
  const { config, defaultCurrency, defaultTax } = org;
  return (
    <DetailSection title="Settings">
      <DetailRows
        rows={[
          {
            label: 'Currency',
            value: defaultCurrency
              ? [defaultCurrency.code, defaultCurrency.name]
                  .filter(Boolean)
                  .join(' · ')
              : org.currency,
          },
          { label: 'Timezone', value: org.timezone },
          {
            label: 'Default tax',
            value:
              defaultTax && `${defaultTax.name} (${Number(defaultTax.rate)}%)`,
          },
          ...(config
            ? [
                {
                  label: 'VAT registered',
                  value:
                    config.vatRegistered && config.vatRegisteredFrom
                      ? `Yes, from ${formatDay(config.vatRegisteredFrom)}`
                      : yesNo(config.vatRegistered),
                },
                {
                  label: 'Financial year starts',
                  value: monthName(config.fiscalYearStartMonth),
                },
                { label: 'Date format', value: config.dateFormat },
                {
                  label: 'Time format',
                  value: timeFormatLabel(config.timeFormat),
                },
                { label: 'Number format', value: config.numberFormat },
                { label: 'Decimal places', value: config.decimalPlaces },
                {
                  label: 'Payment terms',
                  value: paymentTermsLabel(config.defaultPaymentTerms),
                },
                {
                  label: 'Payment methods',
                  value: config.allowedPaymentMethods
                    ?.map(subscriptionPaymentMethodLabel)
                    .join(', '),
                },
                {
                  label: 'Prices include tax',
                  value: yesNo(config.isInclusiveTaxDefault),
                },
                {
                  label: 'Discount before tax',
                  value: yesNo(config.isDiscountBeforeTaxDefault),
                },
                {
                  label: 'Stock can go below zero',
                  value: yesNo(config.allowNegativeStock),
                },
                {
                  label: 'Signature needed on inspections',
                  value: yesNo(config.requireSignatureOnInspection),
                },
                {
                  label: 'Follow up with customers after',
                  value:
                    config.defaultFollowUpDays !== undefined &&
                    `${config.defaultFollowUpDays} days`,
                },
                {
                  label: 'Brand colours',
                  value: <BrandColours config={config} />,
                },
                { label: 'Brand font', value: config.brandFont },
              ]
            : []),
        ]}
      />
      {config?.invoiceNotesDefault && (
        <DetailText label="Invoice notes" value={config.invoiceNotesDefault} />
      )}
      {config?.invoiceTermsDefault && (
        <DetailText label="Invoice terms" value={config.invoiceTermsDefault} />
      )}
      {config?.invoiceFooter && (
        <DetailText label="Invoice footer" value={config.invoiceFooter} />
      )}
    </DetailSection>
  );
}

function BrandColours({
  config,
}: {
  config: NonNullable<IOrganizationDetails['config']>;
}) {
  const colours = [config.brandPrimaryColor, config.brandSecondaryColor].filter(
    Boolean
  );
  if (colours.length === 0) return <Text color="gray.300">—</Text>;
  return (
    <Flex gap=".75rem" wrap="wrap">
      {colours.map((colour, i) => (
        <Flex key={i} align="center" gap=".375rem">
          <Box
            boxSize="1rem"
            rounded="sm"
            borderWidth="1px"
            borderColor="gray.75"
            style={{ backgroundColor: colour }}
          />
          {colour}
        </Flex>
      ))}
    </Flex>
  );
}

function NotesSection({
  orgId,
  notes,
}: {
  orgId: string;
  notes: IOrganizationDetails['notes'];
}) {
  return (
    <DetailSection
      title="Notes"
      count={notes.length}
      action={
        <Button asChild size="sm" variant="outline">
          <Link
            to={RouteConstants.organizations.detail.generate(
              { id: orgId },
              { tab: 'notes' }
            )}
          >
            Add or edit notes
          </Link>
        </Button>
      }
    >
      {notes.length === 0 ? (
        <NothingOnFile>No notes yet.</NothingOnFile>
      ) : (
        <Flex direction="column" gap=".75rem">
          {notes.map((note) => (
            <Box
              key={note.id}
              borderWidth="1px"
              borderColor="gray.75"
              rounded="lg"
              p="1rem"
            >
              <Flex align="center" gap=".5rem" wrap="wrap" mb=".5rem">
                <Text textStyle="small-semibold" color="gray.500">
                  {note.authorName}
                </Text>
                <Text textStyle="tiny-regular" color="gray.300">
                  {formatDayTime(note.createdAt)}
                  {note.editedAt && ` · edited ${formatDayTime(note.editedAt)}`}
                </Text>
              </Flex>
              <Text
                textStyle="small-regular"
                color="gray.400"
                whiteSpace="pre-wrap"
                overflowWrap="anywhere"
              >
                {note.note}
              </Text>
            </Box>
          ))}
        </Flex>
      )}
    </DetailSection>
  );
}
