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

def make_scale_keyframes(start_scale, end_scale, dur_us):
    """
    Ease-out scale pop keyframe pair.
    """
    kf_group_id = make_uuid()
    kf1_id = make_uuid()
    kf2_id = make_uuid()
    
    kf1 = {
        "id": kf1_id,
        "curveType": "FreeCurveIn",
        "time_offset": 0,
        "left_control": {"x": 0.0, "y": 0.0},
        "right_control": {"x": float(dur_us * 0.4), "y": 0.0},
        "values": [start_scale],
        "string_value": "",
        "graphID": ""
    }
    kf2 = {
        "id": kf2_id,
        "curveType": "FreeCurveOut",
        "time_offset": int(dur_us),
        "left_control": {"x": -float(dur_us * 0.4), "y": 0.0},
        "right_control": {"x": 0.0, "y": 0.0},
        "values": [end_scale],
        "string_value": "",
        "graphID": make_uuid()
    }
    
    return [{
        "id": kf_group_id,
        "material_id": "",
        "property_type": "KFTypeScaleX",
        "keyframe_list": [kf1, kf2]
    }]

# Now let's assemble all 11 beats!
# Timeline fps: 30.0 fps (33,333 us per frame)

caption_segments = []
caption_materials = []

def add_caption_beat(text, spans, start_s, dur_s, scale=1.0, pop=False, pop_scale=1.06, pop_dur_s=0.17):
    start_us = round(start_s * 1e6)
    dur_us = round(dur_s * 1e6)
    mat = build_text_material(text, spans)
    kfs = []
    if pop:
        pop_dur_us = round(pop_dur_s * 1e6)
        kfs = make_scale_keyframes(scale * pop_scale, scale, pop_dur_us)
    seg = build_segment(mat['id'], start_us, dur_us, scale=scale, trans_x=0.0, trans_y=-0.48, keyframes=kfs)
    caption_materials.append(mat)
    caption_segments.append(seg)

# ----------------------------------------------------
# BEAT 1: *Dr.* Saamarthya Gupta (Start 0.38s, dur 2.80s -> end 3.18s)
# Phase A (0.38s - 0.90s, dur 0.52s): "Dr." zoom on amber box
add_caption_beat(
    "Dr.",
    [{"start": 0, "end": 3, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"}],
    0.38, 0.52, scale=1.15, pop=True, pop_scale=1.25, pop_dur_s=0.40
)
# Phase B (0.90s - 1.50s, dur 0.60s): "Dr. Saamarthya" typing tail
add_caption_beat(
    "Dr. Saamarthya",
    [
        {"start": 0, "end": 3, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"},
        {"start": 3, "end": 15, "color_rgb": WHITE_RGB, "font_path": FONT_BOLD}
    ],
    0.90, 0.60, scale=1.0
)
# Phase C (1.50s - 2.80s, dur 1.30s): "Dr. Saamarthya Gupta" with amber hop on Gupta
add_caption_beat(
    "Dr. Saamarthya Gupta",
    [
        {"start": 0, "end": 3, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"},
        {"start": 3, "end": 16, "color_rgb": WHITE_RGB, "font_path": FONT_BOLD},
        {"start": 16, "end": 20, "color_rgb": AMBER_RGB, "font_path": FONT_BOLD}
    ],
    1.50, 1.30, scale=0.95
)

# ----------------------------------------------------
# BEAT 2: *Orthopaedic* Surgeon (Start 3.18s, dur 2.02s -> end 5.20s)
# Phase A (3.18s - 3.75s, dur 0.57s): "Orthopaedic" zoom on amber box
add_caption_beat(
    "Orthopaedic",
    [{"start": 0, "end": 11, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"}],
    3.18, 0.57, scale=1.10, pop=True, pop_scale=1.20, pop_dur_s=0.35
)
# Phase B (3.75s - 5.20s, dur 1.45s): "Orthopaedic Surgeon" with amber hop on Surgeon
add_caption_beat(
    "Orthopaedic Surgeon",
    [
        {"start": 0, "end": 11, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"},
        {"start": 11, "end": 12, "color_rgb": WHITE_RGB, "font_path": FONT_BOLD},
        {"start": 12, "end": 19, "color_rgb": AMBER_RGB, "font_path": FONT_BOLD}
    ],
    3.75, 1.45, scale=0.95
)

# ----------------------------------------------------
# BEAT 3: Joint Replacements (Start 5.20s, dur 2.00s -> end 7.20s)
# Phase A (5.20s - 5.75s, dur 0.55s): "Joint" rises
add_caption_beat(
    "Joint",
    [{"start": 0, "end": 5, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD}],
    5.20, 0.55, scale=1.05, pop=True, pop_scale=1.10, pop_dur_s=0.20
)
# Phase B (5.75s - 7.20s, dur 1.45s): "Joint Replacements" with amber hop on Replacements
add_caption_beat(
    "Joint Replacements",
    [
        {"start": 0, "end": 5, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD},
        {"start": 5, "end": 6, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD},
        {"start": 6, "end": 18, "color_rgb": AMBER_RGB, "font_path": FONT_EXTRABOLD}
    ],
    5.75, 1.45, scale=0.95
)

# ----------------------------------------------------
# BEAT 4: *10+ Years* Experience (Start 7.20s, dur 2.80s -> end 10.00s)
# Phase A (7.20s - 7.85s, dur 0.65s): "10+ Years" zoom on amber box
add_caption_beat(
    "10+ Years",
    [{"start": 0, "end": 9, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"}],
    7.20, 0.65, scale=1.10, pop=True, pop_scale=1.20, pop_dur_s=0.35
)
# Phase B (7.85s - 10.00s, dur 2.15s): "10+ Years Experience" with amber hop on Experience
add_caption_beat(
    "10+ Years Experience",
    [
        {"start": 0, "end": 9, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"},
        {"start": 9, "end": 10, "color_rgb": WHITE_RGB, "font_path": FONT_BOLD},
        {"start": 10, "end": 20, "color_rgb": AMBER_RGB, "font_path": FONT_BOLD}
    ],
    7.85, 2.15, scale=0.95
)

# ----------------------------------------------------
# BEAT 5: Mobility is Life (Start 11.66s, dur 2.60s -> end 14.26s)
# Phase A (11.66s - 12.30s, dur 0.64s): "Mobility"
add_caption_beat(
    "Mobility",
    [{"start": 0, "end": 8, "color_rgb": AMBER_RGB, "font_path": FONT_EXTRABOLD}],
    11.66, 0.64, scale=1.10, pop=True, pop_scale=1.15, pop_dur_s=0.25
)
# Phase B (12.30s - 14.26s, dur 1.96s): "Mobility is Life"
add_caption_beat(
    "Mobility is Life",
    [
        {"start": 0, "end": 8, "color_rgb": AMBER_RGB, "font_path": FONT_EXTRABOLD},
        {"start": 8, "end": 12, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD},
        {"start": 12, "end": 16, "color_rgb": AMBER_RGB, "font_path": FONT_EXTRABOLD}
    ],
    12.30, 1.96, scale=1.0
)

# ----------------------------------------------------
# BEAT 6: *Saharanpur* Charitable Hospital (Start 17.92s, dur 3.20s -> end 21.12s)
# Phase A (17.92s - 18.60s, dur 0.68s): "Saharanpur" zoom on amber box
add_caption_beat(
    "Saharanpur",
    [{"start": 0, "end": 10, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"}],
    17.92, 0.68, scale=1.10, pop=True, pop_scale=1.20, pop_dur_s=0.35
)
# Phase B (18.60s - 21.12s, dur 2.52s): "Saharanpur Charitable Hospital" with amber hop
add_caption_beat(
    "Saharanpur Charitable Hospital",
    [
        {"start": 0, "end": 10, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"},
        {"start": 10, "end": 21, "color_rgb": WHITE_RGB, "font_path": FONT_BOLD},
        {"start": 21, "end": 30, "color_rgb": AMBER_RGB, "font_path": FONT_BOLD}
    ],
    18.60, 2.52, scale=0.88
)

# ----------------------------------------------------
# BEAT 7: *Recent* Advances (Start 21.80s, dur 2.20s -> end 24.00s)
# Phase A (21.80s - 22.40s, dur 0.60s): "Recent" zoom on amber box
add_caption_beat(
    "Recent",
    [{"start": 0, "end": 6, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"}],
    21.80, 0.60, scale=1.15, pop=True, pop_scale=1.25, pop_dur_s=0.35
)
# Phase B (22.40s - 24.00s, dur 1.60s): "Recent Advances" with amber hop
add_caption_beat(
    "Recent Advances",
    [
        {"start": 0, "end": 6, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"},
        {"start": 6, "end": 7, "color_rgb": WHITE_RGB, "font_path": FONT_BOLD},
        {"start": 7, "end": 15, "color_rgb": AMBER_RGB, "font_path": FONT_BOLD}
    ],
    22.40, 1.60, scale=1.0
)

# ----------------------------------------------------
# BEAT 8: *Advanced* Joint Care (Start 24.58s, dur 2.00s -> end 26.58s)
# Phase A (24.58s - 25.15s, dur 0.57s): "Advanced" zoom on amber box
add_caption_beat(
    "Advanced",
    [{"start": 0, "end": 8, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"}],
    24.58, 0.57, scale=1.10, pop=True, pop_scale=1.20, pop_dur_s=0.35
)
# Phase B (25.15s - 26.58s, dur 1.43s): "Advanced Joint Care" with amber hop on Joint Care
add_caption_beat(
    "Advanced Joint Care",
    [
        {"start": 0, "end": 8, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"},
        {"start": 8, "end": 9, "color_rgb": WHITE_RGB, "font_path": FONT_BOLD},
        {"start": 9, "end": 19, "color_rgb": AMBER_RGB, "font_path": FONT_BOLD}
    ],
    25.15, 1.43, scale=0.95
)

# ----------------------------------------------------
# BEAT 9: Sports Injury & Arthroscopy (Start 26.60s, dur 2.20s -> end 28.80s)
# Phase A (26.60s - 27.20s, dur 0.60s): "Sports Injury"
add_caption_beat(
    "Sports Injury",
    [{"start": 0, "end": 13, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD}],
    26.60, 0.60, scale=1.05, pop=True, pop_scale=1.10, pop_dur_s=0.20
)
# Phase B (27.20s - 28.80s, dur 1.60s): "Sports Injury & Arthroscopy"
add_caption_beat(
    "Sports Injury & Arthroscopy",
    [
        {"start": 0, "end": 13, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD},
        {"start": 13, "end": 16, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD},
        {"start": 16, "end": 27, "color_rgb": AMBER_RGB, "font_path": FONT_EXTRABOLD}
    ],
    27.20, 1.60, scale=0.88
)

# ----------------------------------------------------
# BEAT 10: Spine Issues (Start 28.80s, dur 1.80s -> end 30.60s)
# Phase A (28.80s - 29.30s, dur 0.50s): "Spine"
add_caption_beat(
    "Spine",
    [{"start": 0, "end": 5, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD}],
    28.80, 0.50, scale=1.10, pop=True, pop_scale=1.15, pop_dur_s=0.20
)
# Phase B (29.30s - 30.60s, dur 1.30s): "Spine Issues"
add_caption_beat(
    "Spine Issues",
    [
        {"start": 0, "end": 5, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD},
        {"start": 5, "end": 6, "color_rgb": WHITE_RGB, "font_path": FONT_EXTRABOLD},
        {"start": 6, "end": 12, "color_rgb": AMBER_RGB, "font_path": FONT_EXTRABOLD}
    ],
    29.30, 1.30, scale=1.05
)

# ----------------------------------------------------
# BEAT 11: *Best Quality* Care (Start 30.72s, dur 2.80s -> end 33.52s)
# Phase A (30.72s - 31.40s, dur 0.68s): "Best Quality" zoom on amber box
add_caption_beat(
    "Best Quality",
    [{"start": 0, "end": 12, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"}],
    30.72, 0.68, scale=1.10, pop=True, pop_scale=1.20, pop_dur_s=0.35
)
# Phase B (31.40s - 33.52s, dur 2.12s): "Best Quality Care" with amber hop on Care
add_caption_beat(
    "Best Quality Care",
    [
        {"start": 0, "end": 12, "color_rgb": BLACK_RGB, "font_path": FONT_EXTRABOLD, "bg_color_hex": "#feb101"},
        {"start": 12, "end": 13, "color_rgb": WHITE_RGB, "font_path": FONT_BOLD},
        {"start": 13, "end": 17, "color_rgb": AMBER_RGB, "font_path": FONT_BOLD}
    ],
    31.40, 2.12, scale=1.0
)

print(f"Generated {len(caption_segments)} segments across {len(caption_materials)} materials.")

# Create the dedicated text track
text_track = {
    "attribute": 0,
    "flag": 0,
    "id": make_uuid(),
    "is_default_name": True,
    "name": "Text",
    "segments": caption_segments,
    "type": "text"
}

# Function to apply to a draft_content.json file
def apply_to_draft(draft_path):
    with open(draft_path, 'r', encoding='utf-8') as f:
        draft = json.load(f)
    
    # 1. Add materials
    if 'materials' not in draft:
        draft['materials'] = {}
    if 'texts' not in draft['materials']:
        draft['materials']['texts'] = []
    
    draft['materials']['texts'].extend(caption_materials)
    
    # 2. Add text track to tracks
    # We put it on top of existing tracks
    draft['tracks'].append(text_track)
    
    with open(draft_path, 'w', encoding='utf-8') as f:
        json.dump(draft, f, ensure_ascii=False, indent=2)
    print(f"Applied successfully to: {draft_path}")

# Execute on both root and timeline drafts
apply_to_draft(r"D:\CapCut Drafts\Dr. Saamarthya Gupta\draft_content.json")
apply_to_draft(r"D:\CapCut Drafts\Dr. Saamarthya Gupta\Timelines\8C21DECB-F79B-49c1-AEA2-E34576BFDA1A\draft_content.json")
print("ALL DONE!")
