import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import useProgressStore from '../store/progressStore';
import { colors, radius, spacing, typography } from '../theme';

function formatAnswer(question, indexes) {
  if (!indexes?.length) return null;
  return indexes.map((index) => question.options[index]).filter(Boolean).join(', ');
}

export default function QuizReviewScreen() {
  const { t } = useLanguage();
  const { attemptId } = useLocalSearchParams();
  const attempt = useProgressStore((state) => state.getQuizAttemptById(attemptId));

  if (!attempt) {
    return (
      <Screen>
        <Header title={t('quiz.review.title')} showBack />
      </Screen>
    );
  }

  const resultByQuestionId = Object.fromEntries(attempt.results.map((result) => [result.questionId, result]));

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('quiz.review.title')} subtitle={attempt.quizTitle} showBack />

        {attempt.questions.map((question, index) => {
          const result = resultByQuestionId[question.id];
          const selectedAnswer = formatAnswer(question, result?.selectedIndexes) ?? t('quiz.review.unanswered');
          const correctAnswer = formatAnswer(question, result?.correctIndexes);
          const statusVariant = result?.isCorrect ? 'success' : 'danger';

          return (
            <FadeSlideIn key={question.id} delay={index * 35} style={styles.sectionGap}>
              <Card style={[styles.questionCard, result?.isCorrect ? styles.correctCard : styles.wrongCard]}>
                <Row style={styles.questionHeader}>
                  <View style={styles.questionNumber}>
                    <Text style={styles.questionNumberText}>{index + 1}</Text>
                  </View>
                  <Badge
                    label={result?.isCorrect ? t('quiz.review.correct') : t('quiz.review.wrong')}
                    variant={statusVariant}
                  />
                </Row>

                <Text style={styles.questionText}>{question.question}</Text>

                <View style={styles.reviewBlock}>
                  <Row style={styles.reviewLabelRow}>
                    <Ionicons name="person-circle-outline" size={18} color={colors.subtitle} />
                    <Text style={styles.reviewLabel}>{t('quiz.review.selectedAnswer')}</Text>
                  </Row>
                  <Text style={[styles.answerText, !result?.isCorrect && styles.wrongAnswerText]}>
                    {selectedAnswer}
                  </Text>
                </View>

                <View style={styles.reviewBlock}>
                  <Row style={styles.reviewLabelRow}>
                    <Ionicons name="checkmark-circle-outline" size={18} color={colors.success} />
                    <Text style={styles.reviewLabel}>{t('quiz.review.correctAnswer')}</Text>
                  </Row>
                  <Text style={styles.correctAnswerText}>{correctAnswer}</Text>
                </View>

                <View style={styles.explanationBox}>
                  <Text style={styles.explanationTitle}>{t('quiz.review.explanation')}</Text>
                  <Text style={styles.explanationText}>{question.explanation}</Text>
                </View>
              </Card>
            </FadeSlideIn>
          );
        })}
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
    marginBottom: spacing.lg,
  },
  questionCard: {
    gap: spacing.md,
  },
  correctCard: {
    borderColor: colors.successLight,
  },
  wrongCard: {
    borderColor: colors.dangerLight,
  },
  questionHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  questionNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  questionNumberText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.primary,
    textAlign: 'center',
  },
  questionText: {
    fontSize: typography.size.md,
    lineHeight: typography.lineHeight.md,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  reviewBlock: {
    gap: spacing.xs,
  },
  reviewLabelRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  reviewLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.subtitle,
  },
  answerText: {
    fontSize: typography.size.sm,
    color: colors.text,
  },
  wrongAnswerText: {
    color: colors.danger,
  },
  correctAnswerText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.success,
  },
  explanationBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    gap: spacing.xs,
  },
  explanationTitle: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  explanationText: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.subtitle,
  },
});
