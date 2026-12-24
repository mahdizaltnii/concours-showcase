import type { Concours, LEVELS } from './schema';

export type Lang = 'ar' | 'fr';
export type Method = 'online' | 'online-then-file' | 'file';

const locale = { ar: 'ar-TN', fr: 'fr-TN' } as const;

export const ui = {
  ar: {
    siteName: 'مناظرات تونس',
    homeTitle: 'المناظرات العمومية المفتوحة في تونس',
    homeIntro: 'كل مناظرة مع آخر أجل للترشح، وطريقة الترشح، ورابط البلاغ.',
    otherLang: 'Français',
    count: 'مناظرة',
    postsTotal: 'خطة مفتوحة',
    search: 'ابحث عن وزارة أو خطة',
    level: 'مستواك الدراسي',
    anyLevel: 'كل المستويات',
    how: 'طريقة الترشح',
    anyHow: 'كل الطرق',
    reset: 'مسح الاختيارات',
    none: 'لا توجد مناظرة تطابق اختياراتك.',
    empty: 'لا توجد مناظرات مفتوحة الآن.',
    closesOn: 'آخر أجل',
    opensOn: 'يفتح الترشح يوم',
    open: 'الترشح مفتوح',
    closed: 'أُغلق باب الترشح',
    today: 'آخر يوم للترشح',
    closesIn: 'يُغلق',
    levelUnknown: 'الشهادة المطلوبة: راجع البلاغ',
    posts: 'عدد الخطط',
    exam: 'بداية الاختبارات',
    apply: 'افتح موقع التسجيل',
    notice: 'اقرأ البلاغ الرسمي',
    noNotice: 'لم نجد بعد رابطا مباشرا للبلاغ الرسمي. ابحث عنه على موقع المؤسسة.',
    website: 'موقع المؤسسة',
    steps: 'كيف تترشح',
    address: 'عنوان إرسال الملف',
    addressInvited: 'عنوان الملف الورقي، إذا طُلب منك',
    positions: 'الخطط',
    conditions: 'الشروط',
    documents: 'وثائق الملف',
    sources: 'المصادر',
    updated: 'آخر تحديث',
    unchecked: 'جُمعت هذه المعلومات من الصحافة ومواقع المناظرات ولم تُقارن بعد بالبلاغ الرسمي. راجع البلاغ قبل الترشح.',
    checked: 'تمت مقارنة هذه المعلومات بالبلاغ الرسمي.',
    warning: 'انتبه:',
    back: 'كل المناظرات',
    report: 'أبلغ عن خطأ',
    footer: 'هذا الموقع غير رسمي. البلاغ الذي تنشره المؤسسة هو المرجع الوحيد.',
    notFound: 'هذه الصفحة غير موجودة',
  },
  fr: {
    siteName: 'Concours Tunisie',
    homeTitle: 'Les concours publics ouverts en Tunisie',
    homeIntro: 'Chaque concours avec sa date limite, la façon de postuler et le lien vers l’avis.',
    otherLang: 'العربية',
    count: 'concours',
    postsTotal: 'postes à pourvoir',
    search: 'Chercher un ministère ou un poste',
    level: 'Votre niveau d’études',
    anyLevel: 'Tous les niveaux',
    how: 'Façon de postuler',
    anyHow: 'Toutes les façons',
    reset: 'Effacer les choix',
    none: 'Aucun concours ne correspond à vos choix.',
    empty: 'Aucun concours ouvert pour le moment.',
    closesOn: 'Date limite',
    opensOn: 'Ouvre le',
    open: 'Candidatures ouvertes',
    closed: 'Candidatures closes',
    today: 'Dernier jour pour postuler',
    closesIn: 'Ferme',
    levelUnknown: 'Diplôme demandé : voir l’avis',
    posts: 'Postes',
    exam: 'Début des épreuves',
    apply: 'Ouvrir le site d’inscription',
    notice: 'Lire l’avis officiel',
    noNotice: 'Nous n’avons pas encore de lien direct vers l’avis officiel. Cherchez-le sur le site de l’organisme.',
    website: 'Site de l’organisme',
    steps: 'Comment postuler',
    address: 'Adresse d’envoi du dossier',
    addressInvited: 'Adresse du dossier papier, s’il vous est demandé',
    positions: 'Postes',
    conditions: 'Conditions',
    documents: 'Pièces du dossier',
    sources: 'Sources',
    updated: 'Mis à jour le',
    unchecked: 'Informations tirées de la presse et de sites de concours, pas encore comparées à l’avis officiel. Lisez l’avis avant de postuler.',
    checked: 'Informations comparées à l’avis officiel.',
    warning: 'Attention :',
    back: 'Tous les concours',
    report: 'Signaler une erreur',
    footer: 'Ce site n’est pas officiel. Seul l’avis publié par l’organisme fait foi.',
    notFound: 'Cette page n’existe pas',
  },
} as const;

export const levelNames: Record<Lang, Record<(typeof LEVELS)[number], string>> = {
  ar: {
    school: 'أقل من البكالوريا',
    vocational: 'شهادة تكوين مهني (CAP أو BTP)',
    bac: 'البكالوريا',
    technician: 'تقني سام',
    licence: 'إجازة أو أستاذية',
    master: 'ماجستير',
    engineer: 'مهندس',
    doctorate: 'دكتوراه',
  },
  fr: {
    school: 'Avant le bac',
    vocational: 'CAP ou BTP',
    bac: 'Bac',
    technician: 'Technicien supérieur',
    licence: 'Licence ou maîtrise',
    master: 'Master',
    engineer: 'Ingénieur',
    doctorate: 'Doctorat',
  },
};

export const methodNames: Record<Lang, Record<Method, string>> = {
  ar: {
    online: 'تسجيل عن بعد',
    'online-then-file': 'تسجيل عن بعد ثم إرسال ملف',
    file: 'ملف ورقي بالبريد أو على عين المكان',
  },
  fr: {
    online: 'Inscription en ligne',
    'online-then-file': 'Inscription en ligne, puis dossier à envoyer',
    file: 'Dossier papier, par poste ou sur place',
  },
};

export function methodOf(c: Concours): Method {
  if (!c.apply.online) return 'file';
  return c.apply.paper === 'now' ? 'online-then-file' : 'online';
}

export function formatDay(day: string, lang: Lang, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale[lang], { timeZone: 'UTC', numberingSystem: 'latn', ...options }).format(
    new Date(day),
  );
}

export const fullDay = (day: string, lang: Lang) =>
  formatDay(day, lang, { day: 'numeric', month: 'long', year: 'numeric' });

/** "in 6 days", "tomorrow". */
export function relativeDays(days: number, lang: Lang): string {
  return new Intl.RelativeTimeFormat(`${locale[lang]}-u-nu-latn`, { numeric: 'auto' }).format(days, 'day');
}

/** Lets a search ignore accents and the usual Arabic spelling variants. */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u0640\u064b-\u0655]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[’']/g, ' ');
}
