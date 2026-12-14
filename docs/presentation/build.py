# Builds Riyan_1014.pptx from the department template ("PPT Format for Defense .pptx"),
# in the same structure and style as the reference defense deck: serif text, navy / maroon cards,
# native tables, and one complete diagram per slide.
# Diagrams: diagrams-full/ (node diagrams-full.mjs) and the Gantt chart from diagrams/ (node diagrams.mjs).
# Screenshots: ../report/screenshots.   Run: python build.py
import copy, json, os
from PIL import Image
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR, PP_PLACEHOLDER
from pptx.oxml.ns import qn
from lxml import etree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TEMPLATE = os.path.join(ROOT, "PPT Format for Defense .pptx")
OUT = os.path.join(HERE, "Riyan_1014.pptx")
FULL = os.path.join(HERE, "diagrams-full")
DIAG = os.path.join(HERE, "diagrams")
SHOT = os.path.join(ROOT, "docs", "report", "screenshots")
LOGO = os.path.join(ROOT, "docs", "report", "assets", "diu-logo.png")

NAVY = RGBColor(0x1F, 0x38, 0x64)
MAROON = RGBColor(0x8E, 0x2A, 0x2A)
ORANGE = RGBColor(0xC5, 0x5A, 0x11)
GREEN = RGBColor(0x2E, 0x6B, 0x34)
INK = RGBColor(0x1E, 0x24, 0x2E)
MUTED = RGBColor(0x55, 0x5F, 0x6D)
TINT = RGBColor(0xF1, 0xF4, 0xF9)
PINK = RGBColor(0xF8, 0xEE, 0xEC)
MINT = RGBColor(0xED, 0xF5, 0xEE)
GRAY = RGBColor(0xF4, 0xF4, 0xF4)
RULE = RGBColor(0xC9, 0xD3, 0xE3)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
FONT = "Times New Roman"

prs = Presentation(TEMPLATE)
T = list(prs.slides)  # template slides, 0-based
BASE = T[3]  # plain content slide: title + slide number
order = []  # final slide order


# ---------- helpers ----------
def I(v):
    return Inches(v)


def style_run(r, size=17, bold=False, italic=False, color=INK):
    f = r.font
    f.size, f.bold, f.italic, f.name = Pt(size), bold, italic, FONT
    f.color.rgb = color


def write(tf, paras):
    """paras: list of str or dicts: t / runs [(text, opts)], size, bold, italic, color, align, after, before, hang"""
    for i, p in enumerate(paras):
        if isinstance(p, str):
            p = {"t": p}
        pa = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        pa.alignment = {"l": PP_ALIGN.LEFT, "c": PP_ALIGN.CENTER, "r": PP_ALIGN.RIGHT}[p.get("align", "l")]
        if "after" in p:
            pa.space_after = Pt(p["after"])
        if "before" in p:
            pa.space_before = Pt(p["before"])
        if "hang" in p:  # hanging indent: wrapped lines start under the text, not under the marker
            pPr = pa._p.get_or_add_pPr()
            pPr.set("marL", str(int(Emu(I(p["hang"])))))
            pPr.set("indent", str(-int(Emu(I(p["hang"])))))
        base = dict(size=p.get("size", 17), bold=p.get("bold", False), italic=p.get("italic", False), color=p.get("color", INK))
        for text_, o in (p.get("runs") or [(p.get("t", ""), {})]):
            r = pa.add_run()
            r.text = text_
            link = o.get("link")
            style_run(r, **{**base, **{k: v for k, v in o.items() if k != "link"}})
            if link:
                r.hyperlink.address = link


def text(s, x, y, w, h, paras, anchor="t", margin=0.0):
    tb = s.shapes.add_textbox(I(x), I(y), I(w), I(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = I(margin)
    tf.vertical_anchor = {"t": MSO_ANCHOR.TOP, "m": MSO_ANCHOR.MIDDLE, "b": MSO_ANCHOR.BOTTOM}[anchor]
    write(tf, paras)
    return tb


def rect(s, x, y, w, h, fill, shape=MSO_SHAPE.RECTANGLE, line=None, radius=0.05):
    sh = s.shapes.add_shape(shape, I(x), I(y), I(w), I(h))
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill
    if line is None:
        sh.line.fill.background()
    else:
        sh.line.color.rgb = line
        sh.line.width = Pt(1.25)
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        sh.adjustments[0] = radius
    sh.shadow.inherit = False
    return sh


def circle(s, x, y, d, label, fill=NAVY, size=21):
    sh = rect(s, x, y, d, d, fill, MSO_SHAPE.OVAL)
    tf = sh.text_frame
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    write(tf, [{"t": label, "size": size, "bold": True, "color": WHITE, "align": "c"}])
    return sh


def hline(s, x1, y, x2, color=RULE, w=2.0):
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, I(x1), I(y), I(x2), I(y))
    c.line.color.rgb = color
    c.line.width = Pt(w)
    return c


def picture(s, path, x, y, w=None, h=None, border=True):
    p = s.shapes.add_picture(path, I(x), I(y), I(w) if w else None, I(h) if h else None)
    if border:
        p.line.color.rgb = RULE
        p.line.width = Pt(0.75)
    return p


def title_shape(s):
    for sh in s.shapes:
        if sh.is_placeholder and sh.placeholder_format.type == PP_PLACEHOLDER.TITLE:
            return sh
    return None


def new_slide(title):
    s = prs.slides.add_slide(BASE.slide_layout)
    tree = s.shapes._spTree
    for el in list(tree)[2:]:
        tree.remove(el)
    for el in list(BASE.shapes._spTree)[2:]:
        tree.append(copy.deepcopy(el))
    s._element.set("showMasterSp", "0")
    t = title_shape(s)
    t.text_frame.paragraphs[0].runs[0].text = title
    t.text_frame.word_wrap = False
    t.width = I(11.56)
    order.append(s)
    return s


def bar(s, x, y, w, h, label, fill, size=19):
    """coloured header strip with white bold text, as on the scope and testing slides"""
    rect(s, x, y, w, h, fill)
    text(s, x + 0.15, y, w - 0.3, h, [{"t": label, "size": size, "bold": True, "color": WHITE}], anchor="m")


def table(s, x, y, colw, header, rows, row_h=0.6, head_h=0.5, size=14, head_size=16):
    """native table: navy header, zebra rows, thin light borders. Cells are str or dicts for write()."""
    shp = s.shapes.add_table(len(rows) + 1, len(colw), I(x), I(y), I(sum(colw)), I(head_h + row_h * len(rows)))
    tbl = shp.table
    tblPr = shp._element.graphic.graphicData.tbl.tblPr
    tblPr.set("firstRow", "0")
    tblPr.set("bandRow", "0")
    for el in tblPr.findall(qn("a:tableStyleId")):
        tblPr.remove(el)
    for i, w in enumerate(colw):
        tbl.columns[i].width = I(w)
    tbl.rows[0].height = I(head_h)
    for r in range(1, len(rows) + 1):
        tbl.rows[r].height = I(row_h)
    for r, row in enumerate([header] + rows):
        for c, val in enumerate(row):
            cell = tbl.cell(r, c)
            cell.fill.solid()
            cell.fill.fore_color.rgb = NAVY if r == 0 else (TINT if r % 2 == 0 else WHITE)
            cell.margin_left = cell.margin_right = Emu(82296)
            cell.margin_top = cell.margin_bottom = Emu(36576)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            tcPr = cell._tc.get_or_add_tcPr()
            for k, tag in enumerate(("a:lnL", "a:lnR", "a:lnT", "a:lnB")):
                ln = etree.Element(qn(tag), w="9525")
                sf = etree.SubElement(ln, qn("a:solidFill"))
                etree.SubElement(sf, qn("a:srgbClr")).set("val", str(RULE))
                tcPr.insert(k, ln)
            tf = cell.text_frame
            tf.word_wrap = True
            if r == 0:
                write(tf, [{"t": val, "size": head_size, "bold": True, "color": WHITE}])
            else:
                write(tf, [{"size": size, **val} if isinstance(val, dict) else {"t": val, "size": size}])
    return shp


# ---------- diagram placement: one complete diagram per slide ----------
MAN = {m["file"]: m for m in json.load(open(os.path.join(FULL, "manifest.json"), encoding="utf8"))}
OLD = {m["file"]: m for m in json.load(open(os.path.join(DIAG, "manifest.json"), encoding="utf8"))}
AX0, AX1, AY0, AY1 = 0.22, 13.11, 1.15, 7.02


def diagram(file, title, folder=FULL, man=MAN, box=None, caption=None):
    m = man[file]
    x0, y0, x1, y1 = box or (AX0, AY0, AX1, AY1)
    sc = min((x1 - x0) / m["w"], (y1 - y0) / m["h"])
    w, h = m["w"] * sc, m["h"] * sc
    s = new_slide(title)
    picture(s, os.path.join(folder, file), (x0 + x1) / 2 - w / 2, y0 + (y1 - y0 - h) / 2, w, h, border=False)
    if caption:
        text(s, 0.6, 6.66, 12.13, 0.35, [{"t": caption, "size": 15, "italic": True, "color": MUTED, "align": "c"}])
    return s


def two_shots(title, a, b, ca, cb):
    """two screenshots side by side with italic captions (Project Sample style)"""
    s = new_slide(title)
    W, H, Y = 6.05, 3.78, 1.55
    for i, (f, cap) in enumerate(((a, ca), (b, cb))):
        iw, ih = Image.open(os.path.join(SHOT, f)).size
        w, h = W, W * ih / iw
        if h > H:
            h, w = H, H * iw / ih
        x0 = 0.45 + i * 6.25
        picture(s, os.path.join(SHOT, f), x0 + (W - w) / 2, Y + (H - h) / 2, w, h)
        text(s, x0, Y + H + 0.12, W, 0.4, [{"t": cap, "size": 17, "italic": True, "color": MUTED, "align": "c"}])
    return s


# =====================================================================
# Title slide (template slide 1)
# =====================================================================
s1 = T[0]
sh = {x.name: x for x in s1.shapes}
t = sh["Google Shape;43;p1"]
t.left, t.top, t.width, t.height = I(0.7), I(1.2), I(10.0), I(0.85)
tf = t.text_frame
tf.word_wrap = True
p0 = tf.paragraphs[0]
p0.alignment = PP_ALIGN.LEFT
p0.runs[0].text = "FreshNest"
for r_ in p0.runs[1:]:
    r_.text = ""
style_run(p0.runs[0], size=46, bold=True, color=NAVY)
text(s1, 0.72, 2.08, 9.8, 1.0, [{"t": "An Online Agricultural Marketplace Connecting Farmers, Dealers and Transport Providers in Bangladesh",
                                 "size": 24}])
logo_ph = sh["Google Shape;48;p1"]
logo_ph._element.getparent().remove(logo_ph._element)
s1.shapes.add_picture(LOGO, I(11.12), I(0.17), I(1.89), I(1.36))
img = sh["Google Shape;49;p1"]
img._element.getparent().remove(img._element)
pw = s1.shapes.add_picture(os.path.join(SHOT, "landing.jpg"), I(0.62), I(3.3), I(3.6 * 1.6), I(3.6))
pres_box = sh["Google Shape;45;p1"]
pres_box.left, pres_box.top, pres_box.width, pres_box.height = I(7.65), I(4.33), I(5.3), I(1.05)
tf = pres_box.text_frame
tf.word_wrap = True
for i, (tx, size, bold, italic) in enumerate((("Presented By-", 23, True, True), ("Riyan Khalashi", 22, True, False))):
    pa = tf.paragraphs[i]
    pa.alignment = PP_ALIGN.CENTER
    pa.runs[0].text = tx
    for r_ in pa.runs[1:]:
        r_.text = ""
    style_run(pa.runs[0], size=size, bold=bold, italic=italic, color=WHITE)
pa = tf.add_paragraph()
pa.alignment = PP_ALIGN.CENTER
style_run(pa.add_run(), size=18, color=WHITE)
pa.runs[0].text = "ID: 0242310005341014"
sup = sh["Google Shape;46;p1"]
sup.left, sup.top, sup.width, sup.height = I(7.3), I(5.78), I(6.0), I(0.75)
tf = sup.text_frame
tf.word_wrap = True
pa = tf.paragraphs[0]
pa.alignment = PP_ALIGN.CENTER
pa.runs[0].text = "Supervisor: Khalid Been Md. Badruzzaman Biplob"
for r_ in pa.runs[1:]:
    r_.text = ""
style_run(pa.runs[0], size=18, bold=True, color=WHITE)
pa = tf.add_paragraph()
pa.alignment = PP_ALIGN.CENTER
style_run(pa.add_run(), size=15, color=WHITE)
pa.runs[0].text = "Lecturer (Senior Scale), Dept. of Software Engineering"
order.append(s1)

# =====================================================================
# Outlines (template slide 2): one list, the template's arrow bullets
# =====================================================================
s2 = T[1]
rc = [x for x in s2.shapes if x.name == "Rectangle 3"][0]
rc.top, rc.height = I(1.4), I(5.3)
body = rc.text_frame._txBody
proto = copy.deepcopy(body.findall(qn("a:p"))[0])
for r_ in proto.findall(qn("a:r"))[1:]:
    proto.remove(r_)
for p_ in body.findall(qn("a:p")):
    body.remove(p_)
for it in ["Project Overview", "Objectives", "Project Gap and Scope", "Feasibility Study", "Project Planning and Scheduling",
           "Target Users and Tentative Elicitation Process", "Functional Requirements", "System Design", "Software Testing",
           "Project Sample", "References"]:
    p_ = copy.deepcopy(proto)
    r_ = p_.find(qn("a:r"))
    r_.find(qn("a:t")).text = it
    r_.find(qn("a:rPr")).set("sz", "2300")
    lat = r_.find(qn("a:rPr")).find(qn("a:latin"))
    if lat is not None:
        lat.set("typeface", FONT)
    body.append(p_)
order.append(s2)

# =====================================================================
# Project Overview
# =====================================================================
s = new_slide("Project Overview")
text(s, 0.75, 1.55, 5.6, 5.2, [{"size": 20, "after": 10, "runs": [
    ("FreshNest", {"bold": True, "color": NAVY}),
    (" is an online marketplace for fresh produce in Bangladesh. Farmers sell to verified dealers by open bidding "
     "or at their own price, and verified transport providers carry the goods.", {})]},
    {"size": 20, "t": "The product's shelf life sets a safe deadline, who sees a listing and the right vehicle. "
                      "Pickup and delivery codes confirm each handover, and an admin-approved emergency sale saves "
                      "the produce when a vehicle breaks down."}], anchor="m")
picture(s, os.path.join(SHOT, "dealer-market.jpg"), 6.6, 2.08, 6.13, 3.83)

# =====================================================================
# Objectives: 6 cards, 2 columns
# =====================================================================
s = new_slide("Objectives")
OBJ = ["Let farmers reach verified dealers beyond the local market and sell by open bidding or at their own price.",
       "Use each product's shelf life to set safe deadlines, suggest who sees a listing and pick the right vehicle.",
       "Make transport open and fair: offers for specific vehicles, one dealer counter-offer, and codes at pickup and delivery.",
       "Save the produce when a delivery fails, with an admin-approved emergency sale to dealers near the stuck vehicle.",
       "Give admins the tools to verify users, handle reports and cancellations, and read market analytics.",
       "Build a complete web system with live updates, cloud hosting and an Android app."]
for i, o in enumerate(OBJ):
    x = 0.6 + (i % 2) * 6.12
    y = 1.5 + (i // 2) * 1.78
    rect(s, x, y, 5.95, 1.6, TINT, MSO_SHAPE.ROUNDED_RECTANGLE)
    circle(s, x + 0.25, y + 0.47, 0.66, str(i + 1), size=22)
    text(s, x + 1.1, y + 0.08, 4.72, 1.44, [{"t": o, "size": 17.5}], anchor="m")

# =====================================================================
# Project Gap: 6 maroon cards
# =====================================================================
s = new_slide("Project Gap")
GAP = [("Long Supply Chains", "Farm-to-retail markups reach 116% for green chilli, 87% for onion and 72% for brinjal [2]. The farmer gets a small share."),
       ("Narrow Market Access", "Farmers sell only to traders who come to the local market, so there is little competition for their produce."),
       ("Post-Harvest Loss", "23.6–43.5% of 13 major fruits and vegetables is lost after harvest, about Tk 3,442 crore a year [3]."),
       ("Unplanned Transport", "Vehicles are found by phone. Matching the load, capacity and facility (such as refrigeration) is hard."),
       ("Little Trust at Handover", "No record of who took the produce and when, and no ratings for buyers and drivers."),
       ("No Plan for Breakdowns", "When a vehicle breaks down or a road is blocked, the produce can spoil before help comes.")]
for i, (hd, ds) in enumerate(GAP):
    x = 0.65 + (i % 3) * 4.07
    y = 1.5 + (i // 3) * 2.68
    rect(s, x, y, 3.88, 2.5, PINK)
    rect(s, x, y, 0.08, 2.5, MAROON)
    text(s, x + 0.25, y + 0.15, 3.5, 0.45, [{"t": hd, "size": 21, "bold": True, "color": MAROON}])
    text(s, x + 0.25, y + 0.7, 3.5, 1.7, [{"t": ds, "size": 17}])

# =====================================================================
# Project Scope: in scope / out of scope
# =====================================================================
s = new_slide("Project Scope")
IN = ["Four roles: Farmer, Dealer, Transport Provider and Admin; admins verify dealers and transport providers",
      "Phone and password login; password reset by an SMS code",
      "Product list with shelf life; selling in kg, mon or ton",
      "Reach: upazila, district with chosen districts, or nationwide",
      "Open bidding with Buy Now, or own price with dealer offers",
      "Vehicle-specific transport offers, a dealer counter-offer, pickup and delivery codes",
      "Delivery failure → admin approval → emergency sale",
      "Cancellations, ratings, reports, live updates and notifications",
      "Admin panel: verification, cases, team, analytics, business",
      "Responsive website and an Android app"]
OUTS = ["Online payment and payment records",
        "SMS, e-mail or push for marketplace events",
        "Live weather forecasts (a season calendar is used)",
        "GPS live tracking of vehicles",
        "iPhone app and Google Play publishing",
        "Bangla interface (English in this version)",
        "Transport arranged outside the platform"]
bar(s, 0.6, 1.45, 7.55, 0.5, "✓  In Scope", NAVY)
rect(s, 0.6, 1.95, 7.55, 4.95, TINT)
text(s, 0.8, 2.08, 7.2, 4.8, [{"runs": [("▪  ", {"bold": True, "color": NAVY}), (t_, {})], "size": 15.5, "after": 5, "hang": 0.25} for t_ in IN])
bar(s, 8.4, 1.45, 4.33, 0.5, "✗  Out of Scope", MUTED)
rect(s, 8.4, 1.95, 4.33, 4.95, GRAY)
text(s, 8.6, 2.08, 4.0, 4.8, [{"runs": [("▪  ", {"bold": True, "color": MUTED}), (t_, {})], "size": 15.5, "after": 9, "hang": 0.25} for t_ in OUTS])

# =====================================================================
# Feasibility Study: 3 + 2 cards
# =====================================================================
s = new_slide("Feasibility Study")
FEAS = [("Technical Feasibility", "Highly feasible", "Mature, free tools: Next.js, Express, PostgreSQL with Prisma and Socket.IO. One background job every 5 seconds runs all the timed rules."),
        ("Economic Feasibility", "Highly feasible", "Free hosting plans (Vercel, Render, Neon, Cloudinary). SMS only for password reset. Income from market reports and sponsored offers."),
        ("Operational Feasibility", "Feasible", "Works in any browser and as an Android app. One dashboard per role; warnings guide users but never block them."),
        ("Schedule Feasibility", "Feasible", "Proposal accepted on 23 March 2026, mid-defense on 22 July and the report on 30 November, built in stages."),
        ("Legal Feasibility", "Feasible", "Open-source licences (MIT, Apache 2.0) and public location data. ID documents stay private; no payments are handled.")]
for i, (nm, lv, ds) in enumerate(FEAS):
    x = 0.6 + i * 4.07 if i < 3 else 2.63 + (i - 3) * 4.07
    y = 1.5 if i < 3 else 4.25
    rect(s, x, y, 3.92, 2.55, TINT)
    rect(s, x, y, 3.92, 0.08, NAVY)
    text(s, x + 0.2, y + 0.2, 3.6, 0.42, [{"t": nm, "size": 20, "bold": True, "color": NAVY}])
    text(s, x + 0.2, y + 0.64, 3.6, 0.32, [{"t": lv, "size": 15, "bold": True, "italic": True, "color": ORANGE}])
    text(s, x + 0.2, y + 1.0, 3.55, 1.5, [{"t": ds, "size": 15.5}])

# =====================================================================
# Project Planning: phases on a line + milestones
# =====================================================================
s = new_slide("Project Planning")
text(s, 0.6, 1.38, 12.1, 0.45, [{"size": 17, "runs": [("Methodology: ", {"bold": True, "color": NAVY}),
     ("incremental. Requirements and a prototype first, then built phase by phase, each part tested before the next.", {})]}])
PH = [("Planning", "Project plan and proposal"), ("Requirements", "Scenarios, use cases, activity diagrams"),
      ("Mid-defense", "Slides and feedback"), ("Design", "ER diagram and clickable prototype"),
      ("Marketplace", "Listings, bidding, offers and deals"), ("Transport", "Transport, delivery failure, admin office"),
      ("Deployment", "Live website and Android app"), ("Report", "Testing, diagrams and the report")]
MS = [("M1", "23 Mar 2026", "Proposal accepted"), ("M2", "12 Jul 2026", "Requirements done"), ("M3", "22 Jul 2026", "Mid-defense"),
      ("M4", "31 Aug 2026", "Design ready"), ("M5", "10 Oct 2026", "Listing to deal works"), ("M6", "10 Nov 2026", "Transport, failure, admin"),
      ("M7", "26 Nov 2026", "Online + Android app"), ("M8", "30 Nov 2026", "Report submitted")]
step = 12.1 / len(PH)
cx = [0.6 + step * (i + 0.5) for i in range(len(PH))]
hline(s, cx[0], 2.42, cx[-1])
for i, (hd, ds) in enumerate(PH):
    circle(s, cx[i] - 0.36, 2.06, 0.72, str(i + 1), fill=ORANGE if i == len(PH) - 1 else NAVY)
    text(s, cx[i] - step / 2, 2.9, step, 0.4, [{"t": hd, "size": 16, "bold": True, "color": NAVY, "align": "c"}])
    text(s, cx[i] - step / 2 + 0.05, 3.3, step - 0.1, 1.0, [{"t": ds, "size": 13.5, "color": MUTED, "align": "c"}])
text(s, 0.6, 4.5, 4, 0.4, [{"t": "Milestones", "size": 18, "bold": True, "color": NAVY}])
mw = (12.1 - 0.12 * 7) / 8
for i, (m, d, l) in enumerate(MS):
    x = 0.6 + i * (mw + 0.12)
    last = i == len(MS) - 1
    rect(s, x, 5.0, mw, 1.7, WHITE if last else TINT, MSO_SHAPE.ROUNDED_RECTANGLE, line=ORANGE if last else None)
    text(s, x + 0.05, 5.1, mw - 0.1, 1.5, [{"t": m, "size": 18, "bold": True, "color": ORANGE if last else NAVY, "align": "c", "after": 4},
                                           {"t": d, "size": 13, "bold": True, "align": "c", "after": 4},
                                           {"t": l, "size": 12.5, "color": MUTED, "align": "c"}])

# =====================================================================
# Project Scheduling: Gantt chart
# =====================================================================
diagram("gantt-chart.png", "Project Scheduling", DIAG, OLD, box=(0.6, 1.4, 12.73, 6.6),
        caption="Gantt chart, 23 March to 30 November 2026")

# =====================================================================
# Target users and elicitation
# =====================================================================
order.append(T[9])
s11 = T[10]
USERS = [("Farmer", "Small farmers to large agri-entrepreneurs. Lists produce and sells it by open bidding or at an own price."),
         ("Dealer", "Verified trader or wholesaler. Buys in bulk, books transport and gives the delivery code."),
         ("Transport Provider", "Verified owner of pickups, trucks or covered vans. Offers trips that fit the load."),
         ("Admin", "FreshNest staff led by a Super Admin. Verifies users and decides cases and delivery failures.")]
for i, (nm, ds) in enumerate(USERS):
    x = 2.45 + i * 2.63
    rect(s11, x, 2.0, 2.4, 3.7, TINT)
    rect(s11, x, 2.0, 2.4, 0.85, NAVY)
    text(s11, x, 2.0, 2.4, 0.85, [{"t": nm, "size": 20 if len(nm) > 10 else 22, "bold": True, "color": WHITE, "align": "c"}], anchor="m")
    text(s11, x + 0.12, 2.95, 2.17, 2.65, [{"t": ds, "size": 18, "align": "c"}], anchor="m")
order.append(s11)

s = new_slide("Tentative Elicitation Process")
EL = [("Supervisor Meetings", "Idea, scope and design choices discussed; \"farmer\" also covers large agri-entrepreneurs."),
      ("Scenario Analysis", "A harvest season for farmer, dealer and transport provider, and a day in the admin office."),
      ("Prototyping", "Clickable HTML dashboards for each role, reviewed page by page, then improved."),
      ("Domain Study", "Published studies on farm-to-retail markups and post-harvest loss [2], [3]."),
      ("Use-Case Analysis", "Listing, bidding, offers, transport, handover, delivery failure and verification as use cases.")]
cxs = [1.81 + i * 2.425 for i in range(5)]
hline(s, cxs[0], 2.75, cxs[-1])
for i, (hd, ds) in enumerate(EL):
    circle(s, cxs[i] - 0.5, 2.25, 1.0, str(i + 1), size=28)
    text(s, cxs[i] - 1.2, 3.5, 2.4, 0.45, [{"t": hd, "size": 18, "bold": True, "color": NAVY, "align": "c"}])
    text(s, cxs[i] - 1.12, 4.05, 2.24, 2.6, [{"t": ds, "size": 17, "align": "c"}])

# =====================================================================
# Functional Requirements: 40 rows on 5 slides
# =====================================================================
FR = [
    ("FR01", "Registration", "Farmers, dealers and transport providers register with name, mobile number, password, district and upazila; businesses add a business name.", "Farmer, Dealer, Transport Provider"),
    ("FR02", "Login and logout", "Log in with phone number and password; the session lasts seven days and ends with logout.", "All users"),
    ("FR03", "Password reset", "A forgotten password is reset with a one-time code sent by SMS through BulkSMSBD.", "All users"),
    ("FR04", "Profile management", "Users edit their profile and photo and change the password.", "All users"),
    ("FR05", "Account standing", "Each user sees their reviews and a private account standing with warnings and suspensions.", "All users"),
    ("FR06", "Document upload", "Dealers upload an NID and a trade licence; transport providers an NID and a driving licence. Farmers need none.", "Dealer, Transport Provider"),
    ("FR07", "Verification", "An admin approves, rejects or asks for a clearer document, with a reason. An unverified account cannot trade.", "Admin, Dealer, Transport Provider"),
    ("FR08", "Product selection", "The farmer picks the product from a list kept by admins; its shelf life drives the suggestions.", "Farmer"),
    ("FR09", "Create listing", "A farmer lists a product with quantity, price, harvest date and photos.", "Farmer"),
    ("FR10", "Units", "kg, mon or ton per listing; stored in kg and shown to everyone in the farmer's unit.", "Farmer, Dealer"),
    ("FR11", "Scope and deadline suggestion", "Reach and a safe deadline are suggested from shelf life and harvest date; bidding under 12 hours is refused.", "Farmer, System"),
    ("FR12", "Visibility", "Only dealers in scope see a listing: the upazila, the district with chosen districts, or the whole country. Nearest first.", "Dealer, System"),
    ("FR13", "Market filters", "Dealers filter by product, district and upazila; each option shows how many listings it has.", "Dealer"),
    ("FR14", "Selling mode", "For each listing the farmer chooses open bidding or an own price with dealer offers.", "Farmer"),
    ("FR15", "Open bidding", "Bids for the whole lot must beat the highest by the minimum increment; the leader cannot bid again; bidders stay anonymous.", "Dealer"),
    ("FR16", "Buy Now", "An optional Buy Now price ends bidding at once; if two dealers press it together, only one deal is made.", "Dealer"),
    ("FR17", "Close bidding and relist", "At the deadline the highest bid wins automatically; with no bids the farmer may relist once.", "System, Farmer"),
    ("FR18", "Own-price offers", "Dealers offer a quantity, price and reply time, one offer each; every accepted offer becomes a deal.", "Farmer, Dealer"),
    ("FR19", "Counter-offer to a dealer", "The farmer accepts, rejects or counters an offer once; the dealer answers the counter.", "Farmer, Dealer"),
    ("FR20", "Offer expiry", "An offer not answered within its reply time expires by itself.", "System"),
    ("FR21", "Cancel a deal", "Farmer or dealer cancels with a reason; before transport is booked it ends at once and the quantity goes back on sale.", "Farmer, Dealer"),
    ("FR22", "Cancellation requests", "After transport is booked, cancelling becomes a request an admin approves or rejects; one open request at a time.", "Farmer, Dealer, Admin"),
    ("FR23", "Vehicles", "Providers add vehicles with type, capacity, facility and registration paper; an admin approves each vehicle.", "Transport Provider, Admin"),
    ("FR24", "Find deals", "Providers find deals by pickup district and upazila; only deals their vehicles can carry are shown.", "Transport Provider"),
    ("FR25", "Transport offers", "One offer per provider per deal: a vehicle that is free at that time, with price, pickup and delivery time.", "Transport Provider"),
    ("FR26", "Transport offer window", "The dealer sets how long offers are taken (12 h by default, within the safe time) and can extend it once.", "Dealer, System"),
    ("FR27", "Season tag", "From the season calendar, a normal vehicle in the cool months is tagged cost-saving; the system warns, never blocks.", "Dealer, System"),
    ("FR28", "Choose or counter", "The dealer chooses an offer or sends one lower counter-price (2 hours to accept); booking creates the codes.", "Dealer, Transport Provider"),
    ("FR29", "Handover codes", "The driver enters the farmer's 4-digit pickup code and the dealer's delivery code; five wrong tries lock the code.", "Transport Provider, Farmer, Dealer"),
    ("FR30", "Delivery failure report", "A driver reports a stuck vehicle with reason, photo, produce condition and usable quantity; one open report per deal.", "Transport Provider"),
    ("FR31", "Failure decision", "An admin approves or rejects with a reason; a report waiting 30 minutes sends an urgent alert.", "Admin, System"),
    ("FR32", "Emergency sale", "The farmer sets duration and price drop; the sale widens from the vehicle's upazila to the district, then neighbours.", "Farmer, Dealer, System"),
    ("FR33", "Emergency deal", "The highest emergency bid becomes a new deal, carried by the same or a local vehicle; it starts by itself after 30 minutes.", "Dealer, System"),
    ("FR34", "Ratings and reviews", "After a completed deal, farmer and dealer rate each other (the farmer also the transport provider); one review each.", "Farmer, Dealer"),
    ("FR35", "Reports", "Users report a trading partner with a reason from a list, linked to the deal, with an optional comment and photo.", "All users"),
    ("FR36", "Warnings, suspensions and bans", "Admins warn or suspend, dismiss reports or hide fake reviews; only the Super Admin can lift a ban.", "Admin"),
    ("FR37", "Notifications and live updates", "In-app notifications in a bell menu (e.g. when outbid); open pages update without refreshing.", "All users"),
    ("FR38", "Admin team", "The Super Admin adds admins with permissions; a case is locked while one admin handles it; every action is logged.", "Admin"),
    ("FR39", "Products and settings", "Admins manage the product list, the season calendar and settings such as pickup limits.", "Admin"),
    ("FR40", "Analytics and business", "Upazila market analytics with CSV export, platform charts, company subscriptions and announcements.", "Admin"),
]
for k in range(5):
    s = new_slide(f"Functional Requirements ({k + 1}/5)")
    rows = [[{"t": i_, "bold": True}, n_, d_, u_] for i_, n_, d_, u_ in FR[k * 8:(k + 1) * 8]]
    table(s, 0.45, 1.35, [0.9, 2.5, 6.75, 2.25], ["ID", "Requirement", "Description", "Users"], rows, row_h=0.64, size=14)

# =====================================================================
# System Design: one complete diagram per slide
# =====================================================================
order.append(T[13])
diagram("use-case.png", "Use Case")
for f, nm in (("activity-farmer.png", "Farmer"), ("activity-dealer.png", "Dealer"),
              ("activity-transporter.png", "Transport Provider"), ("activity-admin.png", "Admin")):
    diagram(f, f"Activity Diagram: {nm}")
SEQ = [("seq-login", "Login"), ("seq-registration", "Registration"), ("seq-password-reset", "Password Reset"),
       ("seq-bidding", "Open Bidding"), ("seq-offer", "Fixed-Price Offer"), ("seq-transport", "Transport Booking"),
       ("seq-handover", "Pickup and Delivery"), ("seq-failure", "Delivery Failure")]
for key, nm in SEQ:
    parts = [m for m in MAN.values() if m["file"] == key + ".png" or m["file"].startswith(key + "-")]
    for m in sorted(parts, key=lambda m: m["file"]):
        diagram(m["file"], f"Sequence Diagram: {nm}" + (f" ({m['part']})" if m.get("part") else ""))
diagram("class-diagram.png", "Class Diagram")
diagram("er-diagram.png", "ER Diagram")

# =====================================================================
# Software Testing
# =====================================================================
order.append(T[19])
s = new_slide("Testing Features (1/2)")
CRIT = ["Listing visibility: upazila, district with chosen districts, or nationwide",
        "Open bidding: base price, increment, anonymous bidders, Buy Now, one winner",
        "Automatic close of bidding and relisting",
        "Own-price offers: reply time, minimum order, one counter, expiry",
        "Transport matching and booking, with no double booking",
        "Pickup and delivery codes with the wrong-try limit",
        "Delivery failure, admin decision and emergency sale",
        "Access control on every route; private files"]
bar(s, 0.6, 1.45, 12.13, 0.5, "Critical features (must never fail)", MAROON)
for i, c in enumerate(CRIT):
    x = 0.6 + (i % 2) * 6.12
    y = 2.1 + (i // 2) * 1.2
    rect(s, x, y, 5.95, 1.05, PINK, MSO_SHAPE.ROUNDED_RECTANGLE)
    circle(s, x + 0.22, y + 0.22, 0.6, str(i + 1), fill=MAROON, size=19)
    text(s, x + 1.05, y + 0.06, 4.75, 0.93, [{"t": c, "size": 17}], anchor="m")

s = new_slide("Testing Features (2/2)")
IMP = ["Dealer and transport provider registration and verification",
       "Deal cancellation, with admin approval after transport is booked",
       "Reviews, reports, warnings, suspensions and bans",
       "Notifications, such as when outbid or when a delivery fails",
       "Amounts shown in the farmer's unit (kg, mon or ton)",
       "Admin office: products, seasons, settings, team, case locks and the action log"]
bar(s, 0.6, 1.45, 12.13, 0.5, "Important features", NAVY)
for i, c in enumerate(IMP):
    y = 2.11 + i * 0.66
    circle(s, 0.7, y, 0.5, str(i + 1), size=16)
    text(s, 1.4, y - 0.06, 11.2, 0.62, [{"t": c, "size": 18}], anchor="m")
rect(s, 0.6, 6.15, 12.13, 0.7, GRAY)
text(s, 0.8, 6.15, 11.8, 0.7, [{"size": 15, "runs": [("Checked by hand: ", {"bold": True, "color": NAVY}),
     ("live updates and the look of each page.   ", {}), ("Not covered: ", {"bold": True, "color": NAVY}),
     ("analytics and CSV export, Cloudinary uploads, load testing.", {})]}], anchor="m")

s = new_slide("Testing Strategies (1/2)")
STRAT = [("Unit testing", "Vitest", "20 unit tests of the business rules: visibility, vehicle fit, seasons, codes and units"),
         ("API (integration) testing", "Vitest, real PostgreSQL", "61 test cases call the real Express API with real session cookies, role by role"),
         ("API collection", "Postman + Newman", "42 requests in 7 folders follow one deal from listing to review; 119 assertions"),
         ("End-to-end testing", "Selenium WebDriver (Chrome)", "7 flows: login, listing, bid, Buy Now, transport offer, verification, phone layout"),
         ("Timed and concurrent rules", "Vitest", "Deadline moved into the past so the real 5-second job acts; two Buy Now presses at once give one deal"),
         ("Security", "Vitest, Postman", "Wrong role, missing permission, suspended or banned user, private files"),
         ("Static and manual checks", "TypeScript, browser", "Type check of backend and frontend; every page at desktop and phone width")]
table(s, 0.6, 1.45, [2.6, 3.1, 6.43], ["Level", "Tool", "What is tested"],
      [[{"t": a, "bold": True, "color": NAVY}, b, c] for a, b, c in STRAT], row_h=0.64, size=15)
text(s, 0.6, 6.66, 12.13, 0.35, [{"t": "Final run on 29 November 2026: 81 Vitest cases, 119 Postman assertions and 7 Selenium flows, all passed; 79% backend line coverage.",
                                  "size": 14, "italic": True, "color": MUTED}])

s = new_slide("Testing Strategies (2/2)")
PASS = ["Every test case gives the expected status code and response",
        "The database holds the expected state after each step",
        "Timed rules act on time: bidding close, offer expiry, emergency widening",
        "Each route and private file opens only for the allowed roles"]
FAIL = ["Any crash, wrong status code or wrong data in the database",
        "Two deals from one lot, or one vehicle booked twice at the same time",
        "A wrong pickup or delivery code is accepted",
        "A user reaches a page, route or file their role does not allow"]
for i, (hd, items, fill, tint) in enumerate((("Pass criteria", PASS, GREEN, MINT), ("Fail criteria", FAIL, MAROON, PINK))):
    x = 0.6 + i * 6.12
    rect(s, x, 1.5, 5.95, 4.6, tint)
    rect(s, x, 1.5, 5.95, 0.6, fill)
    text(s, x + 0.15, 1.5, 5.65, 0.6, [{"t": hd, "size": 21, "bold": True, "color": WHITE}], anchor="m")
    text(s, x + 0.25, 2.35, 5.5, 3.6, [{"runs": [("▪  ", {"bold": True, "color": fill}), (t_, {})], "size": 19, "after": 12, "hang": 0.28} for t_ in items])

TC = [("TC-05", "Listing visibility (FR12)", "A Bogura listing that adds Joypurhat; dealers in Joypurhat and Dhaka open it",
       "Joypurhat dealer sees it; Dhaka dealer cannot see or open it", "Shown in Joypurhat; 404 for Dhaka"),
      ("TC-08", "Buy Now (FR16)", "Two dealers press Buy Now at the same moment", "Only one deal; the other press is refused", "200 and 409"),
      ("TC-09", "Bidding close (FR17)", "The deadline passes with bids, and on a lot with no bids",
       "Highest bid wins; no bids gives NO_SALE and one relist", "Tk 20.5 bid won; relist once"),
      ("TC-21", "Double booking (FR25)", "A booked truck is offered for an overlapping time", "The offer is refused", "400 returned"),
      ("TC-23", "Pickup code (FR29)", "Wrong codes, then the right one; a locked code",
       "Wrong tries counted; only the driver; an admin resets a locked code", "200; reset works"),
      ("TC-30", "Emergency sale (FR32)", "An emergency sale before and after admin approval",
       "Not before approval; widens upazila → district → neighbours", "Refused, then 3 tiers"),
      ("TC-35", "Private files", "Other users open ID documents and failure photos",
       "Only the owner, the deal's people and admins can open them", "404 for others")]
CAP = "Selected from the 40 system test cases in the report (TC-01 to TC-40); all passed."
for k, (a, b) in enumerate(((0, 4), (4, 7))):
    s = new_slide(f"System Testing ({k + 1}/4)")
    rows = [[{"t": r_[0], "bold": True}, r_[1], r_[2], r_[3], r_[4], {"t": "PASS", "bold": True, "color": GREEN}] for r_ in TC[a:b]]
    table(s, 0.4, 1.38, [0.9, 1.85, 2.7, 2.85, 3.0, 1.0], ["ID", "Scenario", "Input", "Expected output", "Actual output", "Result"],
          rows, row_h=1.05, size=14)
    yb = 1.38 + 0.5 + 1.05 * (b - a)
    text(s, 0.4, yb + 0.12, 12.3, 0.32, [{"t": CAP, "size": 14, "italic": True, "color": MUTED}])
    if k == 1:
        rect(s, 0.4, yb + 0.65, 12.3, 0.95, GRAY)
        text(s, 0.6, yb + 0.65, 11.9, 0.95, [{"size": 15, "runs": [("Defect found and fixed: ", {"bold": True, "color": MAROON}),
             ("the transport offer window stayed open 18 h instead of 12 h, because a database default was shifted by the time zone. "
              "It is now set in code, and TC-17 checks it.", {})]}], anchor="m")
two_shots("System Testing (3/4)", "test-vitest.jpg", "test-coverage.jpg", "Vitest: unit and API tests, all passing", "Code coverage (V8): 79% of backend lines")
two_shots("System Testing (4/4)", "test-newman.jpg", "test-selenium.jpg", "Newman: 42 requests, 119 assertions, 0 failures", "Selenium end-to-end tests in Chrome")

# =====================================================================
# Project Sample: screens from the live system
# =====================================================================
SAMPLES = [("landing.jpg", "Home page", "login.jpg", "Login"),
           ("register.jpg", "Registration (dealer selected)", "farmer-home.jpg", "Farmer home"),
           ("farmer-create.jpg", "Create a listing", "farmer-sales.jpg", "My Sales"),
           ("farmer-deal.jpg", "Deal with the pickup code", "farmer-profile.jpg", "Profile, reviews and account standing"),
           ("dealer-home.jpg", "Dealer home", "dealer-market.jpg", "Marketplace and an offer"),
           ("dealer-listing.jpg", "Bidding on a listing", "dealer-purchases.jpg", "My Purchases: transport offer window"),
           ("dealer-transport-offers.jpg", "Choosing a transport offer", "transporter-home.jpg", "Transport provider home"),
           ("transporter-deals.jpg", "Find deals", "transporter-trips.jpg", "My trips: pickup code"),
           ("transporter-trips-road.jpg", "On the road: delivery code and failure report", "transporter-vehicles.jpg", "My vehicles"),
           ("admin-overview.jpg", "Admin overview", "admin-verification.jpg", "Verification"),
           ("admin-failures.jpg", "Delivery failures", "admin-cases.jpg", "Cases (reports)"),
           ("admin-users.jpg", "Users", "admin-business.jpg", "Business"),
           ("admin-products.jpg", "Products and seasons", "admin-team.jpg", "Admin team and settings")]
N = len(SAMPLES) + 1
for i, (a, ca, b, cb) in enumerate(SAMPLES):
    two_shots(f"Project Sample ({i + 1}/{N})", a, b, ca, cb)
s = new_slide(f"Project Sample ({N}/{N})")
for i, (f, cap) in enumerate((("phone-farmer-home.jpg", "Farmer home"), ("phone-dealer-market.jpg", "Dealer market"))):
    h = 5.0
    w = h * 591 / 1280
    x = 0.93 + i * 3.19
    picture(s, os.path.join(SHOT, f), x + (2.5 - w) / 2, 1.35, w, h)
    text(s, x - 0.33, 6.41, 3.15, 0.35, [{"t": cap, "size": 15, "italic": True, "color": MUTED, "align": "c"}])
rect(s, 7.25, 2.3, 5.45, 3.0, TINT)
rect(s, 7.25, 2.3, 0.08, 3.0, NAVY)
text(s, 7.55, 2.45, 5.0, 0.45, [{"t": "Android app", "size": 21, "bold": True, "color": NAVY}])
text(s, 7.55, 3.0, 5.0, 2.2, [{"t": "The Android app opens the live website inside Capacitor, so every update reaches it at once. "
                                    "On phones the layout becomes one column with a slide-in menu. The APK is built by GitHub Actions.",
                               "size": 17.5}])

# =====================================================================
# References, thank you, questions
# =====================================================================
REFS = [
    "The Business Standard, \"Labour Force Survey 2022: Stats for thought.\" tbsnews.net",
    "The Business Standard, \"Middlemen push green chilli prices up 116%, onion prices 87%: CPD.\" tbsnews.net",
    "The Daily Star, \"Tk 3,442cr annual loss for fruit, vegetable wastage: Study.\" thedailystar.net",
    "Vercel, \"Next.js Documentation.\" nextjs.org/docs",
    "Meta Open Source, \"React Documentation.\" react.dev",
    "OpenJS Foundation, \"Express Documentation.\" expressjs.com",
    "The PostgreSQL Global Development Group, \"PostgreSQL Documentation.\" postgresql.org/docs",
    "Prisma, \"Prisma ORM Documentation.\" prisma.io/docs",
    "Socket.IO, \"Socket.IO Documentation, Version 4.\" socket.io/docs/v4",
    "M. Jones, J. Bradley and N. Sakimura, \"JSON Web Token (JWT),\" RFC 7519, IETF, May 2015.",
    "Cloudinary, \"Cloudinary Documentation.\" cloudinary.com/documentation",
    "Ionic, \"Capacitor Documentation.\" capacitorjs.com/docs",
    "Vercel, \"Vercel Documentation.\" vercel.com/docs",
    "Render, \"Render Documentation.\" render.com/docs",
    "Neon, \"Neon Documentation.\" neon.com/docs",
    "BulkSMSBD, \"BulkSMSBD SMS Gateway.\" bulksmsbd.net",
    "nuhil, \"bangladesh-geocode,\" GitHub repository. github.com/nuhil/bangladesh-geocode",
    "GitHub, \"GitHub Actions Documentation.\" docs.github.com/en/actions",
    ("FreshNest, \"Live website.\" ", "https://freshnest-bd.vercel.app"),
    ("FreshNest, \"Source code,\" GitHub repository. ", "https://github.com/RiyanKhalashi/FrestNest")]


def ref_runs(n):
    r = REFS[n]
    runs = [(f"[{n + 1}]\t", {"bold": True, "color": NAVY})]
    if isinstance(r, tuple):  # text + clickable link
        runs += [(r[0], {}), (r[1], {"color": NAVY, "link": r[1]})]
    else:
        runs.append((r, {}))
    return runs


for k, (a, b) in enumerate([(0, 10), (10, len(REFS))]):
    s = new_slide(f"References ({k + 1}/2)")
    text(s, 0.85, 1.5, 11.9, 5.4, [{"size": 17, "after": 9, "hang": 0.55, "runs": ref_runs(n)} for n in range(a, b)])
order += [T[25], T[26]]

# =====================================================================
# order slides, drop unused template slides
# =====================================================================
sldIdLst = prs.slides._sldIdLst
by_id = {int(el.get("id")): el for el in sldIdLst}
keep = [by_id[s.slide_id] for s in order]
for el in list(sldIdLst):
    sldIdLst.remove(el)
    if el not in keep:
        prs.part.drop_rel(el.get(qn("r:id")))
for el in keep:
    sldIdLst.append(el)
prs.save(OUT)
print(OUT, len(order), "slides")
