const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Project = require('../models/Project');
const Module = require('../models/Module');
const KnowledgeDoc = require('../models/KnowledgeDoc');
const Handover = require('../models/Handover');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Promise.all([
      User.deleteMany(),
      Project.deleteMany(),
      Module.deleteMany(),
      KnowledgeDoc.deleteMany(),
      Handover.deleteMany(),
    ]);

    // 1. Create Demo Team Users
    const users = await User.create([
      {
        name: 'Sanika Gundakar',
        email: 'sanika@busfactor.dev',
        password: 'password123',
        role: 'lead',
        jobTitle: 'Tech Lead',
      },
      {
        name: 'Aarav Patil',
        email: 'aarav@busfactor.dev',
        password: 'password123',
        role: 'devops',
        jobTitle: 'Senior DevOps Engineer',
      },
      {
        name: 'Meera Kulkarni',
        email: 'meera@busfactor.dev',
        password: 'password123',
        role: 'developer',
        jobTitle: 'Backend Engineer',
      },
      {
        name: 'Rohan Deshmukh',
        email: 'rohan@busfactor.dev',
        password: 'password123',
        role: 'developer',
        jobTitle: 'Frontend Engineer',
      },
    ]);

    const [sanika, aarav, meera, rohan] = users;

    // 2. Create Demo Projects
    const [cloudCore, billingApp] = await Project.create([
      {
        name: 'Frigga Cloud Core API',
        description: 'Main microservices, auth gateway, and Kubernetes deployment pipeline.',
        repoUrl: 'https://github.com/example/cloud-core-api',
        createdBy: sanika._id,
      },
      {
        name: 'Billing & Subscription Engine',
        description: 'Stripe/Razorpay webhook handlers and automated invoice generator.',
        repoUrl: 'https://github.com/example/billing-engine',
        createdBy: sanika._id,
      },
    ]);

    // 3. Create Modules (Mix of Critical, Medium, Low risk)
    const [authMod, dbMod, k8sMod, paymentMod, uiMod] = await Module.create([
      {
        projectId: cloudCore._id,
        name: 'Authentication & JWT Gateway',
        description: 'Handles user login, RBAC, and token refresh.',
        criticality: 'critical',
        maintainers: [sanika._id, meera._id, rohan._id], // Low Risk (3)
      },
      {
        projectId: cloudCore._id,
        name: 'Production MongoDB Cluster',
        description: 'Sharding, automated backups, and index optimization.',
        criticality: 'critical',
        maintainers: [aarav._id], // CRITICAL (1)
      },
      {
        projectId: cloudCore._id,
        name: 'CI/CD & Kubernetes Pipeline',
        description: 'GitHub Actions, Docker builds, and Helm charts.',
        criticality: 'high',
        maintainers: [aarav._id, sanika._id], // Medium Risk (2)
      },
      {
        projectId: billingApp._id,
        name: 'Payment Webhook Processor',
        description: 'Handles async payment events and retry queues.',
        criticality: 'critical',
        maintainers: [meera._id], // CRITICAL (1)
      },
      {
        projectId: billingApp._id,
        name: 'Admin Dashboard UI',
        description: 'React analytics dashboard and billing tables.',
        criticality: 'medium',
        maintainers: [rohan._id, sanika._id], // Medium Risk (2)
      },
    ]);

    // 4. Create Knowledge Docs & Danger Zones
    await KnowledgeDoc.create([
      {
        moduleId: dbMod._id,
        title: 'Midnight Backup Lockup Issue',
        type: 'danger_zone',
        severity: 'critical',
        content: `### Problem\nEvery Sunday at 2:00 AM IST, the snapshot cron job spikes CPU to 95%.\n\n### Temporary Fix\n\`\`\`bash\nkubectl rollout restart deployment/backup-worker -n prod\n\`\`\`\n\n### Permanent Reference\nCheck ticket **#OPS-402** before modifying replica pool size.`,
        tags: ['mongodb', 'cron', 'production'],
        author: aarav._id,
      },
      {
        moduleId: paymentMod._id,
        title: 'Duplicate Webhook Retry Runbook',
        type: 'runbook',
        severity: 'warning',
        content: `### Steps to Verify\n1. Check idempotency key in Redis cache.\n2. Never manually re-trigger failed webhooks without checking \`payment_logs\` collection first.`,
        tags: ['payments', 'webhooks', 'redis'],
        author: meera._id,
      },
      {
        moduleId: k8sMod._id,
        title: 'Production Rollback Procedure',
        type: 'deployment',
        severity: 'info',
        content: `### Quick Rollback Command\n\`\`\`bash\nhelm rollback cloud-core --namespace prod\n\`\`\`\n\nConfirm health check at \`/api/health\` after 60 seconds.`,
        tags: ['kubernetes', 'helm', 'deploy'],
        author: aarav._id,
      },
    ]);

    console.log('✅ Seed data inserted successfully!');
    console.log('Demo Login -> Email: sanika@busfactor.dev | Password: password123');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedData();