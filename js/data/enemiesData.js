export const ENEMY_TYPES = {
  // Minor Enemies (100 BTP, +5% Charge) - Slower pacing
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

  // Medium Enemies (200 BTP, +10% Charge) - Slower pacing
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

  // Major Enemies / Mini-Bosses / Bosses (500 BTP, +25% Charge) - Slower pacing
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
