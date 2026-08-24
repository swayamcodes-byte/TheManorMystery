/**
 * ============================================================================
 * THE MANOR MYSTERY — STORY & NARRATIVE REGISTRY (1920s NOIR EDITION)
 * ============================================================================
 * This file contains all narrative text, room lore, suspect statements,
 * clues, and contradiction rules. Decoupled from game logic for clean architecture.
 */

const MANOR_STORY = {
  title: "The Manor Mystery: Murder at Blackwood Hall",
  date: "November 14, 1924 — A Foggy Autumn Night",
  victim: {
    name: "Lord Reginald Sterling",
    title: "Eccentric Steel Tycoon & Antique Collector",
    tod: "Estimated between 11:00 PM and 11:30 PM",
    causeOfDeath: "Stabbed with an antique silver stiletto letter opener and poisoned with laced port wine."
  },

  // --------------------------------------------------------------------------
  // ROOM DEFINITIONS (Graph Nodes)
  // --------------------------------------------------------------------------
  rooms: {
    foyer: {
      id: "foyer",
      name: "The Grand Foyer",
      eraName: "Entrance Vestibule",
      shortDesc: "The imposing entrance hall of Blackwood Manor.",
      description: "Rain lashes against towering stained-glass windows. A grandfather clock ticks with heavy, solemn beats. Wet coats hang by the brass coat rack, and the air smells of damp wool and cold stone.",
      icon: "🏛️",
      x: 50,  // SVG coordinate percentage (0-100)
      y: 82,
      isLocked: false,
      clueId: "wet_overcoat",
      suspectId: null
    },
    ballroom: {
      id: "ballroom",
      name: "The Grand Ballroom",
      eraName: "The Gold Salon",
      shortDesc: "Gilded mirrors, champagne flutes, and a dormant gramophone.",
      description: "Crystal chandeliers cast long shadows over the polished parquet floor. Half-empty glasses of bootleg gin litter the side tables. A brass gramophone sits silent, its needle scratched into the final groove of a Charleston record.",
      icon: "🎷",
      x: 20,
      y: 65,
      isLocked: false,
      clueId: "scratched_record",
      suspectId: "evelyn"
    },
    dining: {
      id: "dining",
      name: "The Dining Hall",
      eraName: "The Banquet Chamber",
      shortDesc: "A banquet table abandoned in haste.",
      description: "A ten-course feast sits cold under silver cloches. An overturned chair and broken crystal glass suggest an abrupt departure. Silverware gleams beneath gaslight sconces.",
      icon: "🍷",
      x: 50,
      y: 60,
      isLocked: false,
      clueId: "silver_key",
      suspectId: "arthur"
    },
    billiard: {
      id: "billiard",
      name: "The Billiard Room",
      eraName: "Gentlemen's Lounge",
      shortDesc: "Green baize, chalk dust, and cigar haze.",
      description: "Dense blue haze of Cuban cigars hangs in the air. A half-played game of eight-ball remains on the slate table. On the velvet sofa, an ash-stained handkerchief lies crumpled near an empty whiskey tumbler.",
      icon: "🎱",
      x: 80,
      y: 65,
      isLocked: false,
      clueId: "cigar_stub",
      suspectId: "beatrice"
    },
    library: {
      id: "library",
      name: "The Grand Library",
      eraName: "The Scholar's Wing",
      shortDesc: "Floor-to-ceiling leather-bound tomes and rolling ladders.",
      description: "Towering mahogany shelves house first editions and esoteric occult texts. A green banker's lamp illuminates an open volume on toxic botanical extracts. The smell of aged parchment is heavy.",
      icon: "📚",
      x: 20,
      y: 38,
      isLocked: false,
      clueId: "cellar_key",
      suspectId: "vance"
    },
    study: {
      id: "study",
      name: "Lord Sterling's Study",
      eraName: "The Crime Scene",
      shortDesc: "The crime scene where Lord Sterling was slain.",
      description: "Lord Sterling's lifeless body slumps over his mahogany desk. A crystal decanter lies shattered on the Persian rug. The fireplace crackles low, casting dancing shadows over bloody documents.",
      icon: "🔍",
      x: 50,
      y: 35,
      isLocked: false,
      clueId: "broken_watch",
      suspectId: null
    },
    conservatory: {
      id: "conservatory",
      name: "The Winter Conservatory",
      eraName: "The Glass Palmhouse",
      shortDesc: "Humid glasshouse filled with exotic ferns and orchids.",
      description: "Exotic night-blooming jasmine and carnivorous pitcher plants crowd the cast-iron ribs of the conservatory. Muddy footprints lead from the French terrace doors toward the interior hallway.",
      icon: "🌿",
      x: 80,
      y: 38,
      isLocked: false,
      clueId: "muddy_pump",
      suspectId: null
    },
    cellar: {
      id: "cellar",
      name: "The Wine Cellar",
      eraName: "The Vault & Speakeasy Cache",
      shortDesc: "Damp brick vaults storing vintage port and contraband spirits.",
      description: "Chilled cobwebbed alcoves lined with dusty bottles of 1912 Romanée-Conti. Hidden behind a false wine rack sits a bootlegger's stash of Canadian rye whiskey crates.",
      icon: "🍾",
      x: 20,
      y: 12,
      isLocked: true,
      requiredKey: "cellar_key",
      unlockMessage: "You unlock the heavy wrought-iron cellar gate using the Heavy Brass Key found in the Library.",
      clueId: "poison_vial",
      suspectId: "moretti"
    },
    bedroom: {
      id: "bedroom",
      name: "The Master Bedroom",
      eraName: "Lord Sterling's Quarters",
      shortDesc: "Luxurious velvet canopy bed and a mahogany vanity.",
      description: "Silken drapes hang around an unmade four-poster bed. The mahogany dressing table drawers have been ransacked. Hidden under the mattress is an envelope sealed with crimson wax.",
      icon: "🛏️",
      x: 50,
      y: 12,
      isLocked: true,
      requiredKey: "silver_key",
      unlockMessage: "You unlock the ornate bedroom door using the Silver Skeleton Key found in the Dining Hall.",
      clueId: "forged_will",
      suspectId: null
    },
    attic: {
      id: "attic",
      name: "The Secret Attic",
      eraName: "The Blackwood Vault",
      shortDesc: "Dusty rafters holding long-buried secrets and forgotten trunks.",
      description: "Moonlight streams through a circular spider-webbed window. Old steamer trunks and portrait sheets cover the floorboards. In the darkest corner, a fresh smear of blood marks an open chest.",
      icon: "🕯️",
      x: 80,
      y: 12,
      isLocked: true,
      requiredKey: "attic_lever_hint",
      unlockMessage: "Following the clue found in the Study, you locate the secret spring-latch behind the portrait and climb into the Attic!",
      clueId: "bloody_stiletto",
      suspectId: null
    }
  },

  // --------------------------------------------------------------------------
  // ROOM CONNECTIONS (Graph Edges / Adjacency List Blueprint)
  // --------------------------------------------------------------------------
  connections: [
    ["foyer", "ballroom"],
    ["foyer", "dining"],
    ["foyer", "billiard"],
    ["ballroom", "library"],
    ["dining", "study"],
    ["billiard", "conservatory"],
    ["library", "study"],
    ["conservatory", "study"],
    ["library", "cellar"],
    ["study", "bedroom"],
    ["conservatory", "attic"],
    ["bedroom", "cellar"],
    ["bedroom", "attic"]
  ],

  // --------------------------------------------------------------------------
  // SUSPECTS (Hash Map Entries)
  // --------------------------------------------------------------------------
  suspects: {
    arthur: {
      id: "arthur",
      name: "Arthur Finch",
      role: "The Stately Butler",
      avatar: "👨‍🦳",
      portraitDesc: "Crisply pressed tailcoat, silver hair, unwavering posture, stiff upper lip.",
      quote: "A gentleman's gentleman sees everything, sir, but repeats only what is proper.",
      alibi: "I was in the Kitchen and Pantry from 10:45 PM until midnight polishing the family silver for tomorrow's brunch. I never set foot near the Master's Study.",
      motive: "Lord Sterling had threatened to fire Arthur without a pension after discovering Arthur had been pocketing vintage cellar wines.",
      roomLocation: "dining",
      contradictionClue: "wet_overcoat",
      contradictionText: "Arthur claims he stayed indoors in the pantry all night, yet his monogrammed tailcoat overcoat in the Foyer is soaking wet from the outdoor storm, and his silver skeleton key was discarded in haste in the Dining Hall."
    },
    evelyn: {
      id: "evelyn",
      name: "Evelyn Cross",
      role: "The Speakeasy Jazz Singer",
      avatar: "💃",
      portraitDesc: "Emerald flapper gown, diamond headband, silk gloves, and a smoldering cigarette holder.",
      quote: "Darling, melodies are easy to fake. Passion isn't. And neither is blood money.",
      alibi: "I was on the Ballroom stage performing jazz standards from 10:30 PM straight through until the shouting started at 11:45 PM. Everyone in the Ballroom saw me singing at the piano!",
      motive: "Lord Sterling owned Evelyn's recording contract and extortionately withheld all her royalties. She was facing bankruptcy and ruin.",
      roomLocation: "ballroom",
      contradictionClue: "scratched_record",
      contradictionText: "Evelyn claims she sang continuously until 11:45 PM, but the gramophone in the Ballroom was mechanically playing a record that stalled at 11:05 PM! Furthermore, her customized French satin heel matches the fresh muddy print outside the study's terrace."
    },
    moretti: {
      id: "moretti",
      name: "Frank 'Lucky' Moretti",
      role: "The Chicago Bootlegger",
      avatar: "🕶️",
      portraitDesc: "Pinstripe suit, fedora tilted low, gold pinky ring, perpetual nervous smirk.",
      quote: "Look detective, I sell high-class hooch to high-class stiffs. Murder is bad for repeat business.",
      alibi: "I dropped off five crates of Canadian whiskey in the Cellar at 10:00 PM and stayed down there doing inventory until 11:30 PM. I never went upstairs to the Study.",
      motive: "Lord Sterling owed the Moretti syndicate $50,000 in unpaid speakeasy liquor debts and refused to pay.",
      roomLocation: "cellar",
      contradictionClue: "poison_vial",
      contradictionText: "Frank claims he only brought whiskey crates, but an opened vial of industrial potassium cyanide was discovered hidden inside one of his shipment boxes, with residue matching the poisoned decanter in the Study."
    },
    beatrice: {
      id: "beatrice",
      name: "Lady Beatrice Montgomery",
      role: "The Flapper Socialite & Niece",
      avatar: "🍸",
      portraitDesc: "Bobbed haircut, pearl necklace, feather boa, clutching a dry martini.",
      quote: "Uncle Reginald was a dreadful bore, darling, but one doesn't simply ruin one's manicure over him.",
      alibi: "I was lounging in the Billiard Room sipping sidecars and gossiping with guests between 11:00 PM and 11:30 PM. Ask anyone!",
      motive: "She was Lord Sterling's only living niece and stood to inherit his vast millions under his original estate will.",
      roomLocation: "billiard",
      contradictionClue: "forged_will",
      contradictionText: "Beatrice claims she had nothing to gain from sudden violence, but the freshly inked forged will in the Master Bedroom disinherits the charity trust entirely in her favor, complete with her distinctive violet perfume."
    },
    vance: {
      id: "vance",
      name: "Dr. Julian Vance",
      role: "The Family Physician",
      avatar: "🩺",
      portraitDesc: "Gold spectacles, tweed waistcoat, leather medical bag, smelling faintly of carbolic acid.",
      quote: "Lord Reginald's heart was a ticking time bomb, Inspector. Any excitement could have finished him.",
      alibi: "I was secluded in the Library from 10:50 PM until 11:40 PM reviewing Lord Sterling's medical charts. I only left when I heard the commotion.",
      motive: "Dr. Vance had been falsifying Lord Sterling's medical prescriptions to cover up an illegal morphine addiction.",
      roomLocation: "library",
      contradictionClue: "broken_watch",
      contradictionText: "Dr. Vance claims Lord Sterling died of heart failure during an argument at 11:40 PM, but the victim's pocket watch was violently smashed at precisely 11:15 PM during a physical struggle with the killer."
    }
  },

  // --------------------------------------------------------------------------
  // CLUES & EVIDENCE (Hash Map Entries)
  // --------------------------------------------------------------------------
  clues: {
    wet_overcoat: {
      id: "wet_overcoat",
      title: "Soaked Monogrammed Overcoat",
      roomFound: "foyer",
      icon: "🧥",
      tag: "Physical Evidence",
      description: "A heavy woolen butler's coat dripping with rainwater. The monogram reads 'A.F.'. Someone wearing this dashed outside into the storm right before midnight.",
      revealsKey: null,
      contradictsSuspect: "arthur"
    },
    scratched_record: {
      id: "scratched_record",
      title: "Stalled Charleston Gramophone",
      roomFound: "ballroom",
      icon: "🎶",
      tag: "Audio Alibi",
      description: "A phonograph player with the needle stuck on a repeating scratch. The automated timer mechanism shows it ran out of spring tension at 11:05 PM, proving the live music stopped long before the murder.",
      revealsKey: null,
      contradictsSuspect: "evelyn"
    },
    silver_key: {
      id: "silver_key",
      title: "Silver Skeleton Key",
      roomFound: "dining",
      icon: "🗝️",
      tag: "Key Item",
      description: "An ornate silver key engraved with the Sterling family crest. It appears to unlock the Master Bedroom upstairs.",
      revealsKey: "silver_key",
      contradictsSuspect: null
    },
    cigar_stub: {
      id: "cigar_stub",
      title: "Lipstick-Stained Cigarillo",
      roomFound: "billiard",
      icon: "🚬",
      tag: "Trace Evidence",
      description: "An imported Russian Turkish cigarillo with a smudge of crimson lipstick. Beatrice was smoking here, but left in a hurry before 11:10 PM.",
      revealsKey: null,
      contradictsSuspect: "beatrice"
    },
    cellar_key: {
      id: "cellar_key",
      title: "Heavy Brass Cellar Key",
      roomFound: "library",
      icon: "🔑",
      tag: "Key Item",
      description: "A heavy cast-brass key tucked inside an hollowed-out medical dictionary. Unlocks the Wine Cellar iron gate.",
      revealsKey: "cellar_key",
      contradictsSuspect: null
    },
    broken_watch: {
      id: "broken_watch",
      title: "Smashed Gold Pocket Watch",
      roomFound: "study",
      icon: "⏱️",
      tag: "Timeline Evidence",
      description: "Lord Sterling's gold Waltham watch, crushed against the desk corner. The hands are permanently frozen at 11:15 PM. Beside it is a torn notebook page mentioning an attic lever behind the portrait.",
      revealsKey: "attic_lever_hint",
      contradictsSuspect: "vance"
    },
    muddy_pump: {
      id: "muddy_pump",
      title: "Muddy French Heel Print",
      roomFound: "conservatory",
      icon: "👠",
      tag: "Footprint Evidence",
      description: "Fresh mud from the rainy garden terrace stamped onto the marble tiles. The distinct narrow 3-inch French heel matches custom Parisian stage shoes worn by Evelyn Cross.",
      revealsKey: null,
      contradictsSuspect: "evelyn"
    },
    poison_vial: {
      id: "poison_vial",
      title: "Vial of Laced Cyanide Residue",
      roomFound: "cellar",
      icon: "🧪",
      tag: "Chemical Evidence",
      description: "A small amber apothecary bottle bearing bootlegger shipment marks. Traces of bitter almond powder match the residue in Lord Sterling's poisoned port decanter.",
      revealsKey: null,
      contradictsSuspect: "moretti"
    },
    forged_will: {
      id: "forged_will",
      title: "Freshly Inked Last Will",
      roomFound: "bedroom",
      icon: "📜",
      tag: "Documentary Evidence",
      description: "A testament drawn up this very evening transferring the entire Sterling estate to Beatrice Montgomery. The ink is barely dry, and the signature is a clumsy tracing.",
      revealsKey: null,
      contradictsSuspect: "beatrice"
    },
    bloody_stiletto: {
      id: "bloody_stiletto",
      title: "Antique Silver Stiletto & Silk Glove",
      roomFound: "attic",
      icon: "🗡️",
      tag: "Murder Weapon",
      description: "The primary murder weapon! An antique Italian silver stiletto blade coated in dried blood, wrapped inside a torn emerald silk evening glove with a singer's monogram.",
      revealsKey: null,
      contradictsSuspect: "evelyn"
    }
  },

  // --------------------------------------------------------------------------
  // TRUE SOLUTION & ACCUSATION RESOLUTION
  // --------------------------------------------------------------------------
  solution: {
    culpritId: "evelyn",
    weaponClueId: "bloody_stiletto",
    criticalProofClueId: "muddy_pump",
    explanation: `THE TRUTH UNMASKED:
Evelyn Cross was the mastermind and executioner! 

At 11:00 PM, she set the Ballroom gramophone on an automated spring timer to fake her musical alibi, slipped out through the rainy conservatory terrace in her emerald gown and French pumps, and confronted Lord Sterling in his Study at 11:15 PM over her extortionate recording contract.

When Lord Sterling mocked her, she laced his port decanter with cyanide procured from the bootlegger's cache, but during a violent struggle (which smashed his pocket watch at 11:15 PM), she seized the antique silver stiletto from his desk and struck him down!

She fled upstairs to hide the bloodstained dagger and her torn emerald silk glove in the Secret Attic before sneaking back into the Manor just as the murder was discovered.`,
    wrongCulpritExplanations: {
      arthur: "Arthur Finch is guilty of stealing vintage wines and lying about slipping out into the rain to hide his stash, but he did not murder the Master. Lord Sterling's murder was driven by passion and vengeance, not petty cellar theft.",
      moretti: "Frank Moretti is an unscrupulous bootlegger who smuggled tainted liquor, but he was trapped in the cellar counting his cash. He wanted Lord Sterling alive to extort his $50,000 debt.",
      beatrice: "Lady Beatrice Montgomery was caught forging the will in the bedroom, but she is a coward who faints at the sight of blood. She attempted to exploit the death after hearing the commotion, but she did not strike the blow.",
      vance: "Dr. Vance is a crooked doctor who peddled illicit morphine, but he arrived at the study only after Lord Sterling was already dead and tried to cover his malpractice by claiming natural heart failure."
    }
  }
};
