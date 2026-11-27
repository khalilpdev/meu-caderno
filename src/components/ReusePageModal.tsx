import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { EmptyState, PrimaryButton, SearchField } from '@/components/ui';
import { usePagesList } from '@/hooks/useCaderno';
import { formatShortDate, relativeLabel } from '@/lib/dates';
import { colors, fonts, radius, spacing } from '@/lib/theme';
import type { Page } from '@/types';

type ReusePageModalProps = {
  visible: boolean;
  onClose: () => void;
  excludeDate: string;
  onSelect: (page: Page) => void;
};

export function ReusePageModal({
  visible,
  onClose,
  excludeDate,
  onSelect,
}: ReusePageModalProps) {
  const { data, isPending, isError, refetch } = usePagesList();
  const [query, setQuery] = useState('');

  const pages = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (data ?? [])
      .filter((page) => page.page_date !== excludeDate && page.content.trim().length > 0)
      .filter((page) => {
        if (!term) return true;
        return (
          page.content.toLowerCase().includes(term) ||
          formatShortDate(page.page_date).includes(term)
        );
      })
      .slice(0, 60);
  }, [data, excludeDate, query]);

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Reaproveitar uma folha"
      subtitle="O texto será anexado ao final da folha atual."
      footer={<PrimaryButton label="Cancelar" variant="ghost" onPress={onClose} />}
    >
      <View style={styles.searchWrap}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar por texto ou data"
        />
      </View>

      {isPending ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Não foi possível carregar suas folhas.</Text>
          <PrimaryButton label="Tentar novamente" variant="ghost" onPress={() => refetch()} />
        </View>
      ) : pages.length === 0 ? (
        <EmptyState
          icon="copy-outline"
          title="Nada para reaproveitar"
          description={
            query
              ? 'Nenhuma folha encontrada com essa busca.'
              : 'Quando você escrever em outros dias, o texto aparecerá aqui.'
          }
        />
      ) : (
        <ScrollView
          style={styles.list}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {pages.map((page) => {
            const relative = relativeLabel(page.page_date);
            return (
              <Pressable
                key={page.id}
                onPress={() => {
                  onSelect(page);
                  onClose();
                }}
                style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
                accessibilityRole="button"
              >
                <View style={styles.itemHeader}>
                  <Text style={styles.itemDate}>
                    {formatShortDate(page.page_date)}
                    {relative ? ` · ${relative}` : ''}
                  </Text>
                  <Ionicons name="add-circle-outline" size={18} color={colors.accent} />
                </View>
                <Text style={styles.itemPreview} numberOfLines={3}>
                  {page.content.trim()}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    marginBottom: spacing.md,
  },
  list: {
    maxHeight: 380,
  },
  center: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  errorText: {
    fontSize: 14,
    color: colors.inkSoft,
  },
  item: {
    backgroundColor: colors.paperElevated,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  itemPressed: {
    backgroundColor: colors.accentSoft,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemDate: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  itemPreview: {
    fontFamily: fonts.serif,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
});
