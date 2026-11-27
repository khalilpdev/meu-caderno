import { useState } from 'react';
import { Keyboard, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { PrimaryButton } from '@/components/ui';
import { useCreateTemplate, useUpdateTemplate } from '@/hooks/useCaderno';
import { colors, radius, spacing } from '@/lib/theme';
import type { Template } from '@/types';

type TemplateFormModalProps = {
  visible: boolean;
  template?: Template | null;
  onClose: () => void;
};

export function TemplateFormModal({ visible, template, onClose }: TemplateFormModalProps) {
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();
  const [title, setTitle] = useState(template?.title ?? '');
  const [content, setContent] = useState(template?.content ?? '');
  const [isDaily, setIsDaily] = useState(template?.is_daily ?? false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(template);
  const pending = createTemplate.isPending || updateTemplate.isPending;

  const canSave = title.trim().length > 0 && content.trim().length > 0 && !pending;

  async function handleSave() {
    Keyboard.dismiss();
    if (!canSave) return;
    setError(null);
    try {
      const input = {
        title: title.trim(),
        content: content.trim(),
        is_daily: isDaily,
      };
      if (template) {
        await updateTemplate.mutateAsync({ id: template.id, input });
      } else {
        await createTemplate.mutateAsync(input);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o modelo.');
    }
  }

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title={isEditing ? 'Editar modelo' : 'Novo modelo'}
      subtitle="Um modelo é um texto que pode virar o começo das suas folhas."
      footer={
        <PrimaryButton
          label={isEditing ? 'Salvar alterações' : 'Criar modelo'}
          onPress={handleSave}
          disabled={!canSave}
          loadingLabel={pending ? 'Salvando…' : undefined}
        />
      }
    >
      <View style={styles.form}>
        <Text style={styles.label}>Nome</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Ex.: Palavra do dia"
          placeholderTextColor={colors.inkFaint}
          style={styles.input}
          maxLength={80}
        />

        <Text style={styles.label}>Texto</Text>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Escreva o texto que será reaproveitado…"
          placeholderTextColor={colors.inkFaint}
          style={[styles.input, styles.contentInput]}
          multiline
          textAlignVertical="top"
          maxLength={20_000}
        />

        <View style={styles.switchRow}>
          <View style={styles.switchTextWrap}>
            <Text style={styles.switchTitle}>Texto do dia</Text>
            <Text style={styles.switchHint}>
              Entra automaticamente na primeira folha de cada dia. Só um modelo pode ficar
              ativo por vez.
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
  contentInput: {
    minHeight: 140,
    fontSize: 15,
    lineHeight: 23,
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
});
