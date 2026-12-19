import json
COMMON = ("Reference image is a rough layout map of a top-down RPG map (game seen from above, slight 3/4). "
 "Repaint it as a finished, highly detailed top-down 16-bit pixel art game background (crisp pixels, JRPG style, like a hand-made pixel art tileset scene), 1536x1024, "
 "keeping the composition exactly: same positions and sizes of the floor areas, circles, paths, bridges and walls as in the layout. "
 "The top ~17% strip is the back wall of the room. Leave the walkable floor fairly clean and readable (characters will walk on it), put decoration at the edges. "
 "No characters, no people, no text, no UI, no grid lines, no frame. ")
FD = "Mood: an abandoned ash-grey banquet hall of a lost fire dancer troupe, dark charcoal stone and lacquered wood, faded crimson silk curtains, scattered red spider lilies (higanbana) petals and small clusters, dim warm ember glow, drifting ash. Palette: muted charcoal, ash grey, deep crimson, a little gold. "
FR = "Mood: a snowy night pavilion of a moonlit sword dancer, pale wooden verandas, white plum blossoms (baekmae) trees and fallen petals, thin snow, frost, pale blue moonlight, quiet and elegant. Palette: snow white, pale blue, slate navy, soft pink-white blossoms. "
P = {
 'fd_entry': FD+"A long horizontal crimson carpet corridor through the middle (as in layout), with three small brass flower trays along it; ash-grey stone floor around, pillars and torn curtains on the back wall.",
 'fd_gallery': FD+"A corridor with two round raised dais platforms connected by crimson carpet cross paths (as in layout); dim lantern stands at the edges.",
 'fd_court': FD+"A round inner courtyard: large circular worn stone stage in the center with a faded red mark in the middle, ash-covered floor tiles around, dead garden pots at the edges.",
 'fd_bridge': FD+"A dark void/chasm full of floating embers with a long broken wooden-stone bridge crossing horizontally in three segments with small gaps (exactly as in layout). Nothing walkable outside the bridge.",
 'fd_stage': FD+"A large oval performance stage of dark wood with a gold-dotted rim and red petal ornaments around the edge, ash-grey hall floor around it.",
 'fd_hearth': FD+"A large oval stage with an extinguished round stone fire hearth (cold coals) in the center, faint circle of red flowers around it, ash-grey hall floor around.",
 'fr_veranda': FR+"A long horizontal wooden veranda walkway in the middle (as in layout) crossing snowy ground, with three thin ice-glass sliding door frames across it, and a warm lantern-lit wooden rest platform at the right end.",
 'fr_garden': FR+"A snowy plum garden: a big round snow-covered clearing in the center with a pale ice-stone round plate in the middle, white plum trees and snow mounds around the edges.",
 'fr_mirror': FR+"A horizontal corridor of frosted ice mirror panels: a long pale-blue glass floor strip in the middle (as in layout) with vertical mirror frame lines, a round pale plate in its center, snowy dark ground above and below.",
 'fr_well': FR+"A round snow-covered courtyard on the left-center with a frozen stone well in its center (as in layout), snowy ground and plum trees around.",
 'fr_moon': FR+"A large round moonlit stage of dark blue-grey stone with a faint inner circle, snowy ground around, white plum trees at the edges, cold moonlight.",
 'fr_sanctum': FR+"A large round moonlit stage of dark blue-grey stone with a faint inner circle, snowy ground around; quiet shrine feeling, white plum branches at the edges.",
}
json.dump({k: COMMON+v+" Save the result as ground-"+k+".png in the current directory." for k,v in P.items()}, open('prompts.json','w'), ensure_ascii=False)
