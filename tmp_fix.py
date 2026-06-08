import sys
with open(sys.argv[1], 'rb') as f:
    content = f.read()
# Fix the broken template literal
old = b'temperature: CATEGORY_TEMP[\x24{result.suggestedTemp[0]}-]'
new = b'temperature: (()=>{var k=result.suggestedTemp[0]+"-"+result.suggestedTemp[1];return CATEGORY_TEMP[k]||"\u6625\u79cb";})()'
content = content.replace(old, new)
# Fix corrupted Chinese bytes - replace known bad patterns
corrupt = b'\xce\xb4\xd6\xaa\xef\xbf\xbd\xef\xbf\xbd\xd7\xb0'
fixed = b'\u672a\u77e5\u670d\u88c5'
content = content.replace(corrupt, fixed)
corrupt2 = b'\xef\xbf\xbd\xc2\xb9\xef\xbf\xbd\xef\xbf\xbd\xd0\xb2\xef\xbf\xbd'
fixed2 = b'\u8863\u67dc\u4e2d\u5c42'
content = content.replace(corrupt2, fixed2)
with open(sys.argv[1], 'wb') as f:
    f.write(content)
print('Fixed')
