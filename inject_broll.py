import json
import uuid
import copy
import sys

def make_uuid():
    return str(uuid.uuid4()).upper()

# Load sample templates
with open('sample_photo_material.json', 'r', encoding='utf-8') as f:
    BASE_PHOTO_MATERIAL = json.load(f)

with open('sample_photo_segment.json', 'r', encoding='utf-8') as f:
    BASE_PHOTO_SEGMENT = json.load(f)

# Images list with specs
# Canvas: 1080 x 1920 (9:16)
# Each image overlay:
# Scale & position:
# 1. BROLL_01_JOINT_REPLACEMENT.jpg (375x500)
#    Time: 3.18s to 5.20s (dur: 2.02s)
# 2. IMAGE_01_MOBILITY_PATIENT.png (941x1672)
#    Time: 11.66s to 14.26s (dur: 2.60s)
# 3. charitable_hospital_saharanpur.avif (1728x1296)
#    Time: 17.92s to 21.12s (dur: 3.20s)
# 4. BROLL_03_ARTHROSCOPY_SPORTS.png (941x1672)
#    Time: 26.10s to 28.50s (dur: 2.40s)
# 5. IMAGE_02_SPINE_ANATOMY.png (941x1672)
#    Time: 28.80s to 30.60s (dur: 1.80s)

BROLL_ITEMS = [
    {
        "name": "BROLL_01_JOINT_REPLACEMENT.jpg",
        "path": "C:/Users/arvin/Downloads/BROLL_01_JOINT_REPLACEMENT.jpg",
        "width": 375,
        "height": 500,
        "start_s": 3.18,
        "dur_s": 2.02,
        "start_scale": 1.05,
        "end_scale": 1.15
    },
    {
        "name": "IMAGE_01_MOBILITY_PATIENT.png",
        "path": "C:/Users/arvin/Downloads/IMAGE_01_MOBILITY_PATIENT.png",
        "width": 941,
        "height": 1672,
        "start_s": 11.66,
        "dur_s": 2.60,
        "start_scale": 1.02,
        "end_scale": 1.10
    },
    {
        "name": "charitable_hospital_saharanpur.avif",
        "path": "E:/shrai/website/hospital/public/hospital_assets/charitable_hospital_saharanpur.avif",
        "width": 1728,
        "height": 1296,
        "start_s": 17.92,
        "dur_s": 3.20,
        "start_scale": 1.15,
        "end_scale": 1.25
    },
    {
        "name": "BROLL_03_ARTHROSCOPY_SPORTS.png",
        "path": "C:/Users/arvin/Downloads/BROLL_03_ARTHROSCOPY_SPORTS.png",
        "width": 941,
        "height": 1672,
        "start_s": 26.10,
        "dur_s": 2.40,
        "start_scale": 1.02,
        "end_scale": 1.10
    },
    {
        "name": "IMAGE_02_SPINE_ANATOMY.png",
        "path": "C:/Users/arvin/Downloads/IMAGE_02_SPINE_ANATOMY.png",
        "width": 941,
        "height": 1672,
        "start_s": 28.80,
        "dur_s": 1.80,
        "start_scale": 1.02,
        "end_scale": 1.10
    }
]

def make_zoom_keyframes(start_scale, end_scale, dur_us):
    kf_group_id = make_uuid()
    kf1_id = make_uuid()
    kf2_id = make_uuid()
    
    kf1 = {
        "id": kf1_id,
        "curveType": "Line",
        "time_offset": 0,
        "left_control": {"x": 0.0, "y": 0.0},
        "right_control": {"x": 0.0, "y": 0.0},
        "values": [start_scale],
        "string_value": "",
        "graphID": ""
    }
    kf2 = {
        "id": kf2_id,
        "curveType": "Line",
        "time_offset": int(dur_us),
        "left_control": {"x": 0.0, "y": 0.0},
        "right_control": {"x": 0.0, "y": 0.0},
        "values": [end_scale],
        "string_value": "",
        "graphID": ""
    }
    
    return [
        {
            "id": kf_group_id,
            "material_id": "",
            "property_type": "KFTypeScaleX",
            "keyframe_list": [kf1, kf2]
        },
        {
            "id": make_uuid(),
            "material_id": "",
            "property_type": "KFTypeScaleY",
            "keyframe_list": [copy.deepcopy(kf1), copy.deepcopy(kf2)]
        }
    ]

def inject_broll_into_draft(draft_path):
    with open(draft_path, 'r', encoding='utf-8') as f:
        draft = json.load(f)

    # Shutter sound material info
    shutter_mat = next((a for a in draft['materials']['audios'] if a['name'] == 'Shutter'), None)
    shutter_seg_template = None
    for t in draft['tracks']:
        if t['type'] == 'audio':
            for s in t['segments']:
                if s['material_id'] == shutter_mat['id']:
                    shutter_seg_template = copy.deepcopy(s)
                    break
    
    # 1. Prepare Photo Materials and Segments
    broll_segments = []
    shutter_segments = []
    
    # Existing shutter segment is at 5.43s. We will replace or supplement it so each of the 5 B-roll starts has a shutter!
    for item in BROLL_ITEMS:
        # Create photo material
        mat = copy.deepcopy(BASE_PHOTO_MATERIAL)
        mat_id = make_uuid()
        mat['id'] = mat_id
        mat['type'] = 'photo'
        mat['path'] = item['path']
        mat['material_name'] = item['name']
        mat['width'] = item['width']
        mat['height'] = item['height']
        mat['duration'] = 10800000000
        
        draft['materials']['videos'].append(mat)
        
        # Supporting materials: speed, placeholder, canvas
        speed_id = make_uuid()
        draft['materials']['speeds'].append({
            "id": speed_id,
            "type": "speed",
            "mode": 0,
            "speed": 1.0,
            "curve_speed": None
        })
        
        ph_id = make_uuid()
        draft['materials']['placeholder_infos'].append({
            "id": ph_id,
            "type": "placeholder_info",
            "meta_type": "none",
            "res_path": "",
            "res_text": "",
            "error_path": "",
            "error_text": ""
        })
        
        canvas_id = make_uuid()
        draft['materials']['canvases'].append({
            "id": canvas_id,
            "type": "canvas_color",
            "color": "",
            "blur": 0.0,
            "image": "",
            "album_image": "",
            "image_id": "",
            "image_name": "",
            "source_platform": 0,
            "team_id": ""
        })
        
        # Build segment
        start_us = round(item['start_s'] * 1e6)
        dur_us = round(item['dur_s'] * 1e6)
        
        seg = copy.deepcopy(BASE_PHOTO_SEGMENT)
        seg['id'] = make_uuid()
        seg['material_id'] = mat_id
        seg['source_timerange'] = {
            "start": 0,
            "duration": int(dur_us)
        }
        seg['target_timerange'] = {
            "start": int(start_us),
            "duration": int(dur_us)
        }
        seg['clip'] = {
            "alpha": 1.0,
            "flip": {"horizontal": False, "vertical": False},
            "rotation": 0.0,
            "rotation3d": [],
            "scale": {"x": item['start_scale'], "y": item['start_scale']},
            "transform": {"x": 0.0, "y": 0.0}
        }
        seg['extra_material_refs'] = [speed_id, ph_id, canvas_id]
        seg['common_keyframes'] = make_zoom_keyframes(item['start_scale'], item['end_scale'], dur_us)
        
        broll_segments.append(seg)
        
        # Build Shutter Sound Segment at start of this B-roll
        if shutter_seg_template:
            s_seg = copy.deepcopy(shutter_seg_template)
            s_seg['id'] = make_uuid()
            s_seg['target_timerange'] = {
                "start": int(start_us),
                "duration": shutter_seg_template['target_timerange']['duration']
            }
            shutter_segments.append(s_seg)
            
    # 2. Put B-roll segments into Track 0 (the empty video track!)
    draft['tracks'][0]['segments'] = broll_segments
    draft['tracks'][0]['name'] = "B-Roll"
    
    # 3. Update Shutter Audio Track (Track 6) with all 5 shutter hits
    for t in draft['tracks']:
        if t['type'] == 'audio' and any(s['material_id'] == shutter_mat['id'] for s in t['segments']):
            t['segments'] = shutter_segments
            t['name'] = "Shutter FX"
            break

    with open(draft_path, 'w', encoding='utf-8') as f:
        json.dump(draft, f, ensure_ascii=False, indent=2)
    print("Successfully injected B-roll & Shutter FX into:", draft_path)

inject_broll_into_draft(r"D:\CapCut Drafts\Dr. Saamarthya Gupta\draft_content.json")
inject_broll_into_draft(r"D:\CapCut Drafts\Dr. Saamarthya Gupta\Timelines\8C21DECB-F79B-49c1-AEA2-E34576BFDA1A\draft_content.json")
print("ALL DONE!")
