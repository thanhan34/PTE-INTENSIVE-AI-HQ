# Phase 2 · Spatial Atlas

The dashboard remains the executive overview. `/office` opens a local architectural cutaway; its cards, type, amber selection, rounded controls and Vietnamese labels extend the existing shell. The overview is deliberately roofless for sightlines. Selecting a room hides adjacent suites, not the room's furniture, and interpolates camera and target. A seat selection brings the camera closer. OrbitControls takes over immediately on direct input. Reset restores the overview.

`Office.tsx` handles controls, loading, fullscreen, error/context-loss fallback and reduced-motion preference. `office/Scene.tsx` owns camera, local reflections, shadows, lighting and demand rendering. `office/interiors.ts` batches authored furniture and resolves 3D picking by instance. Room selection is also keyboard-accessible from the directory. Local GLB slots are optional and unused. No network models, avatars, external HDRIs, remote fonts, agents or credentials are required.

High quality enables shadows, local additive light-strip halos and higher pixel density. The halo is a targeted bloom approximation, not a full-screen postprocessing pass. Low quality keeps the furniture and signs. Night changes environment lighting, not employee status. The data center's slow indicator is decorative and pauses outside the room or under reduced motion. The worker and authorization boundaries are unchanged.

## Browser captures

These are PNGs of the rendered production browser viewer, including its controls and static-model caption.

![Full headquarters](evidence/phase-2/01-headquarters.png)
![CEO office](evidence/phase-2/02-ceo-office.png)
![Marketing Studio](evidence/phase-2/03-marketing-studio.png)
![Conference Room](evidence/phase-2/04-conference-room.png)
![AI Data Center](evidence/phase-2/05-ai-data-center.png)