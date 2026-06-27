import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IntegrationLog } from '../../database/entities/audit.entity';

export interface IntegrationLogInput {
  integration: string;
  direction: 'inbound' | 'outbound';
  operation: string;
  referenceId?: string;
  request?: Record<string, unknown>;
  response?: Record<string, unknown>;
  status?: string;
  durationMs?: number;
}

@Injectable()
export class IntegrationLogService {
  constructor(
    @InjectRepository(IntegrationLog)
    private readonly logRepo: Repository<IntegrationLog>,
  ) {}

  async log(input: IntegrationLogInput): Promise<IntegrationLog> {
    const entry = this.logRepo.create({
      integration: input.integration,
      direction: input.direction,
      operation: input.operation,
      referenceId: input.referenceId,
      request: input.request,
      response: input.response,
      status: input.status ?? 'success',
      durationMs: input.durationMs,
    });
    return this.logRepo.save(entry);
  }
}
