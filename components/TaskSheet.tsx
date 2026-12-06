import { X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Task } from '@/lib/types';
import { colors, PAD } from '@/theme';
import { emptyDraft, TaskForm, type TaskDraft } from './TaskForm';
import { Button, Headline, IconButton } from './ui';

/** Full-height sheet for adding or editing a task. */
export function TaskSheet({ open, task, onClose, onSave, onDelete, onToggleDone }: {
  open: boolean;
  task?: Task | null;
  onClose: () => void;
  onSave: (d: TaskDraft) => void;
  onDelete?: () => void;
  onToggleDone?: () => void;
}) {
  const [draft, setDraft] = useState<TaskDraft>(emptyDraft());
  useEffect(() => {
    if (open) {
      if (task) {
        const { id: _id, createdAt: _c, ...rest } = task;
        setDraft(rest);
      } else setDraft(emptyDraft());
    }
  }, [open, task]);

  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.header}>
            <Headline>{task ? 'Edit *task*' : 'New *task*'}</Headline>
            <IconButton icon={X} onPress={onClose} label="Close" />
          </View>
          <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
            <TaskForm draft={draft} onChange={setDraft} autoFocus={!task} />
          </ScrollView>
          <View style={s.footer}>
            <Button
              title={task ? 'Save changes' : 'Add task'}
              disabled={!draft.title.trim()}
              onPress={() => onSave({ ...draft, title: draft.title.trim() })}
            />
            {task && onToggleDone ? (
              <Button title={task.done ? 'Reopen task' : 'Mark as finished'} variant="secondary" onPress={onToggleDone} />
            ) : null}
            {task && onDelete ? <Button title="Delete task" variant="ghost" onPress={onDelete} /> : null}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: PAD, paddingTop: 16, paddingBottom: 8 },
  body: { padding: PAD, paddingBottom: 40 },
  footer: { paddingHorizontal: PAD, paddingTop: 12, paddingBottom: 8, gap: 4, borderTopWidth: 1, borderTopColor: colors.hairline },
});
