import type { CareerEntry, Profile, Project, Technology } from "./types";

/**
 * The starting content of the site. `npm run db:seed` copies it into the
 * database, and the site shows it directly when no database is configured.
 * After seeding, edit content in the admin area, not here.
 */

export const sampleProfile: Profile = {
  name: { ja: "ジレル スレンドラ", en: "Surendra Jirel" },
  title: { ja: "ジュニアエンジニア", en: "Junior Developer" },
  intro: {
    ja: "お客様の言葉を日本語で聞き取り、要望の奥にある「本当に困っていること」を見つける。店頭での接客と通訳で続けてきたその仕事を、いまはReactとTypeScriptで画面とデータに置き換えています。",
    en: "In shops, I interpret for customers and work out what they really need. As a developer I do the same thing, and the answer is a working screen built with React and TypeScript.",
  },
  bio: {
    ja: "日本語学校と専門学校で学んだあと、店舗の運営や携帯電話の販売、通訳の仕事をしながら、Webアプリケーションの開発を続けてきました。\n\n接客の現場では、お客様が最初に口にする要望と、本当に必要なものが違うことがよくあります。話を聞き、言い換えて確認し、伝わる形にして返す。この習慣は、要件を整理して画面を設計するときにもそのまま役立っています。\n\nいまはフロントエンドを軸に、Node.jsとPostgreSQLを使ったバックエンドまで一人で作り切れるよう、学びながら開発しています。",
    en: "After Japanese language school and an IT college, I kept building web applications while I ran a shop, sold mobile phones and interpreted for customers.\n\nWhat people ask for first is often not what they need. I listen, say it back in other words, and turn it into something clear. I work the same way when I sort out requirements and design a screen.\n\nFront-end work is my base. I am now learning to build the whole product, including the back end with Node.js and PostgreSQL.",
  },
  location: { ja: "東京", en: "Tokyo, Japan" },
  email: "surenpal666@gmail.com",
  showEmail: true,
  phone: "000-0000-0000",
  showPhone: true,
  phoneIsSample: true,
  githubUrl: "https://github.com/surenpal",
  linkedinUrl: "https://www.linkedin.com/in/surendra-jirel-592b8a397/",
  showResume: true,
};

export const sampleProjects: Project[] = [
  {
    slug: "watashi-no-nihongo",
    year: "2025",
    title: { ja: "Watashi No Nihongo", en: "Watashi No Nihongo" },
    summary: {
      ja: "ひらがなからJLPT N1までを、鉄道の路線図のように一駅ずつ進む日本語学習アプリ。",
      en: "A Japanese learning app that runs like a train line, one stop at a time, from hiragana to JLPT N1.",
    },
    problem: {
      ja: "日本語を独学していると、「自分がいまどこにいて、次に何をすればいいのか」が分からなくなりがちです。教材は多いのに道順が見えない。その問題を解決するために作りました。",
      en: "When you study Japanese alone, it is hard to know where you are and what comes next. There is plenty of material, but no visible route. I built this app to show the route.",
    },
    approach: {
      ja: "学習の流れを鉄道の路線に見立て、かなとN5からN1までを6つの路線に分けました。学習者はいつでも現在地と次の駅を確認できます。\n\n文法のページでは、正しい例文だけでなく、英語話者が実際に間違えやすい文も並べています。漢字は書き順を一画ずつ表示し、覚えた単語は忘れかけた頃に復習として戻ってきます。\n\n会員登録の前に試せるよう、かなとN5は登録なしで読めるようにしました。",
      en: "I laid the course out as a railway. Kana and levels N5 to N1 are six lines, so learners always see their current stop and the next one.\n\nGrammar pages show the mistakes English speakers really make beside the correct sentence. Kanji are drawn stroke by stroke, and finished words come back for review just before they would be forgotten.\n\nThe kana and N5 lessons are open without an account, so people can try the app before they sign up.",
    },
    learned: {
      ja: "TypeScriptとNext.jsを本格的に使った最初のプロジェクトです。PostgreSQLとPrismaでデータの形を先に決めておくと、画面の実装が迷わず進むことを学びました。現在も教材を追加しながら開発を続けています。",
      en: "This was my first serious project in TypeScript and Next.js. I learned that settling the shape of the data first, with PostgreSQL and Prisma, makes the screens much easier to build. I am still adding lessons and improving it.",
    },
    liveUrl: "https://japanese-learning-app-nu.vercel.app/",
    repoUrl: "",
    codePrivate: true,
    featured: true,
    technologies: ["TypeScript", "Next.js", "React", "Tailwind CSS", "Node.js", "PostgreSQL", "Prisma"],
    images: [
      {
        src: "/images/watashi-no-nihongo.webp",
        width: 2000,
        height: 968,
        alt: {
          ja: "Watashi No Nihongoのトップページ。駅の看板「出口」の意味を選ぶ問題が表示されている",
          en: "Home page of Watashi No Nihongo, with a quiz about the station sign for exit",
        },
      },
      {
        src: "/images/watashi-no-nihongo-mobile.webp",
        width: 780,
        height: 1688,
        alt: {
          ja: "スマートフォンで表示したWatashi No Nihongo",
          en: "Watashi No Nihongo on a phone",
        },
      },
    ],
  },
  {
    slug: "mela-shopping",
    year: "2025",
    title: { ja: "Mela Shopping", en: "Mela Shopping" },
    summary: {
      ja: "商品を探してからカート、注文完了までの流れを一通り実装したECサイト。",
      en: "An online shop that covers the whole path from finding a product to the order confirmation.",
    },
    problem: {
      ja: "ECサイトでは、絞り込み、カート、会員登録など、状態を持つ機能が互いに影響し合います。画面ごとの練習では分からない、この「つながり」を理解するために、一つの店として作ることにしました。",
      en: "In an online shop, filters, the cart and accounts all hold state and affect each other. Practising single screens does not teach you how they connect, so I built one complete shop.",
    },
    approach: {
      ja: "商品データはデモ用APIから取得し、React Contextで各画面に渡しています。商品一覧は条件と上限価格で絞り込み、価格順や名前順に並べ替えられます。\n\nカートの中身はブラウザに保存し、ページを閉じても消えません。会員登録とログインにはClerkを使いました。決済は行わず、注文の流れを確認するためのデモです。",
      en: "Products come from a demo API and reach each screen through React Context. The product list can be filtered by category and maximum price, and sorted by price or name.\n\nThe cart is saved in the browser, so it survives a closed tab. Clerk handles sign-up and login. No payment is taken: the checkout is a demonstration of the order flow.",
    },
    learned: {
      ja: "どの状態をどこに置くかを先に決めないと、後からの変更が難しくなることを実感しました。次の段階として、デモ用APIを自作のデータベースに置き換える予定です。",
      en: "I saw how hard later changes become when you do not decide early where each piece of state lives. The next step is to replace the demo API with my own database.",
    },
    liveUrl: "https://mela-shopping-e-commerce.vercel.app",
    repoUrl: "https://github.com/surenpal/Mela_shopping_E_commerce",
    codePrivate: false,
    featured: true,
    technologies: ["JavaScript", "React", "Tailwind CSS"],
    images: [
      {
        src: "/images/mela-shopping.webp",
        width: 1537,
        height: 820,
        alt: {
          ja: "Mela Shoppingのトップページ。化粧品の写真と「Shop Now」ボタン",
          en: "Home page of Mela Shopping, with cosmetics and a Shop Now button",
        },
      },
    ],
  },
  {
    slug: "skycast",
    year: "2026",
    title: { ja: "SkyCast", en: "SkyCast" },
    summary: {
      ja: "都市名か現在地から、いまの天気と5日間の予報を調べられる天気アプリ。",
      en: "A weather app that shows current conditions and a five-day forecast for a city or your location.",
    },
    problem: {
      ja: "外部APIを使うアプリでは、通信の遅れや失敗が必ず起こります。正常に動くときだけでなく、待ち時間や入力ミスのときにも使いやすい画面を作ることを目標にしました。",
      en: "An app that relies on an outside API will meet slow and failed requests. My goal was a screen that stays easy to use while it waits and when the input is wrong.",
    },
    approach: {
      ja: "都市名の候補は入力が止まってから検索し、古いリクエストは取り消します。これで無駄な通信と、候補が前後する問題を防ぎました。\n\n読み込み中は画面の骨組みを表示し、都市が見つからないときはその旨を伝えます。前回調べた場所は保存され、次に開いたときに自動で表示されます。",
      en: "City suggestions load only after typing pauses, and older requests are cancelled. This avoids wasted calls and results that arrive out of order.\n\nA skeleton screen appears while data loads, and an unknown city gets a clear message. The last place you checked is remembered and shown the next time you open the app.",
    },
    learned: {
      ja: "失敗したときの画面まで設計して、はじめて「使える」アプリになると学びました。",
      en: "I learned that an app is only usable once you have designed the screens for when things go wrong.",
    },
    liveUrl: "https://weatherappsuren.vercel.app/",
    repoUrl: "https://github.com/surenpal/Weather-app",
    codePrivate: false,
    featured: true,
    technologies: ["JavaScript", "React", "Tailwind CSS"],
    images: [
      {
        src: "/images/skycast.webp",
        width: 1920,
        height: 1290,
        alt: {
          ja: "SkyCastの画面。東京の気温、湿度、風速と5日間の予報（サンプルデータ）",
          en: "SkyCast showing temperature, humidity, wind and a five-day forecast for Tokyo (sample data)",
        },
      },
    ],
  },
  {
    slug: "portfolio",
    year: "2026",
    title: { ja: "このポートフォリオサイト", en: "This portfolio" },
    summary: {
      ja: "日英2言語、データベース、メール通知、管理画面を備えたこのサイト自体。",
      en: "The site you are reading, with two languages, a database, email and an admin area.",
    },
    problem: {
      ja: "以前のサイトは1枚のReactページで、文章はすべてコードの中にありました。内容を直すたびにコードの変更が必要で、問い合わせフォームも届いていませんでした。",
      en: "The previous version was a single React page with every word inside the code. Each correction meant a code change, and the contact form did not deliver messages.",
    },
    approach: {
      ja: "Next.jsとTypeScriptで作り直し、内容をPostgreSQLに移しました。公開ページは事前に生成しておき、管理画面で保存したときだけ作り直すので、表示が速く保たれます。\n\n問い合わせは、まずデータベースに保存してからメールを送ります。メールが失敗しても、メッセージは失われません。",
      en: "I rebuilt it with Next.js and TypeScript and moved the content into PostgreSQL. Public pages are generated ahead of time and rebuilt only when something is saved in the admin area, so they stay fast.\n\nThe contact form saves each message before it sends any email, so a failed email never loses a message.",
    },
    learned: {
      ja: "日本語を先に書き、英語はそれに合わせて書き起こしました。二つの言語で同じことを伝えるには、翻訳よりも「言い換え」が必要だと改めて感じています。",
      en: "The Japanese was written first and the English was then written to match. Saying the same thing in two languages takes rephrasing more than translation.",
    },
    liveUrl: "",
    repoUrl: "https://github.com/surenpal/sp_dream_developer",
    codePrivate: false,
    featured: false,
    technologies: ["TypeScript", "Next.js", "React", "Tailwind CSS", "Node.js", "PostgreSQL", "Prisma"],
    images: [
      {
        src: "/images/portfolio.webp",
        width: 2000,
        height: 1250,
        alt: {
          ja: "このサイトのトップページ。見出しは「使う人のことばを、動くかたちに。」",
          en: "The Japanese home page of this site, with its headline and a photo of Surendra",
        },
      },
    ],
  },
  {
    slug: "calendar",
    year: "2026",
    title: { ja: "カレンダー", en: "Calendar" },
    summary: {
      ja: "時計付きの月間カレンダー。矢印キーでも月を移動できます。",
      en: "A monthly calendar with a live clock. The arrow keys also change the month.",
    },
    problem: { ja: "", en: "" },
    approach: { ja: "", en: "" },
    learned: { ja: "", en: "" },
    liveUrl: "https://datetimeappsuren.vercel.app",
    repoUrl: "https://github.com/surenpal/Calendar",
    codePrivate: false,
    featured: false,
    technologies: ["JavaScript", "React", "Tailwind CSS"],
    images: [
      {
        src: "/images/calendar.webp",
        width: 663,
        height: 738,
        alt: { ja: "2026年4月を表示したカレンダー", en: "The calendar showing April 2026" },
      },
    ],
  },
  {
    slug: "calculator",
    year: "2026",
    title: { ja: "電卓", en: "Calculator" },
    summary: {
      ja: "四則演算とパーセント計算ができる電卓。Reactの基本を固めるために作りました。",
      en: "A calculator with the four operations and percentages, built to practise React basics.",
    },
    problem: { ja: "", en: "" },
    approach: { ja: "", en: "" },
    learned: { ja: "", en: "" },
    liveUrl: "https://mycalculatersuren.vercel.app/",
    repoUrl: "https://github.com/surenpal/my-calculater",
    codePrivate: false,
    featured: false,
    technologies: ["JavaScript", "React", "Tailwind CSS"],
    images: [
      {
        src: "/images/calculator.webp",
        width: 495,
        height: 754,
        alt: { ja: "電卓アプリの画面", en: "The calculator app" },
      },
    ],
  },
  {
    slug: "login-form",
    year: "2026",
    title: { ja: "ログインフォーム", en: "Login form" },
    summary: {
      ja: "入力チェックとエラー表示を備えたログイン画面。",
      en: "A login screen with input checks and error messages.",
    },
    problem: { ja: "", en: "" },
    approach: { ja: "", en: "" },
    learned: { ja: "", en: "" },
    liveUrl: "https://loginformreacttailwind.vercel.app/",
    repoUrl: "",
    codePrivate: false,
    featured: false,
    technologies: ["React", "Tailwind CSS"],
    images: [],
  },
];

export const sampleTechnologies: Technology[] = [
  { name: "TypeScript", category: "FRONTEND", learning: false },
  { name: "JavaScript", category: "FRONTEND", learning: false },
  { name: "React", category: "FRONTEND", learning: false },
  { name: "Next.js", category: "FRONTEND", learning: false },
  { name: "Tailwind CSS", category: "FRONTEND", learning: false },
  { name: "HTML / CSS", category: "FRONTEND", learning: false },
  { name: "Node.js", category: "BACKEND", learning: true },
  { name: "Express", category: "BACKEND", learning: true },
  { name: "Java", category: "BACKEND", learning: true },
  { name: "Python", category: "BACKEND", learning: true },
  { name: "PostgreSQL", category: "DATA", learning: true },
  { name: "Prisma", category: "DATA", learning: true },
  { name: "MongoDB", category: "DATA", learning: true },
  { name: "Git / GitHub", category: "TOOL", learning: false },
  { name: "VS Code", category: "TOOL", learning: false },
];

export const sampleCareer: CareerEntry[] = [
  {
    kind: "WORK",
    start: "2025-05",
    end: "",
    current: true,
    title: { ja: "携帯電話の販売・通訳（通信業界）", en: "Mobile sales and interpreting (telecoms)" },
    description: {
      ja: "新規契約や機種変更の手続き、料金プランの案内、初期設定の支援を担当。通訳も行っています。",
      en: "I handle new contracts and device changes, explain price plans, help with set-up and interpret for customers.",
    },
  },
  {
    kind: "WORK",
    start: "2023-04",
    end: "",
    current: true,
    title: { ja: "Webアプリケーション開発（独学）", en: "Web application development (self-taught)" },
    description: {
      ja: "ReactとTypeScriptを中心に、設計から実装、テストまでを一人で行っています。",
      en: "I design, build and test web applications on my own, mainly with React and TypeScript.",
    },
  },
  {
    kind: "WORK",
    start: "2023-06",
    end: "2025-01",
    current: false,
    title: { ja: "店舗責任者（小売業界）", en: "Store supervisor (retail)" },
    description: {
      ja: "売上と在庫の管理、発注、スタッフの教育とシフト管理を担当。販売数をもとに発注の量と時期を見直し、廃棄を減らす工夫をしました。",
      en: "I managed sales, stock, ordering, training and shifts. I used sales figures to adjust when and how much we ordered, to reduce waste.",
    },
  },
  {
    kind: "EDUCATION",
    start: "2021",
    end: "",
    current: false,
    title: { ja: "名古屋未来工科専門学校", en: "Nagoya Future Engineering College" },
    description: {
      ja: "ITの2年課程を修了。サーバー構築、Java、Python、C言語、アルゴリズムの基礎を学びました。",
      en: "Two-year IT course: servers, Java, Python, C and basic algorithms.",
    },
  },
  {
    kind: "EDUCATION",
    start: "2019",
    end: "",
    current: false,
    title: { ja: "名古屋福徳日本語学院", en: "Nagoya Fukutoku Japanese Language School" },
    description: { ja: "日本語と日本の文化を学びました。", en: "I studied Japanese language and culture." },
  },
  {
    kind: "CERTIFICATE",
    start: "",
    end: "",
    current: false,
    title: { ja: "日本語能力試験 N2", en: "Japanese Language Proficiency Test N2" },
    description: { ja: "", en: "" },
  },
  {
    kind: "CERTIFICATE",
    start: "",
    end: "",
    current: false,
    title: { ja: "表計算 4級", en: "Spreadsheet proficiency, grade 4" },
    description: { ja: "", en: "" },
  },
];
