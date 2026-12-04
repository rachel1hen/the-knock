"""The film's sound: score, foley and voices, mixed to one track.

    node tools/py.mjs tools/mix.py

Everything here is made in code: a drone with a pulse that comes in at the
knock, the room's small noises, and the twenty-eight speeches with their
places on the clock. No samples, no music library.

Writes out/mix.wav (48 kHz stereo).
"""

import json
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'out')
VOICES = os.path.join(OUT, 'voices')
SR = 48000

# The film's pulse: 4/4 at 66, the same grid the chapter's beats sit on.
BPM = 66.0
BEAT = 60.0 / BPM


def read_wav(path):
    with wave.open(path, 'rb') as w:
        n = w.getnframes()
        ch = w.getnchannels()
        rate = w.getframerate()
        raw = w.readframes(n)
    a = np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768.0
    if ch > 1:
        a = a.reshape(-1, ch).mean(axis=1)
    if rate != SR:
        idx = np.linspace(0, len(a) - 1, int(len(a) * SR / rate), endpoint=False)
        a = np.interp(idx, np.arange(len(a)), a).astype(np.float32)
    return a


def write_wav(path, a, sr=SR):
    a = np.clip(a, -0.98, 0.98)
    pcm = (a * 32767.0).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def t_envelope(n, attack=0.01, decay=0.3, sustain=0.0, release=0.1):
    a = max(1, int(attack * SR))
    d = max(1, int(decay * SR))
    r = max(1, int(release * SR))
    s = max(0, n - a - d - r)
    return np.concatenate([
        np.linspace(0, 1, a, endpoint=False),
        np.linspace(1, sustain, d, endpoint=False) if s == 0 else np.concatenate([
            np.linspace(1, sustain, d // 2, endpoint=False),
            np.full(s, sustain),
            np.linspace(sustain, 0, d - d // 2 + r, endpoint=False)[: d - d // 2 + r],
        ]),
        np.zeros(0),
    ])[:n] if s == 0 else np.concatenate([
        np.linspace(0, 1, a, endpoint=False),
        np.linspace(1, sustain, d // 2, endpoint=False),
        np.full(s, sustain),
        np.linspace(sustain, 0, d - d // 2 + r, endpoint=False)[: d - d // 2 + r],
    ])[:n]


def tone(freq, dur, amp=0.2, harmonics=(1.0,), detune=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    a = np.zeros(n)
    for i, h in enumerate(harmonics):
        f = freq * (i + 1) + detune * (i + 1)
        a += amp * (h / (i + 1)) * np.sin(2 * np.pi * f * t + i * 0.7)
    return a


def noise(dur, amp=0.2, decay=6.0, lp=0.3):
    n = int(dur * SR)
    rng = np.random.default_rng(7)
    x = rng.standard_normal(n).astype(np.float32)
    # a cheap low-pass: moving average
    k = max(1, int(lp * SR * 0.01))
    x = np.convolve(x, np.ones(k) / k, mode='same')
    e = np.exp(-decay * np.arange(n) / SR)
    return x * e * amp


def place(buf, at, audio, gain=1.0):
    i = int(at * SR)
    if i < 0:
        audio = audio[-i:]
        i = 0
    j = min(len(buf), i + len(audio))
    if j > i:
        buf[i:j] += audio[: j - i] * gain
    return buf


def main():
    clock = json.load(open(os.path.join(OUT, 'clock.json'), encoding='utf-8'))
    total = clock['end'] + 3.0
    N = int(total * SR)
    score = np.zeros(N, dtype=np.float32)
    foley = np.zeros(N, dtype=np.float32)
    voices = np.zeros(N, dtype=np.float32)

    # where each line sits on the clock
    at = {b['n']: b for b in clock['lines']}

    # —— the drone: the room's own note, from the first beat to the end ——
    drone_start = at[1]['t0']
    drone_len = total - drone_start - 2.0
    n = int(drone_len * SR)
    t = np.arange(n) / SR
    drone = 0.11 * np.sin(2 * np.pi * 55.0 * t) + 0.07 * np.sin(2 * np.pi * 55.6 * t) + 0.035 * np.sin(2 * np.pi * 110.0 * t)
    trem = 0.85 + 0.15 * np.sin(2 * np.pi * 0.18 * t)
    fade = np.clip(t / 3.0, 0, 1) * np.clip((drone_len - t) / 3.0, 0, 1)
    score = place(score, drone_start, drone * trem * fade, 1.0)

    # a fifth above, only once the money is on the floor
    fifth_start = at[21]['t0']
    n5 = int((total - fifth_start - 3.0) * SR)
    t5 = np.arange(n5) / SR
    fifth = 0.05 * np.sin(2 * np.pi * 82.5 * t5) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t5))
    score = place(score, fifth_start, fifth, 1.0)

    # —— the pulse: enters at the knock, thins at the end ——
    knock_t = at[4]['t0']
    end_t = at[71]['t0']
    t = knock_t
    while t < end_t:
        section = 'thin'
        if at[26]['t0'] <= t < at[46]['t0']:
            section = 'mid'
        elif at[46]['t0'] <= t < at[64]['t0']:
            section = 'hard'
        elif t >= at[69]['t0']:
            section = 'sparse'
        if section != 'sparse' or int((t - knock_t) / BEAT) % 4 == 0:
            amp = {'thin': 0.05, 'mid': 0.085, 'hard': 0.13}.get(section, 0.05)
            hit = tone(110, 0.5, amp, (1.0, 0.25, 0.08))
            hit = hit * np.exp(-9 * np.arange(len(hit)) / SR)
            score = place(score, t, hit, 1.0)
        t += BEAT

    # —— the cold: Chen Ping's threat at line 46 ——
    cold_t = at[46]['t0']
    swell_len = at[54]['t0'] - cold_t
    n = int(swell_len * SR)
    t = np.arange(n) / SR
    shimmer = 0.05 * np.sin(2 * np.pi * 1760 * t + 2.2 * np.sin(2 * np.pi * 0.7 * t))
    rise = np.clip(t / max(0.5, swell_len * 0.8), 0, 1) ** 0.7
    score = place(score, cold_t, shimmer * rise, 1.0)
    score = place(score, cold_t, 0.09 * np.sin(2 * np.pi * 41.2 * np.arange(int(swell_len * SR)) / SR) * rise, 1.0)

    # —— the white light at line 62 ——
    flash_t = at[62]['t0']
    score = place(score, flash_t, tone(2637, 1.4, 0.07, (1.0, 0.3)) * np.exp(-3.2 * np.arange(int(1.4 * SR)) / SR), 1.0)
    score = place(score, flash_t, noise(0.5, 0.10, 7.0, 0.15), 1.0)

    # —— foley ——
    # the knock: three hits on the door
    for i, off in enumerate([0.0, 0.42, 0.78]):
        k = noise(0.28, 0.42, 16.0, 0.06)
        k = k + 0.25 * np.sin(2 * np.pi * 92 * np.arange(len(k)) / SR) * np.exp(-22 * np.arange(len(k)) / SR)
        foley = place(foley, knock_t + off, k, 1.0)

    # the door opening
    foley = place(foley, at[10]['t0'] + 0.6, noise(0.9, 0.10, 3.0, 0.9), 1.0)
    foley = place(foley, at[10]['t0'] + 0.65, tone(180, 0.5, 0.05, (1.0, 0.4)), 1.0)

    # the bag, the money, the coins
    foley = place(foley, at[21]['t0'] + 0.4, noise(1.4, 0.09, 2.2, 1.2), 1.0)
    foley = place(foley, at[21]['t0'] + 0.9, noise(0.8, 0.07, 5.0, 0.25), 1.0)

    # the kick
    kick_t = at[26]['t0'] + 0.5
    thump = tone(58, 0.5, 0.55, (1.0, 0.5, 0.2))
    thump = thump * np.exp(-11 * np.arange(len(thump)) / SR)
    foley = place(foley, kick_t, thump, 1.0)
    foley = place(foley, kick_t, noise(0.22, 0.30, 18.0, 0.12), 1.0)

    # the punch and the kick back
    foley = place(foley, at[53]['t0'] + 0.35, noise(0.3, 0.34, 14.0, 0.14), 1.0)
    foley = place(foley, at[54]['t0'] + 0.45, noise(0.26, 0.30, 15.0, 0.12), 1.0)
    foley = place(foley, at[54]['t0'] + 0.48, tone(70, 0.45, 0.4, (1.0, 0.4)) * np.exp(-12 * np.arange(int(0.45 * SR)) / SR), 1.0)

    # knees on the floor
    for n_i, ln in enumerate([62, 67]):
        foley = place(foley, at[ln]['t0'] + 0.5 + n_i * 0.12, noise(0.3, 0.16, 13.0, 0.2), 1.0)

    # feet leaving
    for i in range(6):
        foley = place(foley, at[69]['t0'] + 1.2 + i * 0.42, noise(0.16, 0.12, 22.0, 0.08), 1.0)

    # —— the voices ——
    # The windows come from tools/build_voices.mjs: the same numbers the
    # picture uses to hold the painted words on screen while they are spoken.
    timing = json.load(open(os.path.join(VOICES, 'timing.json'), encoding='utf-8'))
    late = []
    for tm in timing:
        a = read_wav(os.path.join(VOICES, tm['file']))
        # a voice is never cut off: if the words run past the shot, the words
        # are spoken faster, not trimmed
        if tm['speed'] > 1:
            idx = np.linspace(0, len(a) - 1, int(len(a) / tm['speed']), endpoint=False)
            a = np.interp(idx, np.arange(len(a)), a).astype(np.float32)
        beat = at[tm['n']]
        if tm['end'] > beat['t0'] + beat['dur']:
            late.append((tm['n'], tm['dur'], round(beat['dur'], 2)))
        voices = place(voices, tm['start'], a, 1.0)

    # —— the mix ——
    mix = score * 0.9 + foley * 0.85 + voices * 1.15

    # a little room: a short echo on the voices only
    delay = int(0.085 * SR)
    echo = np.zeros(N)
    echo[delay:] = voices[: N - delay]
    mix = mix + echo * 0.13

    # the ends fade rather than stop
    fade_in = int(0.8 * SR)
    fade_out = int(2.2 * SR)
    mix[:fade_in] *= np.linspace(0, 1, fade_in)
    mix[-fade_out:] *= np.linspace(1, 0, fade_out)

    peak = float(np.max(np.abs(mix))) or 1.0
    mix = mix / peak * 0.89

    write_wav(os.path.join(OUT, 'mix.wav'), mix)

    # the stereo pair, so the film is not a mono file
    stereo = np.stack([mix, np.roll(mix, int(0.006 * SR)) * 0.96], axis=1)
    st = np.clip(stereo, -0.98, 0.98)
    pcm = (st * 32767.0).astype('<i2')
    with wave.open(os.path.join(OUT, 'mix.wav'), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    print(f'mix: {total:.1f} s, {len(timing)} voices, peak {peak:.2f}')
    if late:
        print('\nvoices longer than their shot:')
        for n_i, d, room in late:
            print(f'  line {n_i}: {d}s of speech in {room}s of shot')
    else:
        print('every voice fits its shot')


if __name__ == '__main__':
    main()
