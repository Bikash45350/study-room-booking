from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak,
    KeepTogether
)

OUT = "output/pdf/CAEC353_Applied_Economics_Question_Bank_2021-2026.pdf"

NAVY = colors.HexColor("#163A5F")
BLUE = colors.HexColor("#2E75B6")
PALE = colors.HexColor("#EAF2F8")
TEXT = colors.HexColor("#202B35")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    name="CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold",
    fontSize=23, leading=29, alignment=TA_CENTER, textColor=NAVY, spaceAfter=8,
))
styles.add(ParagraphStyle(
    name="CoverSub", parent=styles["Normal"], fontName="Helvetica",
    fontSize=11, leading=16, alignment=TA_CENTER, textColor=TEXT,
))
styles.add(ParagraphStyle(
    name="Unit", parent=styles["Heading1"], fontName="Helvetica-Bold",
    fontSize=16, leading=21, textColor=colors.white, backColor=NAVY,
    borderPadding=(7, 9, 6), spaceBefore=10, spaceAfter=12,
))
styles.add(ParagraphStyle(
    name="Topic", parent=styles["Heading2"], fontName="Helvetica-Bold",
    fontSize=12, leading=15, textColor=BLUE, spaceBefore=8, spaceAfter=5,
))
styles.add(ParagraphStyle(
    name="Question", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=9.3, leading=13.2, textColor=TEXT, spaceAfter=8,
))
styles.add(ParagraphStyle(
    name="Small", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=8.2, leading=11, textColor=TEXT, spaceAfter=5,
))
styles.add(ParagraphStyle(
    name="Note", parent=styles["BodyText"], fontName="Helvetica-Oblique",
    fontSize=8.5, leading=12, textColor=colors.HexColor("#5C6770"), spaceAfter=8,
))

def P(text, style="Question"):
    return Paragraph(text, styles[style])

def q(year, number, text):
    return P(f"<b>{year} - Q{number}:</b> {text}")

def numbered(year, number, items):
    return q(year, number, "<br/>".join(items))

def grid(data, widths=None):
    from xml.sax.saxutils import escape
    data = [[P(('<b>' if i == 0 else '') + escape(str(cell)).replace('\n', '<br/>') + ('</b>' if i == 0 else ''), 'Small') for cell in row] for i, row in enumerate(data)]
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PALE),
        ("TEXTCOLOR", (0, 0), (-1, 0), NAVY),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("LEADING", (0, 0), (-1, -1), 10),
        ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#AAB7C4")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return t

def count_table(rows):
    cells = []
    for row_no, row in enumerate(rows):
        cells.append([
            Paragraph(f"<b>{cell}</b>" if row_no == 0 else str(cell), styles["Small"])
            for cell in row
        ])
    t = Table(cells, colWidths=[100*mm, 35*mm, 35*mm], repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PALE),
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
    canvas.line(doc.leftMargin, 13 * mm, A4[0] - doc.rightMargin, 13 * mm)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#687785"))
    canvas.drawString(doc.leftMargin, 8.8 * mm, "CAEC 353 - Applied Economics | Question Bank")
    canvas.drawRightString(A4[0] - doc.rightMargin, 8.8 * mm, f"Page {doc.page}")
    canvas.restoreState()

story = []
story += [Spacer(1, 35 * mm), P("CAEC 353", "CoverTitle"),
          P("Applied Economics", "CoverTitle"),
          Spacer(1, 5 * mm),
          P("Chapter-wise Past Question Bank", "CoverSub"),
          P("2021 to 2026", "CoverSub"), Spacer(1, 15 * mm),
          P("Questions are transcribed from the supplied examination-paper screenshots and arranged according to the syllabus units. The source screenshot for 2024 is cropped after the visible part of Group C; no unseen questions are added.", "Note"),
          Spacer(1, 10 * mm),
          P("Prepared for BCA, Semester VI", "CoverSub"), PageBreak()]

# Unit 1
story += [P("Unit 1: Introduction", "Unit"), P("Microeconomics and Macroeconomics", "Topic"),
          q("2021", "2", "Distinguish the concepts of microeconomics and macroeconomics."),
          q("2022", "2", "Explain the Macro Economics with its subject matters."),
          q("2023", "2", "Distinguish between microeconomics and macroeconomics."),
          q("2024", "2", "Briefly explain the goals of macroeconomics."),
          q("2025", "2", "Define Microeconomics. Point out the issues of Micro economics."),
          q("2026", "6", "Explain the types of microeconomics with suitable diagrams."),
          q("2022", "7", "Is the study of Economics useful to BCA student? How? Explain.")]

# Unit 2
story += [P("Unit 2: Elasticity of Demand and Supply", "Unit"), P("Demand and its Determinants", "Topic"),
          q("2021", "3", "What is demand? Explain its determinants."),
          P("Price Elasticity of Demand", "Topic"),
          q("2021", "4(a)", "A consumer buys 80 units of a goods at a price of Rs.4 per unit. When the price falls, he buys 100 units. If the price elasticity of demand is -1, find out the new price of the goods."),
          q("2022", "3", "Explain the price elasticity of demand with point method of elasticity measurement."),
          q("2025", "10", "Define demand. Explain the types of price elasticity of demand with numerical example."),
          q("2026", "7", "The demand function of a commodity is given as Q = 200 - 30P. Price of the commodity is Rs. 4 per unit. Compute the price elasticity of demand. If the objective is to increase total revenue, should the price be increased or decreased? Why?"),
          P("Income Elasticity of Demand", "Topic"),
          q("2024", "9", "From the table given below, (i) compute the income elasticity of demand (eQ,M) for a commodity x for the movement from points A to B, B to C, C to D, D to E, and E to F; and (ii) also state the natures of this commodity x based on the values and signs taken by this eQ,M at different levels of income."),
          grid([["Points", "A", "B", "C", "D", "E", "F"],
                ["Income (M) (in Rs. per day)", "2,000", "4,000", "6,000", "8,000", "10,000", "12,000"],
                ["The quantity demanded of a commodity x\n(in units per day)", "200", "600", "900", "1,100", "1,100", "900"]],
               [48*mm, 19*mm, 19*mm, 19*mm, 19*mm, 19*mm, 19*mm]), Spacer(1, 4*mm),
          q("2025", "3", "Suppose a consumer's income is Rs 20000 per month. The price of products A B &amp; C are Rs100, 50, &amp; 200 per unit respectively and he buys 12 units of A, 10 units of B &amp; 4 units of C. When his income increase to Rs 30000 per month. Find the Income elasticity at A, B &amp; C when demand change to 150, 60, and 200 respectively."),
          P("Cross Elasticity of Demand", "Topic"),
          q("2023", "3", "When the price of a commodity (Px) rises from Rs. 100 to Rs. 200 per unit, the quantity demanded of another related commodity (Qy) falls from 500 units to 400 units per month.<br/><br/>Now, (a) write whether you are computing price elasticity of demand (eQ,P), income elasticity of demand (eQ,M), or cross elasticity of demand (eQy,Px), (b) compute the elasticity of demand that is appropriate; (c) also say the nature of these related commodities (x and y), based on the sign taken by the value of the elasticity."),
          KeepTogether([
              P("Elasticity of Supply", "Topic"),
              q("2021", "4(b)", "Price elasticity of supply of a good is 5. A producer sells 500 units of this good at Rs.5 per unit. How much will he sell at the price Rs.6 per unit?"),
              q("2024", "5", "If the quantity supply of a commodity x (Qx) rises from 400 units to 1200 units as its price (Px) rises from Rs. 200 per unit to Rs. 400 per unit, then (i) compute the price elasticity of supply (es), and (ii) interpret the result.")
          ])]

# Unit 3
story += [P("Unit 3: Theory of Consumer Behaviour", "Unit"), P("Cardinal Utility Analysis", "Topic"),
          q("2022", "8(b)", "Write short note on (Any Two): Law of Diminishing Marginal Utility."),
          q("2023", "9", "(a) Derive MUx and MUy from the total utility (TU) schedule of the commodities x and y in Table 1, and (b) find point of consumer's equilibrium from the derived marginal utility (MU) schedule for the two-commodity model under the cardinal utility analysis if M = Rs.5 and Px=Py= Rs.1 where M = the consumer's money income; Px = the price of the commodity x; Py = price of the commodity y; MU=Marginal Utility."),
          P("Table 1", "Topic"),
          grid([["Units of commodities (x & y)", "0", "1", "2", "3", "4", "5"],
                ["TUx (in units)", "0", "5", "9", "12", "14", "15"],
                ["TUy (in units)", "0", "6", "11", "15", "18", "20"]],
               [55*mm, 18*mm, 18*mm, 18*mm, 18*mm, 18*mm, 18*mm]), Spacer(1, 3*mm),
          q("2025", "4", "Explain the Law of Diminishing Marginal Utility with numerical example."),
          P("Indifference Curve / Ordinal Utility Analysis", "Topic"),
          q("2021", "5", "'Price effect is the combination of income and substitution effect.' Describe."),
          q("2021", "9", "Explain the properties of the Indifference Curve."),
          q("2022", "4", "How can the income effect be explained on the basis of the indifference curve approach?"),
          q("2023", "4", "Define the income effect. Derive the income-consumption curve under the indifference curve analysis, assuming both goods x and y as normal."),
          q("2024", "3", "Explain through a figure how a consumer is in equilibrium under the ordinal utility (indifference curve) analysis."),
          q("2025", "11", "Explain the price effect under indifference curve analysis approach in case of complementary goods and substitute goods."),
          q("2026", "3", "What is indifference curve explain its properties."),
          q("2026", "8(c)", "Write short notes (any two): Price consumption curve.")]

# Unit 4
story += [P("Unit 4: Cost and Revenue Curves", "Unit"), P("Cost Concepts, Curves, and Numericals", "Topic"),
          q("2021", "6", "Explain the relationships between AR and MR."),
          q("2021", "10", "Based on the table given below, answer the questions:"),
          grid([["Quantity of output", "0", "1", "2", "3", "4", "5"],
                ["Total Variable cost", "0", "20", "30", "48", "90", "170"],
                ["Total cost", "30", "50", "60", "78", "120", "200"]],
               [44*mm, 21*mm, 21*mm, 21*mm, 21*mm, 21*mm, 21*mm]), Spacer(1, 3*mm),
          numbered("2021", "10", ["a) Plot the TFC, TVC and the TC curves.", "b) Explain the reason for the shape of short-run total cost curves.", "c) Calculate the average fixed cost (AFC), the average variable cost (AVC), average total cost (ATC), and the marginal cost (MC)."]),
          q("2022", "5", "Define cost and its various types."), Spacer(1, 2*mm),
          q("2022", "8(a)", "Write short note on (Any Two): Relation between AC &amp; MC of a firm."),
          q("2023", "5", "Derive the long-run marginal cost curve. Explain the relationships between the LMC and the long-run average cost (LAC) curves."),
          q("2024", "4", "With the help of the following information on output (Q), short-run total fixed cost (TFC), and short-run total variable cost (TVC), compute short-run (i) total cost (TC), (ii) average fixed cost (AFC), (iii) average variable cost (AVC), (iv) average cost (AC), and (v) marginal cost (MC)."),
          grid([["Q (in units)", "1", "2", "3", "4", "5", "6"],
                ["TFC (Rs.)", "120", "120", "120", "120", "120", "120"],
                ["TVC (Rs.)", "60", "80", "90", "110", "150", "240"]],
               [44*mm, 21*mm, 21*mm, 21*mm, 21*mm, 21*mm, 21*mm]), Spacer(1, 3*mm),
          q("2025", "5", "Define AC &amp; MC. Explain the Relationship between AC and MC in short run market."),
          q("2026", "4", "Explain the relationship between AR and MR under imperfect competition."),
          q("2026", "11", "Calculate TVC, TC, AFC, AC and MC from the following table. TFC = Rs. 100."),
          grid([["Q", "1", "2", "3", "4", "5", "6", "7", "8"],
                ["AVC", "10", "12", "15", "17", "19", "23", "30", "50"]],
               [27*mm] + [17*mm]*8)]

# Unit 5
story += [P("Unit 5: Market Structure", "Unit"), P("Perfect Competition", "Topic"),
          q("2021", "7", "How price and output are determined under perfect competition market in the long-run?"),
          q("2023", "6", "Use the TR-TC approach to explain how a firm in the market of perfect competition reaches a short-run equilibrium."),
          q("2024", "6", "Derive a short-run supply curve of a firm under the market of perfect competition."),
          q("2025", "6", "Explain the equilibrium of the firm under perfect competition market by TC-TR approach with figure."),
          P("Monopoly", "Topic"),
          q("2022", "6", "Profit can be Maximized in Monopoly Market. Explain."),
          q("2023", "11", "Explain how a monopolist is in equilibrium in the long run with appropriate diagram."),
          q("2024", "8", "Using the marginal cost-and-marginal revenue (MC-MR) approach and an appropriate figure, explain how the monopolist reaches a short-run equilibrium."),
          q("2025", "9", "Explain how Price and Output are determined under Monopoly Market in short run. Explain."),
          P("Monopolistic Competition", "Topic"),
          q("2022", "9", "Briefly explain about Short run equilibrium of a firm in monopolistic competition."),
          q("2026", "2", "How price and output are determined under monopolistic market in the long run?"),
          P("Oligopoly / Cartel", "Topic"),
          q("2026", "9", "What is cartel? Explain pricing under cartel (aiming at joint profit maximization).")]

# Unit 6
story += [P("Unit 6: National Income Accounting", "Unit"),
          q("2021", "11", "Consider the following data to calculate the following."),
          grid([["S.No", "Particulars", "Rs. (In crores)"],
                ["1", "Exports of Goods and Services", "3542"], ["2", "Imports of Goods and Services", "3632"],
                ["3", "Private Final Consumption Expenditure", "58326"], ["4", "Net Factor Income from Abroad (NFIA)", "(-)568"],
                ["5", "Subsidies", "674"], ["6", "Capital Consumption Allowances (Depreciation)", "4434"],
                ["7", "Compensation of Employees", "26726"], ["8", "Government's Final consumption Expenditure", "7602"],
                ["9", "Indirect Taxes", "7728"], ["10", "Gross Fixed Capital Formation", "12610"],
                ["11", "Mixed Income of the Self-employees", "32224"], ["12", "Interest, Rent and Profit (Operating Surplus)", "10088"],
                ["13", "Change in Stocks", "2078"]], [16*mm, 118*mm, 32*mm]), Spacer(1, 3*mm),
          numbered("2021", "11", ["a) GDPMP by using income method and by expenditure method.", "b) GDPFC and GNPMP", "c) NNPFC and NNPMP"]),
          q("2022", "10", "Explain circular flow of Income and expenditure in three sector economy."),
          q("2022", "11", "How does National Income calculate with Final Production Method?"),
          q("2023", "10", "From the following data in Table 2, compute these four concepts of national income by using the Expenditure Method:<br/>a) GDPmp,<br/>b) GNPmp,<br/>c) NNPmp, and<br/>d) NNPfc (= NI)"),
          P("Table 2: Components for Computing the Four Concepts of National Income by Expenditure Method", "Topic"),
          grid([["Components", "Rs. (in billion)"], ["C", "350"], ["I", "130"], ["G", "60"], ["Xn", "-10"], ["Nf", "10"], ["D", "50"], ["Tni", "70"]], [50*mm, 45*mm]), Spacer(1, 2*mm),
          P("Note: C = Private Consumption Expenditure; I = Private Investment Expenditure; G = Government Expenditure; Xn = X - M = Net Exports; X = Exports; M = Imports; Nf = Net Factor Income from Abroad; D = Depreciation; Tni = Net Indirect Tax = Indirect Tax - Subsidies.<br/>GDPmp = Gross Domestic Product at Market Price; GNPmp = Gross National Product at Market Price; NNPmp = Net National Product at Market Price; NNPfc = Net National Product at Factor Cost; NI = National Income.", "Note"),
          q("2025", "7", "How the national income be measured by product method? Describe with example."),
          q("2026", "10", "Explain circular flow of income and expenditure in four sector economy.")]

# Unit 7
story += [P("Unit 7: Money, Banking, Inflation, and International Trade", "Unit"), P("Money and Banking", "Topic"),
          q("2021", "8", "Explain the primary and secondary functions of money."),
          q("2023", "8", "Explain the functions of money in modern-day economies."),
          q("2022", "8(c)", "Write short note on (Any Two): Functions of Central Bank."),
          q("2025", "8(a)", "Write short notes on (any TWO): Functions of commercial Bank."),
          q("2026", "5", "Define central bank. What are its functions? Explain."),
          P("Inflation", "Topic"),
          q("2023", "7", "Explain the causes and the adverse effects of high inflation, by considering the current global economic situation."),
          q("2025", "8(c)", "Write short notes on (any TWO): Inflation."),
          q("2026", "8(a)", "Write short notes (any two): Demand-pull inflation."),
          P("Balance of Trade and Balance of Payment", "Topic"),
          q("2024", "7", "Briefly explain the concepts and types of balance of trade and balance of payment."),
          q("2025", "8(b)", "Write short notes on (any TWO): Favorable Balance of payment."),
          q("2026", "8(b)", "Write short notes (any two): Balance of payment."),
          PageBreak(),
          P("Exam Priority Guide", "Unit"),
          P("High Priority - prepare first", "Topic"),
          P("<b>Unit 1:</b> Microeconomics and macroeconomics - meaning, distinction, issues, and macroeconomic goals.<br/><b>Unit 2:</b> Price, income, cross, and supply elasticity, especially numerical questions and interpretation.<br/><b>Unit 3:</b> Indifference curves, consumer equilibrium, income/price/substitution effects, and the law of diminishing marginal utility.<br/><b>Unit 4:</b> Cost and revenue curves, AC-MC and AR-MR relationships, and all cost numerical questions.<br/><b>Unit 5:</b> Perfect competition, monopoly, monopolistic competition, firm equilibrium, and price-output determination.<br/><b>Unit 7:</b> Functions of money, banking, inflation, and balance of payment.", "Question"),
          P("Medium Priority - revise after high priority", "Topic"),
          P("<b>Unit 6:</b> Circular flow, national-income concepts, and product/income/expenditure methods. This appears regularly, especially as a long numerical or explanatory question.<br/><b>Unit 5:</b> Supply-curve derivation and the MC-MR / TR-TC approaches.<br/><b>Unit 7:</b> Commercial bank, central bank, and balance of trade concepts.", "Question"),
          P("Low Priority - cover for complete preparation", "Topic"),
          P("Demand determinants; price-consumption curve; detailed LMC-LAC derivation; cartel pricing; and favourable balance of payment. These have appeared less often, but can still be asked as short or long questions.", "Question"),
          P("Priority is based on repetition in the supplied 2021-2026 papers. High priority means repeated across several years; it does not mean other syllabus topics can be skipped.", "Note"),
          PageBreak(),
          P("Repeated Topic Count", "Unit"),
          P("These are topic-family counts, not exact-sentence counts. A changed numerical, a different market structure, or a short-note option is counted when it tests the same syllabus topic.", "Note"),
          count_table([
              ["Topic family", "Years asked (out of 6)", "Question occurrences"],
              ["Consumer behaviour - utility, indifference curves and effects", "6", "11"],
              ["Money, banking, inflation and international trade", "6", "11"],
              ["Elasticity of demand and supply", "6", "10"],
              ["Market structure and price-output determination", "6", "11"],
              ["Cost and revenue curves", "6", "9"],
              ["Microeconomics and macroeconomics introduction", "6", "6"],
              ["National income accounting", "5", "6"],
          ]),
          Spacer(1, 4*mm),
          P("Exact wording is rarely repeated in these papers. The strong repetition is in the topic family - especially elasticity, consumer behaviour, costs, market structure, and money/banking.", "Note")]

styles.add(ParagraphStyle(name='Cell', parent=styles['Small'], fontSize=8, leading=10, spaceAfter=0))
# Restore the source short-note stem as a standalone, understandable question.
import re
for i, flowable in enumerate(story):
    if isinstance(flowable, Paragraph):
        text = re.sub(r'Write short notes? on \((?:Any Two|any TWO)\):|Write short notes \(any two\):', 'Write a short note on:', flowable.text)
        if text != flowable.text:
            story[i] = P(text, flowable.style.name)
story.insert(8, P('Editorial note: short-note options are written as standalone questions for clarity; in the original Q8, answer any two options. Year and subpart labels are retained. The obvious wording error in 2022 Q4 is corrected to "indifference curve approach". Numerical values are preserved.', 'Note'))
table_question = next(i for i, f in enumerate(story) if isinstance(f, Paragraph) and f.getPlainText().startswith('2023 - Q10:'))
story[table_question+2].setStyle(TableStyle([('TOPPADDING', (0,0), (-1,-1), 3), ('BOTTOMPADDING', (0,0), (-1,-1), 3)]))
story[table_question+4] = P(story[table_question+4].text, 'Small')
story[table_question:table_question+5] = [KeepTogether(story[table_question:table_question+5])]
from update_2026 import enrich
story = enrich(story, P, q, styles, 'economics')
doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=18*mm, rightMargin=18*mm, topMargin=18*mm, bottomMargin=19*mm, title="CAEC 353 Applied Economics Question Bank 2021-2026", author="Codex")
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
