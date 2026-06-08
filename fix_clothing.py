import sys, re

with open(sys.argv[1], 'rb') as f:
    content = f.read()

# Fix broken Unicode and template literal
# 1. Fix template literal: CATEGORY_TEMP[${result.suggestedTemp[0]}-]
# The ${ got mangled. Replace with proper concatenation
content = content.replace(b'CATEGORY_TEMP[${result.suggestedTemp[0]}-]', b'CATEGORY_TEMP[String(result.suggestedTemp[0]) + "-" + String(result.suggestedTemp[1])]')

# 2. Fix Chinese text that was corrupted
# Replace the bad bytes with the correct UTF-8
replacements = [
    (b'\xce\xb4\xd6\xaa', '\u672a\u77e5'.encode('utf-8')),
    (b'\xef\xbf\xbd\xef\xbf\xbd', '\u670d\u88c5'.encode('utf-8')),
    (b'\xd7\xb0', '\u670d\u88c5'.encode('utf-8')),
]
for old, new in replacements:
    content = content.replace(old, new)

with open(sys.argv[1], 'wb') as f:
    f.write(content)
print('Fixed successfully')
