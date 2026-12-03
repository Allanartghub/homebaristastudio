window.STUDIO_DATA = {
  currency: 'EUR',
  defaultMachine: 'duo',
  machines: {
    uno: {
      name: 'Ascaso Steel UNO PID — Black',
      short: 'Steel UNO PID',
      intro: 'A considered entry into home espresso, with a compact steel body, PID temperature control and a single thermoblock for brewing and steaming in sequence.',
      features: ['Single thermoblock', 'PID temperature control', 'Compact steel design'],
      usps: [
        {title: 'Single thermoblock', text: 'Brew espresso and steam milk sequentially.'},
        {title: 'PID temperature control', text: 'Fine-tune brewing temperature to suit your coffee.'},
        {title: 'Compact steel design', text: 'A considered footprint for your home coffee station.'}
      ],
      badges: [
        {title: 'Single thermoblock', text: 'One heating system for coffee and steam, used sequentially.'},
        {title: 'PID control', text: 'Fine-tune brewing temperature.'},
        {title: 'Designed for home', text: 'Practical footprint with a distinctive steel finish.'}
      ],
      specs: [['Heating system', 'Single thermoblock'], ['Temperature control', 'PID'], ['Width', '270 mm'], ['Depth', '315 mm'], ['Height', '360 mm'], ['Colour', 'Black']],
      price: 1822.00,
      priceConfirmed: true,
      variantId: null,
      productUrl: '',
      images: {hero: null, detail: null, scene: null, tech: null}
    },
    duo: {
      name: 'Ascaso Steel DUO PID — Black',
      short: 'Steel DUO PID',
      intro: 'A dedicated home espresso station. Dual thermoblocks let you brew espresso and steam milk at the same time, with PID temperature control and a signature steel silhouette.',
      features: ['Dual thermoblocks', 'Brew & steam together', 'Programmable PID'],
      usps: [
        {title: 'Dual thermoblocks', text: 'Brew espresso and steam milk at the same time.'},
        {title: 'PID control', text: 'Fine-tune brewing temperature to suit your coffee.'},
        {title: 'Programmable shots', text: 'Set your extraction preferences with digital controls.'}
      ],
      badges: [
        {title: 'Dual thermoblocks', text: 'Independent heating for espresso and steam.'},
        {title: 'PID precision', text: 'Control brew temperature with confidence.'},
        {title: 'Work-area lighting', text: 'A considered detail for the espresso ritual.'}
      ],
      specs: [['Heating system', 'Dual thermoblock'], ['Temperature control', 'PID'], ['Brewing & steaming', 'Simultaneous'], ['Width', '270 mm'], ['Depth', '315 mm'], ['Height', '360 mm'], ['Colour', 'Black']],
      price: 2204.00,
      priceConfirmed: true,
      variantId: null,
      productUrl: '',
      images: {hero: 'images/hero-duo.jpg', detail: 'images/detail-duo.jpg', scene: 'images/steel-duo.jpg', tech: 'images/tech-duo.jpg'}
    },
    baby: {
      name: 'Ascaso Baby T Plus — Black',
      short: 'Baby T Plus',
      intro: 'Professional-machine thinking for home. Independent coffee and steam temperature controls, a rotary pump and a dedicated steam boiler.',
      features: ['Independent PID control', 'Rotary pump', 'Steam boiler'],
      usps: [
        {title: 'Independent PID control', text: 'Set separate temperatures for coffee and steam.'},
        {title: 'Dedicated steam boiler', text: 'Keep steam capacity separate from coffee heating.'},
        {title: 'Rotary pump', text: 'An adjustable system designed for a considered workflow.'}
      ],
      badges: [
        {title: 'Professional lineage', text: 'Technology derived from Ascaso’s commercial machines.'},
        {title: 'Thermal stability', text: 'Precise control of coffee and steam temperature.'},
        {title: 'Rotary pump', text: 'An adjustable system designed for a more considered workflow.'}
      ],
      specs: [['Heating system', 'Coffee thermoblock + steam boiler'], ['Temperature control', 'Independent PID'], ['Pump', 'Rotary'], ['Width', '350 mm'], ['Depth', 'Confirm variant'], ['Height', 'Confirm variant'], ['Colour', 'Black']],
      price: 5227.50,
      priceConfirmed: true,
      variantId: null,
      productUrl: '',
      images: {hero: null, detail: null, scene: null, tech: null}
    }
  },
  items: {
    machine: {
      name: 'Espresso machine',
      description: 'Your selected Ascaso machine.',
      category: 'machine',
      group: 'machine',
      price: null,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: true,
      required: true,
      hotspot: 'machine'
    },
    grinder: {
      name: 'Mahlkönig E64W S Grinder',
      description: 'The recommended home espresso grinder. Its displayed price is €0 until confirmed; remove it if you already own a grinder.',
      category: 'grinder',
      group: 'essentials',
      price: 0,
      priceConfirmed: false,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: true,
      required: false,
      hotspot: 'grinder'
    },
    tamper: {
      name: 'Timemore Puck Calibrated Tamper',
      description: 'A calibrated tamper for preparing an even espresso puck. Confirm fit with the selected machine before purchase.',
      category: 'preparation',
      group: 'essentials',
      price: 37.81,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false,
      hotspot: 'tamper'
    },
    pitcher: {
      name: 'Thermo Rosetta Milk Pitcher, 700 ml',
      description: 'A 700 ml pitcher for steaming and pouring milk.',
      category: 'milk-preparation',
      group: 'essentials',
      price: 29.71,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false,
      hotspot: 'pitcher'
    },
    knockbox: {
      name: 'Rhino Tamper Counter Knock Box — Black',
      description: 'A counter-top knock box for used espresso pucks.',
      category: 'care',
      group: 'essentials',
      price: 47.07,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false,
      hotspot: 'knockbox'
    },
    scale: {
      name: 'Acaia Lunar Coffee Scale — Black',
      description: 'A premium espresso scale. Confirm machine and workflow fit before purchase.',
      category: 'scales',
      group: 'essentials',
      price: 249.02,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false,
      hotspot: 'scale'
    },
    cups: {
      name: 'Cups — Moyee-compatible selection pending',
      description: 'A specific cups product is awaiting catalogue confirmation.',
      category: 'cups',
      group: 'essentials',
      price: null,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false,
      selectable: false,
      hotspot: 'cups'
    },
    wdt: {
      name: 'Timemore PAX Orbital Needle Distributor with Stand — WDT Tool',
      description: 'An optional needle-distribution tool for espresso preparation. Confirm basket fit before purchase.',
      category: 'preparation',
      group: 'extras',
      price: 42.05,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false
    },
    distributor: {
      name: 'HT Coffee Distributor — Zebra Brown, 58 mm',
      description: 'An optional distribution tool, separate from a WDT tool. Confirm portafilter compatibility before purchase.',
      category: 'preparation',
      group: 'extras',
      price: 62.80,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false
    },
    beanScale: {
      name: 'Studio Barista ABS Coffee Bean Tray Scale — Black',
      description: 'An affordable weighing alternative to the Acaia Lunar espresso scale.',
      category: 'scales',
      group: 'extras',
      price: 18.45,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false
    },
    dosingCup: {
      name: 'Acaia Portafilter Dosing Cup — Medium',
      description: 'An optional dosing cup for espresso preparation.',
      category: 'preparation',
      group: 'extras',
      price: 42.35,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false
    },
    bagClips: {
      name: 'Barista & Co Coffee Bag Clips — Set of 3',
      description: 'A set of clips for closing opened coffee bags.',
      category: 'coffee-storage',
      group: 'extras',
      price: 7.25,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false
    },
    comandante: {
      name: 'Comandante C40 MK4 Hand Grinder — Copper Mountain',
      description: 'A premium hand grinder for alternative brew methods and coffee exploration.',
      category: 'alternative-brew',
      group: 'brew',
      price: 193.00,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false
    },
    coffee: {
      name: 'Moyee Coffee',
      description: 'Choose a specific Moyee coffee, bag size and available grind option. The starting price is not assigned to a bag.',
      category: 'coffee',
      group: 'coffee',
      price: null,
      startingPrice: 7.70,
      variantId: null,
      productUrl: '',
      image: null,
      defaultSelected: false,
      required: false,
      hotspot: 'coffee'
    }
  },
  coffeeCatalog: {
    mode: 'prototype',
    collectionUrl: '',
    products: []
  },
  gear: ['wdt', 'distributor', 'beanScale', 'dosingCup', 'bagClips', 'comandante'],
  futureCategories: [
    {name: 'Machine-approved cleaning products and brushes', group: 'station'},
    {name: 'Machine water-care accessories', group: 'station'},
    {name: 'AeroPress', group: 'brew'},
    {name: 'V60 drippers and filters', group: 'brew'},
    {name: 'Moka pots', group: 'brew'},
    {name: 'Alternative hand grinders', group: 'brew'},
    {name: 'Coffee storage accessories', group: 'station'}
  ],
  hotspotItems: {
    machine: 'machine',
    grinder: 'grinder',
    tamper: 'tamper',
    pitcher: 'pitcher',
    knockbox: 'knockbox',
    scale: 'scale',
    coffee: 'coffee',
    cups: 'cups'
  },
  recommendedSetup: ['machine', 'grinder'],
  hotspotPositions: {
    duo: {machine: [45, 57], grinder: [73, 48], tamper: [57, 84.1], pitcher: [70, 85.7], knockbox: [68.9, 71.1], scale: [21.4, 87.7], coffee: [40.4, 34.7], cups: [51.3, 34.9]},
    uno: {machine: [45, 57], grinder: [73, 48], tamper: [26, 76], pitcher: [81, 72], knockbox: [16, 79], scale: [50, 85], coffee: [87, 43], cups: [64, 78]},
    baby: {machine: [45, 57], grinder: [73, 48], tamper: [26, 76], pitcher: [81, 72], knockbox: [16, 79], scale: [50, 85], coffee: [87, 43], cups: [64, 78]}
  }
};
