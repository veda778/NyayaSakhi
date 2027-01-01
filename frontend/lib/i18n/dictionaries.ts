import type { LanguageCode } from '@/lib/api/types'

export interface LanguageMeta {
  code: LanguageCode
  /** English name */
  name: string
  /** Name in the language itself */
  nativeName: string
  script: string
}

export const languages: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', script: 'Latin' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', script: 'Kannada' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'Telugu' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'Tamil' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', script: 'Devanagari' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', script: 'Bengali' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', script: 'Malayalam' },
]

const en = {
  'nav.home': 'Home',
  'nav.dashboard': 'Dashboard',
  'nav.schemes': 'Scheme Finder',
  'nav.assistant': 'Legal Assistant',
  'nav.emergency': 'Emergency',
  'nav.documents': 'Documents',
  'nav.languages': 'Languages',
  'nav.profile': 'Profile',
  'auth.signIn': 'Sign in',
  'auth.signUp': 'Create account',
  'auth.signOut': 'Sign out',
  'hero.eyebrow': 'Legal awareness for every woman in India',
  'hero.title': 'Know your rights. Claim what is yours.',
  'hero.subtitle':
    'NyayaSakhi explains Indian laws in plain language, finds government schemes you qualify for, and connects you to help when it matters most.',
  'hero.ctaPrimary': 'Ask a legal question',
  'hero.ctaSecondary': 'Find schemes for me',
  'module.schemes.desc': 'Answer a few questions and see government schemes you are eligible for, with official links.',
  'module.assistant.desc': 'Ask about your rights in everyday words and get clear explanations of Indian law.',
  'module.emergency.desc': 'One-tap SOS, verified helplines and the people you trust — always within reach.',
  'module.documents.desc': 'Upload notices or agreements, get simple explanations and checklists of what to bring.',
  'module.languages.desc': 'Use NyayaSakhi in English, Hindi, Kannada, Telugu, Tamil and more.',
  'sos.button': 'SOS',
  'sos.hint': 'In immediate danger? Call 112.',
  'helplines.title': 'Verified helplines',
  'common.disclaimer':
    'NyayaSakhi provides legal information, not legal advice. For your specific case, consult a lawyer or free legal aid (NALSA 15100).',
  'common.language': 'Language',
}

export type TranslationKey = keyof typeof en
type Dictionary = Partial<Record<TranslationKey, string>>

const hi: Dictionary = {
  'nav.home': 'होम',
  'nav.dashboard': 'डैशबोर्ड',
  'nav.schemes': 'योजना खोजें',
  'nav.assistant': 'कानूनी सहायक',
  'nav.emergency': 'आपातकाल',
  'nav.documents': 'दस्तावेज़',
  'nav.languages': 'भाषाएँ',
  'nav.profile': 'प्रोफ़ाइल',
  'auth.signIn': 'साइन इन करें',
  'auth.signUp': 'खाता बनाएँ',
  'auth.signOut': 'साइन आउट',
  'hero.eyebrow': 'भारत की हर महिला के लिए कानूनी जागरूकता',
  'hero.title': 'अपने अधिकार जानें। जो आपका है, उसे पाएँ।',
  'hero.subtitle':
    'न्यायसखी भारतीय कानूनों को सरल भाषा में समझाती है, आपके लिए सरकारी योजनाएँ खोजती है, और ज़रूरत के समय मदद से जोड़ती है।',
  'hero.ctaPrimary': 'कानूनी सवाल पूछें',
  'hero.ctaSecondary': 'मेरे लिए योजनाएँ खोजें',
  'module.schemes.desc': 'कुछ सवालों के जवाब दें और जानें कि आप किन सरकारी योजनाओं के पात्र हैं।',
  'module.assistant.desc': 'अपने अधिकारों के बारे में सरल शब्दों में पूछें और स्पष्ट जवाब पाएँ।',
  'module.emergency.desc': 'एक टैप में SOS, सत्यापित हेल्पलाइन और आपके भरोसेमंद लोग।',
  'module.documents.desc': 'नोटिस या अनुबंध अपलोड करें और उनका सरल अर्थ समझें।',
  'module.languages.desc': 'न्यायसखी को हिंदी, अंग्रेज़ी, कन्नड़, तेलुगु, तमिल और अन्य भाषाओं में उपयोग करें।',
  'sos.button': 'SOS',
  'sos.hint': 'तुरंत खतरे में हैं? 112 पर कॉल करें।',
  'helplines.title': 'सत्यापित हेल्पलाइन',
  'common.disclaimer':
    'न्यायसखी कानूनी जानकारी देती है, कानूनी सलाह नहीं। अपने मामले के लिए वकील या मुफ़्त कानूनी सहायता (NALSA 15100) से संपर्क करें।',
  'common.language': 'भाषा',
}

const kn: Dictionary = {
  'nav.home': 'ಮುಖಪುಟ',
  'nav.dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
  'nav.schemes': 'ಯೋಜನೆ ಹುಡುಕಿ',
  'nav.assistant': 'ಕಾನೂನು ಸಹಾಯಕ',
  'nav.emergency': 'ತುರ್ತು',
  'nav.documents': 'ದಾಖಲೆಗಳು',
  'nav.languages': 'ಭಾಷೆಗಳು',
  'nav.profile': 'ಪ್ರೊಫೈಲ್',
  'auth.signIn': 'ಸೈನ್ ಇನ್',
  'auth.signUp': 'ಖಾತೆ ರಚಿಸಿ',
  'auth.signOut': 'ಸೈನ್ ಔಟ್',
  'hero.eyebrow': 'ಭಾರತದ ಪ್ರತಿಯೊಬ್ಬ ಮಹಿಳೆಗೆ ಕಾನೂನು ಅರಿವು',
  'hero.title': 'ನಿಮ್ಮ ಹಕ್ಕುಗಳನ್ನು ತಿಳಿಯಿರಿ. ನಿಮ್ಮದನ್ನು ಪಡೆಯಿರಿ.',
  'hero.subtitle':
    'ನ್ಯಾಯಸಖಿ ಭಾರತೀಯ ಕಾನೂನುಗಳನ್ನು ಸರಳ ಭಾಷೆಯಲ್ಲಿ ವಿವರಿಸುತ್ತದೆ, ನಿಮಗೆ ಅರ್ಹವಾದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕುತ್ತದೆ ಮತ್ತು ಅಗತ್ಯವಿದ್ದಾಗ ಸಹಾಯಕ್ಕೆ ಸಂಪರ್ಕಿಸುತ್ತದೆ.',
  'hero.ctaPrimary': 'ಕಾನೂನು ಪ್ರಶ್ನೆ ಕೇಳಿ',
  'hero.ctaSecondary': 'ನನಗೆ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ',
  'sos.hint': 'ತಕ್ಷಣದ ಅಪಾಯದಲ್ಲಿದ್ದೀರಾ? 112 ಗೆ ಕರೆ ಮಾಡಿ.',
  'helplines.title': 'ಪರಿಶೀಲಿತ ಸಹಾಯವಾಣಿಗಳು',
  'common.language': 'ಭಾಷೆ',
}

const te: Dictionary = {
  'nav.home': 'హోమ్',
  'nav.dashboard': 'డ్యాష్‌బోర్డ్',
  'nav.schemes': 'పథకాల శోధన',
  'nav.assistant': 'న్యాయ సహాయకుడు',
  'nav.emergency': 'అత్యవసరం',
  'nav.documents': 'పత్రాలు',
  'nav.languages': 'భాషలు',
  'nav.profile': 'ప్రొఫైల్',
  'auth.signIn': 'సైన్ ఇన్',
  'auth.signUp': 'ఖాతా సృష్టించండి',
  'auth.signOut': 'సైన్ అవుట్',
  'hero.eyebrow': 'భారతదేశంలోని ప్రతి మహిళకు న్యాయ అవగాహన',
  'hero.title': 'మీ హక్కులు తెలుసుకోండి. మీది మీరు పొందండి.',
  'hero.subtitle':
    'న్యాయసఖి భారతీయ చట్టాలను సరళమైన భాషలో వివరిస్తుంది, మీకు అర్హమైన ప్రభుత్వ పథకాలను కనుగొంటుంది మరియు అవసరమైనప్పుడు సహాయంతో కలుపుతుంది.',
  'hero.ctaPrimary': 'న్యాయ ప్రశ్న అడగండి',
  'hero.ctaSecondary': 'నాకు పథకాలు కనుగొనండి',
  'sos.hint': 'తక్షణ ప్రమాదంలో ఉన్నారా? 112 కి కాల్ చేయండి.',
  'helplines.title': 'ధృవీకరించిన హెల్ప్‌లైన్‌లు',
  'common.language': 'భాష',
}

const ta: Dictionary = {
  'nav.home': 'முகப்பு',
  'nav.dashboard': 'டாஷ்போர்டு',
  'nav.schemes': 'திட்டத் தேடல்',
  'nav.assistant': 'சட்ட உதவியாளர்',
  'nav.emergency': 'அவசரம்',
  'nav.documents': 'ஆவணங்கள்',
  'nav.languages': 'மொழிகள்',
  'nav.profile': 'சுயவிவரம்',
  'auth.signIn': 'உள்நுழைக',
  'auth.signUp': 'கணக்கை உருவாக்கு',
  'auth.signOut': 'வெளியேறு',
  'hero.eyebrow': 'இந்தியாவின் ஒவ்வொரு பெண்ணுக்கும் சட்ட விழிப்புணர்வு',
  'hero.title': 'உங்கள் உரிமைகளை அறியுங்கள். உங்களுடையதைப் பெறுங்கள்.',
  'hero.subtitle':
    'நியாயசகி இந்தியச் சட்டங்களை எளிய மொழியில் விளக்குகிறது, நீங்கள் தகுதியான அரசுத் திட்டங்களைக் கண்டறிகிறது, தேவைப்படும்போது உதவியுடன் இணைக்கிறது.',
  'hero.ctaPrimary': 'சட்டக் கேள்வி கேளுங்கள்',
  'hero.ctaSecondary': 'எனக்கான திட்டங்களைக் கண்டறி',
  'sos.hint': 'உடனடி ஆபத்தில் உள்ளீர்களா? 112 ஐ அழைக்கவும்.',
  'helplines.title': 'சரிபார்க்கப்பட்ட உதவி எண்கள்',
  'common.language': 'மொழி',
}

const mr: Dictionary = {
  'nav.home': 'मुख्यपृष्ठ',
  'nav.dashboard': 'डॅशबोर्ड',
  'nav.schemes': 'योजना शोधा',
  'nav.assistant': 'कायदेशीर सहाय्यक',
  'nav.emergency': 'आणीबाणी',
  'nav.documents': 'कागदपत्रे',
  'nav.languages': 'भाषा',
  'nav.profile': 'प्रोफाइल',
  'auth.signIn': 'साइन इन',
  'auth.signUp': 'खाते तयार करा',
  'auth.signOut': 'साइन आउट',
  'hero.title': 'तुमचे हक्क जाणा. जे तुमचे आहे ते मिळवा.',
  'hero.ctaPrimary': 'कायदेशीर प्रश्न विचारा',
  'hero.ctaSecondary': 'माझ्यासाठी योजना शोधा',
  'common.language': 'भाषा',
}

const bn: Dictionary = {
  'nav.home': 'হোম',
  'nav.dashboard': 'ড্যাশবোর্ড',
  'nav.schemes': 'প্রকল্প খুঁজুন',
  'nav.assistant': 'আইনি সহায়ক',
  'nav.emergency': 'জরুরি',
  'nav.documents': 'নথিপত্র',
  'nav.languages': 'ভাষা',
  'nav.profile': 'প্রোফাইল',
  'auth.signIn': 'সাইন ইন',
  'auth.signUp': 'অ্যাকাউন্ট তৈরি করুন',
  'auth.signOut': 'সাইন আউট',
  'hero.title': 'আপনার অধিকার জানুন। যা আপনার, তা দাবি করুন।',
  'hero.ctaPrimary': 'আইনি প্রশ্ন করুন',
  'hero.ctaSecondary': 'আমার জন্য প্রকল্প খুঁজুন',
  'common.language': 'ভাষা',
}

const ml: Dictionary = {
  'nav.home': 'ഹോം',
  'nav.dashboard': 'ഡാഷ്ബോർഡ്',
  'nav.schemes': 'പദ്ധതി തിരയൽ',
  'nav.assistant': 'നിയമ സഹായി',
  'nav.emergency': 'അടിയന്തരം',
  'nav.documents': 'രേഖകൾ',
  'nav.languages': 'ഭാഷകൾ',
  'nav.profile': 'പ്രൊഫൈൽ',
  'auth.signIn': 'സൈൻ ഇൻ',
  'auth.signUp': 'അക്കൗണ്ട് സൃഷ്ടിക്കുക',
  'auth.signOut': 'സൈൻ ഔട്ട്',
  'hero.title': 'നിങ്ങളുടെ അവകാശങ്ങൾ അറിയുക. നിങ്ങളുടേത് നേടുക.',
  'hero.ctaPrimary': 'നിയമ ചോദ്യം ചോദിക്കുക',
  'hero.ctaSecondary': 'എനിക്കുള്ള പദ്ധതികൾ കണ്ടെത്തുക',
  'common.language': 'ഭാഷ',
}

/** Missing keys fall back to English. Add keys to `en` first, then translate. */
export const dictionaries: Record<LanguageCode, Dictionary> = { en, hi, kn, te, ta, mr, bn, ml }
export const defaultDictionary = en
