from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
from pypdf import PdfReader
names = ['CACS354_Advanced_Java', 'CACS351_Mobile_Programming']
for ix, name in enumerate(names):
    reader = PdfReader(f'output/pdf/{name}_Question_Bank_2021-2026.pdf')
    text = '\n'.join(p.extract_text() or '' for p in reader.pages)
    assert '2021 to 2026' in text
    assert 'Original 2026 Examination Paper' in text
    for number in range(2,12):
        assert f'2026 - Q{number}' in text, (name, number)
    print(name, len(reader.pages), 'pages; Q2-Q11 and original paper present')
    files = sorted(Path('tmp/pdfs').glob(f'qa2026-{ix}-*.png'))
    assert len(files) == len(reader.pages), (len(files), len(reader.pages))
    for start in range(0,len(files),4):
        canvas = Image.new('RGB',(1000,1450),'#D8DDE3')
        draw = ImageDraw.Draw(canvas)
        for n,path in enumerate(files[start:start+4]):
            im = Image.open(path).convert('RGB')
            im.thumbnail((490,690))
            x = (n%2)*500; y = (n//2)*725
            draw.text((x+12,y+5),path.stem,fill='black')
            canvas.paste(im,(x+(500-im.width)//2,y+25))
        canvas.save(f'tmp/pdfs/contact2026-{ix}-{start}.png')
