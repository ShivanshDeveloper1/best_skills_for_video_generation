import copy
import json
import shutil
import uuid
from pathlib import Path


PROJECT = Path(r"D:\CapCut Drafts\Shivansh_webdev")
ROOT = PROJECT / "draft_content.json"
TIMELINE = PROJECT / "Timelines" / "759F813D-D198-42ad-923A-D50FED9BFDEB" / "draft_content.json"
BROLL = PROJECT / "Generated_Broll"
VOICE = PROJECT / "voiceover.wav"
SCRIPT = "Making a good website is easy, but getting lakhs of customers is the hardest part. So, I solved that. Hi, I'm Shivansh."
DURATION_US = 11538000


def uid():
    return str(uuid.uuid4()).upper()


def load(path):
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def save(path, draft):
    with path.open("w", encoding="utf-8") as f:
        json.dump(draft, f, ensure_ascii=False, separators=(",", ":"))


for path in (ROOT, TIMELINE):
    shutil.copy2(path, path.with_name(path.name + ".pre_broll_voice_backup"))


with open(r"E:\automations\video_creation\sample_photo_material.json", "r", encoding="utf-8") as f:
    PHOTO_MATERIAL_TEMPLATE = json.load(f)
with open(r"E:\automations\video_creation\sample_photo_segment.json", "r", encoding="utf-8") as f:
    PHOTO_SEGMENT_TEMPLATE = json.load(f)

REFERENCE = None
for reference_path in (
    Path(r"D:\CapCut Drafts\1030\Timelines\155D67E1-FBC5-43f2-A63E-91724D34CE17\draft_content.json"),
):
    if reference_path.exists():
        reference = load(reference_path)
        for audio in reference.get("materials", {}).get("audios", []):
            if audio.get("type") == "music" and audio.get("duration"):
                REFERENCE = audio
                break
if REFERENCE is None:
    raise RuntimeError("Could not find a verified local CapCut audio material template")


for path in (ROOT, TIMELINE):
    draft = load(path)
    materials = draft.setdefault("materials", {})
    for key in ("speeds", "placeholder_infos", "canvases", "videos", "audios", "loudnesses", "vocal_separations"):
        materials.setdefault(key, [])

    voice_material = copy.deepcopy(REFERENCE)
    voice_material["id"] = uid()
    voice_material["unique_id"] = ""
    voice_material["type"] = "music"
    voice_material["name"] = "Generated Voiceover - Shivansh"
    voice_material["duration"] = 10538277
    voice_material["path"] = str(VOICE).replace("\\", "/")
    voice_material["category_name"] = "local"
    voice_material["music_id"] = ""
    voice_material["resource_id"] = ""
    voice_material["query"] = ""
    voice_material["search_id"] = ""
    materials["audios"] = [item for item in materials["audios"] if item.get("name") != "Generated Voiceover - Shivansh"]
    materials["audios"].append(voice_material)

    voice_segment_template = {
        "id": uid(),
        "source_timerange": {"start": 0, "duration": 10538277},
        "target_timerange": {"start": 0, "duration": 10538277},
        "render_timerange": {"start": 0, "duration": 0},
        "desc": SCRIPT,
        "state": 0,
        "speed": 1.0,
        "is_loop": False,
        "is_tone_modify": False,
        "reverse": False,
        "intensifies_audio": False,
        "cartoon": False,
        "volume": 1.0,
        "last_nonzero_volume": 1.0,
        "clip": None,
        "uniform_scale": None,
        "material_id": voice_material["id"],
        "extra_material_refs": [],
        "render_index": 0,
        "keyframe_refs": [],
        "enable_lut": False,
        "enable_adjust": False,
        "enable_hsl": False,
        "visible": True,
        "group_id": "",
        "enable_color_curves": True,
        "enable_hsl_curves": True,
        "track_render_index": 2,
        "hdr_settings": None,
        "hdr_vivid_settings": None,
        "enable_color_wheels": True,
        "track_attribute": 0,
        "is_placeholder": False,
        "template_id": "",
        "enable_smart_color_adjust": False,
        "template_scene": "default",
        "common_keyframes": [],
        "caption_info": None,
        "responsive_layout": {
            "enable": False,
            "target_follow": "",
            "size_layout": 0,
            "horizontal_pos_layout": 0,
            "vertical_pos_layout": 0,
        },
        "enable_color_match_adjust": False,
        "enable_color_correct_adjust": False,
        "enable_adjust_mask": False,
        "raw_segment_id": "",
        "lyric_keyframes": None,
        "enable_video_mask": True,
        "digital_human_template_group_id": "",
        "color_correct_alg_result": "",
        "source": "segmentsourcenormal",
        "enable_mask_stroke": False,
        "enable_mask_shadow": False,
        "enable_color_adjust_pro": False,
        "segment_color_tag": "",
    }

    draft["tracks"] = [track for track in draft["tracks"] if track.get("type") != "audio"]
    draft["tracks"].append({
        "id": uid(),
        "type": "audio",
        "segments": [voice_segment_template],
        "flag": 0,
        "attribute": 0,
        "name": "Voiceover",
        "is_default_name": False,
    })

    broll_defs = [
        ("01_good_website.png", 0.4, 2.8, 0.72),
        ("02_customers_growth.png", 2.8, 3.0, 0.62),
        ("03_hardest_part.png", 5.8, 2.4, 0.72),
        ("04_solution.png", 8.2, 2.338277, 0.62),
    ]
    broll_segments = []

    for filename, start_s, duration_s, scale in broll_defs:
        photo = copy.deepcopy(PHOTO_MATERIAL_TEMPLATE)
        photo["id"] = uid()
        photo["unique_id"] = ""
        photo["type"] = "photo"
        photo["duration"] = 10800000000
        photo["path"] = str(BROLL / filename).replace("\\", "/")
        photo["media_path"] = ""
        photo["width"] = 1102
        photo["height"] = 1920
        photo["material_name"] = filename
        photo["category_name"] = "local"
        photo["check_flag"] = 62978047
        materials["videos"].append(photo)

        speed_id = uid()
        placeholder_id = uid()
        canvas_id = uid()
        materials["speeds"].append({"id": speed_id, "type": "speed", "mode": 0, "speed": 1.0, "curve_speed": None})
        materials["placeholder_infos"].append({
            "id": placeholder_id,
            "type": "placeholder_info",
            "meta_type": "none",
            "res_path": "",
            "res_text": "",
            "error_path": "",
            "error_text": "",
        })
        materials["canvases"].append({
            "id": canvas_id,
            "type": "canvas_color",
            "color": "",
            "blur": 0.0,
            "image": "",
            "album_image": "",
            "image_id": "",
            "image_name": "",
            "source_platform": 0,
            "team_id": "",
        })

        duration_us = round(duration_s * 1000000)
        segment = copy.deepcopy(PHOTO_SEGMENT_TEMPLATE)
        segment["id"] = uid()
        segment["source_timerange"] = {"start": 0, "duration": duration_us}
        segment["target_timerange"] = {"start": round(start_s * 1000000), "duration": duration_us}
        segment["material_id"] = photo["id"]
        segment["extra_material_refs"] = [speed_id, placeholder_id, canvas_id]
        segment["clip"] = {
            "scale": {"x": scale, "y": scale},
            "rotation": 0.0,
            "rotation3d": [],
            "transform": {"x": 0.0, "y": 0.08},
            "flip": {"vertical": False, "horizontal": False},
            "alpha": 0.92,
        }
        segment["uniform_scale"] = {"on": True, "value": 1.0}
        segment["render_index"] = 12
        segment["track_render_index"] = 1
        segment["common_keyframes"] = [
            {
                "id": uid(),
                "material_id": "",
                "property_type": "KFTypeScaleX",
                "keyframe_list": [
                    {"id": uid(), "curveType": "FreeCurveIn", "time_offset": 0,
                     "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
                     "values": [scale], "string_value": "", "graphID": ""},
                    {"id": uid(), "curveType": "FreeCurveOut", "time_offset": duration_us,
                     "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
                     "values": [scale * 1.04], "string_value": "", "graphID": uid()},
                ],
            },
            {
                "id": uid(),
                "material_id": "",
                "property_type": "KFTypeScaleY",
                "keyframe_list": [
                    {"id": uid(), "curveType": "FreeCurveIn", "time_offset": 0,
                     "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
                     "values": [scale], "string_value": "", "graphID": ""},
                    {"id": uid(), "curveType": "FreeCurveOut", "time_offset": duration_us,
                     "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
                     "values": [scale * 1.04], "string_value": "", "graphID": uid()},
                ],
            },
        ]
        broll_segments.append(segment)

    broll_track = {
        "id": uid(),
        "type": "video",
        "segments": broll_segments,
        "flag": 2,
        "attribute": 0,
        "name": "Generated B-Roll",
        "is_default_name": False,
    }
    draft["tracks"].append(broll_track)

    video_tracks = [track for track in draft["tracks"] if track.get("type") == "video"]
    for track in video_tracks:
        if track is broll_track:
            continue
        for segment in track.get("segments", []):
            if segment["material_id"] in {
                next((m["id"] for m in materials["videos"] if m.get("material_name") == "realpro.png"), ""),
                next((m["id"] for m in materials["videos"] if m.get("material_name") == "shivansh_webdeveloper.png"), ""),
            }:
                if segment["material_id"] in {
                    next((m["id"] for m in materials["videos"] if m.get("material_name") == "shivansh_webdeveloper.png"), "")
                }:
                    segment["target_timerange"] = {"start": 8200000, "duration": 3380000}
                    segment["source_timerange"] = {"start": 0, "duration": 3380000}

    text_track = next((track for track in draft["tracks"] if track.get("type") == "text"), None)
    if text_track:
        timings = [
            (400000, 2400000),
            (2800000, 3000000),
            (5800000, 2400000),
            (8200000, 1400000),
            (9600000, 1938277),
        ]
        for segment, (start, duration) in zip(text_track["segments"], timings):
            segment["target_timerange"] = {"start": start, "duration": duration}

    draft["duration"] = DURATION_US

    save(path, draft)
    print("Updated", path)
