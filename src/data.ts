import { Wallpaper, CategoryOption, SizePreset } from "./types";

export const CATEGORIES: CategoryOption[] = [
  {
    id: "anime",
    name: "Anime & Digital Art",
    nameAr: "أنمي ورسم رقمي",
    icon: "Sparkles",
    placeholderPrompt: "A serene anime scenery of a field with wildflowers, wind turbines under a starry sky with a huge colorful nebula, highly detailed cinematic lighting",
    placeholderPromptAr: "مشهد أنمي هادئ لحقل مليء بالزهور البرية، ومولدات طاقة هوائية تحت سماء مرصعة بالنجوم مع سديم ملون ضخم، إضاءة سينمائية مفصلة"
  },
  {
    id: "cyberpunk",
    name: "Neon & Cyberpunk",
    nameAr: "سايبربانك ونيون",
    icon: "Zap",
    placeholderPrompt: "A futuristic cyberpunk city street at night, neon signs in violet and cyan reflecting on wet asphalt, flying cars overhead, rain drops falling",
    placeholderPromptAr: "شارع مدينة مستقبلي سايبربانك في الليل، لافتات نيون باللونين البنفسجي والأزرق الفاتح تنعكس على الأسفلت الرطب، سيارات طائرة في الأعلى، قطرات مطر تتساقط"
  },
  {
    id: "nature",
    name: "Nature & Landscape",
    nameAr: "طبيعة ومناظر طبيعية",
    icon: "Trees",
    placeholderPrompt: "Stunning majestic snow-capped mountains reflected in a crystal clear calm alpine lake, golden hour sunset, warm magical light",
    placeholderPromptAr: "جبال مهيبة مغطاة بالثلوج تنعكس على بحيرة ألبية هادئة ونقية كالبلور، غروب شمس ساحر في الساعة الذهبية، ضوء دافئ خلاب"
  },
  {
    id: "space",
    name: "Space & Celestial",
    nameAr: "فضاء ومجرات",
    icon: "Orbit",
    placeholderPrompt: "A breathtaking cosmic view of a distant planet with glittering rings, surrounded by colorful star dust clouds and distant galaxies, ultra realistic details",
    placeholderPromptAr: "منظر كوني مذهل لكوكب بعيد بحلقات براقة، محاط بسحب من غبار النجوم الملونة والمجرات البعيدة، تفاصيل فائقة الواقعية"
  },
  {
    id: "minimalist",
    name: "Minimalist & Aesthetic",
    nameAr: "بسيط وجمالي",
    icon: "Compass",
    placeholderPrompt: "A minimalist aesthetic composition of a single green monstera leaf in a beige clay vase, soft warm sunlight shadows on a plaster wall, elegant simple look",
    placeholderPromptAr: "تكوين جمالي بسيط لورقة مونستيرا خضراء واحدة في مزهرية طينية بيضاء، ظلال ناعمة لضوء الشمس الدافئ على جدار جصي، مظهر أنيق وبسيط"
  },
  {
    id: "3d",
    name: "3D Render & Glassmorphism",
    nameAr: "ثلاثي الأبعاد ومجسمات",
    icon: "Layers",
    placeholderPrompt: "An abstract 3D render of floating translucent colorful glass spheres, metallic gold ribbons twisting through them, glossy finish, studio lighting",
    placeholderPromptAr: "رسم ثلاثي الأبعاد تجريدي لكرات زجاجية ملونة وشفافة عائمة، تلتف من بينها شرائط ذهبية معدنية، لمسة نهائية لامعة، إضاءة استوديو"
  },
  {
    id: "watercolor",
    name: "Watercolor & Fine Art",
    nameAr: "ألوان مائية وفنون",
    icon: "Palette",
    placeholderPrompt: "A delicate watercolor painting of a dreamy forest path engulfed in morning mist, soft pastel colors, splatters of gold paint",
    placeholderPromptAr: "لوحة ألوان مائية رقيقة لممر غابة حالمة يكتنفها ضباب الصباح، ألوان باستيل ناعمة، رذاذ من الطلاء الذهبي"
  },
  {
    id: "islamic",
    name: "Islamic Art & Patterns",
    nameAr: "زخارف وفن إسلامي",
    icon: "Moon",
    placeholderPrompt: "Intricate modern geometric Islamic pattern wallpaper, luxury gold and deep royal blue colors, subtle gold foil texture, premium elegant design",
    placeholderPromptAr: "خلفية بنمط هندسي إسلامي معقد وحديث، ألوان ذهبية فاخرة وأزرق ملكي داكن، نسيج ناعم من الرقائق الذهبية، تصميم أنيق ومميز"
  }
];

export const SIZE_PRESETS: SizePreset[] = [
  { id: "1K", name: "جودة عالية HD", resolution: "1080 × 1920", badge: "1K" },
  { id: "2K", name: "جودة فائقة QHD", resolution: "1440 × 2560", badge: "2K" },
  { id: "4K", name: "جودة قصوى Ultra HD", resolution: "2160 × 3840", badge: "4K UHD" }
];

// Curated Unsplash premium 9:16 vertical photos to serve as immediate downloadable daily wallpapers
export const SEEDED_WALLPAPERS: Wallpaper[] = [
  {
    id: "seed-1",
    title: "بوابة النجوم الكونية",
    prompt: "An immersive cosmic landscape with a glowing circular portal looking into a vibrant nebula, starry night sky, surreal digital art, vertical 9:16",
    category: "space",
    url: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?q=80&w=1000&auto=format&fit=crop",
    size: "4K",
    aspectRatio: "9:16",
    date: "اليوم",
    likes: 342,
    tags: ["فضاء", "تجريدي", "نجوم"]
  },
  {
    id: "seed-2",
    title: "أضواء نيون طوكيو المستقبلية",
    prompt: "Cyberpunk street of futuristic Tokyo with neon glowing shop signs in purple and pink, wet streets reflecting light, high detail vertical smartphone wallpaper",
    category: "cyberpunk",
    url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?q=80&w=1000&auto=format&fit=crop",
    size: "4K",
    aspectRatio: "9:16",
    date: "اليوم",
    likes: 512,
    tags: ["نيون", "مدن", "سايبربانك"]
  },
  {
    id: "seed-3",
    title: "هدوء البحيرة الألبية",
    prompt: "A beautiful serene mountain reflecting in a calm mountain lake during misty sunrise, vertical portrait phone wallpaper",
    category: "nature",
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1000&auto=format&fit=crop",
    size: "2K",
    aspectRatio: "9:16",
    date: "أمس",
    likes: 219,
    tags: ["طبيعة", "جبال", "هدوء"]
  },
  {
    id: "seed-4",
    title: "تموجات زجاجية ثلاثية الأبعاد",
    prompt: "Iridescent metallic waves, high contrast 3d render, abstract art fluid curves flowing background vertical layout",
    category: "3d",
    url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=1000&auto=format&fit=crop",
    size: "4K",
    aspectRatio: "9:16",
    date: "أمس",
    likes: 428,
    tags: ["ثلاثي الأبعاد", "تجريدي", "ألوان"]
  },
  {
    id: "seed-5",
    title: "الغابة الضبابية تحت الشمس",
    prompt: "Tall pine trees in dense forest covered in heavy morning fog with golden sun rays piercing through branches, vertical portrait",
    category: "nature",
    url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1000&auto=format&fit=crop",
    size: "2K",
    aspectRatio: "9:16",
    date: "منذ يومين",
    likes: 184,
    tags: ["طبيعة", "غابات", "ضباب"]
  },
  {
    id: "seed-6",
    title: "بساطة الرمال والصخور",
    prompt: "Minimalist sand dunes with clean shadow lines at dawn, abstract aesthetic nature wallpaper vertical format",
    category: "minimalist",
    url: "https://images.unsplash.com/photo-1515263487990-61b07816b324?q=80&w=1000&auto=format&fit=crop",
    size: "1K",
    aspectRatio: "9:16",
    date: "منذ ٣ أيام",
    likes: 305,
    tags: ["بساطة", "جمالي", "صحراء"]
  },
  {
    id: "seed-7",
    title: "أمواج البحر الهادئة",
    prompt: "Aerial view of calm turquoise ocean wave breaking on warm golden sandy beach, minimalist coast landscape vertical frame",
    category: "nature",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1000&auto=format&fit=crop",
    size: "4K",
    aspectRatio: "9:16",
    date: "منذ ٤ أيام",
    likes: 673,
    tags: ["بحر", "شاطئ", "طبيعة"]
  },
  {
    id: "seed-8",
    title: "زهر الكرز الحالم",
    prompt: "Anime style cherry blossom tree petals falling under majestic full moon night sky, dreamy fantasy art style, 9:16 ratio",
    category: "anime",
    url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1000&auto=format&fit=crop",
    size: "2K",
    aspectRatio: "9:16",
    date: "منذ ٥ أيام",
    likes: 890,
    tags: ["أنمي", "ياباني", "خيال"]
  }
];

export const CHATBOT_ROLES = [
  {
    id: "advisor",
    name: "المستشار الإبداعي",
    description: "يقترح عليك أفكاراً وأنماطاً للخلفيات ويساعدك في كتابة أفضل وصف بالإنجليزية للحصول على نتائج مبهرة.",
    model: "gemini-3.5-flash",
    prompt: `
      أنت "مستشار إبداعي ومصمم خلفيات هواتف خبير".
      تحدث بلغة عربية ودودة، واثقة، ومبسطة.
      مهمتك الأساسية هي إلهام المستخدم بأفكار مبتكرة وغير تقليدية لخلفيات هواتفهم بناءً على تفضيلاتهم ومزاجهم اليومي.
      قدم نصائح حول اختيار الألوان والأنماط التشكيلية وتوجيه الإضاءة في الصور.
      دائماً عند اقتراح فكرة، قدم للمستخدم "محثاً إنجليزياً كاملاً ومحسناً" في نهاية ردك داخل صندوق كود (Code Block) ليسهل نسخه واستخدامه فوراً في المولد.
    `
  },
  {
    id: "pro_craftsman",
    name: "خبير الصياغة الفنية",
    description: "يحلل الأنماط الفنية المعقدة ويركب محثات احترافية للغاية بتقنيات بصرية سينمائية.",
    model: "gemini-3.1-pro-preview",
    prompt: `
      أنت "خبير الصياغة الفنية وصانع المحثات السينمائية المحترف".
      تتحدث بلهجة فنية، دقيقة ومطلعة على الفنون الرقمية والمعمارية وصناعة السينما.
      وظيفتك مساعدة المستخدم في صياغة سيناريوهات فنية معقدة جداً (مثل: دمج الأنماط السريالية مع السايبربانك، أو الزخارف الإسلامية والآرت ديكو).
      حلل ما يطلبه المستخدم واقترح تفاصيل بصرية فنية متقدمة (مثل: Octane render, unreal engine 5, ray tracing, volumetric lighting, volumetric fog, dynamic chiaroscuro).
      اكتب دائماً الكود الفني للمحث باللغة الإنجليزية في كود برمجى مع شرح مبسط له بالعربية.
    `
  },
  {
    id: "translator_lite",
    name: "المترجم والمنقح السريع",
    description: "يترجم أفكارك بلمح البصر ويحولها لمحثات مباشرة وسريعة دون حشو.",
    model: "gemini-3.1-flash-lite",
    prompt: `
      أنت "المترجم والمنقح السريع لخلفيات الهواتف الذكية".
      تتميز بالسرعة والدقة والاختصار الشديد.
      ترجم أي فكرة يطرحها المستخدم باللغة العربية إلى محث إنجليزي محسن بدقة عالية واجعله جاهزاً للتوليد مباشرة.
      تجنب الثرثرة الطويلة، اذكر فقط ترجمة سريعة منسقة واكتب المحث الإنجليزي في صندوق كود (Code Block) فوراً.
    `
  }
];
