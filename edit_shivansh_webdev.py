import copy
import json
import shutil
import uuid
from pathlib import Path


PROJECT = Path(r"D:\CapCut Drafts\Shivansh_webdev")
ROOT_JSON = PROJECT / "draft_content.json"
TIMELINE_JSON = PROJECT / "Timelines" / "759F813D-D198-42ad-923A-D50FED9BFDEB" / "draft_content.json"
BACKUP_SUFFIX = ".pre_webdev_edit_backup"

FONT_BOLD = r"C:/Users/arvin/AppData/Local/Microsoft/Windows/Fonts/Inter-Bold.ttf"
FONT_EXTRABOLD = r"C:/Users/arvin/AppData/Local/Microsoft/Windows/Fonts/Inter-ExtraBold.ttf"
AMBER = [0.996078431372549, 0.6941176470588235, 0.00392156862745098]
WHITE = [1.0, 1.0, 1.0]
BLACK = [0.0, 0.0, 0.0]


def uid():
    return str(uuid.uuid4()).upper()


def load_json(path):
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def save_json(path, draft):
    with path.open("w", encoding="utf-8") as f:
        json.dump(draft, f, ensure_ascii=False, separators=(",", ":"))


def text_material(text, spans, font_size=15.0, box=False):
    mat = {
        "recognize_task_id": "",
        "id": uid(),
        "name": "",
        "recognize_text": "",
        "recognize_model": "",
        "punc_model": "",
        "type": "text",
        "content": json.dumps(
            {
                "text": text,
                "styles": [
                    {
                        "fill": {
                            "content": {
                                "render_type": "solid",
                                "solid": {"color": span["color"]},
                            }
                        },
                        "font": {
                            "path": span.get("font", FONT_EXTRABOLD),
                            "id": "",
                        },
                        "size": font_size,
                        "bold": True,
                        "useLetterColor": True,
                        "range": [span["start"], span["end"]],
                    }
                    for span in spans
                ],
            },
            separators=(",", ":"),
        ),
        "base_content": "",
        "words": {"start_time": [], "end_time": [], "text": []},
        "current_words": {"start_time": [], "end_time": [], "text": []},
        "global_alpha": 1.0,
        "combo_info": {"text_templates": []},
        "caption_template_info": {
            "resource_id": "",
            "third_resource_id": "",
            "resource_name": "",
            "category_id": "",
            "category_name": "",
            "effect_id": "",
            "request_id": "",
            "path": "",
            "is_new": False,
            "source_platform": 0,
        },
        "layer_weight": 1,
        "letter_spacing": -0.03,
        "text_curve": None,
        "text_loop_on_path": False,
        "offset_on_path": 0.0,
        "enable_path_typesetting": False,
        "line_spacing": 0.05,
        "has_shadow": False,
        "shadow_color": "#000000",
        "shadow_alpha": 0.0,
        "shadow_smoothing": 0.0,
        "shadow_distance": 0.0,
        "shadow_point": {"x": 0.0, "y": 0.0},
        "shadow_angle": 0.0,
        "shadow_thickness_projection_enable": False,
        "shadow_thickness_projection_angle": 0.0,
        "shadow_thickness_projection_distance": 0.0,
        "border_alpha": 1.0,
        "border_color": "",
        "border_width": 0.0,
        "border_mode": 0,
        "style_name": "",
        "text_color": "#ffffff",
        "text_alpha": 1.0,
        "font_name": "",
        "font_title": "none",
        "font_size": font_size,
        "font_path": spans[0].get("font", FONT_EXTRABOLD),
        "font_id": "",
        "font_resource_id": "",
        "initial_scale": 1.0,
        "font_url": "",
        "typesetting": 0,
        "alignment": 1,
        "line_feed": 1,
        "use_effect_default_color": False,
        "is_rich_text": True,
        "shape_clip_x": False,
        "shape_clip_y": False,
        "underline": False,
        "underline_width": 0.05,
        "underline_offset": 0.22,
        "sub_type": 0,
        "check_flag": 39,
        "text_size": int(font_size * 2),
        "font_category_name": "",
        "font_source_platform": 0,
        "font_third_resource_id": "",
        "font_category_id": "",
        "add_type": 0,
        "operation_type": 0,
        "recognize_type": 0,
        "fonts": [],
        "background_color": "",
        "background_alpha": 1.0,
        "background_style": 0,
        "background_round_radius": 0.0,
        "background_width": 0.14,
        "background_height": 0.14,
        "background_vertical_offset": 0.0,
        "background_horizontal_offset": 0.0,
        "background_fill": "",
        "single_char_bg_enable": box,
        "single_char_bg_color": "#feb101",
        "single_char_bg_alpha": 1.0,
        "single_char_bg_round_radius": 0.12,
        "single_char_bg_width": 0.20,
        "single_char_bg_height": 0.92,
        "single_char_bg_vertical_offset": 0.0,
        "single_char_bg_horizontal_offset": 0.0,
        "font_team_id": "",
        "tts_auto_update": False,
        "text_preset_resource_id": "",
        "group_id": "",
        "preset_id": "",
        "preset_name": "",
        "preset_category": "",
        "preset_category_id": "",
        "preset_index": 0,
        "preset_has_set_alignment": False,
        "force_apply_line_max_width": False,
        "language": "en",
        "relevance_segment": [],
        "original_size": [],
        "fixed_width": -1.0,
        "fixed_height": -1.0,
        "autoAdaptCanvasEnabled": False,
        "line_max_width": 0.82,
        "oneline_cutoff": False,
        "cutoff_postfix": "",
        "subtitle_template_original_fontsize": 0,
        "subtitle_keywords": None,
        "inner_padding": -1,
        "multi_language_current": "none",
        "source_from": "",
        "is_lyric_effect": False,
        "lyric_group_id": "",
        "lyrics_template": {
            "resource_id": "",
            "resource_name": "",
            "panel": "",
            "effect_id": "",
            "path": "",
            "category_id": "",
            "category_name": "",
            "request_id": "",
        },
        "is_batch_replace": False,
        "is_words_linear": False,
        "ssml_content": "",
        "subtitle_keywords_config": None,
        "sub_template_id": -1,
        "translate_original_text": "",
        "adjust_params": [],
    }
    return mat


def scale_keyframes(start_us, end_us, start_scale=1.06, end_scale=1.0):
    duration = end_us - start_us
    gid = uid()
    return [
        {
            "id": gid,
            "material_id": "",
            "property_type": "KFTypeScaleX",
            "keyframe_list": [
                {
                    "id": uid(),
                    "curveType": "FreeCurveIn",
                    "time_offset": 0,
                    "left_control": {"x": 0.0, "y": 0.0},
                    "right_control": {"x": float(duration * 0.4), "y": 0.0},
                    "values": [start_scale],
                    "string_value": "",
                    "graphID": "",
                },
                {
                    "id": uid(),
                    "curveType": "FreeCurveOut",
                    "time_offset": duration,
                    "left_control": {"x": -float(duration * 0.4), "y": 0.0},
                    "right_control": {"x": 0.0, "y": 0.0},
                    "values": [end_scale],
                    "string_value": "",
                    "graphID": uid(),
                },
            ],
        }
    ]


def text_segment(material_id, start_s, duration_s, scale=1.0, trans_y=-0.48):
    start_us = round(start_s * 1_000_000)
    duration_us = round(duration_s * 1_000_000)
    pop_us = round(0.17 * 1_000_000)
    seg = {
        "id": uid(),
        "source_timerange": None,
        "target_timerange": {"start": start_us, "duration": duration_us},
        "render_timerange": {"start": 0, "duration": 0},
        "desc": "",
        "state": 0,
        "speed": 1.0,
        "is_loop": False,
        "reverse": False,
        "clip": {
            "scale": {"x": scale, "y": scale},
            "rotation": 0.0,
            "rotation3d": [],
            "transform": {"x": 0.0, "y": trans_y},
            "flip": {"vertical": False, "horizontal": False},
            "alpha": 1.0,
        },
        "uniform_scale": {"on": True, "value": 1.0},
        "material_id": material_id,
        "extra_material_refs": [],
        "render_index": 15000,
        "keyframe_refs": [],
        "enable_lut": False,
        "enable_adjust": False,
        "enable_hsl": False,
        "visible": True,
        "group_id": "",
        "enable_color_curves": True,
        "enable_hsl_curves": True,
        "track_render_index": 3,
        "hdr_settings": None,
        "hdr_vivid_settings": None,
        "enable_color_wheels": True,
        "track_attribute": 0,
        "is_placeholder": False,
        "template_id": "",
        "enable_smart_color_adjust": False,
        "template_scene": "default",
        "common_keyframes": scale_keyframes(0, min(pop_us, duration_us), 1.06, 1.0),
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
    return seg


def add_alpha_fade(segment, duration_us=150_000):
    segment.setdefault("common_keyframes", [])
    segment["common_keyframes"].append(
        {
            "id": uid(),
            "material_id": "",
            "property_type": "KFTypeAlpha",
            "keyframe_list": [
                {
                    "id": uid(),
                    "curveType": "Linear",
                    "time_offset": 0,
                    "left_control": {"x": 0.0, "y": 0.0},
                    "right_control": {"x": float(duration_us), "y": 0.0},
                    "values": [0.0],
                    "string_value": "",
                    "graphID": "",
                },
                {
                    "id": uid(),
                    "curveType": "Linear",
                    "time_offset": duration_us,
                    "left_control": {"x": -float(duration_us), "y": 0.0},
                    "right_control": {"x": 0.0, "y": 0.0},
                    "values": [1.0],
                    "string_value": "",
                    "graphID": uid(),
                },
            ],
        }
    )


beats = [
    ("Making a good website is easy,", [WHITE], 0.4, 3.8, 1.0),
    ("but getting lakhs of customers", [AMBER], 4.2, 3.0, 1.08),
    ("is the hardest part.", [AMBER], 7.2, 3.0, 1.12),
    ("So, I solved that.", [WHITE, AMBER], 10.4, 3.2, 1.02),
    ("Hi, I'm Shivansh.", [WHITE], 13.8, 3.3, 1.08),
]


for path in (ROOT_JSON, TIMELINE_JSON):
    backup = path.with_name(path.name + BACKUP_SUFFIX)
    shutil.copy2(path, backup)

    draft = load_json(path)

    # Remove the existing music/audio track and remove audio materials.
    draft["tracks"] = [track for track in draft["tracks"] if track.get("type") != "audio"]
    materials = draft.setdefault("materials", {})
    materials["audios"] = []
    materials["audio_fades"] = []
    materials["audio_effects"] = []
    materials["beats"] = []

    # Remove old text tracks only; this project had no text tracks at inspection.
    draft["tracks"] = [track for track in draft["tracks"] if track.get("type") != "text"]

    # Rebuild the three visual segments to follow the spoken concepts.
    video_tracks = [track for track in draft["tracks"] if track.get("type") == "video"]
    main_segments = video_tracks[0].get("segments", []) if video_tracks else []
    if len(main_segments) != 2:
        raise RuntimeError("Unexpected main video track structure")

    screen_segment = main_segments[0]
    screen_segment["source_timerange"] = {"start": 333333, "duration": 7166667}
    screen_segment["target_timerange"] = {"start": 333333, "duration": 7166667}

    person_segment = main_segments[1]
    person_segment["source_timerange"] = {"start": 0, "duration": 8000000}
    person_segment["target_timerange"] = {"start": 10500000, "duration": 8000000}

    overlay_segments = video_tracks[1].get("segments", []) if len(video_tracks) > 1 else []
    if len(overlay_segments) != 1:
        raise RuntimeError("Unexpected customer/chart overlay structure")
    chart_segment = overlay_segments[0]
    chart_segment["source_timerange"] = {"start": 0, "duration": 3000000}
    chart_segment["target_timerange"] = {"start": 7500000, "duration": 3000000}
    add_alpha_fade(chart_segment)

    add_alpha_fade(person_segment)

    text_materials = []
    text_segments = []

    for index, (text, colors, start, duration, scale) in enumerate(beats):
        if text == "Making a good website is easy,":
            easy_start = text.lower().find("easy")
            spans = [
                {"start": 0, "end": easy_start, "color": WHITE, "font": FONT_BOLD},
                {"start": easy_start, "end": len(text), "color": AMBER, "font": FONT_EXTRABOLD},
            ]
            box = True
        elif len(colors) == 1:
            spans = [{"start": 0, "end": len(text), "color": colors[0], "font": FONT_EXTRABOLD}]
            box = colors[0] == AMBER
        else:
            solved_start = text.find("I solved")
            if solved_start == -1:
                spans = [{"start": 0, "end": len(text), "color": colors[0], "font": FONT_BOLD}]
            else:
                spans = [
                    {"start": 0, "end": solved_start, "color": colors[0], "font": FONT_BOLD},
                    {"start": solved_start, "end": len(text), "color": colors[1], "font": FONT_EXTRABOLD},
                ]
            box = False

        mat = text_material(text, spans, font_size=19.0 if len(text) <= 14 else 17.0, box=box)
        text_materials.append(mat)
        text_segments.append(text_segment(mat["id"], start, duration, scale=scale))

    materials["texts"] = text_materials
    draft["tracks"].append(
        {
            "id": uid(),
            "type": "text",
            "segments": text_segments,
            "flag": 0,
            "attribute": 0,
            "name": "Corrected Script",
            "is_default_name": False,
        }
    )

    draft["duration"] = 18500000
    draft["fps"] = 30.0

    save_json(path, draft)
    print(f"Updated {path}")
