import Ionicons from '@expo/vector-icons/Ionicons';
import { useQueryClient } from '@tanstack/react-query';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PaperSheet } from '@/components/PaperSheet';
import { updatePageContent } from '@/lib/api';
import { queryKeys } from '@/hooks/useCaderno';
import { colors, fonts, spacing } from '@/lib/theme';
import { useAuth } from '@/providers/AuthProvider';
import type { Page } from '@/types';

export type DailyEditorHandle = {
  getText: () => string;
  appendText: (text: string) => void;
  flush: () => void;
};

type DailyEditorProps = {
  page: Page;
  onReusePress: () => void;
  onSaveTemplatePress: () => void;
};

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const AUTOSAVE_DELAY = 800;
const MAX_LENGTH = 50_000;

export const DailyEditor = forwardRef<DailyEditorHandle, DailyEditorProps>(
  function DailyEditor({ page, onReusePress, onSaveTemplatePress }, ref) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [text, setText] = useState(page.content);
    const textRef = useRef(page.content);
    const dirtyRef = useRef(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [status, setStatus] = useState<SaveStatus>(page.content ? 'saved' : 'idle');

    const clearTimer = useCallback(() => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }, []);

    const persist = useCallback(
      async (value: string) => {
        clearTimer();
        setStatus('saving');
        try {
          await updatePageContent(page.id, value);
          if (textRef.current === value) dirtyRef.current = false;
          setStatus('saved');
          queryClient.setQueryData<Page | undefined>(
            queryKeys.page(user?.id, page.page_date),
            (previous) => (previous ? { ...previous, content: value } : previous)
          );
          queryClient.invalidateQueries({ queryKey: queryKeys.pages(user?.id) });
        } catch {
          setStatus('error');
        }
      },
      [clearTimer, page.id, page.page_date, queryClient, user?.id]
    );

    const handleChange = useCallback(
      (value: string) => {
        const next = value.slice(0, MAX_LENGTH);
        setText(next);
        textRef.current = next;
        dirtyRef.current = true;
        setStatus('saving');
        clearTimer();
        timerRef.current = setTimeout(() => {
          persist(next);
        }, AUTOSAVE_DELAY);
      },
      [clearTimer, persist]
    );

    const appendText = useCallback(
      (incoming: string) => {
        const source = incoming.trim();
        if (!source) return;
        const current = textRef.current.trimEnd();
        const next = current ? `${current}\n\n———\n\n${source}` : source;
        setText(next);
        textRef.current = next;
        dirtyRef.current = true;
        setStatus('saving');
        clearTimer();
        persist(next);
      },
      [clearTimer, persist]
    );

    useImperativeHandle(
      ref,
      () => ({
        getText: () => textRef.current,
        appendText,
        flush: () => {
          if (dirtyRef.current) persist(textRef.current);
        },
      }),
      [appendText, persist]
    );

    // Save pending edits when leaving the screen (unmount or page change remount).
    useEffect(() => {
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        if (dirtyRef.current) {
          updatePageContent(page.id, textRef.current).catch(() => undefined);
          queryClient.invalidateQueries({ queryKey: queryKeys.pages(user?.id) });
        }
      };
      // Runs only on unmount: refs always hold the latest values.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const wordCount = useMemo(() => {
      const trimmed = text.trim();
      if (!trimmed) return 0;
      return trimmed.split(/\s+/).length;
    }, [text]);

    const lineCount = useMemo(() => {
      const visualLines = text.split('\n').reduce((total, line) => {
        return total + Math.max(1, Math.ceil(line.length / 34));
      }, 0);
      return Math.max(16, visualLines + 6);
    }, [text]);

    return (
      <View style={styles.container}>
        <PaperSheet lineCount={lineCount}>
          <TextInput
            value={text}
            onChangeText={handleChange}
            placeholder="Escreva algo sobre hoje…"
            placeholderTextColor={colors.inkFaint}
            multiline
            scrollEnabled={false}
            textAlignVertical="top"
            maxLength={MAX_LENGTH}
            style={styles.input}
            accessibilityLabel={`Folha de ${page.page_date}`}
          />
        </PaperSheet>

        <View style={styles.metaRow}>
          <View style={styles.statusRow}>
            {status === 'saving' ? (
              <ActivityIndicator size="small" color={colors.inkFaint} />
            ) : null}
            <Text
              style={[
                styles.statusText,
                status === 'error' && styles.statusError,
                status === 'saved' && styles.statusSaved,
              ]}
            >
              {status === 'saving'
                ? 'Salvando…'
                : status === 'saved'
                  ? 'Salvo'
                  : status === 'error'
                    ? 'Erro ao salvar — toque para tentar'
                    : 'Uma folha por dia'}
            </Text>
          </View>
          <Text style={styles.counter}>
            {wordCount} {wordCount === 1 ? 'palavra' : 'palavras'}
          </Text>
        </View>

        {status === 'error' ? (
          <Pressable
            onPress={() => persist(textRef.current)}
            style={styles.retryButton}
            accessibilityRole="button"
          >
            <Ionicons name="refresh" size={15} color={colors.danger} />
            <Text style={styles.retryText}>Tentar novamente</Text>
          </Pressable>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            onPress={onReusePress}
            style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
            accessibilityRole="button"
          >
            <Ionicons name="copy-outline" size={17} color={colors.accent} />
            <Text style={styles.actionText}>Reaproveitar</Text>
          </Pressable>
          <View style={styles.actionDivider} />
          <Pressable
            onPress={onSaveTemplatePress}
            style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
            accessibilityRole="button"
          >
            <Ionicons name="bookmark-outline" size={17} color={colors.accent} />
            <Text style={styles.actionText}>Salvar como modelo</Text>
          </Pressable>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  input: {
    minHeight: 400,
    paddingTop: 16,
    paddingBottom: spacing.xl,
    paddingLeft: 58,
    paddingRight: spacing.lg,
    fontSize: 17,
    lineHeight: 30,
    color: colors.ink,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  statusText: {
    fontSize: 12,
    color: colors.inkFaint,
  },
  statusSaved: {
    color: colors.success,
  },
  statusError: {
    color: colors.danger,
  },
  counter: {
    fontSize: 12,
    color: colors.inkFaint,
  },
  retryButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
  },
  retryText: {
    fontSize: 12,
    color: colors.danger,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.paperElevated,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: 999,
    paddingVertical: spacing.xs,
  },
  action: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  actionPressed: {
    opacity: 0.6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
    fontFamily: fonts.sans,
  },
  actionDivider: {
    width: 1,
    height: 22,
    backgroundColor: colors.rule,
  },
});
