export const LYRICS_TEMPLATES: Record<string, { label: string; content: string }> = {
  pop: {
    label: "流行",
    content: `[Intro]
(instrumental, 4 bars)

[Verse 1]
(quietly, storytelling)

[Chorus]
(powerful, catchy hook)

[Verse 2]
(confident, developing story)

[Chorus]
(powerful, catchy hook)

[Bridge]
(building, emotional shift)

[Chorus]
(most powerful, full arrangement)

[Outro]
(fading, gentle)`,
  },
  folk: {
    label: "民谣",
    content: `[Verse 1]
(warm, acoustic, storytelling)

[Verse 2]
(slightly richer, adding instruments)

[Chorus]
(warm, memorable melody)

[Verse 3]
(intimate, personal)

[Chorus]
(warm, memorable melody)

[Outro]
(gentle, acoustic fade)`,
  },
  rap: {
    label: "说唱",
    content: `[Intro]
(atmospheric, beat building)

[Verse 1]
(hard, rhythmic flow)

[Chorus]
(catchy, melodic hook)

[Verse 2]
(faster flow, more complex rhyme)

[Chorus]
(catchy, melodic hook)

[Bridge]
(slower, melodic transition)

[Verse 3]
(most intense, rapid fire)

[Chorus]
(catchy, melodic hook)

[Outro]
(beat fade, ad-libs)`,
  },
  rock: {
    label: "摇滚",
    content: `[Intro]
(distorted guitar riff, building)

[Verse 1]
(driving, raw energy)

[Pre-Chorus]
(building tension)

[Chorus]
(explosive, full band)

[Verse 2]
(heavier, more intense)

[Pre-Chorus]
(building tension)

[Chorus]
(explosive, full band)

[Guitar Solo]
(instrumental, virtuosic)

[Bridge]
(dynamic drop, then rebuild)

[Chorus]
(most explosive)

[Outro]
(powerful fade, feedback)`,
  },
  rnb: {
    label: "R&B",
    content: `[Intro]
(smooth, atmospheric pads)

[Verse 1]
(smooth, sultry vocal)

[Pre-Chorus]
(building, melodic run)

[Chorus]
(smooth, catchy, harmonies)

[Verse 2]
(richer, ad-libs)

[Chorus]
(smooth, catchy, harmonies)

[Bridge]
(emotional, vocal showcase)

[Chorus]
(full, layered harmonies)

[Outro]
(fading, vocal runs)`,
  },
  electronic: {
    label: "电子",
    content: `[Intro]
(atmospheric, synth pads building)

[Verse 1]
(minimal beat, processed vocal)

[Build]
(rising, adding layers)

[Drop]
(heavy, full energy, bass)

[Verse 2]
(strip back, vocal focus)

[Build]
(rising, adding layers)

[Drop]
(heavy, full energy, bass)

[Breakdown]
(atmospheric, ethereal)

[Final Drop]
(biggest energy)

[Outro]
(fading, echo)`,
  },
  jpop: {
    label: "J-Pop",
    content: `[Intro]
(bright, synth or piano, 4 bars)

[A-melo]
(gentle, storytelling, mid-tempo)

[B-melo]
(building emotion, rising melody)

[Sabi / Chorus]
(catchy, powerful hook, full arrangement)

[A-melo 2]
(confident, deeper story)

[B-melo 2]
(stronger, more instruments)

[Sabi / Chorus]
(catchy, powerful hook)

[C-melo]
(emotional shift, key change or new melody)

[Last Sabi / Chorus]
(most powerful, layered harmonies)

[Outro]
(gentle, piano or strings fade)`,
  },
  blues: {
    label: "蓝调",
    content: `[Intro]
(slow, 12-bar blues guitar riff)

[Verse 1]
(raw, gravelly vocal, AAB lyrics pattern)

[Verse 2]
(deeper, adding organ or harmonica)

[Chorus / Turnaround]
(soulful call, instruments respond)

[Guitar Solo]
(expressive, bending notes, 12 bars)

[Verse 3]
(most emotional, raspy, pleading)

[Chorus / Turnaround]
(full band, soulful)

[Outro]
(slow fade, solo guitar lick)`,
  },
  chinese: {
    label: "古风/国风",
    content: `[引子]
(古筝/笛子, 空灵意境)

[起]
(轻声吟唱, 铺陈画面)

[承]
(情感渐浓, 加入琵琶/二胡)

[转]
(戏剧转折, 情感高潮, 编曲丰满)

[合]
(收束, 回归平静, 余韵悠长)

[尾声]
(器乐渐弱, 留白)`,
  },
  narrative: {
    label: "叙事民谣",
    content: `[Verse 1]
(quiet, solo instrument, setting the scene)

[Verse 2]
(adding detail, gentle percussion joins)

[Verse 3]
(conflict or turning point, intensity rises)

[Chorus]
(emotional core, memorable refrain)

[Verse 4]
(resolution, gentler)

[Chorus]
(full arrangement, cathartic)

[Outro]
(returning to solo instrument, reflective)`,
  },
  ballad: {
    label: "抒情",
    content: `[Intro]
(piano, sparse, tender)

[Verse 1]
(intimate, whispered, vulnerable)

[Chorus]
(soaring, emotional, strings swell)

[Verse 2]
(richer, cello or pads added)

[Chorus]
(fuller, harmonies join)

[Bridge]
(raw, stripped back, most vulnerable moment)

[Final Chorus]
(grand, full orchestra, powerful)

[Final Chorus - Reprise]
(softer, fading, last breath)

[Outro]
(piano alone, gentle resolve)`,
  },
  funk: {
    label: "Funk",
    content: `[Intro]
(tight groove, slap bass, crisp drums)

[Groove]
(instrumental pocket, wah guitar)

[Verse 1]
(rhythmic vocal, riding the groove)

[Chorus]
(catchy, call and response, horns)

[Groove]
(instrumental pocket, solo licks)

[Verse 2]
(more energy, ad-libs)

[Chorus]
(bigger, more horns, claps)

[Breakdown]
(strip to bass + drums, build back)

[Chorus]
(full band, party energy)

[Outro]
(groove fade, horn stabs)`,
  },
  jazz: {
    label: "爵士",
    content: `[Intro]
(rubato piano, or walking bass + brushes)

[Head / Theme A]
(stating the melody, trio or quartet)

[Head / Theme B]
(contrasting section, richer harmony)

[Solo - Piano]
(improvisation over chord changes)

[Solo - Saxophone / Trumpet]
(building intensity, swing feel)

[Head / Theme A - Reprise]
(return to melody, subtle variations)

[Coda]
(ritardando, final chord voicing, sustain)`,
  },
  ost: {
    label: "影视 OST",
    content: `[Theme]
(establishing mood, main motif, orchestral or piano)

[Verse 1]
(narrative, scene-setting, understated)

[Chorus]
(emotional, main theme fully stated)

[Interlude]
(instrumental, scene transition, atmospheric)

[Verse 2]
(deeper, more complex arrangement)

[Chorus]
(richer, strings + choir)

[Climax]
(most powerful, full orchestra, timpani, dramatic)

[Outro / Resolution]
(gentle, main motif echoes, fading to silence)`,
  },
  nursery: {
    label: "儿歌",
    content: `[Verse A]
(bright, simple melody, cheerful, easy to sing)

[Verse A - Repeat]
(same melody, new lyrics, clapping rhythm)

[Verse B]
(slightly different melody, playful variation)

[Verse A - Repeat]
(return to main melody, sing-along)

[Ending]
(spoken word or laughter, playful finish)`,
  },
  gospel: {
    label: "灵魂福音",
    content: `[Call]
(solo voice, powerful, testifying)

[Response]
(choir responds, harmonies)

[Verse 1]
(lead vocal, storytelling, organ swells)

[Chorus]
(full choir, uplifting, clapping)

[Verse 2]
(more passionate, ad-libs, runs)

[Chorus]
(bigger, more energy, tambourine)

[Vamp]
(repeated phrase, building, improvised vocals)

[Outro]
(sustained chord, choir hums, fade)`,
  },
  reggae: {
    label: "雷鬼",
    content: `[Intro]
(offbeat guitar skank, bass groove, laid-back)

[Verse 1]
(relaxed vocal, riding the riddim)

[Chorus]
(melodic, sing-along, positive vibes)

[Verse 2]
(deeper message, horns accent)

[Chorus]
(fuller, backing vocals join)

[Dub Break]
(instrumental, heavy reverb/delay, bass + drums only)

[Chorus]
(final, full band, uplifting energy)

[Outro]
(riddim fade, echo effects)`,
  },
  bossanova: {
    label: "波萨诺瓦",
    content: `[Intro]
(nylon guitar, soft brushes, gentle sway)

[A Section]
(whispered vocal, intimate, syncopated rhythm)

[A Section - Variation]
(same melody, new lyrics, light flute or sax)

[B Section]
(contrasting harmony, slightly richer, longing)

[A Section - Return]
(back to main theme, warmer)

[Solo]
(guitar or sax improvisation, gentle swing)

[A Section - Final]
(softest, most intimate)

[Coda]
(ritardando, final guitar chord, silence)`,
  },
};

export const TEMPLATE_LIST = Object.entries(LYRICS_TEMPLATES).map(
  ([key, val]) => ({ key, ...val })
);
