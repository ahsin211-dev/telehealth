import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Job } from 'bullmq';
import { Repository } from 'typeorm';
import { ProviderNetwork } from '@telehealth/shared';
import { Patient } from '../../../database/entities/patient.entity';
import { ProviderNetworkFactory } from '../../../integrations/provider-networks/provider-network.adapters';
import { IntegrationLogService } from '../../integration-log/integration-log.service';

export interface ProviderSyncJobData {
  patientId: string;
  providerNetwork?: string;
}

@Processor('provider-sync')
export class ProviderSyncProcessor extends WorkerHost {
  private readonly logger = new Logger(ProviderSyncProcessor.name);

  constructor(
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
    private readonly providerNetworkFactory: ProviderNetworkFactory,
    private readonly integrationLogService: IntegrationLogService,
  ) {
    super();
  }

  async process(job: Job<ProviderSyncJobData>): Promise<void> {
    this.logger.log(`Processing provider sync job ${job.id}`);
    const patient = await this.patientRepo.findOne({
      where: { id: job.data.patientId },
      relations: ['user'],
    });
    if (!patient?.externalPatientId || !patient.providerNetwork) return;

    const start = Date.now();
    const adapter = this.providerNetworkFactory.getAdapter(
      patient.providerNetwork as ProviderNetwork,
    );
    const result = await adapter.syncProviderStatus(patient.externalPatientId);

    await this.integrationLogService.log({
      integration: patient.providerNetwork,
      direction: 'outbound',
      operation: 'syncProviderStatus',
      referenceId: patient.id,
      response: result as unknown as Record<string, unknown>,
      durationMs: Date.now() - start,
    });
  }
}
