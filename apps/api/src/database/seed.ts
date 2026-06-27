import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { ALL_ENTITIES } from '../entities';
import { UserRole, PatientStatus, ProviderNetwork, PharmacyNetwork } from '@telehealth/shared';

config();

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: ALL_ENTITIES,
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('Database connected for seeding...');

  const userRepo = dataSource.getRepository('users');
  const patientRepo = dataSource.getRepository('patients');
  const providerRepo = dataSource.getRepository('providers');
  const intakeFormRepo = dataSource.getRepository('medical_intake_forms');
  const eligibilityRepo = dataSource.getRepository('eligibility_questionnaires');
  const consentRepo = dataSource.getRepository('consent_forms');
  const pharmacyRepo = dataSource.getRepository('pharmacies');

  const adminHash = await bcrypt.hash('Admin123!@#', 12);
  const providerHash = await bcrypt.hash('Provider123!@#', 12);
  const patientHash = await bcrypt.hash('Patient123!@#', 12);

  let admin = await userRepo.findOne({ where: { email: 'admin@telehealth.local' } });
  if (!admin) {
    admin = await userRepo.save(userRepo.create({
      email: 'admin@telehealth.local',
      passwordHash: adminHash,
      firstName: 'System',
      lastName: 'Admin',
      role: UserRole.ADMIN,
      emailVerified: true,
    }));
    console.log('Created admin user');
  }

  let providerUser = await userRepo.findOne({ where: { email: 'provider@telehealth.local' } });
  if (!providerUser) {
    providerUser = await userRepo.save(userRepo.create({
      email: 'provider@telehealth.local',
      passwordHash: providerHash,
      firstName: 'Jane',
      lastName: 'Smith',
      role: UserRole.PROVIDER,
      emailVerified: true,
    }));

    await providerRepo.save(providerRepo.create({
      userId: providerUser.id,
      npi: '1234567890',
      specialty: 'Internal Medicine',
      licenseState: 'CA',
      licenseNumber: 'MD12345',
      networkProvider: ProviderNetwork.INTERNAL,
      acceptingPatients: true,
      availability: {
        monday: [{ start: '09:00', end: '17:00' }],
        tuesday: [{ start: '09:00', end: '17:00' }],
        wednesday: [{ start: '09:00', end: '17:00' }],
        thursday: [{ start: '09:00', end: '17:00' }],
        friday: [{ start: '09:00', end: '12:00' }],
      },
    }));
    console.log('Created provider user');
  }

  let patientUser = await userRepo.findOne({ where: { email: 'patient@telehealth.local' } });
  if (!patientUser) {
    patientUser = await userRepo.save(userRepo.create({
      email: 'patient@telehealth.local',
      passwordHash: patientHash,
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.PATIENT,
      emailVerified: true,
    }));

    await patientRepo.save(patientRepo.create({
      userId: patientUser.id,
      dateOfBirth: '1990-01-15',
      phone: '5551234567',
      status: PatientStatus.ONBOARDING,
    }));
    console.log('Created patient user');
  }

  const intakeCount = await intakeFormRepo.count();
  if (intakeCount === 0) {
    await intakeFormRepo.save(intakeFormRepo.create({
      title: 'General Medical Intake',
      version: '1.0',
      description: 'Please complete this medical history form',
      questions: [
        { id: 'q1', type: 'text', label: 'Current medications', required: true },
        { id: 'q2', type: 'multiselect', label: 'Known allergies', options: ['Penicillin', 'Sulfa', 'Latex', 'None'], required: true },
        { id: 'q3', type: 'boolean', label: 'Do you have any chronic conditions?', required: true },
        { id: 'q4', type: 'text', label: 'If yes, please describe chronic conditions', required: false },
        { id: 'q5', type: 'select', label: 'How would you rate your overall health?', options: ['Excellent', 'Good', 'Fair', 'Poor'], required: true },
      ],
      isActive: true,
    }));
    console.log('Created intake form');
  }

  const eligibilityCount = await eligibilityRepo.count();
  if (eligibilityCount === 0) {
    await eligibilityRepo.save(eligibilityRepo.create({
      title: 'Treatment Eligibility Screening',
      version: '1.0',
      questions: [
        { id: 'e1', type: 'boolean', label: 'Are you 18 years or older?', required: true },
        { id: 'e2', type: 'boolean', label: 'Are you currently pregnant or breastfeeding?', required: true },
        { id: 'e3', type: 'boolean', label: 'Do you have a history of heart disease?', required: true },
        { id: 'e4', type: 'select', label: 'What state do you reside in?', options: ['CA', 'NY', 'TX', 'FL', 'Other'], required: true },
      ],
      disqualifyingRules: [
        { questionId: 'e1', operator: 'eq', value: false, reason: 'Must be 18 or older' },
        { questionId: 'e2', operator: 'eq', value: true, reason: 'Not eligible during pregnancy/breastfeeding' },
        { questionId: 'e3', operator: 'eq', value: true, reason: 'Heart disease requires in-person evaluation' },
      ],
      isActive: true,
    }));
    console.log('Created eligibility questionnaire');
  }

  const consentCount = await consentRepo.count();
  if (consentCount === 0) {
    await consentRepo.save([
      consentRepo.create({
        title: 'Telehealth Informed Consent',
        version: '1.0',
        type: 'telehealth',
        content: 'By signing this form, you consent to receive healthcare services via telehealth technology...',
        isRequired: true,
        isActive: true,
      }),
      consentRepo.create({
        title: 'HIPAA Authorization',
        version: '1.0',
        type: 'hipaa',
        content: 'I authorize the use and disclosure of my protected health information...',
        isRequired: true,
        isActive: true,
      }),
      consentRepo.create({
        title: 'Terms of Service',
        version: '1.0',
        type: 'terms',
        content: 'By using this platform, you agree to our terms of service...',
        isRequired: true,
        isActive: true,
      }),
    ]);
    console.log('Created consent forms');
  }

  const pharmacyCount = await pharmacyRepo.count();
  if (pharmacyCount === 0) {
    await pharmacyRepo.save([
      pharmacyRepo.create({ name: 'Truepill Pharmacy', network: PharmacyNetwork.TRUEPILL, isActive: true }),
      pharmacyRepo.create({ name: 'Empower Pharmacy', network: PharmacyNetwork.EMPOWER, isActive: true }),
      pharmacyRepo.create({ name: 'Internal Pharmacy', network: PharmacyNetwork.INTERNAL, isActive: true }),
    ]);
    console.log('Created pharmacies');
  }

  await dataSource.destroy();
  console.log('Seed completed successfully!');
  console.log('\nDemo credentials:');
  console.log('  Admin:    admin@telehealth.local / Admin123!@#');
  console.log('  Provider: provider@telehealth.local / Provider123!@#');
  console.log('  Patient:  patient@telehealth.local / Patient123!@#');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
