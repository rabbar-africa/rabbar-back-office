import type { ReactNode } from 'react';
import { Box, Flex, SimpleGrid, Text } from '@chakra-ui/react';

interface DetailSectionProps {
  title: string;
  /** How many there are, for lists. */
  count?: number;
  action?: ReactNode;
  children: ReactNode;
}

/** A titled white card on the organization's full details page. */
export function DetailSection({
  title,
  count,
  action,
  children,
}: DetailSectionProps) {
  return (
    <Box
      as="section"
      bg="white"
      border="1px solid #EBEBEB"
      rounded="lg"
      p={{ base: '1rem', md: '1.5rem' }}
    >
      <Flex justify="space-between" align="center" gap="1rem" mb="1.25rem">
        <Text as="h2" fontSize="1.125rem" fontWeight="600">
          {title}
          {count !== undefined && (
            <Text as="span" color="gray.300" fontWeight="400" ml=".5rem">
              {count}
            </Text>
          )}
        </Text>
        {action}
      </Flex>
      {children}
    </Box>
  );
}

export interface DetailRow {
  label: string;
  value?: ReactNode;
}

/** Label above value, in columns; a dash for what isn't on file. */
export function DetailRows({ rows }: { rows: DetailRow[] }) {
  return (
    <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="1.25rem">
      {rows.map(({ label, value }) => (
        <Box key={label} minW={0}>
          <Text fontSize=".8125rem" color="gray.500">
            {label}
          </Text>
          <Box
            fontSize=".9375rem"
            fontWeight="500"
            mt=".25rem"
            overflowWrap="anywhere"
          >
            {value === null || value === undefined || value === '' ? (
              <Text as="span" color="gray.300">
                —
              </Text>
            ) : (
              value
            )}
          </Box>
        </Box>
      ))}
    </SimpleGrid>
  );
}

/** Longer writing (a description, invoice terms) with its line breaks. */
export function DetailText({ label, value }: { label: string; value: string }) {
  return (
    <Box mt="1.25rem">
      <Text fontSize=".8125rem" color="gray.500">
        {label}
      </Text>
      <Text
        fontSize=".9375rem"
        mt=".25rem"
        whiteSpace="pre-wrap"
        overflowWrap="anywhere"
      >
        {value}
      </Text>
    </Box>
  );
}

export function NothingOnFile({ children }: { children: string }) {
  return (
    <Text textStyle="small-regular" color="gray.300">
      {children}
    </Text>
  );
}
