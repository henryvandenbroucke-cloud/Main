# Upload sheet: Why Yawning Is Contagious

**Files**
- Video: `yawn-short/final/why_yawning_is_contagious.mp4` (50 s, 1080×1920, 30 fps, -14 LUFS)
- Thumbnail: `yawn-short/thumbnail.jpg` (2160×3840, 0.75 MB, made from the hook frame at 0:00.9)
- Captions (optional): `yawn-short/subs/yawn.srt`

---

## 1. Title

**Use:** `You'll Yawn Before This Video Ends 🥱` (36 characters, the same line the video opens with)

Alternatives:
1. `Try Not to Yawn: Why Yawns Are Contagious 🥱`
2. `Why Yawning Is Contagious (Try Not to Yawn)`
3. `Scientists Explain Why You Can't Stop Yawning`

## 2. Description (paste as is)

```
Why yawns are contagious, and the trick that stops them. 🥱 Did you yawn?

Sources: Provine (2005), Gallup (2012), Norscia & Palagi (2011), UConn (2010), Joly-Mascheroni et al. (2008)

#shorts #yawning #science #psychology
```

Full source links, in case someone asks in the comments:
• Provine, "Yawning", American Scientist (2005): 55% yawned watching a yawn video (21% for smiles); 75% yawned or felt the urge reading about yawning; clenched teeth make you feel "stuck in mid-yawn". https://www.americanscientist.org/sites/americanscientist.org/files/200510314450_646.pdf
• Gallup, Frontiers in Neuroscience (2012), the brain-cooling theory: https://www.frontiersin.org/articles/10.3389/fnins.2012.00188/full
• Princeton University news (2011): https://www.princeton.edu/news/2011/09/19/more-sign-sleepiness-yawning-may-cool-brain
• Norscia & Palagi, PLoS ONE (2011), family > friends > acquaintances > strangers: https://pmc.ncbi.nlm.nih.gov/articles/PMC3233580/
• UConn Today (2010), kids start catching yawns around age four: https://today.uconn.edu/2010/09/when-yawning-isnt-contagious
• Joly-Mascheroni, Senju & Shepherd, Biology Letters (2008), 21 of 29 dogs: https://pmc.ncbi.nlm.nih.gov/articles/PMC2610100/

## 3. Tags (Studio: Show more → Tags)

```
yawning, why is yawning contagious, contagious yawning, try not to yawn, yawn challenge, science facts, psychology facts, brain cooling, dogs yawning, shorts
```

## 4. Thumbnail

**Upload `thumbnail.jpg`** (2160×3840, 9:16, JPG, 0.75 MB; YouTube recommends 2160×3840 for Shorts and allows up to 50 MB). Your account must be verified (youtube.com/verify) to upload custom thumbnails.

On a computer (the route YouTube's help page documents), after the Short is uploaded:
1. Go to studio.youtube.com → **Content** → the **Shorts** tab at the top.
2. Click the Short → **Thumbnail** → **Upload file** → pick `thumbnail.jpg` → **Save**.

On a phone: news reports say the **YouTube Studio** app now has a thumbnail upload for Shorts (open the Short → pencil/Edit → Edit thumbnail → Upload), but that it isn't on every account yet. The regular **YouTube** app only lets you pick a frame from the video.

**If you can only pick a frame:** pick **0:00.7**. It's the big yawn with the focus lines and the caption "**YAWN** BEFORE", with YAWN in yellow.

Where it shows: the thumbnail appears in your channel's Shorts tab, search, and Shorts shelves. In the swipe-through Shorts feed people see the video itself, which is why the hook opens on the yawn.

Sources: [Add custom thumbnails, YouTube Help](https://support.google.com/youtube/answer/72431?hl=en) · [Social Media Today](https://www.socialmediatoday.com/news/youtube-enables-custom-shorts-thumbnails/) · [Uppbeat](https://uppbeat.io/blog/creator-news/you-can-now-add-custom-youtube-shorts-thumbnails-from-your-phone) · [Reap](https://reap.video/blog/how-to-add-custom-thumbnail-youtube-shorts) · [PPC Land](https://ppc.land/youtube-ends-2-year-wait-for-shorts-thumbnails-but-blocks-a-b-testing/)

The thumbnail is rebuilt with `node yawn-short/post/thumb.mjs <still.png> <out.png>` from a still rendered with `node render.mjs --project projects/yawn --stills 0.9 --scale 2`.

## 5. Settings, field by field

| Field | Set to |
|---|---|
| Audience | **No, it's not made for kids** (recommended, but it's your legal call). The topic and script are general-audience science. YouTube lists "animated characters or cartoon figures" as one factor, but also lists "animated content that appeals to everyone" as general audience. If you set it as made for kids, YouTube turns off **comments**, the notification bell, end screens, save to playlist and more, so the "comment YES" ending would stop working. Sources: [Made for kids factors](https://support.google.com/youtube/answer/9528076?hl=en) · [Features that are turned off](https://support.google.com/youtube/answer/9527654?hl=en) |
| Altered or synthetic content | Setting: **AI use**, in the Attributes section. **No** (recommended). YouTube says "Creators don't need to disclose non-realistic content that's made with AI". The video is a cartoon, it doesn't make a real person say anything, and the music is generated in code (not AI music) and isn't the focus. The narrator voice is an ElevenLabs stock voice; YouTube's page doesn't address a synthetic narrator directly. If you'd rather be safe, **Yes** costs nothing: YouTube says disclosing doesn't limit reach or monetisation. Source: [Disclosing use of GenAI content](https://support.google.com/youtube/answer/14328491?hl=en) |
| Age restriction | No, don't restrict |
| Paid promotion | No |
| Category | Education |
| Video language | English |
| Caption certification | None of these / not applicable |
| Captions | Optional: upload `subs/yawn.srt` as English subtitles. It is the exact script, so it beats auto-captions for search and accessibility. Downside: anyone who turns CC on sees the burned-in captions twice. Skipping it is fine. |
| License | Standard YouTube License |
| Allow embedding | On |
| Publish to subscriptions feed and notify subscribers | On |
| Remixing | Allow (default) |
| Comments | On. Keep "Hold potentially inappropriate comments for review" |
| Sort by | Top |
| Show how many viewers like this video | On |
| Related video | Your previous Short, if it is up |
| Visibility | Public, or schedule it |

The music and sound effects were generated in code for this video (no licensed tracks), so no Content ID claims are expected.

## 6. Right after it goes live

1. Post this comment and pin it:
   > Be honest: did you yawn? 🥱 Reply YES or NO. (If you made it to the end without yawning, tell us how.)
2. Reply to the first comments in the first hour; the video asks people to comment, so answer them.
3. Check that the thumbnail took: open your channel's Shorts tab.
