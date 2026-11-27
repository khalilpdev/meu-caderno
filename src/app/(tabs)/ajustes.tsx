import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTemplates } from '@/hooks/useCaderno';
import { colors, fonts, radius, spacing } from '@/lib/theme';
import { useAuth } from '@/providers/AuthProvider';

const APP_VERSION = Constants.expoConfig?.version ?? '0.1.0';

export default function Ajustes() {
  const { user, signOut } = useAuth();
  const { data: templates } = useTemplates();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const metadata = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const name =
    (typeof metadata.full_name === 'string' && metadata.full_name) ||
    (typeof metadata.name === 'string' && metadata.name) ||
    user?.email?.split('@')[0] ||
    'Você';
  const avatarUrl = typeof metadata.avatar_url === 'string' ? metadata.avatar_url : null;
  const daily = templates?.find((template) => template.is_daily);

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  function handleSignOut() {
    Alert.alert('Sair do Meu Caderno', 'Suas folhas continuam salvas na sua conta.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          try {
            await signOut();
          } catch (error) {
            Alert.alert(
              'Não deu para sair',
              error instanceof Error ? error.message : 'Tente novamente.'
            );
          } finally {
            setSigningOut(false);
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Ajustes</Text>
          <Text style={styles.subtitle}>Sua conta e as preferências do caderno.</Text>
        </View>

        <View style={styles.profileCard}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitials}>{initials || '·'}</Text>
            </View>
          )}
          <View style={styles.profileText}>
            <Text style={styles.profileName}>{name}</Text>
            <Text style={styles.profileEmail}>{user?.email ?? 'Conta Google'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Texto do dia</Text>
          <Pressable
            onPress={() => router.navigate('/modelos')}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            accessibilityRole="button"
          >
            <View style={styles.rowIcon}>
              <Ionicons name="sunny-outline" size={18} color={colors.accent} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{daily ? daily.title : 'Nenhum modelo ativo'}</Text>
              <Text style={styles.rowHint}>
                {daily
                  ? 'Toda nova folha começa com este texto.'
                  : 'Escolha um modelo para começar suas folhas.'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.inkFaint} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Sobre</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Versão</Text>
              <Text style={styles.infoValue}>{APP_VERSION}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Caderno</Text>
              <Text style={styles.infoValue}>1 folha por dia</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Conta</Text>
              <Text style={styles.infoValue}>Google</Text>
            </View>
          </View>
          <Text style={styles.privacy}>
            Suas folhas ficam vinculadas apenas à sua conta. Não há feed, compartilhamento
            público ou leitura por outras pessoas.
          </Text>
        </View>

        <Pressable
          onPress={handleSignOut}
          disabled={signingOut}
          style={({ pressed }) => [styles.signOut, pressed && styles.rowPressed]}
          accessibilityRole="button"
        >
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text style={styles.signOutText}>{signingOut ? 'Saindo…' : 'Sair'}</Text>
        </Pressable>

        <Text style={styles.footer}>Meu Caderno · feito para escrever um dia de cada vez</Text>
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  header: {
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.paperElevated,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.accentSoft,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.accent,
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontFamily: fonts.serif,
    fontSize: 19,
    color: colors.ink,
  },
  profileEmail: {
    fontSize: 13,
    color: colors.inkSoft,
  },
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '700',
    color: colors.inkFaint,
    marginLeft: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.paperElevated,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  rowPressed: {
    opacity: 0.7,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  rowHint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  infoCard: {
    backgroundColor: colors.paperElevated,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  infoKey: {
    fontSize: 14,
    color: colors.inkSoft,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  infoDivider: {
    height: 1,
    backgroundColor: colors.rule,
  },
  privacy: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkFaint,
    paddingHorizontal: spacing.xs,
    marginTop: spacing.xs,
  },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accentSoft,
    backgroundColor: colors.accentSoft,
  },
  signOutText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.danger,
  },
  footer: {
    fontSize: 11,
    color: colors.inkFaint,
    textAlign: 'center',
  },
});
