import 'dotenv/config';
import { Flagsmith } from '@flagsmith/nodejs';

interface VariationStats {
  exposures: number;
  conversions: number;
}

const TOTAL_USERS = 1500;
const FLAG_NAME = 'alert_message';
const METRIC_EVENT = 'twofa_started';

// True conversion rates per variation
const CONVERSION_RATES: Record<string, number> = {
  control: 0.08,
  risk_warning: 0.07,
  action_benefit: 0.13,
};

async function runSimulation(): Promise<void> {
  const serverKey = process.env.SIMULATE_SERVER_KEY;
  if (!serverKey) {
    console.error('Error: SIMULATE_SERVER_KEY environment variable is missing.');
    process.exit(1);
  }

  console.log(`Starting simulation for ${TOTAL_USERS} users...`);
  console.log(`Target flag: "${FLAG_NAME}", Metric: "${METRIC_EVENT}"`);

  const flagsmith = new Flagsmith({
    environmentKey: serverKey,
    enableLocalEvaluation: true,
    enableEvents: true,
  });

  const stats: Record<string, VariationStats> = {
    control: { exposures: 0, conversions: 0 },
    risk_warning: { exposures: 0, conversions: 0 },
    action_benefit: { exposures: 0, conversions: 0 },
  };

  for (let i = 1; i <= TOTAL_USERS; i++) {
    const identity = `sim_${String(i).padStart(4, '0')}`;

    // Get the experiment flag for that identity (records $flag_exposure)
    const flag = await flagsmith.getExperimentFlag(FLAG_NAME, identity);

    const variantKey =
      (typeof flag.variant === 'string' && flag.variant) ||
      (typeof flag.value === 'string' && flag.value) ||
      'control';

    if (!stats[variantKey]) {
      stats[variantKey] = { exposures: 0, conversions: 0 };
    }
    stats[variantKey].exposures++;

    // Determine conversion based on the true conversion rates
    const rate = CONVERSION_RATES[variantKey] ?? 0.08;
    const isConverted = Math.random() < rate;

    if (isConverted) {
      stats[variantKey].conversions++;
      flagsmith.trackEvent(METRIC_EVENT, { identifier: identity });
    }

    if (i % 300 === 0 || i === TOTAL_USERS) {
      console.log(`Progress: ${i}/${TOTAL_USERS} users simulated...`);
    }
  }

  console.log('\nFlushing and closing event processor...');
  // Await close() before exiting so all buffered events are sent
  await flagsmith.close();

  console.log('\n========================================');
  console.log('         SIMULATION RESULTS             ');
  console.log('========================================');
  console.log(`Total users simulated: ${TOTAL_USERS}\n`);

  for (const [key, data] of Object.entries(stats)) {
    const ratePercent = ((data.conversions / (data.exposures || 1)) * 100).toFixed(2);
    console.log(
      `Variation [${key}]: ${data.exposures} users | ${data.conversions} conversions (${ratePercent}%)`
    );
  }
  console.log('========================================\n');
}

runSimulation().catch((err: unknown) => {
  console.error('Simulation error:', err);
  process.exit(1);
});
