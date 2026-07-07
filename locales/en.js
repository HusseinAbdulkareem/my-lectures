export const en = {
  common: {
    appName: 'MedAcademy',
    loading: 'Loading...',
    emptyStateTitle: 'Nothing here yet',
    progress: 'Progress',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    back: 'Back',
    comingSoon: 'Coming soon',
  },

  nav: {
    home: 'Home',
    subjects: 'Subjects',
    ai: 'AI',
    leaderboard: 'Leaderboard',
    profile: 'Profile',
  },

  splash: {
    subtitle: 'Medical Education Platform',
  },

  onboarding: {
    skip: 'Skip',
    next: 'Next',
    getStarted: 'Get Started',
    page1: {
      title: 'Learn From The Best',
      description: 'Access organized medical lectures\ndesigned specifically for your academic stage.',
    },
    page2: {
      title: 'Practice With Quizzes',
      description: 'Strengthen your understanding\nthrough interactive quizzes after every lecture.',
    },
    page3: {
      title: 'Study With AI',
      description: 'Ask medical questions anytime\nand receive intelligent explanations.',
    },
  },

  welcome: {
    title: 'Welcome to MedAcademy',
    continue: 'Continue',
    description: 'Organized lectures, smart quizzes, and an AI study companion — built for medical students in Kirkuk and beyond.',
    login: 'Login',
    createAccount: 'Create Account',
  },

  language: {
    title: 'Language',
  },

  auth: {
    login: {
      title: 'Welcome Back',
      subtitle: 'Sign in to continue your learning journey.',
      identifierLabel: 'Email or Phone',
      identifierPlaceholder: 'Enter your email or phone',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      rememberMe: 'Remember me',
      forgotPassword: 'Forgot password?',
      submit: 'Login',
      or: 'or',
      continueAsGuest: 'Continue as Guest',
      noAccount: "Don't have an account?",
      createAccount: 'Create Account',
    },
    register: {
      title: 'Create Account',
      subtitle: 'Join thousands of medical students learning smarter.',
      nameLabel: 'Full Name',
      namePlaceholder: 'Enter your full name',
      emailLabel: 'Email',
      emailPlaceholder: 'Enter your email',
      phoneLabel: 'Phone Number',
      phonePlaceholder: 'Enter your phone number',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Create a password',
      confirmPasswordLabel: 'Confirm Password',
      confirmPasswordPlaceholder: 'Re-enter your password',
      acceptTerms: 'I agree to the Terms of Service and Privacy Policy',
      submit: 'Create Account',
      haveAccount: 'Already have an account?',
      login: 'Login',
    },
    forgotPassword: {
      title: 'Forgot Password',
      subtitle: "Enter your email or phone and we'll send you a verification code.",
      identifierLabel: 'Email or Phone',
      identifierPlaceholder: 'Enter your email or phone',
      submit: 'Continue',
    },
    verification: {
      title: 'Verification Code',
      subtitle: 'Enter the 6-digit code sent to {{contact}}',
      subtitleGeneric: 'Enter the 6-digit code we sent you',
      demoHint: 'Demo code: 123456',
      resendIn: 'Resend code in {{seconds}}s',
      resend: 'Resend Code',
      submit: 'Verify',
    },
    stage: {
      title: 'Choose Your Academic Stage',
      subtitle: 'Select your current year so we can personalize your content.',
      continue: 'Continue',
      stage1: { title: 'First Stage', subtitle: 'Foundations & Basic Sciences' },
      stage2: { title: 'Second Stage', subtitle: 'Physiology & Biochemistry' },
      stage3: { title: 'Third Stage', subtitle: 'Pathology & Pharmacology' },
      stage4: { title: 'Fourth Stage', subtitle: 'Clinical Introduction' },
      stage5: { title: 'Fifth Stage', subtitle: 'Clinical Rotations' },
      stage6: { title: 'Sixth Stage', subtitle: 'Internship Preparation' },
    },
    errors: {
      required: 'This field is required',
      invalidEmail: 'Enter a valid email address',
      invalidPhone: 'Enter a valid phone number',
      invalidIdentifier: 'Enter a valid email or phone number',
      passwordTooShort: 'Password must be at least 6 characters',
      passwordMismatch: 'Passwords do not match',
      acceptTermsRequired: 'You must accept the terms to continue',
      invalidCode: 'Incorrect code. Please try again.',
      generic: 'Something went wrong. Please try again.',
    },
  },

  home: {
    greeting: 'Hello, {{name}} 👋',
    guest: 'Guest',
    motivation: {
      streak: '{{count}} Day Streak',
      quotes: [
        'Every lecture you finish today is a patient you’ll understand better tomorrow.',
        'Consistency beats intensity. Keep showing up.',
        'Small daily progress adds up to mastery.',
        'The best doctors were once students who didn’t give up.',
        'Review a little every day and exams will feel like a formality.',
      ],
    },
    progress: {
      title: 'Learning Progress',
      overall: 'Overall Progress',
      lectures: '{{completed}} / {{total}} Lectures',
      quizzes: '{{completed}} / {{total}} Quizzes',
    },
    continueLearning: {
      title: 'Continue Learning',
      continue: 'Continue',
      allCaughtUp: "You're all caught up!",
    },
    subjects: {
      title: 'Subjects',
      seeAll: 'See All',
      lecturesCount: '{{count}} Lectures',
    },
    freeLectures: {
      title: 'Free Lectures',
      free: 'Free',
      watch: 'Watch',
    },
    upcomingQuizzes: {
      title: 'Upcoming Quizzes',
      empty: 'No upcoming quizzes right now',
      today: 'Today',
      daysRemaining: '{{count}} days left',
      dayRemaining: '1 day left',
    },
    leaderboard: {
      title: 'Leaderboard',
      yourRank: 'Your Rank',
      points: '{{count}} pts',
      viewFull: 'View Full Leaderboard',
    },
    ai: {
      title: 'Need help understanding a topic?',
      subtitle: 'Ask AI anything, anytime.',
      openAssistant: 'Open AI Assistant',
    },
    announcements: {
      title: 'Recent Announcements',
    },
  },

  profile: {
    title: 'Profile',
    logout: 'Logout',
  },
};

export default en;
