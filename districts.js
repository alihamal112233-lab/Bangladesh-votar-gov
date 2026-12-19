/* ==========================================================
   বাংলাদেশের বিভাগের তালিকা (৮টি)। শুধু যে বিভাগে জেলা যোগ করা আছে,
   সেই বিভাগই ড্রপডাউনে দেখাবে।
   ==========================================================
   জেলা যোগ করার নিয়ম:
   শুধু DISTRICTS তালিকায় একটি নতুন লাইন যোগ করুন।
   যে জেলার ডাটা নেই, সেটি এখানে যোগ করবেন না — তাহলে সেটি দেখাবে না।
   নতুন জেলার জন্য:
     slug      : ইংরেজিতে ছোট নাম (ফাইল/ফোল্ডারের সাথে মিল রাখুন)
     bn        : বাংলায় জেলার নাম
     division  : নিচের BD_DIVISIONS এর যেকোনো একটি নাম (হুবহু)
     base      : ডাটা (c*.js, d*.js, i*.js ...) যে ফোল্ডারে আছে
     meta      : মেটা ফাইলের নাম (window.__meta সেট করে)
     sample    : স্যাম্পল ফাইলের নাম (window.__sample সেট করে)
     unionExample : সার্চ বক্সের উদাহরণ ইউনিয়ন
*/
const BD_DIVISIONS=['ঢাকা','চট্টগ্রাম','রাজশাহী','খুলনা','বরিশাল','সিলেট','রংপুর','ময়মনসিংহ'];

const DISTRICTS=[
 {slug:'noakhali', district:'নোয়াখালী', bn:'নোয়াখালী', division:'চট্টগ্রাম', base:'data/', meta:'script_1_meta.js', sample:'script_2_sample.js', unionExample:'চানন্দী'},
 {slug:'feni', district:'ফেনী', bn:'ফেনী', division:'চট্টগ্রাম', base:'data/feni/', meta:'meta-feni.js', sample:'sample-feni.js', unionExample:'ঘোপাল'},
 {slug:'bhola', district:'ভোলা', bn:'ভোলা', division:'বরিশাল', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/bhola/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/bhola/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/bhola/sample.js', unionExample:'চর ফ্যাশন'},
 {slug:'tangail-1-madhupur', district:'টাঙ্গাইল', bn:'টাঙ্গাইল-১ (মধুপুর)', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-1-madhupur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-1-madhupur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-1-madhupur/sample.js', unionExample:'মধুপুর'},
 {slug:'tangail-2-gopalpur', district:'টাঙ্গাইল', bn:'টাঙ্গাইল-২ (গোপালপুর)', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-2-gopalpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-2-gopalpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-2-gopalpur/sample.js', unionExample:'গোপালপুর'},
 {slug:'dhaka-8-shahjahanpur', district:'ঢাকা', bn:'ঢাকা-৮ (শাহজাহানপুর)', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-8-shahjahanpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-8-shahjahanpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-8-shahjahanpur/sample.js', unionExample:'শাহজাহানপুর'},
 {slug:'naogaon-1-niamatpur', district:'নওগাঁ', bn:'নওগাঁ-১ (নিয়ামতপুর)', division:'রাজশাহী', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/naogaon-1-niamatpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/naogaon-1-niamatpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/naogaon-1-niamatpur/sample.js', unionExample:'নিয়ামতপুর'},
 {slug:'chattogram-7-rangunia', district:'চট্টগ্রাম', bn:'চট্টগ্রাম-৭ (রাঙ্গুনীয়া)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-7-rangunia/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-7-rangunia/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-7-rangunia/sample.js', unionExample:'রাঙ্গুনীয়া'},
 {slug:'chattogram-1-mirsharai', district:'চট্টগ্রাম', bn:'চট্টগ্রাম-১ (মীরসরাই)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-1-mirsharai/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-1-mirsharai/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-1-mirsharai/sample.js', unionExample:'মিরসরাই'},
 {slug:'chandpur-1-kachua', district:'চাঁদপুর', bn:'চাঁদপুর-১ (কচুয়া)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-1-kachua/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-1-kachua/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-1-kachua/sample.js', unionExample:'কচুয়া'},
 {slug:'chandpur-5-hajiganj', district:'চাঁদপুর', bn:'চাঁদপুর-৫ (হাজীগঞ্জ)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-5-hajiganj/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-5-hajiganj/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-5-hajiganj/sample.js', unionExample:'হাজীগঞ্জ'},
 {slug:'coxsbazar-1-chakaria', district:'কক্সবাজার', bn:'কক্সবাজার-১ (চকরিয়া)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-1-chakaria/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-1-chakaria/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-1-chakaria/sample.js', unionExample:'চকরিয়া'},
 {slug:'coxsbazar-3-sadar', district:'কক্সবাজার', bn:'কক্সবাজার-৩ (সদর)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-3-sadar/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-3-sadar/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-3-sadar/sample.js', unionExample:'কক্সবাজার সদর'},
 {slug:'coxsbazar-4-teknaf', district:'কক্সবাজার', bn:'কক্সবাজার-৪ (টেকনাফ)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-4-teknaf/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-4-teknaf/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-4-teknaf/sample.js', unionExample:'টেকনাফ'},
 {slug:'cumilla-8-chauddagram', district:'কুমিল্লা', bn:'চৌদ্দগ্রাম', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/cumilla-8-chauddagram/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/cumilla-8-chauddagram/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/cumilla-8-chauddagram/sample.js', unionExample:'চৌদ্দগ্রাম'},
 {slug:'cumilla-8-boruda', district:'কুমিল্লা', bn:'বরুড়া', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/cumilla-8-boruda/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/cumilla-8-boruda/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/cumilla-8-boruda/sample.js', unionExample:'ওয়ার্ড নং-১'},
 {slug:'patuakhali-2-bauphal', district:'পটুয়াখালী', bn:'পটুয়াখালী-২ (বাউফল)', division:'বরিশাল', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-2-bauphal/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-2-bauphal/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-2-bauphal/sample.js', unionExample:'বাউফল'},
 {slug:'chattogram-9-kotwali', district:'চট্টগ্রাম', bn:'চট্টগ্রাম-৯ (কোতোয়ালী)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-9-kotwali/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-9-kotwali/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-9-kotwali/sample.js', unionExample:'বাকলীয়া'},
 {slug:'chattogram-10-khulshi', district:'চট্টগ্রাম', bn:'চট্টগ্রাম-১০ (খুলশী)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-10-khulshi/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-10-khulshi/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-10-khulshi/sample.js', unionExample:'খুলশী'}
,
  {
    slug: "dhaka-old-dhaka-1",
    district: "ঢাকা",
    bn: "ঢাকা (পুরান ঢাকা)",
    division: "ঢাকা",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-old-dhaka-1/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-old-dhaka-1/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-old-dhaka-1/sample.js",
    unionExample: "লালবাগ"
  }
,
  {
    slug: "haluaghat",
    district: "ময়মনসিংহ",
    bn: "ময়মনসিংহ (হালুয়াঘাট-ধোবাউড়া)",
    division: "ময়মনসিংহ",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/haluaghat/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/haluaghat/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/haluaghat/sample.js",
    unionExample: "হালুয়াঘাট"
  },
  {
    slug: "nalitabari-nakla",
    district: "শেরপুর",
    bn: "শেরপুর (নালিতাবাড়ী-নকলা)",
    division: "ময়মনসিংহ",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/nalitabari-nakla/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/nalitabari-nakla/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/nalitabari-nakla/sample.js",
    unionExample: "নালিতাবাড়ী"
  }
,
  {
    slug: "chattogram-city-2",
    district: "চট্টগ্রাম",
    bn: "চট্টগ্রাম (বোয়ালখালী-পাঁচলাইশ-বায়জিদ)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-city-2/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-city-2/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-city-2/sample.js",
    unionExample: "বোয়ালখালী"
  },
  {
    slug: "sirajganj-raiganj-tarash",
    district: "সিরাজগঞ্জ",
    bn: "সিরাজগঞ্জ (রায়গঞ্জ-তাড়াশ)",
    division: "রাজশাহী",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-raiganj-tarash/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-raiganj-tarash/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-raiganj-tarash/sample.js",
    unionExample: "রায়গঞ্জ"
  }
,
  {
    slug: "sirajganj-ullapara",
    district: "সিরাজগঞ্জ",
    bn: "সিরাজগঞ্জ (উল্লাপাড়া)",
    division: "রাজশাহী",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-ullapara/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-ullapara/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-ullapara/sample.js",
    unionExample: "উল্লাপাড়া"
  },
  {
    slug: "sirajganj-shahjadpur",
    district: "সিরাজগঞ্জ",
    bn: "সিরাজগঞ্জ (শাহজাদপুর)",
    division: "রাজশাহী",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-shahjadpur/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-shahjadpur/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/sirajganj-shahjadpur/sample.js",
    unionExample: "শাহজাদপুর"
  },
  {
    slug: "chattogram-patiya",
    district: "চট্টগ্রাম",
    bn: "চট্টগ্রাম (পটিয়া)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-patiya/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-patiya/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-patiya/sample.js",
    unionExample: "পটিয়া"
  }
,
  {
    slug: "gaibandha-saghata-fulchhari",
    district: "গাইবান্ধা",
    bn: "গাইবান্ধা (সাঘাটা-ফুলছড়ি)",
    division: "রংপুর",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/gaibandha-saghata-fulchhari/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/gaibandha-saghata-fulchhari/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/gaibandha-saghata-fulchhari/sample.js",
    unionExample: "সাঘাটা"
  },
 {slug:'gaibandha-3-sadullapur', district:'গাইবান্ধা', bn:'গাইবান্ধা-৩ (সাদুল্লাপুর-পলাশবাড়ী)', division:'রংপুর', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/gaibandha-3-sadullapur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/gaibandha-3-sadullapur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/gaibandha-3-sadullapur/sample.js', unionExample:'সাদুল্লাপুর'},
 {slug:'kushtia-3-kushtia-sadar', district:'কুষ্টিয়া', bn:'কুষ্টিয়া-৩ (কুষ্টিয়া সদর)', division:'খুলনা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/kushtia-3-kushtia-sadar/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/kushtia-3-kushtia-sadar/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-4/kushtia-3-kushtia-sadar/sample.js', unionExample:'কুষ্টিয়া সদর'},
 {slug:'rajbari', district:'রাজবাড়ী', bn:'রাজবাড়ী', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/rajbari/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/rajbari/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/rajbari/sample.js', unionExample:'আলীপুর'},
 {slug:'shariatpur', district:'শরীয়তপুর', bn:'শরীয়তপুর', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/shariatpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/shariatpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/shariatpur/sample.js', unionExample:'আঙ্গারিয়া'},
 {slug:'gopalganj', district:'গোপালগঞ্জ', bn:'গোপালগঞ্জ', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/gopalganj/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/gopalganj/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-3/gopalganj/sample.js', unionExample:'করপাড়া'},

  {
    slug: "lalmonirhat-sadar",
    district: "লালমনিরহাট",
    bn: "লালমনিরহাট (সদর)",
    division: "রংপুর",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/lalmonirhat-sadar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/lalmonirhat-sadar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/lalmonirhat-sadar/sample.js",
    unionExample: "লালমনিরহাট"
  }
,
  {
    slug: "barishal-gournadi-agailjhara",
    district: "বরিশাল",
    bn: "বরিশাল (গৌরনদী-আগৈলঝাড়া)",
    division: "বরিশাল",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/barishal-gournadi-agailjhara/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/barishal-gournadi-agailjhara/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/barishal-gournadi-agailjhara/sample.js",
    unionExample: "গৌরনদী"
  },
  {
    slug: "patuakhali-galachipa-dashmina",
    district: "পটুয়াখালী",
    bn: "পটুয়াখালী (গলাচিপা-দশমিনা)",
    division: "বরিশাল",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-galachipa-dashmina/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-galachipa-dashmina/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-galachipa-dashmina/sample.js",
    unionExample: "গলাচিপা"
  }
,
  {
    slug: "feni-sonagazi-daganbhuiyan",
    district: "ফেনী",
    bn: "ফেনী (সোনাগাজী-দাগনভূঞা)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/feni-sonagazi-daganbhuiyan/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/feni-sonagazi-daganbhuiyan/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/feni-sonagazi-daganbhuiyan/sample.js",
    unionExample: "সোনাগাজী"
  },
  {
    slug: "madaripur-sadar-rajoir",
    district: "মাদারীপুর",
    bn: "মাদারীপুর (সদর-রাজৈর)",
    division: "ঢাকা",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/madaripur-sadar-rajoir/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/madaripur-sadar-rajoir/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/madaripur-sadar-rajoir/sample.js",
    unionExample: "মাদারীপুর সদর"
  }
,
  {
    slug: "cumilla-chandina",
    district: "কুমিল্লা",
    bn: "চান্দিনা",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-chandina/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-chandina/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-chandina/sample.js",
    unionExample: "চান্দিনা"
  },
  {
    slug: "cumilla-adarsha-sadar",
    district: "কুমিল্লা",
    bn: "আদর্শ সদর",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-adarsha-sadar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-adarsha-sadar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-adarsha-sadar/sample.js",
    unionExample: "কুমিল্লা সদর"
  }
,
  {
    slug: "cumilla-burichang",
    district: "কুমিল্লা",
    bn: "বুড়িচং-ব্রাহ্মণপাড়া",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-burichang/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-burichang/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-burichang/sample.js",
    unionExample: "বুড়িচং"
  }
,
  {
    slug: "cumilla-debidwar",
    district: "কুমিল্লা",
    bn: "দেবিদ্বার",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-debidwar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-debidwar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/cumilla-debidwar/sample.js",
    unionExample: "দেবিদ্বার"
  },
  {
    slug: "kushtia-kumarkhali",
    district: "কুষ্টিয়া",
    bn: "কুষ্টিয়া (কুমারখালী-খোকসা)",
    division: "খুলনা",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/kushtia-kumarkhali/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/kushtia-kumarkhali/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/kushtia-kumarkhali/sample.js",
    unionExample: "কুমারখালী"
  }
,
  {
    slug: "chandpur-matlab-uttar",
    district: "চাঁদপুর",
    bn: "চাঁদপুর (মতলব উত্তর)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-matlab-uttar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-matlab-uttar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-matlab-uttar/sample.js",
    unionExample: "মতলব উত্তর"
  },
  {
    slug: "chandpur-matlab-dakshin",
    district: "চাঁদপুর",
    bn: "চাঁদপুর (মতলব দক্ষিণ)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-matlab-dakshin/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-matlab-dakshin/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-matlab-dakshin/sample.js",
    unionExample: "মতলব দক্ষিণ"
  }
,
  {
    slug: "chandpur-sadar",
    district: "চাঁদপুর",
    bn: "চাঁদপুর (সদর)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-sadar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-sadar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-sadar/sample.js",
    unionExample: "চাঁদপুর সদর"
  },
  {
    slug: "chandpur-faridganj",
    district: "চাঁদপুর",
    bn: "চাঁদপুর (ফরিদগঞ্জ)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-faridganj/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-faridganj/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-faridganj/sample.js",
    unionExample: "ফরিদগঞ্জ"
  }
,
  {
    slug: "chandpur-shahrasti",
    district: "চাঁদপুর",
    bn: "চাঁদপুর (শাহরাস্তি)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-shahrasti/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-shahrasti/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/chandpur-shahrasti/sample.js",
    unionExample: "শাহরাস্তি"
  },
  {
    slug: "natore-baraigram",
    district: "নাটোর",
    bn: "নাটোর (বড়াইগ্রাম-গুরুদাসপুর)",
    division: "রাজশাহী",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/natore-baraigram/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/natore-baraigram/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/natore-baraigram/sample.js",
    unionExample: "বড়াইগ্রাম"
  }
,
  {
    slug: "brahmanbaria-nabinagar",
    district: "ব্রাহ্মণবাড়িয়া",
    bn: "ব্রাহ্মণবাড়িয়া (নবীনগর)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/brahmanbaria-nabinagar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/brahmanbaria-nabinagar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/brahmanbaria-nabinagar/sample.js",
    unionExample: "নবীনগর"
  },
  {
    slug: "brahmanbaria-bancharampur",
    district: "ব্রাহ্মণবাড়িয়া",
    bn: "ব্রাহ্মণবাড়িয়া (বাঞ্ছারামপুর)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/brahmanbaria-bancharampur/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/brahmanbaria-bancharampur/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/brahmanbaria-bancharampur/sample.js",
    unionExample: "বাঞ্ছারামপুর"
  }
,
  {
    slug: "barishal-muladi-babuganj",
    district: "বরিশাল",
    bn: "বরিশাল (মুলাদী-বাবুগঞ্জ)",
    division: "বরিশাল",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/barishal-muladi-babuganj/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/barishal-muladi-babuganj/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-2/barishal-muladi-babuganj/sample.js",
    unionExample: "মুলাদী"
  }
,
  {
    slug: "coxsbazar-maheshkhali-kutubdia",
    district: "কক্সবাজার",
    bn: "কক্সবাজার (মহেশখালী-কুতুবদিয়া)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/coxsbazar-maheshkhali-kutubdia/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/coxsbazar-maheshkhali-kutubdia/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/coxsbazar-maheshkhali-kutubdia/sample.js",
    unionExample: "মহেশখালী"
  },
  {
    slug: "patuakhali-kalapara-rangabali",
    district: "পটুয়াখালী",
    bn: "পটুয়াখালী (কলাপাড়া-রাঙ্গাবালী)",
    division: "বরিশাল",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/patuakhali-kalapara-rangabali/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/patuakhali-kalapara-rangabali/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/patuakhali-kalapara-rangabali/sample.js",
    unionExample: "কলাপাড়া"
  },
  {
    slug: "patuakhali-sadar-mirzaganj-dumki",
    district: "পটুয়াখালী",
    bn: "পটুয়াখালী (সদর-মির্জাগঞ্জ-দুমকী)",
    division: "বরিশাল",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/patuakhali-sadar-mirzaganj-dumki/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/patuakhali-sadar-mirzaganj-dumki/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/patuakhali-sadar-mirzaganj-dumki/sample.js",
    unionExample: "পটুয়াখালী সদর"
  },
  {
    slug: "moulvibazar-sadar-rajnagar",
    district: "মৌলভীবাজার",
    bn: "মৌলভীবাজার (সদর-রাজনগর)",
    division: "সিলেট",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/moulvibazar-sadar-rajnagar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/moulvibazar-sadar-rajnagar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-3/moulvibazar-sadar-rajnagar/sample.js",
    unionExample: "মৌলভীবাজার"
  }
,
  {
    slug: "chattogram-hathazari-bayezid",
    district: "চট্টগ্রাম",
    bn: "চট্টগ্রাম (হাটহাজারী-বায়েজিদ)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-hathazari-bayezid/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-hathazari-bayezid/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/chattogram-hathazari-bayezid/sample.js",
    unionExample: "হাটহাজারী"
  },
  {
    slug: "noakhali-companiganj-kabirhat",
    district: "নোয়াখালী",
    bn: "নোয়াখালী (কোম্পানীগঞ্জ-কবিরহাট)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/noakhali-companiganj-kabirhat/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/noakhali-companiganj-kabirhat/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/noakhali-companiganj-kabirhat/sample.js",
    unionExample: "কোম্পানীগঞ্জ"
  }
,
  {
    slug: "pabna-chatmohar-faridpur-bhangura",
    district: "পাবনা",
    bn: "পাবনা (চাটমোহর-ফরিদপুর-ভাঙ্গুড়া)",
    division: "রাজশাহী",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/pabna-chatmohar-faridpur-bhangura/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/pabna-chatmohar-faridpur-bhangura/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/pabna-chatmohar-faridpur-bhangura/sample.js",
    unionExample: "চাটমোহর"
  },
  {
    slug: "sherpur-sreebardi-jhenaigati",
    district: "শেরপুর",
    bn: "শেরপুর (শ্রীবরদী-ঝিনাইগাতী)",
    division: "ময়মনসিংহ",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/sherpur-sreebardi-jhenaigati/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/sherpur-sreebardi-jhenaigati/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/sherpur-sreebardi-jhenaigati/sample.js",
    unionExample: "শ্রীবরদী"
  },
  {
    slug: "sunamganj-chhatak-dowarabazar",
    district: "সুনামগঞ্জ",
    bn: "সুনামগঞ্জ (ছাতক-দোয়ারাবাজার)",
    division: "সিলেট",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/sunamganj-chhatak-dowarabazar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/sunamganj-chhatak-dowarabazar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-4/sunamganj-chhatak-dowarabazar/sample.js",
    unionExample: "ছাতক"
  },
 {slug:'munshiganj', district:'মুন্সীগঞ্জ', bn:'মুন্সীগঞ্জ', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/munshiganj/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/munshiganj/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/munshiganj/sample.js', unionExample:'আধারা'},
 {slug:'lakshmipur', district:'লক্ষ্মীপুর', bn:'লক্ষ্মীপুর', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/lakshmipur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/lakshmipur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/lakshmipur/sample.js', unionExample:'বশিকপুর'},
 {slug:'manikganj', district:'মানিকগঞ্জ', bn:'মানিকগঞ্জ', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/manikganj/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/manikganj/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-5/manikganj/sample.js', unionExample:'ভাড়ারিয়া'},
 {slug:'faridpur', district:'ফরিদপুর', bn:'ফরিদপুর', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/faridpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/faridpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/faridpur/sample.js', unionExample:'কানাইপুর'},
 {slug:'narayanganj', district:'নারায়ণগঞ্জ', bn:'নারায়ণগঞ্জ', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/narayanganj/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/narayanganj/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/narayanganj/sample.js', unionExample:'কায়েতপাড়া'},
 {slug:'narsingdi', district:'নরসিংদী', bn:'নরসিংদী', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/narsingdi/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/narsingdi/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-6/narsingdi/sample.js', unionExample:'আমদিয়া'},
 {slug:'kishoreganj', district:'কিশোরগঞ্জ', bn:'কিশোরগঞ্জ', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/kishoreganj/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/kishoreganj/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/kishoreganj/sample.js', unionExample:'চৌদ্দশত'},
 {slug:'gazipur', district:'গাজীপুর', bn:'গাজীপুর', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/gazipur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/gazipur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/gazipur/sample.js', unionExample:'মির্জাপুর'},
 {slug:'khagrachhari', district:'খাগড়াছড়ি', bn:'খাগড়াছড়ি', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/khagrachhari/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/khagrachhari/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-7/khagrachhari/sample.js', unionExample:'ভাইবোনছড়া'},
 {slug:'panchagarh', district:'পঞ্চগড়', bn:'পঞ্চগড়', division:'রংপুর', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/panchagarh/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/panchagarh/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/panchagarh/sample.js', unionExample:'অমরখানা'},
 {slug:'thakurgaon', district:'ঠাকুরগাঁও', bn:'ঠাকুরগাঁও', division:'রংপুর', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/thakurgaon/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/thakurgaon/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/thakurgaon/sample.js', unionExample:'আকচা'},
 {slug:'nilphamari', district:'নীলফামারী', bn:'নীলফামারী', division:'রংপুর', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/nilphamari/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/nilphamari/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-8/nilphamari/sample.js', unionExample:'চওড়া বড়গাছা'},
 {slug:'kurigram', district:'কুড়িগ্রাম', bn:'কুড়িগ্রাম', division:'রংপুর', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/kurigram/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/kurigram/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/kurigram/sample.js', unionExample:'বেলগাছা'},
 {slug:'rangpur', district:'রংপুর', bn:'রংপুর', division:'রংপুর', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/rangpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/rangpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/rangpur/sample.js', unionExample:'ওয়ার্ড নং-০১'},
 {slug:'dinajpur', district:'দিনাজপুর', bn:'দিনাজপুর', division:'রংপুর', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/dinajpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/dinajpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/dinajpur/sample.js', unionExample:'আস্করপুর'},
 {slug:'brahmanbaria', district:'ব্রাহ্মণবাড়িয়া', bn:'ব্রাহ্মণবাড়িয়া', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/brahmanbaria/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/brahmanbaria/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/brahmanbaria/sample.js', unionExample:'সরাইল'},
 {slug:'lalmonirhat', district:'লালমনিরহাট', bn:'লালমনিরহাট', division:'রংপুর', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/lalmonirhat/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/lalmonirhat/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/lalmonirhat/sample.js', unionExample:'তুষভান্ডার'},
 {slug:'madaripur', district:'মাদারীপুর', bn:'মাদারীপুর', division:'ঢাকা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/madaripur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/madaripur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-9/madaripur/sample.js', unionExample:'মাদবরের চর'},
 {slug:'kushtia-1-daulatpur', district:'কুষ্টিয়া', bn:'কুষ্টিয়া-১ (দৌলতপুর)', division:'খুলনা', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/kushtia-1-daulatpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/kushtia-1-daulatpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/kushtia-1-daulatpur/sample.js', unionExample:'দৌলতপুর'},
 {slug:'chattogram-11-doublemooring', district:'চট্টগ্রাম', bn:'চট্টগ্রাম-১১ (ডবলমুরিং)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-11-doublemooring/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-11-doublemooring/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-11-doublemooring/sample.js', unionExample:'ডবলমুরিং'},
 {slug:'chattogram-12-patiya', district:'চট্টগ্রাম', bn:'চট্টগ্রাম-১২ (পটিয়া)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-12-patiya/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-12-patiya/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-12-patiya/sample.js', unionExample:'পটিয়া'},
 {slug:'chattogram-15-lohagara', district:'চট্টগ্রাম', bn:'চট্টগ্রাম-১৫ (লোহাগাড়া)', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-15-lohagara/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-15-lohagara/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-10/chattogram-15-lohagara/sample.js', unionExample:'লোহাগাড়া'},
 {slug:'cumilla', district:'কুমিল্লা', bn:'কুমিল্লা', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-11/cumilla/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-11/cumilla/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-11/cumilla/sample.js', unionExample:'জগন্নাথপুর'},
 {slug:'sylhet', district:'সিলেট', bn:'সিলেট', division:'সিলেট', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-12/sylhet/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-12/sylhet/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-12/sylhet/sample.js', unionExample:'খাদিমনগর'},
 {slug:'habiganj', district:'হবিগঞ্জ', bn:'হবিগঞ্জ', division:'সিলেট', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-12/habiganj/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-12/habiganj/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-12/habiganj/sample.js', unionExample:'গাজীপুর'},
 {slug:'jamalpur', district:'জামালপুর', bn:'জামালপুর', division:'ময়মনসিংহ', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-13/jamalpur/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-13/jamalpur/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-13/jamalpur/sample.js', unionExample:'পোগলদিঘা'},
 {slug:'netrokona', district:'নেত্রকোনা', bn:'নেত্রকোনা', division:'ময়মনসিংহ', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-13/netrokona/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-13/netrokona/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-13/netrokona/sample.js', unionExample:'কলমাকান্দা'},
 {slug:'bandarban', district:'বান্দরবান', bn:'বান্দরবান', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-14/bandarban/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-14/bandarban/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-14/bandarban/sample.js', unionExample:'ফাঁসিয়াখালী'},
 {slug:'rangamati', district:'রাঙ্গামাটি', bn:'রাঙ্গামাটি', division:'চট্টগ্রাম', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-14/rangamati/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-14/rangamati/meta.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-14/rangamati/sample.js', unionExample:'ঘাগড়া'},
];