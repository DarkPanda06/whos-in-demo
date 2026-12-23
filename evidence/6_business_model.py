"""Every business number in the deck. Run: python submission/model.py
MEASURED = our data. ASSUMED = team estimate the pilot must replace."""
# MEASURED: 52 calls to order together, five Plaksha chats
calls, silent, late, joined = 52, 22, 7, 15
lost_food = (silent + late) / calls
# MEASURED: survey, 100 people aged 18-24. Plan died, or was decided too late
lost_out = 37 / 100
dine_w, scene_w = 77 / (77 + 29), 29 / (77 + 29)          # did restaurants / live shows, last 3 months
# ASSUMED
recover = .25; group = 4.5; food_calls = 8; outings = 2; months = 9
# Contribution per extra plan, rupees (ASSUMED)
food_cm = (4*200 - 120)*.18 + 15 - 50 - 9                  # 18% commission, Rs15 fee, one rider, payments+support
solo_cm = 200*.18 + 15 - 45 - 6                            # each of the 2 solo orders it replaces
food_net = food_cm - 2*solo_cm; food_gov = 800 - 2*200
dine_gov = 5*500; dine_net = dine_gov*.07 - 20 - dine_gov*.03   # 7% commission, 3% student offer
scene_gov = 4*600; scene_net = scene_gov*.08 - 20
def per_group(r):
    f = food_calls*lost_food*r; o = outings*lost_out*r
    return f, o*dine_w, o*scene_w
f, d, s = per_group(recover)
cm = f*food_net + d*dine_net + s*scene_net; gov = f*food_gov + d*dine_gov + s*scene_gov
print(f"lost: food {lost_food:.0%}, outings {lost_out:.0%}")
print(f"joined orders now {joined}/52, with 1 in 4 recovered {joined+recover*(silent+late):.1f}/52 = +{recover*(silent+late)/joined:.0%}")
print(f"contribution per extra plan: food {food_net:.1f} (solo order {solo_cm:.1f}), dineout {dine_net:.0f}, scenes {scene_net:.0f}")
print(f"extra plans per group-month: food {f:.2f}, dineout {d:.2f}, scenes {s:.2f}")
print(f"per group-month GOV {gov:.0f}, contribution {cm:.1f}; per active student GOV {gov/group:.0f}, contribution {cm/group:.1f}")
def scale(students): g = students/group; return g*gov*months/1e7, g*cm*months/1e7
G, C = scale(300*4000*.25); cost = 300*8000*9/1e7 + 1.5
print(f"300 campuses, 25% active: GOV Rs{G:.1f} Cr, contribution Rs{C:.1f} Cr, running cost Rs{cost:.2f} Cr, after cost Rs{C-cost:.1f} Cr")
print(f"break-even recovery {recover*cost/C:.1%}")
for r in (.10, .15, .25, .35): print(f"  recover {r:.0%}: contribution Rs{C*r/recover:.1f} Cr, after cost Rs{C*r/recover-cost:.1f} Cr")
print("GOV split Cr: food %.1f dineout %.1f scenes %.1f" % tuple(x/gov*G for x in (f*food_gov, d*dine_gov, s*scene_gov)))
G2, C2 = scale(46.3e5*.25); print(f"all 46.3 lakh hostel residents, 25% active: GOV Rs{G2:.0f} Cr, contribution Rs{C2:.0f} Cr")
pilot = dict(engineering=4*3*2.5, campus_leads=10*3*.15, first_plan_credits=8000*50/1e5, research=1.5, buffer=4)
print("pilot Rs lakh", pilot, sum(pilot.values()))
print(f"pilot month at 8,000 active: GOV Rs{8000/group*gov/1e5:.1f} lakh, contribution Rs{8000/group*cm/1e5:.1f} lakh")
