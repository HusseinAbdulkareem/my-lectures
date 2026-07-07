export const ar = {
  common: {
    appName: 'MedAcademy',
    loading: 'جارٍ التحميل...',
    emptyStateTitle: 'لا يوجد شيء هنا بعد',
    progress: 'التقدم',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    back: 'رجوع',
    comingSoon: 'قريبًا',
  },

  nav: {
    home: 'الرئيسية',
    subjects: 'المواد',
    ai: 'الذكاء الاصطناعي',
    leaderboard: 'الترتيب',
    profile: 'الملف الشخصي',
  },

  splash: {
    subtitle: 'منصة التعليم الطبي',
  },

  onboarding: {
    skip: 'تخطي',
    next: 'التالي',
    getStarted: 'ابدأ الآن',
    page1: {
      title: 'تعلّم من الأفضل',
      description: 'الوصول إلى محاضرات طبية منظمة\nمصممة خصيصًا لمرحلتك الدراسية.',
    },
    page2: {
      title: 'تدرّب باستخدام الاختبارات',
      description: 'عزّز فهمك من خلال اختبارات\nتفاعلية بعد كل محاضرة.',
    },
    page3: {
      title: 'ادرس باستخدام الذكاء الاصطناعي',
      description: 'اطرح أسئلتك الطبية في أي وقت\nواحصل على شروحات ذكية.',
    },
  },

  welcome: {
    title: 'مرحبًا بك في ميد أكاديمي',
    continue: 'متابعة',
    description: 'محاضرات منظمة، واختبارات ذكية، ومرافق دراسة بالذكاء الاصطناعي — مصممة لطلاب الطب في كركوك وخارجها.',
    login: 'تسجيل الدخول',
    createAccount: 'إنشاء حساب',
  },

  language: {
    title: 'اللغة',
  },

  auth: {
    login: {
      title: 'مرحبًا بعودتك',
      subtitle: 'سجّل الدخول لمتابعة رحلتك التعليمية.',
      identifierLabel: 'البريد الإلكتروني أو رقم الهاتف',
      identifierPlaceholder: 'أدخل بريدك الإلكتروني أو رقم هاتفك',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: 'أدخل كلمة المرور',
      rememberMe: 'تذكرني',
      forgotPassword: 'نسيت كلمة المرور؟',
      submit: 'تسجيل الدخول',
      or: 'أو',
      continueAsGuest: 'المتابعة كضيف',
      noAccount: 'ليس لديك حساب؟',
      createAccount: 'إنشاء حساب',
    },
    register: {
      title: 'إنشاء حساب',
      subtitle: 'انضم إلى آلاف طلاب الطب الذين يتعلمون بذكاء.',
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'أدخل اسمك الكامل',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'أدخل بريدك الإلكتروني',
      phoneLabel: 'رقم الهاتف',
      phonePlaceholder: 'أدخل رقم هاتفك',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: 'أنشئ كلمة مرور',
      confirmPasswordLabel: 'تأكيد كلمة المرور',
      confirmPasswordPlaceholder: 'أعد إدخال كلمة المرور',
      acceptTerms: 'أوافق على شروط الخدمة وسياسة الخصوصية',
      submit: 'إنشاء حساب',
      haveAccount: 'لديك حساب بالفعل؟',
      login: 'تسجيل الدخول',
    },
    forgotPassword: {
      title: 'نسيت كلمة المرور',
      subtitle: 'أدخل بريدك الإلكتروني أو رقم هاتفك وسنرسل لك رمز تحقق.',
      identifierLabel: 'البريد الإلكتروني أو رقم الهاتف',
      identifierPlaceholder: 'أدخل بريدك الإلكتروني أو رقم هاتفك',
      submit: 'متابعة',
    },
    verification: {
      title: 'رمز التحقق',
      subtitle: 'أدخل الرمز المكوّن من 6 أرقام المرسل إلى {{contact}}',
      subtitleGeneric: 'أدخل الرمز المكوّن من 6 أرقام الذي أرسلناه لك',
      demoHint: 'رمز تجريبي: 123456',
      resendIn: 'إعادة الإرسال خلال {{seconds}} ثانية',
      resend: 'إعادة إرسال الرمز',
      submit: 'تحقق',
    },
    stage: {
      title: 'اختر مرحلتك الدراسية',
      subtitle: 'اختر سنتك الدراسية الحالية لنخصص لك المحتوى المناسب.',
      continue: 'متابعة',
      stage1: { title: 'المرحلة الأولى', subtitle: 'الأساسيات والعلوم الأساسية' },
      stage2: { title: 'المرحلة الثانية', subtitle: 'الفسلجة والكيمياء الحيوية' },
      stage3: { title: 'المرحلة الثالثة', subtitle: 'الباثولوجي والأدوية' },
      stage4: { title: 'المرحلة الرابعة', subtitle: 'المقدمة السريرية' },
      stage5: { title: 'المرحلة الخامسة', subtitle: 'الدورات السريرية' },
      stage6: { title: 'المرحلة السادسة', subtitle: 'التحضير للامتياز' },
    },
    errors: {
      required: 'هذا الحقل مطلوب',
      invalidEmail: 'أدخل بريدًا إلكترونيًا صحيحًا',
      invalidPhone: 'أدخل رقم هاتف صحيحًا',
      invalidIdentifier: 'أدخل بريدًا إلكترونيًا أو رقم هاتف صحيحًا',
      passwordTooShort: 'يجب ألا تقل كلمة المرور عن 6 أحرف',
      passwordMismatch: 'كلمتا المرور غير متطابقتين',
      acceptTermsRequired: 'يجب الموافقة على الشروط للمتابعة',
      invalidCode: 'رمز غير صحيح. حاول مرة أخرى.',
      generic: 'حدث خطأ ما. حاول مرة أخرى.',
    },
  },

  home: {
    greeting: 'مرحباً، {{name}} 👋',
    guest: 'ضيف',
    motivation: {
      streak: '{{count}} أيام متتالية',
      quotes: [
        'كل محاضرة تنهيها اليوم تجعلك أقرب لفهم مريضك غدًا.',
        'الاستمرارية أهم من الشدة. واصل التقدم كل يوم.',
        'التقدم اليومي البسيط يصنع الإتقان مع الوقت.',
        'أفضل الأطباء كانوا طلابًا لم يستسلموا يومًا.',
        'راجع القليل كل يوم وستصبح الامتحانات مجرد إجراء روتيني.',
      ],
    },
    progress: {
      title: 'تقدم التعلم',
      overall: 'التقدم العام',
      lectures: '{{completed}} / {{total}} محاضرة',
      quizzes: '{{completed}} / {{total}} اختبار',
    },
    continueLearning: {
      title: 'متابعة التعلم',
      continue: 'متابعة',
      allCaughtUp: 'أنت في المقدمة! لا يوجد شيء متبقٍ الآن.',
    },
    subjects: {
      title: 'المواد الدراسية',
      seeAll: 'عرض الكل',
      lecturesCount: '{{count}} محاضرة',
    },
    freeLectures: {
      title: 'محاضرات مجانية',
      free: 'مجاني',
      watch: 'مشاهدة',
    },
    upcomingQuizzes: {
      title: 'الاختبارات القادمة',
      empty: 'لا توجد اختبارات قادمة حاليًا',
      today: 'اليوم',
      daysRemaining: 'يتبقى {{count}} أيام',
      dayRemaining: 'يتبقى يوم واحد',
    },
    leaderboard: {
      title: 'لوحة الصدارة',
      yourRank: 'ترتيبك',
      points: '{{count}} نقطة',
      viewFull: 'عرض لوحة الصدارة الكاملة',
    },
    ai: {
      title: 'تحتاج مساعدة في فهم موضوع؟',
      subtitle: 'اسأل الذكاء الاصطناعي أي وقت تريد.',
      openAssistant: 'فتح المساعد الذكي',
    },
    announcements: {
      title: 'أحدث الإعلانات',
    },
  },

  profile: {
    title: 'الملف الشخصي',
    logout: 'تسجيل الخروج',
  },
};

export default ar;
