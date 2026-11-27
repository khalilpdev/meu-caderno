import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DailyEditor, type DailyEditorHandle } from '@/components/DailyEditor';
import { PaperSheet } from '@/components/PaperSheet';
import { ReusePageModal } from '@/components/ReusePageModal';
import { SaveTemplateModal } from '@/components/SaveTemplateModal';
import { PrimaryButton } from '@/components/ui';
import { usePage } from '@/hooks/useCaderno';
import {
  formatDayMonth,
  formatWeekday,
  formatYear,
  isValidDateKey,
  relativeLabel,
  shiftDateKey,
  todayKey,
} from '@/lib/dates';
import { colors, fonts, radius, spacing } from '@/lib/theme';
import type { Page } from '@/types';

function NavButton({
  icon,
  label,
  onPress,
}: {
  icon: 'chevron-back' | 'chevron-forward';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.navButton, pressed && styles.navButtonPressed]}
    >
      <Ionicons name={icon} size={22} color={colors.ink} />
    </Pressable>
  );
}

export default function Caderno() {
  const params = useLocalSearchParams<{ date?: string }>();
  const router = useRouter();
  const selectedDate = isValidDateKey(params.date) ? params.date : todayKey();

  const { data: page, isPending, isError, error, refetch, isFetching } = usePage(selectedDate);
  const editorRef = useRef<DailyEditorHandle>(null);
  const [reuseVisible, setReuseVisible] = useState(false);
  const [saveTemplateVisible, setSaveTemplateVisible] = useState(false);
  const [templateContent, setTemplateContent] = useState('');

  const relative = relativeLabel(selectedDate);
  const isToday = selectedDate === todayKey();

  function goTo(dateKey: string) {
    router.setParams({ date: dateKey });
  }

  function handleSelectReusable(source: Page) {
    editorRef.current?.appendText(source.content);
  }

  function handleOpenSaveTemplate() {
    editorRef.current?.flush();
    setTemplateContent(editorRef.current?.getText() ?? '');
    setSaveTemplateVisible(true);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topBar}>
            <View>
              <Text style={styles.brand}>Meu Caderno</Text>
              <Text style={styles.brandSub}>uma folha por dia</Text>
            </View>
            <View style={styles.topActions}>
              {isFetching && !isPending ? (
                <ActivityIndicator size="small" color={colors.inkFaint} />
              ) : null}
              {!isToday ? (
                <Pressable
                  onPress={() => goTo(todayKey())}
                  style={({ pressed }) => [styles.todayChip, pressed && styles.chipPressed]}
                  accessibilityRole="button"
                  accessibilityLabel="Voltar para hoje"
                >
                  <Ionicons name="today-outline" size={15} color={colors.accent} />
                  <Text style={styles.todayChipText}>Hoje</Text>
                </Pressable>
              ) : (
                <View style={styles.todayBadge}>
                  <Text style={styles.todayBadgeText}>hoje</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.dateRow}>
            <NavButton
              icon="chevron-back"
              label="Dia anterior"
              onPress={() => goTo(shiftDateKey(selectedDate, -1))}
            />
            <View style={styles.dateCenter}>
              <Text style={styles.weekday}>
                {formatWeekday(selectedDate)}
                {relative ? ` · ${relative}` : ` · ${formatYear(selectedDate)}`}
              </Text>
              <Text style={styles.dateBig}>{formatDayMonth(selectedDate)}</Text>
            </View>
            <NavButton
              icon="chevron-forward"
              label="Próximo dia"
              onPress={() => goTo(shiftDateKey(selectedDate, 1))}
            />
          </View>

          {isPending ? (
            <PaperSheet lineCount={14}>
              <View style={styles.loading}>
                <ActivityIndicator color={colors.accent} />
                <Text style={styles.loadingText}>Abrindo sua folha…</Text>
              </View>
            </PaperSheet>
          ) : isError || !page ? (
            <View style={styles.errorCard}>
              <Ionicons name="cloud-offline-outline" size={28} color={colors.inkSoft} />
              <Text style={styles.errorTitle}>Não foi possível abrir esta folha</Text>
              <Text style={styles.errorText}>
                {error instanceof Error ? error.message : 'Tente novamente em instantes.'}
              </Text>
              <Text style={styles.errorHint}>
                Se for a primeira execução, confira se a migration foi aplicada no Supabase.
              </Text>
              <PrimaryButton
                label="Tentar novamente"
                icon="refresh"
                variant="ghost"
                onPress={() => refetch()}
              />
            </View>
          ) : (
            <DailyEditor
              key={page.id}
              ref={editorRef}
              page={page}
              onReusePress={() => setReuseVisible(true)}
              onSaveTemplatePress={handleOpenSaveTemplate}
            />
          )}

          <Text style={styles.footerHint}>
            Tudo é salvo automaticamente. Suas folhas ficam só na sua conta.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      {reuseVisible ? (
        <ReusePageModal
          visible
          onClose={() => setReuseVisible(false)}
          excludeDate={selectedDate}
          onSelect={handleSelectReusable}
        />
      ) : null}
      {saveTemplateVisible ? (
        <SaveTemplateModal
          visible
          content={templateContent}
          onClose={() => setSaveTemplateVisible(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  brand: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.ink,
  },
  brandSub: {
    fontSize: 11,
    color: colors.inkFaint,
    letterSpacing: 0.4,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  todayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accentSoft,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  chipPressed: {
    opacity: 0.65,
  },
  todayChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accent,
  },
  todayBadge: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.rule,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  todayBadgeText: {
    fontSize: 11,
    color: colors.inkSoft,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paperElevated,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  navButtonPressed: {
    backgroundColor: colors.accentSoft,
  },
  dateCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  weekday: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.inkSoft,
    fontWeight: '600',
  },
  dateBig: {
    fontFamily: fonts.serif,
    fontSize: 26,
    color: colors.ink,
    letterSpacing: 0.2,
  },
  loading: {
    minHeight: 320,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: 13,
    color: colors.inkSoft,
  },
  errorCard: {
    backgroundColor: colors.paperElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorTitle: {
    fontFamily: fonts.serif,
    fontSize: 19,
    color: colors.ink,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 13,
    color: colors.danger,
    textAlign: 'center',
  },
  errorHint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkFaint,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  footerHint: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.inkFaint,
    textAlign: 'center',
  },
});
