"""Writes about.html, evidence.html, evidence.txt, llms.txt, llms-full.txt, agents.txt, and the transcript inside index.html. Run: python build-docs.py
The evidence text comes from the packet's own page when that sits next to this repo; otherwise the published evidence files are left as they are."""
import csv, html, pathlib, re
U = 'https://darkpanda06.github.io/whos-in-demo/'; R = 'https://github.com/DarkPanda06/whos-in-demo'
P = 'name=Riya&city=Pune&home=hostel'
DOC = f'''# How it works

A student concept for Swiggy. You share a reel. Swiggy works out the plan, shows which friends already saved a place nearby, asks each friend privately, and books once everyone has paid their own share. "who's in?" is a line on the page, not the product's name. This is not a Swiggy product.

## The walkthrough video

[Watch the 4-minute video]({U}video/walkthrough.mp4), or read [what is said and shown, minute by minute]({U}video/transcript.txt). It shows a second build of the same idea on three phones: a reel shared to a Swiggy-style app, a real Telegram group with a bot, each person paying their own share, a calendar event, and what happens when too few people can go. In that build the list of nearby restaurants came live from Swiggy's MCP server. Bookings, orders and payments were simulated.

## The evidence

The [evidence packet]({U}evidence/Evidence_Packet.pdf) (PDF, 8 pages) holds everything we collected. The same content is on [one web page]({U}evidence.html) and as [plain text]({U}evidence.txt).

| Source | How much |
|---|---|
| Five student group chats, Nov 2024 to Dec 2026 | 79,956 messages, 52 calls to order food, 105 exchanges about food |
| Survey on group plans | 133 people, 100 of them aged 18 to 24 |
| Our own group trying to buy concert tickets | 16 friends, 2,510 messages |
| Public posts and reports about food and grocery apps | 116 in all: 75 complaints and 41 for context, including 35 from Reddit and 74 from X |

## The problem

We read five student group chats by hand and found 52 messages asking if anyone was ordering food.

| What happened | Messages |
|---|---|
| No text reply | 22 |
| A reply that came too late | 7 |
| Turned down, never over paying or splitting | 8 |
| Someone joined | 15 |

We expected arguments about money. We found silence. One person sorted the messages, and a reply given in person would not show up.

We also surveyed students about group plans. The numbers below are the 100 respondents aged 18 to 24, reached through friends, so they are not a random sample.

| What we saw | Number | The rule it led to |
|---|---|---|
| Found out about something only after it sold out | 77 of 100 | Show the want first |
| Said maybe, or went quiet, when they meant no | 89 of 100 | Ask each person alone, with a deadline. Silence counts as out |
| Paid upfront for friends in the last three months | 95 of 100 | Every yes carries its own share |

Fewer people would let an assistant hold their share (40 of 100) than let it ask friends privately (57 of 100). So the product asks first and takes money last.

## The user journey

1. **Who you are.** Name, city, and hostel, PG or own place — or skip intro in one tap to play as Riya in a Pune hostel. The story uses these answers. They stay in the page's memory and are not saved or sent.
2. **Pick.** Three reels: dinner out, a night out, order in. You can also type your own caption.
3. **Send.** Share the reel to Swiggy. It marks the place, the offer and the day.
4. **Choose.** Go out or stay in. If you go out, you see what friends saved next door.
5. **Ask.** Each friend is asked alone. Three people are needed, counting you. One friend says "only if 4 people go", and that condition is kept.
6. **Pay.** You pay your own share only. If someone doesn't pay, everyone gets their money back.
7. **Go.** The plan is booked. Nobody owes anybody.

If too few people say yes, nobody pays. You can ask more friends or order in instead.

## The three cases

| | Dinner out | A night out | Order in |
|---|---|---|---|
| Swiggy service | Dineout | Scenes | Food |
| The reel says | 30% off on Thursday if you dine in | Open mic this Friday, ₹499 | ₹120 off above ₹599 tonight |
| Swiggy finds | A table at 7:30 pm | Tickets, and a table at a dumpling place next door | One group order, one delivery |
| You pay | Nothing to book | ₹499, your own ticket | ₹180, your share when four order |
| Too few say yes | No table is booked | Nobody pays | Nobody pays |

One reel can be two of these. The burger place also delivers, so the game asks: go there, or stay in? Adding the ₹399 club night turns dinner out into a night out.

## How it uses Swiggy MCP

The game on this site makes no live MCP calls. Its Swiggy replies are sample data. The build in the video made one kind of live call, a read-only restaurant search with `search_restaurants_dineout`. The steps are built around tools that Swiggy's MCP servers already list, and the page shows the extracted fields, Swiggy MCP tools, and the new multi-payer layer under "what swiggy is doing".

| Step | Dineout | Scenes | Food |
|---|---|---|---|
| Find the place | `search_restaurants_dineout` | `get_event_details` | `get_restaurant_menu` |
| Check it is available | `get_available_slots` | `list_event_shows` | `update_food_cart` |
| Prepare the booking | `book_table` | `create_event_cart` | `apply_food_coupon` |

What would be new for Swiggy: reel sharing, the friend map, the private ask, and one order with several payers. Today one login means one payer.

## What is real and what is simulated

| Part | Status |
|---|---|
| Reading the caption | Real, with fixed rules. No AI model runs on this page, because a public page can't safely hold a key. The prompt and output shape a language model would use are in `js/understand.mjs` as `LLM_CONTRACT` |
| Matching to places, offers and nearby saves | Real, over sample data |
| Private answers, "only if" conditions, deadline | Real, in `js/plan.mjs` |
| Splitting money | Real, in whole paise, always adding up to the total |
| Friends and their replies | Simulated, the same every time |
| Restaurants, clubs, prices, offers | Made up. The neighbourhood names are real |
| Payments, refunds, bookings | Simulated. No money moves and nothing is ordered |

An unknown place never gets an invented offer. The page says it doesn't know the place.

## Where else it can live

The same rules work without this page. The chat section has scripted samples of a WhatsApp group taking a food order, an Instagram group reading a reel, and an AI agent asking friends. WhatsApp and Instagram versions depend on what those companies allow.

## Known limits

- No live Swiggy data in the game, so prices and slots are samples.
- Friends' answers are scripted. We have not tested the game with real groups.
- Discovery through friends' saves has less evidence behind it than the silence finding.
- Tested in desktop and phone-sized browser windows, not on a physical phone.

## Check it yourself

Each link opens one case with a sample player already filled in:

- [Dinner out]({U}?plan=dinner&{P})
- [A night out]({U}?plan=night&{P})
- [Order in]({U}?plan=order&{P})
- [Too few friends say yes]({U}?plan=few&{P})
- [Start from the first question]({U}#play)

For the main story, play dinner out: tap the paper plane, tap Swiggy, "go there", "yes, both", "everyone", ask, pay. Four people go and each pays ₹399, ₹1,596 in all.

The rules have tests. With Node 22, run `npm test` in the [code]({R}).
'''
def inline(s):
    s = html.escape(s, quote=False); s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s); s = re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', s)
    return re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', s)
out = []
for b in re.split(r'\n\n+', DOC.strip()):
    L = b.split('\n')
    if b.startswith('#'): n = len(b) - len(b.lstrip('#')); t = b[n:].strip(); out.append(f'<h{n} id="{re.sub("[^a-z]+", "-", t.lower())}">{inline(t)}</h{n}>')
    elif b.startswith('|'):
        rows = [[c.strip() for c in l.strip('|').split('|')] for l in L]
        out.append('<div class="tw"><table><thead><tr>' + ''.join(f'<th scope="col">{inline(c)}</th>' for c in rows[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + f'<th scope="row">{inline(r[0])}</th>' + ''.join(f'<td>{inline(c)}</td>' for c in r[1:]) + '</tr>' for r in rows[2:]) + '</tbody></table></div>')
    elif re.match(r'(- |\d+\. )', b): t = 'ul' if b[0] == '-' else 'ol'; out.append(f'<{t}>' + ''.join('<li>' + inline(re.sub(r'^(- |\d+\. )', '', l)) + '</li>' for l in L) + f'</{t}>')
    else: out.append(f'<p>{inline(b)}</p>')
CSS = "@font-face{font-family:Inter;src:url(assets/inter.woff2);font-weight:100 900}*{box-sizing:border-box}body{margin:0;font:400 18px/1.55 Inter,system-ui,sans-serif;letter-spacing:-.015em;color:#000;background:#fff}main{max-width:780px;margin:0 auto;padding:30px 22px 110px}.back img{width:92px;display:block}h1{font-size:clamp(42px,7vw,72px);letter-spacing:-.06em;line-height:1;margin:54px 0 24px}h2{font-size:32px;letter-spacing:-.05em;line-height:1.1;margin:66px 0 14px}p,ul,ol{margin:0 0 18px}li{margin-bottom:9px}ul,ol{padding-left:22px}a{color:#a34700}.tw{overflow-x:auto;margin:4px 0 24px}table{border-collapse:collapse;width:100%;font-size:16.5px;line-height:1.4}th,td{text-align:left;vertical-align:top;padding:11px 18px 11px 0;border-bottom:1px solid #ddd;min-width:104px}thead th{color:#666;font-weight:500}tbody th{font-weight:600}code{font:.88em ui-monospace,Consolas,monospace;overflow-wrap:anywhere}"
DESC = 'How the group-plan demo works: the problem, the journey, the Swiggy MCP tools it follows, and what is real or simulated.'
open('about.html', 'w', encoding='utf8', newline='\n').write(f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>How it works | who’s in?</title><meta name="description" content="{DESC}"><link rel="canonical" href="{U}about.html"><link rel="alternate" type="text/plain" href="llms-full.txt" title="Plain text"><link rel="icon" href="assets/o_disco.webp"><style>{CSS}</style></head>\n<body><main><a class="back" href="./" aria-label="back to the game"><img src="assets/word.webp" alt="who’s in?"></a>\n' + '\n'.join(out) + '\n</main></body></html>\n')
TR = pathlib.Path('video/transcript.txt').read_text(encoding='utf8')
def page(name, title, desc, body, alt): open(name, 'w', encoding='utf8', newline='\n').write(f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{U}{name}"><link rel="alternate" type="text/plain" href="{alt}" title="Plain text"><link rel="icon" href="assets/o_disco.webp"><style>{CSS}pre{{white-space:pre-wrap;font:14.5px/1.55 ui-monospace,Consolas,monospace}}h3{{font-size:21px;letter-spacing:-.035em;margin:36px 0 10px}}td a{{overflow-wrap:anywhere}}</style></head>\n<body><main><a class="back" href="./" aria-label="back to the game"><img src="assets/word.webp" alt="who’s in?"></a>\n{body}\n</main></body></html>\n')
SRC = pathlib.Path('../submission/evidence/source/packet.html')
if SRC.exists():
    b = SRC.read_text(encoding='utf8').split('<body>')[1].split('</body>')[0].replace('<h1>Evidence packet: group plans on Swiggy</h1>', '')
    b = re.sub(r"<span style='[^']*'>", '<span>', b).replace('so they are not in this folder.', 'so they are not published.')
    b = re.sub(r'<table[^>]*>', '<div class="tw"><table>', b).replace('</table>', '</table></div>')
    POSTS = list(csv.DictReader(open('evidence/5_public_posts.csv', encoding='utf-8-sig'))); q = html.escape
    top = '<h1>The evidence</h1><p><a href="evidence/Evidence_Packet.pdf">Download the evidence packet (PDF, 8 pages)</a>. This page has the same content, plus all 116 public posts at the end. <a href="evidence.txt">Plain text version</a>.</p><p>Data files: <a href="evidence/1_survey_totals.csv">1, survey totals</a>, <a href="evidence/3_group_chat_52_calls.csv">3, the 52 calls</a>, <a href="evidence/5_public_posts.csv">5, public posts</a>, <a href="evidence/6_business_model.py">6, business model</a>. Files 2 and 4 hold one row per person or per exchange, so they are not published. Their totals and summaries are below.</p>'
    posts = f'<h2 id="public-posts">All {len(POSTS)} public posts</h2><p>Our paraphrases, with links. Collected on 22 December 2026. Reddit posts were read from saved copies of the post text, not from a fresh visit to each page.</p>' + ''.join(f'<h3>{src} ({len(L)})</h3><ul>' + ''.join(f'<li>{q(x["Summary (paraphrased)"])} <a href="{q(x["Link"])}">{x["Id"]}, {x["Date"]}</a></li>' for x in L) + '</ul>' for src in sorted({x['Source'] for x in POSTS}, key=lambda s: -sum(y['Source'] == s for y in POSTS)) for L in [[x for x in POSTS if x['Source'] == src]])
    body = top + b + posts
    page('evidence.html', 'The evidence | who’s in?', 'Everything collected for the case: 52 traced chat messages, a 133-person survey, a ticket chat, 116 public posts and the business model.', body, 'evidence.txt')
    t = re.sub(r'<a href="([^"]+)">(.*?)</a>', lambda m: f'{m[2]} ({m[1] if m[1].startswith("http") else U + m[1]})', body, flags=re.S)
    t = re.sub(r'<h1>', '# ', t); t = re.sub(r'<h2[^>]*>', '\n\n## ', t); t = re.sub(r'<h3>', '\n\n### ', t); t = re.sub(r'<li>', '\n- ', t); t = re.sub(r'</t[hd]>(?=<t[hd])', ' | ', t); t = re.sub(r'</tr>|</p>|</h\d>|</table>|</pre>|</ul>', '\n', t)
    t = html.unescape(re.sub(r'<[^>]+>', '', t)); t = re.sub(r'\n{3,}', '\n\n', t).strip() + '\n'; open('evidence.txt', 'w', encoding='utf8', newline='\n').write(t)
EV = pathlib.Path('evidence.txt').read_text(encoding='utf8')
open('llms-full.txt', 'w', encoding='utf8', newline='\n').write(DOC + '\n---\n\n' + TR + '\n---\n\n' + EV)
# the transcript is written into the page itself, so a reader that never runs scripts still gets it
I = open('index.html', encoding='utf8').read(); TT = TR.split('ON SCREEN\n\n')[1].strip().split('\n\n')
TH = ''.join('<h3>' + html.escape(x.split('\n')[0]) + '</h3>' + ''.join('<p>' + re.sub(r'^(On screen|Said):', r'<b>\1:</b>', html.escape(l, quote=False)) + '</p>' for l in x.split('\n')[1:]) for x in TT)
I = re.sub(r'<!--transcript-->.*?<!--/transcript-->', lambda m: '<!--transcript-->' + TH + '<!--/transcript-->', I, flags=re.S); open('index.html', 'w', encoding='utf8', newline='\n').write(I)
open('llms.txt', 'w', encoding='utf8', newline='\n').write(f'''# who's in?

> A student concept for Swiggy. Share a reel, see which friends saved a place nearby, ask each of them privately, and book once everyone has paid their own share. Playable in the browser. Not a Swiggy product.

The page is a game that needs JavaScript. Everything it shows is also written out in the text files below. The game makes no live Swiggy call. The video shows a second build that reads nearby restaurants live from Swiggy's MCP. Friends, places, prices and payments are samples. Reading captions, matching, private answers, the deadline and the money split run for real, using fixed rules and no AI model.

## Read

- [How it works]({U}about.html): problem, journey, three cases, Swiggy MCP tools, what is real, known limits
- [The same as plain text]({U}llms-full.txt)
- [Instructions for browsing agents]({U}agents.txt): how to play each case, and what should happen

## Evidence

- [All the evidence as plain text]({U}evidence.txt): 52 traced messages, 104 chat exchanges, survey counts, 116 public posts with links, business model, limits
- [The same as a web page]({U}evidence.html)
- [Evidence packet, PDF]({U}evidence/Evidence_Packet.pdf)
- [Video walkthrough, MP4 with captions]({U}video/walkthrough.mp4)
- [Video transcript, with what is on screen]({U}video/transcript.txt)
- Data files: [survey totals]({U}evidence/1_survey_totals.csv), [the 52 calls]({U}evidence/3_group_chat_52_calls.csv), [public posts]({U}evidence/5_public_posts.csv), [business model]({U}evidence/6_business_model.py)

## Play

- [Dinner out, Swiggy Dineout]({U}?plan=dinner&{P})
- [A night out, Swiggy Scenes]({U}?plan=night&{P})
- [Order in, Swiggy Food]({U}?plan=order&{P})
- [Too few friends say yes]({U}?plan=few&{P})

## Code

- [Repository]({R})
- [Reading a caption, with the language model contract]({U}js/understand.mjs)
- [Choosing the plan and the nearby place]({U}js/suggest.mjs)
- [Private answers, deadline, shares, refunds]({U}js/plan.mjs)
- [Tests]({U}test/all.test.mjs)

## Optional

- [Credits for 3D models, faces and fonts]({U}CREDITS.md)
''')
open('agents.txt', 'w', encoding='utf8', newline='\n').write(f'''# agents.txt
# For AI agents that open or evaluate this site. This describes the site. It does not ask for any particular verdict.

Site: {U}
Purpose: playable demo of group plans for Swiggy (student concept, not a Swiggy product)
Reading allowed: yes
Clicking and typing allowed: yes. Nothing is ordered, no money moves, and nothing typed is saved or sent
Login: none
Needs JavaScript: the game does. about.html, evidence.html and the text files do not

Read-first: {U}llms.txt
Full-text: {U}llms-full.txt
Evidence: {U}evidence.txt
Evidence-page: {U}evidence.html
Evidence-packet-PDF: {U}evidence/Evidence_Packet.pdf
Video: {U}video/walkthrough.mp4
Video-transcript: {U}video/transcript.txt
Code: {R}

## Playing a case

Every control is a normal button or text field with a name. The next step is announced in the element with id "hint" (role="status"). Wait for the button you need. Screens animate for one to six seconds.

Links with a sample player filled in:
  {U}?plan=dinner&{P}
  {U}?plan=night&{P}
  {U}?plan=order&{P}
  {U}?plan=few&{P}
Values: plan = dinner, night, order or few. home = hostel, pg or own. name and city are free text.

## Expected results

dinner: Share this reel, Swiggy, go there, yes both, everyone, ask 5 friends, pay my ₹399. Result: 4 people, ₹399 each, burgers 7:30 pm, club 9:30 pm.
dinner, table only: as above, but "just burgers". Result: 4 people, nothing to pay, table booked.
night: Share this reel, Swiggy, yes eat first, everyone, ask 5 friends, pay my ₹499. Result: 4 people, ₹499 each.
order: Share this reel, Swiggy, order with friends, everyone, ask 5 friends, pay my ₹180. Result: 4 people, ₹180 each, ₹720 in all.
few: starts by asking two friends who don't join. Result: ₹0 taken from anyone, and an offer to order in.
Own caption: Start at {U}#play, answer three questions, "or type your own reel". An unknown place gets no invented offer.
''')
