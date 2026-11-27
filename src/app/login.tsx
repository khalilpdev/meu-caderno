import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radius, spacing } from '@/lib/theme';
import { useAuth } from '@/providers/AuthProvider';

export default function LoginScreen() {
  const { signInWithGoogle, configured } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = useCallback(async () => {
    setError(null);
    setPending(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo deu errado.');
    } finally {
      setPending(false);
    }
  }, [signInWithGoogle]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons name="book-outline" size={30} color={colors.accent} />
          </View>
          <Text style={styles.title}>Meu Caderno</Text>
          <Text style={styles.tagline}>Uma folha por dia.</Text>
        </View>

        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetDate}>hoje</Text>
            <View style={styles.sheetBadge}>
              <Text style={styles.sheetBadgeText}>1 folha</Text>
            </View>
          </View>
          {[
            'Uma palavra para começar o dia',
            'O que não quero esquecer',
            'Gratidão de hoje…',
          ].map((line) => (
            <View key={line} style={styles.sheetLine}>
              <View style={styles.bullet} />
              <Text style={styles.sheetText}>{line}</Text>
            </View>
          ))}
          <View style={styles.sheetRule} />
          <Text style={styles.sheetHint}>seu caderno, suas palavras</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continuar com Google"
            disabled={pending || !configured}
            onPress={handleSignIn}
            style={({ pressed }) => [
              styles.googleButton,
              pressed && styles.googleButtonPressed,
              (!configured || pending) && styles.buttonDisabled,
            ]}
          >
            {pending ? (
              <ActivityIndicator color={colors.paperElevated} />
            ) : (
              <>
                <Ionicons name="logo-google" size={19} color={colors.paperElevated} />
                <Text style={styles.googleButtonText}>Continuar com Google</Text>
              </>
            )}
          </Pressable>

          {!configured ? (
            <View style={styles.setupCard}>
              <Text style={styles.setupTitle}>Falta configurar o Supabase</Text>
              <Text style={styles.setupText}>
                Crie um projeto, rode a migration em{' '}
                <Text style={styles.mono}>supabase/migrations</Text> e preencha o{' '}
                <Text style={styles.mono}>.env</Text> com a URL e a chave anon.
                Depois reinicie com{' '}
                <Text style={styles.mono}>npx expo start --clear</Text>.
              </Text>
              <Text style={styles.setupText}>
                Passo a passo completo em{' '}
                <Text style={styles.mono}>docs/backend-supabase.md</Text>.
              </Text>
            </View>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Text style={styles.legal}>
            Ao continuar, você concorda em manter suas folhas só para você. Sem feed, sem
            plateia.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  brand: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    color: colors.ink,
    letterSpacing: 0.2,
  },
  tagline: {
    fontSize: 15,
    color: colors.inkSoft,
  },
  sheet: {
    backgroundColor: colors.paperElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: spacing.xl,
    gap: spacing.md,
    shadowColor: colors.ink,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  sheetDate: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.ink,
  },
  sheetBadge: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
  },
  sheetBadgeText: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: '600',
  },
  sheetLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.ruleStrong,
  },
  sheetText: {
    fontSize: 16,
    color: colors.inkSoft,
    fontStyle: 'italic',
  },
  sheetRule: {
    height: 1,
    backgroundColor: colors.rule,
    marginTop: spacing.xs,
  },
  sheetHint: {
    fontSize: 12,
    color: colors.inkFaint,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.lg,
  },
  googleButton: {
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    minHeight: 54,
  },
  googleButtonPressed: {
    backgroundColor: '#423B31',
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  googleButtonText: {
    color: colors.paperElevated,
    fontSize: 16,
    fontWeight: '600',
  },
  setupCard: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  setupTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.accentPressed,
  },
  setupText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
  },
  mono: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  error: {
    fontSize: 13,
    color: colors.danger,
    textAlign: 'center',
  },
  legal: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkFaint,
    textAlign: 'center',
  },
});
