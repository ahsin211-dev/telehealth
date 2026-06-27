import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import { AppDataSource } from './data-source';
import { UserRole, PharmacyNetwork } from '@telehealth/shared';
import { User } from './entities/user.entity';
import { MedicalIntakeForm, EligibilityQuestionnaire } from './entities/intake.entity';
import { ConsentForm } from './entities/consent.entity';
import { Pharmacy } from './entities/pharmacy.entity';

async function seed() {
  await AppDataSource.initialize();
  console.log('Database connected');

  const userRepo = AppDataSource.getRepository(User);
  const intakeRepo = AppDataSource.getRepository(MedicalIntakeForm);
  const eligibilityRepo = AppDataSource.getRepository(EligibilityQuestionnaire);
  const consentRepo = AppDataSource.getRepository(ConsentForm);
  const pharmacyRepo = AppDataSource.getRepository(Pharmacy);

  const adminEmail = 'admin@telehealth.local';
  let admin = await userRepo.findOne({ where: { email: adminEmail } });
  if (!admin) {
    admin = await userRepo.save(
      userRepo.create({
        email: adminEmail,
        passwordHash: await bcrypt.hash('Admin123!', 12),
        firstName: 'System',
        lastName: 'Admin',
        roles: [UserRole.ADMIN],
        emailVerified: true,
      }),
    );
    console.log('Created admin user:', adminEmail);
  } else {
    console.log('Admin user already exists');
  }

  let intakeForm = await intakeRepo.findOne({ where: { title: 'Medical Intake Form' } });
  if (!intakeForm) {
    intakeForm = await intakeRepo.save(
      intakeRepo.create({
        title: 'Medical Intake Form',
        description: 'Initial medical history and symptoms questionnaire',
        version: 1,
        isActive: true,
        questions: [
          {
            id: 'q1',
            type: 'text',
            label: 'What is your primary concern?',
            required: true,
          },
          {
            id: 'q2',
            type: 'boolean',
            label: 'Are you currently taking any medications?',
            required: true,
          },
          {
            id: 'q3',
            type: 'multiselect',
            label: 'Do you have any of the following conditions?',
            options: ['Diabetes', 'Hypertension', 'Heart disease', 'None'],
            required: true,
          },
        ],
      }),
    );
    console.log('Created intake form');
  }

  let eligibility = await eligibilityRepo.findOne({ where: { title: 'Eligibility Screening' } });
  if (!eligibility) {
    eligibility = await eligibilityRepo.save(
      eligibilityRepo.create({
        title: 'Eligibility Screening',
        isActive: true,
        questions: [
          {
            id: 'age',
            type: 'number',
            label: 'What is your age?',
            required: true,
          },
          {
            id: 'state',
            type: 'select',
            label: 'What state do you reside in?',
            options: ['TX', 'CA', 'NY', 'FL'],
            required: true,
          },
          {
            id: 'pregnant',
            type: 'boolean',
            label: 'Are you currently pregnant?',
            required: true,
          },
        ],
        rules: {
          disqualifyingAnswers: {
            pregnant: [true],
            age: [17, 16, 15],
          },
          requiredAnswers: {
            state: 'TX',
          },
        },
      }),
    );
    console.log('Created eligibility questionnaire');
  }

  const consentForms = [
    {
      title: 'Telehealth Consent',
      content:
        'I consent to receive telehealth services from licensed providers via video, phone, or asynchronous communication.',
      version: '1.0',
      isRequired: true,
    },
    {
      title: 'HIPAA Authorization',
      content:
        'I authorize the use and disclosure of my protected health information for treatment, payment, and healthcare operations.',
      version: '1.0',
      isRequired: true,
    },
    {
      title: 'Privacy Policy',
      content: 'I have read and agree to the privacy policy governing the use of my personal data.',
      version: '1.0',
      isRequired: false,
    },
  ];

  for (const form of consentForms) {
    const existing = await consentRepo.findOne({ where: { title: form.title } });
    if (!existing) {
      await consentRepo.save(consentRepo.create({ ...form, isActive: true }));
      console.log(`Created consent form: ${form.title}`);
    }
  }

  let pharmacy = await pharmacyRepo.findOne({ where: { name: 'Empower Pharmacy' } });
  if (!pharmacy) {
    pharmacy = await pharmacyRepo.save(
      pharmacyRepo.create({
        name: 'Empower Pharmacy',
        pharmacyNetwork: PharmacyNetwork.EMPOWER,
        address: '7601 N Sam Houston Pkwy W, Houston, TX 77064',
        phone: '1-800-555-0199',
        isActive: true,
        config: { apiVersion: 'v1' },
      }),
    );
    console.log('Created pharmacy:', pharmacy.name);
  }

  await AppDataSource.destroy();
  console.log('Seed completed successfully');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
