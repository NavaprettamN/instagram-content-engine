# What we know so far

Read this before starting a video. Update it after every 5 videos. Sources are in the Notion "Growth playbook".
Marks: (app) the company says it, (study) outside data, (ours) our numbers, (test) an idea to try.

## Rules for the next video

1. **Story**: one strange true history story that fits "send this to the friend who...". If you cannot finish that sentence,
   pick another story. Awe and laughter are shared more than sadness (study).
2. **Facts**: at least three sources per story, and one must be strong: an original record, a museum, a historian or an
   academic paper. Wikipedia alone is not enough. If sources disagree, say "the story goes" or leave it out.
3. **Hook**: write three, use the strongest. First line under 5 seconds with the strangest fact. No date or place first.
   Not vague, and not the whole answer (study, 8,977 headline tests). The first frame shows it with a 3 to 7 word headline.
4. **Length**: 35 to 50 seconds, never over 60. There is no proven best length: 45 to 60 s had the most views on brand Reels
   (study, 9.8 million), 16 to 30 s on Shorts (study, 16,537), and no difference in a third (981 Reels). Ours were 63 to 71 s
   and people left after 12 to 20 s (ours). Something new every 5 seconds.
5. **Ending**: the twist, then one funny line that names a friend, spoken by the narrator with an emu joke on screen.
   "Send this to the friend who still has your charger." No study proves how much this helps (test).
6. **The emu** is our character. He gets the closing joke in every video.
7. **Cover**: the first frame carries the headline inside the middle 3:4 area, so it is the cover on Instagram and YouTube.
   If a film has no headline frame, make `stories/<slug>/cover.jpg` with `scripts/cover.py`. Most Shorts views come from the
   feed, where covers are not seen (app); they matter on the profile, in search, and when someone decides to follow.
8. **Caption**: plain words people search for, one real question, 3 to 5 hashtags. Hashtags do not add reach (app).
9. **Music**: our own, quiet under the voice. It is wanted: Instagram shows muted Reels less (app).
10. **Region**: about one in three stories from India. India had over 700 million monthly Shorts viewers (app, 2026), but a view
    there pays far less: about $0.008 per 1,000 against $0.33 in the US (report). Pick Indian stories the whole world finds
    strange, told in English. Compare reach with the others (test).
11. Change one thing at a time and write in the scoreboard what was tested.

## Long videos

- The owner watched the first one (Emu War, about 7 minutes) and found it nice but boring, and missed an intro and an outro (ours, 2026-12-28).
- To try next time, one idea is not proof: more places and looks (ours stayed in the same field), a surprise or a question every
  20 to 30 seconds, fewer scenes of standing and talking, shorter total length.
- Order: hook first, then the 4 s channel intro, then the title. End with the 16 s channel outro. Both are in `src/brand/`, with
  sound from `scripts/mix_brand.py`. Move the chapter times in caption.txt by 4 s after the intro.
- Post with `python -m scripts.shorts long <story> <video>`, then `gh workflow run shorts.yml -f long=true`.

## Targets (ours, neither app publishes any)

- Instagram: under 30% skip at the start; more than half of the video watched; 1 send per 100 people reached.
- YouTube: 70% stay instead of swiping. Shorts under 60% rarely did well (study, 5,400 Shorts).
- First milestone: one video past 10,000 views. We are at about 380.
- Income goal (owner, 2026-12-28): $300 a month, passive. Estimates once we can earn: 35,000 to 150,000 long-video views a month at
  $2 to $9 per 1,000 (blog and tracker estimates), or 1.2 to 2 million Shorts views at $150 to $250 per million (AIR Media-Tech).
- Money comes later: from 2027-02-01 a new channel needs 1,000 subscribers and 20 million Shorts views in 90 days.

## Results

`python -m scripts.shorts stats` shows the latest numbers. They are recorded once a day.

| Video | Length | 28 Dec 2026 | What it taught us |
|---|---|---|---|
| Emu War | 66 s | Instagram 76 views, 50% skipped, 12 s watched, 0 sends | No headline on the first frame, slow opening |
| Dancing Plague | 63 s | Instagram 243 views, 44% skipped, 20 s watched, 0 sends. YouTube 376 views, 59% stayed | Headline on the first frame did better |

These are very few views: hints, not proof.

The owner's favourite so far is the Great Hedge (2026-12-28): "Amazing video. Good hook and good story as well." What it has: the whole strange
fact in the first sentence, a picture of it on frame 1, a joke in almost every line, a problem that gets sillier, and a small
twist at the end (three years of searching for a bump). Use it as the pattern, with a different look and structure each time. Check
its numbers against the others before calling it proof.

## Story ideas (check facts first)

- **The Nawab who threw a royal wedding for his dog** (Junagadh, India). Invited the Viceroy, who refused. Fled in 1947 with his
  dogs. He also protected the last Asiatic lions. Numbers of dogs and the cost differ between sources, so do not state one as
  fact. "Send this to the friend who treats their dog better than you."
- The Great Hedge of India: made 2026-12-28. The hedge was about 1,200 miles; 2,500 is the whole customs line.
- **The king who died on the toilet** (George II, 1760; his doctor's report is in the Royal Society's journal). The report says
  his heart gave way, and constipation is not proven. "Send this to a friend who should be aware."
- Weak evidence, do not state as fact: the Alwar maharaja's Rolls-Royce rubbish trucks.
- Later: asking people to comment for something in return. Only when we have something real to send. Videos made only to trade
  rewards for engagement are banned on YouTube (app).

## The pipeline: what can go wrong

| Risk | What we do |
|---|---|
| GitHub starts timers late or not at all | Supabase starts the job at 20:31 IST and every half hour to 23:01 (`scripts/timer.sql`); a second run posts nothing |
| The timer's GitHub key (`github_timer_key` in Supabase Vault) runs out or is missing | Nothing gets posted. Make a new key and replace it in Vault |
| GitHub turns its timers off after 60 days without a commit | Only the link page still uses one; every run switches it on again |
| Instagram sign-in ends after about 60 days | Renewed on the 1st and 15th, started by Supabase (`refresh_token.yml`, needs `GH_PAT`) |
| YouTube sign-in is withdrawn (password change, access removed) | Upload fails with "sign-in"; run `scripts/youtube_login.py` again |
| A post goes out twice | Marked "posting" first; unclear answers stop that app until someone looks |
| Instagram cannot fetch the video | Sent again under a new link |
| Video too big | Supabase takes 50 MB a file; `add` shrinks to 48 MB |
| Supabase free storage is 1 GB | A video is deleted there once it is live on both apps |
| Supabase pauses unused free projects | The timer reads it every day |
| YouTube cover refused | Needs a phone-verified channel; the video still goes up |
| Upload limits | YouTube 100 uploads a day per project; Instagram at least 50 posts a day. We use 1 |
| Mass-made, repetitive videos | Cannot earn on YouTube. Each story gets its own look and script |

## Growth research, 2026-12-28 (accounts, how many, long videos, styles)

- Earning on YouTube from 1 Feb 2027 (official, support.google.com/youtube/answer/12843009): 1,000 subscribers plus 20M Shorts
  views in 90 days (about 222,000 a day) OR 8,000 watch hours in a year. At about 3.2 minutes watched per view (our
  assumption: 8-minute video, 40% watched) that is about 150,000 long-video views in a year. Shorts-feed watch time does not count.
- Pay: 1,000 long views earn as much as 11,000 to 34,000 Shorts views (AIR Media-Tech, 274 channels). They sell services to creators.
- How many: views per Short were 5,872 at 2 to 4 a week and 5,078 at 7 or more a week (Metricool 2026). So more posts
  give more views in total; quality is the limit. Our plan: one a day, look again after 10 videos.
- Two a day? (looked up 2026-12-28; all of these are patterns, not proof of cause)
  Instagram: views per Reel stay the same, 1.02x at 7 to 10 a week and 0.99x at 11 to 20 (Virlo, 498 accounts, Aug to Nov 2026). Weekly follower
  growth 0.44% at 6 to 9 posts and 0.66% at 10 or more (Buffer, 102,000 accounts, 2025, each compared with itself).
  Shorts: median views per Short 846 to 1,102 whatever the pace (YouMind, 610 channels, Dec 2026); Metricool found about 14% fewer per Short at 7+ a week.
  None of 574 channels under 10,000 subscribers reached 10M Shorts views in 90 days (YouMind), so Shorts alone will not pay a small channel.
  Suggested to the owner: go to two a day once 6 finished videos are waiting, not before.
- YouTube on 2026-12-28 at 23:07: first Short 726 views, the three later uploads that day 0 or 1 after 2 to 5 hours. Look again on 29 December.
- Accounts: no official advice found and no good study. Blogs agree on one until it works. Plan: no second account yet.
- YouTube's rules (support.google.com/youtube/answer/1311392): a series with the same characters is fine if each video has
  its own story. Not fine: templated storylines, little variation, mass-produced. So vary the structure and the look.
- Closest models: Zack D. Films (29.9M subscribers, 3D odd facts, about 35 s, question then twist, 4 to 5 a day, hired animators;
  income only estimated, about $70,000 to $97,000 a month). OverSimplified (about 9.5M, about 33 long cartoon history videos).
- Animation styles: no reliable numbers on which look keeps people watching. Test one look at a time; keep emu, narrator, captions.
  Ideas: pop-up book in the style of Indian miniature paintings (dog wedding), tiny tabletop model (battles), endings that loop.
