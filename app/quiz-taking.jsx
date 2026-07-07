import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import ProgressBar from '../components/ui/ProgressBar';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import useProgressStore from '../store/progressStore';
import quizService from '../services/quizService';
import { colors, radius, spacing, typography } from '../theme';

function formatTimer(seconds) {
  const safeSeconds = Math.max(seconds, 0);
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

function getSelectedIndexes(answer) {
  if (Array.isArray(answer)) return answer;
  if (typeof answer === 'number') return [answer];
  return [];
}

function AnswerOption({ label, selected, onPress, disabled }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSequence(withTiming(selected ? 1.02 : 1, { duration: 120 }), withTiming(1, { duration: 120 }));
  }, [selected]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="radio"
        accessibilityState={{ selected, disabled }}
        accessibilityLabel={label}
        style={({ pressed }) => [
          styles.answerOption,
          selected && styles.answerSelected,
          disabled && styles.answerDisabled,
          pressed && styles.answerPressed,
        ]}
      >
        <Row style={styles.answerRow}>
          <View style={[styles.answerMarker, selected && styles.answerMarkerSelected]}>
            {selected && <Ionicons name="checkmark" size={14} color={colors.white} />}
          </View>
          <Text style={[styles.answerText, selected && styles.answerTextSelected]}>{label}</Text>
        </Row>
      </Pressable>
    </Animated.View>
  );
}

export default function QuizTakingScreen() {
  const { t } = useLanguage();
  const { quizId } = useLocalSearchParams();
  const saveQuizAttempt = useProgressStore((state) => state.saveQuizAttempt);

  const [isLoading, setIsLoading] = useState(true);
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const timerScale = useSharedValue(1);

  useEffect(() => {
    let isMounted = true;

    async function loadQuiz() {
      setIsLoading(true);
      const [quizResult, questionResult] = await Promise.all([
        quizService.getQuizById(quizId),
        quizService.getQuestionsByQuiz(quizId),
      ]);
      if (!isMounted) return;
      setQuiz(quizResult);
      setQuestions(questionResult);
      setRemainingSeconds((quizResult?.durationMinutes ?? 0) * 60);
      setIsLoading(false);
    }

    loadQuiz();

    return () => {
      isMounted = false;
    };
  }, [quizId]);

  useEffect(() => {
    if (isLoading || remainingSeconds <= 0 || isSubmitting) return undefined;
    const interval = setInterval(() => {
      setRemainingSeconds((value) => Math.max(value - 1, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isLoading, remainingSeconds, isSubmitting]);

  useEffect(() => {
    const warningThreshold = Math.min(120, Math.floor((quiz?.durationMinutes ?? 0) * 60 * 0.2));
    if (remainingSeconds > 0 && remainingSeconds <= warningThreshold) {
      timerScale.value = withRepeat(withSequence(withTiming(1.04, { duration: 450 }), withTiming(1, { duration: 450 })), -1, true);
    } else {
      timerScale.value = withTiming(1, { duration: 200 });
    }
  }, [remainingSeconds, quiz?.durationMinutes]);

  const timerAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: timerScale.value }] }));

  const currentQuestion = questions[currentIndex];
  const progress = questions.length ? (currentIndex + 1) / questions.length : 0;
  const unansweredCount = useMemo(
    () => questions.filter((question) => getSelectedIndexes(answers[question.id]).length === 0).length,
    [questions, answers]
  );

  const handleSelectAnswer = (question, optionIndex) => {
    setAnswers((state) => {
      if (question.type === 'multiple') {
        const current = getSelectedIndexes(state[question.id]);
        const next = current.includes(optionIndex)
          ? current.filter((index) => index !== optionIndex)
          : [...current, optionIndex];
        return { ...state, [question.id]: next };
      }
      return { ...state, [question.id]: optionIndex };
    });
  };

  const submitAttempt = async () => {
    if (!quiz || isSubmitting) return;
    setIsSubmitting(true);
    const durationSeconds = quiz.durationMinutes * 60;
    const timeSpentSeconds = Math.max(durationSeconds - remainingSeconds, 0);
    const result = await quizService.submitQuizAttempt(quiz.id, answers, timeSpentSeconds);
    const attempt = saveQuizAttempt({
      ...result,
      quizTitle: quiz.title,
      subjectName: quiz.subject?.name,
      questions,
    });
    setIsSubmitting(false);
    router.replace({ pathname: '/quiz-result', params: { quizId: quiz.id, attemptId: attempt.id } });
  };

  const handleSubmit = () => {
    const message =
      unansweredCount > 0
        ? t('quiz.taking.alertMessage', { count: unansweredCount })
        : t('quiz.taking.alertReady');

    Alert.alert(t('quiz.taking.alertTitle'), message, [
      { text: t('quiz.taking.cancel'), style: 'cancel' },
      { text: t('quiz.taking.confirm'), style: 'default', onPress: submitAttempt },
    ]);
  };

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <Skeleton height={28} width={180} style={styles.sectionGap} />
        <Skeleton height={12} radius={radius.pill} style={styles.sectionGap} />
        <Skeleton height={360} radius={radius.xl} />
      </Screen>
    );
  }

  if (!quiz || !currentQuestion) {
    return (
      <Screen>
        <Header title={t('quiz.taking.title')} showBack />
      </Screen>
    );
  }

  const selectedIndexes = getSelectedIndexes(answers[currentQuestion.id]);
  const isLastQuestion = currentIndex === questions.length - 1;
  const timerVariant = remainingSeconds <= Math.min(120, quiz.durationMinutes * 60 * 0.2) ? 'danger' : 'primary';

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('quiz.taking.title')} showBack />

        <FadeSlideIn delay={20} style={styles.sectionGap}>
          <Card elevated={false} style={styles.examBar}>
            <Row style={styles.examTopRow}>
              <Text style={styles.counter}>
                {t('quiz.meta.questionCounter', { current: currentIndex + 1, total: questions.length })}
              </Text>
              <Animated.View style={timerAnimatedStyle}>
                <Badge
                  label={t('quiz.taking.timeRemaining', { time: formatTimer(remainingSeconds) })}
                  variant={timerVariant}
                />
              </Animated.View>
            </Row>
            <ProgressBar progress={progress} height={8} />
          </Card>
        </FadeSlideIn>

        <FadeSlideIn key={currentQuestion.id} delay={40} style={styles.sectionGap}>
          <Card style={styles.questionCard}>
            <Badge
              label={
                currentQuestion.type === 'trueFalse'
                  ? t('quiz.taking.typeTrueFalse')
                  : currentQuestion.type === 'multiple'
                  ? t('quiz.taking.typeMultiple')
                  : t('quiz.taking.typeSingle')
              }
              variant="secondary"
            />
            <Text style={styles.questionText}>{currentQuestion.question}</Text>
            {currentQuestion.type === 'multiple' && (
              <Row style={styles.placeholderRow}>
                <Ionicons name="information-circle-outline" size={18} color={colors.warning} />
                <Text style={styles.placeholderText}>{t('quiz.taking.multiplePlaceholder')}</Text>
              </Row>
            )}
            <View style={styles.answersList}>
              {currentQuestion.options.map((option, index) => (
                <AnswerOption
                  key={option}
                  label={option}
                  selected={selectedIndexes.includes(index)}
                  onPress={() => handleSelectAnswer(currentQuestion, index)}
                />
              ))}
            </View>
          </Card>
        </FadeSlideIn>

        <FadeSlideIn delay={70} style={styles.sectionGap}>
          <Text style={styles.navigatorTitle}>{t('quiz.taking.navigator')}</Text>
          <View style={styles.navigatorGrid}>
            {questions.map((question, index) => {
              const answered = getSelectedIndexes(answers[question.id]).length > 0;
              return (
                <Pressable
                  key={question.id}
                  onPress={() => setCurrentIndex(index)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: index === currentIndex }}
                  style={[
                    styles.navigatorItem,
                    answered && styles.navigatorAnswered,
                    index === currentIndex && styles.navigatorActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.navigatorText,
                      answered && styles.navigatorTextAnswered,
                      index === currentIndex && styles.navigatorTextActive,
                    ]}
                  >
                    {index + 1}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {unansweredCount > 0 && (
            <Text style={styles.unansweredText}>{t('quiz.meta.unanswered', { count: unansweredCount })}</Text>
          )}
        </FadeSlideIn>

        <FadeSlideIn delay={100}>
          <Row style={styles.actionsRow}>
            <Button
              title={t('quiz.taking.previous')}
              variant="outline"
              fullWidth={false}
              disabled={currentIndex === 0}
              onPress={() => setCurrentIndex((index) => Math.max(index - 1, 0))}
              style={styles.actionButton}
            />
            {isLastQuestion ? (
              <Button
                title={t('quiz.taking.submit')}
                fullWidth={false}
                loading={isSubmitting}
                onPress={handleSubmit}
                style={styles.actionButton}
              />
            ) : (
              <Button
                title={t('quiz.taking.next')}
                fullWidth={false}
                onPress={() => setCurrentIndex((index) => Math.min(index + 1, questions.length - 1))}
                style={styles.actionButton}
              />
            )}
          </Row>
        </FadeSlideIn>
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
    maxWidth: 720,
    alignSelf: 'center',
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  examBar: {
    gap: spacing.sm,
  },
  examTopRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  counter: {
    flex: 1,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  questionCard: {
    gap: spacing.md,
  },
  questionText: {
    fontSize: typography.size.lg,
    lineHeight: typography.lineHeight.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  placeholderRow: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.warningLight,
  },
  placeholderText: {
    flex: 1,
    fontSize: typography.size.sm,
    color: colors.text,
  },
  answersList: {
    gap: spacing.sm,
  },
  answerOption: {
    minHeight: 56,
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  answerSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  answerDisabled: {
    opacity: 0.55,
  },
  answerPressed: {
    opacity: 0.85,
  },
  answerRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  answerMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  answerMarkerSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  answerText: {
    flex: 1,
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    color: colors.text,
  },
  answerTextSelected: {
    fontWeight: typography.weight.semibold,
    color: colors.primaryDark,
  },
  navigatorTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  navigatorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  navigatorItem: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  navigatorAnswered: {
    backgroundColor: colors.successLight,
    borderColor: colors.success,
  },
  navigatorActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  navigatorText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.subtitle,
    textAlign: 'center',
  },
  navigatorTextActive: {
    color: colors.white,
  },
  navigatorTextAnswered: {
    color: colors.success,
  },
  unansweredText: {
    marginTop: spacing.sm,
    fontSize: typography.size.xs,
    color: colors.warning,
  },
  actionsRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    minHeight: 48,
  },
});
