---
title: Game jams
summary: Two Unity jam games on itch.io. A Snowman's Saga, a browser-playable winter action game, and Meshy's Candy Factory, a one-week puzzle game for Windows.
status: shipped
year: 2021
stack: [Unity, C#, Blender]
links:
  - label: A Snowman's Saga
    href: https://rellsoft.itch.io/snowman-saga
  - label: Meshy's Candy Factory
    href: https://rellsoft.itch.io/meshys-candy-factory
  - label: itch.io
    href: https://rellsoft.itch.io/
order: 60
plate:
  motif: cartridges
---

Two games made for jams between December 2020 and February 2021, both in Unity with every model
built in Blender. Each one shipped with a write-up on its itch.io page, and most of what is below
comes from those write-ups: what was cut, what broke, and what the jam taught.

## A Snowman's Saga

**The jam.** The Great Winter Game Jam 2020, hosted by Firith Studio from 1 to 21 December 2020.
Its theme was winter, with an optional mechanic of risk and reward. The game was the first jam
entry, and it was later entered in Finally Finish Something 2021, a January jam for finishing
projects.

**The game.** Steer a snowman with WASD or the arrow keys, collect his items and as many presents
as possible, and dodge fruitcakes and ugly sweaters, which cost points and knock the presents
around. The risk and reward is Present Rush, a timed mode that raises the score multiplier while
spawning more enemies. It runs in the browser as an HTML5 build.

**How it was built.** Work started around 10 December with a game design document, which settled
early what had to stay and what could be cut. Movement relative to a Cinemachine free-look camera
was the hardest part to get right, and the reason to learn Slerp. The frost trail and the
snowman's end-of-level explosion are Unity particle systems. Everything in the game was modelled,
textured and programmed in Blender 2.91 and Unity, apart from two Asset Store packs: AllSky for
the skybox and lighting, and Danil Piskor's Snow Materials.

**What it taught.** Stockings, a dreidel that added time and a tinsel enemy were planned and cut.
Player feedback came too late to act on, so a snowman can still fly off a high enough ledge, and
there is no persistent high score. The lesson was to playtest early and protect the core loop
before anything else.

## Meshy's Candy Factory

**The jam.** GJL Game Parade Spring 2021, the Games Jobs Live jam, a one-week jam that ran from
21 to 28 February 2021 with the theme "Strength Lies in Differences".

**The game.** Grab a crate, fill it with as much candy as possible from the factory's pipes and
put it on the conveyor before time runs out. A crate that rests on the floor for three seconds
despawns. It is a Windows download.

**How it was built.** Programming, modelling and texturing were solo, with music by a
collaborator. Picking up a crate, filling it and placing it on a conveyor took far longer than
planned, so the jam's theme never made it in, along with a second, smaller candy container that
could make the pipes spit out rare items and a vacuum robot enemy that stole points. Most of the
scripting came from memory and Microsoft's C# documentation, leaning on coroutines throughout.
DOTween drives the UI tweens and Sidearm Studios' Ultimate Sound FX Bundle supplies the effects. It
was also the first jam project kept in a GitHub repository.

**What it taught.** Taming Unity's physics, and getting textures out of Blender and into Unity
cleanly. The bugs that shipped were physics bugs: colliders that stop talking when a crate meets
the conveyor, and crates that destroy each other when pushed together, the price of concave meshes
without hand-made box colliders.

<!-- TODO(relle): credit the music by name? The itch.io page names the composer. -->
