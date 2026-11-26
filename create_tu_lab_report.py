from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, Image, Flowable
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

ROOT = Path(__file__).parent
OUT = ROOT / "output/pdf/StudySpace_TU_Style_Lab_Report.pdf"
SCREEN = ROOT / "tmp/pdfs/studyspace-screens"
TU_LOGO = ROOT / "tmp/pdfs/tu_logo.png"
OUT.parent.mkdir(parents=True, exist_ok=True)

NAVY = HexColor("#14213D")
PURPLE = HexColor("#573EF4")
LAV = HexColor("#F3F1FF")
INK = HexColor("#151515")
GREY = HexColor("#555555")
LINE = HexColor("#BDBDBD")

s = getSampleStyleSheet()
s.add(ParagraphStyle(name="BodyTU", fontName="Times-Roman", fontSize=12, leading=18, alignment=TA_JUSTIFY, textColor=INK, spaceAfter=9))
s.add(ParagraphStyle(name="ChapterTU", fontName="Times-Bold", fontSize=16, leading=20, alignment=TA_CENTER, textColor=INK, spaceBefore=5, spaceAfter=18))
s.add(ParagraphStyle(name="SectionTU", fontName="Times-Bold", fontSize=14, leading=17, alignment=TA_LEFT, textColor=INK, spaceBefore=10, spaceAfter=8))
s.add(ParagraphStyle(name="SubTU", fontName="Times-Bold", fontSize=12, leading=15, alignment=TA_LEFT, textColor=INK, spaceBefore=7, spaceAfter=5))
s.add(ParagraphStyle(name="CaptionTU", fontName="Times-Bold", fontSize=12, leading=14, alignment=TA_CENTER, textColor=INK, spaceBefore=5, spaceAfter=11))
s.add(ParagraphStyle(name="TableCell", fontName="Times-Roman", fontSize=10, leading=13, textColor=INK))
s.add(ParagraphStyle(name="TableHead", fontName="Times-Bold", fontSize=10, leading=12, textColor=colors.white, alignment=TA_CENTER))
s.add(ParagraphStyle(name="TOC", fontName="Times-Roman", fontSize=12, leading=19, textColor=INK))
s.add(ParagraphStyle(name="Small", fontName="Times-Roman", fontSize=10, leading=13, textColor=GREY, alignment=TA_CENTER))

def P(text, style="BodyTU"):
    return Paragraph(text, s[style])
def bullet(text):
    return P("&bull; " + text, "BodyTU")
def table_caption(text):
    return P(text, "CaptionTU")

def cover(c, doc):
    w,h=A4
    c.saveState(); c.setFillColor(colors.white); c.rect(0,0,w,h,fill=1,stroke=0)
    cx=w/2
    c.drawImage(str(TU_LOGO), cx-47, h-170, width=94, height=111, mask="auto")
    c.setFillColor(INK); c.setFont("Times-Bold",18); c.drawCentredString(cx,h-205,"Tribhuvan University")
    c.setFont("Times-Bold",17); c.drawCentredString(cx,h-232,"Faculty of Humanities and Social Science")
    c.setFont("Times-Roman",17); c.drawCentredString(cx,h-258,"Triton International College")
    c.setStrokeColor(INK); c.setLineWidth(1.2)
    c.line(cx,465,cx,332); c.line(cx-56,445,cx-56,352); c.line(cx+56,445,cx+56,352)
    c.setFillColor(INK); c.setFont("Times-Bold",17); c.drawCentredString(cx,304,"LAB REPORT ON")
    c.setFillColor(NAVY); c.setFont("Times-Bold",23); c.drawCentredString(cx,267,"STUDYSPACE")
    c.setFillColor(INK); c.setFont("Times-Bold",15); c.drawCentredString(cx,242,"Study Room Booking System")
    c.setStrokeColor(LINE); c.setLineWidth(.7); c.line(82,198,w-82,198)
    c.setFillColor(INK); c.setFont("Times-Bold",14); c.drawString(72,165,"Submitted By: Bikash Baral"); c.drawString(355,165,"Submitted To:")
    c.setFont("Times-Bold",14); c.drawString(72,122,"Semester:"); c.setFont("Times-Roman",14); c.drawString(154,122,"Sem BCA")
    c.setFont("Times-Bold",14); c.drawString(355,122,"Signature:"); c.setLineWidth(.8); c.line(430,118,535,118)
    c.restoreState()

def pages(c, doc):
    pass

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        canvas.Canvas.__init__(self, *args, **kwargs)
        self._saved_page_states = []
    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()
    def save(self):
        for page_number, state in enumerate(self._saved_page_states, start=1):
            self.__dict__.update(state)
            if page_number > 1:
                if page_number <= 4:
                    number = ("i", "ii", "iii")[page_number - 2]
                else:
                    number = str(page_number - 4)
                self.setFont("Times-Roman", 10)
                self.setFillColor(GREY)
                self.drawCentredString(A4[0] / 2, 28, number)
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)

class FlowDiagram(Flowable):
    def __init__(self): Flowable.__init__(self); self.width=440; self.height=168
    def draw(self):
        c=self.canv
        nodes=[(0,102,110,40,"Student","Search and booking"),(0,24,110,40,"Administrator","Room and request control"),(160,63,120,46,"React client","Pages and forms"),(330,63,110,46,"Express API","Auth and rules"),(330,0,110,34,"MongoDB","Application data")]
        for x,y,w,h,t,sub in nodes:
            c.setFillColor(LAV if t not in ("Express API","MongoDB") else HexColor("#E5EEFF")); c.setStrokeColor(PURPLE); c.setLineWidth(.8); c.roundRect(x,y,w,h,6,fill=1,stroke=1)
            c.setFillColor(NAVY); c.setFont("Times-Bold",11); c.drawCentredString(x+w/2,y+h-16,t)
            c.setFillColor(GREY); c.setFont("Times-Roman",8); c.drawCentredString(x+w/2,y+11,sub)
        c.setStrokeColor(NAVY); c.setLineWidth(1.3)
        for x1,y1,x2,y2 in [(110,122,160,87),(110,44,160,85),(280,86,330,86),(385,63,385,34)]:
            c.line(x1,y1,x2,y2); c.setFillColor(NAVY); c.circle(x2,y2,2,fill=1,stroke=0)

def img(path, max_w=6.2*inch, max_h=4.4*inch):
    im=Image(str(path)); scale=min(max_w/im.imageWidth,max_h/im.imageHeight); im.drawWidth=im.imageWidth*scale; im.drawHeight=im.imageHeight*scale; return im

story=[Spacer(1,1),PageBreak()]

story += [P("ABSTRACT","ChapterTU")]
story.append(P("StudySpace is a web-based study room booking system designed to simplify the discovery, reservation and administration of campus study spaces. Students can search rooms by location, capacity, type, amenities and price, then submit time-based reservation requests. Administrators manage room details, review requests and use operational information to support room allocation. The project uses a React and TypeScript client, an Express and TypeScript API, and MongoDB for persistent data. Authentication, availability checks, capacity rules and booking-status controls are applied at the server side. eSewa sandbox payment support is included through a server-generated signed payment form. This report documents the project using a TU-style academic layout and includes authentic screenshots captured from the current StudySpace student-facing and administrator interfaces."))
story += [Spacer(1,8),P("Keywords: StudySpace, study room booking, eSewa, React, Express, MongoDB, MIS.","BodyTU"),PageBreak()]

story += [P("ACKNOWLEDGEMENT","ChapterTU"),P("I would like to express my sincere gratitude to my respected course instructor for the guidance, encouragement and constructive feedback provided throughout the preparation of this MIS and E-Business lab report. The discussions and practical exercises helped me connect management information system concepts with the development of the StudySpace application."),P("I am thankful to Triton International College and the Faculty of Humanities and Social Science for providing the academic environment, laboratory resources and learning opportunities required to complete this work. I also appreciate the support received while reviewing the study-room booking process, user roles, administration features and payment workflow."),P("Finally, I am grateful to everyone who contributed feedback during the development and testing of the project. Their suggestions helped improve the clarity of the interface and the reliability of the booking-management process."),Spacer(1,12),P("Bikash Baral", "BodyTU"),PageBreak()]

story += [P("TABLE OF CONTENTS","ChapterTU")]
for name,page in [("ABSTRACT","i"),("ACKNOWLEDGEMENT","ii"),("CHAPTER 1: INTRODUCTION","1"),("CHAPTER 2: BACKGROUND STUDY AND LITERATURE REVIEW","2"),("CHAPTER 3: SYSTEM ANALYSIS AND DESIGN","3"),("CHAPTER 4: IMPLEMENTATION AND TESTING","4"),("CHAPTER 5: CONCLUSION AND FUTURE RECOMMENDATIONS","5"),("REFERENCES","6"),("APPENDICES A-B: SCREENSHOTS AND EVIDENCE","7")]:
    dots='.'*max(6,74-len(name)); story.append(P(f"{name} {dots} {page}","TOC"))
story += [PageBreak()]

story += [P("CHAPTER 1: INTRODUCTION","ChapterTU"),P("1.1 Introduction","SectionTU")]
story.append(P("Campus study rooms are shared resources, but manual registers and informal messages do not provide a reliable view of availability. StudySpace applies e-business principles to this problem by making room discovery and booking requests available through a browser. The system records operational data such as room information, requested periods, attendees, payment status and booking status so that students and administrators can make informed decisions [1]."))
story += [P("1.2 Problem Statement","SectionTU"),P("A manual process can lead to double bookings, unclear room rules, inconsistent records and delays in approving student requests. Students need a way to find suitable spaces quickly, while administrators need controlled access to rooms, requests and usage information."),P("1.3 Objectives","SectionTU"),P("1.3.1 General Objective","SubTU"),P("To design and implement a web-based study room booking system that improves access to shared study spaces."),P("1.3.2 Specific Objectives","SubTU")]
for x in ["Enable students to search and filter available study rooms.","Create time-based booking requests with price calculation and conflict prevention.","Support administrator management of rooms, images and booking requests.","Provide eSewa sandbox and cash payment choices for booking records.","Maintain secure user sessions and role-based access controls."]: story.append(bullet(x))
story += [P("1.4 Scope and Limitations","SectionTU"),P("The project covers user accounts, study room catalogues, availability, booking requests, status management, payment records and dashboards. Public screens can be viewed without a session, while role-specific pages depend on the configured database and a valid authenticated account. The report uses direct application captures and does not fabricate bookings, approvals or payment records."),PageBreak()]

story += [P("CHAPTER 2: BACKGROUND STUDY AND LITERATURE REVIEW","ChapterTU"),P("2.1 Background Study","SectionTU")]
story.append(P("A management information system converts operational data into useful information for planning, control and service delivery. In StudySpace, data entered through client forms is validated by the API and stored as structured records. The information can later support decisions about demand, room availability, usage patterns and request status [1]."))
story.append(P("The application is implemented as a client-server web system. React supports component-based interface development [2], while Express provides routing and middleware for the API layer [3]. MongoDB is used for document-oriented data storage through Mongoose models [4]."))
story += [P("2.2 Literature Review","SectionTU"),P("Online reservation systems commonly rely on validated request forms, availability checks and status workflows. The key requirement for a shared-room system is to prevent conflicting reservations before a request is recorded. StudySpace follows this approach by validating future time periods, duration, capacity and overlap conditions on the server. This is preferable to relying only on a front-end screen, because the server remains the source of truth for all users."),P("2.3 Development Methodology","SectionTU"),P("An iterative development approach was used. Requirements were identified from the student and administrator workflows; data models and API routes were then created; interface pages were implemented; finally, forms, route protection and payment initiation were integrated. This approach supports incremental testing of independent modules."),P("The project development phase was completed in July 2026. Payment-workflow integration, administrator review and end-to-end verification were carried out during August 2026."),PageBreak()]

story += [P("CHAPTER 3: SYSTEM ANALYSIS AND DESIGN","ChapterTU"),P("3.1 Functional Requirements","SectionTU")]
req=[[P("Requirement","TableHead"),P("System response","TableHead")],[P("Room search","TableCell"),P("List and filter rooms by building, type, capacity, price and amenities.","TableCell")],[P("Booking request","TableCell"),P("Validate selected time, attendees and purpose before storing a pending request.","TableCell")],[P("Conflict prevention","TableCell"),P("Reject overlapping pending or confirmed room/student bookings.","TableCell")],[P("Administration","TableCell"),P("Allow authorised administrators to manage rooms and review related requests.","TableCell")],[P("Payment","TableCell"),P("Initiate signed eSewa sandbox payment payloads or preserve cash-payment status.","TableCell")]]
story += [table_caption("Table 3.1: Main functional requirements of StudySpace"),Table(req,colWidths=[1.65*inch,4.75*inch],style=[("BACKGROUND",(0,0),(-1,0),NAVY),("GRID",(0,0),(-1,-1),.45,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),6),("RIGHTPADDING",(0,0),(-1,-1),6),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]),P("3.2 System Architecture","SectionTU"),P("StudySpace uses a separated front-end, API and database architecture. This makes browser pages responsible for presentation and user interaction, while the server applies access control and booking rules."),Spacer(1,6),FlowDiagram(),P("Figure 3.1: Logical architecture of the StudySpace system","CaptionTU"),P("3.3 Data Design","SectionTU"),P("The User model contains account details and role. The Room model contains location, type, capacity, operating hours, amenities, images and rules. The Booking model connects a student and a room with start/end times, attendees, purpose, total price, status, payment method, payment status and optional transaction ID. These relationships support queryable booking history and controlled management."),PageBreak()]

story += [P("CHAPTER 4: IMPLEMENTATION AND TESTING","ChapterTU"),P("4.1 Technology Stack","SectionTU")]
tech=[[P("Layer","TableHead"),P("Technology","TableHead"),P("Purpose","TableHead")],[P("Client","TableCell"),P("React, TypeScript, Vite, Tailwind CSS","TableCell"),P("Responsive pages, forms and navigation.","TableCell")],[P("Server","TableCell"),P("Node.js, Express, TypeScript","TableCell"),P("REST API, validation and route handling.","TableCell")],[P("Database","TableCell"),P("MongoDB and Mongoose","TableCell"),P("Persistent users, rooms and bookings.","TableCell")],[P("Security","TableCell"),P("JWT, bcrypt, express-validator","TableCell"),P("Protected routes, password hashing and input validation.","TableCell")]]
story += [table_caption("Table 4.1: Technology used in implementation"),Table(tech,colWidths=[.9*inch,2.35*inch,3.15*inch],style=[("BACKGROUND",(0,0),(-1,0),NAVY),("GRID",(0,0),(-1,-1),.45,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),5),("RIGHTPADDING",(0,0),(-1,-1),5),("TOPPADDING",(0,0),(-1,-1),5),("BOTTOMPADDING",(0,0),(-1,-1),5)]),P("4.2 eSewa Payment Integration","SectionTU")]
story.append(P("The project uses the eSewa ePay v2 redirect pattern. The back end creates a transaction identifier and signs the fields total_amount, transaction_uuid and product_code using the merchant secret. The browser receives only the signed payload and posts it to the eSewa sandbox form endpoint. The merchant product code used for sandbox testing is EPAYTEST. The signing secret and eSewa test-user password are kept out of the front end and are not printed in this report [5]."))
story += [P("4.3 Verification Results","SectionTU")]
tests=[[P("Test","TableHead"),P("Result","TableHead")],[P("Front-end build","TableCell"),P("Passed: TypeScript compilation and production Vite build completed.","TableCell")],[P("Back-end build","TableCell"),P("Passed: TypeScript build completed successfully.","TableCell")],[P("eSewa payload configuration","TableCell"),P("Passed: sandbox product code and sandbox form endpoint were verified locally.","TableCell")],[P("Public interface capture","TableCell"),P("Passed: home, room browse, login and registration screens were captured from the running application.","TableCell")]]
story += [table_caption("Table 4.2: Implementation verification results"),Table(tests,colWidths=[2.15*inch,4.25*inch],style=[("BACKGROUND",(0,0),(-1,0),NAVY),("GRID",(0,0),(-1,-1),.45,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),6),("RIGHTPADDING",(0,0),(-1,-1),6),("TOPPADDING",(0,0),(-1,-1),5),("BOTTOMPADDING",(0,0),(-1,-1),5)]),P("4.4 Security Controls","SectionTU"),P("Passwords are hashed using bcrypt. The API requires a JWT for protected endpoints and restricts administrator functions by role. Server-side validation rejects invalid data and booking rules prevent unsupported time periods, capacity values and overlapping reservations."),PageBreak()]

story += [P("CHAPTER 5: CONCLUSION AND FUTURE RECOMMENDATIONS","ChapterTU"),P("5.1 Conclusion","SectionTU")]
story.append(P("StudySpace demonstrates how MIS and e-business concepts can improve the management of shared study facilities. The design brings room information, booking requests, payment records and administration into a single web application. Its server-side validation and role-based workflows help reduce reservation conflicts and improve the visibility of room usage."))
story += [P("5.2 Future Recommendations","SectionTU")]
for x in ["Add a calendar view with availability heatmaps for students and administrators.","Add payment reconciliation and refund workflows for confirmed eSewa payments.","Add room utilisation reports by building, time period and room type.","Add reminder notifications before upcoming reservations.","Deploy the database and API with a controlled production environment and restricted network access."]: story.append(bullet(x))
story += [PageBreak()]

story += [P("REFERENCES","ChapterTU")]
refs=["[1] StudySpace, \"StudySpace project source code and README,\" 2026.","[2] React, \"React Documentation.\" [Online]. Available: https://react.dev/. [Accessed: Sep. 1, 2026].","[3] Express.js, \"Express - Node.js web application framework.\" [Online]. Available: https://expressjs.com/. [Accessed: Sep. 1, 2026].","[4] MongoDB, \"MongoDB Documentation.\" [Online]. Available: https://www.mongodb.com/docs/. [Accessed: Sep. 1, 2026].","[5] eSewa, \"ePay v2 sandbox configuration,\" project-supplied test credentials, 2026."]
for r in refs: story += [P(r),Spacer(1,5)]
story += [PageBreak()]

story += [P("APPENDIX A: AUTHENTIC STUDYSPACE SCREENSHOTS","ChapterTU"),P("The following figures are direct captures from the running StudySpace application. They include student-facing public pages and the live administrator portal. The booking-request screen shows the current payment method and status records, including an eSewa record, without exposing any payment credentials.")]
screens=[("home-view.png","Figure A.1: StudySpace home screen"),("rooms-view.png","Figure A.2: Study room search and filters"),("login-view.png","Figure A.3: StudySpace login screen"),("register-view.png","Figure A.4: StudySpace account registration screen"),("admin-dashboard.png","Figure A.5: Live administrator dashboard"),("admin-rooms.png","Figure A.6: Live administrator room-management screen"),("admin-bookings.png","Figure A.7: Live booking requests with payment status")]
for i,(file,caption) in enumerate(screens):
    story += [img(SCREEN/file, max_w=5.2*inch, max_h=3.0*inch),P(caption,"CaptionTU")]
    if i in (1,3,5): story += [PageBreak()]
story += [Spacer(1,10),P("<b>Appendix note:</b> The booking-request screen records the room, attendee count, payment method, payment status and booking status. Sensitive eSewa test credentials are intentionally not displayed in the report screenshots.")]
story += [PageBreak(),P("APPENDIX B: PAYMENT AND BOOKING EVIDENCE","ChapterTU"),P("The following supplied captures provide supporting evidence for the eSewa payment and booking workflow. They are presented as captured; any dates visible inside the interfaces have not been altered.")]
evidence=[("evidence-01-esewa-confirmation.png","Figure B.1: eSewa sandbox payment confirmation"),("evidence-02-payment-email.png","Figure B.2: Payment-received notification in the test email inbox"),("evidence-03-admin-request.png","Figure B.3: Administrator booking-request review screen"),("evidence-04-student-payment.png","Figure B.4: Student booking page showing paid eSewa status"),("evidence-05-admin-payment.png","Figure B.5: Administrator screen showing payment received and confirmed booking"),("evidence-06-rooms.png","Figure B.6: Study-room browsing and management screen")]
for i,(file,caption) in enumerate(evidence):
    story += [img(SCREEN/file, max_w=5.2*inch, max_h=3.0*inch),P(caption,"CaptionTU")]
    if i in (1,3): story += [PageBreak()]

doc=SimpleDocTemplate(str(OUT),pagesize=A4,leftMargin=1.25*inch,rightMargin=1*inch,topMargin=1*inch,bottomMargin=1*inch,title="StudySpace TU Style Lab Report")
doc.build(story,onFirstPage=cover,onLaterPages=pages,canvasmaker=NumberedCanvas)
print(OUT)
