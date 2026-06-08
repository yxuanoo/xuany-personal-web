# Navigation extraction
import re
with open('src/App.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()
for i, line in enumerate(lines):
    if 'type Page' in line or 'type Tab' in line:
        print(f'Line {i+1}: {line.strip()}')
