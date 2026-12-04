// بيانات لعبة «وميض» — أسئلة سريعة + شخصيات نيون

export const SPARK_TYPES = [
  { id: 'list', name: 'اذكر أشياء', nameEn: 'List things', emoji: '🗒️', color: '#00e7ff', soft: 'rgba(0,231,255,0.16)' },
  { id: 'football', name: 'كورة', nameEn: 'Football', emoji: '⚽', color: '#a6ff4d', soft: 'rgba(166,255,77,0.15)' },
  { id: 'food', name: 'أكل وشرب', nameEn: 'Food & drink', emoji: '🍽️', color: '#ffb02e', soft: 'rgba(255,176,46,0.16)' },
  { id: 'travel', name: 'سفر ومصيف', nameEn: 'Travel', emoji: '✈️', color: '#4bb8ff', soft: 'rgba(75,184,255,0.16)' },
  { id: 'info', name: 'معلومات سريعة', nameEn: 'Quick facts', emoji: '💡', color: '#ff4b9e', soft: 'rgba(255,75,158,0.16)' },
  { id: 'names', name: 'أسماء وناس', nameEn: 'Names & people', emoji: '👥', color: '#a97bff', soft: 'rgba(169,123,255,0.16)' },
]

export function sparkType(id) {
  return SPARK_TYPES.find((t) => t.id === id) || SPARK_TYPES[0]
}

// شخصيات اللاعبين في «وميض» هي شخصيات المتجر نفسها (characterById / owner.owned)
export const SPARK_QUESTIONS = [
  // ── اذكر أشياء ──
  { q: 'اذكر ٣ فواكه', qEn: 'Name 3 fruits', t: 'list' },
  { q: 'اذكر ٣ خضروات', qEn: 'Name 3 vegetables', t: 'list' },
  { q: 'اذكر ٣ أشياء في المطبخ', qEn: 'Name 3 things in a kitchen', t: 'list' },
  { q: 'اذكر ٣ حيوانات تعيش في البحر', qEn: 'Name 3 sea animals', t: 'list' },
  { q: 'اذكر ٣ أشياء ترتديها في الشتاء', qEn: 'Name 3 things you wear in winter', t: 'list' },
  { q: 'اذكر ٣ أشياء تجدها في المدرسة', qEn: 'Name 3 things you find at school', t: 'list' },
  { q: 'اذكر ٣ ماركات سيارات', qEn: 'Name 3 car brands', t: 'list' },
  { q: 'اذكر ٣ أشياء تُشحن بالكهرباء', qEn: 'Name 3 things you charge', t: 'list' },
  { q: 'اذكر ٣ أسماء أولاد تبدأ بحرف الميم', qEn: 'Name 3 boy names starting with M', t: 'list' },
  { q: 'اذكر ٣ مدن سعودية', qEn: 'Name 3 Saudi cities', t: 'list' },
  { q: 'اذكر ٣ تطبيقات في جوالك', qEn: 'Name 3 apps on your phone', t: 'list' },
  { q: 'اذكر ٣ أشياء في الحقيبة', qEn: 'Name 3 things in a backpack', t: 'list' },
  { q: 'اذكر ٣ أعضاء في جسم الإنسان', qEn: 'Name 3 human body organs', t: 'list' },
  { q: 'اذكر ٣ أشياء لونها أزرق', qEn: 'Name 3 things that are blue', t: 'list' },
  { q: 'اذكر ٣ وجبات سريعة', qEn: 'Name 3 fast foods', t: 'list' },
  { q: 'اذكر ٣ حشرات', qEn: 'Name 3 insects', t: 'list' },
  { q: 'اذكر ٣ أشياء تفعلها في الصباح', qEn: 'Name 3 things you do in the morning', t: 'list' },
  { q: 'اذكر ٣ رياضات', qEn: 'Name 3 sports', t: 'list' },

  // ── كورة ──
  { q: 'اذكر ٣ لاعبين في ريال مدريد', qEn: 'Name 3 Real Madrid players', t: 'football' },
  { q: 'اذكر ٣ أندية إنجليزية', qEn: 'Name 3 English clubs', t: 'football' },
  { q: 'اذكر ٣ لاعبين معتزلين مشهورين', qEn: 'Name 3 famous retired players', t: 'football' },
  { q: 'اذكر ٣ أندية سعودية', qEn: 'Name 3 Saudi clubs', t: 'football' },
  { q: 'اذكر ٣ ألقاب منتخبات', qEn: 'Name 3 national team nicknames', t: 'football' },
  { q: 'اذكر ٣ لاعبين عرب', qEn: 'Name 3 Arab players', t: 'football' },
  { q: 'اذكر ٣ مراكز في الملعب', qEn: 'Name 3 positions on the pitch', t: 'football' },
  { q: 'اذكر ٣ بطولات أوروبية', qEn: 'Name 3 European tournaments', t: 'football' },
  { q: 'اذكر ٣ أندية إسبانية', qEn: 'Name 3 Spanish clubs', t: 'football' },
  { q: 'اذكر ٣ حراس مرمى مشهورين', qEn: 'Name 3 famous goalkeepers', t: 'football' },
  { q: 'اذكر ٣ أندية إيطالية', qEn: 'Name 3 Italian clubs', t: 'football' },
  { q: 'اذكر ٣ أشياء يستخدمها الحكم', qEn: 'Name 3 things a referee uses', t: 'football' },
  { q: 'اذكر ٣ لاعبين يشتهرون بالسرعة', qEn: 'Name 3 players famous for speed', t: 'football' },
  { q: 'اذكر ٣ ملاعب مشهورة', qEn: 'Name 3 famous stadiums', t: 'football' },
  { q: 'اذكر ٣ أندية ألمانية', qEn: 'Name 3 German clubs', t: 'football' },

  // ── أكل وشرب ──
  { q: 'اذكر ٣ مشروبات ساخنة', qEn: 'Name 3 hot drinks', t: 'food' },
  { q: 'اذكر ٣ أكلات بحرية', qEn: 'Name 3 seafood dishes', t: 'food' },
  { q: 'اذكر ٣ حلويات عربية', qEn: 'Name 3 Arabic sweets', t: 'food' },
  { q: 'اذكر ٣ أكلات إيطالية', qEn: 'Name 3 Italian dishes', t: 'food' },
  { q: 'اذكر ٣ عصائر', qEn: 'Name 3 juices', t: 'food' },
  { q: 'اذكر ٣ أشياء تضاف للشاي', qEn: 'Name 3 things added to tea', t: 'food' },
  { q: 'اذكر ٣ أكلات شعبية سعودية', qEn: 'Name 3 popular Saudi dishes', t: 'food' },
  { q: 'اذكر ٣ بهارات', qEn: 'Name 3 spices', t: 'food' },
  { q: 'اذكر ٣ أشياء في فطور الصباح', qEn: 'Name 3 breakfast items', t: 'food' },
  { q: 'اذكر ٣ أشياء توضع على البيتزا', qEn: 'Name 3 pizza toppings', t: 'food' },
  { q: 'اذكر ٣ مشروبات غازية', qEn: 'Name 3 fizzy drinks', t: 'food' },
  { q: 'اذكر ٣ أنواع مكسرات', qEn: 'Name 3 kinds of nuts', t: 'food' },
  { q: 'اذكر ٣ أكلات تُطبخ في الفرن', qEn: 'Name 3 dishes baked in an oven', t: 'food' },
  { q: 'اذكر ٣ فواكه صيفية', qEn: 'Name 3 summer fruits', t: 'food' },
  { q: 'اذكر ٣ أنواع جبن', qEn: 'Name 3 kinds of cheese', t: 'food' },

  // ── سفر ومصيف ──
  { q: 'اذكر ٣ مدن سياحية عربية', qEn: 'Name 3 Arab tourist cities', t: 'travel' },
  { q: 'اذكر ٣ أشياء تأخذها في حقيبتك', qEn: 'Name 3 things you pack', t: 'travel' },
  { q: 'اذكر ٣ مدن عالمية', qEn: 'Name 3 world cities', t: 'travel' },
  { q: 'اذكر ٣ مدن ساحلية', qEn: 'Name 3 coastal cities', t: 'travel' },
  { q: 'اذكر ٣ أشياء تفعلها في المصيف', qEn: 'Name 3 things you do on holiday', t: 'travel' },
  { q: 'اذكر ٣ جزر مشهورة', qEn: 'Name 3 famous islands', t: 'travel' },
  { q: 'اذكر ٣ أكلات تجربها في السفر', qEn: 'Name 3 dishes to try travelling', t: 'travel' },
  { q: 'اذكر ٣ مدن جبلية', qEn: 'Name 3 mountain cities', t: 'travel' },
  { q: 'اذكر ٣ أشياء في المطار', qEn: 'Name 3 things at the airport', t: 'travel' },
  { q: 'اذكر ٣ معالم أثرية', qEn: 'Name 3 historical landmarks', t: 'travel' },
  { q: 'اذكر ٣ مدن فيها ملاهي عالمية', qEn: 'Name 3 cities with big theme parks', t: 'travel' },
  { q: 'اذكر ٣ صحارى مشهورة', qEn: 'Name 3 famous deserts', t: 'travel' },
  { q: 'اذكر ٣ دول أوروبية', qEn: 'Name 3 European countries', t: 'travel' },
  { q: 'اذكر ٣ مدن في تركيا', qEn: 'Name 3 cities in Turkey', t: 'travel' },
  { q: 'اذكر ٣ أشياء تراها من نافذة الطائرة', qEn: 'Name 3 things you see from a plane window', t: 'travel' },

  // ── معلومات سريعة ──
  { q: 'كم عدد أيام السنة؟', qEn: 'How many days in a year?', t: 'info' },
  { q: 'كم عدد ألوان قوس قزح؟', qEn: 'How many colors in a rainbow?', t: 'info' },
  { q: 'كم عدد لاعبي فريق كرة القدم؟', qEn: 'How many players in a football team?', t: 'info' },
  { q: 'ما عاصمة الإمارات؟', qEn: 'What is the capital of the UAE?', t: 'info' },
  { q: 'كم عدد أشهر السنة؟', qEn: 'How many months in a year?', t: 'info' },
  { q: 'كم عدد أيام الأسبوع؟', qEn: 'How many days in a week?', t: 'info' },
  { q: 'ما أكبر حيوان على الأرض؟', qEn: 'What is the biggest animal on earth?', t: 'info' },
  { q: 'كم عدد حروف اللغة العربية؟', qEn: 'How many letters in the Arabic alphabet?', t: 'info' },
  { q: 'ما أطول نهر في العالم؟', qEn: 'What is the longest river in the world?', t: 'info' },
  { q: 'ما عاصمة المغرب؟', qEn: 'What is the capital of Morocco?', t: 'info' },
  { q: 'كم عدد القارات؟', qEn: 'How many continents are there?', t: 'info' },
  { q: 'ما الحيوان الملقب بسفينة الصحراء؟', qEn: 'Which animal is the ship of the desert?', t: 'info' },
  { q: 'ما أعلى قمة في العالم؟', qEn: 'What is the highest peak in the world?', t: 'info' },
  { q: 'كم عدد كواكب المجموعة الشمسية؟', qEn: 'How many planets in the solar system?', t: 'info' },
  { q: 'كم عدد أسنان الإنسان البالغ؟', qEn: 'How many teeth does an adult have?', t: 'info' },
  { q: 'ما أسرع حيوان بري؟', qEn: 'What is the fastest land animal?', t: 'info' },

  // ── أسماء وناس ──
  { q: 'اذكر ٣ أسماء تبدأ بحرف العين', qEn: 'Name 3 names starting with A', t: 'names' },
  { q: 'اذكر ٣ أسماء بنات تبدأ بحرف النون', qEn: 'Name 3 girls names starting with N', t: 'names' },
  { q: 'اذكر ٣ شخصيات كرتونية', qEn: 'Name 3 cartoon characters', t: 'names' },
  { q: 'اذكر ٣ مغنين عرب', qEn: 'Name 3 Arab singers', t: 'names' },
  { q: 'اذكر ٣ ممثلين عرب', qEn: 'Name 3 Arab actors', t: 'names' },
  { q: 'اذكر ٣ أسماء أولاد قديمة', qEn: 'Name 3 old-fashioned boy names', t: 'names' },
  { q: 'اذكر ٣ بلدان تبدأ بحرف الألف', qEn: 'Name 3 countries starting with A', t: 'names' },
  { q: 'اذكر ٣ لاعبين تبدأ أسماؤهم بحرف الميم', qEn: 'Name 3 players whose names start with M', t: 'names' },
  { q: 'اذكر ٣ أسماء تبدأ بحرف السين', qEn: 'Name 3 names starting with S', t: 'names' },
  { q: 'اذكر ٣ شخصيات ديزني', qEn: 'Name 3 Disney characters', t: 'names' },
  { q: 'اذكر ٣ أسماء بنات تبدأ بحرف اللام', qEn: 'Name 3 girls names starting with L', t: 'names' },
  { q: 'اذكر ٣ أسماء تبدأ بحرف الحاء', qEn: 'Name 3 names starting with H', t: 'names' },
  { q: 'اذكر ٣ مشهورين في تيك توك', qEn: 'Name 3 TikTok celebrities', t: 'names' },
  { q: 'اذكر ٣ شخصيات من الأفلام', qEn: 'Name 3 movie characters', t: 'names' },
  { q: 'اذكر ٣ أسماء لاعبين سعوديين', qEn: 'Name 3 Saudi footballers', t: 'names' },
]

export function sparkQuestionText(q, lang) {
  return lang === 'en' ? q.qEn || q.q : q.q
}
