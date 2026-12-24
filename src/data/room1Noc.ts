import type { RoomContent } from './types';

export const ROOM_1_NOC: RoomContent = {
  roomId: 1,
  gyaanPages: [
    {
      id: 'noc-p1',
      tabLabel: 'The Basics',
      title: 'Welcome to the Network Control Room!',
      summary:
        'A NOC (Network Operations Centre) is like a traffic control tower for the internet—keeping apps, websites, and servers healthy 24/7.',
      sections: [
        {
          heading: 'Speed, Delay & Traffic Terms',
          bullets: [
            'Bandwidth is how wide a road is (max capacity). Throughput is how many cars actually get through.',
            'Latency is travel delay in milliseconds (lower = snappier apps and games!).',
            'Jitter is uneven delay between packets—it makes voice and video calls sound choppy.',
            'Packet loss means some data dropped on the way and never arrived.'
          ]
        },
        {
          heading: 'Uptime — How Reliable Is It?',
          bullets: [
            '99.9% uptime ("three nines") allows about 8.76 hours of downtime per year.',
            '99.99% uptime shrinks that to under 53 minutes a year.',
            'Error budget = 100% minus your target (room for tiny safe hiccups).'
          ]
        },
        {
          heading: 'Three Easy Clues Engineers Watch',
          bullets: [
            'Metrics: numbers over time (like CPU %, users online, error count).',
            'Logs: diary notes recording what happened and when.',
            'Traces: a tracking number following one click across services.'
          ]
        }
      ],
      callout: {
        label: 'Friendly Tip',
        body: 'Always compare live traffic to what is normal for that hour. Heavy traffic at 8 PM sale time can be totally normal—at 3 AM it deserves a quick look!'
      }
    },
    {
      id: 'noc-p2',
      tabLabel: 'Tools & Alerts',
      title: 'How Teams Spot & Fix Problems',
      summary:
        'Instead of staring at blank screens, NOC teams use smart alerts, simple network tools, and organized logs.',
      sections: [
        {
          heading: 'Smart Alerting',
          bullets: [
            'Too many noisy alerts cause "alert fatigue"—people start ignoring real emergencies!',
            'Grouping repeat alerts together (deduplication) keeps the screen calm and clear.',
            'P1 means "major outage happening right now!"; P4 is just a small harmless note.',
            'SNMP traps are quick automatic alerts sent on UDP port 162.'
          ]
        },
        {
          heading: 'Everyday Network Helpers',
          bullets: [
            'DNS works like a phonebook—turning website names into IP numbers.',
            'ping checks if a server answers; traceroute shows each stop along the way.',
            'A switch connects devices inside one room/LAN; a router connects different networks.',
            'BGP helps big internet networks share maps to reach each other.'
          ]
        },
        {
          heading: 'Keeping Services Safe & Fast',
          bullets: [
            'TCP double-checks that every piece arrives in order; UDP skips checks for speed.',
            'Load balancers share visitors across servers and skip broken ones.',
            'A firewall acts like a friendly security guard checking who comes in and out.',
            'MTTR is how fast you fix things; MTBF is how long things stay healthy.'
          ]
        }
      ]
    },
    {
      id: 'noc-p3',
      tabLabel: 'Team Flow',
      title: 'Calm Steps When Something Breaks',
      summary:
        'One broken part can make five dashboards turn red at once. Follow a simple step-by-step flow to find the real cause.',
      sections: [
        {
          heading: 'Good Habits to Remember',
          bullets: [
            'Send logs to one central place so they are still safe if a server crashes.',
            'Write logs in clean JSON format so computers can search them fast.',
            'When asking a senior engineer for help, share screenshots, logs, and recent changes.',
            'SLA is a promise to customers; SLO is your team goal; SLI is the live score.',
            'Blameless reviews focus on fixing the process, never scolding a teammate.'
          ]
        }
      ],
      diagramId: 'incident-lifecycle',
      callout: {
        label: 'No Stress!',
        body: 'Opening Gyaan Ka Sagar costs 0 points and you can revisit it anytime in this room. Keep an eye on the main clock—it keeps running.'
      }
    }
  ],
  devices: [
    {
      id: 'alert-monitor',
      name: 'Alert Monitor',
      shortLabel: 'Alerts',
      accentHex: '#f27968',
      subtitle: 'Smart alerts, priorities & calm triage',
      propType: 'cactus',
      questions: [
        {
          id: 'noc-am-1',
          prompt: 'What happens when a team gets way too many noisy alerts every day?',
          options: [
            'They miss real issues',
            'Wi-Fi turns off fast',
            'Files delete themselves',
            'CPUs double in speed'
          ],
          correctAnswer: 'They miss real issues',
          explanation: 'Alert fatigue happens when constant noise makes people tune out and overlook a real outage.'
        },
        {
          id: 'noc-am-2',
          prompt: 'Which issue deserves the highest P1 ("drop everything") alert?',
          options: [
            'Typo on an old blog',
            'Test page looks blue',
            'Main store is offline',
            'Update due next month'
          ],
          correctAnswer: 'Main store is offline',
          explanation: 'P1 alerts are for live, high-impact outages that stop real customers from using the app.'
        },
        {
          id: 'noc-am-3',
          prompt: 'Which UDP port receives incoming SNMP trap alert messages?',
          options: ['Port 162', 'Port 443', 'Port 80', 'Port 22'],
          correctAnswer: 'Port 162',
          explanation: 'Network devices send automatic SNMP trap alerts to port 162 (regular polling uses 161).'
        },
        {
          id: 'noc-am-4',
          prompt: 'If one cable blinks 50 times, what does alert deduplication do?',
          options: [
            'Unplugs the cable',
            'Groups into one alert',
            'Shuts down the app',
            'Mails every customer'
          ],
          correctAnswer: 'Groups into one alert',
          explanation: 'Deduplication merges repeated alerts for the same problem so your dashboard stays readable.'
        },
        {
          id: 'noc-am-5',
          prompt: 'What is best to attach when passing a tricky bug to a senior teammate?',
          options: [
            'Logs and recent edits',
            'A random meme folder',
            'Full office floor map',
            'Yesterday lunch menu'
          ],
          correctAnswer: 'Logs and recent edits',
          explanation: 'Sharing timestamps, logs, and recent changes helps the next engineer spot the cause immediately.'
        },
        {
          id: 'noc-am-6',
          prompt: 'Why compare today’s traffic to normal hourly baselines?',
          options: [
            'Makes cables shorter',
            'Spots unusual spikes',
            'Encrypts user emails',
            'Boosts monitor colors'
          ],
          correctAnswer: 'Spots unusual spikes',
          explanation: 'Baselines help tell a normal evening rush apart from a weird unexpected spike at 3 AM.'
        }
      ]
    },
    {
      id: 'network-topology',
      name: 'Network Topology Console',
      shortLabel: 'Topology',
      accentHex: '#5eb8e8',
      subtitle: 'DNS, routers, switches & paths',
      propType: 'vase',
      questions: [
        {
          id: 'noc-nt-1',
          prompt: 'Which helper works like a phonebook turning names into IP numbers?',
          options: ['DNS', 'PDF', 'USB', 'CSS'],
          correctAnswer: 'DNS',
          explanation: 'DNS translates easy names like example.com into numeric IP addresses computers use.'
        },
        {
          id: 'noc-nt-2',
          prompt: 'What does the simple `ping` command quickly check?',
          options: [
            'If a host replies',
            'Font color choices',
            'Room air humidity',
            'Password strength'
          ],
          correctAnswer: 'If a host replies',
          explanation: 'ping sends a tiny test packet to see if another device is reachable and how fast it replies.'
        },
        {
          id: 'noc-nt-3',
          prompt: 'Which box connects different networks together using IP addresses?',
          options: ['Router', 'Webcam', 'Toaster', 'Speaker'],
          correctAnswer: 'Router',
          explanation: 'Routers steer packets between separate networks (like your home Wi-Fi and the internet).'
        },
        {
          id: 'noc-nt-4',
          prompt: 'Which metric counts data packets dropped before arriving?',
          options: ['Packet loss', 'Link width', 'Clock time', 'Font size'],
          correctAnswer: 'Packet loss',
          explanation: 'Packet loss measures missing packets that never reached their destination.'
        },
        {
          id: 'noc-nt-5',
          prompt: 'How does `traceroute` discover every router stop along a path?',
          options: [
            'Expires TTL step by step',
            'Changes website colors',
            'Deletes browser cookies',
            'Calls the ISP hotline'
          ],
          correctAnswer: 'Expires TTL step by step',
          explanation: 'By raising the TTL (hop limit) from 1 upward, each router reports back when the packet stops there.'
        },
        {
          id: 'noc-nt-6',
          prompt: 'Which protocol helps huge internet networks share route maps?',
          options: ['BGP', 'PNG', 'WAV', 'CSV'],
          correctAnswer: 'BGP',
          explanation: 'BGP (Border Gateway Protocol) tells ISPs and cloud providers the best paths between networks.'
        }
      ]
    },
    {
      id: 'log-analyzer',
      name: 'Log Analyzer Terminal',
      shortLabel: 'Logs',
      accentHex: '#45c490',
      subtitle: 'Diaries, JSON logs & traces',
      propType: 'vase',
      questions: [
        {
          id: 'noc-la-1',
          prompt: 'Why save logs in a central place instead of only on one server?',
          options: [
            'Safe if server crashes',
            'Makes keyboards glow',
            'Shrinks image pixels',
            'Skips login passwords'
          ],
          correctAnswer: 'Safe if server crashes',
          explanation: 'If a server breaks or restarts, centrally stored logs are still safe and easy to inspect.'
        },
        {
          id: 'noc-la-2',
          prompt: 'Which clean key-value format makes logs super easy to search?',
          options: ['JSON', 'MP3', 'BMP', 'DOC'],
          correctAnswer: 'JSON',
          explanation: 'Structured JSON stores clear fields like user, status, and error so tools can filter instantly.'
        },
        {
          id: 'noc-la-3',
          prompt: 'Which tracking ID links one user click across five microservices?',
          options: ['Trace ID', 'Seat num', 'ZIP code', 'Pin code'],
          correctAnswer: 'Trace ID',
          explanation: 'A shared Trace ID stitches together every step of one request so you see where it slowed down.'
        },
        {
          id: 'noc-la-4',
          prompt: 'In Syslog, which level means the biggest emergency?',
          options: ['EMERG (0)', 'INFO (6)', 'DEBUG (7)', 'NOTICE (5)'],
          correctAnswer: 'EMERG (0)',
          explanation: 'Syslog goes from 0 (most urgent emergency) down to 7 (chatty debug details).'
        },
        {
          id: 'noc-la-5',
          prompt: 'What does a SIEM tool mainly do with security logs?',
          options: [
            'Finds threat patterns',
            'Designs mobile icons',
            'Cools hot GPU chips',
            'Schedules lunch runs'
          ],
          correctAnswer: 'Finds threat patterns',
          explanation: 'SIEM gathers logs from everywhere to spot suspicious behavior like repeated break-in attempts.'
        },
        {
          id: 'noc-la-6',
          prompt: 'Why do companies keep old logs for months or years?',
          options: [
            'Audits and safety',
            'Extra desk warmth',
            'Faster mouse clicks',
            'Louder audio buzz'
          ],
          correctAnswer: 'Audits and safety',
          explanation: 'Rules and security checks often require keeping history in case something needs review later.'
        }
      ]
    },
    {
      id: 'sla-tracker',
      name: 'SLA & Uptime Tracker',
      shortLabel: 'Uptime',
      accentHex: '#f4b942',
      subtitle: 'Reliability, recovery & teamwork',
      propType: 'cactus',
      questions: [
        {
          id: 'noc-sla-1',
          prompt: 'If a website promises 99.9% uptime, about how much downtime is allowed yearly?',
          options: ['8.76 hours', '10 seconds', '30 full days', '6 months'],
          correctAnswer: '8.76 hours',
          explanation: '0.1% of 8,760 hours in a year comes out to roughly 8.76 hours of downtime.'
        },
        {
          id: 'noc-sla-2',
          prompt: 'Which term measures how fast a team gets a broken app back online?',
          options: ['MTTR', 'HTML', 'JPEG', 'RGB'],
          correctAnswer: 'MTTR',
          explanation: 'Mean Time To Recovery tracks how quickly you restore service after a fault.'
        },
        {
          id: 'noc-sla-3',
          prompt: 'Which one is the formal promise signed with customers?',
          options: ['SLA', 'SLO', 'SLI', 'CPU'],
          correctAnswer: 'SLA',
          explanation: 'An SLA (Service Level Agreement) is the customer contract; SLO is the internal team target.'
        },
        {
          id: 'noc-sla-4',
          prompt: 'If your reliability goal (SLO) is 99%, how big is your error budget?',
          options: ['1%', '10%', '50%', '99%'],
          correctAnswer: '1%',
          explanation: 'Error budget is simply 100% minus your goal—here 1% room for minor hiccups.'
        },
        {
          id: 'noc-sla-5',
          prompt: 'Why hold a "blameless" review after fixing an outage?',
          options: [
            'Learn and improve',
            'Hide the mistake',
            'Skip writing notes',
            'Blame the intern'
          ],
          correctAnswer: 'Learn and improve',
          explanation: 'When nobody fears blame, everyone speaks honestly so the team fixes the real weak spots.'
        },
        {
          id: 'noc-sla-6',
          prompt: 'What does MTBF tell you about a piece of hardware?',
          options: [
            'Time between faults',
            'Price of its cable',
            'Weight in kilograms',
            'Screen brightness'
          ],
          correctAnswer: 'Time between faults',
          explanation: 'Mean Time Between Failures shows how long gear typically runs smoothly before needing a fix.'
        }
      ]
    },
    {
      id: 'packet-inspector',
      name: 'Packet & Traffic Inspector',
      shortLabel: 'Packets',
      accentHex: '#e879a8',
      subtitle: 'TCP/UDP, video calls & guards',
      propType: 'mug',
      questions: [
        {
          id: 'noc-pi-1',
          prompt: 'Which everyday call suffers most when network delay jumps up and down (jitter)?',
          options: ['Live video call', 'Saved PDF read', 'Old photo zip', 'Night backup'],
          correctAnswer: 'Live video call',
          explanation: 'Live voice and video need steady arrival timing, so jitter makes voices stutter.'
        },
        {
          id: 'noc-pi-2',
          prompt: 'What does a load balancer do when one server stops responding?',
          options: [
            'Sends users elsewhere',
            'Deletes all passwords',
            'Turns off the monitor',
            'Emails the landlord'
          ],
          correctAnswer: 'Sends users elsewhere',
          explanation: 'Health checks let load balancers skip broken servers and route visitors to healthy ones.'
        },
        {
          id: 'noc-pi-3',
          prompt: 'Which protocol double-checks that every byte arrives safely and in order?',
          options: ['TCP', 'UDP', 'MP4', 'GIF'],
          correctAnswer: 'TCP',
          explanation: 'TCP uses confirmations and retries so payments, chats, and web pages arrive intact.'
        },
        {
          id: 'noc-pi-4',
          prompt: 'Bandwidth is road width—so what is throughput?',
          options: [
            'Actual data speed',
            'Cable jacket hue',
            'Room floor size',
            'Sticker barcode'
          ],
          correctAnswer: 'Actual data speed',
          explanation: 'Throughput is the real amount of data actually delivered each second.'
        },
        {
          id: 'noc-pi-5',
          prompt: 'What is the main job of a network firewall?',
          options: [
            'Block bad traffic',
            'Boost battery life',
            'Speed up typing',
            'Play hold music'
          ],
          correctAnswer: 'Block bad traffic',
          explanation: 'A firewall checks traffic against safety rules to keep unwanted visitors out.'
        },
        {
          id: 'noc-pi-6',
          prompt: 'Why is UDP popular for fast online games and live streams?',
          options: [
            'Very low delay',
            'Prints nice PDFs',
            'Uses giant disks',
            'Blocks all Wi-Fi'
          ],
          correctAnswer: 'Very low delay',
          explanation: 'UDP skips slow re-check steps so real-time games and streams feel super responsive.'
        }
      ]
    }
  ],
  riddles: [
    {
      id: 'noc-r1',
      clue: 'I stand at the gate of your network, checking every visitor and stopping troublemakers outside.',
      hint: 'A network safety barrier (one word).',
      acceptedAnswers: ['firewall', 'a firewall', 'stateful firewall'],
      displayAnswer: 'Firewall',
      explanation: 'Firewalls filter incoming and outgoing network traffic using security rules.'
    },
    {
      id: 'noc-r2',
      clue: 'I know the map of every network and point each packet toward its best next stop.',
      hint: 'Found in almost every home Wi-Fi setup.',
      acceptedAnswers: ['router', 'a router', 'l3 router'],
      displayAnswer: 'Router',
      explanation: 'Routers connect separate networks and choose the best path for data packets.'
    },
    {
      id: 'noc-r3',
      clue: 'I act like the internet’s phonebook so you can type friendly website names instead of numbers.',
      hint: 'Three-letter acronym.',
      acceptedAnswers: ['dns', 'domain name system'],
      displayAnswer: 'DNS',
      explanation: 'DNS turns readable names (like google.com) into IP addresses.'
    }
  ],
  mysteryTasks: [
    {
      id: 'noc-m1',
      title: 'Sketch the Cloud Panda',
      instructions: 'Draw a quick smiling panda wearing headphones beside a tiny server box. Show it to your volunteer!',
      durationHint: '~90 seconds',
      volunteerNote: 'Verify the cute sketch, then share PASS20 or FAIL07.'
    },
    {
      id: 'noc-m2',
      title: '10-Rep Energy Boost',
      instructions: 'One teammate does 10 jumping jacks (or push-ups) to celebrate 99.99% team energy!',
      durationHint: '~45 seconds',
      volunteerNote: 'Confirm safe completion, then share PASS20 or FAIL07.'
    },
    {
      id: 'noc-m3',
      title: 'Quick Tech Shout-Out',
      instructions: 'Tell the volunteer what DNS, TCP, and Firewall do—in one fun sentence each!',
      durationHint: '~45 seconds',
      volunteerNote: 'Award PASS20 if at least 2 of 3 explanations make clear sense.'
    }
  ]
};
