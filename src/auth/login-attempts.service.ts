import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface AttemptRecord {
  failures: number;
  lockedUntil: number | null;
}

@Injectable()
export class LoginAttemptsService {
  private readonly records = new Map<string, AttemptRecord>();
  private readonly maxAttempts: number;
  private readonly lockMs: number;

  constructor(config: ConfigService) {
    this.maxAttempts = Number(config.get('LOGIN_MAX_ATTEMPTS', 5));
    this.lockMs = Number(config.get('LOGIN_LOCK_MINUTES', 15)) * 60_000;
  }

  private key(username: string) {
    return username.trim().toLowerCase();
  }

  lockedMinutesLeft(username: string): number {
    const rec = this.records.get(this.key(username));
    if (!rec?.lockedUntil) return 0;
    const left = rec.lockedUntil - Date.now();
    if (left <= 0) {
      this.records.delete(this.key(username));
      return 0;
    }
    return Math.ceil(left / 60_000);
  }

  recordFailure(username: string) {
    const k = this.key(username);
    const rec = this.records.get(k) ?? { failures: 0, lockedUntil: null };
    rec.failures += 1;
    if (rec.failures >= this.maxAttempts) {
      rec.lockedUntil = Date.now() + this.lockMs;
    }
    this.records.set(k, rec);
  }

  reset(username: string) {
    this.records.delete(this.key(username));
  }
}
