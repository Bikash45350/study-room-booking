from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle,
    KeepTogether, Flowable
)
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from pathlib import Path


OUT = Path("output/pdf/StudySpace_MIS_EBusiness_Report.pdf")
OUT.parent.mkdir(parents=True, exist_ok=True)

NAVY = HexColor("#123A63")
BLUE = HexColor("#2563A5")
TEAL = HexColor("#0F766E")
MINT = HexColor("#DDF4EF")
PALE = HexColor("#EEF5FB")
INK = HexColor("#172B3A")
MUTED = HexColor("#5D6B78")
LINE = HexColor("#C9D8E5")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    name="ReportTitle", parent=styles["Title"], fontName="Helvetica-Bold",
    fontSize=24, leading=30, alignment=TA_CENTER, textColor=NAVY, spaceAfter=8,
))
styles.add(ParagraphStyle(
    name="Chapter", parent=styles["Heading1"], fontName="Helvetica-Bold",
    fontSize=16, leading=20, textColor=NAVY, spaceBefore=0, spaceAfter=13,
))
styles.add(ParagraphStyle(
    name="Section", parent=styles["Heading2"], fontName="Helvetica-Bold",
    fontSize=12.5, leading=16, textColor=TEAL, spaceBefore=8, spaceAfter=7,
))
styles.add(ParagraphStyle(
    name="BodyReport", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=10.1, leading=15.2, alignment=TA_JUSTIFY, textColor=INK,
    spaceAfter=8,
))
styles.add(ParagraphStyle(
    name="BulletReport", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=10, leading=14.5, leftIndent=16, firstLineIndent=-10,
    textColor=INK, spaceAfter=4,
))
styles.add(ParagraphStyle(
    name="Small", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=8.5, leading=11, textColor=MUTED,
))
styles.add(ParagraphStyle(
    name="TOC", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=10.2, leading=17, textColor=INK,
))
styles.add(ParagraphStyle(
    name="Caption", parent=styles["BodyText"], fontName="Helvetica-Oblique",
    fontSize=8.5, leading=11, alignment=TA_CENTER, textColor=MUTED, spaceBefore=5,
))


def p(text, style="BodyReport"):
    return Paragraph(text, styles[style])


def bullet(text):
    return p(f"&bull; {text}", "BulletReport")


def chapter(title):
    return p(title, "Chapter")


def section(title):
    return p(title, "Section")


def cover(c, doc):
    width, height = letter
    c.saveState()
    c.setFillColor(HexColor("#F7FBFF"))
    c.rect(0, 0, width, height, fill=1, stroke=0)
    c.setFillColor(NAVY)
    c.rect(0, height - 16, width, 16, fill=1, stroke=0)
    # A compact original emblem: book, pin and study-room arc.
    cx, cy = width / 2, height - 166
    c.setStrokeColor(NAVY); c.setLineWidth(2.5)
    c.circle(cx, cy, 50, stroke=1, fill=0)
    c.setFillColor(BLUE)
    c.roundRect(cx - 27, cy - 10, 54, 22, 3, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setLineWidth(1.1); c.line(cx, cy - 7, cx, cy + 8)
    c.setStrokeColor(TEAL); c.setLineWidth(5)
    c.line(cx - 31, cy - 35, cx + 31, cy - 35)
    c.setFillColor(TEAL); c.circle(cx, cy + 31, 8, fill=1, stroke=0)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 24); c.drawCentredString(cx, height - 250, "Ed-Mark College")
    c.setFont("Helvetica", 14); c.drawCentredString(cx, height - 274, "Affiliated to TU")
    c.setStrokeColor(BLUE); c.setLineWidth(1.3)
    c.line(172, height - 303, 440, height - 303)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 20); c.drawCentredString(cx, height - 354, "Lab Report of MIS & E-Business")
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 28); c.drawCentredString(cx, height - 405, "StudySpace")
    c.setFillColor(INK)
    c.setFont("Helvetica", 15); c.drawCentredString(cx, height - 430, "Study Room Booking System")
    c.setStrokeColor(LINE); c.setLineWidth(0.8)
    c.line(72, 245, width - 72, 245)
    c.setFillColor(INK); c.setFont("Helvetica-Bold", 12)
    c.drawString(102, 218, "Submitted By:")
    c.drawString(366, 218, "Submitted To:")
    c.setFont("Helvetica", 11)
    c.drawString(102, 187, "Name: Himansi Shrestha")
    c.drawString(366, 187, "Name: Kritish Dhungel")
    c.drawString(102, 161, "Roll No: 11")
    c.drawString(366, 161, "Signature: ______________")
    c.drawString(102, 135, "Semester: 5th")
    c.setFont("Helvetica-Bold", 14)
    c.drawCentredString(cx, 78, "Department of Bachelor in Computer Application (BCA)")
    c.setFont("Helvetica", 8.5); c.setFillColor(MUTED)
    c.drawCentredString(cx, 52, "Project report prepared for the StudySpace application")
    c.restoreState()


def later_pages(c, doc):
    c.saveState()
    width, height = letter
    c.setStrokeColor(LINE); c.setLineWidth(.6)
    c.line(56, height - 42, width - 56, height - 42)
    c.setFillColor(NAVY); c.setFont("Helvetica-Bold", 8.5)
    c.drawString(56, height - 32, "STUDYSPACE - STUDY ROOM BOOKING SYSTEM")
    c.setFillColor(MUTED); c.setFont("Helvetica", 8)
    c.drawRightString(width - 56, height - 32, "MIS & E-Business Lab Report")
    c.line(56, 39, width - 56, 39)
    c.drawString(56, 26, "Ed-Mark College | BCA")
    c.drawRightString(width - 56, 26, f"Page {doc.page - 1}")
    c.restoreState()


class ArchitectureDiagram(Flowable):
    def __init__(self, width=470, height=210):
        Flowable.__init__(self); self.width = width; self.height = height
    def draw(self):
        c = self.canv
        boxes = [
            (0, 118, 130, 52, "Students", "Search, book, pay"),
            (0, 28, 130, 52, "Administrators", "Manage rooms & approvals"),
            (170, 73, 135, 58, "React Front End", "Vite, TypeScript, Tailwind"),
            (345, 73, 125, 58, "Express API", "JWT, validation, routes"),
            (345, 0, 125, 40, "MongoDB", "Users, rooms, bookings"),
        ]
        c.setStrokeColor(LINE); c.setLineWidth(1.5)
        for x, y, w, h, title, sub in boxes:
            c.setFillColor(PALE if title not in ("Express API", "MongoDB") else MINT)
            c.roundRect(x, y, w, h, 8, fill=1, stroke=1)
            c.setFillColor(NAVY); c.setFont("Helvetica-Bold", 10)
            c.drawCentredString(x+w/2, y+h-20, title)
            c.setFillColor(MUTED); c.setFont("Helvetica", 7.6)
            c.drawCentredString(x+w/2, y+15, sub)
        c.setStrokeColor(BLUE); c.setLineWidth(2)
        def arrow(x1,y1,x2,y2):
            c.line(x1,y1,x2,y2); c.setFillColor(BLUE)
            c.circle(x2,y2,2.5,fill=1,stroke=0); c.setStrokeColor(BLUE)
        arrow(130,144,170,104); arrow(130,54,170,100); arrow(305,102,345,102); arrow(407,73,407,40)
        c.setFillColor(MUTED); c.setFont("Helvetica", 7)
        c.drawString(144, 149, "HTTPS")
        c.drawString(315, 109, "REST / JSON")
        c.drawString(415, 50, "Mongoose")


class UiMockup(Flowable):
    def __init__(self, kind, caption, width=470, height=205):
        Flowable.__init__(self); self.kind=kind; self.caption=caption; self.width=width; self.height=height
    def draw(self):
        c=self.canv; w=self.width; h=self.height
        c.setFillColor(colors.white); c.setStrokeColor(LINE); c.setLineWidth(1)
        c.roundRect(0,0,w,h,9,fill=1,stroke=1)
        c.setFillColor(NAVY); c.roundRect(0,h-28,w,28,9,fill=1,stroke=0); c.rect(0,h-28,w,10,fill=1,stroke=0)
        c.setFillColor(colors.white); c.setFont("Helvetica-Bold",9); c.drawString(15,h-18,"StudySpace")
        c.setFont("Helvetica",7.5); c.drawRightString(w-15,h-18,"Study Rooms     Log in     Sign up")
        if self.kind=="home":
            c.setFillColor(PALE); c.roundRect(14,82,w-28,76,6,fill=1,stroke=0)
            c.setFillColor(NAVY); c.setFont("Helvetica-Bold",17); c.drawCentredString(w/2,132,"Your best work starts with the right study space.")
            c.setFillColor(MUTED); c.setFont("Helvetica",8); c.drawCentredString(w/2,115,"Discover quiet pods, collaborative rooms, computer labs and presentation spaces.")
            c.setFillColor(colors.white); c.roundRect(90,93,210,17,4,fill=1,stroke=0); c.setFillColor(MUTED); c.drawString(99,99,"Search by building, room or purpose...")
            c.setFillColor(TEAL); c.roundRect(308,93,73,17,4,fill=1,stroke=0); c.setFillColor(colors.white); c.setFont("Helvetica-Bold",7.5); c.drawCentredString(344,99,"Find a room")
            self._cards(c, [("Find the right space","Filter by building, capacity, type and amenities."),("Choose your time","Select the start and end time that works."),("Get confirmation","Administrators review each booking request.")])
        elif self.kind=="booking":
            c.setFillColor(NAVY); c.setFont("Helvetica-Bold",14); c.drawString(18,157,"Reserve a study room")
            labels=[("Room","Quiet Pod - Library, Floor 2"),("Date","Monday, 14 September 2026"),("Start / End","10:00 AM  -  12:00 PM"),("Attendees","2 students")]
            y=133
            for a,b in labels:
                c.setFillColor(MUTED); c.setFont("Helvetica-Bold",7.4); c.drawString(20,y,a)
                c.setFillColor(PALE); c.roundRect(104,y-5,248,16,3,fill=1,stroke=0)
                c.setFillColor(INK); c.setFont("Helvetica",7.4); c.drawString(112,y,b); y-=25
            c.setFillColor(MINT); c.roundRect(370,86,80,58,6,fill=1,stroke=0)
            c.setFillColor(TEAL); c.setFont("Helvetica-Bold",8); c.drawCentredString(410,126,"Booking total")
            c.setFont("Helvetica-Bold",14); c.drawCentredString(410,108,"Rs. 400")
            c.setFillColor(TEAL); c.roundRect(365,58,88,18,4,fill=1,stroke=0); c.setFillColor(colors.white); c.setFont("Helvetica-Bold",7.5); c.drawCentredString(409,64,"Request booking")
            c.setFillColor(MUTED); c.setFont("Helvetica",7.5); c.drawString(20,47,"Availability is checked before the request is saved.")
        else:
            c.setFillColor(NAVY); c.setFont("Helvetica-Bold",14); c.drawString(18,157,"Administrator dashboard")
            cards=[("Rooms","12"),("Pending bookings","5"),("Students","94"),("Revenue","Rs. 18,400")]
            x=17
            for label,value in cards:
                c.setFillColor(PALE); c.roundRect(x,112,99,32,5,fill=1,stroke=0)
                c.setFillColor(MUTED); c.setFont("Helvetica",6.8); c.drawString(x+8,132,label)
                c.setFillColor(NAVY); c.setFont("Helvetica-Bold",12); c.drawString(x+8,118,value); x+=110
            c.setFillColor(INK); c.setFont("Helvetica-Bold",9); c.drawString(18,91,"Recent booking requests")
            rows=[("Aarav K.","Group Room A","Pending"),("Nisha S.","Quiet Pod 4","Confirmed"),("Suman R.","Computer Lab","Pending")]
            y=72
            for a,b,status in rows:
                c.setFillColor(colors.white); c.setStrokeColor(LINE); c.roundRect(18,y-4,434,16,2,fill=1,stroke=1)
                c.setFillColor(INK); c.setFont("Helvetica",7.2); c.drawString(27,y+1,a); c.drawString(137,y+1,b)
                c.setFillColor(TEAL if status=="Confirmed" else BLUE); c.setFont("Helvetica-Bold",7.2); c.drawRightString(440,y+1,status); y-=21
    def _cards(self,c,items):
        x=18
        for title,sub in items:
            c.setFillColor(colors.white); c.setStrokeColor(LINE); c.roundRect(x,18,138,48,6,fill=1,stroke=1)
            c.setFillColor(TEAL); c.setFont("Helvetica-Bold",8.3); c.drawString(x+10,51,title)
            c.setFillColor(MUTED); c.setFont("Helvetica",6.6)
            for j,line in enumerate([sub[:29],sub[29:]]): c.drawString(x+10,38-j*9,line)
            x+=157


def add_screen(story, kind, label, note):
    story.extend([UiMockup(kind,label), p(f"Figure {label}: {note}", "Caption"), Spacer(1,9)])


story=[]
story += [Spacer(1, 1), PageBreak()]

# Acknowledgement
story += [p("ACKNOWLEDGEMENT", "ReportTitle"), Spacer(1, 16)]
story.append(p("I would like to express my sincere gratitude to my respected teacher, Mr. Kritish Dhungel, for his guidance, encouragement and support throughout the MIS & E-Business course. His explanations and suggestions helped me connect management information system concepts with the practical development of the StudySpace project."))
story.append(p("I am also thankful to the Department of Bachelor in Computer Application, Ed-Mark College, for the learning environment and resources that made it possible to plan, design and document this study room booking application. This report presents the business need, technical design, security approach and working interfaces of the project."))
story.append(Spacer(1, 20)); story.append(p("Himansi Shrestha", "Small")); story += [PageBreak()]

# TOC
story += [p("TABLE OF CONTENTS", "ReportTitle"), Spacer(1, 10)]
toc = [
    ("ACKNOWLEDGEMENT", "i"), ("CHAPTER 1: INTRODUCTION", "1"), ("1.1 Introduction to E-Business", "1"),
    ("1.2 Management Information System", "1"), ("1.3 Introduction to StudySpace", "2"),
    ("CHAPTER 2: PLANNING", "3"), ("2.1 Project Objectives", "3"), ("2.2 Planning Process", "3"), ("2.3 Feasibility Analysis", "4"),
    ("CHAPTER 3: NETWORK & SYSTEM INFRASTRUCTURE", "5"), ("3.1 System Architecture", "5"), ("3.2 Data and API Flow", "6"),
    ("CHAPTER 4: PROCESS OF BUILDING WEBSITE", "7"), ("4.1 Development Process", "7"),
    ("CHAPTER 5: PAYMENT GATEWAY", "9"), ("5.1 eSewa and Cash Payment", "9"),
    ("CHAPTER 6: HANDLING SECURITY ISSUES", "10"), ("6.1 Security Controls", "10"),
    ("CHAPTER 7: SCREEN CAPTURES", "11"), ("REFERENCES", "14"),
]
for name,num in toc:
    dots='.' * max(3, int((67-len(name))/1.55))
    story.append(p(f"{name} {dots} {num}", "TOC"))
story += [PageBreak()]

# Ch 1
story += [chapter("CHAPTER 1: INTRODUCTION"), section("1.1 Introduction to E-Business")]
story.append(p("E-business is the use of internet-based technology to support business activities, communication and service delivery. It includes more than online selling: users can search for services, reserve resources, receive digital notifications, make payments and access information from any connected device. A well-designed e-business service reduces manual work and gives both customers and managers timely information."))
story.append(p("For educational institutions, digital services can improve the use of limited campus facilities. Study rooms are shared resources, and a manual register or informal messaging process makes it difficult to know availability, prevent clashes and review usage. A web-based booking system gives students a clearer experience while providing administrators with a record of activity."))
story += [section("1.2 Management Information System")]
story.append(p("A Management Information System (MIS) collects operational data, processes it and presents useful information for planning and control. In StudySpace, room profiles, booking requests, reservation statuses and payment details are stored as structured records. These records support decisions such as which rooms are most used, when demand is highest and which requests still require approval."))
tbl=Table([[p("MIS element","Small"),p("StudySpace implementation","Small")],[p("Input","Small"),p("Student profiles, room information, times, attendees, purpose and payment choice","Small")],[p("Processing","Small"),p("Availability checks, validation, price calculation, booking status changes and scheduled maintenance","Small")],[p("Output","Small"),p("Booking confirmations, room schedules, personal booking history and administrator statistics","Small")],[p("Feedback","Small"),p("Cancellation reasons, room availability updates and dashboard measures for improvement","Small")]], colWidths=[1.35*inch,5.3*inch])
tbl.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),NAVY),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.35,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("BACKGROUND",(0,1),(-1,-1),colors.white),("LEFTPADDING",(0,0),(-1,-1),7),("RIGHTPADDING",(0,0),(-1,-1),7),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
story += [tbl, Spacer(1,10), section("1.3 Introduction to StudySpace")]
story.append(p("StudySpace is a full-stack study room reservation application. Students can discover study rooms, filter them by building, type, capacity, price and amenities, see room rules and schedules, then request a time-based booking. Administrators manage rooms, review requests and use dashboard summaries to oversee demand, usage hours and revenue."))
story.append(p("The application supports individual rooms, group rooms, computer labs and presentation spaces. Its rules ensure that a room cannot receive overlapping pending or confirmed reservations and that a student cannot hold conflicting reservations in another room."))
story += [PageBreak()]

# Ch 2
story += [chapter("CHAPTER 2: PLANNING"), section("2.1 Project Objectives")]
for text in ["Provide a simple online method for students to find and reserve suitable study spaces.", "Reduce manual scheduling errors by checking room and student booking conflicts automatically.", "Give administrators one place to manage room details, images, availability and reservation requests.", "Produce useful operational information through student and administrator dashboards.", "Support clear payment, email notification and cancellation workflows."]:
    story.append(bullet(text))
story += [section("2.2 Planning Process")]
steps=[("Identify the need", "Students need to know whether a suitable study space is free without checking several registers or messages."),("Define users and roles", "The system distinguishes students who request bookings from administrators who manage rooms and approve requests."),("Design booking rules", "Rules cover future dates, valid start/end times, a maximum six-hour reservation, capacity and overlapping slots."),("Choose the solution", "A MERN-style web architecture was selected because it supports responsive pages, REST APIs and flexible document storage."),("Test and improve", "Validation, availability checks, status handling and email notifications are reviewed during development.")]
for i,(a,b) in enumerate(steps,1): story.append(p(f"<b>{i}. {a}:</b> {b}"))
story += [section("2.3 Feasibility Analysis")]
feas=Table([[p("Area","Small"),p("Assessment","Small")],[p("Technical","Small"),p("The project uses commonly available web technologies: React, TypeScript, Node.js, Express and MongoDB. The browser-based interface works across modern devices.","Small")],[p("Operational","Small"),p("The workflow matches normal campus practice: students submit requests, and administrators confirm or cancel them. Search, status badges and dashboards reduce training needs.","Small")],[p("Economic","Small"),p("Open-source development tools reduce software costs. Better room utilisation and fewer manual conflicts can save staff time.","Small")],[p("Schedule","Small"),p("The modular design separates authentication, rooms, bookings, dashboards and payments, allowing features to be delivered and tested progressively.","Small")]], colWidths=[1.2*inch,5.45*inch])
feas.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),TEAL),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.35,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),7),("RIGHTPADDING",(0,0),(-1,-1),7),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
story += [feas, PageBreak()]

# Ch 3
story += [chapter("CHAPTER 3: NETWORK & SYSTEM INFRASTRUCTURE"), section("3.1 System Architecture")]
story.append(p("StudySpace follows a client-server architecture. The React front end provides the pages used by students and administrators. It communicates with an Express API through REST endpoints. The API applies authentication, validation and booking rules, while MongoDB stores the persistent data. This separation makes the system easier to maintain and allows the interface and server to evolve independently."))
story += [Spacer(1,8), ArchitectureDiagram(), p("Figure 1: Logical architecture of the StudySpace application.", "Caption"), Spacer(1,8)]
story += [section("3.2 Data and API Flow")]
story.append(p("When a student submits a booking request, the front end sends the selected room, time, attendees, purpose and payment method to the booking API. The server verifies the JWT identity, validates the request, checks room capacity and searches for overlapping pending or confirmed bookings. If all checks pass, a pending booking is saved and administrators can later confirm or cancel it."))
story.append(p("The server exposes separate route groups for authentication, rooms, bookings, dashboards and payments. A scheduled background task marks finished confirmed bookings as completed and cancels expired pending requests. This keeps status information meaningful without requiring manual updates for every past reservation."))
story += [PageBreak()]

# Ch 4
story += [chapter("CHAPTER 4: PROCESS OF BUILDING WEBSITE"), section("4.1 Development Process")]
story.append(p("The StudySpace website was developed as a modern full-stack application. React 19, TypeScript, Vite and Tailwind CSS are used for the client interface. The back end uses Node.js, Express 5 and TypeScript. MongoDB with Mongoose stores users, rooms and bookings. The following process was followed:"))
devsteps=["Set up the front end and back end projects with TypeScript configuration and development scripts.","Create data models for users, study rooms, OTP tokens and bookings. Add indexes for room-time searches and student booking history.","Build REST APIs for registration, login, profiles, rooms, availability, bookings, dashboards and payments.","Create public pages for the landing page, room listing, room detail, login and registration, then protected pages for booking history and profiles.","Create administrative pages for room creation/editing, booking review and dashboard statistics.","Add form validation with Zod and server-side validation with express-validator.","Add room-image upload handling, email notifications and scheduled booking-status maintenance.","Build and type-check the front end before deployment or demonstration."]
for i,x in enumerate(devsteps,1): story.append(p(f"<b>{i}.</b> {x}"))
story += [section("4.2 Main Functional Modules")]
modules=Table([[p("Module","Small"),p("Key responsibility","Small")],[p("Authentication","Small"),p("Registration, login, JWT session, email verification, password reset and profile updates.","Small")],[p("Room management","Small"),p("Room records, images, availability, amenities, operating hours, rules and administrator ownership.","Small")],[p("Booking management","Small"),p("Availability lookup, booking creation, conflict prevention, price total, status and cancellation.","Small")],[p("Dashboards","Small"),p("Student booking statistics and administrator measures for rooms, bookings, students, usage and revenue.","Small")],[p("Payments & notifications","Small"),p("Cash/eSewa payment choices, payment status, transaction references and new-booking email alerts.","Small")]], colWidths=[1.55*inch,5.1*inch])
modules.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),NAVY),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.35,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),7),("RIGHTPADDING",(0,0),(-1,-1),7),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
story += [modules, PageBreak()]

# Ch 5
story += [chapter("CHAPTER 5: PAYMENT GATEWAY"), section("5.1 eSewa and Cash Payment")]
story.append(p("A payment gateway enables an online service to pass payment-related information securely between the customer, payment provider and merchant system. In StudySpace, a booking stores the selected payment method, payment status and an optional transaction identifier. This creates a traceable link between a reservation and its payment outcome."))
story.append(p("The project supports eSewa as an online payment option alongside cash payment (COD). For an eSewa payment, the application prepares the payment request and records the resulting status as paid, pending or failed. Cash payment keeps the status pending until it is handled according to the organisation's process. The booking workflow therefore works for both digital and offline collection methods."))
story += [section("5.2 Payment Controls")]
for x in ["The total is calculated from the room's hourly price and the requested duration.","Payment method and status use controlled values to avoid inconsistent records.","A transaction identifier can be stored for gateway payments and used in later reconciliation.","Payment information remains associated with the booking record, making reservation history easier to review."]:
    story.append(bullet(x))
story += [PageBreak()]

# Ch 6
story += [chapter("CHAPTER 6: HANDLING SECURITY ISSUES"), section("6.1 Security Controls")]
story.append(p("StudySpace protects user and administrator functions with several layers of security. Authentication uses email and password credentials. Passwords are hashed with bcrypt before storage, and successful login returns a JSON Web Token (JWT). Protected API routes require a valid token and role-sensitive actions such as room management and administrative booking review are limited to administrators."))
controls=Table([[p("Risk area","Small"),p("Control used in the project","Small")],[p("Unauthorised access","Small"),p("JWT authentication and middleware protect private routes. User roles restrict administrator-only functions.","Small")],[p("Password exposure","Small"),p("bcrypt hashing is used before passwords are stored. Password-reset and email-verification flows use one-time password tokens.","Small")],[p("Invalid input","Small"),p("React forms use Zod and the API uses express-validator plus Mongoose model constraints.","Small")],[p("Booking conflicts","Small"),p("The server verifies capacity, valid duration, future time and overlapping reservations before saving a booking.","Small")],[p("File uploads","Small"),p("Multer limits file size and number of uploads; only supported JPG, PNG and WebP image formats are accepted.","Small")],[p("Cross-origin requests","Small"),p("CORS is configured to allow the approved client URL while supporting credentialed requests.","Small")]], colWidths=[1.6*inch,5.05*inch])
controls.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),TEAL),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.35,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),7),("RIGHTPADDING",(0,0),(-1,-1),7),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
story += [controls, Spacer(1,12), section("6.2 Operational Safeguards")]
story.append(p("The project also protects day-to-day operations through its business rules. A booking must start in the future, end after it starts, stay within six hours and fit the room capacity. Students can cancel their own pending requests, while administrators can confirm or cancel requests for rooms they manage. These constraints improve data quality and help prevent misuse of shared facilities."))
story += [PageBreak()]

# Screens
story += [chapter("CHAPTER 7: SCREEN CAPTURES"), section("7.1 Home Screen")]
story.append(p("The home screen introduces the service and guides a visitor from search to time selection and administrator confirmation. The following interface illustration is based on the StudySpace front-end layout."))
add_screen(story,"home","2","StudySpace landing page with search and reservation flow overview.")
story += [section("7.2 Booking Request")]
story.append(p("After choosing a room, a student selects the date and times, attendee count, purpose and payment method. The system calculates the booking amount and checks slot availability before saving the request."))
add_screen(story,"booking","3","Example booking form showing the time selection and calculated total.")
story += [PageBreak(), section("7.3 Administrator Dashboard")]
story.append(p("The administrator dashboard gives a quick view of rooms, pending bookings, students and revenue. Recent requests support timely approval or cancellation decisions."))
add_screen(story,"admin","4","Administrator dashboard with summary cards and booking status list.")
story += [section("7.4 Additional Interfaces")]
more=Table([[p("Interface","Small"),p("Purpose","Small")],[p("Registration and login","Small"),p("Create a student account, sign in and begin a protected session.","Small")],[p("Room listing and detail","Small"),p("Browse rooms and view images, capacity, amenities, schedules, rules and availability.","Small")],[p("My bookings","Small"),p("Review personal booking history, filter records and cancel eligible pending requests.","Small")],[p("Admin rooms","Small"),p("Create, edit, activate/deactivate or remove rooms, including room image management.","Small")],[p("Admin bookings","Small"),p("Review booking details, change eligible statuses and monitor reservation activity.","Small")]], colWidths=[1.65*inch,5.0*inch])
more.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),NAVY),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.35,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),7),("RIGHTPADDING",(0,0),(-1,-1),7),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
story += [more, Spacer(1,14), section("Conclusion")]
story.append(p("StudySpace demonstrates how MIS and e-business concepts can be applied to a campus service. It turns room reservation data into useful information for students and administrators, reduces scheduling conflicts through automated rules, and provides a scalable foundation for better study-space management."))
story += [PageBreak()]

# References
story += [p("REFERENCES", "ReportTitle"), Spacer(1,12)]
refs=["StudySpace project source code and project README, reviewed September 2026.","MongoDB. MongoDB documentation. https://www.mongodb.com/docs/", "Express.js. Express documentation. https://expressjs.com/", "React. React documentation. https://react.dev/", "Node.js. Node.js documentation. https://nodejs.org/docs/"]
for i,r in enumerate(refs,1): story.append(p(f"{i}. {r}"))
story.append(Spacer(1,25)); story.append(p("End of Report", "Caption"))

doc = SimpleDocTemplate(str(OUT), pagesize=letter, rightMargin=56, leftMargin=56, topMargin=58, bottomMargin=52, title="StudySpace MIS & E-Business Report", author="Himansi Shrestha")
doc.build(story, onFirstPage=cover, onLaterPages=later_pages)
print(OUT)
