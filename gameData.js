// بيانات اللعبة: الشخصيات + فئات الكلمات + بطاقات الألعاب

export const CHARACTERS = [
  { id: 'spark', name: 'شرارة', nameEn: 'Spark', emoji: '⚡', price: 0, ring: 'from-cyan-300 to-fuchsia-400' },
  { id: 'moon', name: 'قمر', nameEn: 'Moon', emoji: '🌙', price: 0, ring: 'from-violet-300 to-indigo-400' },
  { id: 'flame', name: 'لهب', nameEn: 'Flame', emoji: '🔥', price: 0, ring: 'from-orange-300 to-rose-500' },
  { id: 'fox', name: 'ثعلب', nameEn: 'Fox', emoji: '🦊', price: 50, ring: 'from-orange-300 to-amber-500' },
  { id: 'panda', name: 'باندا', nameEn: 'Panda', emoji: '🐼', price: 50, ring: 'from-slate-200 to-slate-400' },
  { id: 'alien', name: 'فضائي', nameEn: 'Alien', emoji: '👽', price: 50, ring: 'from-lime-300 to-emerald-500' },
  { id: 'robot', name: 'روبوت', nameEn: 'Robot', emoji: '🤖', price: 50, ring: 'from-sky-300 to-blue-600' },
  { id: 'cat', name: 'قط', nameEn: 'Cat', emoji: '🐱', price: 60, ring: 'from-yellow-200 to-orange-400' },
  { id: 'owl', name: 'بومة', nameEn: 'Owl', emoji: '🦉', price: 60, ring: 'from-amber-200 to-yellow-600' },
  { id: 'dragon', name: 'تنين', nameEn: 'Dragon', emoji: '🐉', price: 70, ring: 'from-emerald-300 to-teal-600' },
  { id: 'lion', name: 'أسد', nameEn: 'Lion', emoji: '🦁', price: 70, ring: 'from-yellow-300 to-amber-600' },
  { id: 'wolf', name: 'ذئب', nameEn: 'Wolf', emoji: '🐺', price: 70, ring: 'from-slate-300 to-slate-600' },
  { id: 'ghost', name: 'شبح', nameEn: 'Ghost', emoji: '👻', price: 80, ring: 'from-cyan-100 to-sky-400' },
  { id: 'ninja', name: 'نينجا', nameEn: 'Ninja', emoji: '🥷', price: 80, ring: 'from-zinc-300 to-zinc-600' },
  { id: 'wizard', name: 'ساحر', nameEn: 'Wizard', emoji: '🧙', price: 90, ring: 'from-violet-300 to-purple-700' },
  { id: 'unicorn', name: 'يونيكورن', nameEn: 'Unicorn', emoji: '🦄', price: 90, ring: 'from-pink-200 to-fuchsia-500' },
  { id: 'skull', name: 'جمجمة', nameEn: 'Skull', emoji: '💀', price: 100, ring: 'from-stone-200 to-stone-500' },
  { id: 'octopus', name: 'أخطبوط', nameEn: 'Octopus', emoji: '🐙', price: 110, ring: 'from-rose-300 to-red-600' },
  { id: 'monster', name: 'وحش', nameEn: 'Monster', emoji: '🐲', price: 120, ring: 'from-green-300 to-emerald-700' },
  { id: 'shark', name: 'قرش', nameEn: 'Shark', emoji: '🦈', price: 130, ring: 'from-sky-300 to-cyan-700' },
  { id: 'detective', name: 'محقق', nameEn: 'Detective', emoji: '🕵️', price: 150, ring: 'from-amber-200 to-amber-700' },
  { id: 'sniper', name: 'قناص', nameEn: 'Sniper', emoji: '🎯', price: 160, ring: 'from-red-300 to-rose-700' },
  { id: 'rocket', name: 'صاروخ', nameEn: 'Rocket', emoji: '🚀', price: 180, ring: 'from-indigo-300 to-blue-700' },
  { id: 'king', name: 'ملك', nameEn: 'King', emoji: '👑', price: 200, ring: 'from-amber-300 to-yellow-600' },
  { id: 'phoenix', name: 'عنقاء', nameEn: 'Phoenix', emoji: '🦅', price: 220, ring: 'from-orange-300 to-red-700' },
  { id: 'galaxy', name: 'مجرّة', nameEn: 'Galaxy', emoji: '🌌', price: 250, ring: 'from-fuchsia-300 to-indigo-700' },
]

export const FREE_CHARACTERS = CHARACTERS.filter((c) => c.price === 0).map((c) => c.id)
export const DEFAULT_AVATAR = 'spark'
export const CHARACTER_IDS = CHARACTERS.map((c) => c.id)

export function characterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0]
}

export function characterName(c, lang) {
  return lang === 'en' ? c.nameEn || c.name : c.name
}

const WORDS = {
  football: {
    ar: [
      'ملعب', 'كرة', 'حكم', 'شبكة', 'تسلل', 'ركلة جزاء', 'بطاقة حمراء', 'هدف',
      'مرمى', 'دكة بدلاء', 'كأس', 'منتخب', 'حارس مرمى', 'هاتريك', 'ركنية',
      'تسديدة', 'دوري', 'جمهور', 'مهاجم', 'مدافع', 'إصابة', 'صافرة', 'فيديو الحكم', 'ضربة رأس',
    ],
    en: [
      'Pitch', 'Ball', 'Referee', 'Net', 'Offside', 'Penalty', 'Red card', 'Goal',
      'Goalpost', 'Bench', 'Cup', 'National team', 'Goalkeeper', 'Hat-trick', 'Corner',
      'Shot', 'League', 'Crowd', 'Striker', 'Defender', 'Injury', 'Whistle', 'VAR', 'Header',
    ],
  },
  players: {
    ar: [
      'ميسي', 'رونالدو', 'نيمار', 'محمد صلاح', 'بنزيمة', 'دي بروين', 'مودريتش',
      'مبابي', 'هالاند', 'بوفون', 'زيدان', 'رونالدينيو', 'مارادونا', 'بيليه',
      'كاكا', 'كانتي', 'فان دايك', 'لامين جمال', 'بيكهام', 'إبراهيموفيتش',
      'أشرف حكيمي', 'كورتوا', 'فينيسيوس', 'رودري',
    ],
    en: [
      'Messi', 'Ronaldo', 'Neymar', 'Mohamed Salah', 'Benzema', 'De Bruyne', 'Modric',
      'Mbappé', 'Haaland', 'Buffon', 'Zidane', 'Ronaldinho', 'Maradona', 'Pelé',
      'Kaká', 'Kanté', 'Van Dijk', 'Lamine Yamal', 'Beckham', 'Ibrahimović',
      'Hakimi', 'Courtois', 'Vinícius', 'Rodri',
    ],
  },
  clubs: {
    ar: [
      'ريال مدريد', 'برشلونة', 'مانشستر يونايتد', 'مانشستر سيتي', 'ليفربول',
      'تشيلسي', 'أرسنال', 'يوفنتوس', 'ميلان', 'إنتر ميلان', 'بايرن ميونخ',
      'باريس سان جيرمان', 'الأهلي', 'الهلال', 'الزمالك', 'النصر', 'الاتحاد',
      'بوكا جونيورز', 'بورتو', 'أياكس', 'دورتموند', 'أتلتيكو مدريد', 'روما', 'توتنهام',
    ],
    en: [
      'Real Madrid', 'Barcelona', 'Manchester United', 'Manchester City', 'Liverpool',
      'Chelsea', 'Arsenal', 'Juventus', 'Milan', 'Inter Milan', 'Bayern Munich',
      'Paris Saint-Germain', 'Al Ahly', 'Al Hilal', 'Zamalek', 'Al Nassr', 'Al Ittihad',
      'Boca Juniors', 'Porto', 'Ajax', 'Dortmund', 'Atlético Madrid', 'Roma', 'Tottenham',
    ],
  },
  food: {
    ar: [
      'بيتزا', 'برجر', 'شاورما', 'كبسة', 'مندي', 'فلافل', 'حمص', 'متة', 'قهوة',
      'شاي', 'كنافة', 'بقلاوة', 'مكرونة', 'سوشي', 'دجاج مشوي', 'سمك', 'عسل',
      'شوكولاتة', 'آيس كريم', 'بطيخ', 'فراولة', 'تمر', 'فول', 'عصير مانجو',
    ],
    en: [
      'Pizza', 'Burger', 'Shawarma', 'Kabsa', 'Mandi', 'Falafel', 'Hummus', 'Mate', 'Coffee',
      'Tea', 'Kunafa', 'Baklava', 'Pasta', 'Sushi', 'Grilled chicken', 'Fish', 'Honey',
      'Chocolate', 'Ice cream', 'Watermelon', 'Strawberry', 'Dates', 'Fava beans', 'Mango juice',
    ],
  },
  animals: {
    ar: [
      'أسد', 'نمر', 'فيل', 'زرافة', 'قطة', 'كلب', 'حصان', 'جمل', 'ثعلب', 'ذئب',
      'دلفين', 'قرش', 'نسر', 'بومة', 'ثعبان', 'تمساح', 'ضفدع', 'نحلة', 'نملة',
      'فأر', 'أرنب', 'خروف', 'دب', 'باندا',
    ],
    en: [
      'Lion', 'Tiger', 'Elephant', 'Giraffe', 'Cat', 'Dog', 'Horse', 'Camel', 'Fox', 'Wolf',
      'Dolphin', 'Shark', 'Eagle', 'Owl', 'Snake', 'Crocodile', 'Frog', 'Bee', 'Ant',
      'Mouse', 'Rabbit', 'Sheep', 'Bear', 'Panda',
    ],
  },
  places: {
    ar: [
      'مطعم', 'مطار', 'مستشفى', 'مدرسة', 'ملعب', 'حديقة', 'شاطئ', 'صحراء', 'جبل',
      'مدينة', 'قرية', 'سوق', 'محطة', 'متحف', 'مسجد', 'برج', 'غابة', 'نهر',
      'كهف', 'جزيرة', 'فندق', 'مقهى', 'سينما', 'مدينة ألعاب',
    ],
    en: [
      'Restaurant', 'Airport', 'Hospital', 'School', 'Stadium', 'Park', 'Beach', 'Desert', 'Mountain',
      'City', 'Village', 'Market', 'Station', 'Museum', 'Mosque', 'Tower', 'Forest', 'River',
      'Cave', 'Island', 'Hotel', 'Café', 'Cinema', 'Theme park',
    ],
  },
  movies: {
    ar: [
      'تايتانيك', 'سبايدرمان', 'باتمان', 'سوبرمان', 'هاري بوتر', 'الأفارقة',
      'مهمة مستحيلة', 'سيد الخواتم', 'جوراسيك بارك', 'شريك', 'الأسد الملك',
      'حرب النجوم', 'أفاتار', 'إنسبشن', 'الجوكر', 'موانا', 'إل دورادو',
      'سبونج بوب', 'توم وجيري', 'كرتون', 'أنمي', 'مسلسل تركي', 'نيتفليكس', 'فيلم رعب',
    ],
    en: [
      'Titanic', 'Spider-Man', 'Batman', 'Superman', 'Harry Potter', 'The Avengers',
      'Mission Impossible', 'Lord of the Rings', 'Jurassic Park', 'Shrek', 'The Lion King',
      'Star Wars', 'Avatar', 'Inception', 'Joker', 'Moana', 'El Dorado',
      'SpongeBob', 'Tom & Jerry', 'Cartoon', 'Anime', 'Turkish series', 'Netflix', 'Horror movie',
    ],
  },
  jobs: {
    ar: [
      'طبيب', 'مهندس', 'معلم', 'طيار', 'سائق', 'طاهي', 'شرطي', 'محامي', 'مبرمج',
      'مذيع', 'جزار', 'خياط', 'نجار', 'حارس', 'مصور', 'ممرض', 'صيدلي',
      'مهندس معماري', 'بحار', 'رجل إطفاء', 'محاسب', 'بائع', 'مزارع', 'رسام',
    ],
    en: [
      'Doctor', 'Engineer', 'Teacher', 'Pilot', 'Driver', 'Chef', 'Policeman', 'Lawyer', 'Programmer',
      'Presenter', 'Butcher', 'Tailor', 'Carpenter', 'Guard', 'Photographer', 'Nurse', 'Pharmacist',
      'Architect', 'Sailor', 'Firefighter', 'Accountant', 'Salesperson', 'Farmer', 'Painter',
    ],
  },
}

export const CATEGORIES = [
  { id: 'all', name: 'شامل الجميع', nameEn: 'Everything', emoji: '🎲', words: { ar: [], en: [] } },
  { id: 'football', name: 'كرة القدم', nameEn: 'Football', emoji: '⚽', words: WORDS.football },
  { id: 'players', name: 'اللاعبون', nameEn: 'Players', emoji: '👟', words: WORDS.players },
  { id: 'clubs', name: 'الأندية', nameEn: 'Clubs', emoji: '🛡️', words: WORDS.clubs },
  { id: 'food', name: 'الطعام', nameEn: 'Food', emoji: '🍕', words: WORDS.food },
  { id: 'animals', name: 'الحيوانات', nameEn: 'Animals', emoji: '🐾', words: WORDS.animals },
  { id: 'places', name: 'الأماكن', nameEn: 'Places', emoji: '🌍', words: WORDS.places },
  { id: 'movies', name: 'أفلام ومسلسلات', nameEn: 'Movies & series', emoji: '🎬', words: WORDS.movies },
  { id: 'jobs', name: 'المهن', nameEn: 'Jobs', emoji: '🧰', words: WORDS.jobs },
]

export const ALL_WORDS = {
  ar: Object.values(WORDS).reduce((acc, w) => acc.concat(w.ar), []),
  en: Object.values(WORDS).reduce((acc, w) => acc.concat(w.en), []),
}

export function wordsForCategory(categoryId, lang) {
  const l = lang === 'en' ? 'en' : 'ar'
  if (categoryId === 'all') return ALL_WORDS[l]
  const cat = CATEGORIES.find((c) => c.id === categoryId)
  return cat && cat.words[l] && cat.words[l].length ? cat.words[l] : ALL_WORDS[l]
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0]
}

export function categoryName(cat, lang) {
  return lang === 'en' ? cat.nameEn || cat.name : cat.name
}

// ── بطاقات «وهج الكلمة»: كلمة سرية + ثلاث كلمات محظورة ──────────────
export const GLOW_CARDS = [
  { w: 'بيتزا', wEn: 'Pizza', f: ['عجين', 'جبن', 'إيطاليا'], fEn: ['Dough', 'Cheese', 'Italy'], c: 'طعام', cEn: 'Food' },
  { w: 'برجر', wEn: 'Burger', f: ['لحم', 'خبز', 'مطعم سريع'], fEn: ['Meat', 'Bun', 'Fast food'], c: 'طعام', cEn: 'Food' },
  { w: 'شاورما', wEn: 'Shawarma', f: ['دجاج', 'خبز', 'ثوم'], fEn: ['Chicken', 'Bread', 'Garlic'], c: 'طعام', cEn: 'Food' },
  { w: 'كبسة', wEn: 'Kabsa', f: ['أرز', 'لحم', 'بهارات'], fEn: ['Rice', 'Meat', 'Spices'], c: 'طعام', cEn: 'Food' },
  { w: 'فلافل', wEn: 'Falafel', f: ['حمص', 'زيت', 'سمسم'], fEn: ['Chickpeas', 'Oil', 'Sesame'], c: 'طعام', cEn: 'Food' },
  { w: 'كنافة', wEn: 'Kunafa', f: ['جبن', 'سكر', 'فرن'], fEn: ['Cheese', 'Sugar', 'Oven'], c: 'طعام', cEn: 'Food' },
  { w: 'سوشي', wEn: 'Sushi', f: ['أرز', 'سمك', 'اليابان'], fEn: ['Rice', 'Fish', 'Japan'], c: 'طعام', cEn: 'Food' },
  { w: 'آيس كريم', wEn: 'Ice cream', f: ['بارد', 'حليب', 'مخروط'], fEn: ['Cold', 'Milk', 'Cone'], c: 'طعام', cEn: 'Food' },
  { w: 'قهوة', wEn: 'Coffee', f: ['صباح', 'كافيين', 'ساخن'], fEn: ['Morning', 'Caffeine', 'Hot'], c: 'طعام', cEn: 'Food' },
  { w: 'بطيخ', wEn: 'Watermelon', f: ['أحمر', 'صيف', 'بذور'], fEn: ['Red', 'Summer', 'Seeds'], c: 'طعام', cEn: 'Food' },
  { w: 'شوكولاتة', wEn: 'Chocolate', f: ['كاكاو', 'حلو', 'بني'], fEn: ['Cocoa', 'Sweet', 'Brown'], c: 'طعام', cEn: 'Food' },
  { w: 'عسل', wEn: 'Honey', f: ['نحل', 'حلو', 'ذهبي'], fEn: ['Bee', 'Sweet', 'Golden'], c: 'طعام', cEn: 'Food' },
  { w: 'فشار', wEn: 'Popcorn', f: ['ذرة', 'سينما', 'ملح'], fEn: ['Corn', 'Cinema', 'Salt'], c: 'طعام', cEn: 'Food' },
  { w: 'مكرونة', wEn: 'Pasta', f: ['إيطاليا', 'صلصة', 'قمح'], fEn: ['Italy', 'Sauce', 'Wheat'], c: 'طعام', cEn: 'Food' },
  { w: 'ماء', wEn: 'Water', f: ['شرب', 'بارد', 'صافي'], fEn: ['Drink', 'Cold', 'Clear'], c: 'طعام', cEn: 'Food' },

  { w: 'مطار', wEn: 'Airport', f: ['طائرة', 'حقيبة', 'سفر'], fEn: ['Plane', 'Suitcase', 'Travel'], c: 'أماكن', cEn: 'Places' },
  { w: 'مستشفى', wEn: 'Hospital', f: ['طبيب', 'مريض', 'إسعاف'], fEn: ['Doctor', 'Patient', 'Ambulance'], c: 'أماكن', cEn: 'Places' },
  { w: 'مدرسة', wEn: 'School', f: ['طلاب', 'درس', 'معلم'], fEn: ['Students', 'Lesson', 'Teacher'], c: 'أماكن', cEn: 'Places' },
  { w: 'ملعب', wEn: 'Stadium', f: ['كرة', 'جمهور', 'عشب'], fEn: ['Ball', 'Crowd', 'Grass'], c: 'أماكن', cEn: 'Places' },
  { w: 'شاطئ', wEn: 'Beach', f: ['رمل', 'بحر', 'شمس'], fEn: ['Sand', 'Sea', 'Sun'], c: 'أماكن', cEn: 'Places' },
  { w: 'صحراء', wEn: 'Desert', f: ['رمل', 'حرارة', 'جمل'], fEn: ['Sand', 'Heat', 'Camel'], c: 'أماكن', cEn: 'Places' },
  { w: 'جبل', wEn: 'Mountain', f: ['قمة', 'صعود', 'حجر'], fEn: ['Peak', 'Climb', 'Rock'], c: 'أماكن', cEn: 'Places' },
  { w: 'سوق', wEn: 'Market', f: ['بيع', 'شراء', 'أغراض'], fEn: ['Sell', 'Buy', 'Goods'], c: 'أماكن', cEn: 'Places' },
  { w: 'متحف', wEn: 'Museum', f: ['آثار', 'لوحات', 'قديم'], fEn: ['Antiques', 'Paintings', 'Old'], c: 'أماكن', cEn: 'Places' },
  { w: 'جزيرة', wEn: 'Island', f: ['بحر', 'نخيل', 'منعزل'], fEn: ['Sea', 'Palms', 'Remote'], c: 'أماكن', cEn: 'Places' },
  { w: 'غابة', wEn: 'Forest', f: ['أشجار', 'ظلام', 'حيوانات'], fEn: ['Trees', 'Dark', 'Animals'], c: 'أماكن', cEn: 'Places' },
  { w: 'سينما', wEn: 'Cinema', f: ['فيلم', 'فشار', 'شاشة'], fEn: ['Movie', 'Popcorn', 'Screen'], c: 'أماكن', cEn: 'Places' },
  { w: 'فندق', wEn: 'Hotel', f: ['سرير', 'حجز', 'غرفة'], fEn: ['Bed', 'Booking', 'Room'], c: 'أماكن', cEn: 'Places' },
  { w: 'مقهى', wEn: 'Café', f: ['قهوة', 'جلسة', 'أصدقاء'], fEn: ['Coffee', 'Seating', 'Friends'], c: 'أماكن', cEn: 'Places' },

  { w: 'أسد', wEn: 'Lion', f: ['ملك', 'غابة', 'زئير'], fEn: ['King', 'Jungle', 'Roar'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'فيل', wEn: 'Elephant', f: ['خرطوم', 'كبير', 'أفريقيا'], fEn: ['Trunk', 'Big', 'Africa'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'زرافة', wEn: 'Giraffe', f: ['رقبة', 'طويل', 'بقع'], fEn: ['Neck', 'Tall', 'Spots'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'قطة', wEn: 'Cat', f: ['مواء', 'فرو', 'منزل'], fEn: ['Meow', 'Fur', 'Home'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'جمل', wEn: 'Camel', f: ['صحراء', 'سنام', 'تحمّل'], fEn: ['Desert', 'Hump', 'Endurance'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'دلفين', wEn: 'Dolphin', f: ['بحر', 'ذكي', 'قفز'], fEn: ['Sea', 'Smart', 'Jump'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'قرش', wEn: 'Shark', f: ['أسنان', 'بحر', 'خطر'], fEn: ['Teeth', 'Sea', 'Danger'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'نسر', wEn: 'Eagle', f: ['سماء', 'صيد', 'عش'], fEn: ['Sky', 'Hunt', 'Nest'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'بومة', wEn: 'Owl', f: ['ليل', 'عيون', 'حكمة'], fEn: ['Night', 'Eyes', 'Wisdom'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'ثعبان', wEn: 'Snake', f: ['سم', 'زحف', 'لسان'], fEn: ['Venom', 'Crawl', 'Tongue'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'تمساح', wEn: 'Crocodile', f: ['نهر', 'أسنان', 'أخضر'], fEn: ['River', 'Teeth', 'Green'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'نحلة', wEn: 'Bee', f: ['عسل', 'لسع', 'زهرة'], fEn: ['Honey', 'Sting', 'Flower'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'أرنب', wEn: 'Rabbit', f: ['جزر', 'قفز', 'أذن'], fEn: ['Carrot', 'Hop', 'Ear'], c: 'حيوانات', cEn: 'Animals' },
  { w: 'باندا', wEn: 'Panda', f: ['صيني', 'أسود', 'خيزران'], fEn: ['Chinese', 'Black', 'Bamboo'], c: 'حيوانات', cEn: 'Animals' },

  { w: 'مطر', wEn: 'Rain', f: ['سحاب', 'ماء', 'مظلة'], fEn: ['Cloud', 'Water', 'Umbrella'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'ثلج', wEn: 'Snow', f: ['بارد', 'أبيض', 'شتاء'], fEn: ['Cold', 'White', 'Winter'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'بركان', wEn: 'Volcano', f: ['حمم', 'ثوران', 'حرارة'], fEn: ['Lava', 'Eruption', 'Heat'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'شمس', wEn: 'Sun', f: ['نهار', 'ضوء', 'حرارة'], fEn: ['Day', 'Light', 'Heat'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'قوس قزح', wEn: 'Rainbow', f: ['ألوان', 'مطر', 'سماء'], fEn: ['Colors', 'Rain', 'Sky'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'عاصفة', wEn: 'Storm', f: ['ريح', 'رعد', 'خطر'], fEn: ['Wind', 'Thunder', 'Danger'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'بحر', wEn: 'Sea', f: ['ملح', 'أمواج', 'سباحة'], fEn: ['Salt', 'Waves', 'Swim'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'شلال', wEn: 'Waterfall', f: ['ماء', 'سقوط', 'صوت'], fEn: ['Water', 'Fall', 'Sound'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'قمر', wEn: 'Moon', f: ['ليل', 'بدر', 'فضاء'], fEn: ['Night', 'Full', 'Space'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'نجوم', wEn: 'Stars', f: ['ليل', 'سماء', 'لامع'], fEn: ['Night', 'Sky', 'Shiny'], c: 'طبيعة', cEn: 'Nature' },
  { w: 'ضباب', wEn: 'Fog', f: ['غموض', 'رؤية', 'صباح'], fEn: ['Mystery', 'Vision', 'Morning'], c: 'طبيعة', cEn: 'Nature' },

  { w: 'يجري', wEn: 'Run', f: ['قدم', 'سرعة', 'تعرّق'], fEn: ['Foot', 'Speed', 'Sweat'], c: 'أفعال', cEn: 'Actions' },
  { w: 'ينام', wEn: 'Sleep', f: ['سرير', 'حلم', 'ليل'], fEn: ['Bed', 'Dream', 'Night'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يسبح', wEn: 'Swim', f: ['ماء', 'يدين', 'مسبح'], fEn: ['Water', 'Arms', 'Pool'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يطبخ', wEn: 'Cook', f: ['مطبخ', 'نار', 'طعام'], fEn: ['Kitchen', 'Fire', 'Food'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يقفز', wEn: 'Jump', f: ['هواء', 'رجل', 'عالي'], fEn: ['Air', 'Leg', 'High'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يبكي', wEn: 'Cry', f: ['دموع', 'حزن', 'عين'], fEn: ['Tears', 'Sad', 'Eye'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يضحك', wEn: 'Laugh', f: ['صوت', 'سن', 'فرح'], fEn: ['Sound', 'Teeth', 'Joy'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يصرخ', wEn: 'Shout', f: ['صوت', 'عالي', 'غضب'], fEn: ['Voice', 'Loud', 'Anger'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يقرأ', wEn: 'Read', f: ['كتاب', 'عين', 'صفحات'], fEn: ['Book', 'Eye', 'Pages'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يكتب', wEn: 'Write', f: ['قلم', 'ورق', 'حروف'], fEn: ['Pen', 'Paper', 'Letters'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يرقص', wEn: 'Dance', f: ['موسيقى', 'حركة', 'حفلة'], fEn: ['Music', 'Move', 'Party'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يصوّر', wEn: 'Photograph', f: ['كاميرا', 'صورة', 'ضوء'], fEn: ['Camera', 'Photo', 'Light'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يغني', wEn: 'Sing', f: ['صوت', 'لحن', 'ميكروفون'], fEn: ['Voice', 'Tune', 'Mic'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يقود', wEn: 'Drive', f: ['سيارة', 'طريق', 'مقود'], fEn: ['Car', 'Road', 'Wheel'], c: 'أفعال', cEn: 'Actions' },
  { w: 'يهرب', wEn: 'Escape', f: ['خوف', 'جري', 'مطاردة'], fEn: ['Fear', 'Running', 'Chase'], c: 'أفعال', cEn: 'Actions' },

  { w: 'طبيب', wEn: 'Doctor', f: ['مستشفى', 'دواء', 'مريض'], fEn: ['Hospital', 'Medicine', 'Patient'], c: 'مهن', cEn: 'Jobs' },
  { w: 'مهندس', wEn: 'Engineer', f: ['مخطط', 'بناء', 'حساب'], fEn: ['Plan', 'Building', 'Math'], c: 'مهن', cEn: 'Jobs' },
  { w: 'معلم', wEn: 'Teacher', f: ['مدرسة', 'درس', 'طلاب'], fEn: ['School', 'Lesson', 'Students'], c: 'مهن', cEn: 'Jobs' },
  { w: 'طيار', wEn: 'Pilot', f: ['طائرة', 'سماء', 'مطار'], fEn: ['Plane', 'Sky', 'Airport'], c: 'مهن', cEn: 'Jobs' },
  { w: 'طاهٍ', wEn: 'Chef', f: ['مطبخ', 'طبخ', 'مريلة'], fEn: ['Kitchen', 'Cooking', 'Apron'], c: 'مهن', cEn: 'Jobs' },
  { w: 'شرطي', wEn: 'Police officer', f: ['أمن', 'قانون', 'بلاغ'], fEn: ['Safety', 'Law', 'Report'], c: 'مهن', cEn: 'Jobs' },
  { w: 'محامٍ', wEn: 'Lawyer', f: ['محكمة', 'قاضي', 'دفاع'], fEn: ['Court', 'Judge', 'Defense'], c: 'مهن', cEn: 'Jobs' },
  { w: 'مبرمج', wEn: 'Programmer', f: ['كمبيوتر', 'كود', 'شاشة'], fEn: ['Computer', 'Code', 'Screen'], c: 'مهن', cEn: 'Jobs' },
  { w: 'نجار', wEn: 'Carpenter', f: ['خشب', 'مطرقة', 'كرسي'], fEn: ['Wood', 'Hammer', 'Chair'], c: 'مهن', cEn: 'Jobs' },
  { w: 'مزارع', wEn: 'Farmer', f: ['حقل', 'محصول', 'أرض'], fEn: ['Field', 'Crop', 'Land'], c: 'مهن', cEn: 'Jobs' },
  { w: 'رسام', wEn: 'Painter', f: ['لوحة', 'ألوان', 'فرشاة'], fEn: ['Canvas', 'Colors', 'Brush'], c: 'مهن', cEn: 'Jobs' },

  { w: 'كرة قدم', wEn: 'Football', f: ['ملعب', 'هدف', 'حكم'], fEn: ['Pitch', 'Goal', 'Referee'], c: 'رياضة', cEn: 'Sports' },
  { w: 'سباحة', wEn: 'Swimming', f: ['ماء', 'مسبح', 'سرعة'], fEn: ['Water', 'Pool', 'Speed'], c: 'رياضة', cEn: 'Sports' },
  { w: 'ملاكمة', wEn: 'Boxing', f: ['قفاز', 'حلقة', 'ضربة'], fEn: ['Glove', 'Ring', 'Punch'], c: 'رياضة', cEn: 'Sports' },
  { w: 'تنس', wEn: 'Tennis', f: ['مضرب', 'شبكة', 'ملعب'], fEn: ['Racket', 'Net', 'Court'], c: 'رياضة', cEn: 'Sports' },
  { w: 'كرة سلة', wEn: 'Basketball', f: ['سلة', 'طويل', 'ملعب'], fEn: ['Hoop', 'Tall', 'Court'], c: 'رياضة', cEn: 'Sports' },
  { w: 'ركوب دراجة', wEn: 'Cycling', f: ['عجلتان', 'طريق', 'دوّاسة'], fEn: ['Wheels', 'Road', 'Pedal'], c: 'رياضة', cEn: 'Sports' },
  { w: 'كاراتيه', wEn: 'Karate', f: ['حزام', 'قتال', 'اليابان'], fEn: ['Belt', 'Fight', 'Japan'], c: 'رياضة', cEn: 'Sports' },
  { w: 'تسلّق', wEn: 'Climbing', f: ['جبل', 'حبل', 'ارتفاع'], fEn: ['Mountain', 'Rope', 'Height'], c: 'رياضة', cEn: 'Sports' },
  { w: 'تزلّج', wEn: 'Skiing', f: ['ثلج', 'لوح', 'توازن'], fEn: ['Snow', 'Board', 'Balance'], c: 'رياضة', cEn: 'Sports' },
  { w: 'رماية', wEn: 'Archery', f: ['سهم', 'هدف', 'تركيز'], fEn: ['Arrow', 'Target', 'Focus'], c: 'رياضة', cEn: 'Sports' },
]

export function glowCardView(card, lang) {
  if (lang === 'en') {
    return { w: card.wEn || card.w, f: card.fEn || card.f, c: card.cEn || card.c }
  }
  return { w: card.w, f: card.f, c: card.c }
}

// صورة أغلفة الألعاب (شبكة 2×2) — نسخة الجاسوس منها
export const COVERS_URL =
  'https://api.whacka.app/storage/v1/object/public/app-images/projects/f783a9c7-4748-4524-957b-9a4529af63bf/gen-f4eb4fd8-1796311452777.webp'

export const GAME_LOGOS = {
  bomb: 'https://api.whacka.app/storage/v1/object/public/app-images/projects/f783a9c7-4748-4524-957b-9a4529af63bf/gen-dc2e02cb-1796319220422.webp',
  glow: 'https://api.whacka.app/storage/v1/object/public/app-images/projects/f783a9c7-4748-4524-957b-9a4529af63bf/gen-a4478305-1796319217520.webp',
  spark: 'https://api.whacka.app/storage/v1/object/public/app-images/projects/f783a9c7-4748-4524-957b-9a4529af63bf/gen-e38826b6-1796319216893.webp',
}

export const GAMES = [
  {
    id: 'bomb',
    name: 'قنبلة الحروف',
    nameEn: 'Letter Bomb',
    tagline: 'مرّر القنبلة قبل أن تنفجر',
    taglineEn: 'Pass the bomb before it blows',
    emoji: '💣',
    hue: 'from-amber-400 via-orange-500 to-rose-600',
    glow: 'rgba(255,170,40,0.55)',
    logo: GAME_LOGOS.bomb,
    cover: null,
    path: '/bomb',
    available: true,
  },
  {
    id: 'glow',
    name: 'وهج الكلمة',
    nameEn: 'Word Glow',
    tagline: 'اشرح… بدون الكلمات المحظورة',
    taglineEn: 'Explain it without the banned words',
    emoji: '✨',
    hue: 'from-lime-300 via-emerald-400 to-teal-600',
    glow: 'rgba(80,255,190,0.5)',
    logo: GAME_LOGOS.glow,
    cover: null,
    path: '/glow',
    available: true,
  },
  {
    id: 'spark',
    name: 'وميض',
    nameEn: 'Spark',
    tagline: 'سؤال سريع… جاوب قبل أن ينطفئ الوميض',
    taglineEn: 'Quick question — answer before the glow dies',
    emoji: '⚡',
    hue: 'from-cyan-300 via-sky-500 to-indigo-600',
    glow: 'rgba(0,231,255,0.55)',
    logo: GAME_LOGOS.spark,
    cover: null,
    path: '/spark',
    available: true,
  },
  {
    id: 'spy',
    name: 'الجاسوس بيننا',
    nameEn: 'Spy Among Us',
    tagline: 'سؤال واحد يكشف كل شيء',
    taglineEn: 'One question reveals everything',
    emoji: '🕵️',
    hue: 'from-fuchsia-400 via-purple-500 to-indigo-700',
    glow: 'rgba(255,43,145,0.55)',
    logo: null,
    cover: '100% 100%',
    path: '/spy',
    available: true,
  },
]

export function gameById(id) {
  return GAMES.find((g) => g.id === id) || GAMES[0]
}

export function gameName(g, lang) {
  return lang === 'en' ? g.nameEn || g.name : g.name
}

export function gameTagline(g, lang) {
  return lang === 'en' ? g.taglineEn || g.tagline : g.tagline
}
