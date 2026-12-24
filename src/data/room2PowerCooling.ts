import type { RoomContent } from './types';

export const ROOM_2_POWER_COOLING: RoomContent = {
  roomId: 2,
  gyaanPages: [
    {
      id: 'pc-p1',
      tabLabel: 'Power Basics',
      title: 'Keeping Servers Awake When Lights Flicker',
      summary:
        'Servers hate sudden blackouts! Data centres stack backup batteries, smart switches, and generators so nothing ever blinks off.',
      sections: [
        {
          heading: 'Your Power Safety Net',
          bullets: [
            'UPS (Uninterruptible Power Supply) is a giant instant battery backup—it saves servers the millisecond power cuts.',
            'Generators need 10–30 seconds to wake up and spin fast. The UPS fills that short gap!',
            'ATS (Automatic Transfer Switch) spots an outage and flips power from city grid to backup.',
            'PDU (Power Distribution Unit) is like a super smart power strip for server racks.'
          ]
        },
        {
          heading: 'Good Battery & Safety Habits',
          bullets: [
            'Online double-conversion UPS feeds clean power nonstop (zero switch delay).',
            'Watch battery temperatures so cells stay healthy and never overheat.',
            'The red EPO (Emergency Power Off) button cuts power fast during emergencies.'
          ]
        }
      ],
      callout: {
        label: 'Easy Picture',
        body: 'Think of Grid = main road, Generator = backup engine, ATS = traffic switcher, and UPS = instant rechargeable battery bridging the pause!'
      }
    },
    {
      id: 'pc-p2',
      tabLabel: 'Cooling & PUE',
      title: 'Keeping Hot Computers Happy & Green',
      summary:
        'Running thousands of computers creates lots of heat—just like a busy gaming PC times a thousand. Smart cooling saves energy too!',
      sections: [
        {
          heading: 'Cold In, Hot Out',
          bullets: [
            'Hot Aisle / Cold Aisle keeps chilly front air separate from hot back exhaust.',
            'Perforated floor tiles go in front of cold aisles to blow cool air into intakes.',
            'Blanking panels cover empty rack gaps so hot air cannot sneak back to the front.',
            'CRAC uses refrigerant AC coils; CRAH circulates chilled water coils.'
          ]
        },
        {
          heading: 'PUE — Efficiency Report Card',
          bullets: [
            'Formula: PUE = Total Building Power ÷ Computer (IT) Power.',
            '1.0 is the dream score (zero wasted overhead!). Good cloud sites aim for 1.1–1.4.',
            'Example: 1,500 kW total ÷ 1,000 kW IT = PUE of 1.50.',
            'Free cooling (economizers) uses cool outdoor air so chillers can take a break.'
          ]
        },
        {
          heading: 'Humidity & Water Cooling',
          bullets: [
            'Too dry = zappy static electricity; too damp = water drops on chips.',
            'Liquid cooling handles super-dense AI/GPU racks better than fans alone.'
          ]
        }
      ]
    },
    {
      id: 'pc-p3',
      tabLabel: 'Backups & 2N',
      title: 'Always Having a Plan B',
      summary:
        'Clever engineers never rely on just one cable or machine. If one part breaks, its twin keeps the show running!',
      sections: [
        {
          heading: 'Redundancy Made Simple',
          bullets: [
            'SPOF (Single Point of Failure): one lone weak link whose crash stops everything.',
            'N+1: enough units to run, plus 1 extra spare waiting on standby.',
            '2N: two completely separate twins (A and B) running side by side.',
            'Dual-corded servers plug into both Feed A and Feed B for safety.'
          ]
        },
        {
          heading: 'Keeping Backups Ready',
          bullets: [
            'Keep extra fuel tanks for diesel generators during long city outages.',
            'Test generators regularly with load tests so they never surprise you on game day.'
          ]
        }
      ],
      diagramId: 'power-path',
      callout: {
        label: 'Almost There!',
        body: 'Earn Key #2 and solve the final riddle to complete this cheerful 2-room mentor preview!'
      }
    }
  ],
  devices: [
    {
      id: 'ups-console',
      name: 'UPS & Backup Power Console',
      shortLabel: 'UPS Power',
      accentHex: '#f3a13b',
      subtitle: 'Instant batteries & safe bridges',
      propType: 'lantern',
      questions: [
        {
          id: 'pc-ups-1',
          prompt: 'What does a UPS battery do the exact instant city power cuts out?',
          options: [
            'Keeps servers running',
            'Paints rack doors blue',
            'Cools hot coffee cups',
            'Reboots every laptop'
          ],
          correctAnswer: 'Keeps servers running',
          explanation: 'A UPS jumps in immediately with battery power so servers never blink off.'
        },
        {
          id: 'pc-ups-2',
          prompt: 'Why is a UPS still needed when a building owns a big generator?',
          options: [
            'Generators need warmup',
            'UPS smells like coffee',
            'Generators hate winter',
            'UPS makes Wi-Fi faster'
          ],
          correctAnswer: 'Generators need warmup',
          explanation: 'Generators take 10–30 seconds to spin up; the UPS bridges that tiny gap seamlessly.'
        },
        {
          id: 'pc-ups-3',
          prompt: 'Which UPS type offers practically zero switch delay?',
          options: ['Online UPS', 'Paper fuse', 'Desk lamp', 'Wall clock'],
          correctAnswer: 'Online UPS',
          explanation: 'An online double-conversion UPS always runs through its inverter, leaving zero gap.'
        },
        {
          id: 'pc-ups-4',
          prompt: 'If you plug in twice as many servers, what happens to battery runtime?',
          options: [
            'Drains much faster',
            'Lasts twice as long',
            'Stays exactly same',
            'Turns solar powered'
          ],
          correctAnswer: 'Drains much faster',
          explanation: 'More wattage demand empties a fixed battery bank proportionally faster.'
        },
        {
          id: 'pc-ups-5',
          prompt: 'Why check the temperature of battery banks regularly?',
          options: [
            'Prevent overheating',
            'Speed up file copies',
            'Change LED wallpaper',
            'Reduce cable length'
          ],
          correctAnswer: 'Prevent overheating',
          explanation: 'Warm batteries wear out quickly and can overheat dangerously if not watched.'
        },
        {
          id: 'pc-ups-6',
          prompt: 'What does a maintenance bypass switch let technicians do safely?',
          options: [
            'Service UPS live',
            'Skip safety rules',
            'Mute fire alarms',
            'Boost Wi-Fi range'
          ],
          correctAnswer: 'Service UPS live',
          explanation: 'Bypass sends power directly around the UPS so repairs happen with zero downtime.'
        }
      ]
    },
    {
      id: 'generator-ats',
      name: 'Generator & ATS Switch Panel',
      shortLabel: 'Gen / ATS',
      accentHex: '#ee7482',
      subtitle: 'Backup engines & auto switches',
      propType: 'hardhat',
      questions: [
        {
          id: 'pc-gen-1',
          prompt: 'What is the job of an Automatic Transfer Switch (ATS)?',
          options: [
            'Flips to backup feed',
            'Checks email spam',
            'Sorts fiber colors',
            'Controls room music'
          ],
          correctAnswer: 'Flips to backup feed',
          explanation: 'ATS detects grid loss, wakes the generator, and smoothly switches power over.'
        },
        {
          id: 'pc-gen-2',
          prompt: 'Why keep extra diesel fuel tanks right beside backup generators?',
          options: [
            'Survive long outages',
            'Water office plants',
            'Clean glass windows',
            'Power tiny mouse pads'
          ],
          correctAnswer: 'Survive long outages',
          explanation: 'On-site fuel keeps generators running for days until grid power comes back.'
        },
        {
          id: 'pc-gen-3',
          prompt: 'Why do teams test backup generators before a real storm happens?',
          options: [
            'Be sure they start',
            'Warm up cold floors',
            'Drain old rain bins',
            'Test office speakers'
          ],
          correctAnswer: 'Be sure they start',
          explanation: 'Scheduled load tests catch dead starter batteries or clogged filters early.'
        },
        {
          id: 'pc-gen-4',
          prompt: 'Why must generator rooms have strong outdoor exhaust pipes?',
          options: [
            'Clear smoky fumes',
            'Blow cool ice mist',
            'Hold extra routers',
            'Block bright sun'
          ],
          correctAnswer: 'Clear smoky fumes',
          explanation: 'Running engines produce heat and dangerous carbon monoxide gas that must vent outside.'
        },
        {
          id: 'pc-gen-5',
          prompt: 'What does a "black-start" test check in a facility?',
          options: [
            'Start with no grid',
            'Turn screens darker',
            'Paint walls matte',
            'Sort black cables'
          ],
          correctAnswer: 'Start with no grid',
          explanation: 'Black-start proves critical backup systems can boot up from complete power loss.'
        },
        {
          id: 'pc-gen-6',
          prompt: 'Roughly how long does a typical backup generator need to get ready?',
          options: ['10–30 seconds', 'Zero seconds', '4 full hours', 'Two weeks'],
          correctAnswer: '10–30 seconds',
          explanation: 'Engines take a handful of seconds to crank, stabilize speed, and take full load.'
        }
      ]
    },
    {
      id: 'crac-airflow',
      name: 'CRAC & Airflow Monitor',
      shortLabel: 'Airflow',
      accentHex: '#4cc9d8',
      subtitle: 'Cool aisles, fans & free cooling',
      propType: 'fan',
      questions: [
        {
          id: 'pc-air-1',
          prompt: 'Why arrange server racks into Cold Aisles and Hot Aisles?',
          options: [
            'Keep air separated',
            'Look fancy in ads',
            'Fit bigger chairs',
            'Save wall stickers'
          ],
          correctAnswer: 'Keep air separated',
          explanation: 'Separating cold intake from hot exhaust stops servers from breathing warm recycled air.'
        },
        {
          id: 'pc-air-2',
          prompt: 'Where should breezy perforated floor tiles be placed?',
          options: [
            'In cold aisles',
            'In hot aisles',
            'On the ceiling',
            'Under the sofa'
          ],
          correctAnswer: 'In cold aisles',
          explanation: 'Perforated tiles blow cool underfloor air straight up into server front intakes.'
        },
        {
          id: 'pc-air-3',
          prompt: 'What simple plastic panel blocks empty gaps inside a server rack?',
          options: ['Blanking panel', 'Poster banner', 'Cardboard box', 'Velvet curtain'],
          correctAnswer: 'Blanking panel',
          explanation: 'Blanking panels stop hot exhaust air from sneaking forward through empty slots.'
        },
        {
          id: 'pc-air-4',
          prompt: 'How does "free cooling" (an economizer) save electricity?',
          options: [
            'Uses cool outside air',
            'Unplugs half of RAM',
            'Skips monitor cables',
            'Runs fewer backups'
          ],
          correctAnswer: 'Uses cool outside air',
          explanation: 'When weather is chilly outside, cool ambient air helps chill racks with less AC power.'
        },
        {
          id: 'pc-air-5',
          prompt: 'What distinguishes a CRAH cooler from a CRAC cooler?',
          options: [
            'Uses chilled water',
            'Burns solar wax',
            'Plays calm music',
            'Sorts IP routes'
          ],
          correctAnswer: 'Uses chilled water',
          explanation: 'CRAH units cool air over chilled-water coils, while CRAC units use refrigerant compressors.'
        },
        {
          id: 'pc-air-6',
          prompt: 'What happens if cool air skips straight back into the AC before hitting servers?',
          options: [
            'Hot spots show up',
            'CPUs run icy cold',
            'Energy drops free',
            'Fans spin softer'
          ],
          correctAnswer: 'Hot spots show up',
          explanation: 'Airflow short-circuiting starves servers of fresh cool air and creates overheating spots.'
        }
      ]
    },
    {
      id: 'pue-efficiency',
      name: 'PUE & Thermal Efficiency Desk',
      shortLabel: 'PUE Desk',
      accentHex: '#42c295',
      subtitle: 'Green score, humidity & liquid',
      propType: 'thermometer',
      questions: [
        {
          id: 'pc-pue-1',
          prompt: 'Which formula gives a data centre’s PUE efficiency score?',
          options: [
            'Total power ÷ IT power',
            'IT power ÷ Total power',
            'Fans × Floor tiles',
            'Temp ÷ Cable count'
          ],
          correctAnswer: 'Total power ÷ IT power',
          explanation: 'PUE compares total building electricity to electricity actually running computers.'
        },
        {
          id: 'pc-pue-2',
          prompt: 'What is the perfect dream PUE score (zero wasted overhead)?',
          options: ['1.0', '5.0', '10.0', '0.1'],
          correctAnswer: '1.0',
          explanation: 'A PUE of 1.0 would mean 100% of power goes straight into compute—zero cooling overhead.'
        },
        {
          id: 'pc-pue-3',
          prompt: 'A room uses 1,500 kW total and 1,000 kW for servers. What is its PUE?',
          options: ['1.5', '2.5', '0.6', '3.0'],
          correctAnswer: '1.5',
          explanation: '1,500 ÷ 1,000 = 1.5, meaning 500 kW goes toward cooling and lighting.'
        },
        {
          id: 'pc-pue-4',
          prompt: 'Why keep room humidity right in the middle (not too dry or too wet)?',
          options: [
            'No static or drops',
            'Better snack taste',
            'Brighter LED bars',
            'Faster DNS checks'
          ],
          correctAnswer: 'No static or drops',
          explanation: 'Dry air creates static sparks; overly damp air risks condensation on circuits.'
        },
        {
          id: 'pc-pue-5',
          prompt: 'Why do super-hot AI GPU racks often use liquid cooling?',
          options: [
            'Removes more heat',
            'Uses thinner paint',
            'Replaces all Wi-Fi',
            'Hides messy cords'
          ],
          correctAnswer: 'Removes more heat',
          explanation: 'Liquids absorb way more heat than air, keeping dense chips cool and quiet.'
        },
        {
          id: 'pc-pue-6',
          prompt: 'Between two centres, which PUE score is greener and cheaper to run?',
          options: ['1.2', '1.8', '2.4', '3.1'],
          correctAnswer: '1.2',
          explanation: 'Closer to 1.0 means less electricity wasted on cooling and overhead.'
        }
      ]
    },
    {
      id: 'pdu-redundancy',
      name: 'PDU & Redundancy Rack',
      shortLabel: 'PDU / 2N',
      accentHex: '#9d82e8',
      subtitle: 'Smart strips, twins & safety',
      propType: 'wrench',
      questions: [
        {
          id: 'pc-pdu-1',
          prompt: 'What does a PDU (Power Distribution Unit) act like inside a rack?',
          options: [
            'Smart power strip',
            'Backup hard drive',
            'Tiny air chiller',
            'Firewall monitor'
          ],
          correctAnswer: 'Smart power strip',
          explanation: 'A PDU distributes safe electricity to every server slot—smart ones also measure watts.'
        },
        {
          id: 'pc-pdu-2',
          prompt: 'Why do important servers often have TWO power cords (A and B)?',
          options: [
            'Survive one outage',
            'Run two browsers',
            'Glow twice brighter',
            'Cool the keyboard'
          ],
          correctAnswer: 'Survive one outage',
          explanation: 'If feed A fails or gets serviced, feed B keeps the server online smoothly.'
        },
        {
          id: 'pc-pdu-3',
          prompt: 'What does SPOF stand for in safe system design?',
          options: [
            'Single point failure',
            'Super power option',
            'Small plastic fan',
            'Safe plug outlet'
          ],
          correctAnswer: 'Single point failure',
          explanation: 'A SPOF is one lone part whose crash brings down everything depending on it.'
        },
        {
          id: 'pc-pdu-4',
          prompt: 'What is the simple difference between N+1 and 2N backup?',
          options: [
            '2N doubles full path',
            '2N removes batteries',
            'N+1 has zero spares',
            'N+1 runs only solar'
          ],
          correctAnswer: '2N doubles full path',
          explanation: 'N+1 adds one extra spare unit; 2N duplicates the entire independent A/B path.'
        },
        {
          id: 'pc-pdu-5',
          prompt: 'What does a covered red EPO button near the door do?',
          options: [
            'Emergency power off',
            'Order extra pizza',
            'Email night support',
            'Open roof sunroof'
          ],
          correctAnswer: 'Emergency power off',
          explanation: 'EPO immediately cuts room electricity during fires or safety emergencies.'
        },
        {
          id: 'pc-pdu-6',
          prompt: 'Why spread heavy servers evenly across electrical power phases?',
          options: [
            'Avoid tripped breaker',
            'Shrink rack height',
            'Make fans quieter',
            'Lower packet ping'
          ],
          correctAnswer: 'Avoid tripped breaker',
          explanation: 'Balancing load stops one overloaded circuit from popping while others sit idle.'
        }
      ]
    }
  ],
  riddles: [
    {
      id: 'pc-r1',
      clue: 'When the lights blink out for a heartbeat, my silent batteries catch the servers so they never turn off.',
      hint: 'Three-letter backup battery acronym.',
      acceptedAnswers: ['ups', 'uninterruptible power supply', 'a ups'],
      displayAnswer: 'UPS',
      explanation: 'A UPS bridges the gap instantaneously until generators take over.'
    },
    {
      id: 'pc-r2',
      clue: 'I am a building’s green report card—the closer I get to 1.0, the less energy you waste on cooling!',
      hint: 'Three-letter efficiency metric.',
      acceptedAnswers: ['pue', 'power usage effectiveness'],
      displayAnswer: 'PUE',
      explanation: 'PUE equals Total Building Power divided by IT Computer Power.'
    },
    {
      id: 'pc-r3',
      clue: 'I rest quietly beside my fuel tank until the city grid fails, then roar awake to carry the building.',
      hint: 'Backup diesel engine.',
      acceptedAnswers: ['generator', 'backup generator', 'diesel generator', 'a generator'],
      displayAnswer: 'Generator',
      explanation: 'Standby generators sustain power through long grid outages.'
    }
  ],
  mysteryTasks: [
    {
      id: 'pc-m1',
      title: 'Cold-Air Mime',
      instructions: 'Use your hands to show the volunteer how cool air enters the front of a server and hot air leaves the back!',
      durationHint: '~30 seconds',
      volunteerNote: 'Award PASS20 if the flow makes cheerful sense.'
    },
    {
      id: 'pc-m2',
      title: 'Speedy PUE Math',
      instructions: 'Quick mental math: Total power is 1,800 kW and servers use 1,200 kW. Tell the volunteer the PUE!',
      durationHint: '~20 seconds',
      volunteerNote: 'Correct answer is 1.5. Share PASS20 or FAIL07.'
    },
    {
      id: 'pc-m3',
      title: 'Room Spot-Check',
      instructions: 'Spot one thing in your real room that helps cooling or power (like a vent, fan, or surge strip)!',
      durationHint: '~30 seconds',
      volunteerNote: 'Award PASS20 for any valid observation.'
    }
  ]
};
