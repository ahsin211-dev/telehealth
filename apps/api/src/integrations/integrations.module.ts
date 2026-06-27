import { Module } from '@nestjs/common';
import {
  MdiHealthAdapter, OpenLoopAdapter, WheelAdapter, SteadyMdAdapter,
  HealthieAdapter, BelugaHealthAdapter, InternalProviderAdapter, ProviderNetworkFactory,
} from './provider-network/provider-network.adapters';
import {
  EmpowerAdapter, HallandaleAdapter, ApsAdapter, RedRockAdapter,
  TruepillAdapter, CapsuleAdapter, AltoAdapter, InternalPharmacyAdapter, PharmacyFactory,
} from './pharmacy/pharmacy.adapters';
import {
  StripeAdapter, AuthorizeNetAdapter, NmiAdapter, EasyPayDirectAdapter, PaymentFactory,
} from './payment/payment.adapters';

@Module({
  providers: [
    MdiHealthAdapter, OpenLoopAdapter, WheelAdapter, SteadyMdAdapter,
    HealthieAdapter, BelugaHealthAdapter, InternalProviderAdapter, ProviderNetworkFactory,
    EmpowerAdapter, HallandaleAdapter, ApsAdapter, RedRockAdapter,
    TruepillAdapter, CapsuleAdapter, AltoAdapter, InternalPharmacyAdapter, PharmacyFactory,
    StripeAdapter, AuthorizeNetAdapter, NmiAdapter, EasyPayDirectAdapter, PaymentFactory,
  ],
  exports: [ProviderNetworkFactory, PharmacyFactory, PaymentFactory],
})
export class IntegrationsModule {}
