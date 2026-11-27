import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TemplateFormModal } from '@/components/TemplateFormModal';
import { EmptyState, PrimaryButton } from '@/components/ui';
import {
  useDeleteTemplate,
  useSetDailyTemplate,
  useTemplates,
} from '@/hooks/useCaderno';
import { colors, fonts, radius, spacing } from '@/lib/theme';
import type { Template } from '@/types';

export default function Modelos() {
  const { data, isPending, isError, refetch, isRefetching } = useTemplates();
  const setDaily = useSetDailyTemplate();
  const removeTemplate = useDeleteTemplate();
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<Template | null>(null);

  const templates = data ?? [];
  const daily = templates.find((template) => template.is_daily);

  function openNew() {
    setEditing(null);
    setFormVisible(true);
  }

  function openEdit(template: Template) {
    setEditing(template);
    setFormVisible(true);
  }

  function toggleDaily(template: Template) {
    setDaily.mutate(
      { id: template.id, daily: !template.is_daily },
      {
        onError: (error) => {
          Alert.alert(
            'Não deu para atualizar',
            error instanceof Error ? error.message : 'Tente novamente.'
          );
        },
      }
    );
  }

  function confirmDelete(template: Template) {
    Alert.alert(
      'Excluir modelo',
      `"${template.title}" será removido. As folhas que já usaram o texto não mudam.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () =>
            removeTemplate.mutate(template.id, {
              onError: (error) =>
                Alert.alert(
                  'Não deu para excluir',
                  error instanceof Error ? error.message : 'Tente novamente.'
                ),
            }),
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Modelos</Text>
            <Text style={styles.subtitle}>
              Textos que podem virar o começo das suas folhas.
            </Text>
          </View>
          <Pressable
            onPress={openNew}
            style={({ pressed }) => [styles.newButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Novo modelo"
          >
            <Ionicons name="add" size={22} color={colors.paperElevated} />
          </Pressable>
        </View>

        <View style={styles.dailyCard}>
          <View style={styles.dailyIcon}>
            <Ionicons name="sunny-outline" size={20} color={colors.accent} />
          </View>
          <View style={styles.dailyText}>
            <Text style={styles.dailyLabel}>Texto do dia</Text>
            <Text style={styles.dailyTitle}>
              {daily ? daily.title : 'Nenhum modelo ativo'}
            </Text>
            <Text style={styles.dailyHint}>
              {daily
                ? 'Ele é copiado automaticamente na primeira folha de cada dia.'
                : 'Marque um modelo como “texto do dia” para começar as folhas com ele.'}
            </Text>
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
              description="Verifique sua conexão e tente de novo."
            />
            <PrimaryButton label="Tentar novamente" variant="ghost" onPress={() => refetch()} />
          </View>
        ) : templates.length === 0 ? (
          <EmptyState
            icon="sparkles-outline"
            title="Nenhum modelo ainda"
            description="Crie um modelo com a sua palavra motivacional, uma pergunta ou uma lista que você repete."
          />
        ) : (
          <View style={styles.list}>
            {templates.map((template) => (
              <View key={template.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{template.title}</Text>
                  {template.is_daily ? (
                    <View style={styles.badge}>
                      <Ionicons name="sunny" size={12} color={colors.accent} />
                      <Text style={styles.badgeText}>Texto do dia</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.cardContent} numberOfLines={4}>
                  {template.content}
                </Text>
                <View style={styles.cardActions}>
                  <Pressable
                    onPress={() => toggleDaily(template)}
                    disabled={setDaily.isPending}
                    style={({ pressed }) => [
                      styles.cardAction,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                  >
                    <Ionicons
                      name={template.is_daily ? 'moon-outline' : 'sunny-outline'}
                      size={15}
                      color={colors.accent}
                    />
                    <Text style={styles.cardActionAccent}>
                      {template.is_daily ? 'Desativar' : 'Usar todo dia'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => openEdit(template)}
                    style={({ pressed }) => [
                      styles.cardAction,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                  >
                    <Ionicons name="create-outline" size={15} color={colors.inkSoft} />
                    <Text style={styles.cardActionText}>Editar</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => confirmDelete(template)}
                    style={({ pressed }) => [
                      styles.cardAction,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                  >
                    <Ionicons name="trash-outline" size={15} color={colors.danger} />
                    <Text style={styles.cardActionDanger}>Excluir</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {templates.length > 0 ? (
          <PrimaryButton label="Novo modelo" icon="add" variant="ghost" onPress={openNew} />
        ) : null}
      </ScrollView>

      {formVisible ? (
        <TemplateFormModal
          visible
          template={editing}
          onClose={() => setFormVisible(false)}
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
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 30,
    color: colors.ink,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
  },
  newButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.65,
  },
  dailyCard: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  dailyIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.paperElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyText: {
    flex: 1,
    gap: 2,
  },
  dailyLabel: {
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontWeight: '700',
    color: colors.accent,
  },
  dailyTitle: {
    fontFamily: fonts.serif,
    fontSize: 17,
    color: colors.ink,
  },
  dailyHint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkSoft,
    marginTop: 2,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.paperElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitle: {
    flex: 1,
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.ink,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accent,
  },
  cardContent: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.inkSoft,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
    marginTop: spacing.xs,
  },
  cardAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  cardActionAccent: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },
  cardActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  cardActionDanger: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.danger,
  },
  center: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
});
