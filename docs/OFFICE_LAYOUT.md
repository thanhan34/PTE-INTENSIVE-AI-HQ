# Floor plan · level 01

Y is up; coordinates below are scene units (approximately metres). Each cutaway module occupies 8.24 × 6.34. The central east–west gallery occupies the gap between rows. Back walls stop short of the right edge, providing a passage; outside-facing glass and open fronts keep rooms visible from the overview.

| West → east | x = −12.6 | x = −4.2 | x = 4.2 | x = 12.6 |
|---|---|---|---|---|
| North, z = −4.6 | 01 CEO: An Đoàn, founder desk | 02 Executive: PTE001, PTE002 | 03 Marketing: PTE003, PTE004, portrait set | 04 Academic: PTE005, reference shelves |
| Gallery | west access | conference access | studio access | east access |
| South, z = 4.6 | 07 Lounge: coffee bar, sofas | 06 Conference: eight seats, presentation display | 05 Technology: PTE006, test equipment | 08 Data: twin rack aisles |

`apps/web/lib/office-layout.ts` defines IDs, centers, finishes, captions, room-local optional GLBs and employee IDs. Names are resolved from the existing registry. Each dedicated chair has a named `character-socket:PTE00x` Object3D in local coordinates. Seats are vacant, never live. To extend the plan: add a module, extend the gallery slab and revise overview framing/shadow coverage; selection and the directory derive from the configuration.