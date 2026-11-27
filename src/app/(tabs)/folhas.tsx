import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, PrimaryButton, SearchField } from '@/components/ui';
import { usePagesList } from '@/hooks/useCaderno';
import {
  formatMonthYear,
  formatShortDate,
  formatWeekdayShort,
  relativeLabel,
} from '@/lib/dates';
import { colors, fonts, radius, spacing } from '@/lib/theme';
import type { Page } from '@/types';

type Section = { title: string; data: Page[] };

export default function Folhas() {
  const { data, isPending, isError, refetch, isRefetching } = usePagesList();
  const router = useRouter();
  const [query, setQuery] = useState('');

  const sections = useMemo<Section[]>(() => {
    const term = query.trim().toLowerCase();
    const filtered = (data ?? []).filter((page) => {
      if (!term) return true;
      return (
        page.content.toLowerCase().includes(term) ||
        formatShortDate(page.page_date).includes(term)
      );
    });

    const grouped = new Map<string, Page[]>();
    for (const page of filtered) {
      const key = formatMonthYear(page.page_date);
      const group = grouped.get(key) ?? [];
      group.push(page);
      grouped.set(key, group);
    }

    return Array.from(grouped.entries()).map(([title, items]) => ({
      title,
      data: items,
    }));
  }, [data, query]);

  const total = data?.length ?? 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Folhas</Text>
          <Text style={styles.subtitle}>
            {total === 0
              ? 'Seu caderno começa hoje.'
              : `${total} ${total === 1 ? 'folha' : 'folhas'} no caderno`}
          </Text>
        </View>
        <View style={styles.searchWrap}>
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar nas suas folhas"
          />
        </View>
      </View>

      {isPending ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <EmptyState
            icon="cloud-offline-outline"
            title="Não foi possível carregar"
            description="Verifique sua conexão e tente novamente."
          />
          <PrimaryButton label="Tentar novamente" variant="ghost" onPress={() => refetch()} />
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={colors.accent}
              colors={[colors.accent]}
            />
          }
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionTitle}>{section.title}</Text>
          )}
          renderItem={({ item }) => {
            const relative = relativeLabel(item.page_date);
            const preview = item.content.trim();
            return (
              <Pressable
                onPress={() =>
                  router.navigate({ pathname: '/', params: { date: item.page_date } })
                }
                accessibilityRole="button"
                style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
              >
                <View style={styles.dateBox}>
                  <Text style={styles.dateDay}>{item.page_date.slice(8, 10)}</Text>
                  <Text style={styles.dateWeekday}>
                    {formatWeekdayShort(item.page_date)}
                  </Text>
                </View>
                <View style={styles.itemBody}>
                  <View style={styles.itemMeta}>
                    <Text style={styles.itemDate}>{formatShortDate(item.page_date)}</Text>
                    {relative ? <Text style={styles.relative}>{relative}</Text> : null}
                  </View>
                  <Text
                    style={[styles.preview, !preview && styles.previewEmpty]}
                    numberOfLines={2}
                  >
                    {preview || 'Folha em branco'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color={colors.inkFaint} />
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon={query ? 'search-outline' : 'documents-outline'}
              title={query ? 'Nenhuma folha encontrada' : 'Nenhuma folha por aqui ainda'}
              description={
                query
                  ? 'Tente outra palavra ou uma data no formato dd/mm/aaaa.'
                  : 'Abra a aba Caderno e escreva a primeira linha do dia.'
              }
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  headerText: {
    gap: 2,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 30,
    color: colors.ink,
  },
  subtitle: {
    fontSize: 13,
    color: colors.inkSoft,
  },
  searchWrap: {
    marginTop: spacing.xs,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.inkFaint,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.paperElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  itemPressed: {
    backgroundColor: colors.accentSoft,
  },
  dateBox: {
    width: 46,
    height: 52,
    borderRadius: radius.sm,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: {
    fontFamily: fonts.serif,
    fontSize: 19,
    color: colors.ink,
    lineHeight: 22,
  },
  dateWeekday: {
    fontSize: 10,
    color: colors.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  itemBody: {
    flex: 1,
    gap: 2,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemDate: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  relative: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  preview: {
    fontFamily: fonts.serif,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  previewEmpty: {
    color: colors.inkFaint,
    fontStyle: 'italic',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
});
