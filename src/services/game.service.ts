
import { Injectable, signal, computed, effect } from '@angular/core';

export interface Boost {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  type: 'multitap' | 'energy_limit' | 'recharge_speed';
}

@Injectable({
  providedIn: 'root'
})
export class GameService {
  // Resources
  balance = signal<number>(0);
  lifetimeBalance = signal<number>(0);
  energy = signal<number>(1000);

  // Levels
  levels = signal<Record<string, number>>({
    'multitap': 1,
    'energy_limit': 1,
    'recharge_speed': 1
  });

  // Wallet
  walletAddress = signal<string | null>(null);

  // HACK MODE STATE
  hackActive = signal<boolean>(false);
  hackTimeLeft = signal<number>(0);
  hackLinesWritten = signal<number>(0);
  hackCodeLog = signal<string[]>([]); // The code being written in the mini-game

  // Logs for terminal feel
  logs = signal<string[]>([
    "> SYSTEM_INIT...",
    "> PROTOCOL: T.I.S.P",
    "> ALLOCATING MEMORY BLOCKS...",
    "> ENERGY_CORE: ONLINE",
    "> NETWORK: COMPROMISED",
    "> WAITING FOR INPUT..."
  ]);

  // Boost Definitions
  boosts: Boost[] = [
    {
      id: 'multitap',
      name: 'BRUTE_FORCE_SCRIPT',
      description: 'Увеличивает силу атаки за клик (+1)',
      baseCost: 100,
      type: 'multitap'
    },
    {
      id: 'energy_limit',
      name: 'CAPACITY_EXPANDER',
      description: 'Расширяет буфер энергии (+500)',
      baseCost: 200,
      type: 'energy_limit'
    },
    {
      id: 'recharge_speed',
      name: 'RECHARGE_DAEMON',
      description: 'Ускоряет регенерацию потока (+1/сек)',
      baseCost: 500,
      type: 'recharge_speed'
    }
  ];

  // Random code snippets for visual effect
  private codeSnippets = [
    "void inject_payload(root_access) {",
    "buffer_overflow(0x9A4F);",
    "decrypt_ssl_layer(true);",
    "bypass_firewall --force",
    "sudo rm -rf /security/logs",
    "while(true) { corrupt_sector(); }",
    "0x4F 0x1B 0xCC 0x90 [OK]",
    "SQL_INJECTION: DROP TABLE USERS;",
    "CONNECTING TO MAIN FRAME...",
    "ACCESS_TOKEN: G8f9s8d9f8s9d",
    "override_admin_privileges();"
  ];

  // Derived Stats
  maxEnergy = computed(() => {
    return 1000 + ((this.levels()['energy_limit'] - 1) * 500);
  });

  rechargeRate = computed(() => {
    return 1 + (this.levels()['recharge_speed'] - 1);
  });

  clickPower = computed(() => {
    return this.levels()['multitap'];
  });

  constructor() {
    this.loadState();

    // Save State Effect
    effect(() => {
      const state = {
        balance: this.balance(),
        lifetimeBalance: this.lifetimeBalance(),
        levels: this.levels(),
        walletAddress: this.walletAddress()
      };
      localStorage.setItem('breach_game_state', JSON.stringify(state));
    });

    // Game Loop (Recovery & Timer)
    setInterval(() => {
      this.tick();
    }, 1000);
  }

  private loadState() {
    const saved = localStorage.getItem('breach_game_state');
    if (saved) {
      try {
        const state = JSON.parse(saved);
        if (state.balance) this.balance.set(state.balance);
        if (state.lifetimeBalance) this.lifetimeBalance.set(state.lifetimeBalance);
        if (state.levels) this.levels.set(state.levels);
        if (state.walletAddress) this.walletAddress.set(state.walletAddress);
        this.addLog("> DECRYPTING SAVED STATE: SUCCESS");
      } catch (e) {
        this.addLog("! ERROR: CORRUPT SAVE DATA");
      }
    }
  }

  connectWallet() {
    if (this.walletAddress()) return;

    this.addLog("> INITIALIZING WALLET_PROTOCOL...");
    // Mock wallet connection
    setTimeout(() => {
      const mockAddr = '0x' + Array.from({ length: 8 }, () =>
        Math.floor(Math.random() * 16).toString(16)).join('') + '...' +
        Array.from({ length: 4 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

      this.walletAddress.set(mockAddr);
      this.addLog(`> WALLET_CONNECTED: ${mockAddr}`);
    }, 1500);
  }

  tick() {
    // Energy Recovery
    const max = this.maxEnergy();
    const current = this.energy();
    const rate = this.rechargeRate();

    if (current < max && !this.hackActive()) {
      this.energy.set(Math.min(max, current + rate));
    }

    // Hack Timer
    if (this.hackActive()) {
      const time = this.hackTimeLeft();
      if (time > 0) {
        this.hackTimeLeft.set(time - 1);
      } else {
        this.endHack();
      }
    }
  }

  // --- STANDARD TAP ---
  tap() {
    if (this.hackActive()) {
      return this.hackTap();
    }

    const power = this.clickPower();
    const currentEnergy = this.energy();

    if (currentEnergy >= power) {
      this.energy.set(currentEnergy - power);
      this.balance.update(b => b + power);
      this.lifetimeBalance.update(b => b + power);
      return true; // Success
    } else {
      this.addLog(`! ERROR: INSUFFICIENT ENERGY`);
      return false; // Not enough energy
    }
  }

  // --- HACK MODE LOGIC ---

  startHack() {
    if (this.hackActive()) return;

    this.hackActive.set(true);
    this.hackTimeLeft.set(30);
    this.hackLinesWritten.set(0);
    this.hackCodeLog.set(["> INITIALIZING BRUTEFORCE SEQUENCE..."]);
    this.addLog(">>> BRUTEFORCE SEQUENCE STARTED <<<");
  }

  hackTap() {
    this.hackLinesWritten.update(n => n + 1);
    const snippet = this.codeSnippets[Math.floor(Math.random() * this.codeSnippets.length)];
    this.hackCodeLog.update(arr => [snippet, ...arr].slice(0, 14));
    return true;
  }

  endHack() {
    const lines = this.hackLinesWritten();
    const reward = lines * 10;

    this.hackActive.set(false);
    this.balance.update(b => b + reward);
    this.lifetimeBalance.update(b => b + reward);

    this.addLog(`>>> HACK COMPLETE. UPLOADED ${lines} LINES.`);
    this.addLog(`>>> REWARD RECEIVED: ${reward} DATA.`);
  }

  buyBoost(id: string) {
    const boost = this.boosts.find(b => b.id === id);
    if (!boost) return;

    const level = this.levels()[id] || 1;
    const cost = this.getBoostCost(boost.baseCost, level);

    if (this.balance() >= cost) {
      this.balance.update(b => b - cost);
      this.levels.update(l => ({ ...l, [id]: level + 1 }));
      this.addLog(`> UPGRADE INSTALLED: ${boost.name} [L${level + 1}]`);
    } else {
      this.addLog(`! ERROR: INSUFFICIENT FUNDS`);
    }
  }

  getBoostCost(baseCost: number, currentLevel: number): number {
    return Math.floor(baseCost * Math.pow(2, currentLevel - 1));
  }

  addLog(msg: string) {
    this.logs.update(l => [msg, ...l].slice(0, 30));
  }
}
