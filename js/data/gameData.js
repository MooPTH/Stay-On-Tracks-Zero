// Turret Frames Data
export const TURRET_FRAMES = [
  {
    id: "frame_classic",
    name: "The Classic",
    rarity: "Standard",
    description: "A reliable jack-of-all-trades standard iron turret chassis.",
    power: 1.0, // 0.5x actual damage dealt base multiplier
    firerate: 6.0, // Shots per second
    weight: 45, // Lower = faster turning (30 to 80)
    stability: 65, // Higher = lower recoil and spread (20 to 90)
    sellValue: 600,
    icon: "⚙️"
  },
  {
    id: "frame_ironclad",
    name: "Ironclad Heavy",
    rarity: "Specialized",
    description: "Reinforced cast-iron casing. Delivers massive stopping power with heavy recoil dampening at the cost of traverse speed.",
    power: 1.6,
    firerate: 3.5,
    weight: 75,
    stability: 85,
    sellValue: 3600,
    icon: "🛡️"
  },
  {
    id: "frame_zephyr",
    name: "Zephyr Rotary",
    rarity: "Specialized",
    description: "Ultra-lightweight brass alloy frame built for blistering rotational agility and high cyclic fire rates.",
    power: 0.75,
    firerate: 12.0,
    weight: 28,
    stability: 45,
    sellValue: 3600,
    icon: "🌪️"
  },
  {
    id: "frame_clockwork",
    name: "Clockwork Marksman",
    rarity: "Secondary",
    description: "Precision-geared barrel assembly with supreme mechanical stability for long-range target elimination.",
    power: 1.3,
    firerate: 4.8,
    weight: 52,
    stability: 92,
    sellValue: 1200,
    icon: "⏱️"
  },
  {
    id: "frame_spitter",
    name: "Steam Spitter",
    rarity: "Secondary",
    description: "Dual pneumatic chambers that discharge rounds in rapid bursts, slightly erratic recoil.",
    power: 0.9,
    firerate: 9.5,
    weight: 38,
    stability: 50,
    sellValue: 1200,
    icon: "💨"
  }
];

// Turret Cores Data
export const TURRET_CORES = [
  {
    id: "core_steam_charge",
    name: "Steam Charge",
    rarity: "Standard",
    description: "The baseline boiler regulator. A gentle, balanced booster to all subsystems with zero drawbacks.",
    modPower: 0.05,
    modFirerate: 0.05,
    modStability: 5,
    moduleCapacity: 4,
    attribute: "Steady Pressure: Base performance increased with consistent output.",
    sellValue: 400,
    icon: "♨️"
  },
  {
    id: "core_tesla_dynamo",
    name: "Tesla Arc Dynamo",
    rarity: "Specialized",
    description: "High-voltage electrostatic induction core. Imbues continuous electric discharge into shots.",
    modPower: 0.25,
    modFirerate: 0.15,
    modStability: -10,
    moduleCapacity: 5,
    attribute: "Shockwave: Every 10th shot discharges an arc chain hitting up to 3 nearby enemies.",
    sellValue: 3600,
    icon: "⚡"
  },
  {
    id: "core_clockwork_overdrive",
    name: "Clockwork Overdrive",
    rarity: "Specialized",
    description: "Supercharged spring-loaded escapement gearing that doubles cyclic fire rates.",
    modPower: -0.15,
    modFirerate: 0.50,
    modStability: -15,
    moduleCapacity: 3,
    attribute: "Adrenaline Spring: Killing an enemy gives +20% fire rate for 2.5 seconds (stacks up to 3x).",
    sellValue: 3600,
    icon: "⏳"
  },
  {
    id: "core_aegis_furnace",
    name: "Aegis Blast Furnace",
    rarity: "Secondary",
    description: "Armored containment core providing supreme chassis stabilization and energy shielding.",
    modPower: 0.10,
    modFirerate: -0.10,
    modStability: 25,
    moduleCapacity: 6,
    attribute: "Thermal Plating: Reduces train hull damage taken by 15%.",
    sellValue: 1200,
    icon: "🔥"
  },
  {
    id: "core_heavy_caliber",
    name: "Dreadnought Breaker",
    rarity: "Specialized",
    description: "Massive reinforced combustion chamber for devastating single-shot impact.",
    modPower: 0.60,
    modFirerate: -0.30,
    modStability: -5,
    moduleCapacity: 2,
    attribute: "Impact Crushing: Projectiles penetrate through the first enemy struck.",
    sellValue: 3600,
    icon: "💥"
  },
  {
    id: "core_pneumatic_booster",
    name: "Pneumatic Surge",
    rarity: "Secondary",
    description: "Dual piston air compressor improving cycling and heat dissipation.",
    modPower: 0.0,
    modFirerate: 0.20,
    modStability: 10,
    moduleCapacity: 4,
    attribute: "Quick Vent: Card cooldown duration reduced by 2 seconds.",
    sellValue: 1200,
    icon: "💨"
  }
];

// Turret Modules Data
export const TURRET_MODULES = [
  // Minor Modules (Slot size 1) - By-products & standard
  {
    id: "mod_copper_rifling",
    name: "Copper Rifling",
    rarity: "By-product",
    slotSize: 1,
    description: "Spiral bore alignment that increases projectile velocity and accuracy.",
    attribute: "+8% Turret Power and +5 Stability.",
    effect: { power: 0.08, stability: 5, firerate: 0 },
    sellValue: 100,
    icon: "🔩"
  },
  {
    id: "mod_quick_feeder",
    name: "Piston Feeder",
    rarity: "By-product",
    slotSize: 1,
    description: "Smooth mechanical ammo hopper increasing cyclic rate.",
    attribute: "+10% Turret Firerate.",
    effect: { power: 0, stability: 0, firerate: 0.10 },
    sellValue: 100,
    icon: "⚙️"
  },
  {
    id: "mod_brass_counterweight",
    name: "Brass Counterweight",
    rarity: "By-product",
    slotSize: 1,
    description: "Balanced ballast weight reducing recoil spread.",
    attribute: "+15 Turret Stability.",
    effect: { power: 0, stability: 15, firerate: 0 },
    sellValue: 100,
    icon: "⚖️"
  },
  {
    id: "mod_greased_bearing",
    name: "Greased Bearing",
    rarity: "By-product",
    slotSize: 1,
    description: "Low-friction ring bearing speeding up turret rotation.",
    attribute: "Decreases Turret Weight by 12 (faster aim speed).",
    effect: { weightMod: -12 },
    sellValue: 100,
    icon: "🛢️"
  },
  {
    id: "mod_steam_siphon",
    name: "Steam Siphon",
    rarity: "By-product",
    slotSize: 1,
    description: "Siphons boiler vapor into charge accumulation.",
    attribute: "+15% Charge gained from defeated enemies.",
    effect: { chargeBonus: 0.15 },
    sellValue: 100,
    icon: "💨"
  },

  // Advanced Modules (Slot size 1 or 2) - Secondary
  {
    id: "mod_incendiary_injector",
    name: "Napalm Primer",
    rarity: "Secondary",
    slotSize: 1,
    description: "Injects volatile oil onto bullets, setting targets ablaze.",
    attribute: "Shots have a 25% chance to Ignite targets for 40 burn damage over 3s.",
    effect: { igniteChance: 0.25, burnDmg: 40, burnDur: 3 },
    sellValue: 1200,
    icon: "🔥"
  },
  {
    id: "mod_tungsten_core_slugs",
    name: "Tungsten Core",
    rarity: "Secondary",
    slotSize: 2,
    description: "Dense tungsten cores that shatter enemy armor plates.",
    attribute: "+20% Power and shots ignore 50% enemy armor.",
    effect: { power: 0.20, armorPierce: 0.50 },
    sellValue: 1200,
    icon: "🪨"
  },
  {
    id: "mod_gyro_stabilizer",
    name: "Gyroscopic Stabilizer",
    rarity: "Secondary",
    slotSize: 2,
    description: "Spinning brass flywheel that practically eliminates barrel vibration.",
    attribute: "+30 Stability, -10 Weight, and +10% Firerate.",
    effect: { stability: 30, weightMod: -10, firerate: 0.10 },
    sellValue: 1200,
    icon: "🧭"
  },

  // Major Modules (Slot size 2) - Specialized
  {
    id: "mod_tesla_coil_array",
    name: "Tesla Capacitor Array",
    rarity: "Specialized",
    slotSize: 2,
    description: "Arcing electrical capacitors that zap nearby enemies whenever the train is attacked.",
    attribute: "Retaliatory Discharge: Emits 120 lightning damage to all nearby attackers when train takes a hit.",
    effect: { shockRetaliation: 120 },
    sellValue: 3600,
    icon: "⚡"
  },
  {
    id: "mod_nanite_repair_matrix",
    name: "Nanite Hull Splicer",
    rarity: "Specialized",
    slotSize: 2,
    description: "Microscopic automata constantly repairing train carriage damage.",
    attribute: "Increases baseline train regeneration by +15 HP/s and max out-of-combat regen to 75 HP/s.",
    effect: { bonusRegen: 15, maxRegenBonus: 25 },
    sellValue: 3600,
    icon: "🧪"
  },
  {
    id: "mod_overclock_regulator",
    name: "Volatile Overclocker",
    rarity: "Specialized",
    slotSize: 2,
    description: "Pressurizes chamber to extreme limits for immense fire rate at the expense of recoil.",
    attribute: "+40% Firerate, +15% Power, -15 Stability.",
    effect: { firerate: 0.40, power: 0.15, stability: -15 },
    sellValue: 3600,
    icon: "💥"
  }
];

// Cards Data Catalog
export const CARDS_DATA = [
  {
    id: "card_ap_rounds",
    name: "Armor-Piercing Rounds",
    type: "Bullet Switch",
    category: "bullet",
    rarity: "Standard",
    maxCopies: 4,
    description: "Loads hardened armor-piercing ammunition for 20 seconds. Shots penetrate armor and pierce through 1 enemy.",
    duration: 20,
    permanent: false,
    effect: {
      type: "bullet_ap",
      damageMult: 1.35,
      penetration: 1,
      color: "#38bdf8",
      trailColor: "rgba(56, 189, 248, 0.6)"
    },
    sellValue: 100,
    icon: "🎯"
  },
  {
    id: "card_incendiary_rounds",
    name: "Dragon's Breath Rounds",
    type: "Bullet Switch",
    category: "bullet",
    rarity: "Secondary",
    maxCopies: 4,
    description: "Imbues ammunition with chemical fire for 18 seconds. Hits explode in fiery AoE and inflict heavy burn DoT.",
    duration: 18,
    permanent: false,
    effect: {
      type: "bullet_incendiary",
      damageMult: 1.2,
      burnDmg: 50,
      burnDur: 4,
      aoeRadius: 40,
      color: "#f97316",
      trailColor: "rgba(249, 115, 22, 0.7)"
    },
    sellValue: 1200,
    icon: "🔥"
  },
  {
    id: "card_tesla_rounds",
    name: "Tesla Arc Conduits",
    type: "Bullet Switch",
    category: "bullet",
    rarity: "Secondary",
    maxCopies: 4,
    description: "Supercharges ammo with high voltage for 15 seconds. Critical hits arc lightning chains to 3 adjacent targets.",
    duration: 15,
    permanent: false,
    effect: {
      type: "bullet_tesla",
      damageMult: 1.15,
      chainTargets: 3,
      chainDamage: 75,
      color: "#a855f7",
      trailColor: "rgba(168, 85, 247, 0.8)"
    },
    sellValue: 1200,
    icon: "⚡"
  },
  {
    id: "card_flak_shrapnel",
    name: "Flak Shrapnel Shells",
    type: "Bullet Switch",
    category: "bullet",
    rarity: "Specialized",
    maxCopies: 2,
    description: "Heavy explosive burst munitions for 15 seconds. Rounds burst on hit into 6 lethal shrapnel pellets.",
    duration: 15,
    permanent: false,
    effect: {
      type: "bullet_flak",
      damageMult: 1.5,
      shrapnelCount: 6,
      shrapnelDamage: 30,
      color: "#eab308",
      trailColor: "rgba(234, 179, 8, 0.8)"
    },
    sellValue: 3600,
    icon: "💥"
  },
  {
    id: "card_heavy_slug_perm",
    name: "Forged Caliber Upgrade",
    type: "Bullet Switch",
    category: "bullet",
    rarity: "Specialized",
    maxCopies: 2,
    description: "Permanent caliber enhancement for the current ride: +25% Base Shot Damage and increased stagger.",
    duration: 0,
    permanent: true,
    effect: {
      type: "perm_damage",
      damageMult: 1.25,
      stagger: 1.5
    },
    sellValue: 3600,
    icon: "🏆"
  },
  {
    id: "card_overclock_steam",
    name: "Boiler Overclock",
    type: "Buff",
    category: "buff",
    rarity: "Standard",
    maxCopies: 4,
    description: "Discharges safety valves for +60% Fire Rate for 12 seconds.",
    duration: 12,
    passive: { firerate: 0.05 },
    effect: {
      type: "buff_firerate",
      firerateMult: 1.6
    },
    sellValue: 100,
    icon: "💨"
  },
  {
    id: "card_recoil_clamp",
    name: "Hydraulic Locking Clamp",
    type: "Buff",
    category: "buff",
    rarity: "Standard",
    maxCopies: 4,
    description: "Clamps the turret mount, providing pinpoint laser accuracy and zero recoil for 15 seconds.",
    duration: 15,
    passive: { stability: 10 },
    effect: {
      type: "buff_stability",
      stabilityBonus: 100,
      spreadMult: 0.05
    },
    sellValue: 100,
    icon: "🔒"
  },
  {
    id: "card_rapid_targeter",
    name: "Optical Rangefinder",
    type: "Buff",
    category: "buff",
    rarity: "Secondary",
    maxCopies: 4,
    description: "Optical magnification system: +30% Critical Hit Chance and +35% Critical Damage for 16 seconds.",
    duration: 16,
    passive: { critChance: 0.05 },
    effect: {
      type: "buff_crit",
      critChance: 0.30,
      critDamageMult: 1.35
    },
    sellValue: 1200,
    icon: "🔭"
  },
  {
    id: "card_supercharge_dynamo",
    name: "Aether Surge",
    type: "Buff",
    category: "buff",
    rarity: "Specialized",
    maxCopies: 2,
    description: "Massive aetheric overload: +50% Power, +40% Fire Rate, and infinite pierce for 10 seconds.",
    duration: 10,
    passive: { power: 0.08 },
    effect: {
      type: "buff_supercharge",
      powerMult: 1.5,
      firerateMult: 1.4,
      infinitePierce: true
    },
    sellValue: 3600,
    icon: "⚡"
  },
  {
    id: "card_crude_patch",
    name: "Crude Rivet Patch",
    type: "Heal",
    category: "defense",
    rarity: "Standard",
    maxCopies: 4,
    description: "Instantly restores 200 Train HP with emergency riveted steel plates.",
    duration: 0,
    effect: {
      type: "heal_instant",
      amount: 200
    },
    sellValue: 100,
    icon: "🩹"
  },
  {
    id: "card_nanite_salve",
    name: "Nanite Infusion Siphon",
    type: "Heal",
    category: "defense",
    rarity: "Secondary",
    maxCopies: 4,
    description: "Floods train hull with repair nanites: Regens +45 HP/s for 12 seconds (540 Total HP).",
    duration: 12,
    effect: {
      type: "heal_regen",
      rate: 45,
      duration: 12
    },
    sellValue: 1200,
    icon: "💉"
  },
  {
    id: "card_aegis_barrier",
    name: "Magnetic Steam Barrier",
    type: "Shield",
    category: "defense",
    rarity: "Secondary",
    maxCopies: 4,
    description: "Projects a high-pressure kinetic shield bubble absorbing up to 400 incoming damage for 15s.",
    duration: 15,
    effect: {
      type: "shield_absorb",
      shieldHp: 400,
      duration: 15
    },
    sellValue: 1200,
    icon: "🛡️"
  },
  {
    id: "card_emergency_blast",
    name: "Boiler Emergency Purge",
    type: "Specialized",
    category: "defense",
    rarity: "Specialized",
    maxCopies: 2,
    description: "Releases a devastating 360° scalding steam blast across the tracks, vaporizing all minor enemies and healing 300 HP.",
    duration: 0,
    effect: {
      type: "screen_wipe_heal",
      damage: 450,
      heal: 300
    },
    sellValue: 3600,
    icon: "💣"
  }
];

// Starter "Utility" Deck (40 Cards)
export function createStarterDeck() {
  const deck = [];
  deck.push("card_ap_rounds", "card_ap_rounds");
  for (let i = 0; i < 8; i++) deck.push("card_crude_patch");
  for (let i = 0; i < 8; i++) deck.push("card_overclock_steam");
  for (let i = 0; i < 8; i++) deck.push("card_recoil_clamp");
  for (let i = 0; i < 6; i++) deck.push("card_incendiary_rounds");
  for (let i = 0; i < 4; i++) deck.push("card_nanite_salve");
  for (let i = 0; i < 4; i++) deck.push("card_aegis_barrier");
  return deck;
}

// Enemy Archetypes (Slower pacing & readable combat)
export const ENEMY_TYPES = {
  steam_crawler: {
    id: "steam_crawler",
    name: "Steam Crawler",
    tier: "minor",
    maxHp: 45,
    speed: 55, // Slower pace (was 120)
    btp: 100,
    chargeYield: 5,
    size: 22,
    color: "#a3704c",
    flying: false,
    description: "Skittering scrap automaton that crawls along the tracks."
  },
  scout_drone: {
    id: "scout_drone",
    name: "Scout Drone",
    tier: "minor",
    maxHp: 35,
    speed: 75, // Slower pace (was 155)
    btp: 100,
    chargeYield: 5,
    size: 18,
    color: "#64748b",
    flying: true,
    description: "Aerial reconnaissance drone with weaving flight."
  },
  rust_beetle: {
    id: "rust_beetle",
    name: "Rust Beetle",
    tier: "minor",
    maxHp: 70,
    speed: 45, // Slower pace (was 95)
    btp: 100,
    chargeYield: 5,
    size: 26,
    color: "#b45309",
    flying: false,
    description: "Armored insectoid scavenger with thick plating."
  },
  iron_stalker: {
    id: "iron_stalker",
    name: "Iron Stalker",
    tier: "medium",
    maxHp: 160,
    speed: 38, // Slower pace (was 80)
    btp: 200,
    chargeYield: 10,
    size: 34,
    color: "#475569",
    flying: false,
    hasShield: true,
    description: "Bipedal combat mech with front ballistic shield."
  },
  rocket_harrier: {
    id: "rocket_harrier",
    name: "Rocket Harrier",
    tier: "medium",
    maxHp: 130,
    speed: 50, // Slower pace (was 105)
    btp: 200,
    chargeYield: 10,
    size: 30,
    color: "#dc2626",
    flying: true,
    rangedAttack: true,
    description: "Flying assault craft that approaches steadily."
  },
  mortar_automaton: {
    id: "mortar_automaton",
    name: "Steam Mortar",
    tier: "medium",
    maxHp: 200,
    speed: 32, // Slower pace (was 65)
    btp: 200,
    chargeYield: 10,
    size: 38,
    color: "#78716c",
    flying: false,
    rangedAttack: true,
    description: "Heavy siege crawler with thick armor."
  },
  dreadnought_colossus: {
    id: "dreadnought_colossus",
    name: "Iron Dreadnought",
    tier: "major",
    maxHp: 750,
    speed: 24, // Slower pace (was 50)
    btp: 500,
    chargeYield: 25,
    size: 56,
    color: "#991b1b",
    flying: false,
    boss: true,
    description: "Colossal multi-legged industrial war engine."
  },
  sky_leviathan: {
    id: "sky_leviathan",
    name: "Aether Leviathan",
    tier: "major",
    maxHp: 650,
    speed: 28, // Slower pace (was 60)
    btp: 500,
    chargeYield: 25,
    size: 52,
    color: "#7e22ce",
    flying: true,
    boss: true,
    description: "Massive floating airship-beast pulsing with volatile energy."
  }
};
