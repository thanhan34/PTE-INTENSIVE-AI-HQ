# Floor layout · metres (X east, Z south)

| Floor | West | Spine / center | East |
|---|---|---|---|
| Ground, atrium | Reception (−7, 7) | Entrance (0, 14), stair toe (0, −5) | Open workspace (8, −5) |
| Ground, north wing | Creative (−8, −20), lounge (−8, −32) | Walkable corridor | Engineering (8, −20), data (8, −32) |
| Executive, first bay | Founder (−8, −20) | Stair landing (0, −15) | COO / assistant (8, −20) |
| Executive, second bay | Boardroom (−8, −29) | Corridor to command (0, −39) | Academic (8, −29) |

Employee registry order maps to stations in `apps/web/lib/campus.ts`: COO and assistant upstairs, marketing manager and content creator in creative, researcher in academic, developer in technology. The board has nine destinations; six are allocated to demonstration employees. The CEO is never included in the meeting dispatcher.