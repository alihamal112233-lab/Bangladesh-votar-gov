/* জেলা কনফিগারেশন।
   নতুন ডাটা যোগ করার নিয়ম:
   1) এই ফাইলে DISTRICTS অ্যারেতে নতুন একটি অবজেক্ট যোগ করুন।
   2) meta ফাইল লোড হলে window.__meta সেট করতে হবে।
   3) sample ফাইল লোড হলে window.__sample সেট করতে হবে।
   4) chunk/index ফাইল base ফোল্ডারের ভেতরে থাকবে: c0.js, d0.js, in-*.js, v*.js, y*.js ...
*/
const DISTRICTS = [
  {
    slug: "noakhali",
    bn: "নোয়াখালী",
    division: "চট্টগ্রাম",
    base: "data/",
    meta: "script_1_meta.js",
    sample: "script_2_sample.js",
    unionExample: "চানন্দী"
  },
  {
    slug: "feni",
    bn: "ফেনী",
    division: "চট্টগ্রাম",
    base: "data/feni/",
    meta: "meta-feni.js",
    sample: "sample-feni.js",
    unionExample: "ঘোপাল"
  },
  {
    slug: "bhola",
    bn: "ভোলা",
    division: "বরিশাল",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/bhola/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/bhola/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/bhola/sample.js",
    unionExample: "চর ফ্যাশন"
  },
  {
    slug: "tangail-1-madhupur",
    bn: "টাঙ্গাইল-১ (মধুপুর)",
    division: "ঢাকা",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-1-madhupur/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-1-madhupur/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-1-madhupur/sample.js",
    unionExample: "মধুপুর"
  },
  {
    slug: "tangail-2-gopalpur",
    bn: "টাঙ্গাইল-২ (গোপালপুর)",
    division: "ঢাকা",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-2-gopalpur/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-2-gopalpur/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/tangail-2-gopalpur/sample.js",
    unionExample: "গোপালপুর"
  },
  {
    slug: "naogaon-1-niamatpur",
    bn: "নওগাঁ-১ (নিয়ামতপুর)",
    division: "রাজশাহী",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/naogaon-1-niamatpur/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/naogaon-1-niamatpur/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/naogaon-1-niamatpur/sample.js",
    unionExample: "নিয়ামতপুর"
  },
  {
    slug: "chattogram-7-rangunia",
    bn: "চট্টগ্রাম-৭ (রাঙ্গুনীয়া)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-7-rangunia/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-7-rangunia/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-7-rangunia/sample.js",
    unionExample: "রাঙ্গুনীয়া"
  },
  {
    slug: "patuakhali-2-bauphal",
    bn: "পটুয়াখালী-২ (বাউফল)",
    division: "বরিশাল",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-2-bauphal/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-2-bauphal/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/patuakhali-2-bauphal/sample.js",
    unionExample: "বাউফল"
  },
  {
    slug: "dhaka-8-shahjahanpur",
    bn: "ঢাকা-৮ (শাহজাহানপুর)",
    division: "ঢাকা",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-8-shahjahanpur/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-8-shahjahanpur/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/dhaka-8-shahjahanpur/sample.js",
    unionExample: "শাহজাহানপুর"
  },
  {
    slug: "chattogram-1-mirsharai",
    bn: "চট্টগ্রাম-১ (মীরসরাই)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-1-mirsharai/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-1-mirsharai/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chattogram-1-mirsharai/sample.js",
    unionExample: "মিরশরাই"
  },
  {
    slug: "chandpur-1-kachua",
    bn: "চাঁদপুর-১ (কচুয়া)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-1-kachua/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-1-kachua/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-1-kachua/sample.js",
    unionExample: "কচুয়া"
  },
  {
    slug: "chandpur-5-hajiganj",
    bn: "চাঁদপুর-৫ (হাজীগঞ্জ)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-5-hajiganj/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-5-hajiganj/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/chandpur-5-hajiganj/sample.js",
    unionExample: "হাজীগঞ্জ"
  },
  {
    slug: "coxsbazar-1-chakaria",
    bn: "কক্সবাজার-১ (চকরিয়া)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-1-chakaria/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-1-chakaria/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-1-chakaria/sample.js",
    unionExample: "চকরিয়া"
  },
  {
    slug: "coxsbazar-3-sadar",
    bn: "কক্সবাজার-৩ (সদর)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-3-sadar/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-3-sadar/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-3-sadar/sample.js",
    unionExample: "কক্সবাজার সদর"
  },
  {
    slug: "coxsbazar-4-teknaf",
    bn: "কক্সবাজার-৪ (টেকনাফ)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-4-teknaf/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-4-teknaf/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/coxsbazar-4-teknaf/sample.js",
    unionExample: "টেকনাফ"
  },
  {
    slug: "cumilla-8-chauddagram",
    bn: "কুমিল্লা-৮ (চৌদ্দগ্রাম)",
    division: "চট্টগ্রাম",
    base: "https://lmlmhuof.github.io/Bangladesh-voter-database-/cumilla-8-chauddagram/data/",
    meta: "https://lmlmhuof.github.io/Bangladesh-voter-database-/cumilla-8-chauddagram/meta.js",
    sample: "https://lmlmhuof.github.io/Bangladesh-voter-database-/cumilla-8-chauddagram/sample.js",
    unionExample: "চৌদ্দগ্রাম"
  }
];

const DIVISIONS = [...new Set(DISTRICTS.map(d => d.division))];

window.__DISTRICTS = DISTRICTS;
window.__DIVISIONS = DIVISIONS;
