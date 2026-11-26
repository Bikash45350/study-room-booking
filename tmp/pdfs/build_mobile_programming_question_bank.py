from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle

OUT = "output/pdf/CACS351_Mobile_Programming_Question_Bank_2021-2026.pdf"
NAVY = colors.HexColor("#163A5F")
BLUE = colors.HexColor("#2E75B6")
PALE = colors.HexColor("#EAF2F8")
TEXT = colors.HexColor("#202B35")
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=23, leading=29, alignment=TA_CENTER, textColor=NAVY, spaceAfter=8))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontName="Helvetica", fontSize=11, leading=16, alignment=TA_CENTER, textColor=TEXT))
styles.add(ParagraphStyle(name="Unit", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=16, leading=21, textColor=colors.white, backColor=NAVY, borderPadding=(7,9,6), spaceBefore=9, spaceAfter=11))
styles.add(ParagraphStyle(name="Topic", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=12, leading=15, textColor=BLUE, spaceBefore=8, spaceAfter=5))
styles.add(ParagraphStyle(name="Question", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.25, leading=13.1, textColor=TEXT, spaceAfter=7))
styles.add(ParagraphStyle(name="Note", parent=styles["BodyText"], fontName="Helvetica-Oblique", fontSize=8.5, leading=12, textColor=colors.HexColor("#5C6770"), spaceAfter=7))
styles.add(ParagraphStyle(name="Cell", parent=styles["BodyText"], fontName="Helvetica", fontSize=8.25, leading=10, textColor=TEXT))

def P(text, style="Question"): return Paragraph(text, styles[style])
def q(year, no, text): return P(f"<b>{year} - Q{no}:</b> {text}")

def count_table(rows):
    cells = [[Paragraph(f"<b>{c}</b>" if ri == 0 else str(c), styles["Cell"]) for c in row] for ri, row in enumerate(rows)]
    t = Table(cells, colWidths=[100*mm, 35*mm, 35*mm], repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),PALE),("TEXTCOLOR",(0,0),(-1,0),NAVY),("GRID",(0,0),(-1,-1),0.35,colors.HexColor("#AAB7C4")),("VALIGN",(0,0),(-1,-1),"MIDDLE"),("LEFTPADDING",(0,0),(-1,-1),5),("RIGHTPADDING",(0,0),(-1,-1),5),("TOPPADDING",(0,0),(-1,-1),4),("BOTTOMPADDING",(0,0),(-1,-1),4)]))
    return t

def footer(canvas, doc):
    canvas.saveState(); canvas.setStrokeColor(colors.HexColor("#CCD6E0")); canvas.line(doc.leftMargin,13*mm,A4[0]-doc.rightMargin,13*mm)
    canvas.setFont("Helvetica",8); canvas.setFillColor(colors.HexColor("#687785")); canvas.drawString(doc.leftMargin,8.8*mm,"CACS351 - Mobile Programming | Question Bank"); canvas.drawRightString(A4[0]-doc.rightMargin,8.8*mm,f"Page {doc.page}"); canvas.restoreState()

story = [Spacer(1,35*mm),P("CACS351","CoverTitle"),P("Mobile Programming","CoverTitle"),Spacer(1,5*mm),P("Chapter-wise Past Question Bank","CoverSub"),P("2021 to 2025","CoverSub"),Spacer(1,15*mm),P("A compact, question-only version of the supplied past papers. Questions are arranged by the relevant syllabus unit. Parts of mixed questions remain clearly labelled so their original context is not lost.","Note"),Spacer(1,10*mm),P("Prepared for BCA, Semester VI","CoverSub"),PageBreak()]

story += [P("Unit 1: Introduction to Mobile and Mobile Programming","Unit"),P("Mobile Devices, Platforms and Development Approaches","Topic"),
q("2021","2","What do you mean by mobile device? List and explain any four popular programming languages used for developing mobile applications."),
q("2022","2","What are different mobile application development approaches? Explain in detail."),
q("2023","2","What is a smart mobile device? Explain different platforms used in mobile devices."),
q("2024","2(b)","Explain different categories of mobile devices. [Part of Q2: 1+4]"),
q("2025","2","What is a mobile device? Explain different features of a mobile device. [1+4]")]

story += [P("Unit 2: Introduction to Android Programming","Unit"),P("Android Architecture, Runtime and Project Setup","Topic"),
q("2021","4","Explain Android architecture briefly with a suitable diagram."),
q("2022","3(a)","Draw the hierarchical directory structure of an Android application."),
q("2022","4(a)","How to create AVDs?"),
q("2023","3","What is Surface Manager Library? How is DVM different from ART?"),
q("2023","11(a)","What does an Android APK file contain? [Part of Q11]"),
q("2024","2(a)","What is Android? [Part of Q2: 1+4]"),
q("2024","3","Explain Android architecture with a suitable diagram. [5]")]

story += [P("Unit 3: Designing the User Interface","Unit"),P("Layouts, Widgets, Resources and Event Handling","Topic"),
q("2021","3","What is an event? How many ways are there to handle an event in Android programming?"),
q("2021","8(a)","How do you find a view element in your program? [Part of Q8]"),
q("2022","3(b)","How can you use string and string array in Android? Explain. [Part of Q3]"),
q("2022","4(b)","How to use Spinner in Android? Explain with a suitable example. [Part of Q4]"),
q("2023","4","What are important attributes used in AbsoluteLayout? Develop a simple calculator application with two input fields for numbers and two buttons for multiplication and division, and display the result in a TextView using AbsoluteLayout."),
q("2024","4","What is the difference between android:layout_gravity and android:gravity in LinearLayout? Create an Android application that converts distance entered in kilometers into meters using TableLayout. [1+4]"),
q("2025","3","List and explain any five widgets used in Android programming. [5]"),
q("2025","4","Differentiate RelativeLayout and ConstraintLayout with a suitable example. [5]"),
q("2025","5","Develop an Android application to calculate the perimeter of a rectangle using LinearLayout. [5]")]

story += [P("Unit 4: Android Activity","Unit"),P("Activities, Intents and Passing Data","Topic"),
q("2021","11","Develop an Android application to input your name, age, gender and other personal information. Pass and display this information in another activity."),
q("2023","9 (part)","In the GridView application, display the selected application site in another activity when the GridView item is clicked. [Also tests Unit 6]"),
q("2024","5(b)","Write Java code only to send data from one activity to another activity using implicit intent. [Part of Q5: 1+4]"),
q("2025","10(b)","Develop an Android application to pass the name and age of a customer from one activity to another. [6 marks; part of Q10]")]

story += [P("Unit 5: UI Fragments, Menus and Dialogs","Unit"),P("Fragments and Dialogs","Topic"),
q("2021","5","Why is Fragment needed in an Android application? How can a Fragment be added to an Activity?"),
q("2021","8(b)","Which dialog boxes can you use in your Android application? [Part of Q8]"),
q("2021","10","Develop an Android application to calculate simple interest using a customized dialog box."),
q("2022","5","What are the uses of Fragments? How are Fragments different from Activity?"),
q("2022","6","Develop an Android application to display an Alert Dialog box."),
q("2022","9 (part)","Display selected student details in a Fragment when a ListView item is selected. [Integrated with Unit 6]"),
q("2023","5","What is the difference between Activity and Fragment? Develop an Android application to input length, width and height of a rectangular box in one Fragment, pass the values to a second Fragment, calculate the volume and display the result in a TextView."),
q("2023","6","What is Toast? Develop an Android application to create an Alert Dialog to input any number, calculate its factorial and display the result in Toast."),
q("2024","5(a)","Why is Fragment needed in Android? [Part of Q5: 1+4]"),
q("2024","9 (part)","Display selected student details (image, roll, name and college) in a Custom Dialog when a ListView item is selected. [Integrated with Unit 6]"),
q("2025","6","Develop an Android application to create two Fragments and display them in an Activity. [5]"),
P("Menus","Topic"),
q("2023","11(b)","Develop an Android application with a Context Menu containing Red, Yellow, Green, Black and Blue, and change the layout background color according to the selected menu item. [Part of Q11]"),
q("2024","6","What is a menu? Develop an Android application to create a Popup Menu having menu items Edit, Copy, Paste, Redo and Undo. [1+4]"),
q("2025","7","Explain the process of creating an Options Menu in an Android app with a suitable program. [5]")]

story += [P("Unit 6: ListView, GridView and RecyclerView","Unit"),P("Collection Views, Adapters and Item Clicks","Topic"),
q("2021","7","How is ListView different from RecyclerView? Explain with an example."),
q("2022","7","Develop an Android application to display 8 programming languages in ListView."),
q("2022","9","Develop an Android application to display a list of students (student_name) in ListView and display the student details (roll, name and address) in a Fragment when a ListView item is selected. [Also tests Unit 5]"),
q("2023","9","What is the difference between ArrayAdapter and CursorAdapter? Develop an Android application to display application names with logos (YouTube, Facebook, Twitter, TikTok, Snapchat, Telegram, etc.) in GridView and display their site in another Activity when a GridView item is clicked. [Also tests Unit 4]"),
q("2024","7(b)","Develop an Android application to display 10 different fruit images in GridView with two columns. [Part of Q7: 1+4]"),
q("2024","9","Develop an Android application to display a list of students (Student_name) in ListView and display student details (student image, roll, name and college) in a Custom Dialog when a ListView item is selected. [Also tests Unit 5]"),
q("2024","10 (part)","Display customer details in ListView for customers whose deposit amount is greater than 5000 after retrieving them from the remote Bank database. [Integrated with Unit 7]"),
q("2025","9(a)","List and explain any three features of RecyclerView. [3 marks]"),
q("2025","9(b)","Develop an Android application to display any five programming languages in GridView. [7 marks]")]

story += [P("Unit 7: Advanced Android Concepts","Unit"),P("SQLite, API, JSON, Remote Server, Maps and Publishing","Topic"),
q("2021","9","Given an SQLite database named \"College\" with a table Student (Roll Integer, Name Text, Address Text), develop an Android application to connect to the database, insert five student records and display the student information."),
q("2022","10","Develop an Android application to demonstrate retrieval of content from a remote server."),
q("2022","11(a)","How to generate a signed APK? [Part of Q11]"),
q("2022","11(b)","Write a program to locate the user's current location (write only Java and Manifest file). [Part of Q11]"),
q("2023","7","What are different data types supported by SQLite? How to decode JSON data in an Android application? Explain with a suitable example."),
q("2023","10","Why do we use API in Android? Given an SQLite database named \"Hospital\" with table Doctor (Did Integer, DName Text, Specialization Text, Experience Real), develop an Android application to connect to the database, insert Doctor records and display doctors whose experience is less than 5.5 years."),
q("2024","7(a)","What is JSON? [Part of Q7: 1+4]"),
q("2024","10","Given a MySQL database named \"Bank\" with table Customer (account_no, name, account_type, amount), develop an Android application to connect to the database remotely and display in ListView the customers whose deposit amount is greater than 5000. [Also tests Unit 6]"),
q("2024","11","Explain the procedure for generating an API key for displaying Google Map. Develop an Android application to display Google Map with a marker at TRIBHUVAN UNIVERSITY. [4+6]"),
q("2025","10(a)","Explain different types of API. [4 marks; part of Q10]"),
q("2025","11","Given an SQLite database named \"BookStore\" with a table Book (book_id Integer, name Text, author Text), develop an Android application to connect to the database, insert three book records and display the book information. [10]")]

story += [P("Unit 8: Introduction to iOS Programming","Unit"),P("iOS Concepts, Views and Swift Programs","Topic"),
q("2021","6","What are different types of UI controls used in iOS programming? Write a Swift program to find the sum of all elements of a 1-D array."),
q("2022","8","What do you mean by view hierarchy in iOS programming? Write a Swift function to calculate the factorial of any positive integer."),
q("2023","8","What do you mean by view hierarchy in iOS programming? Write a Swift program to find the sum of all elements of a 1-D array."),
q("2024","8","What do you mean by Storyboard? Write a Swift program to find the largest and smallest numbers among three numbers using the ternary operator. [1+4]"),
q("2025","8","Define ViewController. Write a Swift program to calculate the factorial of a number using a function. [1+4]"),
PageBreak(),Spacer(1,10*mm),P("Exam Priority Guide","Unit"),P("High Priority - prepare first","Topic"),
P("<b>Unit 3:</b> Layouts, widgets, resources, event handling and layout-based Android programs.<br/><b>Unit 5:</b> Fragments, Activity vs Fragment, dialogs and the Options/Context/Popup menu programs.<br/><b>Unit 6:</b> ListView, GridView, RecyclerView, adapters and item-click programs.<br/><b>Unit 7:</b> SQLite applications, API/JSON, remote data, Maps/location and signed APK.<br/><b>Unit 8:</b> iOS theory plus one basic Swift program.","Question"),
P("Medium Priority - revise after high priority","Topic"),P("<b>Unit 1:</b> Mobile-device basics, platforms and development approaches.<br/><b>Unit 2:</b> Android architecture, DVM vs ART, AVD, project structure and APK contents.<br/><b>Unit 4:</b> Activities, intents and passing values between activities.","Question"),
P("Low Priority - cover for complete preparation","Topic"),P("Surface Manager, detailed project-folder questions, individual resource questions, signed APK, location and smaller widget theory. These appear less often by themselves, but can be combined in longer questions.","Question"),
P("Priority is based on repetition in the supplied 2021-2025 papers. High priority does not mean other syllabus topics can be skipped.","Note"),
PageBreak(),Spacer(1,10*mm),P("Repeated Topic Count","Unit"),P("These are topic-family counts, not exact-sentence counts. A different layout, program data, or question wording is counted when it tests the same syllabus topic.","Note"),
count_table([["Topic family","Years asked (out of 5)","Question occurrences"],["Fragments, dialogs and menus","5","14"],["Advanced Android - SQLite, API, JSON, remote data, Maps and publishing","5","11"],["UI design - layouts, widgets, resources and events","5","9"],["ListView, GridView, RecyclerView and adapters","5","9"],["Android basics, architecture and project setup","4","7"],["iOS concepts and Swift programs","5","5"],["Activities, intents and data passing","4","4"],["Mobile-device basics and development approaches","5","5"]]),Spacer(1,4*mm),P("Exact wording is rarely repeated. The strongest repeat patterns are Fragment/Dialog/Menu programming, collection views, advanced Android database/API work, layouts/widgets and iOS + Swift.","Note")]

from update_2026 import enrich
story = enrich(story, P, q, styles, 'mobile')
doc = SimpleDocTemplate(OUT,pagesize=A4,leftMargin=18*mm,rightMargin=18*mm,topMargin=18*mm,bottomMargin=19*mm,title="CACS351 Mobile Programming Question Bank 2021-2026",author="Codex")
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(OUT)
