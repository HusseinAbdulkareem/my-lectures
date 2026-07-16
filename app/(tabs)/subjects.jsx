import { useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import EmptyState from '../../components/layout/EmptyState';
import Row from '../../components/layout/Row';
import Card from '../../components/ui/Card';
import Text from '../../components/ui/Text';
import FadeSlideIn from '../../components/ui/FadeSlideIn';
import Skeleton from '../../components/ui/Skeleton';
import SearchInput from '../../components/ui/SearchInput';
import { useLanguage } from '../../hooks/useLanguage';
import useSubjects from '../../hooks/useSubjects';
import { colors, radius, spacing, typography } from '../../theme';

// Every bilingual field on this backend is { ar, en }.
function pickText(field, language) {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[language] || field.en || field.ar || '';
}

function SubjectCard({ name, cardWidth, onPress }) {
  return (
    <Card onPress={onPress} style={[styles.subjectCard, { width: cardWidth }]}>
      <View style={styles.subjectContent}>
        <View style={styles.subjectIconWrapper}>
          <Ionicons name="book-outline" size={24} color={colors.primary} />
        </View>
        <Text style={styles.subjectName} numberOfLines={2}>
          {name}
        </Text>
      </View>
    </Card>
  );
}

export default function SubjectsScreen() {
  const { t, language } = useLanguage();
  const { width } = useWindowDimensions();
  const searchInputRef = useRef(null);
  const { stageId, subjects, refresh } = useSubjects();

  const [query, setQuery] = useState('');

  const isSearching = query.trim().length > 0;

  const filteredSubjects = useMemo(() => {
    const list = subjects.data ?? [];
    if (!isSearching) return list;
    const q = query.trim().toLowerCase();
    return list.filter((subject) => pickText(subject.name, language).toLowerCase().includes(q));
  }, [subjects.data, query, isSearching, language]);

  const columns = 2;
  const gridMaxWidth = 640;
  const effectiveWidth = Math.min(width - spacing.lg * 2, gridMaxWidth);
  const gap = spacing.md;
  const cardWidth = (effectiveWidth - gap * (columns - 1)) / columns;

  const handleOpenSubject = (subject) => {
    router.push({ pathname: '/course-details', params: { subjectId: subject._id } });
  };

  if (subjects.isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={160} style={{ marginBottom: spacing.xs }} />
          <Skeleton height={16} width={220} style={styles.sectionGap} />
          <Skeleton height={48} radius={radius.md} style={styles.sectionGap} />
          <Row style={{ gap }}>
            <Skeleton height={140} radius={radius.xl} style={{ width: cardWidth }} />
            <Skeleton height={140} radius={radius.xl} style={{ width: cardWidth }} />
          </Row>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header
          title={t('subjectsPage.title')}
          subtitle={t('subjectsPage.subtitle')}
          right={
            <>
              <Pressable
                onPress={() => searchInputRef.current?.focus()}
                hitSlop={8}
                style={styles.iconButton}
                accessibilityRole="button"
                accessibilityLabel={t('common.search')}
              >
                <Ionicons name="search-outline" size={20} color={colors.text} />
              </Pressable>
              <Pressable
                onPress={() => router.push('/notifications')}
                hitSlop={8}
                style={styles.iconButton}
                accessibilityRole="button"
                accessibilityLabel={t('common.notifications')}
              >
                <Ionicons name="notifications-outline" size={20} color={colors.text} />
              </Pressable>
            </>
          }
        />

        {!stageId ? (
          <FadeSlideIn delay={30} style={styles.sectionGap}>
            <EmptyState
              icon="alert-circle-outline"
              title={t('subjectsPage.stageUnknown.title')}
              subtitle={t('subjectsPage.stageUnknown.subtitle')}
            />
          </FadeSlideIn>
        ) : (
          <>
            <FadeSlideIn delay={30} style={styles.sectionGap}>
              <SearchInput
                inputRef={searchInputRef}
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={() => Keyboard.dismiss()}
              />
            </FadeSlideIn>

            {subjects.error ? (
              <FadeSlideIn delay={90} style={styles.sectionGap}>
                <EmptyState
                  icon="alert-circle-outline"
                  title={t('common.loadFailed')}
                  actionLabel={t('common.retry')}
                  onActionPress={refresh}
                />
              </FadeSlideIn>
            ) : filteredSubjects.length === 0 ? (
              <FadeSlideIn delay={90} style={styles.sectionGap}>
                {isSearching ? (
                  <EmptyState
                    icon="search-outline"
                    title={t('subjectsPage.searchEmpty.title')}
                    subtitle={t('subjectsPage.searchEmpty.subtitle')}
                  />
                ) : (
                  <EmptyState
                    icon="school-outline"
                    title={t('subjectsPage.empty.title')}
                    subtitle={t('subjectsPage.empty.subtitle')}
                  />
                )}
              </FadeSlideIn>
            ) : (
              <FadeSlideIn delay={90} style={styles.sectionGap}>
                <Row style={[styles.grid, { gap }]}>
                  {filteredSubjects.map((subject) => (
                    <SubjectCard
                      key={subject._id}
                      name={pickText(subject.name, language)}
                      cardWidth={cardWidth}
                      onPress={() => handleOpenSubject(subject)}
                    />
                  ))}
                </Row>
              </FadeSlideIn>
            )}
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  grid: {
    flexWrap: 'wrap',
  },
  subjectCard: {
    height: 140,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  subjectContent: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xs,
  },
  subjectIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  subjectName: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
});
