# Writes speech.html: the slide-by-slide defense speech for Riyan_1014.pptx (60 slides).
# Run: python make.py && node build.mjs   ->  FreshNest-Defense-Speech.pdf
# English = what to say to the board; Bangla = notes to understand the fundamentals.
import io, re, os

HERE = os.path.dirname(os.path.abspath(__file__))
FULL = "../presentation/diagrams-full/"
GANTT = "../presentation/diagrams/gantt-chart.png"

def say(t, label="🎤 Board-কে বলো (English)"):
    # [[...]] = a sentence you may drop when time is short
    t = re.sub(r"\[\[(.+?)\]\]", r'<span class="opt">✂ \1</span>', t.strip())
    paras = "".join(f"<p>{p.strip()}</p>" for p in t.split("\n\n"))
    return f'<div class="box say"><div class="h">{label}</div><div class="en">{paras}</div></div>'

def bn(t, h="📘 বুঝে নাও"):
    return f'<div class="box bn"><div class="h">{h}</div>{t.strip()}</div>'

def extra(t):
    return f'<div class="box extra"><div class="h">➕ সময় থাকলে বা প্রশ্ন এলে যোগ করো (English)</div><div class="en">{t.strip()}</div></div>'

def wh(rows, h="❓ WH প্রশ্নে ভূমিকা: এই diagram কেন?"):
    tr = "".join(f"<tr><td class='w'>{a}</td><td>{b}</td></tr>" for a, b in rows)
    return f'<div class="box wh"><div class="h">{h}</div><table class="whtab">{tr}</table></div>'

def qa(items, h="⚠️ প্রশ্ন এলে (উত্তর English-এ)"):
    s = "".join(f'<div class="qa"><span class="qq">Q: {q}</span><br>{a}</div>' for q, a in items)
    return f'<div class="box trap"><div class="h">{h}</div>{s}</div>'

def img(src, cap="", mh=None):
    st = f' style="max-height:{mh}mm"' if mh else ""
    c = f'<div class="cap">{cap}</div>' if cap else ""
    return f'<div class="fig"><img src="{src}"{st}>{c}</div>'

def slide(n, title, t, *parts, new=False):
    cls = "slide newpage" if new else "slide"
    return (f'<section class="{cls}"><div class="sh"><span class="no">Slide {n}</span>'
            f'<span class="ti">{title}</span><span class="tm">⏱ {t}</span></div>' + "".join(parts) + "</section>")

S = []

# ------------------------------------------------------------------ 1-2
S.append(slide(1, "Title", "20 s", say("""
Assalamu Alaikum. Good morning, respected supervisor and honourable members of the board. I am Riyan Khalashi, ID 0242310005341014. Today I will present my project, <b>FreshNest</b>: an online agricultural marketplace that connects farmers, dealers and transport providers in Bangladesh. My supervisor is <b>Khalid Been Md. Badruzzaman Biplob</b> sir, Lecturer (Senior Scale), Department of Software Engineering.
"""), bn("""
<ul><li>প্রথম ২০ সেকেন্ড সবচেয়ে গুরুত্বপূর্ণ: ধীরে, পরিষ্কার, board-এর দিকে তাকিয়ে বলো। Slide-এর দিকে পিঠ দিয়ে না।</li>
<li>সময় দুপুরের পর হলে "Good afternoon" বলবে।</li>
<li>এক লাইনে FreshNest: <b>কৃষক সরাসরি যাচাই করা dealer-এর কাছে তাজা ফসল বেচে, আর যাচাই করা transport provider সেটা পৌঁছে দেয়</b>।</li></ul>
""")))

S.append(slide(2, "Outlines", "15 s", say("""
This is the outline of my presentation. First the project overview, objectives, gap, scope and feasibility. Then the planning and schedule, the target users, how I collected the requirements, and the functional requirements. After that the system design with the diagrams, the software testing, and finally a sample of the running system.
"""), bn("""
<p>Outline পড়ে শোনাবে না, <b>তিন ভাগে</b> বলো: (১) কী আর কেন (overview → feasibility), (২) কীভাবে বানালাম (planning → design), (৩) কাজ করে তার প্রমাণ (testing → project sample)। এতে board বুঝবে তোমার presentation-এর একটা গল্প আছে।</p>
""")))

# ------------------------------------------------------------------ 3 overview
S.append(slide(3, "Project Overview", "60 s (✂ 40 s)", say("""
Let me start with the problem. In Bangladesh about 45 percent of all workers are in agriculture, yet farmers earn very little. Between the farm and the market, middlemen push prices up by as much as 116 percent for green chilli, and up to 43 percent of the major fruits and vegetables is lost after harvest.

<b>FreshNest is my solution.</b> It is an online marketplace where a farmer sells fresh produce directly to verified dealers, by open bidding or at the farmer's own price, and verified transport providers carry it. The product's shelf life drives the whole system: it sets a safe deadline, decides how far a listing is shown and which vehicle is suitable. [[Pickup and delivery codes prove every handover, and if a vehicle breaks down, an admin-approved emergency sale sells the produce nearby before it spoils.]]

So FreshNest gives farmers a fairer price, cuts post-harvest waste and builds trust in the supply chain, and that moves our agricultural sector forward.
"""), bn("""
<p>Slide-এ যা লেখা আছে সেটা থাকুক; তুমি বলবে <b>সমস্যা → সমাধান → প্রভাব</b> এই গল্পে। নিচের টেবিলটা মাথায় রাখো:</p>
<table><tr><th style="width:30%">সমস্যা (কৃষি খাতে)</th><th style="width:36%">FreshNest-এর সমাধান</th><th>কৃষি খাতে প্রভাব</th></tr>
<tr><td>অনেক মধ্যস্বত্বভোগী, দাম ৭২–১১৬% বাড়ে [2]</td><td>কৃষক সরাসরি dealer-এর কাছে বেচে; open bidding-এ dealer-রা প্রতিযোগিতা করে</td><td>কৃষক ন্যায্য দাম পায়, ভোক্তার দামও কমতে পারে</td></tr>
<tr><td>শুধু স্থানীয় হাটের পাইকার</td><td>upazila → district (বাছাই করা জেলা) → সারা দেশ পর্যন্ত listing দেখানো</td><td>বাজার বড় হয়, এক এলাকার পাইকারের একচেটিয়া কমে</td></tr>
<tr><td>২৩.৬–৪৩.৫% পচে নষ্ট, বছরে ৳৩,৪৪২ কোটি [3]</td><td>shelf life থেকে নিরাপদ deadline, ঠিক গাড়ি (যেমন refrigerated), emergency sale</td><td>অপচয় কমে, খাদ্য নিরাপত্তায় সাহায্য</td></tr>
<tr><td>ফোনে গাড়ি খোঁজা, ভুল গাড়ি</td><td>নির্দিষ্ট গাড়ির offer, capacity আর facility মিলিয়ে, double booking বন্ধ</td><td>transport provider-রা নতুন কাজ পায়, খালি ট্রিপ কমে</td></tr>
<tr><td>handover-এ আস্থা নেই</td><td>verification, pickup/delivery code, rating, report</td><td>লেনদেনে স্বচ্ছতা আর রেকর্ড</td></tr>
<tr><td>গাড়ি নষ্ট হলে সব শেষ</td><td>admin-অনুমোদিত emergency sale, আটকে থাকা গাড়ির কাছের dealer-দের কাছে</td><td>কৃষক কিছু কম পায়, কিন্তু সব হারায় না</td></tr></table>
<p><b>আরও তথ্য, চাইলে বলবে:</b> কৃষিতে ৪৫% কর্মী কিন্তু GDP-র মাত্র ~১১.৭% (FY22) [1], মানে কৃষকের আয় কম। FreshNest কৃষক, dealer আর transport provider-এর জন্য <b>বিনামূল্যে</b>। আয় আসবে agri company-র (বীজ, সার) upazila market report subscription (৳১,৫০০ / upazila / মাস) আর চিহ্নিত sponsored offer থেকে। Upazila-ভিত্তিক বাজারের তথ্য ভবিষ্যতে পরিকল্পনাতেও কাজে লাগবে।</p>
"""), qa([
 ("What is new in FreshNest compared with an ordinary online shop?",
  "Three things together on one platform: the product's shelf life drives the deadline, the reach and the vehicle; transport is part of the deal, with vehicle-specific offers and handover codes; and a failed delivery is rescued by an emergency sale near the stuck vehicle."),
 ("Who benefits most?",
  "The farmer, who gets more buyers and a fairer price. Dealers get verified supply from a wider area, transport providers get trips that fit their vehicles, and less produce is wasted."),
])))

# ------------------------------------------------------------------ 4 objectives
S.append(slide(4, "Objectives", "40 s (✂ 25 s)", say("""
I set six objectives. One: let farmers reach verified dealers beyond the local market, by open bidding or at their own price. Two: use each product's shelf life to set safe deadlines, suggest who sees a listing and pick the right vehicle. Three: make transport open and fair, with offers for specific vehicles, one dealer counter-offer and codes at pickup and delivery. Four: save the produce when a delivery fails. [[Five: give admins the tools to verify users, handle reports and read market analytics. And six: build a complete web system with live updates, cloud hosting and an Android app.]]
"""), bn("""
<p><b>Objective কী?</b> Project শেষে কী কী অর্জন হবে, তার নির্দিষ্ট লক্ষ্য। ভালো objective মাপা যায়: "হয়েছে কি হয়নি" বলা যায়। প্রতিটা objective একটা gap-এর উত্তর:</p>
<table><tr><th>#</th><th>Objective</th><th>কোন gap-এর উত্তর (slide 5)</th></tr>
<tr><td>1</td><td>বাইরের verified dealer, bidding বা নিজের দাম</td><td>Long supply chains, Narrow market access</td></tr>
<tr><td>2</td><td>shelf life → deadline, reach, vehicle</td><td>Post-harvest loss</td></tr>
<tr><td>3</td><td>নির্দিষ্ট গাড়ির offer, counter, code</td><td>Unplanned transport, Little trust at handover</td></tr>
<tr><td>4</td><td>emergency sale</td><td>No plan for breakdowns</td></tr>
<tr><td>5</td><td>admin-এর হাতিয়ার</td><td>Trust (verification, report)</td></tr>
<tr><td>6</td><td>পুরো web system + app</td><td>সবগুলো বাস্তবে চালানোর জন্য</td></tr></table>
""")))

# ------------------------------------------------------------------ 5 gap
S.append(slide(5, "Project Gap", "45 s (✂ 30 s)", say("""
These are the six gaps I found. Long supply chains: every middleman adds a margin, so farm-to-retail markups reach 116 percent for green chilli and 87 percent for onion, and the farmer gets a small share. Narrow market access: farmers sell only to traders who come to the local market. Post-harvest loss: 23.6 to 43.5 percent of thirteen major fruits and vegetables is lost, about 3,442 crore taka a year. [[Transport is unplanned and found by phone. There is little trust at handover: no record of who took the produce and no ratings. And there is no plan when a vehicle breaks down.]] Each objective I just showed closes one of these gaps.
"""), bn("""
<p><b>Project gap কী?</b> বর্তমান অবস্থা আর যা হওয়া উচিত, তার মাঝের ফাঁক; এটাই প্রমাণ করে project-টা কেন দরকার। প্রথম তিনটা gap সংখ্যা দিয়ে প্রমাণিত (published source), শেষ তিনটা domain study আর scenario analysis থেকে।</p>
<ul><li>[2] Centre for Policy Dialogue (CPD), 2025-এর study, The Business Standard-এ প্রকাশিত।</li>
<li>[3] Bangladesh Agricultural University-র study, The Daily Star-এ প্রকাশিত।</li>
<li>Post-harvest loss = ফসল তোলার পর থেকে ভোক্তার কাছে পৌঁছানো পর্যন্ত যা নষ্ট হয় (পচে যাওয়া, দেরি, ভুল পরিবহন)।</li></ul>
"""), qa([
 ("How exactly does FreshNest reduce the markup?",
  "It removes links from the chain: the farmer sells directly to a verified dealer, and in open bidding the dealers compete, so the price is set by competition rather than by the one trader who comes to the village."),
 ("Can software really reduce post-harvest loss?",
  "Software cannot cool the produce, but it removes the delays: safe deadlines from shelf life, a suitable vehicle, and a fast emergency sale near a broken-down vehicle, so less produce waits until it spoils."),
])))

# ------------------------------------------------------------------ 6 scope
S.append(slide(6, "Project Scope", "30 s (✂ 20 s)", say("""
The scope sets the boundary of the project. In scope are the four roles with admin verification, phone login and password reset by SMS, the product list with shelf life and units, three levels of reach, both selling modes, vehicle-specific transport with handover codes, the delivery-failure flow, ratings, reports, live notifications, the admin panel, and a responsive website with an Android app. [[Out of scope are online payment, SMS or push messages for marketplace events, live weather forecasts, GPS tracking, an iPhone app and transport arranged outside the platform.]]
"""), bn("""
<p><b>Scope কেন দরকার?</b> সীমিত সময়ে কী বানাব আর কী বানাব না, সেটা আগে ঠিক না করলে project শেষ হয় না (scope creep)। Out of scope মানে "অসম্ভব" না, মানে <b>এই version-এ না</b>, future work।</p>
<ul><li>"SMS for marketplace events" মানে outbid-এর মতো খবর SMS-এ। Report-এর পরে pickup আর delivery code-ও SMS-এ যাওয়ার ব্যবস্থা যোগ হয়েছে; code সবসময় app-এও দেখা যায় (Part B দেখো)।</li>
<li>Weather: live forecast-এর বদলে একটা <b>season calendar</b> ব্যবহার হয় (কোন মাসে সাধারণ গাড়িতে ঝুঁকি)।</li></ul>
"""), qa([
 ("Why no online payment?",
  "Handling money needs a licensed payment gateway and strict rules, which is beyond this project. Dealers and farmers settle the payment directly, as they do today; online payment is future work."),
 ("Why no GPS tracking?",
  "It needs the driver's phone to send location all the time, which costs data and battery. The pickup and delivery codes already prove when the produce was picked up and delivered."),
])))

# ------------------------------------------------------------------ 7 feasibility
S.append(slide(7, "Feasibility Study", "40 s (✂ 25 s)", say("""
A feasibility study checks, before building, whether the project can really be done. Technically it is highly feasible: mature, free tools like Next.js, Express, PostgreSQL and Socket.IO, and one background job every five seconds runs all the timed rules. Economically it is highly feasible: free hosting plans, and income from market reports and sponsored offers. Operationally it is feasible: it works in any browser and as an Android app, with one dashboard per role. [[The schedule was met, from the proposal on 23 March to the report on 30 November. And legally it is feasible: open-source licences, private ID documents, and no payments handled.]]
"""), bn("""
<p>Feasibility-র ৫টা দিক মনে রাখার শব্দ: <b>TELOS</b> = Technical, Economic, Legal, Operational, Schedule।</p>
<table><tr><th style="width:22%">ধরন</th><th>প্রশ্ন</th><th>FreshNest-এ উত্তর</th></tr>
<tr><td>Technical</td><td>প্রযুক্তি আর দক্ষতা আছে?</td><td>পরিচিত, free tool; সব timed rule এক job-এ</td></tr>
<tr><td>Economic</td><td>খরচ চলবে? আয় কোথা থেকে?</td><td>Vercel, Render, Neon, Cloudinary-র free plan; আয়: upazila report ৳১,৫০০/মাস + sponsored offer</td></tr>
<tr><td>Operational</td><td>মানুষ ব্যবহার করতে পারবে?</td><td>browser + Android, role-ভিত্তিক dashboard; warning দেয় কিন্তু আটকায় না</td></tr>
<tr><td>Schedule</td><td>সময়ে শেষ হবে?</td><td>সব milestone সময়মতো</td></tr>
<tr><td>Legal</td><td>আইনি বাধা আছে?</td><td>MIT/Apache license, ID document private, টাকা লেনদেন নেই</td></tr></table>
<p>"Highly feasible" vs "Feasible": প্রথমটায় ঝুঁকি প্রায় নেই; দ্বিতীয়টায় ছোট ঝুঁকি আছে (যেমন operational: সব কৃষকের smartphone ব্যবহারের অভ্যাস নেই)।</p>
""")))

# ------------------------------------------------------------------ 8-9 planning
S.append(slide(8, "Project Planning", "25 s", say("""
For planning I followed an incremental methodology. I first fixed the requirements and built a clickable prototype, then built the system phase by phase, the marketplace first, then transport and the admin office, and tested each part before starting the next. These are the eight phases and the eight milestones, from the proposal on 23 March to the report on 30 November.
"""), bn("""
<p><b>SDLC model তুলনা:</b> <b>Waterfall</b> = সব requirement আগে ঠিক, তারপর একবারে design → build → test; পরে বদলানো কঠিন। <b>Incremental</b> = system ছোট ছোট অংশে (increment) বানানো, প্রতিটা অংশ test করে পরেরটা; আগেই কাজ করা system দেখানো যায়। <b>Agile/Scrum</b> = ছোট sprint, বারবার feedback, team-ভিত্তিক।</p>
<p><b>কেন incremental:</b> supervisor-এর feedback-এ requirement ধাপে ধাপে বেড়েছে; একা কাজ, তাই আগে marketplace চালু করে test, তারপর transport। <b>Milestone</b> = একটা নির্দিষ্ট দিন যখন একটা বড় deliverable শেষ (সময়কাল নেই)।</p>
""")))

S.append(slide(9, "Project Scheduling (Gantt chart)", "20 s", img(GANTT, "", 70), wh([
 ("কী (What)", "সময়ের ছক: বামে ৮টা phase, উপরে মাস (March–November 2026), bar = কাজ কবে চলেছে, ◆ = milestone।"),
 ("কেন (Why)", "পুরো project সময়ে শেষ হবে কিনা পরিকল্পনা আর নজরদারি করতে; কোন কাজ কোনটার পরে, এক নজরে।"),
 ("কে / কখন", "Project manager (এখানে আমি) আর supervisor; planning phase-এ বানানো, কাজের সাথে মিলিয়ে দেখা।"),
 ("কীভাবে পড়বে", "Bar-গুলো সিঁড়ির মতো নামে (incremental); শেষে Deployment আর Report একটু overlap করেছে।"),
], "❓ WH প্রশ্নে ভূমিকা"), say("""
This Gantt chart shows the same plan on a timeline. Each row is a phase and each bar shows when it ran between March and November 2026; the diamonds are the milestones. The bars go down like stairs because each increment started after the previous one was tested, and deployment and the report overlap at the end to save time.
""")))

# ------------------------------------------------------------------ 10-12 users
S.append(slide(10, "Target Users and Tentative Elicitation Process (section)", "5 s", say("Next, who the system is for, and how I collected the requirements.")))

S.append(slide(11, "Target Users", "30 s (✂ 20 s)", say("""
FreshNest has four types of users. Farmers, from small farmers to large agri-entrepreneurs, list their produce and sell it by bidding or at their own price. Dealers are verified traders or wholesalers who buy in bulk, book the transport and give the delivery code. Transport providers are verified owners of pickups, trucks or covered vans who offer trips that fit the load. [[And admins are FreshNest staff, led by a Super Admin, who verify users and decide cases and delivery failures.]]
"""), bn("""
<ul><li><b>কৃষকের verification নেই কেন?</b> অনেক কৃষকের trade licence নেই; কাগজ চাইলে তারা বাদ পড়ত। Dealer আর transport provider অন্যের টাকা আর মাল নিয়ে কাজ করে, তাই তাদের NID + trade licence / driving licence admin দেখে। কৃষকের আস্থা আসে rating আর report থেকে।</li>
<li><b>Admin team:</b> Super Admin নতুন admin যোগ করে আর permission দেয় (যেমন VERIFY, DEALS, REPORTS, ANNOUNCE, ANALYTICS)। Ban তুলতে পারে শুধু Super Admin। প্রতিটা admin কাজ AdminLog-এ লেখা থাকে।</li></ul>
""")))

S.append(slide(12, "Tentative Elicitation Process", "30 s (✂ 20 s)", say("""
Requirement elicitation means collecting the requirements from the right sources. I used five techniques. Supervisor meetings, to agree the idea and the scope. Scenario analysis: a harvest season seen by the farmer, the dealer and the transport provider, and a day in the admin office. Prototyping: clickable HTML dashboards for each role, reviewed page by page. [[A domain study of published research on markups and post-harvest loss. And use-case analysis of every main flow.]] It is called tentative because the requirements were refined as the prototype was reviewed.
"""), bn("""
<ul><li><b>Elicitation</b> = requirement "বের করে আনা": stakeholder-দের কাছ থেকে, কাগজপত্র থেকে, বা prototype দেখিয়ে।</li>
<li><b>Scenario</b> = একটা বাস্তব গল্প ("আমের মৌসুমে করিম ভাই ২৫ মণ আম বেচবেন…"), যা থেকে ধাপ আর নিয়ম বের হয়।</li>
<li><b>Prototype</b> = আসল system-এর আগে ক্লিক করা যায় এমন নমুনা; ভুল আগেই ধরা পড়ে, বদলানো সস্তা।</li>
<li><b>Tentative</b> = প্রাথমিক, পরে বদলাতে পারে।</li></ul>
""")))

# ------------------------------------------------------------------ 13-17 FR
FRBN = bn("""
<ul><li><b>Functional requirement (FR)</b> = system <b>কী করবে</b> (যেমন "dealer bid দিতে পারবে")। <b>Non-functional (NFR)</b> = <b>কতটা ভালোভাবে</b> করবে: security, performance, usability।</li>
<li>FreshNest-এর NFR উদাহরণ (জিজ্ঞেস করলে): password bcrypt hash · httpOnly cookie · প্রতিটা API উত্তর ২ সেকেন্ডের কম (Postman-এ চেক) · phone-এ responsive · live update।</li>
<li>প্রতিটা FR-এর ৪টা ঘর: ID, নাম, বিবরণ, কোন user। ৪০টা FR flow অনুযায়ী সাজানো: account → listing → bidding/offer → deal → transport → failure → admin।</li>
<li>কোনো FR জিজ্ঞেস করলে: "FR15 says…" বলে বিবরণ নিজের ভাষায় বলো, তারপর একটা উদাহরণ দাও।</li></ul>
""")
S.append(slide(13, "Functional Requirements (1/5)", "15 s", say("""
Functional requirements describe what the system must do. I have forty, grouped by flow. The first eight cover accounts: registration, login, password reset by SMS, profile, account standing, document upload, verification by an admin, and choosing a product from the admin's list.
"""), FRBN))
S.append(slide(14, "Functional Requirements (2/5)", "15 s", say("""
FR09 to FR16 cover listing and selling: creating a listing, units in kg, mon or ton, the scope and deadline suggestion, who can see a listing, market filters, the selling mode, open bidding, and Buy Now, where only one deal is made even if two dealers press it together.
""")))
S.append(slide(15, "Functional Requirements (3/5)", "12 s", say("""
FR17 to FR24 cover closing the bidding and relisting, own-price offers with one counter-offer and expiry, cancelling deals, which needs admin approval after transport is booked, and vehicles, where providers only see deals their vehicles can carry.
""")))
S.append(slide(16, "Functional Requirements (4/5)", "12 s", say("""
FR25 to FR32 cover transport offers and the offer window, the season tag, choosing or countering an offer, the handover codes, and the delivery-failure flow up to the emergency sale.
""")))
S.append(slide(17, "Functional Requirements (5/5)", "12 s", say("""
And FR33 to FR40 cover the emergency deal, ratings and reviews, reports, warnings and bans, notifications and live updates, the admin team, products and settings, and analytics with the business tools.
""")))

# ------------------------------------------------------------------ 18 design
S.append(slide(18, "System Design (section)", "10 s", say("""
Now the system design. I will go from the outside to the inside: the use case diagram, the activity diagrams, the sequence diagrams, the class diagram and the ER diagram.
"""), bn("""
<p><b>UML</b> (Unified Modeling Language) = software-এর নকশা আঁকার standard ভাষা। দুই রকম: <b>Behavioral</b> (system কী করে, কীভাবে চলে) → use case, activity, sequence; <b>Structural</b> (system কী দিয়ে তৈরি) → class। ER diagram UML না, database design-এর diagram (crow's foot notation)।</p>
<p><b>ক্রমটা কেন এমন:</b> বাইরে থেকে ভেতরে। Use case = কে কী করতে পারে → Activity = কোন ক্রমে → Sequence = ভেতরের কোন অংশ কাকে কী বলে → Class = code-এর গঠন → ER = data কীভাবে জমা থাকে।</p>
""")))

# ------------------------------------------------------------------ 19 use case
S.append(slide(19, "Use Case Diagram", "55 s (✂ 35 s)", img(FULL + "use-case.png", "", 66), wh([
 ("কী (What)", "System-কে বাইরে থেকে দেখা: কে (actor) system ব্যবহার করে আর কী কী (use case) করতে পারে। \"কী\" বলে, \"কীভাবে\" বলে না।"),
 ("কেন বানালাম (Why)", "৪টা role-এর কাজ আলাদা, কিছু কাজ সবার। কে কী পারবে তা নিয়ে ভুল বোঝাবুঝি এড়াতে আর scope-এর সীমা আঁকতে। ৪০টা FR এই use case-গুলো থেকেই এসেছে।"),
 ("কী দরকার ছিল", "সব role-এর কাজ এক ছবিতে; কোনটা সবার, কোনটা একজনের; কোন কাজ সবসময় আরেকটা চালায় (include), কোনটা শর্তে (extend)।"),
 ("কে ব্যবহার করে (Who)", "Client/supervisor (scope মেলাতে), developer (feature তালিকা), tester (test case বানাতে)।"),
 ("কখন (When)", "Requirement analysis phase-এ, design শুরুর আগে।"),
 ("কীভাবে পড়বে (How)", "বড় বাক্স = system boundary · লাঠি-মানুষ = actor · oval = use case · সরল লাইন = association (তীর নেই) · ড্যাশ «include» = সবসময় · ড্যাশ «extend» = শুধু শর্তে, তীর extension থেকে base-এর দিকে।"),
]), say("""
Before designing anything, I needed to know who uses the system and what each of them can do; a use case diagram answers exactly that. The box is the FreshNest system boundary, and outside are the four actors: farmer and dealer on the left, transport provider and admin on the right. Each oval is a use case, a service the system gives. The seven in the middle, like register, log in and rate and review, are shared by all four roles. [[The dashed «include» arrows mean one use case always runs another: create listing always includes the scope and deadline suggestion. The «extend» arrows are optional: the farmer sends a counter-offer only when they want a different price.]] In total there are four actors and thirty-six use cases.
"""), bn("""
<p><b>গল্পে:</b> গ্রামের হাট। দেয়াল = system boundary; দেয়ালের বাইরে কৃষক, পাইকার, ট্রাকওয়ালা, ইজারাদার (admin)। হাটে ঢোকার টিকিট (register, log in) সবার লাগে, তাই মাঝখানে। <b>Include vs extend:</b> ভাত নিলে ডাল সবসময় আসে = include; ডিম ভাজি শুধু চাইলে = extend।</p>
<p>৩ include: Create listing → Suggest scope and deadline · Send transport offer → Check vehicle fits the load · Choose or counter transport → Make handover codes। ৩ extend: Send counter-offer → Answer dealer offers · Accept farmer's counter → Send offer · Ask for re-upload → Verify users and vehicles।</p>
"""), qa([
 ("Who closes the bidding at the deadline? I see no actor for that.",
  "A background job inside the server, every five seconds. It is part of the system, not a user, so it is not an actor. You can see it as the Timer in the bidding sequence diagram."),
 ("Difference between include and extend?",
  "Include is mandatory: the base always runs the included use case. Extend is optional: it adds behaviour only under a condition, and its arrow points from the extension to the base."),
 ("Why do the actor lines have no arrowheads?",
  "An actor and a use case are linked by an association, which is a plain line in UML. Arrows are used only for include and extend."),
]), new=True))

# ------------------------------------------------------------------ 20-23 activity
S.append(slide(20, "Activity Diagram: Farmer", "45 s (✂ 30 s)", img(FULL + "activity-farmer.png", "", 60), wh([
 ("কী (What)", "একটা কাজের flowchart: শুরু থেকে শেষ পর্যন্ত কোন ধাপ, কোন সিদ্ধান্তে এগোয়। প্রতি role-এ একটা (মোট ৪টা)।"),
 ("কেন বানালাম (Why)", "Use case বলে কী করা যায়, কিন্তু <b>কোন ক্রমে</b> করা হয় তা বলে না। একজন user-এর পুরো যাত্রা আর সিদ্ধান্তের জায়গাগুলো (bid এসেছে কিনা, delivery ব্যর্থ কিনা) দেখাতে।"),
 ("কী দরকার ছিল", "কোন কাজ মানুষ করে আর কোনটা system নিজে করে, সেটা আলাদা করা; তাই ২টা swimlane।"),
 ("কে / কখন", "Developer আর tester (প্রতিটা পথ = একটা test scenario); requirement analysis-এর শেষে, design-এর শুরুতে।"),
 ("কীভাবে পড়বে (How)", "● শুরু · ◉ শেষ · গোল কোনার বাক্স = action · ◇ = decision (guard: Yes/No) · পিছনে ফেরা তীর = loop · বাম lane = মানুষ, ডান lane = FreshNest।"),
], "❓ WH প্রশ্নে ভূমিকা: activity diagram কেন? (চারটার জন্যই)"), say("""
A use case diagram tells what each role can do, but not in which order, so I drew one activity diagram per role. The left lane is the person and the right lane is FreshNest; the black dot is the start and the diamonds are decisions. The farmer registers and the account opens at once. When they create a listing, the system suggests a scope and a safe deadline from the shelf life. Then the farmer picks the selling mode: with their own price they accept a dealer's offer; with open bidding the system runs the auction, and with no bids they can relist. [[After the deal they give the pickup code, and if the delivery fails they start an emergency sale.]] Finally they rate the dealer and the transporter.
"""), bn("""
<p><b>Scope</b> = listing কতদূর পর্যন্ত দেখানো নিরাপদ: UPAZILA / DISTRICT (বাছাই করা জেলাসহ) / NATION। কম shelf life (যেমন শাক) → কাছে; বেশি (যেমন আলু) → দূরেও। <b>Relist loop:</b> "Any bids? No" থেকে তীর আবার "Selling mode"-এ ফেরে: farmer নতুন দাম বা mode দিয়ে আবার চেষ্টা করে (একবার)।</p>
"""), qa([
 ("Activity diagram vs flowchart?",
  "The idea is similar, but the activity diagram is standard UML: it has swimlanes for responsibility, standard start and end nodes, and can show parallel work with fork and join."),
 ("Activity diagram vs sequence diagram?",
  "The activity diagram shows the steps and decisions of a whole process; the sequence diagram shows the messages between the parts of the system for one function, in time order."),
])))

S.append(slide(21, "Activity Diagram: Dealer", "35 s (✂ 25 s)", img(FULL + "activity-dealer.png", "", 82), say("""
The dealer's flow starts the same way, but the account stays pending until an admin approves the NID and trade licence; if they are not clear, the dealer uploads them again, which is this loop. Then the dealer sees listings in their area, nearest first, and either bids on the whole lot or uses Buy Now, or sends an offer with a quantity, price and reply time. [[When a deal is made, the dealer chooses a transport offer or sends one counter-price, and the system books the vehicle and makes the codes.]] At delivery the dealer gives the delivery code and rates the farmer.
"""), bn("""
<p>এই diagram-এ ৩টা decision: Documents approved? · Selling mode? · Deal made? দুটো loop: কাগজ আবার upload, আর deal না হলে আবার market-এ। "Nearest first" = dealer-এর upazila থেকে দূরত্ব অনুযায়ী সাজানো।</p>
""")))

S.append(slide(22, "Activity Diagram: Transport Provider", "35 s (✂ 25 s)", img(FULL + "activity-transporter.png", "", 85), say("""
The transport provider is verified the same way, and every vehicle must also be approved with its registration paper. The system only shows deals that fit the vehicle's capacity and facility, such as refrigeration, with a season tag as a warning. The provider sends an offer for one vehicle; if the dealer accepts, it is booked. At pickup the driver enters the farmer's code, with at most five tries. [[Then there are two endings: a normal delivery with the dealer's code, or a delivery-failure report if the vehicle gets stuck.]] That is why this diagram has two end nodes.
"""), bn("""
<p><b>Season tag:</b> season calendar থেকে; যেমন শীতে সাধারণ গাড়ি "cost-saving", গরম বা বর্ষায় ঝুঁকির সতর্কতা। <b>শুধু warning, কখনো block করে না</b>, সিদ্ধান্ত মানুষের। <b>৫ বার চেষ্টা:</b> code অনুমান করা আটকাতে (Part B)।</p>
""")))

S.append(slide(23, "Activity Diagram: Admin", "30 s (✂ 20 s)", img(FULL + "activity-admin.png", "", 82), say("""
The admin's flow starts with a role check: anyone who is not an admin is refused. The admin then works through the queues: approving, rejecting or asking for a re-upload of dealers, transport providers and vehicles; approving or rejecting delivery failures, where approval lets the emergency sale start; [[and deciding cancellation requests and reports, with warnings or suspensions.]] Every decision is recorded and the user is notified. Finally the admin checks analytics and sends announcements.
"""), bn("""
<p><b>Role check</b> = শুধু admin-রা admin panel খুলতে পারে (server-এ middleware: requireRole)। <b>Case lock:</b> একজন admin একটা case ধরলে অন্য admin তখন সেটা ধরতে পারে না (১৫ মিনিট কাজ না হলে ছেড়ে দেয়); দুজন একসাথে ভিন্ন সিদ্ধান্ত নেওয়া আটকায়।</p>
"""), qa([
 ("Why does a farmer need no verification but a dealer does?",
  "Many farmers have no trade licence, and asking for documents would keep them out. Dealers and transport providers handle other people's money and produce, so the admin checks their NID and licence; a farmer's trust comes from ratings and reports."),
]), new=True))

# ------------------------------------------------------------------ 24-31 sequence
S.append(slide(24, "Sequence Diagram: Login", "40 s (✂ 25 s)", img(FULL + "seq-login.png", "", 72), wh([
 ("কী (What)", "একটা feature-এর ভেতরের \"কথোপকথন\": কে কাকে, কোন ক্রমে, কী message পাঠায়। সময় উপর থেকে নিচে। ৮টা মূল feature-এর জন্য ৮টা।"),
 ("কেন বানালাম (Why)", "Activity diagram ধাপ দেখায়, কিন্তু ভেতরে web app, server আর database কীভাবে মিলে কাজ করে তা না। Code লেখার আগে request, reply আর error-এর পথ ঠিক করতে।"),
 ("কী দরকার ছিল", "কোথায় lock, কোথায় check, কোথায় error (alt), কোথায় বাইরের service (BulkSMSBD) বা Timer লাগে, এক জায়গায়।"),
 ("কে / কখন", "Developer আর tester; design phase-এ, API বানানোর আগে।"),
 ("কীভাবে পড়বে (How)", "উপরের বাক্স + নিচে ড্যাশ লাইন = lifeline · ভরাট তীর = request · ড্যাশ খোলা তীর = reply · নিজের দিকে ফেরা তীর = self message · সরু সাদা বাক্স = activation bar (ব্যস্ত সময়) · alt ফ্রেম = if/else · \"save notice for …\" = database-এ notification row।"),
], "❓ WH প্রশ্নে ভূমিকা: sequence diagram কেন? (আটটার জন্যই)"), say("""
Activity diagrams show the steps; sequence diagrams show, for one feature, which part talks to which, in time order from top to bottom. The participants are the user, the web app, the server and the database. Solid arrows are requests, dashed arrows are replies, and the thin bars show when a part is busy. In login, the web app sends the phone and password; the server finds the user and checks the password with bcrypt. [[The alt box is an if-else:]] if the password is wrong, the server returns an error; if it is correct, it creates a seven-day session in a secure cookie, and the web app opens the right dashboard.
"""), bn("""
<p>Code-এ: <code>POST /api/auth/login</code> → Zod দিয়ে input check → phone দিয়ে user → <code>bcrypt.compare</code> → ভুল হলে <b>401</b> → ঠিক হলে JWT (শুধু user id + ৭ দিন, গোপন key দিয়ে সই) → <b>httpOnly</b> cookie (<code>fn_session</code>) → <b>200</b>। ভুল phone আর ভুল password-এ <b>একই</b> error, যাতে কেউ বুঝতে না পারে কোন নম্বর registered।</p>
"""), qa([
 ("Why is the password checked in the server, not in the database?",
  "The database stores only the bcrypt hash. bcrypt.compare runs in the server: it hashes the typed password with the stored salt and compares the two."),
 ("What are the thin boxes on the lifelines?",
  "Activation bars, or execution specifications in UML 2.5: the time a part is busy handling a message. Actors have none."),
]), new=True))

S.append(slide(25, "Sequence Diagram: Registration", "35 s (✂ 25 s)", img(FULL + "seq-registration.png", "", 92), say("""
This one shows why verification matters. The dealer fills in the form, and the server asks the database whether the phone number is already used. If it is, registration is refused; if not, the user is saved as pending. The dealer uploads the NID and trade licence, which are stored privately. [[Then the admin opens the verification page and the server loads the waiting accounts.]] The admin approves, which activates the account, or rejects or asks for a re-upload, with a reason, and each decision saves a notice for the user.
"""), bn("""
<p><b>কেন এই diagram:</b> এখানে দুই actor (dealer আর admin) একই flow-এ, আর database-এর উত্তর ("Yes or no") সিদ্ধান্ত বদলায়। Phone আগেই থাকলে <b>409 Conflict</b> (input ঠিক, কিন্তু বিদ্যমান data-র সাথে সংঘাত), 400 না। Farmer হলে শুধু প্রথম অংশ, status সরাসরি ACTIVE। Admin-এর সিদ্ধান্ত <b>AdminLog</b>-এ লেখা হয় (কে, কাকে, কেন)।</p>
"""), new=True))

S.append(slide(26, "Sequence Diagram: Password Reset", "30 s (✂ 20 s)", img(FULL + "seq-password-reset.png", "", 78), say("""
Password reset uses a one-time code by SMS. The server creates a random six-digit code, saves only its hash with a five-minute expiry, and sends the code through the BulkSMSBD gateway. The user enters the code and a new password; the server checks the code and counts the tries. A wrong or expired code is refused, and a correct one saves the new password hash and logs the user in.
"""), bn("""
<p><b>কেন এই diagram:</b> এখানে একটা <b>বাইরের service</b> (BulkSMSBD) আছে, আর code নিরাপদে বানানো ও মেলানোর নিয়ম দেখায়। পুরো OTP ব্যাখ্যা <b>Part B</b>-তে: ৬ digit, <code>crypto.randomInt</code>, শুধু hash জমা, ৫ মিনিট, ৫টা ভুল চেষ্টা, ৬০ সেকেন্ড পর নতুন code, ঘণ্টায় ৩টা।</p>
"""), new=True))

S.append(slide(27, "Sequence Diagram: Open Bidding", "40 s (✂ 30 s)", img(FULL + "seq-bidding.png", "", 82), say("""
Open bidding is the heart of the marketplace. When a dealer bids, the server locks the listing in a database transaction and reads the highest bid. A bid that is too low or too late is refused, and the page shows the minimum bid. A valid bid is saved with a notice for the farmer, and every open page sees the new top bid live through Socket.IO. [[The lower part is the timer, a background job in the server that runs every five seconds.]] When the deadline passes, the highest bid wins and a deal is created; with no bids, the listing is marked no sale and the farmer can relist.
"""), bn("""
<p><b>কেন এই diagram:</b> সবচেয়ে ঝুঁকির জায়গা, দুজন একসাথে bid বা Buy Now। তাই <b>lock</b> দেখানো জরুরি। Code-এ: <code>prisma.$transaction</code> + <code>SELECT … FOR UPDATE</code>: প্রথম request lock পায়, দ্বিতীয়টা অপেক্ষা করে, তারপর নতুন করে পড়ে। <b>Minimum bid</b> = সর্বোচ্চ bid + minimum increment (না থাকলে base price)। Race condition-এর পুরো উত্তর Part C, প্রশ্ন ৬-এ।</p>
"""), qa([
 ("Why lock the listing?",
  "To stop a race condition. Two bids or two Buy Now presses can arrive together; FOR UPDATE makes the second wait until the first commits, so the listing can never be sold twice. Test TC-08 proves it: one 200 and one 409."),
 ("Why does the Timer talk to the database directly?",
  "It is not a separate service but a job inside the server process, so it uses Prisma directly; no HTTP call is needed."),
]), new=True))

S.append(slide(28, "Sequence Diagram: Fixed-Price Offer", "30 s (✂ 20 s)", img(FULL + "seq-offer.png", "", 78), say("""
In the fixed-price mode the dealer sends a quantity, a price and a reply time. The server checks that enough quantity is left and that the minimum order is met, then saves the offer and a notice for the farmer. The farmer has two paths: accept, which creates the deal at once, or counter once; and if the dealer accepts the counter, the deal is created.
"""), bn("""
<p><b>কেন এই diagram:</b> bidding-এর বিকল্প পথ, যেখানে কয়েকজন dealer একই listing-এর <b>অংশ</b> কিনতে পারে (তাই Listing → Deal হলো 1:N)। Counter মাত্র <b>একবার</b>: অন্তহীন দর কষাকষি বন্ধ, পচনশীল মাল দ্রুত বিক্রি। উত্তর না দিলে reply time শেষে timer offer-কে expire করে (slide-এ সরল রাখতে দেখানো হয়নি)।</p>
"""), new=True))

S.append(slide(29, "Sequence Diagram: Transport Booking", "35 s (✂ 25 s)", img(FULL + "seq-transport.png", "", 88), say("""
Transport booking makes sure the right vehicle carries the load. A provider offers one vehicle with a price and pickup time, and the server checks its capacity, its facility, like refrigeration, and that it is free at that time. The dealer then either chooses an offer, and the server locks the deal, books the vehicle, closes the other offers and creates the pickup and delivery codes; [[or sends one lower counter-price, which waits two hours for the provider to accept.]]
"""), bn("""
<p><b>কেন এই diagram:</b> দুটো double-booking ঝুঁকি দেখায়: একই deal-এ দুইটা গাড়ি, আর একই গাড়ি একই সময়ে দুই deal-এ। সমাধান: deal lock + সময় overlap check। Book হওয়ার সাথে সাথে একই transaction-এ <b>pickup আর delivery code</b> তৈরি হয় (Part B)।</p>
"""), new=True))

S.append(slide(30, "Sequence Diagram: Pickup and Delivery", "35 s (✂ 25 s)", img(FULL + "seq-handover.png", "", 85), say("""
Pickup and delivery use two one-time codes, like the OTP a courier asks for. The farmer gives the driver the four-digit pickup code, and the driver enters it. A wrong code is counted, at most five tries, and the right one moves the deal to in transit. At the destination the dealer gives the delivery code, and the deal is completed. These codes prove who handed over the produce, and when.
"""), bn("""
<p><b>কেন এই diagram:</b> "আস্থা" gap-এর উত্তর। শুধু একটা "Picked up" button হলে driver একাই চাপতে পারত; code শুধু farmer (বা dealer) জানে, তাই code দেওয়া মানে handover তার সামনেই হয়েছে। Code কীভাবে তৈরি আর রক্ষা হয়: <b>Part B</b>।</p>
"""), new=True))

S.append(slide(31, "Sequence Diagram: Delivery Failure", "40 s (✂ 25 s)", img(FULL + "seq-failure.png", "", 72), say("""
This is FreshNest's answer to post-harvest loss. If the vehicle gets stuck, the driver reports the reason, a photo and how much produce is still usable. An admin checks it: rejecting sends the trip on, and approving fails the deal. The farmer then sets the duration and the price drop for an emergency sale, which opens in the upazila where the vehicle is stuck. [[If nobody bids, the timer widens the area to the district and then the neighbouring districts.]] At the end the highest bid becomes a new deal, so the produce is sold before it spoils.
"""), bn("""
<p><b>কেন admin approval?</b> Driver মিথ্যা breakdown দেখিয়ে trip ছাড়তে পারত; কারণ আর ছবি দেখে admin আগে যাচাই করে। ৩০ মিনিট কেউ সিদ্ধান্ত না নিলে urgent alert যায়। <b>কেন stuck upazila-তে?</b> কাছের dealer সবচেয়ে দ্রুত তুলতে পারে, কম নষ্ট হয়। কৃষক কিছু কম পায়, কিন্তু সব হারায় না।</p>
"""), new=True))

# ------------------------------------------------------------------ 32 class
S.append(slide(32, "Class Diagram", "40 s (✂ 30 s)", img(FULL + "class-diagram.png", "", 66), wh([
 ("কী (What)", "System-এর blueprint: কোন class, প্রতিটার কী data (attribute), কী কাজ (operation), আর class-গুলোর সম্পর্ক। Structural diagram, সময় দেখায় না। ১৪টা class।"),
 ("কেন বানালাম (Why)", "আগের diagram-গুলো আচরণ দেখায়; code লেখার আগে <b>গঠন</b> ঠিক করা দরকার: কোন জিনিস কার অংশ, কে কার থেকে inherit করে।"),
 ("কী দরকার ছিল", "৪টা role-এর common অংশ (phone, password, login) একবার লেখা (User), আর ব্যবসার ধারা Listing → Bid/Offer → Deal → TransportOffer → Vehicle → DeliveryFailure।"),
 ("কে / কখন", "Developer; design phase-এ, database আর code-এর আগে।"),
 ("কীভাবে পড়বে (How)", "বাক্সের ৩ ভাগ: নাম / attribute / operation · - private, + public · △ ফাঁপা ত্রিভুজ = inheritance (is-a) · সাধারণ লাইন = association · 1, 0..1, 0..* = multiplicity (কয়টা)।"),
]), say("""
The sequence diagrams show behaviour; the class diagram shows the structure, the blueprint of the code. Each box has a name, attributes and operations; minus means private and plus means public. User is the parent class with the common data, like phone and password; farmer, dealer, transport provider and admin inherit from it, shown by the hollow triangles. [[The bottom row follows the business from left to right: a listing gets bids or offers, which make a deal, then transport offers for vehicles, and possibly a delivery failure.]] The numbers are multiplicities: for example, one listing has zero or many bids.
"""), qa([
 ("The class diagram has five user classes, the ER diagram has one User table. Why?",
  "The class diagram is the logical model. In the database I used single-table inheritance: one User table with a role column, and the role-specific columns are empty for other roles. It keeps login simple, and every bid or deal points to one user id."),
 ("Association, aggregation, composition?",
  "Association is a plain link. Aggregation, a hollow diamond, is a whole and a part that can live alone, like a provider and its vehicles. Composition, a filled diamond, means the part dies with the whole, like the bids of a listing. I drew plain associations to keep it simple."),
 ("Why private attributes and public operations?",
  "Encapsulation: data changes only through operations that check the rules; for example, a deal is completed only with the right delivery code."),
]), new=True))

# ------------------------------------------------------------------ 33 ER
TOP10 = [
 ("District → Upazila", "1:N (must)", "One district has many upazilas; every upazila belongs to exactly one district."),
 ("District ⋯ District", "M:N, self", "Districts are linked to themselves as neighbours; the wider-area search uses it."),
 ("User → Listing", "1:N (must)", "One farmer posts many listings; each listing has exactly one farmer (farmerId)."),
 ("Product → Listing", "1:N (optional)", "productId is optional: a product that is not in the list leaves it empty."),
 ("Listing ⋯ District", "M:N, dashed", "A listing is shown to many districts; Prisma keeps the pairs in a hidden join table."),
 ("Listing → Bid ← User", "two 1:N", "Dealer and listing are many-to-many, but a bid has its own price and time, so Bid is a real table."),
 ("Offer → Deal", "1:1 (optional)", "offerId is a foreign key and unique: one offer gives at most one deal."),
 ("User → Deal (twice)", "roles", "A deal has two users, farmer and dealer: two lines, farmerDeals and dealerDeals."),
 ("Deal → TransportOffer ← Vehicle", "three parents", "One deal gets many transport offers; each comes from one transporter for one vehicle."),
 ("DeliveryFailure → Listing", "1:1 loop", "A failure creates at most one emergency listing: Listing → Deal → Failure → new Listing."),
]
t10 = "".join(f"<tr><td class='n'>{i}</td><td><b>{a}</b></td><td>{b}</td><td class='en'>{c}</td></tr>" for i, (a, b, c) in enumerate(TOP10, 1))
S.append(slide(33, "ER Diagram", "50 s (✂ 35 s)", img(FULL + "er-diagram.png", "", 80), wh([
 ("কী (What)", "Database আসলে কীভাবে সাজানো: ২২টা table, column, key আর table-গুলোর সম্পর্ক। সরাসরি Prisma schema থেকে আঁকা, তাই code-এর সাথে পুরো মেলে। Database: PostgreSQL।"),
 ("কেন বানালাম (Why)", "Class diagram code-এর গঠন; কিন্তু data <b>জমা</b> কীভাবে থাকবে, কোন column অন্য table-কে নির্দেশ করবে (FK), কোনটা দুবার হতে পারবে না (UK), সেটা database-এর নকশায় ঠিক করতে হয়।"),
 ("কী দরকার ছিল", "ভুল data আটকানো (যেমন listing ছাড়া bid না), duplicate আটকানো (একই phone দুবার না), আর transaction ও lock-এর জন্য সম্পর্কিত table।"),
 ("কে / কখন", "Developer আর database designer; design phase-এ, code-এর আগে; পরে migration-এ বদলায়।"),
 ("কীভাবে পড়বে (How)", "বাক্স = table · PK = primary key · FK = foreign key · UK = unique · ‖ = ঠিক একটা · o| = শূন্য বা একটা · কাকের পা = অনেক · ড্যাশ লাইন = M:N (লুকানো join table)। মোট ৩৯ line = ৩৫ solid + ৪ dashed।"),
]), say("""
Finally, the ER diagram shows how the data is really stored in PostgreSQL: twenty-two tables, drawn straight from the Prisma schema. Each box is a table with its columns; PK is the primary key, FK a foreign key and UK a unique key. Every solid line is one foreign key in crow's foot notation: two bars mean exactly one, a circle means optional, and the crow's foot means many. For example, one district has many upazilas, and one farmer has many listings. [[An offer becomes at most one deal, because offerId is unique, and the four dashed lines are many-to-many links stored in hidden join tables.]] User and Deal are the centre: a deal links to the user twice, as the farmer and as the dealer.
"""), bn(f"""
<p><b>পুরো diagram বোঝাতে হবে না।</b> এই ১০টা relation বললেই যথেষ্ট; প্রতিটা আলাদা একটা ধারণা দেখায় (ক্রমটা বিক্রির গল্পের মতো):</p>
<table class="top10"><tr><th>#</th><th style="width:26%">Relation</th><th style="width:16%">ধরন</th><th>Board-কে বলো</th></tr>{t10}</table>
<p><b>দেখেই চিনবে:</b> এক মাথায় কাকের পা = 1:N (1, 3, 9) · গোল থাকলে খালি হতে পারে (4) · দুই মাথায় গোল = 1:1 (7, 10) · ড্যাশ = M:N (2, 5) · একই দুই table-এ দুই line = role (8) · মাঝে নিজের data-ওয়ালা table = M:N ভেঙে দুই 1:N (6)।</p>
""", "📘 বুঝে নাও: present করার সেরা ১০টা relation"), qa([
 ("What is the difference between a primary key and a foreign key?",
  "A primary key identifies each row of its own table. A foreign key is a column that stores the primary key of another table, which links the two; the database refuses a foreign key value that does not exist (referential integrity)."),
 ("What are the dashed lines?",
  "Many-to-many relationships, such as the districts a listing is shown to. Neither table has a column for them; Prisma stores the pairs in a hidden join table, so the line is dashed."),
 ("Is the database normalised?",
  "Mostly yes: each table stores one kind of thing and points to others by id. A few values are kept on purpose for speed, for example Deal also stores farmerId, so a user's deals are found in one step."),
]), new=True))

# ------------------------------------------------------------------ 34-42 testing
S.append(slide(34, "Software Testing (section)", "5 s", say("Next, how I tested the system."), bn("""
<p><b>Testing কেন?</b> প্রমাণ করা যে system requirement মেনে কাজ করে, আর ভুল (defect) আগে ধরা। <b>Levels:</b> unit (একটা function) → integration/API (অংশগুলো একসাথে) → system (পুরো system, user-এর চোখে) → end-to-end (browser থেকে database পর্যন্ত আসল পথ)। বিস্তারিত প্রশ্ন-উত্তর <b>Part D</b>-তে।</p>
""")))

S.append(slide(35, "Testing Features (1/2)", "20 s", say("""
I chose what to test by risk. These eight are critical features that must never fail: listing visibility, open bidding, the automatic close and relisting, own-price offers, transport matching without double booking, the handover codes, the delivery-failure flow, and access control on every route.
"""), bn("<p><b>Risk-based testing:</b> যে feature ভাঙলে সবচেয়ে বড় ক্ষতি (টাকা, মাল, data ফাঁস), সেটা আগে আর বেশি test করা। Critical = ভাঙলে ব্যবসা থামে; Important = ভাঙলে কষ্ট, কিন্তু কাজ চলে।</p>")))
S.append(slide(36, "Testing Features (2/2)", "20 s", say("""
These six are important features: registration and verification, cancellation, reviews and reports, notifications, units, and the admin office. Live updates and the look of each page were checked by hand. Not covered are analytics export, Cloudinary uploads and load testing.
""")))
S.append(slide(37, "Testing Strategies (1/2)", "35 s (✂ 25 s)", say("""
I tested at several levels. Twenty unit tests check the business rules with Vitest. Sixty-one API tests call the real Express API with a real PostgreSQL database and real session cookies, role by role. A Postman collection of 42 requests follows one deal from listing to review, with 119 assertions, run by Newman. Selenium drives a real Chrome for seven end-to-end flows. [[Timed rules were tested by moving a deadline into the past so the real five-second job acts, and the race condition by pressing Buy Now twice at the same moment.]] The final run passed everything, with 79 percent backend line coverage.
"""), bn("""
<p><b>প্রশ্ন এলে সংখ্যা:</b> slide-এর run ২৯ Nov: 81 Vitest (20 unit + 61 API), 119 Postman assertion, 7 Selenium flow, 79% line coverage। পরে SMS feature যোগ হওয়ায় Vitest এখন <b>87</b>টা, আর code-এ ৮ম একটা Selenium flow আছে (English ↔ বাংলা switch, report-এ নেই)। জিজ্ঞেস করলে সৎভাবে বলবে: "The slide shows the final run for the report; after adding SMS the suite grew to 87."</p>
""")))
S.append(slide(38, "Testing Strategies (2/2): pass and fail criteria", "20 s", say("""
A test passes when it gives the expected status code and response, the database holds the expected state, timed rules act on time, and every route opens only for the allowed roles. It fails on any crash or wrong data, two deals from one lot, one vehicle booked twice, a wrong code accepted, or a user reaching something their role does not allow.
""")))
S.append(slide(39, "System Testing (1/4)", "25 s", say("""
These are selected system test cases from the forty in the report. For example, TC-08: two dealers press Buy Now at the same moment; the expected result is one deal, and the actual result was one 200 and one 409, so it passed. [[TC-05 checks visibility: a Dhaka dealer cannot open a Bogura listing that targets Joypurhat.]] TC-21 checks that a booked truck cannot be offered for an overlapping time.
"""), bn("<p><b>Test case-এর ঘর:</b> ID · Scenario · Input · Expected output · Actual output · Result। Expected আগে লেখা হয়, actual চালিয়ে পাওয়া; দুটো মিললে PASS। এগুলো <b>black-box</b> test: ভেতরের code না দেখে input আর output মেলানো।</p>")))
S.append(slide(40, "System Testing (2/4)", "25 s", say("""
TC-23 checks the pickup code with wrong tries and a locked code, TC-30 the emergency sale and its three tiers, and TC-35 that private files open only for the right people. Testing also found a real defect: the transport offer window stayed open for 18 hours instead of 12, because a database default was shifted by the time zone. I moved it into code, and TC-17 now checks it.
"""), bn("<p>Defect-এর গল্পটা গুরুত্বপূর্ণ: এটা প্রমাণ করে testing আসলেই কাজে লেগেছে। <b>Regression test</b>: ভুল ঠিক করার পর এমন test যোগ করা যাতে ভুলটা আর ফিরে না আসে (TC-17)।</p>")))
S.append(slide(41, "System Testing (3/4): Vitest and coverage", "10 s", say("Here is the Vitest run, with every test passing, and the coverage report: 79 percent of the backend lines are run by the tests.")))
S.append(slide(42, "System Testing (4/4): Newman and Selenium", "10 s", say("And here is Newman, with 42 requests, 119 assertions and no failures, and Selenium running the end-to-end flows in Chrome.")))

# ------------------------------------------------------------------ 43-56 sample
samples = [
 (43, "Now a sample of the running system. This is the home page, and the login with phone number and password."),
 (44, "Registration, here with the dealer role selected, and the farmer's home page."),
 (45, "Creating a listing, where the system suggests the scope and the deadline, and the farmer's My Sales page."),
 (46, "A deal showing the pickup code to the farmer, and the profile with reviews and the private account standing."),
 (47, "The dealer's home page, and the marketplace with an offer form."),
 (48, "Bidding on a listing, and My Purchases with the transport offer window."),
 (49, "The dealer choosing a transport offer, and the transport provider's home page."),
 (50, "Find deals, which shows only deals that fit the provider's vehicles, and My Trips, where the driver enters the pickup code."),
 (51, "On the road: the delivery code and the failure report button; and the provider's vehicles."),
 (52, "The admin overview with the waiting queues, and the verification page."),
 (53, "Delivery failures waiting for a decision, and the cases page for reports."),
 (54, "User management, and the business page with company subscriptions and announcements."),
 (55, "Products and seasons, and the admin team with permissions and settings."),
 (56, "Finally, the Android app. It opens the live website inside Capacitor, so every update reaches the app at once. On phones the layout becomes one column with a slide-in menu, and the APK is built by GitHub Actions."),
]
first = True
for n, t in samples:
    parts = [say(t)]
    if first:
        parts.append(bn("""
<ul><li>প্রতিটা screenshot slide-এ ~৮ সেকেন্ড: এক বাক্যে কী দেখা যাচ্ছে, আর কোন FR-এর প্রমাণ। সময় কম হলে ৪৩, ৪৫, ৪৮, ৫০, ৫২, ৫৬ শুধু বলো।</li>
<li>Board live demo চাইলে: <b>freshnest-bd.vercel.app</b> (login ID আর password: <b>পাতা ১-এর 🔑 টেবিল</b>)। Render-এর free plan ঘুমিয়ে পড়ে, প্রথম request-এ জাগতে ~১ মিনিট লাগে, তাই defense-এর আগে একবার site খুলে রাখো।</li>
<li>Web: Next.js (Vercel) · API: Express (Render) · DB: PostgreSQL (Neon, Singapore) · ছবি: Cloudinary · App: Capacitor wrapper, live site খোলে।</li></ul>
"""))
        first = False
    S.append(slide(n, f"Project Sample ({n - 42}/14)", "8 s" if n != 56 else "20 s", *parts))

S.append(slide("57–58", "References", "12 s", say("""
These are my references. The first three are the sources of the agricultural facts I used, from The Business Standard and The Daily Star. Four to eighteen are the documentation of the tools and services, and nineteen and twenty are the live website and the source code on GitHub.
"""), bn("<p>Reference style: <b>IEEE</b> (ক্রমিক নম্বর [1], [2]…; লেখায় যেখানে তথ্য ব্যবহার, সেখানে নম্বর)। কেন reference: তথ্যের উৎস দেখানো, যাচাই করা যায়, plagiarism এড়ানো।</p>")))
S.append(slide(59, "Thank You", "5 s", say("That brings me to the end. Thank you very much for your attention.")))
S.append(slide(60, "Questions", "5 s", say("I am happy to answer your questions."), bn("""
<p><b>প্রশ্নের উত্তরের কৌশল (mock viva থেকে):</b> (১) প্রশ্নে কয়টা অংশ আছে গুনে নাও, প্রতিটার উত্তর দাও। (২) ক্রম: <b>কী → কীভাবে → কেন</b>। (৩) শেষে FreshNest থেকে একটা উদাহরণ। (৪) না জানলে বানিয়ে বলবে না: "I am not fully sure, sir, but I think…" বা "I will check that." (৫) প্রশ্ন বুঝতে না পারলে আবার জিজ্ঞেস করা দোষের না: "Sorry sir, could you repeat the question?"</p>
""")))

# ------------------------------------------------------------------ Part B: OTP
OTP = """
<h1 class="newpage">Part B. OTP আর handover code কীভাবে তৈরি হয়</h1>
<div class="box what"><div class="h">🔷 OTP কী?</div>
<p><b>OTP (One-Time Password)</b> = একবারই ব্যবহার করা যায় এমন ছোট গোপন code, অল্প সময়ের জন্য। FreshNest-এ দুই রকম:</p>
<table><tr><th style="width:22%"></th><th>Password reset code</th><th>Pickup / Delivery code</th></tr>
<tr><td>কখন তৈরি</td><td>user "Forgot password"-এ phone দিলে</td><td>transport <b>book</b> হওয়ার মুহূর্তে (dealer offer বেছে নিলে, বা transporter counter মানলে)</td></tr>
<tr><td>দৈর্ঘ্য</td><td>৬ digit (100000–999999)</td><td>৪ digit (1000–9999), দুটো সবসময় আলাদা</td></tr>
<tr><td>কীভাবে তৈরি</td><td colspan="2"><code>crypto.randomInt(...)</code>: Node.js-এর <b>cryptographically secure</b> random number generator</td></tr>
<tr><td>কোথায় জমা</td><td>শুধু <b>SHA-256 hash</b> (PasswordReset table)</td><td>Deal row-এ (<code>pickupCode</code>, <code>deliveryCode</code>)</td></tr>
<tr><td>কে পায়</td><td>user, SMS-এ (BulkSMSBD)</td><td>pickup code → farmer · delivery code → dealer; app-এ দেখা যায়, SMS-এও যায়</td></tr>
<tr><td>মেয়াদ / সীমা</td><td>৫ মিনিট · ৫টা ভুল চেষ্টা · ৬০ সেকেন্ড পর নতুন code · ঘণ্টায় সর্বোচ্চ ৩টা</td><td>deal শেষ বা বাতিল পর্যন্ত · ৫টা ভুল চেষ্টায় lock, admin reset করতে পারে</td></tr></table></div>

<h2>১. Password reset code: ধাপে ধাপে</h2>
<pre>const c = String(randomInt(100000, 1000000));            // 6-digit code, secure random
const hashCode = (userId, c) =>
  createHash("sha256").update(`${userId}:${c}:${JWT_SECRET}`).digest("hex");
await prisma.passwordReset.create({ data: { userId, codeHash: hashCode(userId, c),
  expiresAt: new Date(Date.now() + 5 * 60_000) } });       // only the hash, 5 minutes
await sendSms(phone, `FreshNest: your password reset code is ${c}. ...`);</pre>
<ol>
<li><b>Request</b> (<code>POST /api/auth/forgot</code>): phone না থাকলেও <b>একই উত্তর</b> দেয়, তাই এই form দিয়ে কোন নম্বর registered তা খোঁজা যায় না।</li>
<li><b>সীমা:</b> আগের code-এর ৬০ সেকেন্ড না হলে "Please wait"; এক ঘণ্টায় ৩টার বেশি না (SMS খরচ আর spam আটকাতে)। দুটোই <b>429 Too Many Requests</b>।</li>
<li><b>তৈরি:</b> <code>randomInt</code> দিয়ে ৬ digit। <code>Math.random()</code> ব্যবহার করিনি, কারণ ওটা অনুমানযোগ্য (predictable); crypto-র generator নিরাপত্তার জন্য বানানো।</li>
<li><b>জমা:</b> code-এর বদলে <b>hash</b> (user id + code + server-এর গোপন key মিশিয়ে SHA-256)। Database ফাঁস হলেও code পড়া যায় না; গোপন key ছাড়া ১০ লাখ code চেষ্টা করে hash মেলানোও যায় না।</li>
<li><b>পাঠানো:</b> BulkSMSBD-এর API দিয়ে SMS। SMS না গেলে row মুছে <b>502</b> দেয়, যাতে "ভূতুড়ে" code না থাকে।</li>
<li><b>যাচাই</b> (<code>POST /api/auth/reset</code>): শুধু <b>সবচেয়ে নতুন</b> code গোনা হয়; মেয়াদ শেষ বা ব্যবহৃত হলে বাতিল; ৫টা ভুলের পর আর না। মেলানো হয় <code>timingSafeEqual</code> দিয়ে (সময় দেখে অনুমান করা যায় না)।</li>
<li><b>একবারই:</b> <code>updateMany({ where: { id, usedAt: null } })</code>: একই code একসাথে দুইবার এলেও শুধু একটা request সফল হয় (এখানেও race condition বন্ধ)।</li>
<li><b>সফল হলে:</b> নতুন password-এর bcrypt hash, "Password changed" notification, আর user সরাসরি logged in।</li>
</ol>

<h2>২. Pickup আর delivery code: ধাপে ধাপে</h2>
<pre>export const newCode = () => String(randomInt(1000, 10000));   // 4 digits
// inside the booking transaction (bookTransport):
let pickup = newCode(), delivery = newCode();
while (delivery === pickup) delivery = newCode();             // never the same
await tx.deal.update({ where: { id: dealId }, data: {
  status: "TRANSPORT_CONFIRMED", pickupCode: pickup, deliveryCode: delivery, codeAttempts: 0 } });</pre>
<ol>
<li><b>তৈরি:</b> transport book হওয়ার <b>একই transaction-এ</b>: গাড়ি book, অন্য offer বন্ধ, দুটো code, status TRANSPORT_CONFIRMED। হয় সব হবে, নয় কিছুই না।</li>
<li><b>কে দেখে:</b> server শুধু farmer-কে pickup code পাঠায় (status TRANSPORT_CONFIRMED থাকা পর্যন্ত), আর শুধু dealer-কে delivery code। <b>Driver কখনো code দেখে না</b>, তাকে মুখে শুনতে হয়। SMS-এও যায় (emergency deal-এ যে মাল তুলে দেয়, তাকে)।</li>
<li><b>Pickup</b> (<code>POST /trips/:id/pickup</code>): শুধু ওই trip-এর driver পারে। ভুল হলে <code>codeAttempts + 1</code> আর "Wrong code. N tries left"; ৫টা ভুলে <b>429 lock</b>, admin panel-এ "locked codes"-এ আসে, admin reset করে। ঠিক হলে → IN_TRANSIT, attempts আবার 0, dealer-কে delivery code SMS।</li>
<li><b>Delivery</b> (<code>POST /trips/:id/deliver</code>): একই নিয়ম; ঠিক হলে → COMPLETED, দুজনকে notification, farmer-কে SMS, তারপর rating।</li>
<li><b>কেন hash না?</b> Reset code-এর মতো এটা লুকানো দরকার নেই; farmer আর dealer-কে app-এ code <b>দেখাতে</b> হয়। সুরক্ষা আসে অন্য দিক থেকে: শুধু সঠিক মানুষ দেখে, শুধু সঠিক driver দিতে পারে, আর ৫ চেষ্টার সীমা।</li>
</ol>
<div class="box story"><div class="h">🟡 অনুমান করে মেলানো কতটা কঠিন?</div>
<p>৪ digit = ৯,০০০টা সম্ভাব্য code (1000–9999); ৫ চেষ্টায় মেলার সম্ভাবনা ৫/৯০০০ ≈ <b>০.০৬%</b>। ৬ digit reset code = ৯ লাখ সম্ভাবনা, ৫ চেষ্টায় ≈ <b>০.০০০৬%</b>, তাও ৫ মিনিটের মধ্যে। তাই ছোট code-ও নিরাপদ, কারণ <b>চেষ্টার সীমা</b> আছে।</p></div>
""" + say("""
FreshNest uses two kinds of one-time codes. For password reset, the server creates a six-digit code with Node's secure random generator, crypto.randomInt, stores only a SHA-256 hash of it, mixed with the user id and a server secret, and sends the code by SMS through BulkSMSBD. The code works for five minutes, allows five wrong tries, and can be used only once.

For the handover, two four-digit codes are created in the same transaction that books the transport. Only the farmer can see the pickup code and only the dealer the delivery code; the driver has to hear it from them and enter it. Five wrong tries lock the code until an admin resets it. Because the number of tries is limited, even a four-digit code cannot be guessed.
""", "🎤 OTP নিয়ে জিজ্ঞেস করলে বলো (English)") + qa([
 ("Why not Math.random()?", "Math.random is not designed for security, and its output can be predicted. crypto.randomInt uses the operating system's cryptographically secure generator."),
 ("Why hash the reset code but not the handover codes?", "The reset code is a secret only the phone owner should know, so storing it in plain text would be a risk if the database leaked. The handover codes must be shown to the farmer and the dealer in the app, so they are protected by access rules and the try limit instead."),
 ("What if the SMS does not arrive?", "The user can ask for a new code after 60 seconds, up to three per hour. The handover codes are also always visible in the farmer's and dealer's app."),
 ("Is SMS really sent?", "Yes, through the BulkSMSBD API. Real sending is switched on by a setting (SMS_MODE=live); in tests and local runs the message is only written to the log, so no money is spent."),
])

# ------------------------------------------------------------------ Part C: mock viva 6
MOCK = [
 ("What technologies did you use to build FreshNest, and why?",
  "For the frontend I used Next.js with React and TypeScript; the backend is Node.js with Express, also in TypeScript; the database is PostgreSQL through Prisma ORM. Socket.IO gives live updates, Cloudinary stores photos and BulkSMSBD sends SMS. I chose TypeScript on both sides because one language with type checking catches errors before the code runs. Next.js gives routing and fast pages, Express is simple for a REST API, and PostgreSQL fits my relational data and gives transactions with row locks, so two dealers can never win the same lot.",
  "TS = language · Node.js = runtime (framework না!) · React = library · Next.js, Express = framework। Library-কে তুমি ডাকো, framework তোমাকে ডাকে। \"একই JavaScript, তাই fast\" বলবে না।"),
 ("Explain the architecture of your system.",
  "FreshNest uses a three-tier architecture. The presentation tier is the Next.js frontend on Vercel; the Android app opens the same website through Capacitor. The application tier is the Express backend on Render, which holds all the business rules and a background job that checks deadlines every five seconds. The data tier is PostgreSQL on Neon, accessed through Prisma. The frontend talks to the backend through a REST API over HTTPS with JSON, and for live updates the server pushes a signal with Socket.IO.",
  "৩ tier: Next.js (Vercel) → Express (Render) → PostgreSQL (Neon)। Backend database-এ যায় <b>Prisma</b> দিয়ে, API দিয়ে না। রেস্টুরেন্ট: খাবার ঘর = frontend, ওয়েটার = REST API, রান্নাঘর = backend, ভাঁড়ার = database, মাইকে ঘোষণা = Socket.IO।"),
 ("What is an API, and what makes it REST? Give an example.",
  "An API is a set of rules that lets one program talk to another; in FreshNest the frontend never touches the database, it only asks the backend through its API. REST is a style for web APIs: every resource has a URL, the HTTP method says the action, GET, POST, PATCH or DELETE, each request is stateless and carries its own identity, here the session cookie, and the answer is JSON with a status code. For example, POST /api/auth/login with phone and password returns 200 with a session cookie, or 401 if the password is wrong.",
  "API = নিয়ম (মেনু কার্ড)। REST = URL + HTTP method + stateless + JSON/status code। Validation (Zod) আলাদা জিনিস, REST না। Status: 200 · 201 · 400 · 401 · 403 · 404 · 409।"),
 ("How do login and authentication work? Why a cookie and not localStorage?",
  "Passwords are never stored; I keep only a bcrypt hash with cost 10, and at login I compare with bcrypt.compare. On success the server creates a JWT holding only the user's id and a seven-day expiry, signed with a secret key, and puts it in an httpOnly, secure, sameSite lax cookie. I chose a cookie over localStorage because JavaScript cannot read an httpOnly cookie, so an XSS script cannot steal the session, and the browser sends it automatically. On every request a middleware verifies the token, loads the user and checks the role and status: 401 if not logged in, 403 if the role is wrong or the user is banned.",
  "bcrypt = কিমা মেশিন (ফেরত আনা যায় না) → JWT = সিল দেওয়া হাতের ব্যান্ড → httpOnly cookie = তালাবদ্ধ পকেট → middleware = পাহারাদার। Socket.IO-র login-এর সাথে সম্পর্ক নেই।"),
 ("What is an ORM, what does Prisma do, and why PostgreSQL instead of MongoDB?",
  "An ORM, Object-Relational Mapping, translates between objects in my TypeScript code and tables in the database, so I don't write raw SQL for every query. Prisma gives me a schema file with my 22 models, migrations to change the database safely, a type-safe client so a wrong field name fails before running, transactions, and parameterised queries against SQL injection. I chose PostgreSQL because FreshNest's data is strongly connected: users, listings, bids, deals and transport offers all point to each other. I need foreign keys, unique constraints and, above all, ACID transactions with row locks. MongoDB suits flexible, unconnected documents.",
  "ORM = দোভাষী (code ↔ table)। PostgreSQL = সম্পর্ক + transaction + lock (সাজানো হিসাবের খাতা)। MongoDB = flexible কিন্তু আলগা (কাগজের বস্তা)।"),
 ("Two dealers press Buy Now at the same moment. How do you make sure only one deal is created? What is a race condition?",
  "A race condition happens when two requests run at the same time and the result depends on which finishes first; without protection both could read the listing as OPEN and both create a deal. In FreshNest, Buy Now runs inside a database transaction, and the first thing it does is lock the listing row with SELECT … FOR UPDATE. The first request gets the lock, checks the listing is still open, marks it SOLD, creates the deal and commits. The second request waits at the lock; when it continues it reads the fresh row, sees SOLD and gets a 409. Bids and the automatic close use the same lock, and test case TC-08 proves it: one 200 and one 409.",
  "ট্রেনের শেষ সিট: একটাই খাতা; যে আগে খাতা হাতে নেয় (row lock) সে লেখে, অন্যজন অপেক্ষা করে, খাতা পেয়ে দেখে সিট শেষ। ACID: Atomicity · Consistency · Isolation · Durability।"),
]
mock_html = '<h1 class="newpage">Part C. Mock Viva 1: ৬টা প্রশ্ন আর মডেল উত্তর</h1><p>এই ৬টা প্রশ্ন board-এ আসার সম্ভাবনা খুব বেশি। প্রতিটার মডেল উত্তর জোরে জোরে ২–৩ বার বলো। নীল বাক্স = English-এ বলবে, হলুদ = মনে রাখার কৌশল।</p>'
for i, (q, a, k) in enumerate(MOCK, 1):
    mock_html += f'<div class="mq"><div class="qline">প্রশ্ন {i}. <span>"{q}"</span></div>' + say(a, "🎤 মডেল উত্তর (English)") + f'<div class="box story"><div class="h">🟡 মনে রাখো</div><p>{k}</p></div></div>'

# ------------------------------------------------------------------ Part D: testing Q&A
TQ = [
 ("What is software testing, and why did you do it?",
  "Testing is running the system with planned inputs and comparing the result with the expected result, to show it meets the requirements and to find defects early. For a marketplace with money and perishable goods, a bug such as two deals from one lot would be very costly.",
  "Testing = প্রমাণ + ভুল ধরা।"),
 ("What testing levels did you use, and which tool for each?",
  "Unit testing of pure business rules with Vitest; API or integration testing with Vitest against the real Express API and a real PostgreSQL database; an API collection in Postman run by Newman; end-to-end testing in a real Chrome browser with Selenium WebDriver; plus static type checks with TypeScript and manual checks of every page.",
  "Unit → API/integration → system → end-to-end। Vitest · Postman/Newman · Selenium।"),
 ("What is the difference between a unit test and an integration test?",
  "A unit test checks one function alone, with no database or network, for example converting mon to kilograms. An integration test checks that parts work together, for example an HTTP request through Express and Prisma to PostgreSQL and back.",
  "Unit = একটা ইট; integration = দেয়াল (ইট + সিমেন্ট একসাথে)।"),
 ("Why Vitest?",
  "It runs TypeScript directly without extra setup, it is fast, and it has the familiar describe, test and expect style. I split it into projects: unit, API and end-to-end, and it also measures code coverage with V8.",
  "describe() = দল · test() = একটা test case · expect() = assertion।"),
 ("What is an assertion?",
  "A check inside a test that states what must be true, for example expect(status).toBe(409). If it is false, the test fails. My Postman collection has 119 of them, including a check that every response comes back in under two seconds.",
  "Assertion = \"এটা অবশ্যই এমন হবে\" লেখা।"),
 ("What are Postman and Newman?",
  "Postman is a tool to send API requests and write checks on the responses. My collection has 42 requests in 7 folders that follow one deal from listing to review, using environment variables for the base URL. Newman runs the same collection from the command line, so it can be repeated automatically.",
  "Postman = হাতে API চালানোর app · Newman = একই জিনিস command line-এ।"),
 ("How does Selenium work?",
  "Selenium WebDriver controls a real Chrome browser through ChromeDriver: it opens pages, finds elements, types and clicks like a user, and then checks what appears on the page. My seven flows cover login, creating a listing, bidding, Buy Now, a transport offer, verification and the phone layout.",
  "Selenium = robot user, আসল browser-এ।"),
 ("What is code coverage, and is 79 percent good?",
  "Coverage is the share of code lines that run during the tests. 79 percent of backend lines is good for this project, and the services with the business rules are near 97 percent. But coverage only shows that code ran, not that it is correct; the assertions decide that.",
  "Coverage বেশি ≠ bug নেই।"),
 ("How did you test the timed rules without waiting for hours?",
  "In the test I moved the deadline into the past in the database, then waited a few seconds so the real five-second background job acted, and checked the result, for example that the highest bid won and a deal was created.",
  "ঘড়ি ঘোরানো না, deadline পেছানো।"),
 ("How did you test the race condition?",
  "TC-08 sends two Buy Now requests from two dealers at the same time with Promise.all. The expected result is exactly one deal: one response is 200 and the other 409, and the database holds one deal.",
  "Promise.all = দুটো request একসাথে ছোড়া।"),
 ("Black-box or white-box testing?",
  "Both. The system test cases are black-box: they use only inputs and expected outputs, without looking at the code. The unit tests and coverage are white-box, because they are written knowing the code's paths.",
  "Black-box = বাইরে থেকে · white-box = ভেতর দেখে।"),
 ("What is positive and negative testing? Give an example.",
  "Positive testing uses valid input and expects success, like the right pickup code. Negative testing uses invalid input and expects a proper refusal, like a wrong code, a low bid, the wrong role, or a banned user.",
  "Negative test-ই বেশি bug ধরে।"),
 ("Why did you test against a real database instead of mocks?",
  "Many of my rules depend on the database itself: transactions, row locks, unique constraints and foreign keys. A mock cannot show whether two Buy Now requests really produce one deal.",
  "Lock আর transaction mock-এ পরীক্ষা করা যায় না।"),
 ("What is regression testing?",
  "Running the existing tests again after a change, to make sure nothing that worked before is broken. I ran the whole suite after each change; after adding SMS it grew from 81 to 87 tests, and TC-17 was added after the time-zone defect.",
  "পুরোনো জিনিস আবার ভাঙল কিনা।"),
 ("What did you not test, and why?",
  "Analytics export, Cloudinary uploads and load testing. Uploads depend on an outside service, and load testing on free hosting would not show real numbers. In the future I would use a tool like k6 or JMeter for load testing.",
  "সীমাবদ্ধতা সৎভাবে বলো।"),
 ("Verification versus validation?",
  "Verification asks 'did I build the system right?', checked by tests against the requirements. Validation asks 'did I build the right system?', checked with the supervisor and by reviewing the prototype with real scenarios.",
  "Verification = ঠিকভাবে বানানো · Validation = ঠিক জিনিস বানানো।"),
 ("How do you know access control works?",
  "Security tests call routes with the wrong role, a missing admin permission, a suspended or banned user, and open private files such as ID documents as another user; each must be refused with 403 or 404, and TC-35 checks the private files.",
  "Role ভুল → 403 · অন্যের private file → 404।"),
]
tq_html = '<h1 class="newpage">Part D. Software testing: সম্ভাব্য প্রশ্ন আর উত্তর</h1><p>Mock Viva 2 (testing) হয়নি, তাই এখানে আমার বানানো ১৭টা প্রশ্ন। প্রতিটার নিচে এক লাইনের বাংলা কৌশল।</p>'
for i, (q, a, k) in enumerate(TQ, 1):
    tq_html += f'<div class="tq"><div class="qline">T{i}. <span>{q}</span></div><div class="en ans">{a}</div><div class="tip">🟡 {k}</div></div>'

# ------------------------------------------------------------------ Part E: cheat sheet
CHEAT = """
<h1 class="newpage">Part E. শেষ মুহূর্তের cheat sheet</h1>
<table class="cheat">
<tr><th style="width:26%">বিষয়</th><th>মনে রাখো</th></tr>
<tr><td>এক লাইনে</td><td>Farmers sell fresh produce directly to verified dealers; verified transport providers carry it; shelf life drives the rules.</td></tr>
<tr><td>সমস্যার সংখ্যা</td><td>কৃষিতে ৪৫% কর্মী [1] · markup ১১৬% মরিচ, ৮৭% পেঁয়াজ, ৭২% বেগুন [2] · post-harvest loss ২৩.৬–৪৩.৫%, ৳৩,৪৪২ কোটি/বছর [3]</td></tr>
<tr><td>Role</td><td>Farmer (verification নেই) · Dealer · Transport Provider (দুজনই verified) · Admin (Super Admin + permission)</td></tr>
<tr><td>Selling</td><td>Open bidding (পুরো lot, highest wins, Buy Now, anonymous) · Own price (dealer offer: quantity + price + reply time, ১টা counter)</td></tr>
<tr><td>Reach</td><td>UPAZILA → DISTRICT (+ বাছাই করা জেলা) → NATION, shelf life থেকে suggestion; bidding ১২ ঘণ্টার কম না</td></tr>
<tr><td>Transport</td><td>নির্দিষ্ট গাড়ির offer · capacity + facility + সময় check · offer window ১২ ঘণ্টা (একবার বাড়ানো) · dealer counter ১টা, ২ ঘণ্টা</td></tr>
<tr><td>Code</td><td>Reset: ৬ digit, hash, ৫ মিনিট, ৫ চেষ্টা · Pickup/Delivery: ৪ digit, booking-এর সময়, ৫ চেষ্টায় lock, admin reset</td></tr>
<tr><td>Failure</td><td>driver report → admin approve (৩০ মিনিটে alert) → farmer emergency sale → upazila → district → প্রতিবেশী জেলা</td></tr>
<tr><td>Stack</td><td>Next.js + React + TS (Vercel) · Express + Node + TS (Render) · PostgreSQL + Prisma (Neon) · Socket.IO · Cloudinary · BulkSMSBD · Capacitor (Android, GitHub Actions)</td></tr>
<tr><td>Security</td><td>bcrypt (cost 10) · JWT ৭ দিন, httpOnly + secure + sameSite lax cookie · requireAuth / requireRole · Zod validation · private files</td></tr>
<tr><td>Race condition</td><td>transaction + SELECT … FOR UPDATE → একটা 200, একটা 409 (TC-08)</td></tr>
<tr><td>সংখ্যা</td><td>৪০ FR · ৪ actor, ৩৬ use case (৩ include, ৩ extend) · ৪ activity · ৮ sequence · ১৪ class · ২২ table, ৩৯ line (৩৫ solid + ৪ dashed)</td></tr>
<tr><td>Testing</td><td>20 unit + 61 API = 81 Vitest (এখন 87) · Postman 42 request, 119 assertion · Selenium 7 flow · 79% line coverage · ৪০ system test case · defect: ১৮ ঘণ্টার window (time zone) → TC-17</td></tr>
<tr><td>তারিখ</td><td>Proposal ২৩ Mar · requirements ১২ Jul · mid-defense ২২ Jul · design ৩১ Aug · marketplace ১০ Oct · সব feature ১০ Nov · online + app ২৬ Nov · report ৩০ Nov ২০২৬</td></tr>
<tr><td>Demo login</td><td>Farmer 01712345678 · Dealer 01811000001 · Transporter 01911000001 · Admin 01700000001 · password সবার: freshnest123</td></tr>
<tr><td>Link</td><td>freshnest-bd.vercel.app · github.com/RiyanKhalashi/FrestNest (বানানটা খেয়াল: FrestNest)</td></tr>
<tr><td>Diagram ৩ ধাপ</td><td>(১) কেন বানালাম (WH) → (২) কীভাবে পড়তে হয় → (৩) একটা পথ আঙুল দিয়ে দেখাও</td></tr>
</table>
"""

# ------------------------------------------------------------------ cover + time plan
COVER = """
<div class="cover"><div class="big">FreshNest Defense<br>Slide-by-slide Speech</div>
<div class="mid">Riyan Khalashi · ID 0242310005341014 · Deck: Riyan_1014.pptx (60 slides)</div>
<div class="sup">Supervisor: Khalid Been Md. Badruzzaman Biplob, Lecturer (Senior Scale), Dept. of Software Engineering</div></div>
<div class="box what"><div class="h">🔷 এই PDF কীভাবে ব্যবহার করবে</div>
<ul><li><b>Part A</b>: প্রতিটা slide-এর জন্য 🎤 <b>নীল বাক্স</b> = board-কে English-এ যা বলবে। <span class="opt">✂ ধূসর অংশ</span> সময় কম হলে বাদ দেবে।</li>
<li>📘 <b>সবুজ বাক্স</b> = বাংলায় মূল ধারণা (fundamental), যাতে বুঝে বলতে পারো। ➕ = সময় থাকলে যোগ করার তথ্য।</li>
<li>❓ <b>বেগুনি বাক্স</b> (diagram-এ) = WH প্রশ্নে ভূমিকা: কী, কেন বানালাম, কী দরকার ছিল, কে ব্যবহার করে, কখন, কীভাবে পড়বে।</li>
<li>⚠️ <b>লাল বাক্স</b> = ওই slide নিয়ে সম্ভাব্য প্রশ্ন আর English উত্তর।</li>
<li><b>Part B</b>: OTP আর handover code কীভাবে তৈরি হয় · <b>Part C</b>: Mock Viva 1-এর ৬টা প্রশ্ন · <b>Part D</b>: testing-এর ১৭টা প্রশ্ন · <b>Part E</b>: cheat sheet।</li></ul></div>
<h2>সময়ের পরিকল্পনা (মোট ১৫–২০ মিনিট)</h2>
<table><tr><th>অংশ</th><th>Slide</th><th>পুরো</th><th>✂ ছোট</th></tr>
<tr><td>শুরু</td><td>1–2</td><td>0:35</td><td>0:30</td></tr>
<tr><td>Overview, objectives, gap, scope, feasibility</td><td>3–7</td><td>3:35</td><td>2:20</td></tr>
<tr><td>Planning, Gantt</td><td>8–9</td><td>0:45</td><td>0:40</td></tr>
<tr><td>Users, elicitation</td><td>10–12</td><td>1:05</td><td>0:45</td></tr>
<tr><td>Functional requirements</td><td>13–17</td><td>1:05</td><td>1:00</td></tr>
<tr><td>Use case + 4 activity</td><td>18–23</td><td>3:25</td><td>2:20</td></tr>
<tr><td>8 sequence</td><td>24–31</td><td>4:45</td><td>3:15</td></tr>
<tr><td>Class + ER</td><td>32–33</td><td>1:30</td><td>1:05</td></tr>
<tr><td>Testing</td><td>34–42</td><td>2:50</td><td>2:20</td></tr>
<tr><td>Project sample</td><td>43–56</td><td>2:05</td><td>1:00</td></tr>
<tr><td>References, thanks</td><td>57–60</td><td>0:25</td><td>0:20</td></tr>
<tr><td><b>মোট</b></td><td></td><td><b>≈ 22 মিনিট</b></td><td><b>≈ 15½ মিনিট</b></td></tr></table>
<p>১৫–২০ মিনিট পেলে: <b>diagram-গুলো পুরো বলো</b> (এটাই তোমার বোঝার প্রমাণ), আর বাকি slide-এ ✂ অংশ বাদ দাও। ধীরে বলো; মিনিটে ~১৩০–১৫০ শব্দ।</p>
<div class="box demo"><div class="h">🔑 Live demo account (freshnest-bd.vercel.app → Log in) · সবগুলো ১৩ Dec ২০২৬-এ চেক করা, login হয়</div>
<table><tr><th style="width:20%">Role</th><th style="width:36%">নাম</th><th style="width:22%">Phone (login ID)</th><th>Password</th></tr>
<tr><td><b>Farmer</b></td><td>Karim Uddin · Bogura Sadar</td><td><b>01712345678</b></td><td><b>freshnest123</b></td></tr>
<tr><td><b>Dealer</b></td><td>Hasan Ali · Hasan Traders, Bogura Sadar</td><td><b>01811000001</b></td><td><b>freshnest123</b></td></tr>
<tr><td><b>Transport Provider</b></td><td>Rafiq Islam · Bogura Logistics</td><td><b>01911000001</b></td><td><b>freshnest123</b></td></tr>
<tr><td><b>Admin</b> (Super Admin)</td><td>Nusrat Jahan</td><td><b>01700000001</b></td><td><b>freshnest123</b></td></tr></table>
<p>চারজনই Bogura-র, তাই Karim-এর listing Hasan দেখতে পায়, আর Rafiq সেই deal-এ transport offer দিতে পারে: পুরো flow এক এলাকায় দেখানো যায়। Demo-র সময় এই account-গুলোর password বদলাবে না, আর slide-এ এগুলো দেখাবে না।</p></div>
<div class="box trap"><div class="h">✅ Defense-এর ঠিক আগে</div>
<ul><li>Live site একবার খুলে রাখো (Render free plan জাগতে ~১ মিনিট লাগে)।</li>
<li>Deck এক slide-এ এক কথা: slide পড়ে শোনাবে না, board-এর দিকে তাকিয়ে বলবে।</li>
<li>Diagram slide-এ আঙুল বা pointer দিয়ে পথ দেখাও।</li></ul></div>
"""

PARTA = '<h1 class="newpage">Part A. প্রতিটা slide-এর speech</h1>'

html = f"""<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>FreshNest Defense Speech</title>
<style>
  @page {{ size: A4; margin: 12mm 13mm 14mm 13mm; }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; font-family: "Segoe UI", "Nirmala UI", "Vrinda", sans-serif; font-size: 10.2pt; line-height: 1.5; color: #1f2937; }}
  h1 {{ font-size: 15pt; color: #fff; background: #1b2f57; margin: 0 0 8px; padding: 6px 12px; border-radius: 6px; break-after: avoid; }}
  h2 {{ font-size: 11.8pt; color: #1b2f57; margin: 12px 0 4px; break-after: avoid; }}
  p {{ margin: 3px 0 5px; }} ul, ol {{ margin: 3px 0 5px; padding-left: 20px; }} li {{ margin: 2px 0; }}
  code {{ font-family: Consolas, monospace; font-size: 8.8pt; background: #eef1f6; padding: 0 3px; border-radius: 3px; }}
  pre {{ font-family: Consolas, monospace; font-size: 8.4pt; background: #f3f5f9; border: 1px solid #dfe3ea; border-radius: 5px; padding: 6px 8px; white-space: pre-wrap; break-inside: avoid; margin: 5px 0; }}
  table {{ width: 100%; border-collapse: collapse; margin: 4px 0 7px; font-size: 9.3pt; line-height: 1.4; break-inside: avoid; }}
  th {{ background: #1b2f57; color: #fff; text-align: left; padding: 4px 6px; font-weight: 600; }}
  td {{ border-bottom: 1px solid #dfe3ea; padding: 3px 6px; vertical-align: top; }}
  tr:nth-child(even) td {{ background: #f5f7fb; }}
  .newpage {{ break-before: page; }}
  .slide {{ margin: 0 0 10px; }}
  .sh {{ display: flex; align-items: center; gap: 8px; background: #1b2f57; color: #fff; border-radius: 6px; padding: 5px 10px; margin: 10px 0 6px; break-after: avoid; }}
  .slide.newpage .sh {{ margin-top: 0; }}
  .sh .no {{ background: #ec7c30; border-radius: 4px; padding: 0 7px; font-weight: 800; font-size: 10pt; white-space: nowrap; }}
  .sh .ti {{ font-weight: 700; font-size: 12pt; flex: 1; }}
  .sh .tm {{ font-size: 9pt; color: #ffd59a; white-space: nowrap; }}
  .box {{ border-radius: 6px; padding: 6px 10px; margin: 6px 0; break-inside: avoid; border-left: 6px solid; }}
  .box .h {{ font-weight: 800; font-size: 10.3pt; margin-bottom: 2px; }}
  .say {{ background: #eaf1fb; border-color: #1b2f57; }} .say .h {{ color: #1b2f57; }}
  .en {{ font-size: 10.4pt; line-height: 1.55; }}
  .say .en p {{ margin: 2px 0 5px; }}
  .opt {{ color: #6b7686; }}
  .bn {{ background: #e9f6ee; border-color: #1f7a4d; }} .bn .h {{ color: #17623d; }}
  .extra {{ background: #f4f0fb; border-color: #7a5bb5; }}
  .wh {{ background: #f4f0fb; border-color: #7a5bb5; }} .wh .h {{ color: #5b3f94; }}
  .whtab {{ margin: 2px 0; font-size: 9.4pt; }} .whtab td {{ background: transparent !important; border-bottom: 1px solid #e2dbf0; }}
  .whtab td.w {{ width: 21%; font-weight: 700; color: #5b3f94; white-space: nowrap; }}
  .what {{ background: #eef4fb; border-color: #4a78b5; }} .what .h {{ color: #2c5a95; }}
  .story {{ background: #fff6e0; border-color: #d99a1c; }} .story .h {{ color: #8a5a00; }}
  .trap {{ background: #fdecec; border-color: #c0392b; }} .trap .h {{ color: #a62a1e; }}
  .qa {{ margin: 4px 0; font-size: 9.9pt; }} .qq {{ font-weight: 700; color: #7a1f16; }}
  .fig {{ text-align: center; margin: 4px 0; break-inside: avoid; }}
  .fig img {{ max-width: 100%; max-height: 90mm; border: 1px solid #dfe3ea; border-radius: 4px; }}
  .cap {{ font-size: 8.6pt; color: #5b677a; }}
  .top10 {{ font-size: 8.8pt; }} .top10 td.n {{ font-weight: 800; color: #b55514; }} .top10 td.en {{ font-size: 8.8pt; font-style: italic; color: #1b2f57; }}
  .cover {{ text-align: center; padding: 24px 0 8px; }}
  .cover .big {{ font-size: 25pt; font-weight: 800; color: #1b2f57; line-height: 1.25; }}
  .cover .mid {{ font-size: 12pt; color: #b55514; font-weight: 600; margin: 8px 0 4px; }}
  .cover .sup {{ font-size: 10.5pt; color: #3b4454; margin-bottom: 12px; }}
  .mq {{ margin: 0 0 10px; }}
  .qline {{ font-weight: 800; color: #1b2f57; font-size: 10.8pt; margin: 10px 0 3px; break-after: avoid; }}
  .qline span {{ font-weight: 700; color: #7a1f16; }}
  .tq {{ border-bottom: 1px solid #dfe3ea; padding: 2px 0 6px; break-inside: avoid; }}
  .tq .qline {{ margin: 6px 0 2px; }}
  .ans {{ margin: 0 0 2px; font-size: 9.9pt; line-height: 1.45; }}
  .tip {{ font-size: 9.4pt; color: #8a5a00; }}
  .demo {{ background: #fff8e6; border-color: #b55514; }} .demo .h {{ color: #8a3d00; }}
  .cheat td:first-child {{ font-weight: 700; white-space: nowrap; }}
</style></head><body>
{COVER}
{PARTA}
{''.join(S)}
{OTP}
{mock_html}
{tq_html}
{CHEAT}
<script>window.__ready = true;</script>
</body></html>"""
io.open(os.path.join(HERE, "speech.html"), "w", encoding="utf-8").write(html)
print("speech.html written,", len(html), "chars")
