import { useState } from 'react';
import { Box, Button, Center, Flex, Spinner, Text } from '@chakra-ui/react';
import moment from 'moment';
import { useParams } from 'react-router-dom';
import ConsentDialog from '@/components/common/ConsentDialog';
import { CustomTextArea } from '@/components/input';
import {
  useCreateOrganizationNote,
  useDeleteOrganizationNote,
  useGetOrganizationNotes,
  useUpdateOrganizationNote,
} from '../../api/query';
import type { IOrganizationNote } from '../../api/types';

/** The API's limit. */
const NOTE_MAX = 5000;

const when = (date: string) => moment(date).format('DD MMM YYYY, h:mm A');

/** What was discussed with the business, newest first. Admins only. */
export function OrgNotesTab() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isPending, isError, refetch } = useGetOrganizationNotes(id);
  const notes = data?.data ?? [];

  const createNote = useCreateOrganizationNote();
  const deleteNote = useDeleteOrganizationNote();
  const [draft, setDraft] = useState('');
  const [deleting, setDeleting] = useState<IOrganizationNote | null>(null);

  const add = () =>
    createNote.mutate(
      { id, note: draft.trim() },
      { onSuccess: () => setDraft('') }
    );

  return (
    <Flex
      direction="column"
      gap="1.5rem"
      py={{ base: '1.25rem', md: '1.5rem' }}
      px={{ base: '0.75rem', md: '1rem' }}
      bg="white"
      rounded=".625rem"
      borderWidth="1px"
      borderColor="gray.75"
    >
      <Box>
        <CustomTextArea
          label="New note"
          placeholder="What did you discuss? What was agreed?"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          textAreaProps={{ maxLength: NOTE_MAX }}
          helperText="Only back-office admins see notes. The business never does."
        />
        <Flex justify="flex-end" mt=".75rem">
          <Button
            bg="primary.500"
            color="white"
            _hover={{ bg: 'primary.600' }}
            onClick={add}
            disabled={!draft.trim()}
            loading={createNote.isPending}
            loadingText="Saving…"
          >
            Add note
          </Button>
        </Flex>
      </Box>

      {isPending ? (
        <Center py="3rem">
          <Spinner color="primary.300" />
        </Center>
      ) : isError ? (
        <Center py="3rem" flexDirection="column" gap=".75rem">
          <Text textStyle="small-regular" color="gray.400">
            Could not load the notes.
          </Text>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </Center>
      ) : notes.length === 0 ? (
        <Center py="3rem">
          <Text textStyle="small-regular" color="gray.300">
            No notes yet.
          </Text>
        </Center>
      ) : (
        <Flex direction="column" gap=".75rem">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              orgId={id}
              note={note}
              onDelete={() => setDeleting(note)}
            />
          ))}
        </Flex>
      )}

      <ConsentDialog
        open={!!deleting}
        onOpenChange={({ open }) => {
          if (!open) setDeleting(null);
        }}
        handleSubmit={() => {
          if (!deleting) return;
          deleteNote.mutate(
            { id, noteId: deleting.id },
            { onSuccess: () => setDeleting(null) }
          );
        }}
        isLoading={deleteNote.isPending}
        heading="Delete this note?"
        note="It will be permanently removed for every admin."
      />
    </Flex>
  );
}

interface NoteCardProps {
  orgId: string;
  note: IOrganizationNote;
  onDelete: () => void;
}

function NoteCard({ orgId, note, onDelete }: NoteCardProps) {
  const updateNote = useUpdateOrganizationNote();
  // The text being edited; null when only reading.
  const [text, setText] = useState<string | null>(null);

  const save = () =>
    updateNote.mutate(
      { id: orgId, noteId: note.id, note: (text ?? '').trim() },
      { onSuccess: () => setText(null) }
    );

  return (
    <Box borderWidth="1px" borderColor="gray.75" rounded="lg" p="1rem">
      <Flex align="center" gap=".5rem" wrap="wrap" mb=".5rem">
        <Text textStyle="small-semibold" color="gray.500">
          {note.authorName}
        </Text>
        <Text textStyle="tiny-regular" color="gray.300">
          {when(note.createdAt)}
          {note.editedAt && ` · edited ${when(note.editedAt)}`}
        </Text>
        {text === null && (
          <Flex ml="auto" gap=".25rem">
            {note.canEdit && (
              <Button
                size="xs"
                variant="ghost"
                color="gray.400"
                onClick={() => setText(note.note)}
              >
                Edit
              </Button>
            )}
            {note.canDelete && (
              <Button
                size="xs"
                variant="ghost"
                color="error.300"
                onClick={onDelete}
              >
                Delete
              </Button>
            )}
          </Flex>
        )}
      </Flex>

      {text === null ? (
        <Text
          textStyle="small-regular"
          color="gray.400"
          whiteSpace="pre-wrap"
          overflowWrap="anywhere"
        >
          {note.note}
        </Text>
      ) : (
        <>
          <CustomTextArea
            value={text}
            onChange={(e) => setText(e.target.value)}
            textAreaProps={{
              maxLength: NOTE_MAX,
              autoFocus: true,
              'aria-label': 'Edit note',
            }}
          />
          <Flex justify="flex-end" gap=".5rem" mt=".75rem">
            <Button
              size="sm"
              variant="outlineSecondary"
              onClick={() => setText(null)}
              disabled={updateNote.isPending}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              bg="primary.500"
              color="white"
              _hover={{ bg: 'primary.600' }}
              onClick={save}
              disabled={!text.trim()}
              loading={updateNote.isPending}
              loadingText="Saving…"
            >
              Save
            </Button>
          </Flex>
        </>
      )}
    </Box>
  );
}
