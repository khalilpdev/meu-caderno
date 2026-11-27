import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { parseAuthUrl } from '@/lib/authUrl';
import { supabase } from '@/lib/supabase';
import { colors, fonts } from '@/lib/theme';

/**
 * Fallback deep-link handler. In the normal flow WebBrowser returns the tokens
 * directly to the sign-in call, so this screen only runs when the app is opened
 * through the redirect URL.
 */
export default function AuthCallbackScreen() {
  const url = Linking.useURL();
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      // Wait for the deep link URL before deciding anything; otherwise we would
      // redirect before the tokens arrive on a cold start.
      if (!url) return;
      const params = parseAuthUrl(url);
      if (params.access_token) {
        await supabase.auth.setSession({
          access_token: params.access_token,
          refresh_token: params.refresh_token ?? '',
        });
      }
      if (!cancelled) router.replace('/');
    }

    finish();
    return () => {
      cancelled = true;
    };
  }, [url, router]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Meu Caderno</Text>
      <ActivityIndicator color={colors.accent} />
      <Text style={styles.caption}>Conectando sua conta…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: colors.paper,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 24,
    color: colors.ink,
  },
  caption: {
    fontSize: 13,
    color: colors.inkSoft,
  },
});
