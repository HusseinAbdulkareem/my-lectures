import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import EmptyState from '../../components/layout/EmptyState';
import Button from '../../components/ui/Button';
import { useLanguage } from '../../hooks/useLanguage';
import useAuthStore from '../../store/authStore';
import { spacing } from '../../theme';

export default function ProfileScreen() {
  const { t } = useLanguage();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    router.replace('/welcome');
  };

  return (
    <Screen>
      <Header title={t('profile.title')} />
      <View style={styles.content}>
        <EmptyState icon="person-outline" title={t('profile.title')} subtitle={t('common.comingSoon')} />
        <Button title={t('profile.logout')} variant="outline" onPress={handleLogout} style={styles.logoutButton} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: spacing.lg,
  },
  logoutButton: {
    maxWidth: 320,
    alignSelf: 'center',
    width: '100%',
  },
});
