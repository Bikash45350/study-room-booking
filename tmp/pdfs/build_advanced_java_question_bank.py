from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether, Table, TableStyle

OUT = "output/pdf/CACS354_Advanced_Java_Question_Bank_2021-2026.pdf"
NAVY = colors.HexColor("#163A5F")
BLUE = colors.HexColor("#2E75B6")
TEXT = colors.HexColor("#202B35")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=23, leading=29, alignment=TA_CENTER, textColor=NAVY, spaceAfter=8))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontName="Helvetica", fontSize=11, leading=16, alignment=TA_CENTER, textColor=TEXT))
styles.add(ParagraphStyle(name="Unit", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=16, leading=21, textColor=colors.white, backColor=NAVY, borderPadding=(7, 9, 6), spaceBefore=9, spaceAfter=11))
styles.add(ParagraphStyle(name="Topic", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=12, leading=15, textColor=BLUE, spaceBefore=8, spaceAfter=5))
styles.add(ParagraphStyle(name="Question", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.25, leading=13.1, textColor=TEXT, spaceAfter=7))
styles.add(ParagraphStyle(name="Note", parent=styles["BodyText"], fontName="Helvetica-Oblique", fontSize=8.5, leading=12, textColor=colors.HexColor("#5C6770"), spaceAfter=7))
styles.add(ParagraphStyle(name="Cell", parent=styles["BodyText"], fontName="Helvetica", fontSize=8.25, leading=10, textColor=TEXT))

def P(text, style="Question"):
    return Paragraph(text, styles[style])

def q(year, no, text):
    return P(f"<b>{year} - Q{no}:</b> {text}")

def short(year, no, option, text):
    return P(f"<b>{year} - Q{no}({option}):</b> Write short notes on (any TWO): {text}")

def count_table(rows):
    cells = []
    for row_no, row in enumerate(rows):
        cells.append([
            Paragraph(f"<b>{cell}</b>" if row_no == 0 else str(cell), styles["Cell"])
            for cell in row
        ])
    t = Table(cells, colWidths=[100*mm, 35*mm, 35*mm], repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EAF2F8")),
        ("TEXTCOLOR", (0, 0), (-1, 0), NAVY),
        ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#AAB7C4")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return t

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#CCD6E0"))
    canvas.line(doc.leftMargin, 13*mm, A4[0]-doc.rightMargin, 13*mm)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#687785"))
    canvas.drawString(doc.leftMargin, 8.8*mm, "CACS354 - Advanced Java Programming | Question Bank")
    canvas.drawRightString(A4[0]-doc.rightMargin, 8.8*mm, f"Page {doc.page}")
    canvas.restoreState()

story = [Spacer(1, 35*mm), P("CACS354", "CoverTitle"), P("Advanced Java Programming", "CoverTitle"), Spacer(1, 5*mm), P("Chapter-wise Past Question Bank", "CoverSub"), P("2021 to 2025", "CoverSub"), Spacer(1, 15*mm), P("A clean, topic-wise transcription of the questions in the supplied previous-question PDF. Questions are placed under their main syllabus unit. Mixed questions remain complete, and every short-note option keeps the instruction to attempt any two.", "Note"), Spacer(1, 10*mm), P("Prepared for BCA, Semester VI", "CoverSub"), PageBreak()]

# Unit 1
story += [P("Unit 1: GUI Programming", "Unit"), P("JFrame, Panels, Swing Components, Images and Graphics", "Topic"),
          q("2021", "2", "Why do we need top level container like JFrame to write Java programs with GUI? How can we display two dimensional objects in Java?"),
          q("2021", "3", "Explain JTextField and JTextArea components of Java swing library."),
          q("2022", "2", "Why do we use Panels while creating GUI applications in Java? Explain the components of the event handling model in Java."),
          short("2022", "8", "a", "2D shapes in swing."),
          q("2023", "9", "How frame can be created in Java? Explain. Write a program to create a GUI application in Java that identifies the smaller and greater number between two input numbers taken through two text fields and displays the result in a label. If the user presses the mouse it should display the smaller number and if the user releases the mouse it should display the greater number."),
          q("2024", "3", "How can you display images in GUI using Java? Explain."),
          short("2024", "8", "a", "JMenuBar."),
          short("2025", "8", "b", "Graphics class."),
          P("Event Handling, Listeners and Adapter Classes", "Topic"),
          q("2022", "3", "What are adapter classes? What is the benefit of using adapter classes in Java while creating events in GUI programs? Explain with an example."),
          short("2022", "8", "b", "MouseEvent and MouseListener."),
          q("2023", "2", "What is the role of Event Listener in event handling? List different event listener provided by Java."),
          q("2023", "3", "What is keyEvent? Explain with proper example."),
          short("2023", "8", "a", "Adapter classes."),
          q("2024", "2", "What is the use of WindowEvent? List different methods of WindowListener interface with its uses."),
          q("2025", "2", "Explain event handling model in Java in detail."),
          q("2025", "9", "What is window event? List and explain WindowListener interface methods in detail with example."),
          P("Layout Managers and GUI Programs", "Topic"),
          q("2021", "9", "Write a GUI application to find sum and difference of two integer numbers. Use two text fields for input and third text field for output. Your program should display sum if the user presses the mouse and difference if the user releases the mouse."),
          q("2025", "3", "What is the use of Layout managers in GUI applications in Java? Explain with proper examples.")]

# Unit 2
story += [P("Unit 2: Database Programming / JDBC", "Unit"), P("JDBC Statements, ResultSet and RowSet", "Topic"),
          q("2021", "4", "How do you execute SQL statements using JDBC? Explain with example."),
          q("2021", "5", "Compare result set with row set. Explain prepared statement with example."),
          q("2022", "4", "How the data can be accessed through a resultset object? Explain forward only, scroll-insensitive and scroll-sensitive resultsets."),
          q("2023", "4", "What is the use of RowSet interface? Explain connected and disconnected rowsets."),
          q("2024", "5", "What is the use of PreparedStatement? Differentiate between Statement and PreparedStatement."),
          q("2025", "4", "What is the use of Resultset class in JDBC? Explain the types of Resultset in JDBC."),
          short("2025", "8", "c", "Rowset in JDBC."),
          P("JDBC Architecture and Database Programs", "Topic"),
          q("2022", "9", "Why do we need to use Layout managers while creating GUI application in Java? Explain the key interfaces required to develop any database application using Java. Write a program to display the records from the table Students who have got distinction and have a major subject Data science. Assume that the Student table is in the database College and contains the columns Rollno, Name, Level, Division and Major."),
          q("2023", "10", "Explain JDBC architecture. Write a program to insert three records into a table Item which is in the database Shop and contains the columns ItemID, Name, UnitPrice, Units and ExpiryDate."),
          q("2024", "9", "Why do we need to use layout managers in GUI programming? Explain the key interfaces required to develop any database application using Java. Write a program to create a GUI form that takes data about a customer including cid, name, address, email and age and insert these data into the Customer table of the Shop database.")]

# Unit 3
story += [P("Unit 3: JavaBeans", "Unit"), P("JavaBean Fundamentals, Properties and Design Patterns", "Topic"),
          q("2021", "10", "What is bean design pattern? Explain simple, Boolean, and indexed property design patterns with suitable examples in detail."),
          q("2022", "5", "What is a Javabean? Explain different types of properties in Javabeans."),
          q("2023", "5", "What are bounded and constrained properties in Javabeans? Explain the advantages of Java beans."),
          q("2024", "4", "Why do we need to create Javabeans? Explain the steps involved in creation of Javabean."),
          q("2025", "5", "Define Javabean. How persistence is achieved in Javabeans?"),
          P("Bound Properties", "Topic"),
          short("2021", "8", "c", "Bean bound property.")]

# Unit 4
story += [P("Unit 4: Servlets and JSP", "Unit"), P("Servlets, Cookies and Session Tracking", "Topic"),
          q("2021", "6", "How do you set and get Cookie in Servlet? Explain using suitable Java program."),
          q("2022", "6", "What are the differences between servlets and Java applications? Explain different methods used for handling cookies in Java."),
          short("2022", "8", "c", "Session tracking."),
          q("2023", "6", "What are the key methods provided in HttpSession interface for handling session? Explain."),
          short("2023", "8", "c", "Life cycle of a servlet."),
          short("2024", "8", "b", "Session handling in Servlet."),
          q("2024", "10", "Explain the lifecycle of Java Servlet. Write a servlet program that takes three numbers from an HTML page and computes the sum of natural numbers upto the greatest number among three numbers."),
          q("2025", "10", "What are HTTPServletRequest and HTTPServletResponse? Create a servlet application that takes student's information including their roll number, name, address and level and store these information in the database."),
          P("JSP Elements and Web Programs", "Topic"),
          q("2021", "7", "Explain different scripting elements of JSP with example."),
          short("2021", "8", "a", "Java web frameworks."),
          q("2022", "10", "Differentiate between declaration and expression tags used in JSP. Also create a JSP page that contains three textboxes to input three numbers and a button. It should display the greatest number among three numbers when the button is clicked."),
          q("2023", "11", "Differentiate between servlet and JSP. Create a servlet that computes and displays factorial of an input number entered from a page when the button from that page is pressed by the user."),
          q("2024", "6", "What are declaration and expression tags in JSP? Explain with example."),
          q("2024", "11", "What is directive element in JSP? Explain in detail. Create a JSP page that verifies the username and password entered from an HTML file and if the username and password are correct it displays greetings message. Otherwise redirects to register page."),
          q("2025", "6", "How JSP is different from servlet? Explain JSP scriptlet tag with an example."),
          short("2025", "8", "a", "Declaration tag in JSP.")]

# Unit 5
story += [P("Unit 5: Remote Method Invocation (RMI)", "Unit"), P("RMI Architecture, Stub, Registry and Marshalling", "Topic"),
          q("2021", "11", "Define RMI. What is stub and parameter marshalling? Write a client/server application using RMI to find product of two numbers."),
          q("2022", "7", "What are marshalling and unmarshalling of arguments in RMI? Differentiate between CORBA and RMI."),
          q("2022", "11", "What is RMI? Explain its components. Write a client-server application in RMI to find the selling price of an item with cost price Rs. 5000 after a discount of Rs. 50."),
          q("2023", "7", "Explain RMI architecture in Java in detail."),
          short("2024", "8", "c", "Marshalling and Unmarshalling of arguments in RMI."),
          q("2024", "7", "What is RMI? Write a RMI client and server program to find the greater number among two numbers."),
          q("2025", "7", "What are stub and skeleton? Also explain the use of RMI Registry."),
          P("CORBA and RMI Programs", "Topic"),
          short("2021", "8", "b", "CORBA."),
          short("2023", "8", "b", "CORBA."),
          q("2025", "11", "Differentiate between RMI and CORBA. Write a client and server program to accept three numbers and display the greatest one."),
          PageBreak(), Spacer(1, 10*mm),
          P("Exam Priority Guide", "Unit"),
          P("High Priority - prepare first", "Topic"),
          P("<b>Unit 1:</b> Event-handling model, event listeners, MouseEvent/MouseListener, WindowEvent/WindowListener, adapter classes, and GUI programs.<br/><b>Unit 2:</b> JDBC architecture, Statement vs PreparedStatement, ResultSet and RowSet, and JDBC insert/select programs.<br/><b>Unit 3:</b> JavaBean properties, design patterns, bound/constrained properties, creation, and persistence.<br/><b>Unit 4:</b> Servlet/JSP differences, servlet lifecycle, JSP scripting/directive elements, and Servlet/JSP programming questions.<br/><b>Unit 5:</b> RMI architecture, stub/skeleton/registry, marshalling, CORBA comparison, and RMI client-server programs.", "Question"),
          P("Medium Priority - revise after high priority", "Topic"),
          P("<b>Unit 1:</b> Layout managers, JFrame/JPanel, KeyEvent, and basic Swing components.<br/><b>Unit 4:</b> Cookies, session tracking, HttpSession methods, HTTPServletRequest, and HTTPServletResponse.<br/><b>Unit 5:</b> Individual CORBA and marshalling short-note questions.", "Question"),
          P("Low Priority - cover for complete preparation", "Topic"),
          P("Displaying images, JMenuBar, Graphics class, 2D shapes, JTextField/JTextArea, and Java web frameworks. These are less frequent, but are useful short-note topics and can appear in GUI questions.", "Question"),
          P("Priority is based on repetition in the supplied 2021-2025 papers. High priority means repeated across several years; it does not mean other syllabus topics can be skipped.", "Note"),
          PageBreak(), Spacer(1, 10*mm),
          P("Repeated Topic Count", "Unit"),
          P("These are topic-family counts, not exact-sentence counts. A changed program requirement, different event type, or short-note option is counted when it tests the same syllabus topic.", "Note"),
          count_table([
              ["Topic family", "Years asked (out of 5)", "Question occurrences"],
              ["Servlets and JSP - concepts, lifecycle, elements and programs", "5", "16"],
              ["Event handling, listeners, adapter classes and event programs", "5", "11"],
              ["JDBC - statements, ResultSet/RowSet, architecture and programs", "5", "10"],
              ["RMI and CORBA - architecture, registry, marshalling and programs", "5", "10"],
              ["JavaBeans - properties, design patterns, creation and persistence", "5", "6"],
              ["Swing graphics/components and top-level containers", "4", "6"],
              ["Layout managers and GUI programs", "5", "5"],
              ["Cookies and session tracking", "4", "5"],
          ]),
          Spacer(1, 4*mm),
          P("Exact wording is rarely repeated in these papers. The strongest repeat pattern is the topic family - especially Servlet/JSP, event handling, JDBC, RMI, and JavaBeans.", "Note")]

from update_2026 import enrich
story = enrich(story, P, q, styles, 'java')
doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=18*mm, rightMargin=18*mm, topMargin=18*mm, bottomMargin=19*mm, title="CACS354 Advanced Java Question Bank 2021-2026", author="Codex")
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
