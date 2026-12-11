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
 {slug:'noakhali', bn:'নোয়াখালী', division:'চট্টগ্রাম', base:'data/', meta:'script_1_meta.js', sample:'script_2_sample.js', unionExample:'চানন্দী'},
 {slug:'feni', bn:'ফেনী', division:'চট্টগ্রাম', base:'data/feni/', meta:'meta-feni.js', sample:'sample-feni.js', unionExample:'ঘোপাল'},
 {slug:'bhola', bn:'ভোলা', division:'বরিশাল', base:'https://lmlmhuof.github.io/Bangladesh-voter-database-/data/', meta:'https://lmlmhuof.github.io/Bangladesh-voter-database-/meta-bhola.js', sample:'https://lmlmhuof.github.io/Bangladesh-voter-database-/sample-bhola.js', unionExample:'চর ফ্যাশন'}
];
