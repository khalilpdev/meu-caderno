import { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { PrimaryButton } from '@/components/ui';
import { useCreateTemplate } from '@/hooks/useCaderno';
import { formatShortDate, todayKey } from '@/lib/dates';
import { colors, fonts, radius, spacing } from '@/lib/theme';

type SaveTemplateModalProps = {
  visible: boolean;
  content: string;
  onClose: () => void;
};

export function SaveTemplateModal({ visible, content, onClose }: SaveTemplateModalProps) {
  const createTemplate = useCreateTemplate();
  const [title, setTitle] = useState(
    () => `Modelo de ${formatShortDate(todayKey())}`
  );
  const [isDaily, setIsDaily] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const empty = content.trim().length === 0;
  const canSave = title.trim().length > 0 && !empty && !createTemplate.isPending;

  async function handleSave() {
    Keyboard.dismiss();
    if (!canSave) return;
    setError(null);
    try {
      await createTemplate.mutateAsync({
        title: title.trim(),
        content,
        is_daily: isDaily,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o modelo.');
    }
  }

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Salvar como modelo"
      subtitle="Use este texto como ponto de partida em outras folhas."
      footer={
        <PrimaryButton
          label={createTemplate.isPending ? 'Salvando…' : 'Criar modelo'}
          onPress={handleSave}
          disabled={!canSave}
          loadingLabel={createTemplate.isPending ? 'Salvando…' : undefined}
        />
      }
    >
      <View style={styles.form}>
        <Text style={styles.label}>Nome do modelo</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Ex.: Palavra do dia"
          placeholderTextColor={colors.inkFaint}
          style={styles.input}
          maxLength={80}
        />

        <Text style={styles.label}>Prévia</Text>
        <View style={styles.preview}>
          <Text style={styles.previewText} numberOfLines={5}>
            {empty ? 'A folha está vazia — escreva algo antes de salvar.' : content.trim()}
          </Text>
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchTextWrap}>
            <Text style={styles.switchTitle}>Usar em toda nova folha</Text>
            <Text style={styles.switchHint}>
              O texto entra automaticamente na primeira folha de cada dia.
            </Text>
          </View>
          <Switch
            value={isDaily}
            onValueChange={setIsDaily}
            trackColor={{ true: colors.accent, false: colors.ruleStrong }}
            thumbColor={colors.paperElevated}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {createTemplate.isPending ? (
          <View style={styles.pendingRow}>
            <ActivityIndicator size="small" color={colors.accent} />
            <Text style={styles.pendingText}>Criando modelo…</Text>
          </View>
        ) : null}
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  input: {
    backgroundColor: colors.paperElevated,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  preview: {
    backgroundColor: colors.paperElevated,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  previewText: {
    fontFamily: fonts.serif,
    fontSize: 15,
    lineHeight: 23,
    color: colors.ink,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  switchTextWrap: {
    flex: 1,
    gap: 2,
  },
  switchTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  switchHint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  error: {
    fontSize: 13,
    color: colors.danger,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pendingText: {
    fontSize: 13,
    color: colors.inkSoft,
  },
});
