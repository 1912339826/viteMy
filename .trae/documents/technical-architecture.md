## 1. 架构设计

系统采用前后端分离的 SPA 架构，前端负责交互呈现，后端提供 RESTful API 服务，数据层采用关系型数据库存储结构化数据。

```mermaid
flowchart TD
    A["客户端浏览器"] --> B["React SPA 前端"]
    B --> C["Vite 开发服务器"]
    B --> D["Nginx 生产部署"]
    C --> E["RESTful API"]
    D --> E
    E --> F["Express 后端服务"]
    F --> G["业务逻辑层"]
    G --> H["数据访问层"]
    H --> I["SQLite 数据库"]
    F --> J["文件存储\n（用户录音/头像）"]
```

## 2. 技术选型

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端框架 | React 18 + TypeScript | 组件化开发，类型安全 |
| 构建工具 | Vite 5 | 极速开发服务器和构建 |
| 样式方案 | Tailwind CSS 3 | 原子化 CSS，高效样式开发 |
| 路由管理 | React Router 6 | SPA 路由管理 |
| 状态管理 | Zustand | 轻量级状态管理 |
| 后端框架 | Express 4 | Node.js 轻量级 Web 框架 |
| 数据库 | SQLite | 嵌入式数据库，无需额外部署 |
| ORM | better-sqlite3 | 同步高性能 SQLite 驱动 |
| 认证方案 | JWT + localStorage | 无状态认证 |
| 动画方案 | Framer Motion | React 动画库 |

## 3. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 语种选择、学习摘要、推荐课程 |
| `/login` | 登录页 | 用户登录 |
| `/register` | 注册页 | 用户注册 |
| `/courses/:lang` | 课程中心 | 指定语种的课程列表 |
| `/courses/:lang/:id` | 课程详情 | 课程详细内容 |
| `/learn/:lang/:module` | 互动学习室 | 单词/语法/口语/听力学习模块 |
| `/dashboard` | 学习仪表盘 | 进度追踪、打卡日历、能力分析 |
| `/path` | 学习路径 | 个性化推荐路径 |
| `/community` | 社区广场 | 动态流、话题讨论 |
| `/achievements` | 成就系统 | 徽章墙、排行榜 |
| `/profile` | 个人中心 | 个人资料、设置 |

## 4. API 定义

### 4.1 认证模块

```typescript
// POST /api/auth/register
interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}
interface AuthResponse {
  token: string;
  user: UserProfile;
}

// POST /api/auth/login
interface LoginRequest {
  email: string;
  password: string;
}
interface AuthResponse {
  token: string;
  user: UserProfile;
}

// GET /api/auth/profile
interface UserProfile {
  id: number;
  username: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  streakDays: number;
  joinedLanguages: string[];
  createdAt: string;
}
```

### 4.2 课程模块

```typescript
// GET /api/courses?language=:lang
interface CourseListItem {
  id: number;
  title: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  totalUnits: number;
  completedUnits: number;
  estimatedHours: number;
  thumbnail: string;
}

// GET /api/courses/:id
interface CourseDetail {
  id: number;
  title: string;
  language: string;
  level: string;
  description: string;
  objectives: string[];
  units: CourseUnit[];
}

interface CourseUnit {
  id: number;
  title: string;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  order: number;
  isLocked: boolean;
  isCompleted: boolean;
}
```

### 4.3 学习模块

```typescript
// GET /api/learn/:lang/vocabulary?unit=:unitId
interface VocabularyItem {
  id: number;
  word: string;
  translation: string;
  pronunciation: string;
  exampleSentence: string;
  audioUrl: string;
}

// POST /api/learn/vocabulary/progress
interface VocabProgressRequest {
  wordId: number;
  status: 'known' | 'fuzzy' | 'forgot';
}

// GET /api/learn/:lang/grammar?unit=:unitId
interface GrammarExercise {
  id: number;
  type: 'fill-blank' | 'multiple-choice' | 'error-correction';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

// GET /api/learn/:lang/speaking?unit=:unitId
interface SpeakingExercise {
  id: number;
  sentence: string;
  translation: string;
  audioUrl: string;
}

// POST /api/learn/speaking/score
interface SpeakingScoreRequest {
  exerciseId: number;
  audioData: string; // base64 encoded audio
}
interface SpeakingScoreResponse {
  score: number;
  feedback: string;
}

// GET /api/learn/:lang/listening?unit=:unitId
interface ListeningExercise {
  id: number;
  audioUrl: string;
  transcript: string;
  questions: ListeningQuestion[];
}
interface ListeningQuestion {
  id: number;
  type: 'dictation' | 'comprehension';
  question: string;
  options?: string[];
  correctAnswer: string;
}
```

### 4.4 学习进度模块

```typescript
// GET /api/progress
interface LearningProgress {
  totalCourses: number;
  completedCourses: number;
  totalUnits: number;
  completedUnits: number;
  totalWords: number;
  learnedWords: number;
  totalExercises: number;
  completedExercises: number;
  averageScore: number;
  skillRadar: {
    vocabulary: number;
    grammar: number;
    speaking: number;
    listening: number;
  };
  streakDays: number;
  todayMinutes: number;
  weeklyMinutes: number[];
  calendarData: CalendarDay[];
}

interface CalendarDay {
  date: string;
  minutes: number;
  completed: boolean;
}

// GET /api/progress/languages
interface LanguageProgress {
  language: string;
  level: string;
  progress: number;
  xp: number;
}
```

### 4.5 学习路径模块

```typescript
// POST /api/path/assess
interface AssessmentRequest {
  language: string;
  answers: AssessmentAnswer[];
}
interface AssessmentAnswer {
  questionId: number;
  answer: string;
}
interface AssessmentResponse {
  level: string;
  score: number;
  recommendation: string;
}

// GET /api/path/recommend
interface PathRecommendation {
  currentLevel: string;
  nextMilestone: string;
  recommendedCourses: CourseListItem[];
  weakAreas: string[];
  focusModules: string[];
}
```

### 4.6 社区模块

```typescript
// GET /api/community/posts?language=:lang&page=:page
interface CommunityPost {
  id: number;
  userId: number;
  username: string;
  avatar: string;
  content: string;
  images: string[];
  likes: number;
  comments: number;
  createdAt: string;
  isLiked: boolean;
}

// POST /api/community/posts
interface CreatePostRequest {
  content: string;
  images?: string[];
  language: string;
}

// POST /api/community/posts/:id/like
interface LikeResponse {
  liked: boolean;
  likesCount: number;
}

// GET /api/community/posts/:id/comments
interface Comment {
  id: number;
  postId: number;
  userId: number;
  username: string;
  avatar: string;
  content: string;
  createdAt: string;
}
```

### 4.7 成就模块

```typescript
// GET /api/achievements
interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  category: 'streak' | 'vocabulary' | 'grammar' | 'speaking' | 'listening' | 'community';
  isUnlocked: boolean;
  unlockedAt?: string;
  progress: number;
  target: number;
}

// GET /api/leaderboard?type=:type&period=:period
interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  avatar: string;
  score: number;
  level: number;
}
// type: 'xp' | 'streak' | 'vocabulary'
// period: 'daily' | 'weekly' | 'monthly' | 'all'
```

## 5. 服务器架构图

```mermaid
flowchart TD
    A["Express Router"] --> B["AuthController"]
    A --> C["CourseController"]
    A --> D["LearnController"]
    A --> E["ProgressController"]
    A --> F["PathController"]
    A --> G["CommunityController"]
    A --> H["AchievementController"]
    B --> I["AuthService"]
    C --> J["CourseService"]
    D --> K["LearnService"]
    E --> L["ProgressService"]
    F --> M["PathService"]
    G --> N["CommunityService"]
    H --> O["AchievementService"]
    I --> P["UserRepository"]
    J --> Q["CourseRepository"]
    K --> R["LearnRepository"]
    L --> S["ProgressRepository"]
    M --> T["PathRepository"]
    N --> U["PostRepository"]
    O --> V["AchievementRepository"]
    P --> W["SQLite Database"]
    Q --> W
    R --> W
    S --> W
    T --> W
    U --> W
    V --> W
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    User ||--o{ UserLanguage : "学习"
    User ||--o{ LearningProgress : "拥有"
    User ||--o{ CommunityPost : "发布"
    User ||--o{ UserAchievement : "获得"
    User ||--o{ UserStreak : "打卡"
    Course ||--o{ CourseUnit : "包含"
    Course ||--o{ UserLanguage : "属于"
    CourseUnit ||--o{ VocabularyItem : "包含"
    CourseUnit ||--o{ GrammarExercise : "包含"
    CourseUnit ||--o{ SpeakingExercise : "包含"
    CourseUnit ||--o{ ListeningExercise : "包含"
    CommunityPost ||--o{ Comment : "有"
    UserAchievement ||--o{ Achievement : "关联"
    LearningProgress ||--o{ CourseUnit : "关联"

    User {
        int id PK
        string username
        string email
        string passwordHash
        string avatar
        int level
        int xp
        int streakDays
        datetime createdAt
    }

    Course {
        int id PK
        string title
        string language
        string level
        string description
        string thumbnail
        int totalUnits
    }

    CourseUnit {
        int id PK
        int courseId FK
        string title
        string type
        int order
        string content
    }

    VocabularyItem {
        int id PK
        int unitId FK
        string word
        string translation
        string pronunciation
        string exampleSentence
        string audioUrl
    }

    LearningProgress {
        int id PK
        int userId FK
        int unitId FK
        string status
        int score
        int xpEarned
        datetime completedAt
    }

    Achievement {
        int id PK
        string name
        string description
        string icon
        string category
        int target
    }

    CommunityPost {
        int id PK
        int userId FK
        string content
        string language
        int likes
        int comments
        datetime createdAt
    }
```

### 6.2 数据定义语言

```sql
-- 用户表
CREATE TABLE users (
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

-- 用户学习语种表
CREATE TABLE user_languages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  language VARCHAR(10) NOT NULL,
  level VARCHAR(20) DEFAULT 'beginner',
  is_active BOOLEAN DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(user_id, language)
);

-- 课程表
CREATE TABLE courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title VARCHAR(200) NOT NULL,
  language VARCHAR(10) NOT NULL,
  level VARCHAR(20) NOT NULL,
  description TEXT,
  thumbnail VARCHAR(255),
  total_units INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 课程单元表
CREATE TABLE course_units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL,
  title VARCHAR(200) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK(type IN ('vocabulary','grammar','speaking','listening')),
  unit_order INTEGER NOT NULL,
  content TEXT,
  FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- 单词表
CREATE TABLE vocabulary_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL,
  word VARCHAR(100) NOT NULL,
  translation VARCHAR(200) NOT NULL,
  pronunciation VARCHAR(200),
  example_sentence TEXT,
  audio_url VARCHAR(255),
  FOREIGN KEY (unit_id) REFERENCES course_units(id)
);

-- 语法练习题表
CREATE TABLE grammar_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL,
  type VARCHAR(20) NOT NULL,
  question TEXT NOT NULL,
  options TEXT,
  correct_answer VARCHAR(200) NOT NULL,
  explanation TEXT,
  FOREIGN KEY (unit_id) REFERENCES course_units(id)
);

-- 口语练习题表
CREATE TABLE speaking_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL,
  sentence TEXT NOT NULL,
  translation TEXT,
  audio_url VARCHAR(255),
  FOREIGN KEY (unit_id) REFERENCES course_units(id)
);

-- 听力练习题表
CREATE TABLE listening_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL,
  audio_url VARCHAR(255),
  transcript TEXT,
  questions TEXT,
  FOREIGN KEY (unit_id) REFERENCES course_units(id)
);

-- 学习进度表
CREATE TABLE learning_progress (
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

-- 单词学习记录表
CREATE TABLE word_progress (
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

-- 打卡记录表
CREATE TABLE user_streaks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  date DATE NOT NULL,
  minutes INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(user_id, date)
);

-- 成就表
CREATE TABLE achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  category VARCHAR(20) NOT NULL,
  target INTEGER DEFAULT 1
);

-- 用户成就关联表
CREATE TABLE user_achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  achievement_id INTEGER NOT NULL,
  unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (achievement_id) REFERENCES achievements(id),
  UNIQUE(user_id, achievement_id)
);

-- 社区帖子表
CREATE TABLE community_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  language VARCHAR(10),
  likes INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 帖子点赞表
CREATE TABLE post_likes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  post_id INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (post_id) REFERENCES community_posts(id),
  UNIQUE(user_id, post_id)
);

-- 评论表
CREATE TABLE comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES community_posts(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 索引
CREATE INDEX idx_user_languages_user ON user_languages(user_id);
CREATE INDEX idx_courses_language ON courses(language);
CREATE INDEX idx_course_units_course ON course_units(course_id);
CREATE INDEX idx_learning_progress_user ON learning_progress(user_id);
CREATE INDEX idx_community_posts_language ON community_posts(language);
CREATE INDEX idx_user_streaks_user_date ON user_streaks(user_id, date);
CREATE INDEX idx_word_progress_user ON word_progress(user_id);