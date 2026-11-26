from pypdf import PdfReader
from PIL import Image, ImageOps, ImageDraw
from pathlib import Path
import re
from update_2026 import ECONOMICS_TOPICS

pdf = PdfReader('output/pdf/CAEC353_Applied_Economics_Question_Bank_2021-2026.pdf')
text = '\n'.join(p.extract_text() for p in pdf.pages)
found = set(re.findall(r'(202[1-6]) - Q(\d+)', text))
expected = {(str(y), str(q)) for y in range(2021, 2027) for q in range(2, 12) if not (y == 2024 and q > 9)}
assert found == expected, (expected-found, found-expected)
refs = {tuple(r.split(':')) for _, rs in ECONOMICS_TOPICS for r in rs.split()}
assert refs == expected, (expected-refs, refs-expected)
assert 'Write a short note on: Balance of payment.' in text
assert 'modern-day economies' in text
assert 'Priority and Repetition Guide' in text
assert 'Repeated Topic Count' not in text
print(f'{len(pdf.pages)} pages; {len(found)} main questions; all topic references checked.')
for i,p in enumerate(pdf.pages):
    print(i+1, len(p.extract_text()), p.extract_text()[:90].replace('\n', ' | '))
files = sorted(Path('tmp/pdfs').glob('economics-final-*.png'))
for start in range(0,len(files),4):
    canvas = Image.new('RGB', (1200,1760), '#bcc5cc')
    draw = ImageDraw.Draw(canvas)
    for j, path in enumerate(files[start:start+4]):
        im = Image.open(path).convert('RGB')
        im.thumbnail((585,830))
        x,y = (j%2)*600+7, (j//2)*880+30
        canvas.paste(im,(x,y))
        draw.text((x,y-20),str(start+j+1),fill='black')
    canvas.save(f'tmp/pdfs/economics-contact-{start}.png')
