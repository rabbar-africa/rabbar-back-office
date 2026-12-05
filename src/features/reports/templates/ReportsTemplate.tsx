import { Flex, Heading } from '@chakra-ui/react';
import EmptyStateComponent from '@/components/common/EmptyState';

export function ReportsTemplate() {
  return (
    <Flex direction="column" gap="1.5rem">
      <Heading fontSize="1.5rem" fontWeight="600">
        Reports
      </Heading>

      <EmptyStateComponent
        title="No reports yet"
        description="Reports will show here once they're available."
      />
    </Flex>
  );
}
