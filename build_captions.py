import json
import uuid
import copy
import sys

# Paths to font files
FONT_BOLD = "C:/Users/arvin/AppData/Local/Microsoft/Windows/Fonts/Inter-Bold.ttf"
FONT_EXTRABOLD = "C:/Users/arvin/AppData/Local/Microsoft/Windows/Fonts/Inter-ExtraBold.ttf"

# Colors:
# White text: [1, 1, 1]
# Amber accent (#FEB101): [0.996078, 0.694118, 0.003922]
# Black keyword on amber box: [0, 0, 0]
AMBER_RGB = [0.996078431372549, 0.6941176470588235, 0.00392156862745098]
WHITE_RGB = [1.0, 1.0, 1.0]
BLACK_RGB = [0.0, 0.0, 0.0]

def make_uuid():
    return str(uuid.uuid4()).upper()

# Base templates loaded from sample
with open('sample_text_material.json', 'r', encoding='utf-8') as f:
    BASE_MATERIAL = json.load(f)

with open('sample_text_segment.json', 'r', encoding='utf-8') as f:
    BASE_SEGMENT = json.load(f)

def build_text_material(text, spans, font_size=15):
    """
    Builds a CapCut text material adhering strictly to CapCut 9.x schema.
    spans: list of dict(start, end, color_rgb, font_path, bold, bg_color_hex, bg_alpha)
    """
    mat = copy.deepcopy(BASE_MATERIAL)
    mat_id = make_uuid()
    mat['id'] = mat_id
    mat['type'] = 'text'
    mat['letter_spacing'] = -0.03
    mat['line_spacing'] = 0.05
    mat['alignment'] = 1  # Centered
    mat['text_color'] = '#ffffff'
    mat['font_path'] = spans[0]['font_path'] if spans else FONT_EXTRABOLD

    styles = []
    for sp in spans:
        st = {
            "fill": {
                "content": {
                    "render_type": "solid",
                    "solid": {
                        "color": sp['color_rgb']
                    }
                }
            },
            "font": {
                "path": sp['font_path'],
                "id": ""
            },
            "size": font_size,
            "bold": sp.get('bold', True),
            "useLetterColor": True,
            "range": [sp['start'], sp['end']]
        }
        styles.append(st)

    # Check if this material has amber keyword background
    has_amber_bg = any(sp.get('bg_color_hex') for sp in spans)
    if has_amber_bg:
        mat['single_char_bg_enable'] = True
        mat['single_char_bg_color'] = '#feb101'
        mat['single_char_bg_alpha'] = 1.0
        mat['single_char_bg_round_radius'] = 0.15
        mat['single_char_bg_width'] = 0.35
        mat['single_char_bg_height'] = 0.30

    content_dict = {
        "text": text,
        "styles": styles
    }
    mat['content'] = json.dumps(content_dict, separators=(',', ':'))
    return mat

def build_segment(material_id, start_us, dur_us, scale=1.0, trans_x=0.0, trans_y=-0.48, keyframes=None):
    """
    Builds a timeline segment on the text track.
    trans_y = -0.48 corresponds to lower-middle placement (y = 0.74 in 0..1 from top).
    """
    seg = copy.deepcopy(BASE_SEGMENT)
    seg['id'] = make_uuid()
    seg['material_id'] = material_id
    seg['target_timerange'] = {
        "start": int(start_us),
        "duration": int(dur_us)
    }
    seg['clip']['scale']['x'] = scale
    seg['clip']['scale']['y'] = scale
    seg['clip']['transform']['x'] = trans_x
    seg['clip']['transform']['y'] = trans_y
    seg['clip']['alpha'] = 1.0
    seg['uniform_scale']['on'] = True
    seg['uniform_scale']['value'] = 1.0
    seg['common_keyframes'] = keyframes if keyframes else []
    return seg

print('Helper functions defined successfully!')
