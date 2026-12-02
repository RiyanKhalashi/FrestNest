// Everything the video says and shows as text, in English and Bangla. record.mjs uses these by id.
// short: true = the line (with its on-screen action) is also in the short cut.
// enVoice / bnVoice: what the voice says when it should differ from the caption.

export const VOICES = { en: "en-US-AndrewMultilingualNeural", bn: "bn-BD-NabanitaNeural" };
export const RATE = "+15%";

export const LINES = {
  // 00 introduction
  "intro.card": { short: true, en: "This is FreshNest, a marketplace that connects farmers, dealers and transporters across Bangladesh.", bn: "এটি ফ্রেশনেস্ট — সারা বাংলাদেশের কৃষক, ডিলার আর পরিবহন মালিকদের এক জায়গায় যুক্ত করার একটি অনলাইন বাজার।" },
  "intro.idea": { short: true, en: "Farmers sell straight to verified dealers, by bidding or at their own price. Transporters compete for each trip, and everything updates live.", bn: "কৃষক সরাসরি যাচাই করা ডিলারের কাছে বিক্রি করেন — নিলামে অথবা নিজের দামে। প্রতিটি ট্রিপের জন্য পরিবহন মালিকেরা প্রতিযোগিতা করেন, আর সবকিছু লাইভ আপডেট হয়।" },
  "intro.plan": { en: "We follow one harvest from listing to delivery, a breakdown on the road, and the admin office.", bn: "আমরা একটি ফসলকে লিস্টিং থেকে ডেলিভারি পর্যন্ত দেখব, পথে গাড়ি নষ্ট হলে কী হয় দেখব, আর শেষে অ্যাডমিন অফিস।" },
  "intro.signup": { en: "At sign-up, users pick a role. Dealers and transporters upload documents for an admin to check.", bn: "সাইন আপের সময় সবাই নিজের ভূমিকা বেছে নেন। ডিলার আর পরিবহন মালিকেরা কাগজপত্র আপলোড করেন, অ্যাডমিন তা যাচাই করেন।" },
  "intro.login": { en: "Everyone logs in with a phone number and a password.", bn: "সবাই মোবাইল নম্বর আর পাসওয়ার্ড দিয়ে লগ ইন করেন।" },

  // 01 farmer lists a harvest
  "f.card": { short: true, en: "Chapter one. Karim, a farmer in Bogura, wants to sell his tomatoes.", bn: "অধ্যায় এক। বগুড়ার কৃষক করিম তার টমেটো বিক্রি করতে চান।" },
  "f.home": { en: "His home screen shows open listings, offers, deals and this month's sales.", bn: "তার হোম স্ক্রিনে খোলা লিস্টিং, অফার, ডিল আর এই মাসের বিক্রি একসাথে দেখা যায়।" },
  "f.pick": { short: true, en: "He opens Create listing and picks tomato.", bn: "তিনি ক্রিয়েট লিস্টিং খুলে টমেটো বেছে নেন।" },
  "f.shelf": { en: "FreshNest knows tomatoes keep about seven days, and which vehicle they need.", bn: "ফ্রেশনেস্ট জানে টমেটো প্রায় সাত দিন ভালো থাকে, আর কোন ধরনের গাড়ি লাগবে।" },
  "f.unit": { en: "He can sell by kilo, mon or ton, and dealers bid in the same unit.", bn: "কেজি, মণ বা টন — যেকোনো এককে বিক্রি করা যায়, ডিলাররাও সেই এককেই বিড করেন।" },
  "f.qty": { en: "Twelve hundred kilos, a base price of twenty-five taka, the harvest date and a short note.", bn: "বারোশো কেজি, কেজিপ্রতি পঁচিশ টাকা ভিত্তিমূল্য, ফসল তোলার তারিখ আর ছোট একটি বিবরণ।" },
  "f.scope": { short: true, en: "Tomatoes spoil fast, so the system suggests his own district. He adds neighbouring Joypurhat too.", bn: "টমেটো তাড়াতাড়ি নষ্ট হয়, তাই সিস্টেম নিজের জেলার ডিলারদের পরামর্শ দেয়। করিম পাশের জয়পুরহাটও যোগ করেন।" },
  "f.bid": { en: "He picks open bidding. The safe window keeps the tomatoes fresh on arrival.", bn: "তিনি নিলাম বেছে নেন। নিরাপদ সময়সীমা নিশ্চিত করে, টমেটো যেন তাজা অবস্থায় পৌঁছায়।" },
  "f.buynow": { en: "A Buy Now price lets a dealer take the whole lot at once.", bn: "বাই নাও দাম থাকলে একজন ডিলার পুরো লট সঙ্গে সঙ্গে কিনে নিতে পারেন।" },
  "f.publish": { short: true, en: "One click publishes it, and matching dealers are notified.", bn: "এক ক্লিকেই লিস্টিং প্রকাশ হয়, আর যোগ্য ডিলারদের কাছে নোটিফিকেশন যায়।" },
  "f.sales": { en: "It waits in My Sales with a countdown, and can be edited until the first bid.", bn: "এটি এখন মাই সেলসে কাউন্টডাউনসহ আছে; প্রথম বিড আসা পর্যন্ত বদলানো যায়।" },

  // 02 bidding
  "d.card": { short: true, en: "Chapter two. Hasan runs Hasan Traders, a verified dealer in Bogura.", bn: "অধ্যায় দুই। বগুড়ার যাচাই করা ডিলার হাসান, হাসান ট্রেডার্সের মালিক।" },
  "d.home": { en: "From his home screen, he opens the marketplace.", bn: "হোম স্ক্রিন থেকে তিনি মার্কেটপ্লেস খোলেন।" },
  "d.market": { en: "He sees only listings open to his area, nearest first, with counts down to the upazila.", bn: "তিনি শুধু তার এলাকার জন্য খোলা লিস্টিং দেখেন, কাছেরগুলো আগে; ফিল্টারে উপজেলা পর্যন্ত সংখ্যা দেখা যায়।" },
  "d.detail": { en: "Karim's tomato: pickup in Bogura Sadar, a normal vehicle, and the buyer pays for transport.", bn: "এই হলো করিমের টমেটো: বগুড়া সদর থেকে নেওয়া হবে, সাধারণ গাড়ি লাগবে, পরিবহন খরচ ক্রেতার।" },
  "d.bid26": { short: true, en: "He bids twenty-six taka. Bids are anonymous, so others see a number, not his name.", bn: "তিনি কেজিতে ছাব্বিশ টাকা বিড করেন। বিড গোপন থাকে — অন্যরা নাম নয়, শুধু একটি নম্বর দেখেন।" },
  "d.outbid": { en: "Another dealer bids higher, and his screen updates live: outbid.", bn: "আরেকজন ডিলার বেশি দাম দেন, আর হাসানের স্ক্রিনে সঙ্গে সঙ্গে দেখায় — তিনি পিছিয়ে পড়েছেন।" },
  "d.raise": { en: "He raises to twenty-eight and leads again.", bn: "তিনি আঠাশ টাকা দিয়ে আবার এগিয়ে যান।" },
  "d.end": { short: true, en: "When time runs out, the highest bid wins automatically.", bn: "সময় শেষ হলে সবচেয়ে বেশি দামের বিডটি নিজে থেকেই জিতে যায়।" },
  "d.won": { short: true, en: "The deal is created, and both sides are notified at once.", bn: "সঙ্গে সঙ্গে ডিল তৈরি হয়, আর দুই পক্ষই নোটিফিকেশন পান।" },

  // 03 own price and offers
  "o.card": { en: "Chapter three. Farmers can also set their own price and take offers.", bn: "অধ্যায় তিন। কৃষক নিজের দাম ঠিক করে ডিলারদের অফারও নিতে পারেন।" },
  "o.offer": { en: "Karim sells potatoes by the mon. Hasan offers ten mon at eight hundred sixty taka, with twelve hours to reply.", bn: "করিম মণ হিসেবে আলু বিক্রি করছেন। হাসান দশ মণ, প্রতি মণ আটশো ষাট টাকায় অফার দেন — উত্তরের জন্য বারো ঘণ্টা।" },
  "o.sees": { en: "Karim sees the offer with the dealer's name and a reply timer.", bn: "করিম ডিলারের নাম আর উত্তরের সময়সহ অফারটি দেখেন।" },
  "o.counter": { en: "He can accept, reject or counter once. He asks eight hundred eighty.", bn: "তিনি গ্রহণ, বাতিল বা একবার পাল্টা প্রস্তাব দিতে পারেন। তিনি আটশো আশি টাকা চান।" },
  "o.accept": { en: "Hasan accepts. A second deal is made, and the rest stays on sale.", bn: "হাসান রাজি হন। দ্বিতীয় ডিল তৈরি হয়, বাকি আলু বিক্রির জন্য থেকে যায়।" },

  // 04 transport and delivery
  "t.card": { short: true, en: "Chapter four. Transporters compete for the trip, and the dealer, who pays, chooses.", bn: "অধ্যায় চার। ট্রিপের জন্য পরিবহন মালিকেরা প্রতিযোগিতা করেন, আর খরচ দেন বলে ডিলার বেছে নেন।" },
  "t.wait": { en: "The tomato deal waits for transport. Hasan can set how long offers stay open.", bn: "টমেটোর ডিল এখন পরিবহনের অপেক্ষায়। অফার কতক্ষণ নেওয়া হবে, হাসান তা ঠিক করতে পারেন।" },
  "t.rafiq": { en: "Rafiq of Bogura Logistics only sees deals his approved vehicles can carry.", bn: "বগুড়া লজিস্টিকসের রফিক শুধু সেই ডিলগুলো দেখেন, যা তার অনুমোদিত গাড়িতে নেওয়া যায়।" },
  "t.offer": { short: true, en: "He offers a truck for four thousand five hundred taka, picking up on harvest morning.", bn: "তিনি চার হাজার পাঁচশো টাকায় একটি ট্রাক অফার করেন, ফসল তোলার দিন সকালে পিকআপ।" },
  "t.saving": { en: "In winter a normal vehicle is safe and cheaper, so the offer is tagged Cost-saving.", bn: "শীতে সাধারণ গাড়িই নিরাপদ আর সস্তা, তাই অফারটিতে কস্ট-সেভিং ট্যাগ লাগে।" },
  "t.compare": { short: true, en: "Hasan compares offers: rating, vehicle, price per kilo and season tags.", bn: "হাসান অফারগুলো পাশাপাশি দেখেন: রেটিং, গাড়ি, কেজিপ্রতি খরচ আর মৌসুমি ট্যাগ।" },
  "t.counter": { en: "He counters Rafiq at four thousand. Only the price can change.", bn: "তিনি রফিককে চার হাজার টাকার পাল্টা প্রস্তাব দেন; শুধু দামই বদলানো যায়।" },
  "t.accept": { en: "Rafiq accepts, and the trip is booked at once.", bn: "রফিক রাজি হন, আর সঙ্গে সঙ্গে ট্রিপ বুক হয়ে যায়।" },
  "t.code": { short: true, en: "Karim gets a four-digit pickup code, shared only after loading and weighing.", bn: "করিম চার অঙ্কের একটি পিকআপ কোড পান — মাল তোলা আর ওজনের পরেই তা চালককে দেন।" },
  "t.auto": { en: "He also decides what happens if delivery fails while he is away.", bn: "ডেলিভারি ব্যর্থ হলে আর তিনি সাড়া দিতে না পারলে কী হবে, সেটাও আগে থেকে ঠিক করা যায়।" },
  "t.pickup": { en: "At the farm, Rafiq enters the pickup code. The tomatoes are on the road.", bn: "খামারে রফিক পিকআপ কোড দেন। টমেটো এখন রাস্তায়।" },
  "t.deliver": { short: true, en: "At the shop, Hasan checks the load and gives his delivery code. Deal complete.", bn: "দোকানে হাসান মাল দেখে ডেলিভারি কোড দেন। ডিল সম্পন্ন।" },
  "t.review": { en: "Finally, everyone rates each other, and reviews show on their profiles.", bn: "শেষে সবাই একে অপরকে রেটিং দেন, আর রিভিউ প্রোফাইলে দেখা যায়।" },

  // 05 delivery failure and emergency sale
  "e.card": { short: true, en: "Chapter five. If a vehicle breaks down, FreshNest saves the load with an emergency sale.", bn: "অধ্যায় পাঁচ। পথে গাড়ি নষ্ট হলে ফ্রেশনেস্ট জরুরি বিক্রির মাধ্যমে ফসল বাঁচায়।" },
  "e.report": { en: "Rafiq's van with Karim's chillies broke down near Hatikumrul. He reports it.", bn: "করিমের কাঁচা মরিচ নিয়ে রফিকের ভ্যান হাটিকুমরুলের কাছে নষ্ট হয়েছে। তিনি রিপোর্ট করেন।" },
  "e.form": { short: true, en: "Place, reason, usable quantity, whether the van can move, and a photo.", bn: "জায়গা, কারণ, কতটা মাল ভালো আছে, গাড়ি চলবে কি না, আর একটি ছবি।" },
  "e.admin": { en: "The admin sees it at once: the photo, shelf life left and the transporter's record.", bn: "অ্যাডমিন সঙ্গে সঙ্গে দেখেন: ছবি, ফসল আর কতক্ষণ ভালো থাকবে, আর পরিবহন মালিকের আগের রেকর্ড।" },
  "e.approve": { short: true, en: "Nusrat approves. The Dhaka dealer is told, and Karim is asked to start an emergency sale.", bn: "নুসরাত অনুমোদন দেন। ঢাকার ডিলারকে জানানো হয়, আর করিমকে জরুরি বিক্রি শুরু করতে বলা হয়।" },
  "e.home": { en: "Karim sees it on his home screen.", bn: "করিম হোম স্ক্রিনেই তা দেখেন।" },
  "e.start": { en: "The system suggests a price drop and a short bidding time. Karim starts the sale.", bn: "সিস্টেম দাম কমানো আর অল্প সময়ের নিলামের পরামর্শ দেয়। করিম বিক্রি শুরু করেন।" },
  "e.widen": { en: "Dealers near the van hear first. Without bids, it widens to the district, then nearby districts like Bogura.", bn: "প্রথমে গাড়ির কাছের ডিলাররা জানতে পারেন। বিড না এলে পুরো জেলায়, তারপর বগুড়ার মতো পাশের জেলায় ছড়ায়।" },
  "e.hasan": { short: true, en: "In Bogura, Hasan sees the red Emergency tag. A local transporter collects from the van.", bn: "বগুড়ায় হাসান লাল ইমার্জেন্সি ট্যাগ দেখেন। স্থানীয় পরিবহন মালিক গাড়ি থেকে মাল তুলে আনবেন।" },
  "e.bid": { en: "He bids, and produce that would rot by the road is sold.", bn: "তিনি বিড করেন — রাস্তায় পচে যেত এমন ফসল বিক্রি হয়ে যায়।" },

  // 06 cancellations and reports
  "c.card": { en: "Chapter six. Clear rules keep everyone honest.", bn: "অধ্যায় ছয়। স্পষ্ট নিয়ম সবাইকে সৎ রাখে।" },
  "c.request": { en: "Transport is booked, so Hasan can only request a cancellation, and an admin decides.", bn: "পরিবহন আগেই বুক হয়েছে, তাই হাসান শুধু বাতিলের আবেদন করতে পারেন; সিদ্ধান্ত নেন অ্যাডমিন।" },
  "c.report": { en: "A dealer cancelled on Karim when prices fell. Karim reports it with a fixed reason; the deal is attached.", bn: "দাম কমে যাওয়ায় এক ডিলার করিমের ডিল বাতিল করেছিলেন। করিম নির্দিষ্ট কারণ বেছে অভিযোগ করেন; ডিলটি নিজে থেকেই যুক্ত হয়।" },

  // 07 admin office
  "a.card": { en: "Chapter seven. Nusrat, the Super Admin, keeps the marketplace safe.", bn: "অধ্যায় সাত। সুপার অ্যাডমিন নুসরাত বাজারকে নিরাপদ রাখেন।" },
  "a.overview": { short: true, en: "The overview shows urgent work, platform numbers and automatic alerts.", bn: "ওভারভিউতে জরুরি কাজ, প্ল্যাটফর্মের হিসাব আর স্বয়ংক্রিয় সতর্কতা দেখা যায়।" },
  "a.verify": { en: "A new dealer's ID and trade licence: Nusrat checks them and approves.", bn: "নতুন এক ডিলারের এনআইডি আর ট্রেড লাইসেন্স — নুসরাত যাচাই করে অনুমোদন দেন।" },
  "a.cases": { en: "Hasan's cancellation request: the damage is not proven, so she rejects it with a reason.", bn: "হাসানের বাতিলের আবেদন: ক্ষতির প্রমাণ নেই, তাই কারণ লিখে তিনি আবেদনটি নাকচ করেন।" },
  "a.warn": { en: "On Karim's report she warns the dealer; it stays on their record.", bn: "করিমের অভিযোগে তিনি ডিলারকে সতর্ক করেন; এটি তাদের রেকর্ডে থেকে যায়।" },
  "a.business": { short: true, en: "The Business page shows how FreshNest earns: upazila market reports and sponsored offers for agri companies.", bn: "বিজনেস পেজে দেখা যায় ফ্রেশনেস্টের আয়: কৃষি কোম্পানির জন্য উপজেলাভিত্তিক বাজার রিপোর্ট আর স্পনসরড অফার।" },
  "a.full": { en: "Full mode adds products and seasons, announcements, analytics and team settings.", bn: "ফুল মোডে আরও আছে পণ্য ও মৌসুম, ঘোষণা, অ্যানালিটিক্স আর টিম সেটিংস।" },

  // 08 Bangla and phones
  "b.card": { en: "Chapter eight. Made for real farmers: in their language, on their phones.", bn: "অধ্যায় আট। আসল কৃষকদের জন্য তৈরি — তাদের ভাষায়, তাদের মোবাইলে।" },
  "b.bangla": { short: true, en: "One click switches the whole interface to Bangla.", bn: "এক ক্লিকেই পুরো ইন্টারফেস বাংলায় বদলে যায়।" },
  "b.english": { en: "And back to English.", bn: "আবার এক ক্লিকে ইংরেজিতে ফেরা যায়।" },
  "b.phone": { short: true, en: "It is fully responsive, with a slide-in menu on phones.", bn: "সাইটটি পুরোপুরি রেসপনসিভ, মোবাইলে স্লাইড-ইন মেনুসহ।" },

  // 09 thank you
  "end": { short: true, en: "Built with Next.js, Express, PostgreSQL and Socket.io, tested with Vitest, Postman and Selenium. Live at freshnest-bd dot vercel dot app. Thank you for watching.", bn: "নেক্সট জেএস, এক্সপ্রেস, পোস্টগ্রেএসকিউএল আর সকেট আইও দিয়ে তৈরি; ভাইটেস্ট, পোস্টম্যান আর সেলেনিয়াম দিয়ে পরীক্ষা করা। লাইভ: ফ্রেশনেস্ট বিডি ডট ভার্সেল ডট অ্যাপ। দেখার জন্য ধন্যবাদ।" },
};

/** Small labels above each caption */
export const KICKERS = {
  brand: { en: "FreshNest", bn: "ফ্রেশনেস্ট" }, idea: { en: "The idea", bn: "মূল ভাবনা" }, signup: { en: "Sign up", bn: "সাইন আপ" }, login: { en: "Log in", bn: "লগ ইন" },
  fHome: { en: "Farmer · Home", bn: "কৃষক · হোম" }, fCreate: { en: "Farmer · Create a listing", bn: "কৃষক · লিস্টিং তৈরি" },
  dHome: { en: "Dealer · Home", bn: "ডিলার · হোম" }, dMarket: { en: "Dealer · Marketplace", bn: "ডিলার · মার্কেটপ্লেস" }, dEnd: { en: "Dealer · Bidding ends", bn: "ডিলার · নিলাম শেষ" },
  dOffer: { en: "Dealer · Make an offer", bn: "ডিলার · অফার" }, fAnswer: { en: "Farmer · Answer an offer", bn: "কৃষক · অফারের উত্তর" }, dCounter: { en: "Dealer · Counter-offer", bn: "ডিলার · পাল্টা প্রস্তাব" },
  dPurchases: { en: "Dealer · My Purchases", bn: "ডিলার · কেনাকাটা" }, tFind: { en: "Transporter · Find deals", bn: "পরিবহন · ডিল খোঁজা" }, dChoose: { en: "Dealer · Choose transport", bn: "ডিলার · পরিবহন বাছাই" },
  tCounter: { en: "Transporter · Counter-offer", bn: "পরিবহন · পাল্টা প্রস্তাব" }, fCode: { en: "Farmer · Pickup code", bn: "কৃষক · পিকআপ কোড" }, tTrip: { en: "Transporter · Pickup and delivery", bn: "পরিবহন · পিকআপ ও ডেলিভারি" },
  fReview: { en: "Farmer · Reviews", bn: "কৃষক · রিভিউ" }, tFail: { en: "Transporter · Report a failure", bn: "পরিবহন · সমস্যার রিপোর্ট" }, aFail: { en: "Admin · Delivery failures", bn: "অ্যাডমিন · ডেলিভারি সমস্যা" },
  fEmergency: { en: "Farmer · Emergency sale", bn: "কৃষক · জরুরি বিক্রি" }, dEmergency: { en: "Dealer · Emergency listing", bn: "ডিলার · জরুরি লিস্টিং" },
  dCancel: { en: "Dealer · Cancel a deal", bn: "ডিলার · ডিল বাতিল" }, fReport: { en: "Farmer · Report a problem", bn: "কৃষক · অভিযোগ" },
  aOverview: { en: "Admin · Overview", bn: "অ্যাডমিন · ওভারভিউ" }, aVerify: { en: "Admin · Verification", bn: "অ্যাডমিন · যাচাই" }, aCases: { en: "Admin · Cases", bn: "অ্যাডমিন · কেস" },
  aBusiness: { en: "Admin · Business model", bn: "অ্যাডমিন · ব্যবসায়িক মডেল" }, aAll: { en: "Admin · All tools", bn: "অ্যাডমিন · সব টুল" },
  language: { en: "Language", bn: "ভাষা" }, mobile: { en: "Mobile", bn: "মোবাইল" },
};

/** Chapter cards: title and subtitle */
export const CHAPTERS = {
  1: { en: ["Listing a harvest", "Karim Uddin · farmer · Bogura"], bn: ["ফসলের লিস্টিং", "করিম উদ্দিন · কৃষক · বগুড়া"] },
  2: { en: ["Bidding", "Hasan Traders · dealer · Bogura"], bn: ["নিলাম", "হাসান ট্রেডার্স · ডিলার · বগুড়া"] },
  3: { en: ["Own price and offers", "One counter-offer each"], bn: ["নিজের দাম ও অফার", "প্রতিটি অফারে একবার পাল্টা প্রস্তাব"] },
  4: { en: ["Transport and delivery", "Transporters compete, the dealer chooses"], bn: ["পরিবহন ও ডেলিভারি", "পরিবহন মালিকদের প্রতিযোগিতা, ডিলারের পছন্দ"] },
  5: { en: ["When a truck breaks down", "Delivery failure and emergency sale"], bn: ["পথে গাড়ি নষ্ট হলে", "ডেলিভারি সমস্যা ও জরুরি বিক্রি"] },
  6: { en: ["Cancellations and reports", "Clear rules for everyone"], bn: ["বাতিল ও অভিযোগ", "সবার জন্য স্পষ্ট নিয়ম"] },
  7: { en: ["The admin office", "Nusrat Jahan · Super Admin"], bn: ["অ্যাডমিন অফিস", "নুসরাত জাহান · সুপার অ্যাডমিন"] },
  8: { en: ["Bangla and phones", "Made for real farmers"], bn: ["বাংলা ও মোবাইল", "কৃষকদের জন্য তৈরি"] },
};
export const CHAPTER_WORD = { en: "Chapter", bn: "অধ্যায়" };
export const DIGITS = { en: (n) => String(n), bn: (n) => String(n).replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[x]) };

/** Chapter names in the video's chapter marks and chapters file */
export const SCENE_TITLES = {
  "00": { en: "Introduction", bn: "ভূমিকা" }, "01": { en: "The farmer lists a harvest", bn: "ফসলের লিস্টিং" }, "02": { en: "Bidding", bn: "নিলাম" },
  "03": { en: "Own price and offers", bn: "নিজের দাম ও অফার" }, "04": { en: "Transport and delivery", bn: "পরিবহন ও ডেলিভারি" },
  "05": { en: "Delivery failure and emergency sale", bn: "গাড়ি নষ্ট ও জরুরি বিক্রি" }, "06": { en: "Cancellations and reports", bn: "বাতিল ও অভিযোগ" },
  "07": { en: "The admin office", bn: "অ্যাডমিন অফিস" }, "08": { en: "Bangla and phones", bn: "বাংলা ও মোবাইল" }, "09": { en: "Thank you", bn: "ধন্যবাদ" },
};

/** Name tag shown in the browser bar for whoever is logged in */
export const BADGES = {
  karim: { en: "Karim Uddin · Farmer", bn: "করিম উদ্দিন · কৃষক" },
  hasan: { en: "Hasan Traders · Dealer", bn: "হাসান ট্রেডার্স · ডিলার" },
  rafiq: { en: "Bogura Logistics · Transporter", bn: "বগুড়া লজিস্টিকস · পরিবহন" },
  nusrat: { en: "Nusrat Jahan · Super Admin", bn: "নুসরাত জাহান · সুপার অ্যাডমিন" },
};

const LEAF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13C12 8.5 8.6 5.5 3.5 5.5 3.5 10.5 7 13 12 13zM12 10.5c0-4 3-7 8.5-7 0 4.8-3.3 7-8.5 7z"/></svg>';
const chip = (c, t) => `<span class="chip"><i style="background:${c}"></i>${t}</span>`;
export const INTRO = {
  en: `<div class="logo"><span class="mk">${LEAF}</span></div><div class="ch">Final year project</div><h1 class="xl">Fresh<em>Nest</em></h1>
    <p>A fresh-produce marketplace for Bangladesh: from the farm to the dealer, with transport in between.</p>
    <div class="chips">${chip("#1E9E57", "Farmers")}${chip("#E2711D", "Dealers")}${chip("#2B7BE4", "Transporters")}${chip("#12A594", "Admins")}</div>`,
  bn: `<div class="logo"><span class="mk">${LEAF}</span></div><div class="ch">ফাইনাল ইয়ার প্রজেক্ট</div><h1 class="xl">Fresh<em>Nest</em></h1>
    <p>বাংলাদেশের তাজা ফসলের অনলাইন বাজার: খামার থেকে ডিলার পর্যন্ত, মাঝখানে পরিবহন।</p>
    <div class="chips">${chip("#1E9E57", "কৃষক")}${chip("#E2711D", "ডিলার")}${chip("#2B7BE4", "পরিবহন")}${chip("#12A594", "অ্যাডমিন")}</div>`,
};
export const OUTRO = {
  en: `<div class="logo"><span class="mk">${LEAF}</span></div><h1>Thank you</h1>
    <div class="row2">
      <div class="box"><h3>Built with</h3><ul><li>Next.js 16 · React 19 · TypeScript</li><li>Express 5 API · Socket.io live updates</li><li>PostgreSQL · Prisma · JWT sessions</li><li>Vercel · Render · Neon (Singapore)</li></ul></div>
      <div class="box"><h3>Tested with</h3><ul><li>Vitest: 81 automated tests</li><li>Postman: 119 API checks</li><li>Selenium: main flows in Chrome</li><li>English and বাংলা · phone to desktop</li></ul></div>
    </div>
    <div class="url2">Live at <span>freshnest-bd.vercel.app</span></div>`,
  bn: `<div class="logo"><span class="mk">${LEAF}</span></div><h1>ধন্যবাদ</h1>
    <div class="row2">
      <div class="box"><h3>যা দিয়ে তৈরি</h3><ul><li>Next.js 16 · React 19 · TypeScript</li><li>Express 5 API · Socket.io লাইভ আপডেট</li><li>PostgreSQL · Prisma · JWT সেশন</li><li>Vercel · Render · Neon (সিঙ্গাপুর)</li></ul></div>
      <div class="box"><h3>যেভাবে পরীক্ষা করা</h3><ul><li>Vitest: ৮১টি স্বয়ংক্রিয় টেস্ট</li><li>Postman: ১১৯টি API চেক</li><li>Selenium: Chrome-এ মূল কাজগুলো</li><li>ইংরেজি ও বাংলা · মোবাইল থেকে ডেস্কটপ</li></ul></div>
    </div>
    <div class="url2">লাইভ: <span>freshnest-bd.vercel.app</span></div>`,
};
