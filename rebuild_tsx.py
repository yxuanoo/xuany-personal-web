import os, json
BASE = 'src/components/clothes/intake'
os.makedirs(BASE, exist_ok=True)

# Helper: write file with UTF-8 encoding
def write_file(path, content):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'Wrote: {path}')

# Chinese text tokens
C = {
    'winter': chr(20908)+chr(23395),
    'spring': chr(26149)+chr(31179),
    'summer': chr(22799)+chr(23395),
    'four': chr(22235)+chr(23395),
    'upload': chr(19978)+chr(20256),
    'recognize': chr(35782)+chr(21035),
    'confirm': chr(30830)+chr(35748),
    'complete': chr(23436)+chr(25104),
    'upper': chr(19978)+chr(35013),
    'loading': chr(27491)+chr(22312)+chr(21152)+chr(36733)+'AI'+chr(27169)+chr(22411),
}

print('Script ready, call write functions')
print(C.get('winter'))
