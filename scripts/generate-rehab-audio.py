import os
import wave
import numpy as np

SAMPLE_RATE = 44100
DURATION = 12.0
NUM_SAMPLES = int(SAMPLE_RATE * DURATION)

t = np.linspace(0, DURATION, NUM_SAMPLES, endpoint=False)

def midi_to_freq(midi_note):
    return 440.0 * (2.0 ** ((midi_note - 69.0) / 12.0))

def warm_pad_voice(freq, time_arr, start_t, end_t, amp=1.0):
    """Generates a lush stereo warm cinematic string/pad voice with detuned oscillators."""
    mask = (time_arr >= start_t) & (time_arr < end_t)
    local_t = np.zeros_like(time_arr)
    local_t[mask] = time_arr[mask] - start_t
    dur = end_t - start_t

    # Smooth cinematic envelope with crossfade-friendly attack and release
    attack = min(0.45, dur * 0.25)
    release = min(0.65, dur * 0.3)
    env = np.zeros_like(time_arr)
    att_mask = mask & (local_t < attack)
    sus_mask = mask & (local_t >= attack) & (local_t < (dur - release))
    rel_mask = mask & (local_t >= (dur - release))

    env[att_mask] = 0.5 * (1.0 - np.cos(np.pi * local_t[att_mask] / attack))
    env[sus_mask] = 1.0
    env[rel_mask] = 0.5 * (1.0 + np.cos(np.pi * (local_t[rel_mask] - (dur - release)) / release))

    # Detuned oscillators for stereo width and string warmth
    detune_l = [0.996, 1.0, 1.003]
    detune_r = [0.997, 1.0, 1.004]

    sig_l = np.zeros_like(time_arr)
    sig_r = np.zeros_like(time_arr)

    # Vibrato
    vib = 1.0 + 0.0018 * np.sin(2.0 * np.pi * 4.8 * time_arr)

    for d_l, d_r in zip(detune_l, detune_r):
        f_l = freq * d_l
        f_r = freq * d_r
        # Fundamental + warm 2nd, 3rd, 4th harmonics (softened like bowed strings)
        sig_l += (
            0.60 * np.sin(2 * np.pi * f_l * time_arr * vib)
            + 0.25 * np.sin(2 * np.pi * (2 * f_l) * time_arr + 0.3)
            + 0.10 * np.sin(2 * np.pi * (3 * f_l) * time_arr + 0.7)
            + 0.05 * np.sin(2 * np.pi * (4 * f_l) * time_arr + 1.2)
        )
        sig_r += (
            0.60 * np.sin(2 * np.pi * f_r * time_arr * vib + 0.4)
            + 0.25 * np.sin(2 * np.pi * (2 * f_r) * time_arr + 0.9)
            + 0.10 * np.sin(2 * np.pi * (3 * f_r) * time_arr + 1.4)
            + 0.05 * np.sin(2 * np.pi * (4 * f_r) * time_arr + 2.0)
        )

    return sig_l * env * (amp / 3.0), sig_r * env * (amp / 3.0)

def piano_arpeggio_note(freq, time_arr, note_t, amp=0.15):
    """Emotional cinematic felt-piano / chime note."""
    mask = (time_arr >= note_t) & (time_arr < note_t + 2.2)
    lt = time_arr[mask] - note_t
    env = np.exp(-lt * 2.2) * (1.0 - np.exp(-lt * 140.0))
    tone = (
        0.70 * np.sin(2 * np.pi * freq * lt)
        + 0.20 * np.sin(2 * np.pi * freq * 2.0 * lt) * np.exp(-lt * 4.0)
        + 0.10 * np.sin(2 * np.pi * freq * 3.0 * lt) * np.exp(-lt * 6.0)
    )
    out_l = np.zeros_like(time_arr)
    out_r = np.zeros_like(time_arr)
    out_l[mask] = tone * env * amp * 0.95
    out_r[mask] = tone * env * amp * 1.05
    return out_l, out_r

def add_cinematic_impact(time_arr, hit_t, intensity=1.0):
    """Deep cinematic sub-bass drop + chest thud + metallic/airy impact transient."""
    dur = 1.15
    mask = (time_arr >= hit_t) & (time_arr < hit_t + dur)
    lt = time_arr[mask] - hit_t

    # 1. Sub-bass pitch drop (115 Hz -> 34 Hz)
    phase = 2.0 * np.pi * (34.0 * lt + (81.0 / 11.0) * (1.0 - np.exp(-11.0 * lt)))
    sub_env = np.exp(-lt * 3.4) * (1.0 - np.exp(-lt * 180.0))
    sub = np.tanh(1.6 * np.sin(phase)) * sub_env * 0.52 * intensity

    # 2. Punchy mid-low transient body (180 Hz -> 50 Hz fast)
    punch_phase = 2.0 * np.pi * (50.0 * lt + (130.0 / 28.0) * (1.0 - np.exp(-28.0 * lt)))
    punch_env = np.exp(-lt * 14.0) * (1.0 - np.exp(-lt * 300.0))
    punch = np.sin(punch_phase) * punch_env * 0.34 * intensity

    # 3. Cinematic orchestral/reverb tail (filtered stereo noise burst)
    rng_l = np.random.default_rng(int(hit_t * 1000) + 1)
    rng_r = np.random.default_rng(int(hit_t * 1000) + 2)
    noise_l = rng_l.standard_normal(len(lt))
    noise_r = rng_r.standard_normal(len(lt))
    # Simple moving-average lowpass for warm cinematic boom tail
    kernel_size = 18
    kernel = np.ones(kernel_size) / kernel_size
    tail_l = np.convolve(noise_l, kernel, mode="same") * np.exp(-lt * 5.5) * 0.18 * intensity
    tail_r = np.convolve(noise_r, kernel, mode="same") * np.exp(-lt * 5.5) * 0.18 * intensity

    out_l = np.zeros_like(time_arr)
    out_r = np.zeros_like(time_arr)
    out_l[mask] = sub + punch + tail_l
    out_r[mask] = sub + punch + tail_r
    return out_l, out_r

def add_whoosh(time_arr, center_t, dur=0.38, intensity=0.85, pan_dir=1):
    """Sharp, smooth stereo transition whoosh centered around scene cut."""
    start_t = max(0.0, center_t - dur * 0.55)
    end_t = min(DURATION, center_t + dur * 0.45)
    mask = (time_arr >= start_t) & (time_arr < end_t)
    lt = time_arr[mask] - start_t
    actual_dur = end_t - start_t
    if len(lt) == 0 or actual_dur <= 0:
        return np.zeros_like(time_arr), np.zeros_like(time_arr)

    norm_t = lt / actual_dur
    # Bell-shaped envelope peaking right at the transition
    env = np.sin(np.pi * norm_t) ** 2.2

    # Swept resonant tone + airy noise
    rng = np.random.default_rng(int(center_t * 1000) + 77)
    raw_noise = rng.standard_normal(len(lt))

    # Dynamic filter approximation via modulated carrier + smoothed noise
    sweep_freq = 160.0 + 950.0 * np.sin(np.pi * norm_t) ** 1.6
    sweep_phase = 2.0 * np.pi * np.cumsum(sweep_freq) / SAMPLE_RATE

    kernel_fast = np.ones(6) / 6.0
    airy = np.convolve(raw_noise, kernel_fast, mode="same")
    whoosh_mono = (0.55 * airy * (0.4 + 0.6 * np.sin(sweep_phase)) + 0.45 * np.sin(sweep_phase)) * env * 0.26 * intensity

    # Stereo panning movement across the frame
    pan = norm_t if pan_dir > 0 else (1.0 - norm_t)
    gain_l = np.cos(pan * np.pi * 0.5)
    gain_r = np.sin(pan * np.pi * 0.5)

    out_l = np.zeros_like(time_arr)
    out_r = np.zeros_like(time_arr)
    out_l[mask] = whoosh_mono * (0.35 + 0.65 * gain_l)
    out_r[mask] = whoosh_mono * (0.35 + 0.65 * gain_r)
    return out_l, out_r

def main():
    mix_l = np.zeros(NUM_SAMPLES, dtype=np.float64)
    mix_r = np.zeros(NUM_SAMPLES, dtype=np.float64)

    # 1. Emotional Cinematic Chord Progression synced to the 5 scenes:
    # Scene 1 (0.0 - 2.2s): C minor (C2, G2, C3, Eb3, G3) - Struggle ("YEARS OF KNEE PAIN.")
    # Scene 2 (1.8 - 4.2s): Ab major 7 (Ab1, Eb2, Ab2, C3, Eb3, G3) - Hope ("ONE DECISION TO CHANGE THE JOURNEY.")
    # Scene 3 (3.8 - 6.2s): Eb major (Eb2, Bb2, Eb3, G3, Bb3) - Trust ("Precision Care.")
    # Scene 4 (5.8 - 8.2s): Bb major (Bb1, F2, Bb2, D3, F3, A3) - Momentum ("Every Step Matters.")
    # Scene 5 (7.8 - 12.0s): C major uplifting triumph (C2, G2, C3, E3, G3, C4) - ("Succeed with Purpose.")
    chords = [
        (0.0, 2.3, [36, 43, 48, 51, 55], 0.24),
        (1.8, 4.3, [32, 39, 44, 48, 51, 55], 0.26),
        (3.8, 6.3, [39, 46, 51, 55, 58], 0.28),
        (5.8, 8.3, [34, 41, 46, 50, 53, 57], 0.30),
        (7.8, 12.0, [36, 43, 48, 52, 55, 60, 64], 0.34),
    ]

    for start_t, end_t, notes, amp in chords:
        per_note_amp = amp / np.sqrt(len(notes))
        for idx, midi_n in enumerate(notes):
            # Bass notes slightly stronger
            weight = 1.25 if idx < 2 else 0.9
            l, r = warm_pad_voice(midi_to_freq(midi_n), t, start_t, end_t, amp=per_note_amp * weight)
            mix_l += l
            mix_r += r

    # 2. Delicate inspiring piano/arp notes driving the emotional build
    arp_events = [
        # Scene 1
        (0.20, 60, 0.11), (0.70, 63, 0.09), (1.20, 67, 0.10), (1.65, 63, 0.08),
        # Scene 2
        (2.20, 63, 0.12), (2.70, 68, 0.10), (3.20, 67, 0.11), (3.65, 63, 0.09),
        # Scene 3
        (4.20, 67, 0.13), (4.70, 70, 0.11), (5.20, 75, 0.12), (5.65, 70, 0.10),
        # Scene 4
        (6.20, 70, 0.14), (6.70, 74, 0.12), (7.20, 77, 0.14), (7.65, 74, 0.12),
        # Scene 5 (Uplifting C major resolution)
        (8.20, 72, 0.16), (8.70, 76, 0.14), (9.20, 79, 0.16), (9.80, 84, 0.17),
        (10.40, 79, 0.13), (10.95, 76, 0.12),
    ]
    for note_t, midi_n, amp in arp_events:
        l, r = piano_arpeggio_note(midi_to_freq(midi_n), t, note_t, amp=amp)
        mix_l += l
        mix_r += r

    # 3. Synchronized Transition Whooshes (at scene cuts: 0.05s, 2.0s, 4.0s, 6.0s, 8.0s)
    whooshes = [
        (0.12, 0.30, 0.70, 1),
        (2.00, 0.38, 0.90, -1),
        (4.00, 0.38, 0.90, 1),
        (6.00, 0.38, 0.95, -1),
        (8.00, 0.45, 1.05, 1),
    ]
    for center_t, dur, inten, pdir in whooshes:
        l, r = add_whoosh(t, center_t, dur=dur, intensity=inten, pan_dir=pdir)
        mix_l += l
        mix_r += r

    # 4. Deep Cinematic Impacts & Bass Hits synchronized with subject pop-out + headline slam
    # Pop-out & Headline impact timings inside each scene:
    # Scene 1: 0.18s | Scene 2: 2.18s | Scene 3: 4.18s | Scene 4: 6.18s | Scene 5: 8.22s
    impacts = [
        (0.18, 0.95),
        (2.18, 1.00),
        (4.18, 1.00),
        (6.18, 1.05),
        (8.22, 1.15),
    ]
    for hit_t, inten in impacts:
        l, r = add_cinematic_impact(t, hit_t, intensity=inten)
        mix_l += l
        mix_r += r

    # 5. Master fade-in (0.0 -> 0.08s) and smooth professional finish fade-out (11.2 -> 12.0s)
    master_env = np.ones(NUM_SAMPLES, dtype=np.float64)
    fade_in_samples = int(0.08 * SAMPLE_RATE)
    fade_out_samples = int(0.85 * SAMPLE_RATE)
    master_env[:fade_in_samples] = np.linspace(0.0, 1.0, fade_in_samples)
    master_env[-fade_out_samples:] = 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, fade_out_samples)))

    mix_l *= master_env
    mix_r *= master_env

    # Soft mastering limiter to prevent clipping while preserving punch
    peak = max(np.max(np.abs(mix_l)), np.max(np.abs(mix_r)), 1e-6)
    mix_l = np.tanh((mix_l / peak) * 1.25) / np.tanh(1.25) * 0.92
    mix_r = np.tanh((mix_r / peak) * 1.25) / np.tanh(1.25) * 0.92

    out_dir = os.path.join("public", "generated", "audio")
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "rehab_soundtrack.wav")

    stereo = np.empty((NUM_SAMPLES * 2,), dtype=np.int16)
    stereo[0::2] = np.clip(mix_l * 32767.0, -32768, 32767).astype(np.int16)
    stereo[1::2] = np.clip(mix_r * 32767.0, -32768, 32767).astype(np.int16)

    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(stereo.tobytes())

    print(f"Generated cinematic soundtrack & SFX: {out_path} ({DURATION}s)")

if __name__ == "__main__":
    main()
