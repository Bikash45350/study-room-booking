"""Integrate the supplied 2026 papers and rebuild transparent frequency summaries."""
import re
from collections import defaultdict
from xml.sax.saxutils import escape
from reportlab.platypus import Paragraph, PageBreak, Spacer, Image, Table, TableStyle, KeepTogether
from reportlab.lib import colors
from reportlab.lib.units import mm
from PIL import Image as PILImage
from pathlib import Path

JAVA = {
  1: [
    ('2', 'What is keyEvent in Java? Explain with proper example. [1+4]'),
    ('3', 'List and explain different drawing methods in Graphics class. [5]'),
    ('8(b)', 'Write short notes on: (Any two)<br/>b) Adapter classes'),
    ('8(c)', 'Write short notes on: (Any two)<br/>c) Color class in Java'),
    ('9', 'What is the role of Event Listener in event handling? Explain in details with an example. [2+8]')],
  2: [('4', 'What is JDBC? Explain the steps for developing database applications using JDBC. [1+4]')],
  3: [('5', 'How can we create Java beans? Explain. [5]')],
  4: [
    ('6', 'Explain different scripting elements used in JSP. [5]'),
    ('8(a)', 'Write short notes on: (Any two)<br/>a) JSP request'),
    ('10', 'How cookies can be used to store the session information? Explain different methods of the Cookie class for managing cookies. Also create a servlet that creates a cookie and display the information stored in that cookie. [2+3+5]'),
    ('11', 'What is RMI registry? Explain its role in the RMI application. Create a JSP application that takes a product details that includes product id, product name, price and quantity and store these information in the database. [3+7]')],
  5: [('7', 'Explain RMI architecture in detail. [5]')]
}
MOBILE = {
  2: [('2', 'What is role of drawable folder in Android? Write down steps for deploying android application in emulator. [1+4]')],
  3: [
    ('3', 'What are events in android? Explain the purpose of Views and View Group. [2+3]'),
    ('4', 'Why RadioButton is usually used inside a RadioGroup? Create an android application to display selected RadioButton for gender (Male/Female/Others) using Toast message. [1+4]')],
  5: [
    ('5', 'When fragment is used instead of activity in android? Write a java code to illustrate fragment lifecycle in android. [1+4]'),
    ('6', 'What is sub-activity? Develop an android application that display AlertDialog to input radius of circle from user, compute area and circumference of circle and show the result in Toast Message. [1+4]')],
  6: [('9', 'What are benefits of intents in android? Develop an android application to implement phone directory using RecyclerView that shows contact name, phone number and profile image. [2+8]')],
  7: [
    ('7', 'What is difference between XML and JSON? Write a java code to decode JSON data and display it in console. [1+4]'),
    ('10', 'What are the parameters of the insert() method in Android SQLiteDatabae? Develop an android application to modify and remove the details of Employee from SQLite table Employee (ID, Name, Department, and Salary) based on given Employee ID. [2+8]'),
    ('11(a)', 'Write a java program in Android to send username and password to remote server using Volley POST request and display the server response in Toast message? [5]'),
    ('11(b)', 'Develop an android application to display the user\u2019s current location(write only .java and manifest file) [5]')],
  8: [('8', 'What do you mean by view controller? Write a swift program to find diagonal sum of 3X3 matrix. [1+4]')]
}

# Each reference is a distinct exam question (year:question number).
# A question with two relevant parts counts once within a topic.
JAVA_TOPICS = [
 ('Event handling and listeners', '2021:9 2022:2 2022:3 2022:8 2023:2 2023:3 2023:8 2023:9 2024:2 2025:2 2025:9 2026:2 2026:8 2026:9'),
 ('JDBC and database applications', '2021:4 2021:5 2022:4 2022:9 2023:4 2023:10 2024:5 2024:9 2025:4 2025:8 2025:10 2026:4 2026:11'),
 ('JavaBeans', '2021:8 2021:10 2022:5 2023:5 2024:4 2025:5 2026:5'),
 ('JSP scripting elements / tags', '2021:7 2022:10 2024:6 2025:6 2025:8 2026:6'),
 ('RMI / CORBA concepts and programs', '2021:8 2021:11 2022:7 2022:11 2023:7 2023:8 2024:7 2024:8 2025:7 2025:11 2026:7 2026:11'),
 ('Cookies and session handling', '2021:6 2022:6 2022:8 2023:6 2024:8 2026:10'),
 ('Servlet / JSP application programs', '2021:6 2022:10 2023:11 2024:10 2024:11 2025:10 2026:10 2026:11'),
 ('Graphics, images and drawing', '2021:2 2022:8 2024:3 2025:8 2026:3 2026:8'),
 ('Layout managers', '2022:9 2024:9 2025:3'),
 ('Adapter classes', '2022:3 2023:8 2026:8'),
 ('Servlet vs JSP', '2023:11 2025:6'),
 ('Window events / WindowListener', '2024:2 2025:9'),
 ('Key events', '2023:3 2026:2'),
 ('Servlet lifecycle', '2023:8 2024:10'),
 ('JSP directives', '2024:11'),
 ('JSP request', '2026:8'),
 ('Color class', '2026:8'),
 ('JMenuBar', '2024:8'),
 ('Java web frameworks', '2021:8'),
]
MOBILE_TOPICS = [
 ('Fragments', '2021:5 2022:5 2022:9 2023:5 2024:5 2025:6 2026:5'),
 ('Collection views and adapters', '2021:7 2022:7 2022:9 2023:9 2024:7 2024:9 2024:10 2025:9 2026:9'),
 ('iOS theory and Swift programs', '2021:6 2022:8 2023:8 2024:8 2025:8 2026:8'),
 ('Mobile devices / development approaches', '2021:2 2022:2 2023:2 2024:2 2025:2'),
 ('Dialogs and dialog programs', '2021:8 2021:10 2022:6 2023:6 2024:9 2026:6'),
 ('Activity / intents / sub-activity', '2021:11 2023:9 2024:5 2025:10 2026:6 2026:9'),
 ('SQLite concepts and programs', '2021:9 2023:7 2023:10 2025:11 2026:10'),
 ('Menus', '2023:11 2024:6 2025:7'),
 ('Layout comparisons and layout programs', '2023:4 2024:4 2025:4 2025:5'),
 ('Widgets / finding views / RadioGroup', '2021:8 2022:4 2025:3 2026:4'),
 ('Android architecture / runtime', '2021:4 2023:3 2024:3'),
 ('Project, emulator and APK contents', '2022:3 2022:4 2023:11 2026:2'),
 ('Resources: strings, arrays, drawable', '2022:3 2026:2'),
 ('JSON and parsing', '2023:7 2024:7 2026:7'),
 ('Remote server communication', '2022:10 2024:10 2026:11'),
 ('Maps / current location', '2022:11 2024:11 2026:11'),
 ('API concepts / types', '2023:10 2025:10'),
 ('Android event handling', '2021:3 2026:3'),
 ('Signed APK', '2022:11'),
 ('Swift array sum', '2021:6 2023:8'),
 ('Swift factorial', '2022:8 2025:8'),
 ('Swift matrix diagonal sum', '2026:8'),
]

ECONOMICS_TOPICS = [
 ('Microeconomics / macroeconomics: scope, types and goals', '2021:2 2022:2 2023:2 2024:2 2025:2 2026:6'),
 ('Usefulness of economics for BCA students', '2022:7'),
 ('Demand: definition and determinants', '2021:3 2025:10'),
 ('Price elasticity of demand', '2021:4 2022:3 2025:10 2026:7'),
 ('Income elasticity of demand', '2024:9 2025:3'),
 ('Cross elasticity of demand', '2023:3'),
 ('Elasticity of supply', '2021:4 2024:5'),
 ('Cardinal utility: DMU and consumer equilibrium', '2022:8 2023:9 2025:4'),
 ('Indifference curve: definition and properties', '2021:9 2026:3'),
 ('Consumer equilibrium: ordinal approach', '2024:3'),
 ('Income effect / income-consumption curve', '2022:4 2023:4'),
 ('Price effect / substitution effect / price-consumption curve', '2021:5 2025:11 2026:8'),
 ('Cost calculations and short-run cost curves', '2021:10 2024:4 2026:11'),
 ('Cost concepts and types', '2022:5'),
 ('AC-MC / LAC-LMC relationships', '2022:8 2023:5 2025:5'),
 ('AR-MR relationship', '2021:6 2026:4'),
 ('Perfect competition: equilibrium and supply', '2021:7 2023:6 2024:6 2025:6'),
 ('Monopoly: profit maximization and equilibrium', '2022:6 2023:11 2024:8 2025:9'),
 ('Monopolistic competition: equilibrium', '2022:9 2026:2'),
 ('Cartel: joint profit maximization', '2026:9'),
 ('National income: measurement methods and calculations', '2021:11 2022:11 2023:10 2025:7'),
 ('Circular flow of income and expenditure', '2022:10 2026:10'),
 ('Functions of money', '2021:8 2023:8'),
 ('Central and commercial bank functions', '2022:8 2025:8 2026:5'),
 ('Inflation: concept, causes and effects', '2023:7 2025:8 2026:8'),
 ('Balance of trade / balance of payment', '2024:7 2025:8 2026:8'),
]

def enrich(story, P, q, styles, subject):
    java = subject == 'java'
    economics = subject == 'economics'
    additions = {} if economics else (JAVA if java else MOBILE)
    topics = ECONOMICS_TOPICS if economics else (JAVA_TOPICS if java else MOBILE_TOPICS)
    image_path = '/Users/boldbikash/Downloads/PHOTO-2026-09-04-12-03-18.jpg' if economics else '/Users/boldbikash/Downloads/WhatsApp Image 2026-09-04 at 12.03.' + ('20' if java else '21') + ' PM.jpeg'
    # Remove the previous priority/count pages; regenerate using traceable references.
    end = next(i for i, f in enumerate(story) if isinstance(f, Paragraph) and f.getPlainText() == 'Exam Priority Guide')
    while end and isinstance(story[end-1], (Spacer, PageBreak)):
        end -= 1
    story = story[:end]
    for i, f in enumerate(story):
        if isinstance(f, Paragraph) and f.getPlainText() == '2021 to 2025':
            story[i] = P('2021 to 2026', 'CoverSub')
    # Append a labelled 2026 subsection inside each matching syllabus unit.
    result, unit = [], None
    def add_unit(u):
        if u in additions:
            result.append(P('2026 paper', 'Topic'))
            for no, text in additions[u]:
                result.append(q('2026', no, text))
        if java and u in (2, 5):
            result.append(P('2026 Q11 also tests ' + ('database insertion' if u == 2 else 'the RMI registry') + '; the complete mixed question is printed in Unit 4.', 'Note'))
        if subject == 'mobile' and u == 3:
            result.append(P('2026 Q2 also tests the drawable folder; the complete question is printed in Unit 2.', 'Note'))
        if subject == 'mobile' and u == 4:
            result.append(P('2026 Q6 asks about sub-activity (full question in Unit 5). Q9 asks about the benefits of intents (full question in Unit 6).', 'Note'))
    for f in story:
        match = re.match(r'Unit (\d+):', f.getPlainText()) if isinstance(f, Paragraph) else None
        if match:
            if unit is not None: add_unit(unit)
            unit = int(match.group(1))
        result.append(f)
    add_unit(unit)
    # Counts use one occurrence per year/main question per topic.
    classified = []
    for topic, refs in topics:
        refs = sorted(set(refs.split()), key=lambda v: tuple(map(int, v.split(':'))))
        years = sorted({r.split(':')[0] for r in refs})
        priority = 'High' if len(years) >= 4 else ('Medium' if len(years) >= 2 else 'Low')
        classified.append((priority, topic, refs, years))
    order = {'High': 0, 'Medium': 1, 'Low': 2}
    classified.sort(key=lambda r: (order[r[0]], -len(r[3]), -len(r[2]), r[1]))
    result.extend([PageBreak(), P('Priority and Repetition Guide', 'Unit'),
        P('Based on the supplied 2021-2025 question collection and the attached 2026 paper. High = asked in 4-6 years; Medium = 2-3 years; Low = 1 year. These levels describe past-paper frequency and help set revision order.', 'Note'),
        P('An occurrence is one distinct year + main question number for a topic. Multiple relevant parts within that question count once. A mixed question can appear in several topic rows; do not add the rows to obtain a total paper-question count. Counts include the first appearance.', 'Note')])
    if economics:
        result.append(P('These are topic-family repetitions, not identical wording. Coverage: 58 visible main questions; 2024 Q10-Q11 are not supplied. Q1 / Group A is not included. Counts are limited to the available questions, so an absent topic is not proof it was absent from the complete exam.', 'Note'))
    for level in ('High', 'Medium', 'Low'):
        heading = P(level + ' priority', 'Topic')
        rows = [[P('<b>Topic</b>', 'Cell'), P('<b>Years / 6</b>', 'Cell'), P('<b>Times asked</b>', 'Cell'), P('<b>Year and question references</b>', 'Cell')]]
        for priority, topic, refs, years in classified:
            if priority != level: continue
            grouped = defaultdict(list)
            for ref in refs:
                y, n = ref.split(':'); grouped[y].append(n)
            reftext = '; '.join(y + ': Q' + ', Q'.join(ns) for y, ns in grouped.items())
            rows.append([P(escape(topic), 'Cell'), P(str(len(years)), 'Cell'), P(str(len(refs)), 'Cell'), P(reftext, 'Cell')])
        t = Table(rows, colWidths=[53*mm, 16*mm, 19*mm, 81*mm], repeatRows=1, hAlign='LEFT')
        t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#EAF2F8')),('GRID',(0,0),(-1,-1),0.3,colors.HexColor('#AAB7C4')),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)]))
        result.extend([KeepTogether([heading, t]), Spacer(1, 4*mm)])
    if not economics and Path(image_path).is_file():
        result.extend([PageBreak(), P('Original 2026 Examination Paper', 'Unit')])
        if java:
            result.append(P('Q8: answer any two of (a) JSP request, (b) Adapter classes, (c) Color class in Java; 2.5 marks each. These options are placed under their corresponding units above.', 'Note'))
        if economics:
            result.append(P('Q8: write short notes on any two: (a) Demand-pull inflation; (b) Balance of payment; (c) Price consumption curve. Each option is placed in its corresponding chapter above.', 'Note'))
        with PILImage.open(image_path) as im: w, h = im.size
        factor = min(169*mm/w, 226*mm/h)
        result.append(Image(image_path, width=w*factor, height=h*factor))
    else:
        assert economics, image_path
    # Require coverage of every main question from the newly supplied paper.
    found = {int(n.split('(')[0]) for items in additions.values() for n, text in items}
    if not economics:
        assert found == set(range(2, 12)), found
    # Keep unit/topic titles with their first question through page breaks.
    final, i = [], 0
    while i < len(result):
        f = result[i]
        if isinstance(f, Paragraph) and f.style.name in ('Unit', 'Topic'):
            block = [f]; i += 1
            while i < len(result) and isinstance(result[i], Paragraph) and result[i].style.name in ('Unit', 'Topic'):
                block.append(result[i]); i += 1
            if i < len(result) and not isinstance(result[i], PageBreak):
                block.append(result[i]); i += 1
            final.append(KeepTogether(block))
        else:
            final.append(f); i += 1
    return final
