import json
import uuid
import copy
import os

FONT_BOLD = r"C:/Users/arvin/AppData/Local/Microsoft/Windows/Fonts/Inter-Bold.ttf"
FONT_EXTRABOLD = r"C:/Users/arvin/AppData/Local/Microsoft/Windows/Fonts/Inter-ExtraBold.ttf"

# Colors:
# White text: [1, 1, 1]
# Black text: [0, 0, 0]
# Amber accent: #FEB101 -> RGB [254/255, 177/255, 1/255] = [0.996078, 0.694118, 0.003922]
AMBER_RGB = [0.996078431372549, 0.6941176470588235, 0.00392156862745098]
WHITE_RGB = [1.0, 1.0, 1.0]
BLACK_RGB = [0.0, 0.0, 0.0]

def make_uuid():
    return str(uuid.uuid4()).upper()

# Let's inspect sample_text_material.json
with open('sample_text_material.json', 'r', encoding='utf-8') as f:
    BASE_MATERIAL = json.load(f)

with open('sample_text_segment.json', 'r', encoding='utf-8') as f:
    BASE_SEGMENT = json.load(f)

print('Loaded base templates!')
