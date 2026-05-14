import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../data/lingua-learn.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

export function initDb(): void {
  const database = getDb();

  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username VARCHAR(50) NOT NULL UNIQUE,
      email VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      avatar VARCHAR(255) DEFAULT '/avatars/default.png',
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      streak_days INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS user_languages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      language VARCHAR(10) NOT NULL,
      level VARCHAR(20) DEFAULT 'beginner',
      is_active BOOLEAN DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, language)
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title VARCHAR(200) NOT NULL,
      language VARCHAR(10) NOT NULL,
      level VARCHAR(20) NOT NULL,
      description TEXT,
      thumbnail VARCHAR(255),
      total_units INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS course_units (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      title VARCHAR(200) NOT NULL,
      type VARCHAR(20) NOT NULL CHECK(type IN ('vocabulary','grammar','speaking','listening')),
      unit_order INTEGER NOT NULL,
      content TEXT,
      FOREIGN KEY (course_id) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS vocabulary_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unit_id INTEGER NOT NULL,
      word VARCHAR(100) NOT NULL,
      translation VARCHAR(200) NOT NULL,
      pronunciation VARCHAR(200),
      example_sentence TEXT,
      audio_url VARCHAR(255),
      FOREIGN KEY (unit_id) REFERENCES course_units(id)
    );

    CREATE TABLE IF NOT EXISTS grammar_exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unit_id INTEGER NOT NULL,
      type VARCHAR(20) NOT NULL,
      question TEXT NOT NULL,
      options TEXT,
      correct_answer VARCHAR(200) NOT NULL,
      explanation TEXT,
      FOREIGN KEY (unit_id) REFERENCES course_units(id)
    );

    CREATE TABLE IF NOT EXISTS speaking_exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unit_id INTEGER NOT NULL,
      sentence TEXT NOT NULL,
      translation TEXT,
      audio_url VARCHAR(255),
      FOREIGN KEY (unit_id) REFERENCES course_units(id)
    );

    CREATE TABLE IF NOT EXISTS listening_exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unit_id INTEGER NOT NULL,
      audio_url VARCHAR(255),
      transcript TEXT,
      questions TEXT,
      FOREIGN KEY (unit_id) REFERENCES course_units(id)
    );

    CREATE TABLE IF NOT EXISTS learning_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      unit_id INTEGER NOT NULL,
      status VARCHAR(20) DEFAULT 'in_progress',
      score INTEGER DEFAULT 0,
      xp_earned INTEGER DEFAULT 0,
      completed_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (unit_id) REFERENCES course_units(id),
      UNIQUE(user_id, unit_id)
    );

    CREATE TABLE IF NOT EXISTS word_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      word_id INTEGER NOT NULL,
      status VARCHAR(20) DEFAULT 'new',
      review_count INTEGER DEFAULT 0,
      last_reviewed DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (word_id) REFERENCES vocabulary_items(id),
      UNIQUE(user_id, word_id)
    );

    CREATE TABLE IF NOT EXISTS user_streaks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      date DATE NOT NULL,
      minutes INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, date)
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      icon VARCHAR(50),
      category VARCHAR(20) NOT NULL,
      target INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS user_achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      achievement_id INTEGER NOT NULL,
      unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (achievement_id) REFERENCES achievements(id),
      UNIQUE(user_id, achievement_id)
    );

    CREATE TABLE IF NOT EXISTS community_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      language VARCHAR(10),
      images TEXT DEFAULT '[]',
      likes INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS post_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      post_id INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (post_id) REFERENCES community_posts(id),
      UNIQUE(user_id, post_id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (post_id) REFERENCES community_posts(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_user_languages_user ON user_languages(user_id);
    CREATE INDEX IF NOT EXISTS idx_courses_language ON courses(language);
    CREATE INDEX IF NOT EXISTS idx_course_units_course ON course_units(course_id);
    CREATE INDEX IF NOT EXISTS idx_learning_progress_user ON learning_progress(user_id);
    CREATE INDEX IF NOT EXISTS idx_community_posts_language ON community_posts(language);
    CREATE INDEX IF NOT EXISTS idx_user_streaks_user_date ON user_streaks(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_word_progress_user ON word_progress(user_id);
  `);
}

export function seedDb(): void {
  const database = getDb();

  const courseCount = database.prepare('SELECT COUNT(*) as count FROM courses').get() as { count: number };
  if (courseCount.count > 0) return;

  const achievements = [
    { name: '初次打卡', description: '完成第一次学习打卡', icon: 'sun', category: 'streak', target: 1 },
    { name: '连续7天', description: '连续打卡7天', icon: 'flame', category: 'streak', target: 7 },
    { name: '连续30天', description: '连续打卡30天', icon: 'zap', category: 'streak', target: 30 },
    { name: '词汇新手', description: '学习50个单词', icon: 'book', category: 'vocabulary', target: 50 },
    { name: '词汇达人', description: '学习200个单词', icon: 'book-open', category: 'vocabulary', target: 200 },
    { name: '语法学徒', description: '完成20道语法练习', icon: 'pencil', category: 'grammar', target: 20 },
    { name: '语法大师', description: '完成100道语法练习', icon: 'pen-tool', category: 'grammar', target: 100 },
    { name: '口语新星', description: '完成10次口语练习', icon: 'mic', category: 'speaking', target: 10 },
    { name: '听力能手', description: '完成15次听力练习', icon: 'headphones', category: 'listening', target: 15 },
    { name: '社区之星', description: '发布5条社区动态', icon: 'message-square', category: 'community', target: 5 },
  ];

  const insertAchievement = database.prepare(
    'INSERT INTO achievements (name, description, icon, category, target) VALUES (?, ?, ?, ?, ?)'
  );
  for (const a of achievements) {
    insertAchievement.run(a.name, a.description, a.icon, a.category, a.target);
  }

  const englishCourses = [
    {
      title: '英语入门基础',
      language: 'en',
      level: 'beginner',
      description: '从零开始学习英语，掌握基础词汇和日常会话',
      thumbnail: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400&h=300&fit=crop',
      total_units: 6,
    },
    {
      title: '英语中级进阶',
      language: 'en',
      level: 'intermediate',
      description: '提升英语语法和表达能力，进行复杂对话',
      thumbnail: 'https://images.unsplash.com/photo-1523050854058-8df90110c7f1?w=400&h=300&fit=crop',
      total_units: 6,
    },
    {
      title: '英语高级流利',
      language: 'en',
      level: 'advanced',
      description: '精通英语，掌握学术和商务英语',
      thumbnail: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=300&fit=crop',
      total_units: 6,
    },
  ];

  const japaneseCourses = [
    {
      title: '日语入门基础',
      language: 'ja',
      level: 'beginner',
      description: '学习五十音图，掌握基础日语会话',
      thumbnail: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&h=300&fit=crop',
      total_units: 6,
    },
    {
      title: '日语中级进阶',
      language: 'ja',
      level: 'intermediate',
      description: '学习日语语法，能够进行日常交流',
      thumbnail: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=300&fit=crop',
      total_units: 6,
    },
    {
      title: '日语高级会话',
      language: 'ja',
      level: 'advanced',
      description: '精通日语，掌握敬语和商务日语',
      thumbnail: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=300&fit=crop',
      total_units: 6,
    },
  ];

  const koreanCourses = [
    {
      title: '韩语入门基础',
      language: 'ko',
      level: 'beginner',
      description: '学习韩语字母，掌握基础发音和日常用语',
      thumbnail: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=400&h=300&fit=crop',
      total_units: 6,
    },
    {
      title: '韩语中级进阶',
      language: 'ko',
      level: 'intermediate',
      description: '学习韩语语法，能够进行日常对话',
      thumbnail: 'https://images.unsplash.com/photo-1556237540-7e984c1bdb64?w=400&h=300&fit=crop',
      total_units: 6,
    },
    {
      title: '韩语高级流利',
      language: 'ko',
      level: 'advanced',
      description: '精通韩语，掌握韩国文化和正式表达',
      thumbnail: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=300&fit=crop',
      total_units: 6,
    },
  ];

  const insertCourse = database.prepare(
    'INSERT INTO courses (title, language, level, description, thumbnail, total_units) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertUnit = database.prepare(
    'INSERT INTO course_units (course_id, title, type, unit_order) VALUES (?, ?, ?, ?)'
  );
  const insertVocab = database.prepare(
    'INSERT INTO vocabulary_items (unit_id, word, translation, pronunciation, example_sentence) VALUES (?, ?, ?, ?, ?)'
  );
  const insertGrammar = database.prepare(
    'INSERT INTO grammar_exercises (unit_id, type, question, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertSpeaking = database.prepare(
    'INSERT INTO speaking_exercises (unit_id, sentence, translation) VALUES (?, ?, ?)'
  );

  const allCourses = [...englishCourses, ...japaneseCourses, ...koreanCourses];

  const englishVocab: Record<number, Array<[string, string, string, string]>> = {
    1: [
      ['hello', '你好', '/ˈhɛˈloʊ/', 'Hello, how are you?'],
      ['goodbye', '再见', '/ɡʊdˈbaɪ/', 'Goodbye, see you tomorrow!'],
      ['thank you', '谢谢', '/θæŋk juː/', 'Thank you for your help.'],
      ['please', '请', '/pliːz/', 'Please sit down.'],
      ['sorry', '对不起', '/ˈsɒri/', 'I am sorry for being late.'],
      ['yes', '是的', '/jɛs/', 'Yes, I agree.'],
      ['no', '不', '/noʊ/', 'No, thank you.'],
      ['water', '水', '/ˈwɔːtər/', 'Can I have some water?'],
      ['food', '食物', '/fuːd/', 'The food is delicious.'],
      ['friend', '朋友', '/frɛnd/', 'She is my best friend.'],
    ],
    2: [
      ['beautiful', '美丽的', '/ˈbjuːtɪfʊl/', 'The sunset is beautiful.'],
      ['important', '重要的', '/ɪmˈpɔːrtənt/', 'This is very important.'],
      ['different', '不同的', '/ˈdɪfərənt/', 'They are very different.'],
      ['wonderful', '精彩的', '/ˈwʌndərfʊl/', 'What a wonderful day!'],
      ['difficult', '困难的', '/ˈdɪfɪkəlt/', 'The exam was difficult.'],
      ['delicious', '美味的', '/dɪˈlɪʃəs/', 'This cake is delicious.'],
      ['morning', '早晨', '/ˈmɔːrnɪŋ/', 'Good morning everyone!'],
      ['evening', '傍晚', '/ˈiːvnɪŋ/', 'Good evening, how was your day?'],
      ['today', '今天', '/təˈdeɪ/', 'Today is a sunny day.'],
      ['tomorrow', '明天', '/təˈmɒroʊ/', 'See you tomorrow!'],
    ],
  };

  const japaneseVocab: Record<number, Array<[string, string, string, string]>> = {
    1: [
      ['こんにちは', '你好', 'konnichiwa', 'こんにちは、元気ですか？'],
      ['ありがとう', '谢谢', 'arigatou', 'ありがとうございます。'],
      ['すみません', '对不起/打扰了', 'sumimasen', 'すみません、駅はどこですか？'],
      ['おはよう', '早上好', 'ohayou', 'おはようございます。'],
      ['こんばんは', '晚上好', 'konbanwa', 'こんばんは、今日は疲れました。'],
      ['さようなら', '再见', 'sayounara', 'さようなら、また明日。'],
      ['はい', '是的', 'hai', 'はい、分かりました。'],
      ['いいえ', '不是', 'iie', 'いいえ、違います。'],
      ['水', '水', 'mizu', '水をください。'],
      ['食べ物', '食物', 'tabemono', 'この食べ物は美味しいです。'],
    ],
    2: [
      ['綺麗', '美丽的', 'kirei', '綺麗な花ですね。'],
      ['大切', '重要的', 'taisetsu', 'これは大切なことです。'],
      ['難しい', '困难的', 'muzukashii', 'この問題は難しいです。'],
      ['美味しい', '美味的', 'oishii', 'このラーメンは美味しいです。'],
      ['楽しい', '快乐的', 'tanoshii', '旅行は楽しいです。'],
      ['今日', '今天', 'kyou', '今日はいい天気です。'],
      ['明日', '明天', 'ashita', '明日会いましょう。'],
      ['友達', '朋友', 'tomodachi', '彼女は私の友達です。'],
      ['先生', '老师', 'sensei', '先生、質問があります。'],
      ['学校', '学校', 'gakkou', '学校に行きます。'],
    ],
  };

  const koreanVocab: Record<number, Array<[string, string, string, string]>> = {
    1: [
      ['안녕하세요', '你好', 'annyeonghaseyo', '안녕하세요, 만나서 반갑습니다.'],
      ['감사합니다', '谢谢', 'gamsahamnida', '도와주셔서 감사합니다.'],
      ['죄송합니다', '对不起', 'joesonghamnida', '죄송합니다, 늦었습니다.'],
      ['네', '是的', 'ne', '네, 알겠습니다.'],
      ['아니요', '不是', 'aniyo', '아니요, 괜찮습니다.'],
      ['물', '水', 'mul', '물 좀 주세요.'],
      ['음식', '食物', 'eumsik', '이 음식이 맛있어요.'],
      ['친구', '朋友', 'chingu', '그녀는 제 친구입니다.'],
      ['오늘', '今天', 'oneul', '오늘 날씨가 좋아요.'],
      ['내일', '明天', 'naeil', '내일 만나요.'],
    ],
    2: [
      ['아름답다', '美丽的', 'areumdapda', '노을이 아름다워요.'],
      ['중요하다', '重要的', 'jungyohada', '이것은 매우 중요해요.'],
      ['어렵다', '困难的', 'eoryeopda', '이 문제가 어려워요.'],
      ['맛있다', '美味的', 'masitda', '이 케이크가 맛있어요.'],
      ['재미있다', '有趣的', 'jaemiitda', '이 영화가 재미있어요.'],
      ['행복하다', '幸福的', 'haengbokada', '가족과 함께 있어 행복해요.'],
      ['학교', '学校', 'hakgyo', '학교에 가요.'],
      ['선생님', '老师', 'seonsaengnim', '선생님, 질문이 있어요.'],
      ['가방', '包', 'gabang', '이 가방이 예뻐요.'],
      ['책', '书', 'chaek', '책을 읽는 것을 좋아해요.'],
    ],
  };

  const grammarData: Record<string, Array<[string, string, string, string, string]>> = {
    en: [
      ['fill-blank', 'She ___ a student.', JSON.stringify(['is', 'am', 'are']), 'is', '第三人称单数用 is'],
      ['multiple-choice', 'Which is correct?', JSON.stringify(['He go to school', 'He goes to school', 'He going school']), 'He goes to school', '第三人称单数动词加 s'],
      ['fill-blank', 'I ___ breakfast at 7 AM.', JSON.stringify(['have', 'has', 'having']), 'have', '第一人称用 have'],
      ['multiple-choice', 'Choose the correct past tense:', JSON.stringify(['goed', 'went', 'gone']), 'went', 'go 的过去式是 went'],
      ['fill-blank', 'They ___ playing football now.', JSON.stringify(['is', 'are', 'am']), 'are', '复数主语用 are'],
      ['error-correction', '找出错误：She don\'t like coffee.', '', "She doesn't like coffee.", '第三人称否定用 doesn\'t'],
    ],
    ja: [
      ['fill-blank', '私は学生___。', JSON.stringify(['です', 'ます', 'いました']), 'です', '丁寧な断定表現には「です」を使う'],
      ['multiple-choice', '正しいのはどれ？', JSON.stringify(['私は本を読む', '私本を読む', '私が本読む']), '私は本を読む', '日本語は「私は〜を〜する」の語順'],
      ['fill-blank', '昨日、映画___見ました。', JSON.stringify(['を', 'が', 'は']), 'を', '動作の目的語には「を」を使う'],
      ['multiple-choice', '正しい助詞は？', JSON.stringify(['公園で遊ぶ', '公園を遊ぶ', '公園が遊ぶ']), '公園で遊ぶ', '場所での動作には「で」を使う'],
      ['fill-blank', 'これは本___。', JSON.stringify(['です', 'ます', 'でした']), 'です', '名詞文の丁寧な断定'],
    ],
    ko: [
      ['fill-blank', '저는 학생___.', JSON.stringify(['입니다', '습니다', '있습니다']), '입니다', '명사 + 입니다 가 정중한 표현'],
      ['multiple-choice', '올바른 것은?', JSON.stringify(['저는 책을 읽어요', '저 책 읽어요', '저는 책 읽다']), '저는 책을 읽어요', '한국어는 주어-목적어-동사 순서'],
      ['fill-blank', '학교___갑니다.', JSON.stringify(['에', '에서', '를']), '에', "이동 목적지에는 조사 '에' 사용"],
      ['multiple-choice', '올바른 조사는?', JSON.stringify(['공원에서 놀아요', '공원을 놀아요', '공원이 놀아요']), '공원에서 놀아요', "장소에서의 동작은 '에서' 사용"],
      ['fill-blank', '이것은 연필___.', JSON.stringify(['입니다', '습니다', '있습니다']), '입니다', '명사 + 입니다'],
    ],
  };

  const speakingData: Record<string, Array<[string, string]>> = {
    en: [
      ['Hello, how are you today?', '你好，今天怎么样？'],
      ['I would like to order a coffee, please.', '我想点一杯咖啡。'],
      ['Can you tell me where the station is?', '你能告诉我车站在哪里吗？'],
      ['What time does the movie start?', '电影几点开始？'],
      ['I really enjoyed learning English today.', '我今天真的很享受学习英语。'],
      ['Could you please speak more slowly?', '你能说慢一点吗？'],
    ],
    ja: [
      ['こんにちは、お元気ですか？', '你好，你好吗？'],
      ['すみません、駅はどこですか？', '不好意思，车站在哪里？'],
      ['コーヒーをください。', '请给我一杯咖啡。'],
      ['今日はいい天気ですね。', '今天天气真好呢。'],
      ['日本語の勉強は楽しいです。', '学习日语很有趣。'],
      ['もう一度言ってください。', '请再说一遍。'],
    ],
    ko: [
      ['안녕하세요, 오늘 기분이 어떠세요?', '你好，今天心情怎么样？'],
      ['커피 한 잔 주세요.', '请给我一杯咖啡。'],
      ['역이 어디에 있는지 알려주시겠어요?', '能告诉我车站在哪里吗？'],
      ['오늘 날씨가 정말 좋네요.', '今天天气真好。'],
      ['한국어 공부가 재미있어요.', '学习韩语很有趣。'],
      ['천천히 말씀해 주세요.', '请慢点说。'],
    ],
  };

  const transaction = database.transaction(() => {
    let courseIdx = 0;
    for (const course of allCourses) {
      courseIdx++;
      const result = insertCourse.run(course.title, course.language, course.level, course.description, course.thumbnail, course.total_units);
      const courseId = result.lastInsertRowid as number;

      const lang = course.language;
      const unitTypes: Array<'vocabulary' | 'grammar' | 'speaking' | 'listening'> = ['vocabulary', 'grammar', 'speaking', 'listening'];

      for (let u = 0; u < 6; u++) {
        const unitType = unitTypes[u % 4];
        const unitTitles: Record<string, string[]> = {
          en: ['基础词汇', '基础语法', '日常会话', '听力入门', '进阶词汇', '综合练习'],
          ja: ['基礎語彙', '基礎文法', '日常会話', '聞き取り入門', '応用語彙', '総合練習'],
          ko: ['기초 어휘', '기초 문법', '일상 회화', '듣기 입문', '심화 어휘', '종합 연습'],
        };
        const title = unitTitles[lang]?.[u] || `Unit ${u + 1}`;
        insertUnit.run(courseId, title, unitType, u + 1);
        const unitId = result.lastInsertRowid as number + u + 1;

        const actualUnitId = (courseId - 1) * 6 + u + 1;

        if (unitType === 'vocabulary') {
          const vocabs = lang === 'ja' ? japaneseVocab : lang === 'ko' ? koreanVocab : englishVocab;
          const unitVocabs = vocabs[(u % 2) + 1] || [];
          for (const v of unitVocabs) {
            insertVocab.run(actualUnitId, v[0], v[1], v[2], v[3]);
          }
        }

        if (unitType === 'grammar') {
          const grammars = grammarData[lang] || grammarData['en'];
          const g = grammars[u % grammars.length];
          if (g) {
            insertGrammar.run(actualUnitId, g[0], g[1], g[2], g[3], g[4]);
          }
        }

        if (unitType === 'speaking') {
          const speakings = speakingData[lang] || speakingData['en'];
          const s = speakings[u % speakings.length];
          if (s) {
            insertSpeaking.run(actualUnitId, s[0], s[1]);
          }
        }
      }
    }
  });

  transaction();
}

export function ensureDataDir(): void {
  const dataDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}